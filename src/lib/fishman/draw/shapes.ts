// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
/** A box of a fish: where it starts, how far down its middle is, then how long, how high and how deep it is. */
export type Box = [at: number, down: number, long: number, high: number, deep: number];
/** How a piece of a fish is turned: round its upright axis, from 0 facing left through a quarter turn facing you to a half turn facing right, and up at the front. Both in radians. */
export interface Turn { round: number; up: number }
/** A box as the picture shows it: where it is hinged, how far it leans, its left and right edges, the line between its side and its end, and which of the two is on the left. */
export interface Flat { x: number; y: number; lean: number; left: number; split: number; right: number; top: number; high: number; first: "side" | "end" }

export interface Shape {
  /** Its boxes from front to back. Those in one list move as one piece, and each piece is hinged on the one in front of it. */
  parts: Box[][];
  /** How far the pieces behind the first swing as it swims, in radians, and whether that is up and down. */
  swing: number;
  flaps?: boolean;
  /** All of it from the side, for a still picture. */
  body: string;
  /** The middle of its eye, and half as wide as that is. A small eye makes a big fish look bigger. */
  eyes: [number, number, number][];
  /** Where the hook sits. */
  mouth: [number, number];
  /** Its left and right edges, and its full height, for keeping it inside the zone. */
  wide: [number, number];
  tall: number;
  /** Width in angler widths. */
  scale: number;
  /** Where he holds it: how far along, how far down, and how far each hand is to the side of that. */
  grip?: [number, number, number];
}

const pair = ([x, y]: number[]) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;
/** Move every point of an outline. */
export const bend = (d: string, to: (x: number, y: number) => [number, number]) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => pair(to(+x, +y)));

const spin = (x: number, y: number, lean: number) => ({ x: x * Math.cos(lean) - y * Math.sin(lean), y: x * Math.sin(lean) + y * Math.cos(lean) });

/**
 * A fish with its pieces turned, the furthest box first. A box that turns round its upright axis is only ever two rectangles side by side: its side,
 * which gets narrower, and its end, which gets wider. `tall` above 1 stretches it upwards.
 */
export function view({ parts, eyes: [[ex, ey]], mouth }: Shape, turns: Turn[], tall = 1) {
  const boxes: Flat[] = [], wide = 1 / tall, face = Math.cos(turns[0].round), nose = turns[0].up * face;
  let from = { x: 0, y: 0 }, hinge = 0, lean = nose, back = [0, 0], near = 0, weight = 0, dx = 0, dy = 0;
  parts.forEach((part, i) => {
    const { round, up } = turns[i], cos = Math.cos(round), sin = Math.sin(round), tip = up * cos - lean;
    lean += tip;
    if (!i) near = (Math.sign(cos) * sin * wide * Math.max(...part.map((b) => b[4]))) / 2;
    for (const [at, down, long, high, deep] of part) {
      // one that tips away from the piece in front of it reaches into that, so no gap opens where they touch
      const touch = Math.max(Math.abs(Math.max(down - high / 2, back[0])), Math.abs(Math.min(down + high / 2, back[1])));
      const reach = i ? Math.abs(Math.tan(tip)) * touch * tall * Math.sign(cos) : 0;
      const a = (at - hinge) * wide * cos - reach, b = (at + long - hinge) * wide * cos, half = (deep / 2) * wide * Math.abs(sin), left = Math.min(a, b) - half, right = Math.max(a, b) + half, first = cos > 0 === sin > 0 ? "end" : "side";
      boxes.push({ ...from, lean, left, split: first === "end" ? left + 2 * half : right - 2 * half, right, top: (down - high / 2) * tall, high: high * tall, first });
      const mass = long * high * deep, stiff = spin((at + long / 2) * wide * face, down * tall, nose), here = spin((a + b) / 2, down * tall, lean);
      weight += mass; dx += mass * (stiff.x - from.x - here.x); dy += mass * (stiff.y - from.y - here.y);
    }
    // the next piece is hinged on the end of this one
    const next = parts[i + 1]?.[0][0] ?? 0, step = spin((next - hinge) * wide * cos, 0, lean);
    from = { x: from.x + step.x, y: from.y + step.y };
    hinge = next;
    const [, down, , high] = part[part.length - 1];
    back = [down - high / 2, down + high / 2];
  });
  // the middle of its weight stays where it was, and the rest swings round that
  dx /= weight; dy /= weight;
  for (const b of boxes) { b.x += dx; b.y += dy; }
  const put = (x: number, y: number) => { const p = spin(x, y * tall, nose); return { x: p.x + dx, y: p.y + dy }; };
  return { boxes: boxes.reverse(), mouth: put(mouth[0] * wide * face, mouth[1]), eye: { ...put(ex * wide * face + near, ey), lean: nose, thin: Math.abs(face) } };
}

/** How round the corners of a box are. */
export const corner = (wide: number, high: number) => Math.min(3, Math.min(wide, high) * 0.18);
/** A box as an outline. */
const outline = ([x, y, w, h]: Box) => {
  const r = corner(w, h), round = (across: number, down: number) => `a${r} ${r} 0 0 1 ${across} ${down}`;
  return `M${x + r} ${y - h / 2}h${w - 2 * r}${round(r, r)}v${h - 2 * r}${round(-r, r)}h${2 * r - w}${round(-r, -r)}v${2 * r - h}${round(r, -r)}Z`;
};

/** Put a fish together from its scale, its eye and its boxes. The hook sits at the front of it, and he holds it under its biggest box. */
const fish = (scale: number, eye: [number, number, number], parts: Box[][], more: Partial<Shape> = {}): Shape => {
  const all = parts.flat(), [at, down, long, high] = all.reduce((a, b) => (b[2] * b[3] > a[2] * a[3] ? b : a));
  return {
    parts, scale, eyes: [eye], swing: 0.55, mouth: [all[0][0], all[0][1]], grip: [at + long / 2, down + high / 2, Math.max(17, long * 0.3)],
    wide: [all[0][0], Math.max(...all.map((b) => b[0] + b[2]))], tall: 2 * Math.max(...all.map((b) => Math.abs(b[1]) + b[3] / 2)),
    body: all.map(outline).join(""), ...more,
  };
};

/**
 * The ten fish, and all of them are boxes. The lake, the line and the bite already say "fish", so the shapes don't have to. They face left, so the
 * front points at the rod, with their middle at 0, 0. Each has a body and a tail, and more only where that is what tells it apart. The website draws the same ones.
 */
export const SHAPES: Record<string, Shape> = {
  perch: fish(0.92, [-32, -10, 4.4], [[[-46, 0, 62, 62, 40]], [[16, 0, 30, 26, 18]]]),
  molly: fish(0.9, [-35, -6, 4.4], [[[-50, 0, 68, 42, 30]], [[18, 0, 32, 42, 16]]]),
  bleak: fish(0.92, [-40, -2, 4], [[[-52, 0, 80, 22, 18]], [[28, 0, 24, 42, 14]]], { grip: [-5, 11, 21] }),
  // more tail than fish
  guppy: fish(0.98, [-37, 8, 4.8], [[[-52, 14, 38, 38, 34]], [[-14, 0, 66, 66, 16]]]),
  puffer: fish(1.05, [-37, -12, 5], [[[-54, 0, 90, 64, 62]], [[36, -21, 18, 22, 16]]]),
  // it drags the rest of itself along the bottom
  eel: fish(1.65, [-35, -7, 3.6], [[[-49, 0, 48, 48, 36]], [[-1, 8, 32, 32, 24]], [[31, 15, 18, 18, 14]]], { swing: 0.45, grip: [8, 24, 14] }),
  // taller than it is long
  angelfish: fish(0.86, [-32, -40, 4.6], [[[-44, 0, 50, 126, 26]], [[6, 0, 38, 38, 14]]], { mouth: [-44, -28] }),
  // next to nothing from the front
  ray: fish(1.5, [-58, -10, 3.4], [[[-72, 0, 84, 84, 9]], [[12, 0, 60, 8, 8]]], { flaps: true, swing: 0.4 }),
  swordfish: fish(1.6, [-34, -4, 3.6], [[[-80, 2, 34, 7, 6], [-46, 0, 98, 34, 30]], [[52, 0, 22, 74, 14]]]),
  // its tail lies flat and beats up and down
  whale: fish(1.85, [-62, -8, 3.4], [[[-86, 0, 136, 78, 78]], [[50, -10, 42, 14, 118]]], { flaps: true, swing: 0.3 }),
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
