import type { Bone, Leg, Pin, Tiger, XY } from "./tigers";

/**
 * How far each part has moved from standing still. Lengths are hundredths of the tiger's height and angles are degrees, clockwise.
 * x, y and turn move the whole animal. h is the rump, c the head and chest and t the Centiger's upright half. l0 to l3 are the feet,
 * a the near hand, s the hand on the spear and w the spear. squash is height: under 1 is squashed and over 1 is stretched.
 */
export type Pose = Partial<Record<
  "x" | "y" | "turn" | "squash" | "hx" | "hy" | "hr" | "cx" | "cy" | "cr" | "tx" | "ty" | "tr" | "fx" | "fy" | "ear" | "eye" | "smile" | "open" | "tongue" | "tail" | "curl"
  | "ax" | "ay" | "sx" | "sy" | "w" | "crown" | "crownTurn" | `l${0 | 1 | 2 | 3}${"x" | "y" | "a"}`, number>>;
/** What trails behind the pose: the tail's joints, the crown, and how far the belly hangs below where it should be. */
export interface Loose { tail?: XY[]; crown?: [number, number, number]; sag?: XY }
/** `line` is a line's width in the tiger's own units. */
export interface Shape { d: string; fill?: Ink; line?: number; clip?: string }
/** Steven's colours: each has a second, darker one for the side away from the light. */
export const INKS = { tiger: "#FF851B", shade: "#FF5A00", blue: "#105EC2", blueShade: "#0339A8", skin: "#FFBE98", skinShade: "#FBA078", white: "#ECECE3", whiteShade: "#DBE0D9", gold: "#FFD023", steel: "#83BCC9", wood: "#C9775D", tongue: "#FF8F7A", ink: "#050505" };
export type Ink = keyof typeof INKS;

const RAD = Math.PI / 180, TAU = Math.PI * 2;
const n = (v: number) => v.toFixed(2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp = (a: XY, b: XY, t: number): XY => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const spin = ([x, y]: XY, deg: number): XY => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [x * c - y * s, x * s + y * c]; };
const poly = (p: XY[]) => "M" + p.map(([x, y]) => `${n(x)} ${n(y)}`).join("L") + "Z";
/** The same way round every time, so that pieces laid over each other make one shape. */
const wound = (p: XY[]) => { let a = 0; p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length]; a += x * v - u * y; }); return a < 0 ? [...p].reverse() : p; };
const disc = ([x, y]: XY, r: number, m = 14): XY[] => Array.from({ length: m }, (_, i) => [x + Math.cos((i / m) * TAU) * r, y + Math.sin((i / m) * TAU) * r]);
const oval = ([x, y]: XY, rx: number, ry: number, deg = 0) => poly(Array.from({ length: 22 }, (_, i) => { const q = spin([Math.cos((i / 22) * TAU) * rx, Math.sin((i / 22) * TAU) * ry], deg); return [x + q[0], y + q[1]] as XY; }));

/** A smooth path through points. */
export function smooth(p: { x: number; y: number }[], closed = true): string {
  const m = p.length, at = (i: number) => p[closed ? (i + m) % m : Math.max(0, Math.min(m - 1, i))];
  let d = `M${n(p[0].x)} ${n(p[0].y)}`;
  for (let i = 0; i < (closed ? m : m - 1); i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += `C${n(b.x + (c.x - a.x) / 6)} ${n(b.y + (c.y - a.y) / 6)} ${n(c.x - (e.x - b.x) / 6)} ${n(c.y - (e.y - b.y) / 6)} ${n(c.x)} ${n(c.y)}`; }
  return closed ? d + "Z" : d;
}
/** Points along a smooth line through a few joints. */
function along(p: XY[], each = 6): XY[] {
  const out: XY[] = [], at = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < each; j++) {
    const t = j / each, [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3)) as XY);
  }
  return [...out, p[p.length - 1]];
}

/** A piece of the drawing: its outline, and the same outline grown by the width of a brush. */
interface Piece { d: string; ink: string }
/** The brush: a little heavier low and to the left, and never quite even. `u` is how far round the line it is. */
const brush = (w: number, u: number, nx: number, ny: number) => w * (1 + 0.09 * Math.sin(u * 19 + 1) + 0.07 * Math.sin(u * 44) + 0.16 * (ny - nx) * 0.7);
function piece(p: XY[], w: number): Piece {
  const q = wound(p), m = q.length;
  return { d: poly(q), ink: poly(q.map(([x, y], i) => { const a = q[(i + m - 1) % m], b = q[(i + 1) % m], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, k = brush(w, i / m, nx, ny); return [x + nx * k, y + ny * k]; })) };
}
/** A round-ended tube down a line, as wide at each point as `r` says, with its two edges. */
function tube(line: XY[], r: number[]): { d: string; left: XY[]; right: XY[] } {
  const m = line.length - 1, left: XY[] = [], right: XY[] = [];
  line.forEach(([x, y], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; left.push([x - nx * r[i], y - ny * r[i]]); right.push([x + nx * r[i], y + ny * r[i]]); });
  let d = poly(wound([...left, ...[...right].reverse()]));
  // a tight bend folds the tube over itself, and the discs fill the fold and round off the ends
  for (let i = 0; i <= m; i += i === m ? 1 : Math.min(2, m - i)) if (r[i] > 0.2) d += poly(disc(line[i], i === 0 || i === m ? r[i] : r[i] * 0.96, i === 0 || i === m ? 26 : 16));
  return { d, left, right };
}
function rope(line: XY[], r: number[], w: number): Piece & { left: XY[]; right: XY[] } {
  const t = tube(line, r);
  return { ...t, ink: tube(line, r.map((v, i) => v + w * (1 + 0.1 * Math.sin((i / r.length) * 9 + 1)))).d };
}

/* ---- the skeleton ---- */

/** Everything that takes a place on the standing tiger to where the pose has put it. */
export function rig(t: Tiger, p: Pose, loose: Loose = {}) {
  const g = (k: keyof Pose) => p[k] ?? 0, sq = p.squash ?? 1, fat = 1 / Math.sqrt(sq), of = (b: Bone) => t.segments.find((s) => s.bone === b)?.at;
  const whole = (q: XY): XY => { const s = spin([q[0], q[1] + 45], g("turn")); return [s[0] + g("x"), s[1] - 45 + g("y")]; };
  const flat = ([x, y]: XY): XY => [x * fat, y * sq];
  /** Where the middle of each piece is and how far it has turned. */
  const mid: Partial<Record<Bone, { at: XY; turn: number; soft: number }>> = {}, r = of("r"), h = of("h"), m = of("m");
  /** A piece that drops squashes and one that rises stretches, with the wobble of the belly added to both. */
  const soft = (down: number, k = 1) => Math.max(0.72, Math.min(1.25, 1 - down * 0.0085 - (loose.sag?.[1] ?? 0) * 0.014 * k));
  if (r) { const c = flat(r); mid.r = { at: [c[0] + g("hx"), c[1] + g("hy")], turn: g("hr"), soft: soft(g("hy")) }; }
  if (h) {
    let c = flat(h);
    if (t.waist) { const w = flat(t.waist), q = spin([c[0] - w[0], c[1] - w[1]], g("tr")); c = [w[0] + q[0] + g("tx"), w[1] + q[1] + g("ty")]; }
    mid.h = { at: [c[0] + g("cx"), c[1] + g("cy")], turn: g("cr") + g("tr"), soft: soft(g("cy") + g("ty"), 0.7) };
  }
  if (m) { const c = flat(m), s = loose.sag ?? [0, 0]; mid.m = { at: [c[0] + (g("hx") + g("cx")) / 2 + s[0], c[1] + (g("hy") + g("cy")) / 2 + s[1]], turn: (g("hr") + g("cr")) / 2, soft: soft((g("hy") + g("cy")) / 2, 1.3) }; }
  // the further apart the two ends are, the longer and thinner every piece of the body gets
  const far = r && h ? Math.hypot(mid.h!.at[0] - mid.r!.at[0], mid.h!.at[1] - mid.r!.at[1]) / Math.hypot((h[0] - r[0]) * fat, (h[1] - r[1]) * sq) : 1, pull = Math.max(0.8, Math.min(1.35, far)) ** 0.7;
  const on = (b: Bone, x: number, y: number): XY => {
    const c = of(b)!, { at, turn, soft: v } = mid[b]!, q = spin([((x - c[0]) * fat * pull) / Math.sqrt(v), ((y - c[1]) * sq * v) / pull], turn);
    return whole([at[0] + q[0], at[1] + q[1]]);
  };
  return { g, on, whole, mid, head: (h ? "h" : "r") as Bone, turned: (b: Bone) => mid[b]!.turn + g("turn") };
}
/** The top of the head, which the crown and the ears follow. */
export const brow = (t: Tiger, p: Pose): XY => { const b = rig(t, p); return b.on(b.head, t.face[0], t.face[1] - 20); };
/** Halfway between the rump and the head, which the belly swings under. */
export const middle = (t: Tiger, p: Pose): XY => { const b = rig(t, p), a = b.mid.r!.at, h = (b.mid.h ?? b.mid.r)!.at; return b.whole(lerp(a, h, 0.5)); };
/** Where the tail wants to be, before it trails. */
export function tailAt(t: Tiger, p: Pose): XY[] {
  const { on, g, turned } = rig(t, p), [x0, y0] = t.tail[0], root = on("r", x0, y0);
  return t.tail.map(([x, y], i) => { const s = spin([x - x0, y - y0], turned("r") * 0.8 + g("tail") + (g("curl") * i) / t.tail.length); return [root[0] + s[0], root[1] + s[1]]; });
}
/** Where the hand on the spear is, and the point of its blade. */
export function spearAt(t: Tiger, p: Pose): { hand: XY; put: (x: number, y: number) => XY; tip: XY } {
  const { on, g } = rig(t, p), rest = t.arm!.far[1], h = on("h", ...rest), hand: XY = [h[0] + g("sx"), h[1] + g("sy")];
  const put = (x: number, y: number): XY => { const s = spin([x - rest[0], y - rest[1]], g("w") + g("turn")); return [hand[0] + s[0], hand[1] + s[1]]; };
  // neither end goes through the floor: the hand gives way instead
  const low = Math.max(put(...t.spear!.tip)[1], put(...t.spear!.butt)[1]) + 1;
  if (low > 0) hand[1] -= low;
  return { hand, put, tip: put(...t.spear!.tip) };
}
/** Where a magic attack gathers: in front of the face, or at the blade. */
export function focus(t: Tiger, p: Pose): XY {
  if (t.spear) return spearAt(t, p).tip;
  const b = rig(t, p), q = b.on(b.head, t.segments.length > 1 ? 66 : 48, t.face[1] + 8);
  return [q[0] + 12, q[1]];
}

/* ---- the legs ---- */

/** A leg's middle line at one bend, for a thigh one unit round: 0 is straight, 0.5 is part bent and 1 is fully bent back on itself. */
const LONG = 2.75, STEPS = 16;
function bent(b: number): XY[] {
  const out: XY[] = [[0, 0]];
  for (let i = 1; i <= STEPS; i++) { const u = (i - 0.5) / STEPS, e = Math.max(0, Math.min(1, (u - 0.08) / 0.62)), a = b * 150 * RAD * e * e * (3 - 2 * e), q = out[i - 1]; out.push([q[0] - (Math.sin(a) * LONG) / STEPS, q[1] + (Math.cos(a) * LONG) / STEPS]); }
  return out;
}
const BENDS = Array.from({ length: 41 }, (_, i) => { const line = bent(i / 40), [x, y] = line[STEPS]; return { line, reach: Math.hypot(x, y), turn: Math.atan2(y, x) }; });
/** The leg that joins a hip to a toe. The nearer the toe comes to the hip, the more it bends. */
function legLine(hip: XY, toe: XY, r: number): XY[] {
  const d = Math.max(0.01, Math.hypot(toe[0] - hip[0], toe[1] - hip[1])) / r, i = BENDS.findIndex((b) => b.reach <= d), one = BENDS[i < 0 ? 40 : i], k = i === 0 ? Math.min(1.35, d / one.reach) : 1;
  const a = (Math.atan2(toe[1] - hip[1], toe[0] - hip[0]) - one.turn) / RAD;
  return one.line.map(([x, y]) => { const q = spin([x * r, y * r * k], a); return [hip[0] + q[0], hip[1] + q[1]]; });
}
/** Round at the hip and pointed at the toe. */
const TAPER = Array.from({ length: STEPS + 1 }, (_, i) => { const u = i / STEPS; return (1 - u) * (1 + 0.42 * u); });
/** The short hairs: how far down the leg, how far to one side and how long. */
const HAIRS = [[1, -0.4, 0.34], [3, 0.48, 0.34], [8, 0, 0.32], [5, -0.4, 0.26]];

/* ---- the drawing ---- */

/** The whole tiger as a list of shapes, back to front. Facing right, its left arm and left legs are behind it. */
export function draw(t: Tiger, p: Pose = {}, loose: Loose = {}): Shape[] {
  const b = rig(t, p, loose), { g, on } = b, W = t.line, out: Shape[] = [], pin = ([k, x, y]: Pin) => on(k, x, y);
  const ink = (...d: string[]) => out.push({ d: d.join(""), fill: "ink" });
  /** One rope of a limb: ink, the dark side, then the light side laid over it from the upper right. */
  const limb = (line: XY[], r: number[], far = false) => {
    const one = rope(line, r, W), k = r[0] * (far ? 0.75 : 0.42);
    ink(one.ink); out.push({ d: one.d, fill: "skinShade" }, { d: tube(line.map(([x, y]) => [x + k, y - k * 0.35]), r.map((v) => v * 0.97)).d, fill: "skin", clip: one.d });
  };
  const leg = (l: Leg, i: number) => {
    const key = `l${i}` as "l0", hip = on(l.bone, ...l.hip), toe = b.whole([l.foot[0] + g(`${key}x`), l.foot[1] - W + g(`${key}y`)]), line = legLine(hip, toe, l.r);
    limb(line, TAPER.map((v) => v * l.r), l.far);
    for (const [at, side, long] of HAIRS.slice(0, l.far ? 3 : 4)) {
      const c = line[at], e = line[at + 1], q = Math.hypot(e[0] - c[0], e[1] - c[1]) || 1, u: XY = [(e[0] - c[0]) / q, (e[1] - c[1]) / q], x = c[0] - u[1] * side * l.r, y = c[1] + u[0] * side * l.r, h = (long * l.r) / 2;
      out.push({ d: `M${n(x - u[0] * h)} ${n(y - u[1] * h)}L${n(x + u[0] * h)} ${n(y + u[1] * h)}`, line: W * 0.85 });
    }
  };
  /** A stripe: a curved horn with its base off the edge, dark on the side away from the light. */
  const horn = (a: XY, z: XY, tip: XY, clip: string) => {
    const bow = 0.16, side = (u: XY, v: XY, s: number): XY => [(u[0] + v[0]) / 2 - (v[1] - u[1]) * bow * s, (u[1] + v[1]) / 2 + (v[0] - u[0]) * bow * s], c1 = side(a, tip, 1), c2 = side(tip, z, 0.5), half = lerp(a, z, 0.42);
    const q = (v: XY) => `${n(v[0])} ${n(v[1])}`, d = `M${q(a)}Q${q(c1)} ${q(tip)}Q${q(c2)} ${q(z)}Z`;
    out.push({ d, fill: "blue", clip }, { d: `M${q(a)}Q${q(c1)} ${q(tip)}Q${q(lerp(c1, c2, 0.5))} ${q(half)}Z`, fill: "blueShade", clip }, { d, line: W, clip });
  };

  // the tail
  const joints = along(loose.tail ?? tailAt(t, p), 6), last = joints.length - 1, [t0, t1, t2] = t.thick, wide = joints.map((_, i) => { const u = i / last; return u < 0.5 ? mix(t0, t1, u * 2) : mix(t1, t2, u * 2 - 1); }), tail = rope(joints, wide, W);
  const tailSkin = () => {
    const [x, y] = [wide[0] * 0.55, wide[0] * 0.15];
    out.push({ d: tail.d, fill: "shade" }, { d: tube(joints.map(([a, c]) => [a + x, c + y]), wide).d, fill: "tiger", clip: tail.d });
    for (const [at, s] of t.rings) {
      const i = Math.round(at * 6), edge = s > 0 ? tail.left : tail.right, reach = (j: number, k: number) => { const m = Math.max(0, Math.min(last, j)); return lerp(joints[m], edge[m], k); };
      let from = i, to = i; for (let l = 0; from > 0 && l < wide[i] * 0.62; from--) l += Math.hypot(edge[from][0] - edge[from - 1][0], edge[from][1] - edge[from - 1][1]);
      for (let l = 0; to < last && l < wide[i] * 0.62; to++) l += Math.hypot(edge[to][0] - edge[to + 1][0], edge[to][1] - edge[to + 1][1]);
      horn(reach(from, 1.35), reach(to, 1.35), reach(i + 1, -0.25), tail.d);
    }
  };
  if (!t.grown) { ink(tail.ink); tailSkin(); }
  t.legs.forEach((l, i) => l.far && leg(l, i));

  // the far arm, the spear and the thumb over it
  const spear = t.spear && spearAt(t, p);
  const arm = (from: XY, hand: XY, bend: number, far: boolean) => {
    const s = on("h", ...from), r = t.arm!.r, l = 24, d = Math.hypot(hand[0] - s[0], hand[1] - s[1]), a = Math.atan2(hand[1] - s[1], hand[0] - s[0]), o = Math.sqrt(Math.max(0, l * l - d * d)) * 0.5 * bend, elbow: XY = [(s[0] + hand[0]) / 2 + Math.sin(a) * o, (s[1] + hand[1]) / 2 - Math.cos(a) * o];
    const line = along([s, elbow, hand], 7), k = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]) / RAD, f = (x: number, y: number): XY => { const q = spin([x * r, y * r], k); return [hand[0] + q[0], hand[1] + q[1]]; };
    const fingers = [-0.62, 0, 0.62].map((y) => rope([f(0.2, y), f(1.25, y * 0.9)], [r * 0.34, r * 0.3], W * 0.8));
    ink(...fingers.map((q) => q.ink)); out.push({ d: fingers.map((q) => q.d).join(""), fill: "skin" });
    limb(line, line.map((_, i) => r * mix(1.18, 0.86, i / 14)), far);
    return f;
  };
  if (spear && t.spear && t.arm) {
    const { tip, neck, butt } = t.spear, f = arm(t.arm.far[0], spear.hand, 0.3, true), q = (x: number, y: number) => spear.put(x, y), ax = Math.atan2(butt[1] - neck[1], butt[0] - neck[0]), at = (down: number, side: number) => q(neck[0] + Math.cos(ax) * down - Math.sin(ax) * side, neck[1] + Math.sin(ax) * down + Math.cos(ax) * side);
    const long = Math.hypot(butt[0] - neck[0], butt[1] - neck[1]), up = Math.hypot(tip[0] - neck[0], tip[1] - neck[1]);
    const shaft = piece([at(-2, -1.9), at(long, -1.9), at(long, 1.9), at(-2, 1.9)], W * 0.8), blade = piece([at(0, -2.9), at(-9, -2.6), at(-10, -3.6), at(-up * 0.62, -3), at(-up, 0), at(-up * 0.62, 3), at(-10, 3.6), at(-9, 2.6), at(0, 2.9)], W * 0.85);
    ink(shaft.ink); out.push({ d: shaft.d, fill: "wood" }); ink(blade.ink); out.push({ d: blade.d, fill: "steel" }, { d: `M${at(-up * 0.78, 0).map(n).join(" ")}L${at(-10, 0.6).map(n).join(" ")}`, line: W * 0.7 });
    const thumb = rope([f(-0.5, -0.55), f(0.75, -0.7)], [t.arm.r * 0.36, t.arm.r * 0.34], W * 0.75); ink(thumb.ink); out.push({ d: thumb.d, fill: "skin" });
  }

  // the body: every piece inked first and coloured second, so they share one outline
  const pieces = t.segments.map((s) => ({ ...piece(s.ring.map(([x, y]) => on(s.bone, s.at[0] + x, s.at[1] + y)), W), s })), under = t.under.length ? rope(along(t.under.map(([k, x, y]) => on(k, x, y)).map((q, i): XY => (i && i < t.under.length - 1 ? [q[0] + (loose.sag?.[0] ?? 0), q[1] + (loose.sag?.[1] ?? 0)] : q)), 5), along(t.under.map((u): XY => [u[3], 0]), 5).map((q) => q[0]), W) : undefined;
  const all = pieces.map((q) => q.d).join("") + (under?.d ?? "");
  ink(...pieces.map((q) => q.ink), under?.ink ?? "", t.grown ? tail.ink : "");
  out.push({ d: all, fill: "tiger" });
  if (t.grown) tailSkin();
  for (const { d, s } of pieces) out.push({ d, fill: "shade", clip: d }, { d: poly(s.ring.map(([x, y]) => on(s.bone, s.at[0] + x * 0.97 + 7, s.at[1] + y * 1.02 + 1))), fill: "tiger", clip: d });
  for (const [a, z, tip] of t.stripes) horn(pin(a), pin(z), pin(tip), all);

  // the fur: tufts hung between pins, and everything below them
  const low = t.fur.map(pin), end = low.length - 1;
  let edge = `M${low[0].map(n).join(" ")}`;
  for (let i = 0; i < end; i++) { const a = low[i], z = low[i + 1], l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1, u: XY = [(z[1] - a[1]) / l, -(z[0] - a[0]) / l], h = t.tufts[i] * 1.35, c = lerp(a, z, 0.08), e = lerp(a, z, 0.92); edge += `C${n(c[0] + u[0] * h)} ${n(c[1] + u[1] * h)} ${n(e[0] + u[0] * h)} ${n(e[1] + u[1] * h)} ${n(z[0])} ${n(z[1])}`; }
  const fur = `${edge}L${n(low[end][0] + 20)} ${n(low[end][1] + 90)}L${n(low[0][0] - 20)} ${n(low[0][1] + 90)}Z`, dip = low.map(([x, y], i): XY => [x - 3, y + 7 + 7 * Math.sin((i / end) * Math.PI) + (i / end) * 8]);
  out.push({ d: fur, fill: "white", clip: all }, { d: `${smooth(dip.map(([x, y]) => ({ x, y })), false)}L${n(dip[end][0] + 20)} ${n(dip[end][1] + 90)}L${n(dip[0][0] - 20)} ${n(dip[0][1] + 90)}Z`, fill: "whiteShade", clip: all }, { d: edge, line: W * 1.05, clip: all });

  // the face
  const [x, y, rx, ry] = t.face, tilt = b.turned(b.head), put = (u: number, v: number): XY => { const c = on(b.head, x, y), q = spin([u * rx + g("fx"), v * ry + g("fy")], tilt); return [c[0] + q[0], c[1] + q[1]]; }, open = g("open"), px = g("fx") * 0.03, py = g("fy") * 0.03, w = W * 1.05;
  const plate = oval(put(0, 0), rx * (1 + open * 0.06), ry * (1 + open * 0.16), tilt);
  ink(oval(put(0, 0), rx * (1 + open * 0.06) + w, ry * (1 + open * 0.16) + w, tilt)); out.push({ d: plate, fill: "white" });
  const dot = rx * 0.125, lid = Math.max(0.16, p.eye ?? 1);
  for (const s of [-1, 1]) out.push({ d: oval(put(s * 0.52 + px, -0.24 + py - open * 0.2), dot, dot * 1.15 * lid, tilt), fill: "ink" });
  const my = 0.22 + py, smile = Math.max(g("smile"), t.smile);
  if (open > 0.08) { out.push({ d: oval(put(px, my + 0.08), rx * 0.2, ry * 0.34 * open, tilt), fill: "ink" }); }
  else { const a = put(px - 0.2 - 0.06 * smile, my - 0.06 * smile), c = put(px + 0.2 + 0.06 * smile, my - 0.06 * smile), m = put(px, my + 0.62 * smile); out.push({ d: `M${a.map(n).join(" ")}Q${m.map(n).join(" ")} ${c.map(n).join(" ")}`, line: W }); }
  if (g("tongue") > 0.05) { const q = rope([put(px + 0.03, my + 0.2), put(px + 0.06, my + 0.2 + 0.75 * g("tongue"))], [rx * 0.13, rx * 0.13], W * 0.7); ink(q.ink); out.push({ d: q.d, fill: "tongue" }); }
  for (const [u0, v0, u1, v1] of [[-1.82, -0.95, -1.5, -0.62], [-1.92, -0.14, -1.54, -0.1], [-1.9, 0.62, -1.48, 0.36], [1.56, -0.42, 1.96, -0.74], [1.52, 0.1, 1.9, 0.16], [1.52, 0.5, 1.94, 0.82]]) { const a = put(u0, v0), c = put(u1, v1); out.push({ d: `M${a.map(n).join(" ")}L${c.map(n).join(" ")}`, line: W }); }

  if (t.crown) {
    const [cx, cy, wideC] = t.crown, c = loose.crown ?? [0, 0, 0], q = on(b.head, cx, cy), a = tilt + g("crownTurn") + c[2], k = wideC / 370;
    const one = piece(along([[440, 325], [443, 230], [462, 140], [490, 104], [518, 140], [541, 196], [562, 120], [600, 82], [636, 124], [659, 196], [686, 122], [728, 88], [766, 134], [788, 230], [797, 340], [620, 326], [440, 325]] as XY[], 4).slice(0, -1).map(([u, v]) => { const s = spin([(u - 618) * k, (v - 215) * k], a); return [q[0] + s[0] + c[0], q[1] + s[1] + c[1] - g("crown")]; }), W);
    ink(one.ink); out.push({ d: one.d, fill: "gold" });
  }
  if (t.arm) { const h = on("h", ...t.arm.near[1]); arm(t.arm.near[0], [h[0] + g("ax"), h[1] + g("ay")], -1, false); }
  t.legs.forEach((l, i) => !l.far && leg(l, i));
  return out;
}

/** The shapes as SVG. */
export function svg(shapes: Shape[], id: string): string {
  // many shapes are cut by the same outline, so each outline is only written once
  const cuts = [...new Set(shapes.flatMap((s) => s.clip ?? []))];
  return cuts.map((d, i) => `<clipPath id="${id}${i}"><path d="${d}"/></clipPath>`).join("") + shapes.map((s) => `<path d="${s.d}" fill="${s.fill ? INKS[s.fill] : "none"}"${s.line ? ` stroke="${INKS.ink}" stroke-width="${s.line.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"` : ""}${s.clip ? ` clip-path="url(#${id}${cuts.indexOf(s.clip)})"` : ""}/>`).join("");
}
