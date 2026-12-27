// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
/**
 * The ten fish, simplified from the silhouettes of real ones, all facing left, so the mouth points at the rod. Each is about 100 wide with its middle
 * at 0, 0, and one outline with the fins growing out of it, so nothing comes apart when it swims. The website draws the same strings.
 */
export interface Shape {
  body: string;
  /** Lines drawn on the body. */
  marks: string;
  /** The body and the marks part of the way through a stroke, in radians. */
  swim: (at: number) => [string, string];
  /** Where each eye is, and how big. A small eye makes a big fish look bigger. */
  eyes: [number, number, number][];
  /** Where the hook sits. */
  mouth: [number, number];
  /** Its left and right edges, and its full height, for keeping it inside the zone. */
  wide: [number, number];
  tall: number;
  /** Width in angler widths. */
  scale: number;
  /** Where he holds it, if that isn't under its middle: how far along, how far down, and how far each hand is to the side of that. */
  grip?: [number, number, number];
}
/** Where a point of the outline goes part of the way through a stroke. At 0 the fish is at rest. */
export type Move = (x: number, y: number, at: number) => [number, number];

const n = (v: number) => Math.round(v * 10) / 10;
export const pair = ([x, y]: number[]) => `${n(x)} ${n(y)}`;
/** Move every point of an outline. */
export const bend = (d: string, to: (x: number, y: number) => [number, number]) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => pair(to(+x, +y)));
export const fish = (outline: string, lines: string, move: Move, rest: Omit<Shape, "body" | "marks" | "swim">): Shape => {
  const swim = (at: number): [string, string] => [bend(outline, (x, y) => move(x, y, at)), bend(lines, (x, y) => move(x, y, at))], [body, marks] = swim(0);
  return { body, marks, swim, ...rest };
};

/** Seen from the side, a tail that beats left and right looks longer and shorter. It gives more the further it is behind `from`. */
export const beat = (from: number): Move => (x, y, at) => { const far = Math.max(0, x - from), s = Math.sin(at); return [x - far * 0.15 * s, y * (1 + Math.min(1, far / 30) * 0.06 * (s - 1) * Math.abs(s))]; };
/** A manta flaps, and its tail sways behind it. */
const wings: Move = (x, y, at) => [x - Math.abs(y) * 0.16 * Math.sin(at), y * (0.92 + 0.08 * Math.cos(at)) + Math.max(0, x - 40) * 0.14 * Math.sin(at)];
/** A whale beats up and down. */
const fluke: Move = (x, y, at) => [x, y + Math.max(0, x - 8) ** 2 * 0.0007 * (1 - Math.cos(at))];
/** An eel is a straight ribbon that a wave runs down, growing on the way. */
const ripple: Move = (x, y, at) => {
  const k = (x + 62) / 124, high = 13 * Math.sin(Math.min(1, Math.max(0, k) * 1.3) * Math.PI * 0.5), turn = k * 9.7 - at, lean = Math.atan((-high * 9.7 * Math.sin(turn)) / 124);
  return [x - Math.sin(lean) * y, high * Math.cos(turn) + Math.cos(lean) * y];
};

/** The eel's edge on one side: a snout, a head, a body that runs out to nothing, and a fin that starts some way along it. */
const edge = (side: number, fin: number, from = 0, to = 1) => Array.from({ length: 57 }, (_, i) => i / 56).filter((k) => k >= from && k <= to).map((k) => {
  const body = 6.6 * Math.min(1, 0.2 + 0.8 * Math.sqrt(k / 0.08)) * Math.max(0.03, 1 - Math.max(0, (k - 0.35) / 0.65) ** 1.5);
  const more = k < fin ? 0 : 4 * Math.sin(Math.min(1, (k - fin) / 0.09) * Math.PI * 0.5) * Math.sqrt(1 - Math.max(0, (k - 0.72) / 0.28) ** 2);
  return [-62 + k * 124, side * (body + more)] as [number, number];
});
const line = (p: [number, number][]) => `M${p.map(pair).join("L")}`;

/** A puffer blown up: a ball with spikes, small fins far back and lips. */
const ball = (() => {
  const at = (deg: number, r = 1) => { const a = (deg * Math.PI) / 180; return pair([-9 + Math.cos(a) * 35 * r, Math.sin(a) * 33 * r]); };
  const skin = (a: number, b: number) => `Q${at((a + b) / 2, 1 / Math.cos(((b - a) * Math.PI) / 360))} ${at(b)}`;
  const spikes = (a: number, list: number[], b: number) => list.reduce((d, m, i) => `${d}${skin(i ? list[i - 1] + 5.5 : a, m - 5.5)}L${at(m, 1.24)}L${at(m + 5.5)}`, "") + skin(list[list.length - 1] + 5.5, b);
  return `M${at(-168)}${spikes(-168, [-146, -124, -102, -80, -58], -42)}C21 -29 28 -33 35 -32C36 -25 32 -17 ${at(-20)}${skin(-20, -9)}C31 -4.5 34 -4 37 -4C42 -6 46 -9 51 -13C53.5 -5 53.5 5 51 13C46 9 42 6 37 4C34 4 31 4.5 ${at(9)}${skin(9, 20)}`
    + `C32 17 36 25 35 32C28 33 21 29 ${at(42)}${spikes(42, [58, 80, 102, 124, 146], 168)}C-46 9 -50 8.5 -51 5.5C-51.5 3 -50 1 -48 0C-50 -1 -51.5 -3 -51 -5.5C-50 -8.5 -46 -9 ${at(-168)}Z`;
})();

export const SHAPES: Record<string, Shape> = {
  // a spiny fin, a soft one behind it and bars down its side
  perch: fish("M-50 6.5C-42 -1.5 -34 -8.5 -24 -12L-21 -28.5Q-13 -22 -6 -25Q1 -17.5 8 -10.5L11 -19.5C18 -18.5 23 -13.5 25 -5C28 -3 31 -2 35 -2.5C40 -5.5 45 -11.5 51 -15.5C48.5 -6.5 47 -1.5 46 2.5C47 6.5 48.5 11.5 51 20.5C45 16.5 40 10.5 35 7.5C31 7 28 7.5 24.5 9.5C23 13.5 23 17.5 24 22.5C17 21.5 12 18.5 9 14.5C3 17 -3 18 -8 18C-6 21.5 -3 25.5 1 28.5C-8 27.5 -15 23.5 -18 17.5C-30 15.5 -42 12.5 -50 6.5Z", "M-13 -5.5C-11.5 -0.5 -11.5 5.5 -13 10.5M1 -5.5C2.5 -0.5 2.5 5.5 1 10.5M14 -3.5C15 0.5 15 4.5 14 8.5", beat(12), { eyes: [[-35, 1, 4.4]], mouth: [-50, 6.5], wide: [-50, 51], tall: 57, scale: 0.92 }),
  // a sail and a round tail
  molly: fish("M-49 11.5C-41 2.5 -30 -3.5 -17 -5C-17.5 -16.5 -17 -27.5 -12 -34.5C-2 -35 12 -32.5 29 -26.5C30 -18.5 26 -9.5 18 -3C22 -2 25 -1.5 28 -1.5C33 -5.5 38 -10.5 44 -12.5C52 -4.5 52 21.5 44 29.5C38 27.5 33 22.5 28 18.5C22 19 16 19.5 11 20.5C11 24.5 12 29.5 14 34.5C5 33.5 -2 28.5 -6 23.5C-20 25.5 -38 20.5 -49 11.5Z", "M-7 -9.5L-4.5 -27.5M3 -9.5L8.5 -26M12 -9L20 -22.5", beat(14), { eyes: [[-34, 7, 4.4]], mouth: [-49, 11.5], wide: [-49, 50], tall: 69.1, scale: 0.9 }),
  // slim, with a chin that juts out and a deep fork
  bleak: fish("M-50 -3.5C-38 -9.5 -20 -12 2 -11L14 -23.5C14 -16.5 16 -11.5 20 -8.5C25 -7 30 -5.5 35 -4C41 -7.5 47 -14.5 54 -19.5C49 -10.5 46 -3.5 44 0.5C46 4.5 49 11.5 54 20.5C47 15.5 41 8.5 35 5C32 5.5 29 6 27 7C20 9 14 14.5 11 23.5L3 12C-12 15.5 -30 13.5 -42 6.5C-46 4 -49 0.5 -50 -3.5Z", "M-25 -6.5C-22 -2.5 -22 3.5 -25 8.5M-14 1.5C-2 5.5 14 4.5 30 0.5", beat(8), { eyes: [[-37, -2.5, 4]], mouth: [-50, -3.5], wide: [-50, 54], tall: 47, scale: 0.92 }),
  // half of it is tail
  guppy: fish("M-50 1C-43 -6 -32 -9.5 -21 -9.5C-16 -18 -6 -25 8 -27C6 -19 2 -12 -3 -7.5C2 -6.5 6 -5.5 10 -5C20 -17 35 -28 50 -31C48 -24 50 -17 55 -11C51 -4 51 4 55 11C50 17 48 24 50 31C35 28 20 17 10 5C2 6.5 -6 8 -12 10C-11 14 -8 18 -4 21C-12 21 -20 17 -24 11C-34 10 -44 7 -50 1Z", "M23 -9L40 -19M26 0L42 0M23 9L40 19", beat(0), { eyes: [[-35, -1.5, 4.8]], mouth: [-50, 1], wide: [-50, 55], tall: 62, scale: 0.98 }),
  puffer: fish(ball, "M-15 -9C-11 -3 -11 5 -15 11", beat(26), { eyes: [[-29, -8, 5]], mouth: [-49, 0], wide: [-51.1, 52.9], tall: 80.6, scale: 1.05 }),
  // a ribbon with one fin that runs round its tail
  eel: fish(`${line([...edge(-1, 0.24), ...edge(1, 0.5).reverse()])}Z`, `${line(edge(-1, 1, 0.26, 0.9))}${line(edge(1, 1, 0.54, 0.9))}M-46 -1C-43 -3.5 -39 -3 -38 0.5`, ripple, { eyes: [[-55, 0, 2.4]], mouth: [-62, 1], wide: [-62, 62], tall: 44, scale: 1.65 }),
  // taller than it is long
  angelfish: fish("M-46 2C-38 -8 -28 -17 -16 -24C-6 -38 10 -54 34 -63C26 -50 19 -34 20 -20C20 -14 19 -11 19 -8C27 -11 35 -16 44 -20C41 -8 41 8 44 20C35 16 27 11 19 8C19 11 20 14 20 20C19 34 26 50 34 63C10 54 -6 38 -16 24C-28 18 -38 11 -46 2Z", "M-18 -12C-15.5 -5 -15.5 5 -18 13M4 -26C7.5 -12 7.5 12 4 26", beat(14), { eyes: [[-30, -2, 4.4]], mouth: [-46, 2], wide: [-46, 44], tall: 126, scale: 0.86 }),
  // a manta from above, horns first
  ray: fish("M-42 -6C-47 -7 -53 -8 -59 -5C-58 -11 -50 -15 -40 -14C-30 -17 -18 -30 16 -48C12 -33 17 -18 30 -8C33 -5 36 -3 40 -2.5C58 -2.5 78 -4 97 -10C78 -1 58 2 40 2.5C36 3 33 5 30 8C17 18 12 33 16 48C-18 30 -30 17 -40 14C-50 15 -58 11 -59 5C-53 8 -47 7 -42 6C-40 3 -40 -3 -42 -6Z", "M-24 -9C-14 -8 -6 -12 1 -21M-24 9C-14 8 -6 12 1 21", wings, { eyes: [[-36, -9.5, 2.8], [-36, 9.5, 2.8]], mouth: [-42, 0], wide: [-59, 97], tall: 96, scale: 1.5, grip: [1, 29, 16] }),
  // a third of it is sword
  swordfish: fish("M-94 0.5L-45 -5.5C-38 -8.5 -32 -10.5 -25 -11C-22 -22.5 -13 -32.5 2 -37.5C-4 -26.5 -4 -17.5 1 -10C16 -7 30 -3 42 1C49 -4.5 57 -15.5 66 -28.5C60 -14.5 57 -4.5 57 4.5C57 13.5 60 23.5 66 37.5C57 24.5 49 13.5 42 8C36 10.5 30 13 24 14.5C22 19.5 23 25.5 27 32.5C17 28.5 10 22.5 7 17.5C-4 19.5 -14 19.5 -22 18C-19 23.5 -14 29.5 -6 35.5C-20 33.5 -29 25.5 -33 15C-39 12.5 -45 8.5 -50 3.5L-94 0.5Z", "M-24 -4.5C-19.5 1.5 -19.5 8.5 -23 13.5", beat(12), { eyes: [[-37, 0.5, 3.6]], mouth: [-93, 0.5], wide: [-94, 66], tall: 75, scale: 1.6, grip: [-2, 19, 28] }),
  // a humpback: a grooved throat, a long flipper and flukes in the air
  whale: fish("M-67 0.2C-64 -5.8 -50 -12.3 -35 -14.3C-17 -20.8 5 -22.8 24 -17.8C28 -19.3 33 -21.8 39 -22.3C38 -19.3 39 -16.3 42 -14.3C53 -9.8 64 -8.8 73 -15.8C67 -22.8 63 -30.8 64 -40.8C72 -38.8 80 -34.8 84 -27.8C90 -31.8 98 -33.8 106 -31.8C102 -22.8 93 -15.8 82 -12.8C77 2.2 60 16.2 38 22.2C28 24.7 18 26.2 9 26.7C14 32.2 23 36.2 34 38.2C14 44.2 -7 39.2 -18 29.2C-37 31.2 -58 25.2 -67 13.2C-71 8.2 -72 3.2 -70 1.2C-69 0.2 -68 0.2 -67 0.2Z", "M-67 0.2C-57 7.7 -46 9.7 -35 7.2M-60 14.2C-49 18.2 -37 19.7 -25 18.7M-51 21.2C-42 23.7 -33 24.7 -24 24.2M-3 -9.8Q-3 -3.8 3 -3.8Q-3 -3.8 -3 2.2Q-3 -3.8 -9 -3.8Q-3 -3.8 -3 -9.8ZM15 -1.3Q15 2.2 18.5 2.2Q15 2.2 15 5.7Q15 2.2 11.5 2.2Q15 2.2 15 -1.3ZM17 -11.3Q17 -8.8 19.5 -8.8Q17 -8.8 17 -6.3Q17 -8.8 14.5 -8.8Q17 -8.8 17 -11.3Z", fluke, { eyes: [[-28, 1.2, 3]], mouth: [-70, 4.2], wide: [-71, 106], tall: 81.6, scale: 1.85, grip: [-4, 30, 25] }),
};

/** The angler: a square with a face it hopes nobody looks at too closely. One wide, feet at 0, 0. */
export const ANGLER = {
  body: "M-46 0H46Q50 0 50 -4V-96Q50 -100 46 -100H-46Q-50 -100 -50 -96V-4Q-50 0 -46 0Z",
  /** From where it joins him, straight out behind. */
  tail: "M6 -13C-10 -12 -20 -6 -28 -4C-38 -9 -47 -18 -57 -25C-52 -14 -50 -7 -49 0C-50 7 -52 14 -57 25C-47 18 -38 9 -28 4C-20 6 -10 12 6 13Z",
  /** Its sole on the deck, its ankle over 0. */
  boot: "M-11 0V-17H9V-12C18 -12 22 -7 22 0Z",
  brim: "M-56 -100H56V-109H-56Z",
  hat: "M-34 -109V-126A34 26 0 0 1 34 -126V-109Z",
  /** Under the eyes, curling up at both ends. */
  moustache: "M20 -46C10 -56 -2 -48 -8 -40C-4 -30 12 -30 20 -38C28 -30 44 -30 48 -40C42 -48 30 -56 20 -46Z",
};
