import data from "./data.json";

/** Which version of the hit is playing, each adding to the last: the number alone, movement, shake, and the splash that makes it everything. */
export type Mode = 0 | 1 | 2 | 3;

const TABLE = data.hits.each;
/** The damage the slider covers, from a small unit's health to the Giant's boulder, and the health the target starts with. */
export const SOFTEST = data.hits.from, HARDEST = SOFTEST + TABLE.length - 1, FULL = HARDEST;
/** What the hit adds, in pixels at the figure's larger size, seconds and drops, and the size of its number. */
export interface Effects { shove: number; freeze: number; shake: number; drops: number; text: number }
/** The game's own effects for this much damage, or the part of them this version shows. */
export function effects(damage: number, mode: Mode): Effects {
  const [drops, shake, freeze, knock, text] = TABLE[damage - SOFTEST], shove = (knock * 84) / 62;
  return { shove: mode ? shove : 0, freeze: mode ? freeze : 0, shake: mode > 1 ? shake : 0, drops: mode > 2 ? drops : 0, text: mode > 2 ? text : mode ? 24 : 16 };
}

const WIND = 260, FLY = 260, HOME = 470;   // ms: lean back, fly across, hop home
export const LAND = WIND + FLY;
export const END = 1800;
/** The moment each version is shown at when nothing moves. */
export const moment = (mode: Mode, add: Effects) => (mode ? LAND + add.freeze * 1000 + (mode > 2 ? 100 : 70) : 400);
/** How far off the ground the two squares meet, in hitter sizes. */
export const LIFT = 0.35;

export interface Shape { x: number; y: number; sx: number; sy: number; turn: number }
export interface Pose {
  hitter: Shape;
  target: Shape;
  shut: boolean;                 // the target's eyes
  shakeX: number; shakeY: number;
  health: number;
  number: { scale: number; rise: number; fade: number };
  marks: number;                 // impact lines, 0 gone to 1 full
  since: number;                 // ms since the squares came apart, for the drops; negative before it
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const out = (k: number) => 1 - (1 - k) ** 3;
const back = (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;   // overshoots, then settles

/** Where everything is `t` ms after the press. `reach` is the gap to contact and `a` the hitter's size, in px; `k` scales the effects. */
export function pose(t: number, mode: Mode, add: Effects, damage: number, reach: number, a: number, k: number): Pose {
  const hold = add.freeze * 1000, dent = 14 * k;   // dent: how far the hitter presses in
  const rest: Shape = { x: 0, y: 0, sx: 1, sy: 1, turn: 0 };
  const p: Pose = { hitter: { ...rest }, target: { ...rest }, shut: false, shakeX: 0, shakeY: 0, health: FULL, number: { scale: 0, rise: 0, fade: 1 }, marks: 0, since: -1 };
  if (mode === 0) {
    p.health = FULL - damage;
    p.number = { scale: 1, rise: 0, fade: 1 - clamp((t - 1300) / 300) };
    return p;
  }
  const h = p.hitter;
  if (t < WIND) {
    const e = out(clamp(t / WIND));
    h.x = -0.26 * a * e; h.sx = mix(1, 1.16, e); h.sy = mix(1, 0.8, e); h.turn = -6 * e;
    return p;
  }
  if (t < LAND) {
    const f = (t - WIND) / FLY, e = 0.35 * f + 0.65 * f * f;
    h.x = mix(-0.26 * a, reach, e); h.y = -a * (LIFT * f + 4 * f * (1 - f)); h.sx = 1 + 0.28 * Math.sin(Math.PI * f); h.sy = 1 - 0.16 * Math.sin(Math.PI * f); h.turn = mix(-14, 10, f);
    return p;
  }
  const u = t - LAND - hold;
  p.since = u;
  p.shut = u < 280;
  if (u < 0) {   // the freeze: both squares held at their most squashed, pressed together
    Object.assign(h, { x: reach + 0.17 * a + dent, y: -a * (LIFT - 0.13), sx: 0.66, sy: 1.26 });
    Object.assign(p.target, { x: dent - 0.054 * a * 2, sx: 0.88, sy: 1.07 });
    p.marks = 1;
    return p;
  }
  const home = clamp(u / HOME), settle = clamp(u / 260);
  h.sx = mix(0.7, 1, back(settle)); h.sy = mix(1.22, 1, back(settle));
  h.x = mix(reach, 0, out(home)); h.y = -a * (LIFT * (1 - home) + 3 * home * (1 - home));
  if (u > HOME) { const s = Math.sin(Math.PI * clamp((u - HOME) / 180)); h.sx = 1 + 0.12 * s; h.sy = 1 - 0.14 * s; }
  const kick = (u / 75) * Math.exp(1 - u / 75);   // out in 75 ms, then eases back
  p.target = { x: add.shove * k * kick, y: 0, sx: 1 - 0.08 * kick, sy: 1 + 0.05 * kick, turn: (add.shove / 58) * 9 * kick };
  const amp = add.shake * k * Math.exp(-u / 120);
  p.shakeX = amp * Math.cos(u / 11); p.shakeY = amp * 0.6 * Math.sin(u / 8);
  p.health = FULL - damage * out(clamp(u / 220));
  p.number = { scale: back(clamp(u / (mode > 2 ? 240 : 160))), rise: out(clamp(u / 700)), fade: 1 - clamp((u - 900) / 250) };
  p.marks = 1 - clamp(u / 90);
  return p;
}

export interface Drop { angle: number; reach: number; r: number }

const ring = (n: number, from: number, to: number, reach: number[], r: number[]): Drop[] =>
  Array.from({ length: n }, (_, i) => ({ angle: ((from + (to - from) * (n > 1 ? i / (n - 1) : 0.5)) * Math.PI) / 180, reach: reach[i % reach.length], r: r[i % r.length] }));
/** A splash of `n` drops, the same every time: small drops thrown furthest, large ones least, all up and back off the blow, clear of its number. More of them fly further. */
export function splash(n: number): Drop[] {
  const large = Math.round(n * 0.15), middle = Math.round(n * 0.35), far = 0.62 + n / 120, fat = 0.72 + n / 160;
  return [...ring(n - large - middle, -178, -96, [150, 160, 190, 206, 170], [4.4, 3.6, 5]), ...ring(middle, -172, -98, [112, 92, 128], [6.6, 5.6]), ...ring(large, -164, -104, [58, 74], [10, 8.6])]
    .map((d) => ({ ...d, reach: d.reach * far, r: d.r * fat }));
}
/** The most drops any hit in the figure throws. */
export const DROPS = Math.max(...TABLE.map((row) => row[0]));

const FALL = 2100, BURST = 0.09;   // px a second each second; seconds in which a drop covers most of its reach

/** One drop `ms` after the splash, from a point `high` px above the ground: it bursts out, slows, falls, spreads where it lands and drains away. */
export function drop(d: Drop, ms: number, high: number, k: number): { x: number; y: number; rx: number; ry: number; turn: number } {
  const s = Math.max(0, ms) / 1000, big = d.r * k ** 0.75, out = (t: number) => d.reach * k * (1 - Math.exp(-t / BURST));
  const Y = (t: number) => Math.sin(d.angle) * out(t) + 0.5 * FALL * k * t * t;
  let land = 0;
  while (land < s && Y(land) < high - big * 1.5) land += 0.004;   // stops at the ground, or now if it is still in the air
  const at = Math.min(s, land), flat = clamp((s - land) / 0.09), r = big * clamp(ms / 30) * (1 - clamp((ms - 720) / 400));
  const fast = (d.reach * k * Math.exp(-at / BURST)) / BURST, vx = Math.cos(d.angle) * fast, vy = Math.sin(d.angle) * fast + FALL * k * at;
  const long = 1 + 0.7 * clamp(Math.hypot(vx, vy) / (900 * k)), ry = r * mix(1 / Math.sqrt(long), 0.42, flat);
  return { x: Math.cos(d.angle) * out(at), y: mix(Y(at), high - ry, flat), rx: r * mix(long, 1.9, flat), ry, turn: (1 - flat) * (Math.atan2(vy, vx) * 180) / Math.PI };
}
