// Copied from FISH MAN ABYSS by scripts/scaling-a-game/build.ts. Change it there, not here.
/**
 * Creatures made of a few simple solids, so they can turn round. Each still comes out flat: one colour, a second one for its fins and its far side, and one
 * line round everything that belongs together. A creature looks along -x. y is down, and z comes out of the side you see when it looks left.
 */
import { mix as tint } from "../draw/theme.ts";

export type Point = [number, number, number];
export type Flat = [number, number];
/** A slice through something round: its middle, and from there to its edge in two directions. A slice with only a radius is a ball, the same from all sides. */
export type Ring = { c: Point; u: Point; v: Point } | { c: Point; r: number };

/** A place on a skin, and which way is out of it. */
export type Spot = { p: Point; out: Point };
/** Something round on a skin, and how big. An eye looks its own way, so it is still round when the skin under it isn't facing you. */
export type Dot = Spot & { r: number; look?: Point };
/** Everything that shares one outline. */
export interface Piece {
  /** Chains of slices, each joined to the next. The first is its body and the others are limbs on that. */
  round: Ring[][];
  /** Flat outlines, for fins. They are behind what is round. */
  flat: Point[][];
  /** Lines on the skin. They stop short of the outline, and a short one is there whole or not at all. */
  marks: Spot[][];
  /** Lines that run on to the outline, for a mouth. */
  lips: Spot[][];
  /** Patches of the skin from one line to another: `tone` is 0 for its own colour, 1 for its line's and 2 for its fins'. They end where the skin turns from you by more than `cut`, or are there only while the `whole` of them is. */
  patches: { top: Spot[]; low: Spot[]; tone: 0 | 1 | 2; cut?: number; whole?: true }[];
  /** Eyes and other dots on the skin. */
  dots: Dot[];
  /** What decides whether it is in front of the others. */
  at: Point;
  /** The body, which the others are in front of or behind. */
  core?: true;
  /** It has no darker underside. */
  plain?: true;
  /** It stands on the body, so it never goes dark on the far side of it. */
  lit?: true;
  /** It has the colour of its fins all over, whichever side it's on. */
  dark?: true;
  /** A limb that is part of the body's own outline for as long as it is on the near side. */
  joins?: true;
  /** It comes out from under the body, as a crab's legs do, so it is behind that however near it is. */
  under?: true;
  /** Which way is out of the body where it grows. It is in front only while that points at you, by more than `when`. */
  out?: Point;
  when?: number;
  /** It isn't drawn at all while that points away from you: others hide it, and only its line would show. */
  shy?: true;
  /** Where it grows from another piece, so no line is drawn there while it is in front of that: the place, the next one along it and how wide that is. It has one when it points at you. */
  root?: { p: Point; q: Point; r: number }[];
}
export const piece = (at: Point, some: Partial<Piece>): Piece => ({ round: [], flat: [], patches: [], marks: [], lips: [], dots: [], at, ...some });

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const add = (a: Point, b: Point, k = 1): Point => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: Point, b: Point): Point => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Point): Point => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** A smooth line through some points in any number of directions. `sharp` says which of them are corners. */
export function smooth(p: number[][], per: number, closed = false, sharp: (i: number) => boolean = () => false): number[][] {
  const n = p.length, at = (i: number) => p[closed ? (i + n) % n : Math.min(n - 1, Math.max(0, i))], gap = (a: number[], b: number[]) => Math.hypot(...a.map((v, k) => v - b[k])) || 1, all: number[][] = [];
  const lean = (i: number, from: number[], to: number[]) => {
    const [a, b, c] = [at(i - 1), at(i), at(i + 1)], s = gap(a, b), t = gap(b, c);
    return sharp((i + n) % n) || (!closed && (i <= 0 || i >= n - 1)) ? from.map((v, k) => (to[k] - v) / gap(from, to)) : b.map((v, k) => (((v - a[k]) / s) * t + ((c[k] - v) / t) * s) / (s + t));
  };
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i), b = at(i + 1), g = gap(a, b), u = lean(i, a, b), v = lean(i + 1, a, b), steps = sharp(i) && sharp((i + 1) % n) ? 1 : per;
    for (let j = 0; j < steps; j++) { const t = j / steps, s = 1 - t; all.push(a.map((w, k) => (2 * t ** 3 - 3 * t * t + 1) * w + t * s * s * g * u[k] + (3 * t * t - 2 * t ** 3) * b[k] - t * t * s * g * v[k])); }
  }
  return closed ? all : [...all, p[n - 1]];
}

// ── things to make a creature from ───────────────────────────

/** Where an eye is on a body, how far along and how far round, and how big it is. */
export type Eye = [number, number, number];
/** A round body from nose to tail: how far along, its top, its bottom and half its width at each place. */
export class Body {
  readonly rings: { c: Point; u: Point; v: Point }[];
  private at: number[][];
  constructor(stations: [number, number, number, number][], per = 5) {
    this.at = smooth(stations, per);
    this.rings = this.at.map(([x, top, low, half]) => ({ c: [x, (top + low) / 2, 0], u: [0, Math.max(0.3, (low - top) / 2), 0], v: [0, 0, Math.max(0.3, half)] }));
  }
  /** The skin at a place along it. `round` goes from 0 on its back to half a turn on its belly, through the side you see when it looks left. */
  on(x: number, round: number): Spot {
    const a = this.at, i = Math.min(a.length - 2, Math.max(0, a.findIndex((s) => s[0] > x) - 1)), [p, q] = a[0][0] > x ? [a[0], a[1]] : [a[i], a[i + 1]], g = q[0] - p[0] || 1, t = clamp((x - p[0]) / g);
    const [s, c] = [Math.sin(round), Math.cos(round)], get = ([, top, low, half]: number[]): Flat => [(top + low) / 2 - ((low - top) / 2) * c, half * s], [y0, z0] = get(p), [y1, z1] = get(q), high = (p[2] - p[1] + (q[2] - q[1] - p[2] + p[1]) * t) / 2, half = p[3] + (q[3] - p[3]) * t;
    const out = unit(cross([0, high * s, half * c], [g, y1 - y0, z1 - z0]));
    return { p: [p[0] + g * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t], out: out[1] * -c + out[2] * s < 0 ? (out.map((v) => -v) as Point) : out };
  }
  /** A line on the skin through these places. */
  line(...places: Flat[]): Spot[] { return smooth(places, 5).map(([x, a]) => this.on(x, a)); }
  /** The same line on both sides. */
  pair(...places: Flat[]): Spot[][] { return [this.line(...places), this.line(...places.map(([x, a]): Flat => [x, -a]))]; }
  /** The skin at a height, on the side you see when it looks left. */
  level(x: number, y: number): Spot { const top = this.on(x, 0).p[1], low = this.on(x, Math.PI).p[1]; return this.on(x, Math.acos(clamp(((top + low) / 2 - y) / Math.max(0.1, (low - top) / 2), -1))); }
  /** A mouth, cut across the front from one side to the other: how far along and how far down it goes, from its corner to the tip. */
  mouth(...cut: Flat[]): Spot[] { const near = smooth(cut, 6).map(([x, y]) => this.level(x, y)); return [...near, ...near.map(over).reverse()]; }
  /** An eye on each side: how far along, how far round and how big. As its face comes round to you, they go to where `face` has them, so you see both. */
  eyes([x, round, r]: Eye, front = 0, [fx, fround, fr]: Eye = [x, round, r]): Dot[] {
    const eye = this.on(mix(x, fx, front), mix(round, fround, front)), k = mix(r, fr, front), [a, b, c] = unit(eye.out.map((v, i) => mix(v, [-1, 0, 0.5][i], front)) as Point);
    return [{ ...eye, r: k, look: [a, b, c] }, { ...over(eye), r: k, look: [a, b, -c] }];
  }
}
/** The same place on the other side. */
export const over = ({ p: [x, y, z], out: [a, b, c] }: Spot): Spot => ({ p: [x, y, -z], out: [a, b, -c] });

/** An outline of a fin, with a third number at a corner, as far along and as far down. `lay` puts it where it belongs, or it stands on the middle of the body. */
export const fin = (p: number[][], lay: (u: number, v: number) => Point = (u, v) => [u, v, 0]): Point[] => smooth(p.map(([u, v]) => [u, v]), 8, true, (i) => !!p[i][2]).map(([u, v]) => lay(u, v));
/** Lays a fin out from the side of a body: `out` is how far it stands off it and `dip` how far it points down, in radians. */
export const paddle = ([x, y, z]: Point, side: number, out: number, dip: number) => (u: number, v: number): Point => {
  const [co, so, cd, sd] = [Math.cos(out), Math.sin(out), Math.cos(dip), Math.sin(dip)];
  return [x + u * co * cd - v * co * sd, y + u * sd + v * cd, side * (z + u * so * cd - v * so * sd)];
};
/** Lays out a wing that grows from `at`: `down` is how far it hangs, `back` how far it is swept and `twist` how far its front edge dips. */
export const wing = ([x, y, z]: Point, side: number, down: number, back: number, twist: number) => {
  const [sd, cd, sb, cb, ct, st] = [Math.sin(down), Math.cos(down), Math.sin(back), Math.cos(back), Math.cos(twist), Math.sin(twist)];
  return (u: number, v: number): Point => [x + u * sb + v * cb * ct, y + u * cb * sd - v * (sb * sd * ct - cd * st), side * (z + u * cb * cd - v * (sb * cd * ct + sd * st))];
};
/** A line on the skin with its places the same distance apart. */
export const even = (line: Spot[], n: number): Spot[] => {
  const far = [0]; for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(...add(line[i].p, line[i - 1].p, -1)));
  return Array.from({ length: n + 1 }, (_, j) => { const d = (j / n) * far[far.length - 1], i = Math.max(1, far.findIndex((f) => f >= d - 1e-6)), t = (d - far[i - 1]) / (far[i] - far[i - 1] || 1), [a, b] = [line[i - 1], line[i]]; return { p: add(a.p, add(b.p, a.p, -1), t), out: add(a.out, add(b.out, a.out, -1), t) }; });
};
/** Something long and round, through some places, with how thick it is at each. */
export const limb = (p: Point[], r: number[], per = 5): Ring[] => smooth(p.map((q, i) => [...q, r[i]]), per).map(([x, y, z, k]) => ({ c: [x, y, z], r: Math.max(0.2, k) }));
/** Something that was turned on a wheel: its radius at each height, about an upright line. */
export const turned = (x: number, z: number, ...at: Flat[]): Ring[] => at.map(([y, r]) => ({ c: [x, y, z], u: [r, 0, 0], v: [0, 0, r] }));


// ── how it stands ────────────────────────────────────────────

export interface Stand {
  /** Which way it looks: 0 is left, a quarter turn is at you and half a turn is right. */
  yaw: number;
  /** How far its nose is up. */
  lean?: number;
  /** How far the way its head points is ahead of its tail, as it turns. */
  curl?: number;
  /** How far it rolls to one side. */
  roll?: number;
  /** How far down on it you look. */
  above?: number;
  /** How far each slice of it points to one side as it swims, by how far along it is. */
  sway?: (x: number) => number;
  /** Its two ends. It turns about the middle of them. */
  ends: Flat;
}
const SLICES = 28;
/** From a place on a creature to a place in the picture, and how near that is. */
export function stand({ yaw, lean = 0, curl = 0, roll = 0, above = 0, sway, ends: [a, b] }: Stand): (p: Point) => Point {
  const step = (b - a) / SLICES, mid = (a + b) / 2, way = Array.from({ length: SLICES + 1 }, (_, i) => { const x = a + i * step; return (curl * (mid - x)) / (b - a) + (sway?.(x) ?? 0); });
  // its middle line, bent by how far each slice of it points to one side
  const path: Flat[] = [[0, 0]];
  for (let i = 1; i <= SLICES; i++) { const h = (way[i - 1] + way[i]) / 2; path.push([path[i - 1][0] + Math.cos(h) * step, path[i - 1][1] - Math.sin(h) * step]); }
  const [mx, mz] = path[SLICES / 2], [cy, sy, cl, sl, cr, sr, ca, sa] = [yaw, lean, roll, above].flatMap((v) => [Math.cos(v), Math.sin(v)]);
  return ([x0, y0, z0]) => {
    const t = Math.min(SLICES - 1e-6, Math.max(0, (x0 - a) / step)), i = Math.floor(t), f = t - i, h = way[i] + (way[i + 1] - way[i]) * f, past = x0 - Math.min(b, Math.max(a, x0));
    const y1 = y0 * cr - z0 * sr, z1 = y0 * sr + z0 * cr;
    const x = path[i][0] + (path[i + 1][0] - path[i][0]) * f - mx + z1 * Math.sin(h) + past * Math.cos(h), z = path[i][1] + (path[i + 1][1] - path[i][1]) * f - mz + z1 * Math.cos(h) - past * Math.sin(h);
    const x2 = x * cl - y1 * sl, y2 = x * sl + y1 * cl, z3 = z * cy - x2 * sy;
    return [x2 * cy + z * sy, y2 * ca + z3 * sa, z3 * ca - y2 * sa];
  };
}

// ── the picture ──────────────────────────────────────────────

/** One piece as it's drawn: what is filled, where the line goes round it, the lines on it and the dots. */
export interface Layer {
  skin: Flat[][];
  /** Where the line goes round it, and the part of that which is left when it grows out of something else. */
  rim: Flat[][];
  edge: Flat[][];
  /** Fins are drawn a little fat, so one seen from its edge is still there. */
  fins: Flat[][];
  patches: { p: Flat[]; tone: 0 | 1 | 2 }[];
  marks: Flat[][];
  dots: { x: number; y: number; r: number; thin: number; turn: number }[];
  /** How much of `skin` is its body. The rest are limbs, and those have no darker underside. */
  body: number;
  /** 0 for its own colour, 1 for the one its far side has. */
  tone: number;
  /** How far up its light side ends, which is how round it looks. */
  shade: number;
  /** It grows out of something else. */
  rooted: boolean;
}

/** Every direction there is, in steps. */
const round = (() => { const kept = new Map<number, Flat[]>(); return (n: number): Flat[] => { if (!kept.has(n)) kept.set(n, Array.from({ length: n }, (_, i): Flat => [Math.cos((i / n) * Math.PI * 2), Math.sin((i / n) * Math.PI * 2)])); return kept.get(n)!; }; })();
/** How far a slice reaches in each direction, and the place on its edge where it does. */
function reaches(g: Ring, to: (p: Point) => Point, ways: Flat[]): { far: number; p: Flat }[] {
  const m = to(g.c);
  if ("r" in g) return ways.map(([a, b]) => ({ far: m[0] * a + m[1] * b + g.r, p: [m[0] + a * g.r, m[1] + b * g.r] }));
  // one that runs along the creature bends with it, so both of its ends count
  const f = to(add(g.c, g.u)), e = g.u[0] ? to(add(g.c, g.u, -1)) : add(add(m, m), f, -1), [x, y] = add(e, add(f, e, -1), 0.5), [p, q] = [f[0] - x, f[1] - y], [r, s] = add(to(add(g.c, g.v)), m, -1);
  return ways.map(([a, b]) => { const m = p * a + q * b, n = r * a + s * b, l = Math.sqrt(m * m + n * n) || 1; return { far: x * a + y * b + l, p: [x + (p * m + r * n) / l, y + (q * m + s * n) / l] }; });
}
/** An outline, and which of its sides can be an edge of the whole chain. The others are inside the next slice, so no line is drawn there. */
interface Loop { p: Flat[]; on: boolean[] }
type Ball = [x: number, y: number, r: number];
/** The outline round a ball and the next one: an arc of each, and the two lines that touch both. */
function round2(balls: Ball[], i: number, fine: number): Loop {
  const [a, b] = [balls[i], balls[i + 1]], far = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const arc = ([x, y, r]: Ball, from: number, by: number, next?: Ball): Loop => {
    const n = Math.max(1, Math.round((fine * by) / Math.PI / 2)), way = Array.from({ length: n + 1 }, (_, j): Flat => { const t = from + (by * j) / n; return [Math.cos(t), Math.sin(t)]; });
    const out = way.map(([u, v]) => !next || (next[0] - x) * u + (next[1] - y) * v + next[2] < r + 0.01);
    return { p: way.map(([u, v]) => [x + u * r, y + v * r]), on: out.map((o, j) => j === n || o || out[j + 1]) };
  };
  if (far <= Math.abs(a[2] - b[2]) + 1e-3) return arc(a[2] > b[2] ? a : b, 0, Math.PI * 2);
  const way = Math.atan2(b[1] - a[1], b[0] - a[0]), open = Math.acos((a[2] - b[2]) / far), one = arc(a, way + open, Math.PI * 2 - open * 2, balls[i - 1]), two = arc(b, way - open, open * 2, balls[i + 2]);
  return { p: [...one.p, ...two.p], on: [...one.on, ...two.on] };
}
/** The sides of an outline that are on, as lines. */
const sides = ({ p, on }: Loop): Flat[][] => { const all: Flat[][] = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (on[i]) { if (i && on[i - 1]) all[all.length - 1].push(b); else all.push([a, b]); } }); return all; };
/** Only its corners near those. Whatever that cuts off is inside the next slice as well. */
const trimmed = ({ p, on }: Loop): Flat[] => p.filter((_, i) => [-2, -1, 0, 1].some((k) => on[(i + k + p.length) % p.length]));
const area = (p: Flat[]): number => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0);
/** The parts of a list where something holds, each as a list of its own. */
const runs = <T>(all: T[], ok: (v: T, i: number) => boolean): T[][] => { const parts: T[][] = [[]]; all.forEach((v, i) => { if (ok(v, i)) parts[parts.length - 1].push(v); else if (parts[parts.length - 1].length) parts.push([]); }); return parts.filter((p) => p.length > 1); };

/** What a creature looks like from where you are, furthest piece first. `fine` is how many points go round each slice, and only every `skip` slices are drawn. */
export function view(pieces: Piece[], to: (p: Point) => Point, fine = 24, skip = 1): Layer[] {
  const flat = ([x, y]: Point): Flat => [x, y], body = pieces.find((s) => s.core) ?? pieces[0], middle = to(body.at)[2];
  const facing = ({ p, out }: Spot): Point => { const a = to(p), b = to(add(p, out, 0.5)); return [(b[0] - a[0]) * 2, (b[1] - a[1]) * 2, (b[2] - a[2]) * 2]; };
  const placed = pieces.filter((s) => !s.shy || facing({ p: s.at, out: s.out! })[2] > 0).map((s) => {
    const z = to(s.at)[2], out = s.out && facing({ p: s.at, out: s.out })[2], order = s === body ? middle : s.under || (out !== undefined && out <= (s.when ?? 0)) ? Math.min(z, middle - 0.1) : out !== undefined ? Math.max(z, middle + 0.1) : z;
    return { s, order, far: out !== undefined && !s.when ? out * 45 : z };
  });
  const hull = (chain: Ring[]): Loop[] => {
    const all = chain.filter((_, i) => !(i % skip) || i === chain.length - 1), [g] = all;
    if (all.length > 1 && all.every((q) => "r" in q)) { const balls = all.map((q): Ball => { const [x, y] = to(q.c); return [x, y, (q as { r: number }).r]; }); return balls.slice(1).map((_, i) => round2(balls, i, Math.min(fine, 28))); }
    // round two slices that are joined, the outline is whichever of them reaches further that way. Thin ones need more ways than round ones
    const ways = round("u" in g && Math.hypot(...g.u) > 4 * Math.hypot(...g.v) ? fine * 2 : fine), far = all.map((q) => reaches(q, to, ways));
    if (far.length < 2) return far.map((b) => ({ p: b.map((q) => q.p), on: b.map(() => true) }));
    return far.slice(1).map((b, i) => {
      const who = b.map((q, j) => (far[i][j].far > q.far ? i : i + 1)), out = who.map((m, j) => !(far[m === i ? i - 1 : i + 2]?.[j].far > far[m][j].far + 0.01));
      return { p: who.map((m, j) => far[m][j].p), on: who.map((m, j) => { const next = (j + 1) % who.length; return m !== who[next] || out[j] || out[next]; }) };
    }).filter((l) => l.on.some(Boolean));
  };
  const layer = (some: Piece[], far: number, behind: boolean): Layer => {
    const [s] = some, trunk = s.round.slice(0, 1).flatMap(hull), loops = [...trunk, ...some.flatMap((q) => q.round.slice(q === s ? 1 : 0).flatMap(hull))], rim = loops.flatMap(sides), roots = behind ? undefined : s.root?.map(({ p, q, r }) => { const a = to(p), b = to(q), l = Math.hypot(...add(b, a, -1)) || 1; return { at: a, r: r * clamp((Math.hypot(b[0] - a[0], b[1] - a[1]) / l - 0.35) / 0.35) }; });
    return {
      skin: loops.map(trimmed), rim, body: trunk.length, rooted: !!roots, tone: s.dark ? 1 : s.core || s.lit ? 0 : clamp(-far / 9),
      edge: !roots ? rim : rim.flatMap((p) => runs(p, ([x, y]) => !roots.some(({ at: [u, v], r }) => Math.hypot(x - u, y - v) < r))),
      fins: some.flatMap(({ flat: f }) => f.map((p) => p.map((q) => flat(to(q)))).map((p) => (area(p) < 0 ? p.reverse() : p))),
      marks: some.flatMap(({ marks, lips }) => [...marks.map((l) => [l, 0.3] as const), ...lips.map((l) => [l, 0.05] as const)]).flatMap(([l, cut]) => { const on = (q: Spot) => facing(q)[2] > cut; return l.length < 4 && !l.every(on) ? [] : runs(l, on).map((p) => p.map((q) => flat(to(q.p)))).filter((p) => p.reduce((n, [x, y], i) => n + (i ? Math.hypot(x - p[i - 1][0], y - p[i - 1][1]) : 0), 0) > 4); }),
      patches: some.flatMap((q) => q.patches).flatMap(({ top, low, tone, cut = 0, whole }) => {
        const on = top.map((t) => facing(t)[2] > cut), last = top.length - 1, all = whole && !on.every(Boolean);
        // one that goes on round the edge is drawn a little past that, and the outline ends it
        const past = (l: Spot[], i: number): Flat[] => { if (i === 0 || i === last) return []; const [x, y] = to(l[i].p), [u, v] = facing(l[i]); return [[x + u * 9, y + v * 9]]; }, put = (l: Spot[], r: number[]) => [...past(l, r[0]), ...r.map((i) => flat(to(l[i].p))), ...past(l, r[r.length - 1])];
        return all ? [] : runs(top.map((_, i) => i), (i) => on[i]).map((r) => ({ p: [...put(top, r), ...put(low, r).reverse()], tone }));
      }),
      // an eye shuts just before the skin under it goes round the edge, or when it would touch the one that is nearer, and keeps inside the outline until then
      dots: some.flatMap((q) => q.dots).flatMap((d) => { const [x, y, z] = facing(d), [a, b, c] = d.look ? facing({ p: d.p, out: d.look }) : [x, y, z], [px, py] = to(d.p), open = clamp((z - 0.1) / 0.12), r = d.r * (0.6 + 0.4 * open), thin = Math.min(1, 0.3 + c * 0.8), back = r * 1.15 * Math.hypot(x, y); return open ? [{ z, x: px - x * back, y: py - y * back, r, thin, turn: Math.atan2(b, a) }] : []; }).filter((d, _, all) => !all.some((e) => e.z > d.z && Math.hypot(e.x - d.x, e.y - d.y) < e.r * e.thin + d.r * d.thin + 1.2)),
      shade: s.core && !s.plain ? 0.3 * Math.max(0, ...s.round.slice(0, 1).map((c) => c.reduce((m, g) => m + ("r" in g ? g.r : Math.max(Math.abs(g.u[1]) + Math.abs(g.v[1]), Math.min(Math.hypot(...g.u), Math.hypot(...g.v)))), 0) / c.length)) : 0,
    };
  };
  const joined = placed.filter(({ s, far }) => s.joins && far > middle).map(({ s }) => s);
  return placed.filter(({ s }) => !joined.includes(s)).sort((a, b) => a.order - b.order).map(({ s, far, order }) => layer(s === body ? [s, ...joined] : [s], far, order < middle));
}

/** How far a creature reaches: left, right, up and down. */
export function extent(pieces: Piece[], to: (p: Point) => Point): [number, number, number, number] {
  const e: [number, number, number, number] = [1e9, -1e9, 1e9, -1e9], grow = ([x, y]: Point, a = 0, b = a) => { e[0] = Math.min(e[0], x - a); e[1] = Math.max(e[1], x + a); e[2] = Math.min(e[2], y - b); e[3] = Math.max(e[3], y + b); };
  for (const s of pieces) {
    for (const g of s.round.flat()) { const c = to(g.c); if ("r" in g) grow(c, g.r); else { const [u, v] = [g.u, g.v].map((d) => add(to(add(g.c, d)), c, -1)); grow(c, Math.hypot(u[0], v[0]), Math.hypot(u[1], v[1])); } }
    for (const q of s.flat.flat()) grow(to(q));
  }
  return e;
}

/** A place as text. Rounding is quicker than `toFixed`, and the front page has thousands of these. */
const at = ([x, y]: Flat, more: number): string => { const k = 10 ** more; return `${Math.round(x * k) / k} ${Math.round(y * k) / k}`; };
const half = ([x, y]: Flat, [u, v]: Flat): Flat => [(x + u) / 2, (y + v) / 2];
const straight = (all: Flat[][]): string => all.map((p) => `M${p.map((q) => at(q, 1)).join("L")}Z`).join("");
/** The curve through the middle of each side of a shape, or along a line to its end. Each `T` bends the way the one before it left off, which is what the corners between the middles would ask for. */
const soft = (all: Flat[][], shut = true): string => all.map((p) => {
  const n = p.length, mid = p.slice(1).map((q, i) => half(p[i], q));
  return shut ? `M${at(half(p[n - 1], p[0]), 2)}Q${at(p[0], 2)} ${at(mid[0], 2)}T${[...mid.slice(1), half(p[n - 1], p[0])].map((q) => at(q, 2)).join(" ")}Z` : n < 3 ? `M${at(p[0], 1)}L${at(p[n - 1], 1)}` : `M${at(p[0], 2)}Q${at(p[1], 2)} ${at(mid[1], 2)}${n > 3 ? `T${mid.slice(2).map((q) => at(q, 2)).join(" ")}` : ""}L${at(p[n - 1], 2)}`;
}).join("");
/** The same picture for a page: every part has a class, and the page says what colour each of them is. `name` is for its clips, which have to be the only ones on the page. */
export function svg(layers: Layer[], name: string): string {
  const put = (kind: string, d: string, more = "") => (d ? `<path class="${kind}" d="${d}"${more}/>` : ""), far = (tone: number) => (tone ? ` style="--dim:${Math.round(tone * 100)}%"` : "");
  return layers.filter((l) => l.rooted).map((l) => put("ink", soft(l.skin))).join("") + layers.map((l, i) => {
    const skin = soft(l.skin), fins = straight(l.fins), id = `${name}-${i}`, on = l.patches.map((s) => put(["pale", "dark", "fin"][s.tone], straight([s.p]))).join("") + l.dots.map((d) => `<ellipse rx="${(d.r * d.thin).toFixed(1)}" ry="${d.r.toFixed(1)}" transform="translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${Math.round((d.turn * 180) / Math.PI)})"/>`).join("");
    const body = soft(l.skin.slice(0, l.body)), clip = (d: string, n: string, inside: string) => (inside && `<clipPath id="${id}${n}"><path d="${d}"/></clipPath><g clip-path="url(#${id}${n})">${inside}</g>`);
    const round = l.shade ? put("skin", body, far(0.45)) + clip(body, "", put("skin", body, ` transform="translate(0 ${(-l.shade).toFixed(1)})"`)) + put("skin", soft(l.skin.slice(l.body))) : put("skin", skin, far(l.tone));
    return put("ink", (l.rooted ? soft(l.edge, false) : skin) + fins) + put("fin", fins) + round + clip(skin, "e", on) + put("mark", soft(l.marks, false));
  }).join("");
}
/** Only its shape. Its fins are a path of their own, since one that is folded over would leave a hole in what it crosses. */
export const shadow = (layers: Layer[]): string => [straight(layers.flatMap((l) => l.fins)), soft(layers.flatMap((l) => l.skin))].map((d) => (d ? `<path class="skin" d="${d}"/>` : "")).join("");

/** How thick a fin is. */
const FAT = 1.5;
/** A creature's own colour, the one its fins and its far side have, and its line. When they are all the same it is only a shape. */
export interface Ink { skin: string; fin: string; line: string }
/** Draw it with its middle at x and y. */
export function paint(c: CanvasRenderingContext2D, layers: Layer[], x: number, y: number, k: number, { skin, fin, line }: Ink, lw: number): void {
  const straight = (o: Path2D, all: Flat[][]) => { for (const p of all) { p.forEach(([u, v], i) => (i ? o.lineTo(x + u * k, y + v * k) : o.moveTo(x + u * k, y + v * k))); o.closePath(); } return o; };
  // it curves through the middle of each side, so no corner shows however big it is
  const soft = (o: Path2D, all: Flat[][], shut: boolean) => {
    for (const p of all) {
      const n = p.length, z = p[n - 1], a = p[0];
      if (shut) o.moveTo(x + ((z[0] + a[0]) / 2) * k, y + ((z[1] + a[1]) / 2) * k); else o.moveTo(x + a[0] * k, y + a[1] * k);
      for (let i = shut ? 0 : 1; i < (shut ? n : n - 1); i++) { const a = p[i], b = p[(i + 1) % n]; o.quadraticCurveTo(x + a[0] * k, y + a[1] * k, x + ((a[0] + b[0]) / 2) * k, y + ((a[1] + b[1]) / 2) * k); }
      if (shut) o.closePath(); else o.lineTo(x + z[0] * k, y + z[1] * k);
    }
    return o;
  };
  const fill = (p: Path2D, colour: string) => { c.fillStyle = colour; c.fill(p); }, ink = (p: Path2D, wide: number, colour = line) => { c.strokeStyle = colour; c.lineWidth = wide; c.stroke(p); };
  if (line === skin) {
    for (const p of [straight(new Path2D(), layers.flatMap((l) => l.fins)), soft(new Path2D(), layers.flatMap((l) => l.skin), true)]) { fill(p, skin); ink(p, lw * 2, skin); }
    return;
  }
  // a line goes round all of it first, so there is no hole in that wherever one piece grows out of another
  for (const l of layers) if (l.rooted) ink(soft(new Path2D(), l.rim, false), lw * 2);
  for (const l of layers) {
    const body = soft(new Path2D(), l.skin, true), colour = l.tone ? tint(skin, fin, l.tone) : skin;
    if (l.skin.length) ink(soft(new Path2D(), l.edge, false), lw * 2);
    if (l.fins.length) { const f = straight(new Path2D(), l.fins); ink(f, lw * 2 + FAT * k); fill(f, fin); ink(f, FAT * k, fin); }
    if (l.skin.length) fill(body, colour);
    // the light comes from over it, so its light side is the same shape again a little higher. On a small one that would only be another line
    if (l.shade * k > 3) {
      const trunk = soft(new Path2D(), l.skin.slice(0, l.body), true);
      c.save(); c.clip(trunk); fill(trunk, tint(skin, fin, 0.45)); c.translate(0, -l.shade * k); fill(trunk, skin); c.restore();
      if (l.skin.length > l.body) fill(soft(new Path2D(), l.skin.slice(l.body), true), colour);
    }
    if (l.patches.length || l.dots.length) {
      c.save(); c.clip(body);
      for (const s of l.patches) { const p = straight(new Path2D(), [s.p]), is = [skin, line, fin][s.tone]; fill(p, is); ink(p, 0.6, is); }
      c.fillStyle = line;
      for (const d of l.dots) { const r = Math.max(1.5 * Math.min(1, d.r), d.r * k); c.beginPath(); c.ellipse(x + d.x * k, y + d.y * k, r * d.thin, r, d.turn, 0, 7); c.fill(); }
      c.restore();
    }
    if (l.marks.length) ink(soft(new Path2D(), l.marks, false), lw);
  }
}
