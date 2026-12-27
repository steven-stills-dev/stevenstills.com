// Copied from FISH MAN ABYSS by scripts/scaling-a-game/build.ts. Change it there, not here.
import { Body, type Eye, type Flat, type Layer, type Piece, type Point, type Ring, type Spot, even, extent, fin, limb, over, paddle, piece, shadow, smooth, stand, svg, turned, view, wing } from "./solid.ts";
import type { Shape } from "../draw/shapes.ts";
import { CREATURES } from "./pool.ts";

/** A creature, and how it moves. */
export interface Model {
  /** All its pieces, part of the way through a stroke. `bend` is how hard it's turning, from 1 for the way its left side comes round to -1 for back again. `front` is how much of its face you see, from 0 to 1, and `near` how much of its left side, from 1 for all of it to -1 for all of the other. */
  build: (at: number, bend: number, front: number, near: number) => Piece[];
  /** Its nose and its tail. It turns about the middle of them. */
  ends: Flat;
  /** How far down on it you look. */
  above?: number;
  /** How far round it already is when it looks left, so that a bit of its face shows. */
  rest?: number;
  /** How far it curls as it turns, and how far it rolls. */
  curl?: number;
  roll?: number;
  /** How far its nose is up. */
  tilt?: (front: number) => number;
  /** How far each slice of it points to one side as it swims. */
  sway?: (x: number, at: number) => number;
  /** Where the line ends. It is somewhere else as it turns if that part of it moves by itself. */
  mouth: Point | ((bend: number, front: number, near: number) => Point);
  /** Where his hands go when he holds it up, looking left: how far along and how far down from its middle, and how far each is to the side. Without this he holds it under the middle. */
  grip?: Point;
  /** How much of the size its length would give it. */
  small?: number;
}

const TAU = Math.PI * 2;
/** A tail that beats from side to side, more the further it is behind `from`. */
const beat = (from: number, end: number, much: number) => (x: number, at: number) => much * Math.max(0, (x - from) / (end - from)) ** 1.2 * Math.sin(at - (x - from) * 0.028);
const both = <T>(run: (side: 1 | -1) => T): T[] => [run(1), run(-1)];
const times = <T>(n: number, run: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => run(i));
const wave = (at: number, by: number) => Math.sin(at + by);
/** A round body with the same radius up and to the side. */
const tube = (...at: [number, number, number?][]) => new Body(at.map(([x, r, y = 0]) => [x, y - r, y + r, r]));

/** A fin to steer with, as long and as wide as this, on a narrow root. */
const petal = (l: number, w: number): number[][] => [[0, -w * 0.1], [l * 0.28, -w * 0.36], [l * 0.62, -w * 0.5], [l * 0.9, -w * 0.32], [l, 0.02 * w], [l * 0.88, w * 0.3], [l * 0.6, w * 0.42], [l * 0.28, w * 0.3], [0, w * 0.1]];

interface Finny { grip?: Point; above?: number; rest?: number; curl?: number; body: Body; fins: number[][][]; hand?: { at: Point; l: number; w: number; dip?: number; cut?: number[][] }; eye?: Eye; face?: Eye; mouth?: Flat[]; lines?: Spot[][]; patches?: Piece["patches"]; ends: Flat; from: number; much?: number; bait: Point; more?: (at: number, bend: number, front: number) => Piece[] }
/** Something shaped like a fish: a body with fins standing on it, and a hand on each side to steer with. */
const finny = ({ body, fins, hand, eye, face, mouth, lines = [], patches = [], ends, from, much = 0.55, bait, more, grip, above = 0.12, rest = 0.2, curl = 0.65 }: Finny): Model => ({
  ends, above, rest, curl, grip, sway: beat(from, ends[1], much), mouth: bait,
  build: (at, bend, front, near) => [
    piece([0, 0, 0], { core: true, round: [body.rings], flat: fins.map((f) => fin(f)), marks: lines, patches, lips: mouth ? [body.mouth(...mouth)] : [], dots: eye ? body.eyes(eye, front, face) : [] }),
    // its hands are close to its sides, and it puts them out to stop. The far one comes out as its face does, or from the side there would be only specks of it
    ...(!hand ? [] : both((side) => [side, Math.min(1, 1 + (side * near) / 0.45)] as const).filter(([, out]) => out > 0.2).map(([side, out]) => piece([hand.at[0], hand.at[1], side * hand.at[2]], { out: [0.35, 0, side], flat: [fin((hand.cut ?? petal(hand.l, hand.w)).map(([u, v, ...corner]) => [u * out, v * out, ...corner]), paddle(hand.at, side, 0.24 + 0.6 * front + 0.09 * wave(at * 0.8, side), (hand.dip ?? 0.18) + 0.42 * front + 0.09 * wave(at * 0.8, side + 1)))] }))),
    ...(more?.(at, bend, front) ?? []),
  ],
});
/** A leg, an arm or a feeler. */
const reach = (p: Point[], r: number[], some: Partial<Piece> = {}): Piece => piece(p[Math.floor(p.length / 2)], { round: [limb(p, r)], ...some });

/** A tooth on one lip that points at the other. Its foot follows its lip, so there is no line left across it. */
const tooth = (from: Spot[], into: Spot[], i: number, long: number, half = 4, tone: 0 | 2 = 0): Piece["patches"][number] => { const at = (j: number, k: number): Spot => ({ p: from[j].p.map((v, q) => v + (into[j].p[q] - v) * k) as Point, out: from[j].out }), foot = times(9, (j) => at(i + Math.round(((j - 4) * half) / 4), -0.02)), end = at(i, long); return { top: foot, low: foot.map((f, j) => { const k = 1 - Math.abs(j - 4) / 4, side = foot[j < 4 ? 0 : 8]; return { p: side.p.map((v, q) => v + (end.p[q] - v) * k) as Point, out: f.out }; }), tone, cut: 0.34, whole: true }; };
export const MODELS: Record<string, Model> = {
  // ── shallows ───────────────────────────────────────────────
  // thin and quick, with a fork for a tail
  notothen: (() => {
    const body = new Body([[-56, 0.4, 3, 1.6], [-53.6, -3, 5, 4.4], [-47, -6.8, 7.2, 7], [-36, -9.6, 9.2, 8.4], [-20, -10.4, 10, 8.4], [0, -9.4, 9.4, 6.8], [20, -7, 7.2, 4.6], [36, -4.4, 4.6, 2.7], [44, -2.8, 2.8, 1.5], [51.5, -0.4, 0.4, 0.3]]);
    return finny({ body, ends: [-56, 64], from: -10, grip: [0, 20, 35], bait: [-55, 1.4, 0], eye: [-43, 1.04, 4.3], face: [-45.1, 0.64, 2.3], mouth: [[-46.4, 3.8], [-51, 2], [-56, 1]], lines: body.pair([-31.6, 0.75], [-28.4, 1.5], [-31.6, 2.3]),
      fins: [[[43, -2.6, 1], [64, -15.5, 1], [53.5, 0], [64, 15.5, 1], [43, 2.6, 1]], [[-18, -8, 1], [-12.6, -17, 1], [-6, -8, 1]], [[0, -7, 1], [5, -17, 1], [22, -11.6], [38, -6.4, 1], [40, -2, 1]], [[5, 7, 1], [10, 16, 1], [24, 11], [38, 6.4, 1], [40, 2, 1]]],
      hand: { at: [-22, 2, 7.4], l: 18, w: 11 } });
  })(),
  // a big head on a high back, one long sail and a fan behind
  rockcod: (() => {
    const body = new Body([[-50, 3, 9, 3.4], [-48.4, -2.6, 12, 9], [-42, -10.4, 15.6, 13.6], [-32, -17.4, 18.4, 16], [-17, -21, 19.6, 16], [0, -19.4, 18, 12.8], [17, -14.4, 14, 8.4], [31, -8.6, 9.2, 4.8], [42, -5.2, 5.4, 2.6], [54, -0.5, 0.5, 0.4]]);
    return finny({ body, ends: [-50, 64], from: -6, grip: [2, 30, 34], bait: [-49.4, 6.4, 0], eye: [-34.6, 0.9, 5.4], face: [-41, 0.68, 4.7], mouth: [[-34.6, 11], [-42, 8.6], [-50, 7]], lines: body.pair([-18, 0.75], [-14, 1.45], [-18, 2.2]),
      fins: [[[38, -4.6, 1], [51, -13], [61, -10.5], [64.4, 0], [61, 10.5], [51, 13], [38, 4.6, 1]], [[-23, -18, 1], [-17, -34.5, 1], [0, -33], [20, -26.5], [35, -17, 1], [39, -4, 1]], [[6, 14, 1], [12, 26, 1], [25, 22.5], [35, 15.5, 1], [39, 4, 1]]],
      hand: { at: [-12, 5, 13.4], l: 23, w: 21 } });
  })(),
  // a crocodile's snout, a mast and two legs to stand on
  icefish: (() => {
    const body = new Body([[-78, 2.6, 6.4, 4], [-75, 0.4, 7.4, 7], [-64, -0.8, 8.2, 8], [-52, -2.4, 9.2, 9], [-43, -7.4, 11, 10.6], [-30, -12.2, 12.8, 11.2], [-12, -12.4, 12.8, 9.6], [8, -10, 10.8, 6.8], [28, -6.6, 7.2, 4], [44, -3.8, 4.2, 2], [55, -0.5, 0.5, 0.3]]);
    return finny({ body, ends: [-78, 61], from: 0, grip: [0, 30, 36], bait: [-77, 4.4, 0], eye: [-38.6, 0.95, 4.6], face: [-42, 0.62, 3.6], mouth: [[-46, 6.6], [-56, 5.2], [-68, 5], [-78, 4.4]], lines: body.pair([-24.6, 0.78], [-21, 1.5], [-24.6, 2.25]),
      fins: [[[41, -3.4, 1], [57, -11.5, 1], [60.5, 0], [57, 11.5, 1], [41, 3.4, 1]], [[-23, -10, 1], [-22, -47, 1], [-11, -37], [-1, -9, 1]], [[7, -8, 1], [12, -19.5, 1], [27, -14.6], [42, -8, 1], [45, -2, 1]], [[9, 8.6, 1], [14, 18, 1], [28, 13.6], [42, 7.6, 1], [45, 2, 1]]],
      hand: { at: [-17, 2, 10], l: 23, w: 16 },
      more: (at, _, front) => both((s) => piece([-30, 14, s * 4], { under: true, lit: true, flat: [fin([[0, -4], [14, -4.4], [27, 0, 1], [13, 4], [0, 4]], paddle([-31 + s * 4.5, 8, 5], s, 0.5 + front * 0.5, 1.08 + 0.07 * wave(at * 0.8, s)))] })) });
  })(),
  // hardly any body and a great deal of leg
  spider: {
    ends: [-33, 27], above: 0.42, rest: 0.78, mouth: [-39, -3, 0],
    build: (at, bend, _, near) => [
      piece([0, -6, 0], { core: true, plain: true, round: [limb([[-39, -3, 0], [-29, -4, 0], [-18, -5, 0], [-10, -6, 0]], [2.6, 5, 4, 3]), limb([[-9, -6.4, 0], [1, -7, 0], [11, -6, 0], [21, -5, 0]], [6, 7.2, 6, 2.6])], dots: both((s) => ({ p: [-9, -11, s * 3.6], out: [-0.5, -0.8, s * 0.35], r: 2.3 })) }),
      // the more a leg points away from you the longer it is, or there would be only a stub of it beside the body
      ...both((s) => [26, 65, 111, 152].map((deg, i) => {
        const a = (deg * Math.PI) / 180 - bend * s * 0.2, lift = 3.4 * wave(at, i * 2.1 + s), far = Math.max(0, -s * Math.sin(a) * near - Math.cos(a) * Math.sqrt(1 - near * near)), out = (r: number, y: number, more = 0): Point => [-Math.cos(a - more * bend * s) * r + (i - 1.5) * 4, y, s * Math.sin(a - more * bend * s) * r];
        return reach([out(3, -7), out(17, -13 + lift * 0.3), out(32, -19 + lift * 0.6), out(46, -9 + lift), out(56, 8 + 10 * far + lift * 0.7, 0.1), out(63, 26 + 24 * far + lift * 0.3, 0.14)], [3, 3.4, 3.4, 3.1, 2.4, 0.9], { under: true });
      })).flat(),
    ],
  },

  // ── glacier bottom ─────────────────────────────────────────
  // a toad with hardly any fish behind it, and a lure on its chin
  plunderfish: (() => {
    const body = new Body([[-48, 4, 12, 7], [-46.4, -5, 16, 14.6], [-39, -16, 20, 21], [-27, -22.4, 22, 23], [-13, -20.6, 21, 18.6], [0, -13.6, 15.4, 10.8], [13, -8, 9.4, 5.8], [28, -5, 5.8, 3.3], [40, -3.2, 3.6, 1.8], [50, -0.4, 0.4, 0.3]]);
    return finny({ body, ends: [-48, 60], from: -4, grip: [3, 27, 25], bait: [-47, 8, 0], eye: [-32, 0.66, 5.8], face: [-39, 0.6, 5], mouth: [[-27, 11.6], [-37, 10], [-48, 9]],
      fins: [[[36, -3, 1], [48, -10], [57, -7.6], [60, 0], [57, 7.6], [48, 10], [36, 3, 1]], [[-13, -17, 1], [-8, -29, 1], [-1, -10, 1]], [[1, -11, 1], [8, -34, 1], [22, -28.5], [35, -16.5, 1], [39, -2.4, 1], [20, -3, 1]], [[8, 9, 1], [13, 23.5, 1], [25, 19], [35, 11.6, 1], [39, 2.4, 1]]],
      hand: { at: [-11, 5, 16], l: 23, w: 21 },
      more: (at, bend) => [reach([[-38, 14, 0], [-41, 27, -2 * bend], [-48 + 2 * wave(at * 0.6, 0), 35, -5 * bend], [-54 + 3 * wave(at * 0.6, -0.5), 37, -7 * bend]], [1.9, 1.7, 1.9, 4.6], { under: true, lit: true })] });
  })(),
  // more arms than anyone needs
  sunstar: {
    ends: [-54, 54], above: 0.8, roll: 0.4, mouth: [-52, -2, 0],
    build: (at) => {
      const dome = turned(0, 0, [-9, 1], [-8.4, 11], [-6.2, 20], [-2, 28], [2, 30], [5, 28]), n = 9;
      const rays = times(n, (i) => { const a = (i * TAU) / n, up = wave(at, i * 1.4), bow = 1.3 * wave(at * 0.5, i * 2.4); return { up, bow, on: (r: number, y: number, side = 0): Point => [-Math.cos(a) * r - Math.sin(a) * side, y, Math.sin(a) * r - Math.cos(a) * side] }; });
      return [piece([0, 0, 0], {
        core: true, plain: true,
        // a wave runs round it, and each arm lifts as it goes by
        round: [dome, ...rays.map(({ up, bow, on }) => limb([on(18, 0), on(30, -1 - up, bow * 0.3), on(42, -up * 4, bow), on(54, 3 - up * 8, bow * 2.1)], [12, 8.8, 5.2, 1.2]))],
        // a dark stripe down each
        patches: rays.map(({ up, bow, on }) => { const line = smooth([[20, -7.6, 0.3, 0], [27, -7.8, 1.4, 0.2], [35, -7 - up * 2, 1.5, 0.55], [43, -5 - up * 4.6, 1, 1.1], [49, -2 - up * 7, 0.3, 1.7]], 4), side = (s: number): Spot[] => line.map(([r, y, w, k]) => ({ p: on(r, y, bow * k + s * w), out: [0, -1, 0] })); return { top: side(1), low: side(-1), tone: 2 as const }; }),
      })];
    },
  },
  // a kite with a thorny tail
  skate: {
    ends: [-50, 98], above: 1, rest: 0.42, curl: 0.9, roll: 0.3, tilt: (front) => -0.35 * front, sway: beat(26, 98, 0.5), grip: [-30, 30, 17], mouth: [-49, 0, 0],
    build: (at) => {
      // each wing goes out from the middle as slices that get shorter, and a wave runs back along it
      const wing = (side: number) => smooth([[0, -51, 28, 5], [5, -42.4, 28, 4.8], [12, -33.4, 27, 4.2], [21, -25.6, 23.4, 3.4], [31, -18, 18.6, 2.6], [40, -9.6, 15, 1.8], [46, -1.6, 12.4, 1.1], [48.6, 5, 9, 0.6]], 4).map(([z, a, b, thick]) => {
        const lift = (x: number) => -14 * (z / 49) ** 1.7 * Math.sin(at - x * 0.02), y0 = lift(a), y1 = lift(b);
        return { c: [(a + b) / 2, (y0 + y1) / 2, side * z] as Point, u: [(b - a) / 2, (y1 - y0) / 2, 0] as Point, v: [0, thick, 0] as Point };
      });
      const back = new Body([[-50, -1, 1, 1], [-40, -6, 3, 7], [-26, -9, 4, 11], [-8, -9, 4.4, 11], [12, -6, 4, 9], [28, -3.8, 3, 6]]);
      const lift = -14 * (24 / 49) ** 1.7 * Math.sin(at + 0.04);
      return [piece([0, 0, 0], {
        core: true, plain: true, round: [wing(1), wing(-1), back.rings, ...both((s) => limb([[16, 0, s * 9], [29, 0.4, s * 11], [37, 0.6, s * 10]], [7, 6, 3])), limb([[22, -0.6, 0], [48, 0, 0], [78, 0, 0], [98, 0, 0]], [5, 3, 2, 0.8])],
        flat: [fin([[66, 1, 1], [73, -9, 1], [79, 1, 1]]), fin([[82, 1, 1], [88, -8, 1], [93, 0.6, 1]])],
        // a round spot on each wing
        patches: both((s) => { const edge = (k: number) => times(13, (i): Spot => { const x = i / 6 - 1; return { p: [-3 + x * 6.4, -3 + lift, s * 23 + k * Math.sqrt(1 - x * x) * 6.4], out: [0, -1, 0] }; }); return { top: edge(1), low: edge(-1), tone: 2 as const }; }), dots: back.eyes([-29, 0.72, 3.4]),
      })];
    },
  },
  // two metres of fish with its chin out
  toothfish: (() => {
    const body = new Body([[-67, 4, 9.6, 4.6], [-64.4, 1, 12.6, 8], [-61.4, -4, 14.4, 10], [-53, -9.4, 16.8, 13], [-39, -14.4, 18.6, 15.4], [-18, -17, 19, 15.2], [6, -15.6, 17, 12], [28, -11.4, 12.8, 7.8], [45, -7, 7.6, 4.2], [56, -4.2, 4.4, 2.2], [66, -0.6, 0.6, 0.4]]);
    // its lower teeth stand up over its lip
    const tooth = (x: number, y: number): Spot[] => [[x, y], [x - 1.4, y - 6], [x - 5, y - 1.4]].map(([u, v]) => body.level(u, v)), teeth = [tooth(-50.4, 7), tooth(-57.6, 4)];
    return finny({ body, ends: [-67, 71], from: -4, bait: [-65, 5, 0], eye: [-45.6, 0.92, 3.6], face: [-51, 0.66, 3.2], mouth: [[-41.6, 11.6], [-49, 7.6], [-57, 4.4], [-64, 1.2]], lines: [...body.pair([-24, 0.75], [-19.6, 1.45], [-24, 2.2]), ...teeth, ...teeth.map((t) => t.map(over))],
      fins: [[[53, -4, 1], [68, -16.5, 1], [70.6, 0], [68, 16.5, 1], [53, 4, 1]], [[-15, -14, 1], [-9, -26, 1], [2, -13, 1]], [[8, -12.6, 1], [13, -26, 1], [31, -20], [48, -12, 1], [53, -3, 1]], [[12, 14, 1], [17, 25.4, 1], [33, 19.6], [48, 12, 1], [53, 3, 1]]],
      hand: { at: [-17, 5, 13], l: 25, w: 18 } });
  })(),

  // ── deep water ─────────────────────────────────────────────
  // all head, then hardly anything
  grenadier: (() => {
    const body = new Body([[-53, 1, 5, 2.4], [-49, -5, 8, 7], [-40, -13.4, 12.8, 11.6], [-28, -18.4, 17, 13.6], [-11, -18, 18.8, 12.2], [6, -14.4, 17, 8.8], [28, -9.6, 12.4, 5.2], [54, -5, 7.6, 2.8], [80, -1.4, 4.4, 1.4], [102, 1.6, 2.4, 0.4]]);
    return finny({ body, ends: [-53, 102], from: -8, much: 0.7, curl: 1.1, grip: [-2, 31, 36], bait: [-50, 6, 0], eye: [-35.6, 1.04, 7], face: [-42.5, 0.75, 4], mouth: [[-37, 10], [-43, 8], [-48.6, 7.2]], lines: body.pair([-19, 0.78], [-15, 1.45], [-19, 2.2]),
      fins: [[[-14, -15, 1], [-8, -43, 1], [0, -29], [7, -11, 1]], [[-6, 14, 1], [3, 26, 1], [40, 15.6], [90, 2.6, 1], [40, 4], [6, 8, 1]]],
      hand: { at: [-14, 4.6, 11], l: 25, w: 13 } });
  })(),
  // a slow torpedo with fins too small for it
  sleeper: (() => {
    const body = new Body([[-62, 1.4, 7.4, 4], [-59.6, -4, 11.4, 9.4], [-51, -10, 14.6, 13.8], [-37, -14.6, 17.4, 16.4], [-15, -17, 18.4, 16.4], [8, -15, 16.2, 12.8], [28, -10.6, 11.2, 7.8], [43, -6.6, 6.8, 4], [52, -4, 4, 2.2], [58, -1.4, 1.4, 0.4]]);
    return finny({ body, ends: [-62, 68], from: -6, much: 0.5, curl: 0.85, grip: [-12, 22, 19], bait: [-59, 8.6, 0], eye: [-50, 1.12, 2.9], face: [-51, 0.8, 2.6], mouth: [[-45, 10], [-51, 8.4], [-59, 8.4]], lines: [-36, -31, -26].flatMap((x) => body.pair([x, 1.2], [x + 1.2, 1.55], [x, 1.9])),
      fins: [[[49, -4, 1], [68, -28, 1], [62, -4], [59, 3], [63, 17, 1], [49, 4, 1]], [[2, -13, 1], [13, -26, 1], [18, -10, 1]], [[28, -8, 1], [38, -18, 1], [41, -4.6, 1]], [[21, 10, 1], [34, 20, 1], [37, 6, 1]]],
      hand: { at: [-16, 8, 13.4], l: 23, w: 13, dip: 0.62, cut: [[0, -6, 1], [14, -5.4], [24, 1.6, 1], [12, 3.4], [2, 6, 1]] } });
  })(),
  // a hat and four curtains
  jelly: {
    ends: [-52, 118], above: 0.1, rest: 0.3, tilt: (front) => 0.72 + 0.62 * front, mouth: [-51, 0, 0], grip: [-60, -4, 14],
    build: (at, bend) => {
      const wide = 1 - 0.05 * Math.sin(at), bell = tube([-52, 1.5], [-50.4, 12 * wide], [-44, 23.6 * wide], [-33, 32.6 * wide], [-21, 37.6 * wide], [-13, 37.6 * wide], [-9, 35 * wide]);
      return [
        // they all sway together, so none of them ever crosses another
        ...[[-19, -8, 124, 11], [-6.5, 15, 146, 12], [6.5, -15, 140, 12], [19, 8, 116, 11]].map(([y, z, long, thick]) => reach(times(9, (i): Point => { const k = i / 8, x = -18 + long * k, w = Math.min(1, k * 1.8); return [x, y * (1 - k * 0.25) + Math.sin(x * 0.075 - at) * 7 * w, z * (1 - k * 0.15) + Math.cos(x * 0.06 - at) * 4 * w - bend * k * k * 14]; }), times(9, (i) => (thick / 2) * [0.8, 1, 1.08, 1.04, 0.96, 0.84, 0.66, 0.4, 0.06][i]), { under: true })),
        piece([-34, 0, 0], { core: true, round: [bell.rings], marks: [bell.line(...times(33, (i): Flat => [-19, (i / 32) * TAU]))] }),
      ];
    },
  },
  // two arms longer than the rest of it, and hooks on both
  squid: {
    ends: [-98, 80], above: 0.6, rest: 0.4, curl: 0.9, roll: 0.3, grip: [14, 19, 20], mouth: [-96, 0, 0],
    build: (at, _, front) => {
      const puff = 1 + 0.045 * Math.sin(at), coat = tube([-7, 13], [0, 16.4 * puff], [20, 17.4 * puff], [40, 14 * puff], [58, 7.8], [72, 2.4], [80, 0.6]), head = tube([-31, 9], [-26, 12.4], [-16, 13.4], [-6, 12]);
      const w = (k: number, by: number) => 2.6 * k * wave(at, by - k * 3);
      return [
        ...both((s) => reach([[-29, 0, s * 8], [-43, w(0.4, s), s * 24], [-60, w(0.7, s), s * 30], [-76, w(1, s), s * 25], [-88, w(1, s), s * 18], [-100, w(1, s), s * 11]], [2.8, 2.3, 2.3, 5.2, 5.8, 0.8], { under: true, lit: true })),
        // four of its eight arms, or there would only be a tangle
        piece([-46, 0, 0], { under: true, lit: true, round: [45, 135, 225, 315].map((deg, i) => { const a = (deg * Math.PI) / 180, on = (r: number, x: number, k: number): Point => [x, Math.sin(a) * r + w(k, i), Math.cos(a) * r]; return limb([on(5, -28, 0), on(8, -40, 0.4), on(12, -54, 0.8), on(17, -69, 1.2)], [5.4, 4.8, 3.6, 0.7]); }) }),
        piece([-16, 0, 0], { core: true, plain: true, round: [head.rings], dots: head.eyes([-15.5, 1.2, 5], front, [-19, 0.62, 4.6]) }),
        piece([20, 0, 0], { lit: true, round: [coat.rings], marks: [], flat: both((s) => fin([[23, 5, 1], [31, 24], [46, 35], [62, 26], [80, 0, 1], [50, 0]], (u, v) => [u, -9 * (v / 36) ** 2 * wave(at, -u * 0.03) - 1, s * v])) }),
      ];
    },
  },

  // ── sinking abyss ──────────────────────────────────────────
  // a sea cucumber that has got above itself
  seapig: (() => {
    const body = new Body([[-46, -4, 9, 6], [-43, -12, 13, 12.4], [-30, -20.6, 16.8, 17.4], [-10, -24, 18, 19.4], [10, -23, 18, 18.8], [28, -17, 16, 14.8], [40, -9.4, 13, 9.6], [45, -3.4, 10, 5.6], [47, 1.4, 6, 2]]);
    // the frill round its mouth looks down at what it is about to eat
    const nod = 0.46, [cn, sn] = [Math.cos(nod), Math.sin(nod)], frill = (a: number, r: number, deep: number): Point => [-49 - cn * deep + sn * Math.sin(a) * r, 8 + sn * deep + cn * Math.sin(a) * r, Math.cos(a) * r];
    return {
      ends: [-52, 47], above: 0.2, rest: 0.5, curl: 0.35, mouth: [-57, 12, 0],
      build: (at, bend, front) => [
        piece([0, 0, 0], { core: true, round: [body.rings, limb([[-38, 3, 0], frill(0, 0, 2)], [10, 7.4])], dots: body.eyes([-35, 1, 3.4], front, [-42, 0.72, 3]) }),
        ...both((s) => [29, 10, -9, -27].map((x, i) => { const w = 3 * wave(at, i * 1.5 + (s > 0 ? 0 : 1.6)); return reach([[x, 6, s * 10], [x + w * 0.4, 20, s * 12.6], [x + w, 34 - Math.max(0, w * 0.8), s * 13]], [7, 6, 3], { joins: true }); })).flat(),
        ...both((s) => [[-24, -16, -10, -30, 9], [18, -16, 13, -24, 17]].map(([x, y, a, b, z]) => { const w = 2.4 * wave(at * 0.5, x + s); return reach([[x, y, s * 8], [x + a * 0.5 + w * 0.3, y + b * 0.55, s * (8 + z * 0.45)], [x + a + w, y + b, s * (8 + z - bend * s * 3)]], [5, 4, 1.8], { joins: true }); })).flat(),
        piece([-51, 9, 0], { round: [[{ c: frill(0, 0, 4), r: 6 }], ...times(8, (i): Ring[] => { const a = (i / 8) * TAU + 0.4 + 0.1 * wave(at * 0.6, i); return [{ c: frill(a, 7.4, 4), r: 4.1 }]; })], lit: true, out: [-cn, sn, 0], when: -0.3, dots: [{ p: frill(0, 0, 8), out: [-cn, sn, 0], r: 4 }] }),
      ],
    };
  })(),
  // both arms in fur coats
  yeti: (() => {
    const shell = new Body([[-4, -2, 3, 6], [-1.6, -6, 5, 11.4], [9, -9.6, 6, 16.8], [24, -10, 6, 17.4], [38, -8, 5, 14], [49, -4.8, 4, 8.8], [56, -2, 2.6, 4]]);
    return {
      ends: [-74, 69], above: 0.68, rest: 0.5, grip: [-8, 33, 12], mouth: (bend) => [-72, -2, 26 + bend * 7],
      build: (at, bend, _, near) => [
        piece([22, 0, 0], { core: true, plain: true, round: [shell.rings], marks: [shell.line([18, -1.2], [21.4, 0], [18, 1.2]), shell.line([33, -1.1], [36, 0], [33, 1.1])], dots: both((s) => ({ p: [2, -7, s * 6], out: [-0.6, -0.8, s * 0.1], r: 3.2 })) }),
        ...both((s) => [[10, 4, 40, -12, 53], [24, 30, 42, 55, 54], [38, 54, 30, 72, 40]].map(([x, kx, kz, tx, tz], i) => { const w = 2.6 * wave(at, i * 2 + s); return reach([[x, 0, s * 9], [(x + kx) / 2, -8, s * kz * 0.62], [kx + w * 0.4, -10 - Math.max(0, w), s * kz], [tx + w, 14 - Math.max(0, w * 1.4), s * tz]], [4, 4, 3.8, 1], { under: true }); })).flat(),
        ...both((s) => {
          const lift = 2.6 * wave(at * 0.7, s), turn = bend * 7, on = [[8, 0, 10], [-7, -2, 27], [-26, -3 + lift * 0.6, 33 + s * turn * 0.5], [-44, -4 + lift, 29 + s * turn]].map(([x, y, z]): Point => [x, y, s * z]), [x, y, z] = on[3];
          // the fur hangs off the side of it that is nearer to you, in points
          const down = s * near < 0 ? s * Math.max(-1, 1 + s * near * 2.4) : s, tuft = (k: number): Ring[] => { const i = Math.min(2, Math.floor(k)), t = k - i, c = on[i].map((v, j) => v + (on[i + 1][j] - v) * t) as Point; return limb([c, [c[0] + 7, c[1] + 11, c[2] + down * 15]], [5.4, 0.5], 2); };
          return piece([-24, -4, s * 30], { under: true, round: [limb(on, [5, 8, 9.4, 8.4]), ...[1.44, 1.88, 2.32, 2.76].map(tuft), limb([[x, y, z], [x - 13, y, z - s * 8], [x - 30, y, z - s * 5]], [7, 5.4, 0.9]), limb([[x, y, z], [x - 13, y, z + s * 6], [x - 28, y, z + s * 6]], [7, 4.6, 0.9])] });
        }),
      ],
    };
  })(),
  // ears to fly with
  dumbo: (() => {
    const eye = (s: number): Spot & { r: number } => { const a = 0.62 * s; return { p: [-Math.cos(a) * 23.4, -14, Math.sin(a) * 23.4], out: [-Math.cos(a), -0.08, Math.sin(a)], r: 5.4 }; };
    const skirt = smooth([[-51, 1], [-49, 9], [-42, 16.4], [-30, 21.8], [-14, 24], [0, 24.6], [8, 24.8], [15, 22]], 4) as Flat[];
    return {
      ends: [-50, 50], above: 0.12, rest: 0.92, mouth: (bend) => [-Math.cos(bend * 0.35) * 50, 42, -Math.sin(bend * 0.35) * 50],
      build: (at, bend) => {
        const flap = Math.sin(at), puff = 1 + 0.05 * Math.sin(at + 1), on = (a: number, r: number, y: number, late = 0): Point => [-Math.cos(a - bend * late) * r * puff, y, Math.sin(a - bend * late) * r * puff];
        return [
          // its arms are joined by a web most of the way down, and only the tips are loose. The one in front has the bait
          piece([0, 0, 0], { core: true, plain: true, round: [turned(0, 0, ...skirt)], dots: both(eye) }),
          ...times(8, (i) => { const a = (i / 8) * TAU, w = 2 * wave(at, i); return reach([on(a, 17, 3), on(a, 32, 29, 0.1), on(a, 43, 43 + w * 0.6, 0.25), on(a, 50, 45 + w, 0.32), on(a, 54, 39 + w, 0.36)], [10, 8.6, 6, 4, 2], { out: [-Math.cos(a), 0, Math.sin(a)], root: [{ p: on(a, 17, 3), q: on(a, 32, 29, 0.1), r: 10.8 }] }); }),
          ...both((s) => piece([0, -34, s * 24], { out: [0.2, 0, s], flat: [fin([[0, -5], [13, -14], [32, -15.6], [44, -2], [34, 13], [14, 12], [0, 5]], (u, v) => { const up = 0.32 + 0.42 * flap - Math.abs(bend) * 0.1; return [v * 0.25 + u * 0.16 * bend * s, -33 + v * Math.cos(up) - u * Math.sin(up), s * (15 + u * Math.cos(up) + v * Math.sin(up) * 0.4)]; })] })),
        ];
      },
    };
  })(),
  // a lamp, some teeth and nothing you'd want to meet
  seadevil: (() => {
    const body = new Body([[-50, 2, 14, 5], [-48, -8, 22, 17], [-40, -20, 31, 28], [-26, -31, 38, 34.6], [-6, -37.4, 41, 36], [14, -33.6, 36.6, 30.6], [30, -23.6, 25.6, 19.6], [44, -12, 12.4, 8.4], [54, -5, 6, 3.4], [63, -0.5, 1, 0.4]]);
    // the mouth goes right round the front, from one side to the other
    const n = 72, top = even(body.mouth([-9, -3], [-25, 0.6], [-39, 1.6], [-50, 1]), n), low = even(body.mouth([-9, -1.4], [-22, 16], [-38, 26], [-50, 27]), n);
    const teeth = [...[13, 24, 36, 48, 59].map((i) => tooth(top, low, i, 0.5)), ...[19, 30, 42, 53].map((i) => tooth(low, top, i, 0.56))];
    return {
      ends: [-50, 72], above: 0.08, rest: 0.34, curl: 0.7, sway: beat(14, 72, 0.5), grip: [-10, 53, 7], mouth: [-50, 9, 0],
      build: (at, bend, front) => {
        // the lamp hangs back when it turns
        const lamp: Point = [-52, -52, -bend * 17];
        return [
          piece([0, 0, 0], {
            core: true, round: [body.rings, limb([[-14, -32, 0], [-20, -56, -bend * 3], [-35, -66, -bend * 9], [-48, -62, -bend * 15], lamp], [3.6, 2.5, 2.1, 2, 1.8])],
            flat: [fin([[46, -6, 1], [66, -21, 1], [71, 0], [66, 21, 1], [46, 6, 1]]), fin([[18, -22, 1], [31, -42, 1], [43, -31], [47, -6, 1]]), fin([[24, 22, 1], [35, 38, 1], [44, 28], [47, 6, 1]])],
            patches: [{ top, low, tone: 1 }, ...teeth], dots: body.eyes([-22, 0.88, 4.4], front, [-30, 0.64, 4.2]),
          }),
          piece(lamp, { round: [[{ c: lamp, r: 7.6 }]], lit: true }),
          ...both((s) => piece([8, 8, s * 34], { out: [0.3, 0, s], flat: [fin(petal(25, 24), paddle([8, 8, 31], s, 0.42 + 0.5 * front + 0.16 * wave(at, s), 0.2 + 0.2 * front))] })),
        ];
      },
    };
  })(),

};

const FACE = (yaw: number) => { const t = Math.min(1, Math.max(0, (Math.PI / 2 - Math.abs(Math.PI / 2 - yaw) - 0.45) / 0.75)); return t * t * (3 - 2 * t); };
/** How it stands in the picture. `way` runs from 1, looking left, to -1, looking right, and `bend` is how hard it is turning, and which way. */
const placed = (m: Model, way: number, at: number, bend: number, lean: number) => {
  const { rest = 0, above = 0, ends, tilt, curl = 0, roll = 0, sway } = m, yaw = rest + ((1 - way) / 2) * (Math.PI - 2 * rest), up = lean + (tilt?.(FACE(yaw)) ?? 0);
  return { still: stand({ yaw, lean: up, above, ends }), to: stand({ yaw, lean: up, curl: bend * curl, roll: -bend * roll, above, sway: sway && ((x) => sway(x, at)), ends }), front: FACE(yaw + (bend * curl) / 2), near: Math.cos(yaw) };
};
/** Its middle, and how wide and tall it is when it looks left, whatever part of its stroke it is at. */
const BOXES = Object.fromEntries(Object.entries(MODELS).map(([id, m]) => {
  const all = times(4, (i) => { const { to, front, near } = placed(m, 1, i * (TAU / 4), 0, 0); return extent(m.build(i * (TAU / 4), 0, front, near), to); }), [a, b, c, d] = [0, 1, 2, 3].map((k) => (k % 2 ? Math.max : Math.min)(...all.map((e) => e[k])));
  // back from the middle of that picture to the place on it that is there
  const { rest = 0, above = 0, tilt, ends: [p, q] } = m, up = tilt?.(FACE(rest)) ?? 0, x = (a + b) / 2 / Math.cos(rest), y = ((c + d) / 2 + x * Math.sin(rest) * Math.sin(above)) / Math.cos(above);
  return [id, { middle: [x * Math.cos(up) + y * Math.sin(up) + (p + q) / 2, y * Math.cos(up) - x * Math.sin(up), 0] as Point, w: b - a, h: d - c }];
}));
const posed = (id: string, way: number, at: number, bend: number, lean: number) => {
  const { still, to, ...view } = placed(MODELS[id], way, at, bend, lean), [x, y] = still(BOXES[id].middle);
  return { ...view, to: (p: Point): Point => { const [u, v, z] = to(p); return [u - x, v - y, z]; } };
};
/** Where the end of the line goes in the picture. */
export function lips(id: string, way: number, at: number, bend = 0, lean = 0): Point { const { front, near, to } = posed(id, way, at, bend, lean), { mouth } = MODELS[id]; return to(typeof mouth === "function" ? mouth(bend, front, near) : mouth); }
/** A creature as it looks part of the way round, furthest piece first. */
export function look(id: string, way: number, at: number, bend = 0, lean = 0, fine = 20, skip = 1): Layer[] { const { front, near, to } = posed(id, way, at, bend, lean); return view(MODELS[id].build(at, bend, front, near), to, fine, skip); }

const kept = new Map<string, Layer[]>();
let made = 0;
/** What it looks like at rest, for a card or the log, or only its shape. */
export function drawing(id: string, met = true): string {
  if (!kept.has(id)) kept.set(id, look(id, 1, 0.6, 0, 0, 14, 2));
  return met ? svg(kept.get(id)!, `${id}${made++}`) : shadow(kept.get(id)!);
}

/** A creature four times as long is drawn twice as wide, or the last one would never fit on a screen. Under a metre it shrinks a little less, or the smallest would be nothing but line. */
const drawn = (long: number) => 115 * long ** (long < 1 ? 0.4 : 0.5);
/** Everything that swims here as the rest of the game knows it, each with its middle at 0, 0. */
export const LOOKS: Record<string, Shape> = Object.fromEntries(CREATURES.map(({ id, long, water }) => {
  const { w, h } = BOXES[id];
  return [id, { body: "", marks: "", swim: () => ["", ""], eyes: [], mouth: lips(id, 1, 0).slice(0, 2), wide: [-w / 2, w / 2], tall: h, scale: (drawn(long) * (MODELS[id].small ?? 1)) / Math.max(w, h), grip: MODELS[id].grip } as unknown as Shape];
}));
