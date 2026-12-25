// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
/**
 * The ten fish as outlines, all facing left, so the mouth points at the rod. Each is about 100 wide with its middle at 0, 0,
 * and each is a different plain shape, so they can be told apart without their colour. The website draws the same strings.
 */
export interface Shape {
  body: string;
  /** Moves by itself from `hinge`, its own x. Some fish have none. */
  tail: string;
  hinge: number;
  /** Lines drawn on the body. */
  marks: string;
  eye: [number, number];
  /** Where the hook sits. */
  mouth: [number, number];
  /** Its left and right edges, and its full height, for keeping it inside the zone. */
  wide: [number, number];
  tall: number;
  /** Width in angler widths. */
  scale: number;
}

const n = (v: number) => Math.round(v * 10) / 10;
const poly = (...p: [number, number][]) => `M${p.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;
const circle = (x: number, y: number, r: number) => `M${n(x - r)} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;
/** A star with short points: 14 of them. */
const spikes = Array.from({ length: 28 }, (_, i): [number, number] => { const a = (i / 28) * Math.PI * 2, r = i % 2 ? 29 : 43; return [-6 + Math.cos(a) * r, Math.sin(a) * r]; });
/** A wave with a body: its top edge out and its lower edge back, thinner towards the tail. */
const eel = Array.from({ length: 25 }, (_, i): [number, number, number] => { const k = i / 24; return [-62 + k * 124, Math.sin(k * Math.PI * 3) * 13, 11 * (1 - k * 0.8) * Math.min(1, 0.55 + k * 5)]; });

export const SHAPES: Record<string, Shape> = {
  // an oval and a triangle
  perch: { body: "M-50 0C-40 -24 6 -30 26 0C6 30 -40 24 -50 0Z", tail: poly([18, 0], [50, -24], [50, 24]), hinge: 18, marks: "M-20 -16V16", eye: [-32, -5], mouth: [-49, 0], wide: [-50, 50], tall: 48, scale: 0.92 },
  // a crescent
  molly: { body: "M24 -39A46 46 0 1 0 24 39A39 39 0 0 1 24 -39Z", tail: "", hinge: 0, marks: "", eye: [-30, -8], mouth: [-46, 4], wide: [-46, 24], tall: 92, scale: 0.8 },
  // a battery: a box with a nub
  bleak: { body: "M-50 -8H-40V-19H28V19H-40V8H-50Z", tail: poly([28, -6], [50, -19], [50, 19], [28, 6]), hinge: 28, marks: "M-8 -19V19M8 -19V19", eye: [-26, -5], mouth: [-50, 0], wide: [-50, 50], tall: 38, scale: 0.92 },
  // a disc with a long pointed tail
  guppy: { body: circle(-32, 0, 18), tail: poly([-28, -17.5], [54, 0], [-28, 17.5]), hinge: -28, marks: "", eye: [-38, -4], mouth: [-50, 2], wide: [-50, 54], tall: 36, scale: 1.05 },
  // a ball of spikes
  puffer: { body: poly(...spikes), tail: poly([30, 0], [52, -13], [52, 13]), hinge: 30, marks: "", eye: [-24, -8], mouth: [-46, 2], wide: [-49, 52], tall: 86, scale: 1.05 },
  // a wave
  eel: { body: poly(...eel.map(([x, y, w]): [number, number] => [x, y - w]), ...eel.slice().reverse().map(([x, y, w]): [number, number] => [x, y + w])), tail: "", hinge: 0, marks: "", eye: [-51, 7], mouth: [-62, 1], wide: [-62, 62], tall: 48, scale: 1.65 },
  // a tall arrowhead
  angelfish: { body: poly([-46, 0], [30, -62], [12, 0], [30, 62]), tail: poly([14, 0], [44, -15], [44, 15]), hinge: 14, marks: "M-14 -26V26", eye: [-26, -5], mouth: [-45, 0], wide: [-46, 44], tall: 124, scale: 0.86 },
  // a diamond with a whip
  ray: { body: poly([-52, 0], [-6, -40], [36, 0], [-6, 40]), tail: poly([32, -4], [92, 0], [32, 4]), hinge: 32, marks: "M-6 -22L10 0L-6 22", eye: [-32, -5], mouth: [-51, 0], wide: [-52, 92], tall: 80, scale: 1.5 },
  // a dart with a sword
  swordfish: { body: "M-92 0L-34 -9C-20 -20 14 -18 40 0C14 18 -20 20 -34 9Z", tail: poly([34, 0], [62, -28], [52, 0], [62, 28]), hinge: 34, marks: "M-8 -16L10 -36L16 -12", eye: [-24, -4], mouth: [-91, 0], wide: [-92, 62], tall: 60, scale: 1.6 },
  // a dome with a fluke
  whale: { body: "M-60 24A56 50 0 0 1 50 14L44 24Z", tail: "M38 18L66 -8L58 -30L74 -20L92 -28L80 -4L48 24Z", hinge: 42, marks: "M-52 12H-20", eye: [-26, 0], mouth: [-60, 20], wide: [-60, 92], tall: 56, scale: 2.1 },
};

/** The angler: a square with a face it hopes nobody looks at too closely. One wide, feet at 0, 0. */
export const ANGLER = {
  body: "M-46 0H46Q50 0 50 -4V-96Q50 -100 46 -100H-46Q-50 -100 -50 -96V-4Q-50 0 -46 0Z",
  tail: poly([-46, -26], [-84, -48], [-76, -26], [-84, -4]),
  brim: "M-56 -100H56V-109H-56Z",
  hat: "M-34 -109V-126A34 26 0 0 1 34 -126V-109Z",
  /** Under the eyes, curling up at both ends. */
  moustache: "M20 -46C10 -56 -2 -48 -8 -40C-4 -30 12 -30 20 -38C28 -30 44 -30 48 -40C42 -48 30 -56 20 -46Z",
};
