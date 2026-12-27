import { brow, draw, focus, middle, smooth, spearAt, tailAt, type Pose, type Shape } from "./rig";
import type { Tiger, XY } from "./tigers";

export const MOVES = ["Idle", "Run", "Jump", "Taunt", "Melee attack", "Magic attack"] as const;
export type Move = (typeof MOVES)[number];

/** A key pose: when it is reached, how the tiger gets there and what is not at rest in it. */
export type Key = [ms: number, ease: keyof typeof EASE, pose: Pose];
const EASE = {
  even: (t: number) => t,
  smooth: (t: number) => t * t * (3 - 2 * t),
  /** Fast away, then settling. */
  out: (t: number) => 1 - (1 - t) ** 3,
  /** Rising against gravity, and falling with it. */
  rise: (t: number) => 1 - (1 - t) ** 2,
  fall: (t: number) => t * t,
  /** A little past the pose, then back to it. */
  over: (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
};
export interface Clip { ms: number; loop?: boolean; pose: (t: number) => Pose; hit?: number; cast?: [from: number, go: number] }

const blend = (a: Pose, b: Pose, u: number): Pose => {
  const out: Pose = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof Pose>) { const d = k === "squash" || k === "eye" ? 1 : 0; out[k] = (a[k] ?? d) + ((b[k] ?? d) - (a[k] ?? d)) * u; }
  return out;
};
/** Play a list of key poses, starting and ending at rest. */
export const keys = (list: Key[], more: Partial<Clip> = {}): Clip => ({
  ms: list[list.length - 1][0], ...more,
  pose: (t) => {
    const i = list.findIndex(([ms]) => t < ms);
    if (i < 0) return list[list.length - 1][2];
    const [t0, , a] = i ? list[i - 1] : ([0, "even", {}] as Key), [t1, ease, b] = list[i];
    return blend(a, b, EASE[ease]((t - t0) / (t1 - t0)));
  },
});
const TAU = Math.PI * 2, wave = (p: number) => Math.sin(p * TAU);
/** One foot's path through a stride: pushed back along the ground, then lifted and swung forward. */
const stride = (i: 0 | 1 | 2 | 3, phase: number, reach: number, lift: number, down: number): Pose => {
  const p = ((phase % 1) + 1) % 1, u = (p - down) / (1 - down), go = EASE.smooth(u);
  return p < down ? { [`l${i}x`]: reach * (1 - (2 * p) / down) } : { [`l${i}x`]: reach * (2 * go - 1), [`l${i}y`]: -lift * Math.sin(Math.PI * u), [`l${i}a`]: 55 * Math.sin(Math.PI * Math.min(1, u * 1.25)) * (1 - u) - 14 * Math.sin(Math.PI * u) * u };
};
/** Eyes shut for a moment, at each of these times. */
const blink = (t: number, ...at: number[]) => (at.some((a) => t > a && t < a + 130) ? 0.12 : 1);
/** 0, then 1 between two times, then 0 again, easing over `soft` on both sides. */
const during = (t: number, a: number, b: number, soft = 160) => EASE.smooth(Math.max(0, Math.min(1, (t - a) / soft))) * EASE.smooth(Math.max(0, Math.min(1, (b - t) / soft)));

const BABY: Record<Move, Clip> = {
  Idle: { ms: 5200, loop: true, pose: (t) => { const b = wave(t / 1300), look = during(t, 1500, 2700) - during(t, 3500, 4500); return { squash: 1 + 0.022 * b, hr: 1.4 * wave(t / 2600) + look * 2, hx: 0.8 * wave(t / 2600), fx: look * 7, fy: -b * 0.5, eye: blink(t, 1400, 3400, 4700), tail: 5 * wave(t / 2600 - 0.15), curl: -8 * wave(t / 2600 - 0.25) }; } },
  Run: { ms: 360, loop: true, pose: (t) => { const p = t / 360; return { ...stride(0, p, 21, 19, 0.42), ...stride(1, p + 0.5, 21, 19, 0.42), y: -4 - 4 * wave(2 * p + 0.05), squash: 1 + 0.07 * wave(2 * p - 0.1), hr: 11 + 5 * wave(p), fx: 5, fy: -1, tail: 24, curl: -30 + 14 * wave(2 * p), open: 0.45 }; } },
  Jump: keys([
    [150, "out", { squash: 0.66, eye: 0.5, fy: 3, tail: 14 }], [230, "smooth", { squash: 0.62, eye: 0.4, fy: 4, tail: 18 }],
    [290, "out", { y: -14, squash: 1.26, fy: -4, l0a: 55, l1a: 60, open: 0.6 }], [560, "rise", { y: -66, squash: 1.04, turn: 6, fy: 0, l0y: -9, l1y: -11, l0x: -4, l1x: 6, open: 1, curl: -20 }],
    [830, "fall", { y: 0, squash: 1.18, fy: 3, l0a: -10, l1a: -10, open: 0.5 }], [885, "out", { squash: 0.6, fy: 6, eye: 0.15 }], [960, "smooth", { squash: 0.64, fy: 5, eye: 0.15 }],
    [1130, "out", { squash: 1.1, fy: -2 }], [1300, "smooth", { squash: 0.97 }], [1450, "smooth", {}],
  ], { hit: 835 }),
  Taunt: keys([
    [130, "out", { squash: 0.76, hr: -6, tail: 12 }], [250, "rise", { y: -15, hr: -17, squash: 1.1, l0y: -3, l1y: -8, open: 0.5 }], [370, "fall", { hr: -8, squash: 0.8 }],
    [490, "rise", { y: -15, hr: 17, squash: 1.1, l0y: -8, l1y: -3, open: 0.5 }], [610, "fall", { hr: 8, squash: 0.72, fy: 3 }],
    [690, "over", { hr: 15, squash: 0.95, fx: 6, open: 0.6, tongue: 1, eye: 0.35, tail: -22 }], [900, "smooth", { hr: 10, squash: 0.9, fx: 6, open: 0.6, tongue: 1.2, eye: 0.35, tail: 12 }], [1100, "smooth", { hr: 15, squash: 0.94, fx: 6, open: 0.6, tongue: 1, eye: 0.35, tail: -20 }],
    [1290, "smooth", { hr: 11, squash: 0.9, fx: 6, open: 0.6, tongue: 1.2, eye: 0.35, tail: 8 }], [1420, "out", { squash: 0.86, fx: 2 }], [1650, "smooth", {}],
  ]),
  "Melee attack": keys([
    [110, "out", { x: -8, squash: 0.74, hr: -16, hx: -5, eye: 0.5, fx: -3, tail: 16 }], [290, "smooth", { x: -10, squash: 0.68, hr: -20, hx: -7, eye: 0.4, fx: -4, fy: 3, tail: 22 }],
    [340, "out", { x: 48, y: -20, squash: 0.94, turn: 30, hr: 8, fx: 7, l0x: -16, l0y: -5, l0a: 45, l1x: -12, l1y: -9, l1a: 50, open: 0.3, tail: 8, eye: 0.3 }],
    [450, "smooth", { x: 53, y: -21, squash: 0.88, turn: 34, hr: 9, fx: 8, l0x: -17, l0y: -5, l0a: 50, l1x: -13, l1y: -9, l1a: 55, open: 0.3, tail: 12, eye: 0.2 }],
    [620, "rise", { x: 32, y: -27, turn: -14, squash: 1.08, l0y: -5, l1y: -7, l0a: -10, l1a: -10, open: 0.8 }], [790, "fall", { x: 18, y: 0, squash: 1.05 }], [840, "out", { x: 16, squash: 0.68, fy: 4, eye: 0.2 }],
    [970, "rise", { x: 8, y: -7, squash: 1.08, l0y: -3, l1y: -4 }], [1080, "fall", { squash: 0.98 }], [1130, "out", { squash: 0.84 }], [1350, "smooth", {}],
  ], { hit: 338 }),
  "Magic attack": keys([
    [130, "out", { squash: 0.78, hr: 8, eye: 0.4, fy: 4 }], [300, "smooth", { squash: 1.06, hr: -10, hx: -3, fy: -3, open: 0.5, eye: 0.6, tail: 10 }], [680, "smooth", { squash: 1.15, hr: -17, hx: -7, fy: -5, open: 0.7, eye: 0.3, tail: 20, curl: 20 }],
    [725, "out", { x: -4, squash: 0.72, hr: 20, hx: 7, fx: 7, open: 1.3, eye: 0.2, tail: -20 }], [960, "out", { x: -22, squash: 0.82, hr: 11, fx: 5, open: 1, l0a: -8, l1a: -8, eye: 0.4, tail: -10 }],
    [1100, "smooth", { x: -22, squash: 0.76, hr: 2, fy: 3, open: 0.2, eye: 0.2 }], [1220, "rise", { x: -10, y: -7, squash: 1.07, l0y: -3, l1y: -3 }], [1330, "fall", { squash: 0.98 }], [1380, "out", { squash: 0.86 }], [1600, "smooth", {}],
  ], { cast: [200, 720] }),
};

/** The medium tiger's swipe: dip, rear up, hold, hit, hold, sink, step back and rest. */
const SWIPE: Key[] = [
    [70, "out", { cy: 9, cr: 7, hy: 4 }], [190, "out", { x: -5, cx: -11, cy: -27, cr: -25, hr: -13, hy: 6, l2x: 2, l2y: -56, l2a: -50, l3x: -3, l3y: -32, l3a: 20, eye: 0.6, tail: 14 }],
    [350, "smooth", { x: -7, cx: -14, cy: -32, cr: -29, hr: -15, hy: 7, l2x: -4, l2y: -64, l2a: -65, l3x: -5, l3y: -34, l3a: 24, eye: 0.5, tail: 20, open: 0.4 }],
    [398, "out", { x: 15, cx: 21, cy: 5, cr: 15, hr: 11, hx: 7, hy: -3, l0x: -18, l0a: 24, l1x: -16, l1a: 24, l2x: 66, l2y: -34, l2a: -14, l3x: 11, open: 1, eye: 0.4, tail: -24 }],
    [560, "smooth", { x: 17, cx: 23, cy: 6, cr: 17, hr: 12, hx: 8, hy: -2, l0x: -20, l0a: 26, l1x: -18, l1a: 26, l2x: 60, l2y: -12, l2a: 2, l3x: 10, open: 0.9, eye: 0.5, tail: -18 }],
    [740, "smooth", { x: 14, cx: 8, cy: 10, cr: 7, hy: 7, l0x: -8, l1x: -8, l2x: 16, l3x: 4 }], [900, "smooth", { x: 6, cy: 3, l0y: -5, l2y: -6, l2x: 6 }], [1150, "smooth", {}],
];
/** The swipe with its wind-up or its timing taken out. Without timing, every pose is the same time apart at an even speed. */
export function swipe(wind: boolean, timed: boolean): Clip {
  const [, rear, , hit, , , , rest] = SWIPE, ms = rest[0];
  if (timed) return wind ? keys(SWIPE, { hit: 394 }) : keys(SWIPE.slice(3).map(([t, e, p]): Key => [t - 350, e, p]), { hit: 44 });
  const poses = wind ? [rear, hit, rest] : [hit, rest], each = ms / poses.length;
  return keys(poses.map(([, , p], i): Key => [each * (i + 1), "even", p]), { hit: each * (poses.length - 1) });
}

const MEDIUM: Record<Move, Clip> = {
  Idle: { ms: 5200, loop: true, pose: (t) => { const b = wave(t / 1300), s = wave(t / 2600), look = during(t, 1700, 3100); return { cy: -1.1 * b, hy: -0.6 * wave(t / 1300 - 0.12), cr: -0.9 * b - look * 3, cx: 0.9 * s, hx: 0.7 * s, fx: look * 4 - during(t, 3500, 4500) * 7, eye: blink(t, 1600, 3350, 4800), tail: 6 * wave(t / 2600 - 0.12), curl: 10 * wave(t / 2600 - 0.22) }; } },
  Run: { ms: 430, loop: true, pose: (t) => { const p = t / 430, s = wave(p); return { ...stride(0, p, 27, 17, 0.32), ...stride(1, p + 0.12, 27, 17, 0.32), ...stride(2, p + 0.5, 27, 20, 0.32), ...stride(3, p + 0.62, 27, 20, 0.32), y: -7 - 4 * wave(p + 0.1), hr: 9 * s, hy: -4 * s, hx: -3 * wave(p + 0.25), cr: 7 * wave(p + 0.12), cy: 6 * s, cx: 5 * wave(p + 0.25), fx: 3, tail: -72, curl: 26 + 16 * wave(p + 0.3), open: 0.5 }; } },
  Jump: keys([
    [150, "out", { cy: 10, cr: 7, hy: 5, hr: -5, eye: 0.6, tail: -16 }], [310, "smooth", { cy: 12, cr: 8, hx: -5, cx: -7, hy: 8, hr: -6, eye: 0.5, tail: -22, fy: 1 }],
    [365, "out", { x: 6, y: -15, turn: -24, squash: 0.95, cx: 9, cr: -8, l0x: -20, l0y: -9, l1x: -18, l1y: -5, l0a: 50, l1a: 50, l2x: 10, l2y: -16, l3x: 16, l3y: -12, tail: -30 }],
    [620, "rise", { x: 22, y: -57, turn: -4, cx: 11, hx: -5, l0x: -24, l0y: -13, l0a: 65, l1x: -20, l1y: -17, l1a: 65, l2x: 25, l2y: -19, l2a: -20, l3x: 27, l3y: -15, l3a: -20, open: 0.8, tail: -58 }],
    [860, "fall", { x: 36, y: 0, turn: 17, cx: 4, l0x: -9, l0y: -7, l0a: 40, l1x: -4, l1y: -11, l1a: 40, l2x: 10, l3x: 12, tail: -20 }],
    [920, "out", { x: 36, cy: 12, cr: 7, hy: 5, squash: 0.9, eye: 0.2, l2x: 5, l3x: 6, tail: -28 }], [1010, "smooth", { x: 36, cy: 11, cr: 4, hy: 8, squash: 0.9, eye: 0.3, tail: -24 }],
    [1220, "smooth", { x: 22, cy: -3, cr: -3, l0y: -5, l2y: -7 }], [1420, "smooth", {}],
  ], { hit: 862 }),
  Taunt: keys([
    [170, "out", { cy: -9, cr: -9, cx: -4, open: 0.4, l2y: -8 }], [300, "out", { cy: 13, cr: 9, cx: -7, hy: -7, hr: 9, l2x: 15, l3x: 12, tail: -8, fy: -2 }],
    ...[-1, 1, -1, 1].map((s, i): Key => [430 + i * 130, "smooth", { cy: 13, cr: 9, cx: -7, hx: s * 4.5, hy: -8, hr: 9 + s * 4, l2x: 15, l3x: 12, tail: -8 + s * 24, fy: -2, eye: 0.6 }]),
    [940, "smooth", { cy: 14, cr: 10, cx: -9, hy: -4, hr: 9, l2x: 15, l3x: 12, tail: -14, eye: 0.3 }],
    [1000, "out", { cy: -17, cr: -15, cx: 3, hy: 3, l2y: -13, l2x: 6, open: 1.1, tail: -10 }], [1380, "smooth", { cy: -14, cr: -12, cx: 2, hy: 3, l2y: -9, l2x: 5, open: 0.9, tail: 12 }], [1500, "out", { cy: 7, cr: 3 }], [1720, "smooth", {}],
  ]),
  "Melee attack": keys(SWIPE, { hit: 394 }),
  "Magic attack": keys([
    [140, "out", { cy: 13, cr: 10, hy: 5, eye: 0.4, tail: -10 }], [360, "smooth", { cx: -7, cy: -6, cr: -13, hy: 4, open: 0.4, eye: 0.6, tail: 10 }], [760, "smooth", { cx: -13, cy: -12, cr: -20, hx: -6, hy: 9, hr: -7, squash: 1.05, l2y: -4, open: 0.6, eye: 0.3, tail: 22, curl: 20 }],
    [808, "out", { cx: 17, cy: 10, cr: 14, hx: 5, hr: 8, hy: -3, l2x: 13, l3x: 8, fx: 3, open: 1.6, eye: 0.15, tail: -34 }], [1080, "out", { x: -7, cx: 13, cy: 8, cr: 10, hr: 6, l2x: 13, l3x: 8, fx: 3, open: 1.4, eye: 0.2, tail: -24 }],
    [1230, "smooth", { x: -7, cy: 14, cr: 7, hy: 7, eye: 0.3, l2x: 8 }], [1500, "smooth", {}],
  ], { cast: [220, 803] }),
};

const CENTIGER: Record<Move, Clip> = {
  Idle: { ms: 5200, loop: true, pose: (t) => { const b = wave(t / 1300), s = wave(t / 2600), look = during(t, 1900, 3300) - during(t, 3700, 4600); return { cy: -0.7 * b, hy: -0.5 * wave(t / 1300 - 0.12), tr: 1.2 * s + look * 1.5, ty: -0.8 * wave(t / 1300 - 0.06), cx: 0.6 * s, hx: 0.5 * s, sy: -1.6 * wave(t / 1300 - 0.12), w: 3 + 2.4 * s, ay: -1.2 * b, fx: look * 5, eye: blink(t, 1800, 3600, 4900), tail: 3.5 * wave(t / 2600 - 0.12), curl: 11 * wave(t / 2600 - 0.22) }; } },
  Run: { ms: 480, loop: true, pose: (t) => { const p = t / 480, s = wave(p); return { ...stride(0, p, 19, 13, 0.4), ...stride(1, p + 0.14, 19, 13, 0.4), ...stride(2, p + 0.52, 19, 16, 0.4), ...stride(3, p + 0.66, 19, 16, 0.4), y: -4 - 3 * wave(p + 0.1), hr: 6 * s, hy: -2.5 * s, cr: 4 * wave(p + 0.12), cy: 3.5 * s, tr: 8 + 3 * wave(p + 0.35), sx: -6, sy: 14 + 2 * wave(p + 0.3), w: 98 + 4 * wave(p + 0.4), ax: 6 * s, ay: -5, fx: 3, tail: 5, curl: -16 + 16 * wave(p + 0.3) }; } },
  Jump: keys([
    [190, "out", { cy: 9, hy: 9, tr: 9, ty: 4, squash: 0.95, sy: 6, eye: 0.5, tail: -7 }], [370, "smooth", { cy: 12, hy: 12, tr: 12, ty: 6, squash: 0.92, sy: 9, w: 6, ay: 5, eye: 0.4, tail: -9 }],
    [430, "out", { y: -9, turn: -13, squash: 1.05, tr: -4, sy: -10, w: -6, l0x: -11, l0y: -4, l1x: -11, l1y: -2, l0a: 42, l1a: 42, l2y: -17, l2x: 6, l3y: -13, l3x: 9, tail: 12 }],
    [650, "rise", { x: 8, y: -36, turn: -3, tr: -5, sy: -16, w: -10, ay: -8, l0x: -13, l0y: -7, l0a: 50, l1x: -9, l1y: -11, l1a: 50, l2x: 12, l2y: -15, l2a: -14, l3x: 13, l3y: -11, l3a: -14, open: 0.7, tail: 10 }],
    [870, "fall", { x: 14, y: 0, turn: 7, tr: 4, sy: -7, l0y: -4, l1y: -4, tail: 4 }], [925, "out", { x: 14, cy: 13, hy: 11, tr: 16, ty: 8, squash: 0.9, sy: 15, w: 9, ay: 9, eye: 0.15, l2x: 4, tail: -13 }],
    [1090, "smooth", { x: 14, cy: 11, hy: 11, tr: 12, ty: 6, squash: 0.91, sy: 12, w: 7, ay: 7, eye: 0.2, l2x: 4, tail: -9 }], [1400, "smooth", { x: 6, tr: -3, l0y: -4, l2y: -5 }], [1620, "smooth", {}],
  ], { hit: 872 }),
  Taunt: keys([
    [210, "out", { tr: -8, sy: -20, sx: -4, w: 9, cy: -2, tail: 6 }], [330, "smooth", { tr: -10, sy: -23, sx: -4, w: 11, cy: -2, tail: 8 }], [380, "out", { tr: 7, sy: 22, sx: -7, w: 12.8, cy: 5, hy: 3, eye: 0.3 }],
    [430, "even", { tr: 7, sy: 22, sx: -7, w: 12.8, cy: 5, hy: 3, eye: 0.3, crown: 3 }], [650, "rise", { tr: -7, sy: 22, sx: -7, w: 12.8, fy: -2, crown: 30, crownTurn: 180, ax: 3, ay: -8 }], [860, "fall", { tr: -4, sy: 22, sx: -7, w: 12.8, crown: 0, crownTurn: 360, ay: -6 }],
    [900, "out", { tr: 4, ty: 2, sy: 22, sx: -7, w: 12.8, crownTurn: 360, eye: 0.2, smile: 1, ay: -4 }], [1030, "over", { tr: -9, sy: 22, sx: -7, w: 12.8, crownTurn: 360, smile: 1, ax: 27, ay: -23, fx: 3 }],
    [1170, "smooth", { tr: -9, sy: 22, sx: -7, w: 12.8, crownTurn: 360, smile: 1, ax: 14, ay: -25, fx: 3 }], [1290, "smooth", { tr: -9, sy: 22, sx: -7, w: 12.8, crownTurn: 360, smile: 1, ax: 27, ay: -21, fx: 3 }], [1430, "smooth", { tr: -9, sy: 22, sx: -7, w: 12.8, crownTurn: 360, smile: 1, ax: 14, ay: -25, fx: 3, eye: 0.3 }], [1560, "smooth", { tr: -8, sy: 22, sx: -7, w: 12.8, crownTurn: 360, smile: 1, ax: 24, ay: -20 }],
    [1700, "out", { tr: 3, sy: 10, w: 22, crownTurn: 360 }], [1950, "smooth", { crownTurn: 360 }],
  ], { hit: 376 }),
  "Melee attack": keys([
    [90, "out", { cy: 7, tr: 8, sy: 7 }], [250, "out", { x: -5, cx: -7, cy: -9, cr: -8, hy: 5, tr: -15, sx: -20, sy: -25, w: -26, l2x: 5, l2y: -26, l2a: -14, eye: 0.6, ax: -4, ay: 4, tail: 5 }],
    [440, "smooth", { x: -7, cx: -9, cy: -11, cr: -10, hy: 6, tr: -19, sx: -25, sy: -28, w: -38, l2x: 5, l2y: -31, l2a: -18, eye: 0.5, ax: -6, ay: 6, tail: 7 }],
    [505, "out", { x: 13, cx: 15, cy: 9, cr: 7, hr: 6, hy: -2, tr: 19, sx: 15, sy: 11, w: 129, l0x: -16, l0a: 20, l1x: -15, l1a: 20, l2x: 27, l2a: 0, open: 1, eye: 0.3, ax: -10, ay: 4, tail: -11 }],
    [760, "smooth", { x: 15, cx: 17, cy: 11, cr: 8, hr: 7, hy: -1, tr: 21, sx: 16, sy: 13, w: 134, l0x: -18, l0a: 22, l1x: -17, l1a: 22, l2x: 26, open: 0.8, eye: 0.4, ax: -11, ay: 5, tail: -7 }],
    [980, "smooth", { x: 10, cy: 9, hy: 6, tr: 10, sx: 2, sy: 9, w: 70, l2x: 11 }], [1200, "smooth", { x: 4, tr: -2, w: 10, l2y: -5, l2x: 3, l0y: -4 }], [1450, "smooth", {}],
  ], { hit: 498 }),
  "Magic attack": keys([
    [160, "out", { cy: 7, hy: 5, tr: 11, sy: 13, w: 15, eye: 0.4, ay: 4 }], [340, "out", { cx: -3, cy: -5, cr: -5, tr: -9, sx: -5, sy: -23, w: 31, l2y: -11, l2x: 4, crown: 5, ax: 9, ay: -11, open: 0.3, tail: 8 }],
    [880, "smooth", { cx: -7, cy: -10, cr: -9, hy: 5, tr: -15, sx: -10, sy: -29, w: 27, l2y: -22, l2x: 5, crown: 12, ax: 13, ay: -18, open: 0.7, eye: 0.4, tail: 14, curl: 15 }],
    [935, "out", { x: 7, cx: 13, cy: 9, cr: 6, hr: 6, tr: 17, sx: 9, sy: 5, w: 113, l0x: -8, l1x: -8, l2x: 23, open: 1.3, eye: 0.2, ax: -12, ay: 3, tail: -13 }], [1250, "smooth", { x: 5, cx: 12, cy: 9, cr: 6, hr: 6, tr: 15, sx: 8, sy: 6, w: 116, l0x: -6, l1x: -6, l2x: 23, open: 1, eye: 0.3, ax: -12, ay: 3, tail: -8 }],
    [1450, "smooth", { x: 4, cy: 8, hy: 6, tr: 7, sy: 8, w: 60, l2x: 10 }], [1780, "smooth", {}],
  ], { cast: [330, 915] }),
};
/** How fast the ground goes past each of them on a run, in hundredths of its height a millisecond: a foot on the ground moves with it. */
export const PACE = [(21 * 2) / (0.42 * 360), (27 * 2) / (0.32 * 430), (19 * 2) / (0.4 * 480)];
/** The moment of each move to show when nothing should be moving. */
export const POSED: Record<Move, number[]> = { Idle: [0, 0, 0], Run: [150, 150, 250], Jump: [560, 620, 650], Taunt: [800, 430, 1030], "Melee attack": [345, 420, 505], "Magic attack": [670, 750, 860] };
const CLIPS = [BABY, MEDIUM, CENTIGER];
/** A leg 1.414 times as long swings 1.189 times as slowly, so each tiger's clock runs that much behind the smaller one's. */
export const tempo = (size: number) => Math.sqrt(size);
export const clip = (kind: number, move: Move) => CLIPS[kind][move];

/** A joint that chases where it should be and arrives late. */
class Trail {
  v: XY = [0, 0];
  at: XY;
  private k: number;
  private c: number;
  constructor(at: XY, k: number, c: number) { this.at = at; this.k = k; this.c = c; }
  step([x, y]: XY, s: number) {
    this.v[0] += (this.k * (x - this.at[0]) - this.c * this.v[0]) * s; this.v[1] += (this.k * (y - this.at[1]) - this.c * this.v[1]) * s;
    this.at = [this.at[0] + this.v[0] * s, this.at[1] + this.v[1] * s];
  }
}
const angle = (a: XY, b: XY) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const turnTo = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const random = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const disc = (x: number, y: number, r: number) => `M${(x - r).toFixed(2)} ${y.toFixed(2)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0Z`;
/** A streak that is thick in the middle and pointed at both ends. */
const streak = (a: XY, b: XY, bow: number, wide: number) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return `M${a[0]} ${a[1]}Q${mx + nx * (bow + wide)} ${my + ny * (bow + wide)} ${b[0]} ${b[1]}Q${mx + nx * (bow - wide)} ${my + ny * (bow - wide)} ${a[0]} ${a[1]}Z`; };

/** One tiger, what it is doing and everything that trails behind it. */
export class Actor {
  move: Move = "Idle";
  /** Milliseconds into the move, on this tiger's own clock. */
  t = 0;
  /** The last pose of the move before, still fading out. */
  private was: Pose = {};
  private fade = 1;
  private frozen = 0;
  private tail: Trail[];
  private sag: Trail;
  private crown: Trail;
  /** Called when a one-off move is over. */
  done?: () => void;
  /** Off for the picture that takes the trailing parts and the snap away. */
  weight = true;
  /** Off to take away the freeze and everything that flies off a hit. */
  impact = true;
  size: number;
  readonly tiger: Tiger;
  readonly kind: number;
  constructor(tiger: Tiger, kind: number) {
    this.tiger = tiger; this.kind = kind; this.size = tiger.size;
    this.tail = tailAt(tiger, {}).map((q, i) => { const k = 1100 / (1 + i * 0.75); return new Trail(q, k, 2 * Math.sqrt(k) * 0.42); });
    this.sag = new Trail(middle(tiger, {}), 520, 11);
    this.crown = new Trail(brow(tiger, {}), 420, 14);
  }
  /** Another version of a move, for the picture that builds one up. */
  own?: Clip;
  get clip() { return this.own ?? clip(this.kind, this.move); }
  get pose(): Pose { const p = this.clip.pose(this.t); return this.fade < 1 ? blend(this.was, p, EASE.smooth(this.fade)) : p; }
  play(move: Move) { this.was = this.pose; this.fade = 0; this.move = move; this.t = 0; }

  step(ms: number) {
    const held = Math.min(this.frozen, ms); this.frozen -= held;
    let left = ms - held;
    while (left > 0) {
      const dt = Math.min(8, left), before = this.t, { hit, loop, ms: long } = this.clip; left -= dt;
      this.t += dt / tempo(this.size); this.fade = Math.min(1, this.fade + dt / 90);
      // the blow lands and everything stops for a moment
      if (hit !== undefined && this.impact && this.move === "Melee attack" && before < hit && this.t >= hit) { this.frozen = 70 * tempo(this.size); left = Math.max(0, left - this.frozen); }
      if (this.t >= long) { if (loop) this.t %= long; else { this.play("Idle"); this.done?.(); } }
      this.trail(dt / 1000);
    }
  }
  private trail(s: number) {
    const p = this.pose, want = tailAt(this.tiger, p), top = brow(this.tiger, p);
    let bent = 0;
    this.tail.forEach((j, i) => {
      if (!i) { j.at = want[0]; return; }
      j.step(want[i], s);
      // the tail bends but doesn't stretch
      const a = this.tail[i - 1].at, rest = Math.hypot(want[i][0] - want[i - 1][0], want[i][1] - want[i - 1][1]), l = Math.hypot(j.at[0] - a[0], j.at[1] - a[1]) || 1;
      j.at = [a[0] + ((j.at[0] - a[0]) * rest) / l, a[1] + ((j.at[1] - a[1]) * rest) / l];
      if (i < 2) { bent = angle(a, j.at) - angle(want[0], want[1]); return; }
      const should = angle(want[i - 1], want[i]) + bent, off = turnTo(angle(a, j.at) - should), most = 0.42, deg = should + Math.max(-most, Math.min(most, off));
      j.at = [a[0] + Math.cos(deg) * rest, a[1] + Math.sin(deg) * rest];
      bent = deg - angle(want[i - 1], want[i]);
    });
    this.crown.step(top, s); this.sag.step(middle(this.tiger, p), s);
  }
  /** Put everything where a move has it at a time, as if it had been playing. */
  seek(move: Move, t: number) {
    this.move = move; this.fade = 1; this.t = Math.max(0, t - 500);
    const p = this.pose, top = brow(this.tiger, p);
    tailAt(this.tiger, p).forEach((q, i) => { this.tail[i].at = q; this.tail[i].v = [0, 0]; });
    this.crown.at = top; this.sag.at = middle(this.tiger, p); this.crown.v = [0, 0]; this.sag.v = [0, 0];
    while (this.t < t) { this.t += 4; this.trail((4 * tempo(this.size)) / 1000); }
    this.t = t;
  }

  /** How hard the ground is shaking, from 1 to 0. */
  get shake() { const { hit } = this.clip, age = hit === undefined ? -1 : this.t - hit; return !this.impact || age < 0 || age > 260 ? 0 : (1 - age / 260) ** 2; }

  shapes(): Shape[] {
    const { tiger, t } = this, p = this.pose, top = brow(tiger, p), mid = middle(tiger, p), hold = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), [cx, cy] = [this.crown.at[0] - top[0], this.crown.at[1] - top[1]];
    const sag: XY = [hold((this.sag.at[0] - mid[0]) * 0.7, -5, 5), hold((this.sag.at[1] - mid[1]) * 0.7, -4, 7)];
    const body = draw(tiger, p, this.weight ? { tail: this.tail.map((j) => j.at), sag, crown: [hold(cx, -7, 7), hold(cy, -16, 2), hold(cx * -1.6, -14, 14)] } : {});
    return this.impact ? [...body, ...this.effects(t)] : body;
  }

  private effects(t: number): Shape[] {
    const { tiger, kind, move } = this, { hit, cast, pose } = this.clip, out: Shape[] = [];
    const burst = (x: number, y: number, age: number, size: number, seed: number) => {
      if (age < 0 || age > 420) return;
      const u = age / 420;
      if (age < 170) for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + seed, r0 = size * (0.5 + age / 110), r1 = r0 + size * (1.1 - age / 190), at = (r: number): XY => [x + Math.cos(a) * r, y + Math.sin(a) * r]; out.push({ d: streak(at(r0), at(r1), 0, size * 0.16 * (1 - age / 200)), fill: "white", line: 1.5 }); }
      for (let i = 0; i < 9; i++) { const a = random(i + seed) * TAU, v = size * (2.4 + 3 * random(i + 20 + seed)), r = size * (0.1 + 0.16 * random(i + 40)) * (1 - u); if (r > 0.25) out.push({ d: disc(x + Math.cos(a) * v * u, y + Math.sin(a) * v * u - size * 1.4 * u + size * 4.5 * u * u, r), fill: "white", line: 1.5 }); }
    };
    /** Dust thrown up on both sides of a landing. */
    const dust = (x: number, age: number, size: number) => { if (age < 0 || age > 380) return; const u = age / 380; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const r = size * (1 - u) * (1 - i * 0.22); if (r > 0.3) out.push({ d: disc(x + s * (34 + i * 9 + EASE.out(u) * (20 + i * 5)), -r - EASE.out(u) * (6 - i * 2), r), fill: "white", line: 1.5 }); } };
    if (hit !== undefined) {
      const age = t - hit, p = pose(hit);
      if (move === "Jump") dust(p.x ?? 0, age, 6);
      if (move === "Taunt") { const s = spearAt(tiger, p); dust(s.put(...tiger.spear!.butt)[0], age, 3.4); }
      if (move === "Melee attack" && kind === 0) burst(108, -46, age, 13, 1);
      if (move === "Melee attack" && kind === 1 && age > -45 && age < 230) { const u = Math.min(1, (age + 45) / 70), w = 5 * (1 - Math.max(0, age - 40) / 190); if (w > 0.1) for (let i = 0; i < 3; i++) { const x = 121 + i * 9; out.push({ d: streak([x - 8, -88 + i * 4], [x - 8 + 14 * u, -88 + i * 4 + 76 * u], -12 * u, w), fill: "white", line: 1.5 }); } }
      if (move === "Melee attack" && kind === 2) {
        // the blade's own path over the last few frames
        const end = Math.min(t, hit + 10), from = Math.max(hit - 58, t - 75);
        if (t > hit - 58 && end > from + 3) {
          const far: XY[] = [], near: XY[] = [];
          for (let i = 0; i <= 14; i++) { const q = pose(from + ((end - from) * i) / 14), s = spearAt(tiger, q), a = s.tip, b = s.put(62, -142 + 26 * (i / 14)); far.push(a); near.push([a[0] + (b[0] - a[0]) * (i / 14), a[1] + (b[1] - a[1]) * (i / 14)]); }
          out.push({ d: smooth([...far, ...near.reverse()].map(([x, y]) => ({ x, y }))), fill: "white", line: 1.5 });
        }
        const s = spearAt(tiger, pose(hit + 8)).tip; burst(s[0], Math.min(-6, s[1]), age, 11, 2);
      }
    }
    if (cast) {
      const [from, go] = cast, size = 12.5;
      const orb = (x: number, y: number, r: number, turn: number, tail = 0) => {
        if (tail > 0) out.push({ d: `M${x} ${y - r * 0.92}Q${x - tail * 0.5} ${y - r * 0.8} ${x - tail} ${y}Q${x - tail * 0.5} ${y + r * 0.8} ${x} ${y + r * 0.92}Z`, fill: "gold", line: 1.5 });
        out.push({ d: disc(x, y, r), fill: "white", line: 1.5 });
        // the orb wears a tiger's stripes, going round
        for (let i = 0; i < 3; i++) { const a = turn + (i / 3) * TAU, q = (r2: number, da: number) => `${(x + Math.cos(a + da) * r * r2).toFixed(2)} ${(y + Math.sin(a + da) * r * r2).toFixed(2)}`; out.push({ d: `M${q(0.98, -0.26)}Q${q(0.98, 0)} ${q(0.98, 0.26)}Q${q(0.6, 0.45)} ${q(0.28, 0.9)}Q${q(0.55, 0.05)} ${q(0.98, -0.26)}Z`, fill: "blue" }); }
      };
      if (t >= from && t < go) {
        const u = (t - from) / (go - from), [x, y] = focus(tiger, pose(t)), r = size * EASE.out(u) * (1 + 0.05 * Math.sin(t / 22));
        // drops drawn in from all round
        for (let i = 0; i < 10; i++) { const v = (t / 340 + random(i)) % 1, a = random(i + 9) * TAU + v * 1.6, d = size * (0.6 + 3 * (1 - v)), k = size * 0.17 * Math.sin(Math.PI * v) * Math.min(1, (1 - u) * 6); if (k > 0.3) out.push({ d: disc(x + Math.cos(a) * d, y + Math.sin(a) * d, k), fill: "white", line: 1.5 }); }
        orb(x, y, Math.max(0.5, r), t / 130);
      } else if (t >= go) {
        const [x, y] = focus(tiger, pose(go + 20)), away = 58, fly = 230, u = (t - go) / fly;
        if (u < 1) orb(x + away * u, y, size, t / 60, 34 * Math.min(1, u * 4)); else burst(x + away, y, t - go - fly, size, 3);
      }
    }
    return out;
  }
}
