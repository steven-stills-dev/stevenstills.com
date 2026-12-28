import { curve, OWN, type Tiger, type XY } from "./drawn";
import { brow, draw, focus, spearAt, tailAt, type Pose, type Shape } from "./rig";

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
/** The near arm swings from its shoulder on times of its own, so that it's flung after the body and settles after it. */
const swinging = (arm: [number, keyof typeof EASE, number][], c: Clip): Clip => { const own = keys(arm.map(([ms, ease, ar]) => [ms, ease, { ar }])); return { ...c, pose: (t) => ({ ...c.pose(t), ...own.pose(t) }) }; };
/** The body goes up and down on a run and the feet don't go with it. */
const planted = (q: Pose): Pose => { for (const i of [0, 1, 2, 3] as const) q[`l${i}y`] = (q[`l${i}y`] ?? 0) - (q.y ?? 0); return q; };
const TAU = Math.PI * 2, wave = (p: number) => Math.sin(p * TAU);
/** One foot's path through a stride: pushed back along the ground, then lifted, still going back for a moment, and swung forward. */
const stride = (i: 0 | 1 | 2 | 3, phase: number, reach: number, lift: number, down: number): Pose => {
  const p = ((phase % 1) + 1) % 1, u = (p - down) / (1 - down), m = (-0.7 * (1 - down)) / down, go = EASE.smooth(u) + m * (2 * u ** 3 - 3 * u ** 2 + u);
  return p < down ? { [`l${i}x`]: reach * (1 - (2 * p) / down) } : { [`l${i}x`]: reach * (2 * go - 1), [`l${i}y`]: -lift * Math.sin(Math.PI * u) };
};
/** Eyes shut for a moment, at each of these times. */
const blink = (t: number, ...at: number[]) => (at.some((a) => t > a && t < a + 130) ? 0.12 : 1);
/** 0, then 1 between two times, then 0 again, easing over `soft` on both sides. */
const during = (t: number, a: number, b: number, soft = 160) => EASE.smooth(Math.max(0, Math.min(1, (t - a) / soft))) * EASE.smooth(Math.max(0, Math.min(1, (b - t) / soft)));

const BABY: Record<Move, Clip> = {
  Idle: { ms: 5200, loop: true, pose: (t) => { const b = wave(t / 1300), look = during(t, 1500, 2700) - during(t, 3500, 4500); return { squash: 1 + 0.022 * b, hr: 1.4 * wave(t / 2600) + look * 2, hx: 0.8 * wave(t / 2600), fx: look * 7, fy: -b * 0.5, eye: blink(t, 1400, 3400, 4700), tail: 5 * wave(t / 2600 - 0.15), curl: -8 * wave(t / 2600 - 0.25) }; } },
  Run: { ms: 360, loop: true, pose: (t) => { const p = t / 360; return planted({ ...stride(0, p, 21, 9, 0.42), ...stride(1, p + 0.5, 21, 9, 0.42), y: -3 - 3 * wave(2 * p - 0.67), squash: 1 + 0.07 * wave(2 * p - 0.6), hr: 11 + 5 * wave(p), fx: 5, fy: -1, tail: 24, curl: -30 + 14 * wave(2 * p), open: 0.45 }); } },
  Jump: keys([
    [150, "out", { squash: 0.76, eye: 0.5, fy: -1.5, tail: 14 }], [230, "smooth", { squash: 0.73, eye: 0.4, fy: -2, tail: 18 }],
    [290, "fall", { squash: 1.26, fy: -4, open: 0.6 }], [560, "rise", { y: -66, squash: 1.04, turn: 6, fy: 0, l0y: -9, l1y: -11, l0x: -4, l1x: 6, open: 1, curl: -20 }],
    [830, "fall", { y: 0, squash: 1.18, fy: 3, open: 0.5 }], [885, "out", { squash: 0.72, fy: -3, eye: 0.15 }], [960, "smooth", { squash: 0.75, fy: -2.5, eye: 0.15 }],
    [1130, "out", { squash: 1.1, fy: -2 }], [1300, "smooth", { squash: 0.98 }], [1450, "smooth", {}],
  ], { hit: 835 }),
  Taunt: keys([
    [130, "out", { squash: 0.83, hr: -6, tail: 12 }], [250, "rise", { y: -15, hr: -17, squash: 1.1, l0y: -3, l1y: -8, open: 0.5 }], [370, "fall", { hr: -8, squash: 0.86 }],
    [490, "rise", { y: -15, hr: 17, squash: 1.1, l0y: -8, l1y: -3, open: 0.5 }], [610, "fall", { hr: 8, squash: 0.80, fy: -1.5 }],
    [690, "over", { hr: 15, squash: 0.96, fx: 6, open: 0.6, tongue: 1, eye: 0.35, tail: -22 }], [900, "smooth", { hr: 10, squash: 0.93, fx: 6, open: 0.6, tongue: 1.2, eye: 0.35, tail: 12 }], [1100, "smooth", { hr: 15, squash: 0.96, fx: 6, open: 0.6, tongue: 1, eye: 0.35, tail: -20 }],
    [1290, "smooth", { hr: 11, squash: 0.93, fx: 6, open: 0.6, tongue: 1.2, eye: 0.35, tail: 8 }], [1420, "out", { squash: 0.90, fx: 2 }], [1650, "smooth", {}],
  ]),
  "Melee attack": keys([
    [110, "out", { squash: 0.82, hr: -16, hx: -13, eye: 0.5, fx: -3, tail: 16 }], [262, "smooth", { squash: 0.78, hr: -20, hx: -17, eye: 0.4, fx: -4, fy: -1.5, tail: 22 }],
    [340, "fall", { x: 48, y: -20, squash: 0.96, turn: 30, hr: 8, fx: 7, l0x: -16, l0y: -5, l1x: -12, l1y: -9, open: 0.3, tail: 8, eye: 0.3 }],
    [450, "smooth", { x: 53, y: -21, squash: 0.92, turn: 34, hr: 9, fx: 8, l0x: -17, l0y: -5, l1x: -13, l1y: -9, open: 0.3, tail: 12, eye: 0.2 }],
    [620, "rise", { x: 32, y: -27, turn: -14, squash: 1.08, l0y: -5, l1y: -7, open: 0.8 }], [790, "fall", { x: 18, y: 0, squash: 1.05 }], [840, "out", { x: 16, squash: 0.78, fy: -2, eye: 0.2 }],
    [970, "rise", { x: 8, y: -7, squash: 1.08, l0y: -3, l1y: -4 }], [1080, "fall", { squash: 0.99 }], [1130, "out", { squash: 0.89 }], [1350, "smooth", {}],
  ], { hit: 338 }),
  "Magic attack": keys([
    [130, "out", { squash: 0.85, hr: 8, eye: 0.4, fy: -2 }], [300, "smooth", { squash: 1.06, hr: -10, hx: -3, fy: -3, open: 0.5, eye: 0.6, tail: 10 }], [660, "smooth", { squash: 1.15, hr: -17, hx: -7, fy: -5, open: 0.7, eye: 0.3, tail: 20, curl: 20 }],
    [725, "fall", { x: -4, squash: 0.80, hr: 20, hx: 7, fx: 7, open: 1.3, eye: 0.2, tail: -20 }], [960, "out", { x: -22, squash: 0.87, hr: 11, fx: 5, open: 1, eye: 0.4, tail: -10 }],
    [1100, "smooth", { x: -22, squash: 0.83, hr: 2, fy: -1.5, open: 0.2, eye: 0.2 }], [1220, "rise", { x: -10, y: -7, squash: 1.07, l0y: -3, l1y: -3 }], [1330, "fall", { squash: 0.99 }], [1380, "out", { squash: 0.90 }], [1600, "smooth", {}],
  ], { cast: [200, 723] }),
};

/** The medium tiger's swipe: dip, rear up, hold, hit, hold, sink, step back and rest. */
const SWIPE: Key[] = [
    [70, "out", { cy: 9, cr: 7, hy: 4 }], [190, "out", { hx: -5, cx: -16, cy: -27, cr: -25, hr: -13, hy: 6, l2x: 32, l2y: -72, l3x: -3, l3y: -34, eye: 0.6, tail: 4 }],
    [330, "smooth", { hx: -7, cx: -21, cy: -32, cr: -29, hr: -15, hy: 7, l2x: 25, l2y: -87, l3x: -6, l3y: -41, eye: 0.5, tail: 6, open: 0.4 }],
    [398, "fall", { x: 15, cx: 21, cy: 5, cr: 15, hr: 11, hx: 7, hy: -3, l0x: -15, l1x: -15, l2x: 44, l3x: 30, open: 1, eye: 0.4, tail: -15 }],
    [560, "smooth", { x: 17, cx: 23, cy: 6, cr: 17, hr: 12, hx: 8, hy: -2, l0x: -17, l1x: -17, l2x: 42, l3x: 28, open: 0.9, eye: 0.5, tail: -11 }],
    [720, "rise", { x: 7, cy: -7, cr: -9, hy: 4, l0x: -7, l1x: -7, l2x: 24, l2y: -14, l3x: 14, l3y: -11 }], [850, "fall", { cy: 7, cr: 5, hy: 3 }], [1150, "smooth", {}],
];
/** The swipe with its wind-up or its timing taken out. Without timing, every pose is the same time apart at an even speed. */
export function swipe(wind: boolean, timed: boolean): Clip {
  const [, rear, , hit, , , , rest] = SWIPE, ms = rest[0];
  if (timed) return wind ? keys(SWIPE, { hit: 397 }) : keys(SWIPE.slice(3).map(([t, e, p]): Key => [t - 330, e, p]), { hit: 67 });
  const poses = wind ? [rear, hit, rest] : [hit, rest], each = ms / poses.length;
  return keys(poses.map(([, , p], i): Key => [each * (i + 1), "even", p]), { hit: each * (poses.length - 1) });
}

const MEDIUM: Record<Move, Clip> = {
  Idle: { ms: 5200, loop: true, pose: (t) => { const b = wave(t / 1300), s = wave(t / 2600), look = during(t, 1700, 3100); return { cy: -1.1 * b, hy: -0.6 * wave(t / 1300 - 0.12), cr: -0.9 * b - look * 3, cx: 0.9 * s, hx: 0.7 * s, fx: look * 4 - during(t, 3500, 4500) * 7, eye: blink(t, 1600, 3350, 4800), tail: 6 * wave(t / 2600 - 0.12), curl: 10 * wave(t / 2600 - 0.22) }; } },
  Run: { ms: 380, loop: true, pose: (t) => { const p = t / 380, s = wave(p); return planted({ ...stride(0, p, 18, 8, 0.36), ...stride(1, p + 0.12, 18, 8, 0.36), ...stride(2, p + 0.5, 18, 8, 0.36), ...stride(3, p + 0.62, 18, 8, 0.36), y: -3 - 3 * wave(2 * p - 0.45), hr: 9 * s, hy: 3 * wave(p + 0.15), hx: -3 * wave(p + 0.25), cr: 7 * wave(p + 0.12), cy: 3 * wave(p - 0.35), cx: 5 * wave(p + 0.25), fx: 3, tail: -45, curl: 18 + 12 * wave(p + 0.3), open: 0.5 }); } },
  Jump: keys([
    [150, "out", { cy: 10, cr: 7, hy: 5, hr: -5, eye: 0.6, tail: -10 }], [310, "smooth", { cy: 12, cr: 8, hx: -5, cx: -7, hy: 8, hr: -6, eye: 0.5, tail: -14, fy: 1 }],
    [365, "fall", { x: 6, y: -15, turn: -24, squash: 0.95, cx: 9, cr: -8, l0x: -20, l0y: -9, l1x: -18, l1y: -5, l2x: 10, l2y: -16, l3x: 16, l3y: -12, tail: -19 }],
    [620, "rise", { x: 22, y: -57, turn: -4, cx: 11, hx: -5, l0x: -24, l0y: -13, l1x: -20, l1y: -17, l2x: 25, l2y: -19, l3x: 27, l3y: -15, open: 0.8, tail: -36 }],
    [860, "fall", { x: 36, y: 0, turn: 17, cx: 4, l0x: -9, l0y: -7, l1x: -4, l1y: -11, l2x: 10, l2y: -8, l3x: 12, l3y: -17, tail: -12 }],
    [920, "out", { x: 36, cy: 12, cr: 7, hy: 5, squash: 0.9, eye: 0.2, l2x: 5, l3x: 6, tail: -17 }], [1010, "smooth", { x: 36, cy: 11, cr: 4, hy: 8, squash: 0.9, eye: 0.3, tail: -15 }],
    [1140, "rise", { x: 16, y: -9, cr: -4, l0x: 3, l2x: -3 }], [1250, "fall", { cy: 4, hy: 3 }], [1420, "smooth", {}],
  ], { hit: 862 }),
  Taunt: keys([
    [170, "out", { cy: -9, cr: -9, cx: -4, open: 0.4, l2y: -8 }], [300, "out", { cy: 13, cr: 9, cx: -7, hy: -7, hr: 9, l2x: 15, l3x: 12, tail: -5, fy: -2 }],
    ...[-1, 1, -1, 1].map((s, i): Key => [430 + i * 130, "smooth", { cy: 13, cr: 9, cx: -7, hx: s * 4.5, hy: -8, hr: 9 + s * 4, l2x: 15, l3x: 12, tail: -8 + s * 13, fy: -2, eye: 0.6 }]),
    [940, "smooth", { cy: 14, cr: 10, cx: -9, hy: -4, hr: 9, l2x: 15, l3x: 12, tail: -9, eye: 0.3 }],
    [1000, "out", { cy: -22, cr: -22, cx: -12, hr: -9, hy: 6, l2y: -30, l2x: 12, l3y: -20, l3x: 4, open: 1.1, tail: -6 }], [1380, "smooth", { cy: -24, cr: -24, cx: -14, hr: -10, hy: 6, l2y: -34, l2x: 10, l3y: -23, l3x: 3, open: 0.9, tail: 4 }], [1500, "out", { cy: 7, cr: 3 }], [1720, "smooth", {}],
  ]),
  "Melee attack": keys(SWIPE, { hit: 397 }),
  "Magic attack": keys([
    [140, "out", { cy: 13, cr: 10, hy: 5, eye: 0.4, tail: -6 }], [360, "smooth", { cx: -7, cy: -6, cr: -13, hy: 4, open: 0.4, eye: 0.6, tail: 3 }], [740, "smooth", { cx: -13, cy: -12, cr: -20, hx: -6, hy: 9, hr: -7, squash: 1.05, l2y: -4, open: 0.6, eye: 0.3, tail: 7, curl: -8 }],
    [808, "fall", { cx: 17, cy: 10, cr: 14, hx: 5, hr: 8, hy: -3, l2x: 13, l3x: 8, fx: 3, open: 1.6, eye: 0.15, tail: -21 }], [1080, "out", { x: -7, cx: 13, cy: 8, cr: 10, hr: 6, l2x: 13, l3x: 8, fx: 3, open: 1.4, eye: 0.2, tail: -15 }],
    [1230, "smooth", { x: -7, cy: 14, cr: 7, hy: 7, eye: 0.3, l2x: 8 }], [1500, "smooth", {}],
  ], { cast: [220, 806] }),
};

const CENTIGER: Record<Move, Clip> = {
  Idle: { ms: 5200, loop: true, pose: (t) => { const b = wave(t / 1300), s = wave(t / 2600), look = during(t, 1900, 3300) - during(t, 3700, 4600); return { cy: -0.7 * b, hy: -0.5 * wave(t / 1300 - 0.12), tr: 1.2 * s + look * 1.5, ty: -0.8 * wave(t / 1300 - 0.06), cx: 0.6 * s, hx: 0.5 * s, sy: -1.6 * wave(t / 1300 - 0.12), w: 3 + 2.4 * s, ay: -1.2 * b, fx: look * 5, eye: blink(t, 1800, 3600, 4900), tail: 3.5 * wave(t / 2600 - 0.12), curl: 11 * wave(t / 2600 - 0.22) }; } },
  Run: { ms: 480, loop: true, pose: (t) => { const p = t / 480, s = wave(p); return planted({ ...stride(0, p, 19, 6, 0.4), ...stride(1, p + 0.14, 19, 6, 0.4), ...stride(2, p + 0.52, 19, 6, 0.4), ...stride(3, p + 0.66, 19, 6, 0.4), y: -1.5 - 1.5 * wave(2 * p - 0.48), hr: 6 * s, hy: 2.5 * wave(p + 0.12), cr: 4 * wave(p + 0.12), cy: 2.5 * wave(p - 0.36), tr: 8 + 3 * wave(p + 0.35), sx: -6, sy: 14 + 2 * wave(p + 0.3), w: 98 + 4 * wave(p + 0.4), ax: 6 * s, ay: -5, fx: 3, tail: 5, curl: -16 + 16 * wave(p + 0.3) }); } },
  Jump: keys([
    [190, "out", { cy: 9, hy: 9, tr: 9, ty: 4, squash: 0.95, sy: 6, eye: 0.5, tail: -7 }], [370, "smooth", { cy: 12, hy: 12, tr: 12, ty: 6, squash: 0.92, sy: 9, w: 6, ay: 5, eye: 0.4, tail: -9 }],
    [430, "fall", { y: -9, turn: -13, squash: 1.05, tr: -4, sy: -10, w: -6, l0x: -11, l0y: -4, l1x: -11, l1y: -2, l2y: -17, l2x: 6, l3y: -13, l3x: 9, tail: 12 }],
    [650, "rise", { y: -36, turn: -3, tr: -5, sy: -16, w: -10, ay: -8, l0x: -13, l0y: -7, l1x: -9, l1y: -11, l2x: 12, l2y: -15, l3x: 13, l3y: -11, open: 0.7, tail: 10 }],
    [870, "fall", { y: 0, turn: 7, tr: 4, sy: -7, l0y: -4, l1y: -4, tail: 4 }], [925, "out", { cy: 13, hy: 11, tr: 16, ty: 8, squash: 0.9, sy: 15, w: 9, ay: 9, eye: 0.15, l2x: 4, tail: -13 }],
    [1090, "smooth", { cy: 11, hy: 11, tr: 12, ty: 6, squash: 0.91, sy: 12, w: 7, ay: 7, eye: 0.2, l2x: 4, tail: -9 }], [1400, "smooth", { cy: -2, tr: -3 }], [1620, "smooth", {}],
  ], { hit: 872 }),
  Taunt: keys([
    [210, "out", { tr: -8, sy: -20, sx: -4, w: 9, cy: -2, tail: 6 }], [310, "smooth", { tr: -10, sy: -23, sx: -4, w: 11, cy: -2, tail: 8 }], [380, "fall", { tr: 7, sy: 22, sx: -7, w: 12.8, cy: 5, hy: 3, eye: 0.3 }],
    [430, "even", { tr: 7, sy: 22, sx: -7, w: 12.8, cy: 5, hy: 3, eye: 0.3, crown: 3 }], [650, "rise", { tr: -7, sy: 22, sx: -7, w: 12.8, fy: -2, crown: 30, crownTurn: 180, ax: 3, ay: -8 }], [860, "fall", { tr: -4, sy: 22, sx: -7, w: 12.8, crown: 0, crownTurn: 360, ay: -6 }],
    [900, "out", { tr: 4, ty: 2, sy: 22, sx: -7, w: 12.8, crownTurn: 360, eye: 0.2, smile: 1, ay: -4 }], [1030, "over", { tr: -9, sy: 22, sx: -7, w: 12.8, crownTurn: 360, smile: 1, ax: 22, ay: -6, fx: 3 }],
    [1170, "smooth", { tr: -9, sy: 22, sx: -7, w: 12.8, crownTurn: 360, smile: 1, ax: 12, ay: -26, fx: 3 }], [1290, "smooth", { tr: -9, sy: 22, sx: -7, w: 12.8, crownTurn: 360, smile: 1, ax: 22, ay: -6, fx: 3 }], [1430, "smooth", { tr: -9, sy: 22, sx: -7, w: 12.8, crownTurn: 360, smile: 1, ax: 12, ay: -26, fx: 3, eye: 0.3 }], [1560, "smooth", { tr: -8, sy: 22, sx: -7, w: 12.8, crownTurn: 360, smile: 1, ax: 20, ay: -8 }],
    [1700, "out", { tr: 3, sy: 10, w: 22, crownTurn: 360 }], [1950, "smooth", { crownTurn: 360 }],
  ], { hit: 376 }),
  "Melee attack": swinging([[250, "out", -38], [420, "smooth", -52], [505, "fall", -8], [585, "out", 82], [690, "smooth", 58], [830, "smooth", 70], [1040, "smooth", -16], [1220, "smooth", 7], [1450, "smooth", 0]], keys([
    [90, "out", { cy: 7, tr: 8, sy: 7 }], [250, "out", { x: -5, cx: -7, cy: -9, cr: -8, hy: 5, tr: -15, sx: -20, sy: -25, w: -26, l2x: 21, l2y: -20, l3x: 4, l3y: -5, eye: 0.6, tail: 5 }],
    [420, "smooth", { x: -7, cx: -9, cy: -11, cr: -10, hy: 6, tr: -19, sx: -25, sy: -28, w: -38, l2x: 22, l2y: -25, l3x: 6, l3y: -9, eye: 0.5, tail: 7 }],
    [505, "fall", { x: 13, cx: 15, cy: 9, cr: 7, hr: 6, hy: -2, tr: 19, sx: 15, sy: 11, w: 129, l0x: -16, l1x: -15, l2x: 20, l3x: 24, open: 1, eye: 0.3, tail: -11 }],
    [760, "smooth", { x: 15, cx: 17, cy: 11, cr: 8, hr: 7, hy: -1, tr: 21, sx: 16, sy: 13, w: 134, l0x: -18, l1x: -17, l2x: 19, l3x: 23, open: 0.8, eye: 0.4, tail: -7 }],
    [920, "smooth", { x: 11, cx: 8, cy: 6, hy: 5, tr: 12, sx: 4, sy: 10, w: 96, l0x: -14, l1x: -13, l2x: 8, l2y: -9, l3x: 27 }], [1030, "smooth", { x: 7, cy: 7, hy: 5, tr: 7, sy: 7, w: 55, l0x: -10, l1x: -9, l2x: -7, l3x: 16, l3y: -9 }], [1150, "smooth", { x: 3, cy: 5, tr: 2, w: 18, l0x: -4, l0y: -5, l1x: -5, l2x: -3, l3x: -3 }], [1450, "smooth", {}],
  ], { hit: 504 })),
  "Magic attack": swinging([[850, "smooth", 0], [935, "fall", 6], [1015, "out", 74], [1120, "smooth", 54], [1250, "smooth", 64], [1450, "smooth", -14], [1620, "smooth", 6], [1780, "smooth", 0]], keys([
    [160, "out", { cy: 7, hy: 5, tr: 11, sy: 13, w: 15, eye: 0.4, ay: 4 }], [340, "out", { cx: -3, cy: -5, cr: -5, tr: -9, sx: -5, sy: -23, w: 31, l2y: -11, l2x: 4, crown: 5, ax: 9, ay: -11, open: 0.3, tail: 8 }],
    [850, "smooth", { cx: -7, cy: -10, cr: -9, hy: 5, tr: -15, sx: -10, sy: -29, w: 27, l2y: -22, l2x: 5, crown: 12, ax: 13, ay: -18, open: 0.7, eye: 0.4, tail: 14, curl: 15 }],
    [935, "fall", { x: 7, cx: 13, cy: 9, cr: 6, hr: 6, tr: 17, sx: 9, sy: 5, w: 113, l0x: -8, l1x: -8, l2x: 23, open: 1.3, eye: 0.2, tail: -13 }], [1250, "smooth", { x: 5, cx: 12, cy: 9, cr: 6, hr: 6, tr: 15, sx: 8, sy: 6, w: 116, l0x: -6, l1x: -6, l2x: 25, open: 1, eye: 0.3, tail: -8 }],
    [1390, "smooth", { x: 4, cy: 4, hy: 6, tr: 9, sy: 8, w: 85, l0x: -4, l1x: -4, l2x: 8, l2y: -9 }], [1510, "smooth", { cy: 7, hy: 5, tr: 5, sy: 6, w: 40 }], [1780, "smooth", {}],
  ], { cast: [330, 932] })),
};
/** How fast the ground goes past each of them on a run, in hundredths of its height a millisecond: a foot on the ground moves with it. */
export const PACE = [(21 * 2) / (0.42 * 360), (18 * 2) / (0.36 * 380), (19 * 2) / (0.4 * 480)];
/** The moment of each move to show when nothing should be moving. */
export const POSED: Record<Move, number[]> = { Idle: [0, 0, 0], Run: [150, 150, 250], Jump: [560, 620, 650], Taunt: [800, 430, 1030], "Melee attack": [345, 420, 505], "Magic attack": [670, 750, 860] };
const CLIPS = [BABY, MEDIUM, CENTIGER];
/** A leg 1.414 times as long swings 1.189 times as slowly, so each tiger's clock runs that much behind the smaller one's. */
export const tempo = (size: number) => Math.sqrt(size);
export const clip = (kind: number, move: Move) => CLIPS[kind][move];

/** How long ago, in milliseconds, the drawing is that a fast leg is smeared towards. */
const SMEAR = 45;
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
  private crown: Trail;
  /** Called when a one-off move is over. */
  done?: () => void;
  /** Off for the picture that takes the trailing parts and the snap away. */
  weight = true;
  /** Off to take away the freeze and everything that flies off a hit. */
  impact = true;
  /** Off to leave out the smears behind a fast leg. */
  smear = true;
  paint = OWN;
  /** How heavy the pen is, for tigers of different sizes side by side. */
  pen = 1;
  size: number;
  readonly tiger: Tiger;
  readonly kind: number;
  constructor(tiger: Tiger, kind: number) {
    this.tiger = tiger; this.kind = kind; this.size = tiger.size;
    this.tail = tailAt(tiger, {}).map((q, i) => { const k = 1100 / (1 + i * 0.75); return new Trail(q, k, 2 * Math.sqrt(k) * 0.42); });
    this.crown = new Trail(brow(tiger, {}), 420, 14);
  }
  /** Another version of a move, for the picture that builds one up. */
  own?: Clip;
  get clip() { return this.own ?? clip(this.kind, this.move); }
  /** How long the last move takes to fade out: longer into a run, and longer for a big tiger or one that is off the ground. */
  private over = 90;
  get pose(): Pose { return this.ago(0); }
  /** The pose it had a moment ago, on its own clock. */
  private ago(ms: number): Pose { const { clip } = this, t = this.t - ms, p = clip.pose(clip.loop ? (t + clip.ms) % clip.ms : Math.max(0, t)), f = this.fade - (ms * tempo(this.size)) / this.over; return f < 1 ? blend(this.was, p, EASE.smooth(Math.max(0, f))) : p; }
  play(move: Move) {
    this.was = { ...this.pose };
    // a crown that has gone right round is back where it started
    if (this.was.crownTurn) this.was.crownTurn = (turnTo((this.was.crownTurn * Math.PI) / 180) * 180) / Math.PI;
    this.fade = this.frozen = 0; this.move = move; this.t = 0; this.over = ((this.clip.loop ? 180 : 90) + 2 * Math.abs(this.was.y ?? 0)) * tempo(this.size);
  }

  step(ms: number) {
    const held = Math.min(this.frozen, ms); this.frozen -= held;
    let left = ms - held;
    while (left > 0) {
      const dt = Math.min(8, left), before = this.t, { hit, loop, ms: long } = this.clip; left -= dt;
      this.t += dt / tempo(this.size); this.fade = Math.min(3, this.fade + dt / this.over);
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
            const should = angle(want[i - 1], want[i]) + bent, off = turnTo(angle(a, j.at) - should), most = i < 2 ? 0.2 : 0.42, deg = should + Math.max(-most, Math.min(most, off));
      j.at = [a[0] + Math.cos(deg) * rest, a[1] + Math.sin(deg) * rest];
      bent = deg - angle(want[i - 1], want[i]);
    });
    this.crown.step(top, s);
  }
  /** Put everything where a move has it at a time, as if it had been playing. */
  seek(move: Move, t: number) {
    this.move = move; this.fade = 3; this.t = Math.max(0, t - 500);
    const p = this.pose, top = brow(this.tiger, p);
    tailAt(this.tiger, p).forEach((q, i) => { this.tail[i].at = q; this.tail[i].v = [0, 0]; });
    this.crown.at = top; this.crown.v = [0, 0];
    while (this.t < t) { this.t += 4; this.trail((4 * tempo(this.size)) / 1000); }
    this.t = t;
  }

  /** How hard the ground is shaking, from 1 to 0. */
  get shake() { const { hit } = this.clip, age = hit === undefined ? -1 : this.t - hit; return !this.impact || age < 0 || age > 260 ? 0 : (1 - age / 260) ** 2; }

  shapes(): Shape[] {
    const { tiger, t } = this, p = this.pose, top = brow(tiger, p), hold = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), [cx, cy] = [this.crown.at[0] - top[0], this.crown.at[1] - top[1]];
    const body = draw(tiger, p, { ...(this.weight && { tail: this.tail.map((j) => j.at), crown: [hold(cx, -7, 7), hold(cy, -16, 2), hold(cx * -1.6, -14, 14)] as [number, number, number] }), before: this.smear && this.frozen <= 0 ? this.ago(SMEAR) : undefined }, { paint: this.paint, pen: this.pen });
    return this.impact ? [...body, ...this.effects(t)] : body;
  }

  private effects(t: number): Shape[] {
    const { tiger, kind, move, paint } = this, white = paint.white[0], { hit, cast, pose } = this.clip, out: Shape[] = [];
    const burst = (x: number, y: number, age: number, size: number, seed: number) => {
      if (age < 0 || age > 420) return;
      const u = age / 420;
      if (age < 170) for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + seed, r0 = size * (0.5 + age / 110), r1 = r0 + size * (1.1 - age / 190), at = (r: number): XY => [x + Math.cos(a) * r, y + Math.sin(a) * r]; out.push({ d: streak(at(r0), at(r1), 0, size * 0.16 * (1 - age / 200)), fill: white, line: 1.5 }); }
      for (let i = 0; i < 9; i++) { const a = random(i + seed) * TAU, v = size * (2.4 + 3 * random(i + 20 + seed)), r = size * (0.1 + 0.16 * random(i + 40)) * (1 - u); if (r > 0.25) out.push({ d: disc(x + Math.cos(a) * v * u, y + Math.sin(a) * v * u - size * 1.4 * u + size * 4.5 * u * u, r), fill: white, line: 1.5 }); }
    };
    /** Dust thrown up on both sides of a landing. */
    const dust = (x: number, age: number, size: number) => { if (age < 0 || age > 380) return; const u = age / 380; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const r = size * (1 - u) * (1 - i * 0.22); if (r > 0.3) out.push({ d: disc(x + s * (34 + i * 9 + EASE.out(u) * (20 + i * 5)), -r - EASE.out(u) * (6 - i * 2), r), fill: white, line: 1.5 }); } };
    if (hit !== undefined) {
      const age = t - hit, p = pose(hit);
      if (move === "Jump") dust(p.x ?? 0, age, 6);
      if (move === "Taunt") { const s = spearAt(tiger, p); dust(s.butt[0], age, 3.4); }
      if (move === "Melee attack" && kind === 0) burst(108, -46, age, 13, 1);
      if (move === "Melee attack" && kind === 1 && age > -15 && age < 230) { const u = Math.min(1, (age + 15) / 30), w = 5 * (1 - Math.max(0, age - 40) / 190); if (w > 0.1) for (let i = 0; i < 3; i++) { const x = 114 + i * 9; out.push({ d: streak([x - 8, -88 + i * 4], [x - 8 + 14 * u, -88 + i * 4 + 76 * u], -12 * u, w), fill: white, line: 1.5 }); } }
      if (move === "Melee attack" && kind === 2) {
        // the blade's own path over the last few frames
        const end = Math.min(t, hit + 10), from = Math.max(hit - 58, t - 75);
        if (t > hit - 58 && end > from + 3) {
          const far: XY[] = [], near: XY[] = [];
          for (let i = 0; i <= 14; i++) { const q = pose(from + ((end - from) * i) / 14), s = spearAt(tiger, q), a = s.tip, b = s.put([1218, 60 + 230 * (i / 14)]); far.push(a); near.push([a[0] + (b[0] - a[0]) * (i / 14), a[1] + (b[1] - a[1]) * (i / 14)]); }
          out.push({ d: curve([...far, ...near.reverse()]), fill: white, line: 1.5 });
        }
        const s = spearAt(tiger, pose(hit + 8)).tip; burst(s[0], Math.min(-6, s[1]), age, 11, 2);
      }
    }
    if (cast) {
      const [from, go] = cast, size = 12.5;
      const orb = (x: number, y: number, r: number, turn: number, tail = 0) => {
        if (tail > 0) out.push({ d: `M${x} ${y - r * 0.92}Q${x - tail * 0.5} ${y - r * 0.8} ${x - tail} ${y}Q${x - tail * 0.5} ${y + r * 0.8} ${x} ${y + r * 0.92}Z`, fill: paint.gold[0], line: 1.5 });
        out.push({ d: disc(x, y, r), fill: white, line: 1.5 });
        // the orb wears a tiger's stripes, going round
        for (let i = 0; i < 3; i++) { const a = turn + (i / 3) * TAU, q = (r2: number, da: number) => `${(x + Math.cos(a + da) * r * r2).toFixed(2)} ${(y + Math.sin(a + da) * r * r2).toFixed(2)}`; out.push({ d: `M${q(0.98, -0.26)}Q${q(0.98, 0)} ${q(0.98, 0.26)}Q${q(0.6, 0.45)} ${q(0.28, 0.9)}Q${q(0.55, 0.05)} ${q(0.98, -0.26)}Z`, fill: paint.stripe[0] }); }
      };
      if (t >= from && t < go) {
        const u = (t - from) / (go - from), [x, y] = focus(tiger, pose(t)), r = size * EASE.out(u) * (1 + 0.05 * Math.sin(t / 22));
        // drops drawn in from all round
        for (let i = 0; i < 10; i++) { const v = (t / 340 + random(i)) % 1, a = random(i + 9) * TAU + v * 1.6, d = size * (0.6 + 3 * (1 - v)), k = size * 0.17 * Math.sin(Math.PI * v) * Math.min(1, (1 - u) * 6); if (k > 0.3) out.push({ d: disc(x + Math.cos(a) * d, y + Math.sin(a) * d, k), fill: white, line: 1.5 }); }
        orb(x, y, Math.max(0.5, r), t / 130);
      } else if (t >= go) {
        const [x, y] = focus(tiger, pose(go)), away = 58, fly = 230, u = (t - go) / fly;
        if (u < 1) orb(x + away * EASE.out(u), y, size, t / 60, 34 * Math.min(1, u * 4)); else burst(x + away, y, t - go - fly, size, 3);
      }
    }
    return out;
  }
}
