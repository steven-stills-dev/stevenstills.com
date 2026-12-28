import { armAlong, face, LEG, leg, OWN, type Hue, type Limb, type Paint, type Part, type Tiger, type XY } from "./drawn";

/**
 * How far each part has moved from standing still. Lengths are hundredths of the tiger's height and angles are degrees, clockwise.
 * x, y and turn move the whole animal. h is the rump, c the chest and t the Centiger's upright half. l0 to l3 are the feet,
 * a the near hand, ar how far the near arm swings from its shoulder with its bend kept, s the hand on the spear and w the spear. squash is height: under 1 is squashed and over 1 is stretched.
 */
export type Pose = Partial<Record<
  "x" | "y" | "turn" | "squash" | "hx" | "hy" | "hr" | "cx" | "cy" | "cr" | "tx" | "ty" | "tr" | "fx" | "fy" | "eye" | "smile" | "open" | "tongue" | "tail" | "curl"
  | "ar" | "ax" | "ay" | "sx" | "sy" | "w" | "crown" | "crownTurn" | `l${0 | 1 | 2 | 3}${"x" | "y"}`, number>>;
/** What trails behind the pose, the tail's joints and the crown, and the pose a moment ago, which a fast leg is smeared towards. */
export interface Loose { tail?: XY[]; crown?: [number, number, number]; before?: Pose }
/** One stroke or fill. `clip` lists the outlines it is cut to and `off` moves the pen without moving the cut. */
export interface Shape { d: string; fill?: string; line?: number; clip?: string[]; off?: XY }
/** How far the drawing has got: bare outline, flat colour, stripes, shadow. */
export type Stage = 0 | 1 | 2 | 3;

const RAD = Math.PI / 180, n = (v: number) => v.toFixed(2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t, hold = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (t: number) => { const u = hold(t); return u * u * (3 - 2 * u); };
const lerp = (a: XY, b: XY, t: number): XY => [mix(a[0], b[0], t), mix(a[1], b[1], t)], far = (a: XY, b: XY) => Math.hypot(b[0] - a[0], b[1] - a[1]), aim = (a: XY, b: XY) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD;
const spin = ([x, y]: XY, deg: number): XY => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [x * c - y * s, x * s + y * c]; };
const half = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;
type Move = (q: XY) => XY;
/** Every point of a path moved by the skeleton, so the line is drawn again and not turned as a picture. */
const bend = (d: string, to: Move) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => to([+x, +y]).map(n).join(" "));
const moved = (p: Part, to: Move): Part => ({ ...p, d: bend(p.d, to), marks: p.marks?.map((m) => ({ ...m, d: bend(m.d, to) })), shade: p.shade && bend(p.shade, to), lines: p.lines && bend(p.lines, to) });

/** Moves whatever is near a row of joints to where the joints have gone, turning gradually from one bone to the next. `u` is the scale between the two. */
function chain(rest: XY[], now: XY[], u: number): Move {
  const last = rest.length - 2, turn = rest.slice(1).map((q, i) => half(aim(now[i], now[i + 1]) - aim(rest[i], q))), at = (i: number) => turn[hold(i, 0, last)], between = (a: number, b: number) => a + half(b - a) / 2;
  // a bone that is stretched gets thinner, so an arm keeps its weight
  const slim = rest.slice(1).map((q, i) => 1 / Math.sqrt(Math.max(1, far(now[i], now[i + 1]) / (far(rest[i], q) * u)))), thin = (i: number) => slim[hold(i, 0, last)];
  return (q) => {
    let best = 0, t = 0, least = Infinity;
    for (let i = 0; i <= last; i++) { const [a, b] = [rest[i], rest[i + 1]], l = far(a, b) ** 2, k = hold(((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / l), d = far(q, lerp(a, b, k)); if (d < least - .01) { least = d; best = i; t = k; } }
    const own = at(best), next = t < .5 ? best - 1 : best + 1, side = between(own, at(next)), edge = 1 - ease(1 - Math.abs(t - .5) * 2), deg = own + (side - own) * edge, k = u * mix(thin(best), (thin(best) + thin(next)) / 2, edge), c = lerp(rest[best], rest[best + 1], t), o = spin([(q[0] - c[0]) * k, (q[1] - c[1]) * k], deg), p = lerp(now[best], now[best + 1], t);
    return [p[0] + o[0], p[1] + o[1]];
  };
}
/** More joints along the same line, so that a tail curves and doesn't kink. */
const along = (p: XY[], each = 4): XY[] => p.flatMap((b, i) => {
  if (i === p.length - 1) return [b];
  const a = p[Math.max(0, i - 1)], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
  return Array.from({ length: each }, (_, j) => { const t = j / each; return [0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3)) as XY; });
});
/** The elbow between a shoulder and a hand, on the side `way` says. An arm that can't reach stretches. */
function elbow(s: XY, h: XY, a: number, b: number, way: number): XY {
  const d = far(s, h), k = Math.max(1, d / (a + b)), [p, q] = [a * k, b * k], x = hold((p * p - q * q + d * d) / (2 * d || 1), -p, p), y = Math.sqrt(Math.max(0, p * p - x * x)) * way, o = spin([x, y], aim(s, h));
  return [s[0] + o[0], s[1] + o[1]];
}

/* ---- the skeleton ---- */

/** Everything that takes a place on the drawing to where the pose has put it, with the ground at 0 and up negative. */
export function rig(t: Tiger, p: Pose) {
  const g = (k: keyof Pose) => p[k] ?? 0, U = t.tall / 100, sq = p.squash ?? 1, fat = 1 / Math.sqrt(sq), { rump, chest, waist } = t.bones;
  const unit: Move = ([x, y]) => [(x - t.mid) / U, (y - t.ground) / U], flat = ([x, y]: XY): XY => [x * fat, y * sq];
  const whole: Move = ([x, y]) => { const s = spin([x, y + 45], g("turn")); return [s[0] + g("x"), s[1] - 45 + g("y")]; };
  const bone = (at: XY, dx: number, dy: number, deg: number): Move => { const c = flat(unit(at)); return (q) => { const u = flat(unit(q)), s = spin([u[0] - c[0], u[1] - c[1]], deg); return [c[0] + s[0] + dx, c[1] + s[1] + dy]; }; };
  const back = bone(rump, g("hx"), g("hy"), g("hr")), front = bone(chest, g("cx"), g("cy"), g("cr")), pivot = waist && front(waist);
  /** The body is one firm shape: between the rump and the chest it bends with the spine. */
  const body: Move = (q) => {
    if (rump === chest || rump[0] === chest[0]) return whole(back(q));
    const a = ease((q[0] - rump[0]) / (chest[0] - rump[0])), m = lerp(back(q), front(q), a);
    if (!waist || !pivot) return whole(m);
    const up = ease((waist[1] + 130 - q[1]) / 330) * ease((q[0] - 560) / 230), s = spin([m[0] - pivot[0], m[1] - pivot[1]], g("tr") * up);
    return whole([pivot[0] + s[0] + g("tx") * up, pivot[1] + s[1] + g("ty") * up]);
  };
  /** The way things that keep their shape are turned at a place: the face, the crown and a shoulder. */
  const turned = (q: XY) => { const a = body([q[0] - 40, q[1]]), b = body([q[0] + 40, q[1]]); return aim(a, b); };
  const stiff = (q: XY, dx = 0, dy = 0, more = 0): Move => { const o = body(q), deg = turned(q), d = spin([dx, dy], deg); return ([x, y]) => { const s = spin([(x - q[0]) / U, (y - q[1]) / U], deg + more); return [o[0] + s[0] + d[0], o[1] + s[1] + d[1]]; }; };
  return { g, U, unit, whole, body, stiff, turned };
}
const top = (t: Tiger): XY => [t.face[0], t.face[1] - t.face[3] * 2.4];
/** The top of the head, which the crown follows. */
export const brow = (t: Tiger, p: Pose): XY => rig(t, p).body(top(t));
/** Where the tail wants to be, before it trails. */
export function tailAt(t: Tiger, p: Pose): XY[] {
  const { body, g, U } = rig(t, p), [a, ...rest] = t.bones.tail, root = body(a), deg = (g("hr") * .8) + g("turn");
  return [root, ...rest.map(([x, y], i): XY => { const s = spin([(x - a[0]) / U, (y - a[1]) / U], deg + g("tail") + (g("curl") * (i + 1)) / t.bones.tail.length); return [root[0] + s[0], root[1] + s[1]]; })];
}
/** Where the hand on the spear is, the point of its blade and what turns the drawing of the spear. */
export function spearAt(t: Tiger, p: Pose): { hand: XY; put: Move; tip: XY; butt: XY } {
  const { body, g, U } = rig(t, p), rest = t.bones.far![2], h = body(rest), hand: XY = [h[0] + g("sx"), h[1] + g("sy")];
  const put: Move = ([x, y]) => { const s = spin([(x - rest[0]) / U, (y - rest[1]) / U], g("w") + g("turn")); return [hand[0] + s[0], hand[1] + s[1]]; };
  // neither end goes through the floor: the hand gives way instead
  const low = Math.max(put(BLADE)[1], put(BUTT)[1]) + 1;
  if (low > 0) hand[1] -= low;
  return { hand, put, tip: put(BLADE), butt: put(BUTT) };
}
const BLADE: XY = [1200, -16], BUTT: XY = [1430, 1100];
/** Where a magic attack gathers: in front of the face, or at the blade. */
export function focus(t: Tiger, p: Pose): XY {
  if (t.spear) return spearAt(t, p).tip;
  const q = rig(t, p).body([t.mid + (t.legs.length > 2 ? 66 : 52) * (t.tall / 100), t.face[1] + 60]);
  return [q[0] + 12, q[1]];
}

/* ---- the legs ---- */

/** Where the toe is from the hip at a bend, for a thigh one wide. */
const toeAt = (b: number): XY => { const i = Math.min(1, Math.floor(b)), at = (j: number) => LEG[j].find((q) => q[2])!; return lerp(at(i).slice(0, 2) as XY, at(i + 1).slice(0, 2) as XY, b - i); }, SHORT = far([0, 0], toeAt(2));
/** A leg swings from the hip. A front one hardly bends, and a back one straightens the same way as its foot leaves the place it stands. */
const STIFF = .4;
/** A foot never comes in closer to its hip than this much of the leg, unless the ground holds it there. */
const reachOut = (hip: XY, toe: XY, least: number): XY => { const d = far(hip, toe); return d >= least || !d ? toe : [mix(hip[0], toe[0], least / d), Math.min(mix(hip[1], toe[1], least / d), Math.max(toe[1], 0))]; };
/** The in-between drawing that joins a hip to a toe: the nearer the toe is, the more the leg bends, and past straight it stretches. A toe that has just travelled from `from` leaves a smear. */
function legBetween({ at: [, , wide, rest, , hairs] }: Limb, U: number, hip: XY, toe: XY, from?: XY, most = 2): Part {
  const w = wide / U, d = far(hip, toe) / w, d0 = far([0, 0], toeAt(rest)), b = Math.min(most, d >= d0 ? rest * (1 - hold((d / d0 - 1) / .18)) : rest + (2 - rest) * hold((d0 - d) / (d0 - SHORT)));
  const [x, y] = toeAt(b), axis = aim(hip, toe), one = leg(0, 0, w, b, axis - aim([0, 0], [x, y]), hairs);
  const back = from ? far(toe, from) : 0, less = most < 2 && back ? Math.min(1, (w * .6) / back) : 1, gone = from ? spin([(from[0] - toe[0]) * less, (from[1] - toe[1]) * less], -axis) : [0, 0] as XY, fast = ease((Math.abs(gone[1]) / w - .08) / .3) * (most < 2 ? .5 : 1);
  // a planted leg stretches only so far before its toe leaves the ground, and a fast one is drawn longer
  const k = hold(d / Math.hypot(x, y), most < 2 ? .5 : .66, (most < 2 && toe[1] < 0 ? mix(1.32, 1.1, hold(-toe[1] / 4)) : 1.32) + fast * .4), thin = 1 / Math.sqrt(Math.max(.8, k)), long = k * Math.hypot(x, y) * w;
  return moved(one, (q) => {
    // along the leg and across it, from the hip
    const [u, v] = spin(q, -axis), down = hold((u * k) / long, 0, 1.1), trail = hold((v * Math.sign(gone[1])) / (w * .42)), s = spin([u * k + gone[0] * trail * down * fast * .5, v * thin + gone[1] * trail * down * fast * 1.15], axis);
    return [hip[0] + s[0], hip[1] + s[1]];
  });
}

/* ---- the drawing ---- */

/** The whole tiger as a list of strokes and fills, back to front. Facing right, its left arm and left legs are behind it. */
export function draw(t: Tiger, p: Pose = {}, loose: Loose = {}, { paint = OWN, stage = 3 as Stage, pen: thick = 1 } = {}): Shape[] {
  const b = rig(t, p), { g, U, body, unit, whole, stiff } = b, W = (t.line / U) * thick, out: Shape[] = [], { bones } = t;
  const colour = (h: Hue, dark = 0) => (stage ? paint[h][dark] : "#FAFBFA");
  const part = (q: Part) => {
    const w = W * (q.thin ?? 1), marks = (q.marks ?? []).filter((m) => stage > 1 || !m.stripe), order = [...marks.filter((m) => m.stripe), ...marks.filter((m) => !m.stripe)];
    // colour and lines go on in order, mark by mark, so the fur covers the foot of a stripe
    const inked = (dark: number, clip: string[]) => { out.push({ d: q.d, fill: colour(q.hue, dark), clip }); for (const m of order) out.push({ d: m.d, fill: colour(m.hue, dark), line: m.line ? w * .82 : undefined, clip }); };
    // the pen is heavier low on the left, so a second line sits behind, a little that way
    out.push({ d: q.d, line: w, off: [-w * .14, w * .16] }); inked(0, [q.d]);
    if (stage > 2 && q.shade) inked(1, [q.d, q.shade]);
    if (q.lines) out.push({ d: q.lines, line: w * .74, clip: [q.d] });
    out.push({ d: q.d, line: w });
  };
  const was = loose.before && rig(t, loose.before);
  const foot = (r: typeof b, l: Limb, i: number): [XY, XY] => { const [x, y, w, bent, turn] = l.at, toe = spin(toeAt(bent).map((v) => v * w) as XY, turn), rest = unit([x + toe[0], y + toe[1]]), hip = r.body([x, y]), at = r.whole([rest[0] + r.g(`l${i}x` as "l0x"), rest[1] + r.g(`l${i}y` as "l0y")]); at[1] = Math.min(at[1], rest[1]); return [hip, reachOut(hip, at, (w / U) * 1.05)]; };
  const leg = (l: Limb, i: number) => {
    const [hip, toe] = foot(b, l, i); let from: XY | undefined;
    // the smear is how the foot moved against its own hip, not how the whole animal moved, and a foot on the ground has none
    if (was) { const [h, q] = foot(was, l, i); from = lerp(toe, [q[0] - h[0] + hip[0], q[1] - h[1] + hip[1]], hold((unit([0, t.ground])[1] - toe[1] - 1) / 4)); }
    part(legBetween(l, U, hip, toe, from, i > 1 ? STIFF : mix(l.at[3], STIFF, hold(Math.hypot(g(`l${i}x` as "l0x"), g(`l${i}y` as "l0y")) / 10))));
  };

  const joints = loose.tail ?? tailAt(t, p), tail = chain(along(bones.tail), along(joints), 1 / U);
  if (t.tail) part(moved(t.tail, tail));
  t.legs.forEach((l, i) => l.far && leg(l, i));

  /** An arm drawn from where its joints are. */
  const limb = (...at: XY[]) => part(moved(armAlong(at.map(([x, y]) => [x * U, y * U])), ([x, y]) => [x / U, y / U]));
  /** An arm with an empty hand. It never folds up tighter than a real elbow or reaches much further than its bones. */
  const arm = ([s, e, h]: XY[], dx: number, dy: number, swing = 0) => {
    const from = body(s), to = body(h), [m, k] = [far(s, e) / U, far(e, h) / U], o = spin([to[0] - from[0], to[1] - from[1]], swing), x = o[0] + dx, y = o[1] + dy, d = Math.hypot(x, y) || 1, z = hold(d, (m + k) * .62, (m + k) * 1.04) / d, hand: XY = [from[0] + x * z, from[1] + y * z];
    limb(from, elbow(from, hand, m, k, 1), hand);
  };
  if (t.spear && t.thumb && bones.far) {
    const [s, e, h] = bones.far, { hand, put } = spearAt(t, p), from = body(s), mid = elbow(from, hand, far(s, e) / U, far(e, h) / U, 1), wrist = aim(mid, hand) - aim(e, h), grip = wrist + hold(half(g("w") + g("turn") - wrist), -50, 50);
    limb(from, mid, hand);
    t.spear.forEach((q) => part(moved(q, put)));
    part(moved(t.thumb, ([x, y]) => { const q = spin([(x - h[0]) / U, (y - h[1]) / U], grip); return [hand[0] + q[0], hand[1] + q[1]]; }));
  }

  // the medium tiger's tail grows out of its body, so the outline goes over from one to the other above the rump
  part(moved(t.body, t.tail ? body : (q) => { const k = q[1] < 560 ? (q[0] < 520 && q[1] < 545 ? 1 : ease((440 - q[0]) / 80)) : ease((760 - q[1]) / 220) * ease((400 - q[0]) / 70); return k ? lerp(body(q), tail(q), k) : body(q); }));

  const plate = stiff([t.face[0], t.face[1]], g("fx"), g("fy")), one = face(t.face, { eye: p.eye, open: g("open"), smile: g("smile"), tongue: g("tongue") });
  part({ d: bend(one.plate, plate), hue: "white" });
  out.push({ d: bend(one.dots, plate), fill: paint.line }, { d: bend(one.lines, plate), line: W * .72 });
  if (one.tongue) out.push({ d: bend(one.tongue, plate), fill: stage ? "#FF8F7A" : "#FAFBFA", line: W * .6 });

  if (t.top) { const [x, y, a] = loose.crown ?? [0, 0, 0], c: XY = [t.face[0], t.face[1] - 215], up = stiff(c, 0, 0, g("crownTurn") + a); part(moved(t.top, (q) => { const o = up(q); return [o[0] + x, o[1] + y - g("crown")]; })); }
  t.legs.forEach((l, i) => !l.far && leg(l, i));
  if (bones.near) arm(bones.near, g("ax"), g("ay"), g("ar"));
  return out;
}
/** The skeleton as lines and joints, for the picture that shows it. */
export function skeleton(t: Tiger, p: Pose = {}): { lines: XY[][]; joints: XY[] } {
  const { body, unit } = rig(t, p), { rump, chest, waist, near, far: other } = t.bones, neck = waist && body([t.face[0], t.face[1] + 90]);
  const legs = t.legs.map((l): XY[] => { const [x, y, w, b, turn] = l.at, toe = spin(toeAt(b).map((v) => v * w) as XY, turn); return [body([x, y]), unit([x + toe[0], y + toe[1]])]; });
  const spine: XY[] = rump === chest || rump[0] === chest[0] ? [body(rump), body([t.face[0], t.face[1] + 110])] : [body(rump), body(lerp(rump, chest, .5)), body(chest), ...(neck ? [neck] : [body([t.face[0], t.face[1] + 20])])];
  const lines = [spine, [body(rump), ...tailAt(t, p)], ...legs, ...[near, other].flatMap((a) => (a ? [a.map(body)] : []))];
  return { lines, joints: lines.flat() };
}

/** The strokes and fills as SVG. */
export function svg(shapes: Shape[], id: string, ink = OWN.line): string {
  // many shapes are cut by the same outline, so each outline is only written once
  const cuts = [...new Set(shapes.flatMap((s) => s.clip ?? []))], url = (d: string) => `clip-path="url(#${id}${cuts.indexOf(d)})"`;
  return cuts.map((d, i) => `<clipPath id="${id}${i}"><path d="${d}"/></clipPath>`).join("") + shapes.map((s) => {
    const one = `<path d="${s.d}" fill="${s.fill ?? "none"}"${s.line ? ` stroke="${ink}" stroke-width="${n(s.line)}" stroke-linejoin="round" stroke-linecap="round"` : ""}${s.off ? ` transform="translate(${s.off.map(n).join(" ")})"` : ""}/>`;
    return (s.clip ?? []).reduce((h, c) => `<g ${url(c)}>${h}</g>`, one);
  }).join("");
}
export const still = (t: Tiger, id: string, more: Parameters<typeof draw>[3] = {}) => svg(draw(t, {}, {}, more), id, more.paint?.line);
