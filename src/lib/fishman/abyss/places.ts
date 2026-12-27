// Copied from FISH MAN ABYSS by scripts/scaling-a-game/build.ts. Change it there, not here.
import type { Place } from "../draw/scene.ts";
import { mix } from "../draw/theme.ts";
import { down } from "./pool.ts";
import { WATERS, type Water } from "./waters.ts";

/** Where one water is on the screen, and how wide the angler is, which every other size follows. */
export interface Band { x: number; y: number; w: number; h: number; u: number }

// ── the scenery, one outline each: 100 to the angler's width, standing on 0, 0 ──

const SPONGE = "M-9 0C-9 -22 -19 -44 -17 -70C-10 -76 10 -76 17 -70C19 -44 9 -22 9 0Z", RIBS = "M-6 -60C-6 -40 -4 -20 -3 -6M6 -60C6 -40 4 -20 3 -6M-17 -70C-8 -66 8 -66 17 -70";
const FAN = "M0 0V-22M0 -22C-4 -34 -20 -38 -26 -58M0 -22C2 -38 0 -52 -4 -74M0 -22C6 -32 22 -38 26 -62M-13 -40C-14 -52 -10 -58 -14 -72M14 -36C12 -48 14 -58 12 -74M-20 -48L-34 -50M20 -46L36 -46";
/** Shackleton's Endurance went down in the ice of the Weddell Sea and stands upright on the bed, her masts broken. */
const SHIP = "M-150 -52L-196 -72L-192 -78L-138 -58C-134 -34 -124 -12 -108 0H112C122 -14 128 -38 130 -60L108 -58V-48H66V-58H60V-48H-104V-58H-112V-48Z", PLANKS = "M-134 -40C-60 -28 50 -28 126 -44M-120 -20C-60 -12 50 -12 120 -24";
const MASTS = ["M-72 -48L-77 -176L-70 -176L-62 -48ZM-104 -142L-40 -147L-40 -141L-104 -136Z", "M4 -48L1 -136L8 -140L14 -48ZM-26 -112L38 -108L38 -102L-26 -106Z", "M82 -58L92 -118L98 -116L91 -58Z"], ROPES = "M-74 -174L-150 -54M-72 -174L-6 -48M4 -134L-44 -48M7 -136L60 -56M94 -116L64 -56M94 -116L124 -60";
const SMOKER = "M-34 0C-30 -18 -36 -30 -24 -46C-30 -62 -18 -78 -22 -98C-22 -116 -16 -134 -14 -150L4 -152C4 -136 10 -122 8 -104C14 -98 14 -90 18 -86L20 -104L32 -104C32 -88 34 -74 28 -58C38 -44 32 -20 38 0Z", CRUST = "M-20 -20C-14 -36 -12 -60 -14 -84M6 -14C8 -40 2 -60 2 -90M22 -30C20 -44 24 -56 24 -76";

/** Icicles along the foot of some ice, from one side to the other. Each hangs in a curve to a point. */
function drips(c: CanvasRenderingContext2D, from: number, to: number, y: number, long: number, wide: number, seed: number): void {
  const n = Math.max(2, Math.round(Math.abs(to - from) / wide)), step = (to - from) / n;
  for (let i = 0; i < n; i++) {
    const a = from + step * i, tip = a + step * (0.5 + 0.12 * Math.sin(i * 5 + seed)), l = long * (0.3 + 0.7 * Math.abs(Math.sin(i * 2.4 + seed)));
    c.quadraticCurveTo(a + step * 0.3, y + l * 0.28, tip, y + l);
    c.quadraticCurveTo(a + step * 0.7, y + l * 0.28, a + step, y + (i < n - 1 ? long * 0.05 * Math.sin(i * 1.7 + seed) : 0));
  }
}


/** Draw what stands in one of the waters. The middle stays open for the hook, and only smoke moves. */
export function scenery(c: CanvasRenderingContext2D, i: number, t: Water, b: Band, lw: number, time: number): void {
  const { x, y, w, h, u } = b, end = y + h, right = x + w, wide = Math.min(1.5, Math.max(1, w / (u * 9)));
  /** How far down the screen a depth in metres is. */
  const at = (metres: number) => y + (down(metres) - i) * h;
  const paint = (d: string, px: number, py: number, k: number, fill: string | CanvasGradient, line = lw, turn = 0, flip = 1) => {
    const p = new Path2D(), m = new DOMMatrix().translate(px, py).rotate(turn).scale(k * flip, k);
    p.addPath(new Path2D(d), m);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line) { c.strokeStyle = t.line; c.lineWidth = line; c.stroke(p); }
  };
  const slab = (points: [number, number][], fill: string | CanvasGradient = t.land, line = lw) => paint(`M${points.map((p) => p.join(" ")).join("L")}Z`, 0, 0, 1, fill, line);
  /** The rock further off, which the dark takes before the next water starts. */
  const haze = (from: number, to: number) => { const g = c.createLinearGradient(0, from, 0, to); g.addColorStop(0, t.far); g.addColorStop(1, `${t.far}00`); return g; };
  /** How far the hole in a floor goes to each side of its middle, and how thick a floor is. */
  const gap = Math.max(u * 1.5, w * 0.17), mid = x + w * 0.52, thick = Math.min(u * 1.5, h * 0.2);
  /** A bed of rock with a hole broken through it. */
  const broken = (floor: number) => {
    slab([[x - 9, floor + thick], [x - 9, floor - u * 0.22], [x + w * 0.14, floor - u * 0.05], [mid - gap - u * 0.36, floor + u * 0.03], [mid - gap, floor + u * 0.22], [mid - gap - u * 0.24, floor + thick * 0.42], [x + w * 0.24, floor + thick * 0.5], [x + w * 0.18, floor + thick * 0.86], [x + w * 0.09, floor + thick * 0.78]]);
    slab([[right + 9, floor + thick], [right + 9, floor - u * 0.2], [right - w * 0.11, floor], [mid + gap + u * 0.4, floor - u * 0.03], [mid + gap, floor + u * 0.2], [mid + gap + u * 0.2, floor + thick * 0.46], [right - w * 0.2, floor + thick * 0.44], [right - w * 0.15, floor + thick * 0.82], [right - w * 0.07, floor + thick * 0.74]]);
  };
  c.lineJoin = c.lineCap = "round";

  if (i === 0) {
    // light comes down through the open water
    const shine = c.createLinearGradient(0, y, 0, y + h * 0.85);
    shine.addColorStop(0, mix(t.water, t.light, 0.34));
    shine.addColorStop(1, `${t.water}00`);
    c.fillStyle = shine;
    for (const [a, z] of [[0.38, 0.12], [0.56, 0.2], [0.82, 0.06]]) { c.beginPath(); c.moveTo(x + w * a, y); c.lineTo(x + w * (a + z), y); c.lineTo(x + w * (a + z * 0.8 - 0.2), y + h * 0.85); c.lineTo(x + w * (a - 0.24), y + h * 0.85); c.fill(); }
    return;
  }
  if (i === 1) {
    // the ice stops, and more of it hangs in the dark behind
    const base = y + h * 0.26;
    c.fillStyle = haze(y + h * 0.3, y - h * 0.12);
    c.beginPath();
    c.moveTo(right + 9, y - h * 0.12);
    c.lineTo(x - 9, y - h * 0.12);
    c.lineTo(x - 9, base);
    drips(c, x - 9, right + 9, base, u * 2.3, u * 0.86, 2);
    c.fill();
    return;
  }
  if (i === 2) {
    // the side of the continent, in steps, and what grows there
    const out = Math.min(w * 0.2, u * 2.1), a = y + h * 0.4, z = y + h * 0.54, k = (u / 100) * 0.82, dark = haze(y + h * 0.6, y + h);
    slab([[x - 9, end], [x - 9, y + h * 0.14], [x + out * 1.45, y + h * 0.54], [x + out * 1.7, end]], dark, 0);
    slab([[right + 9, end], [right + 9, y + h * 0.3], [right - out * 1.3, y + h * 0.66], [right - out * 1.55, end]], dark, 0);
    slab([[x - 9, a + h * 0.52], [x - 9, a], [x + out * 0.62, a], [x + out * 0.62, a + h * 0.15], [x + out, a + h * 0.15], [x + out, a + h * 0.34], [x + out * 0.66, a + h * 0.34], [x + out * 0.66, a + h * 0.44], [x + out * 0.3, a + h * 0.44], [x + out * 0.3, a + h * 0.52]]);
    slab([[right + 9, z + h * 0.32], [right + 9, z], [right - out * 0.7, z], [right - out * 0.7, z + h * 0.1], [right - out, z + h * 0.1], [right - out, z + h * 0.24], [right - out * 0.44, z + h * 0.24], [right - out * 0.44, z + h * 0.32]]);
    for (const [px, py, s] of [[x + out * 0.2, a, 1.15], [x + out * 0.47, a, 0.78], [right - out * 0.24, z, 1]]) { paint(SPONGE, px, py, k * s, t.land); paint(RIBS, px, py, k * s, ""); }
    paint(FAN, x + out * 0.84, a + h * 0.15, k * 1.1, "", lw * 1.4);
    paint(FAN, right - out * 0.54, z, k * 0.9, "", lw * 1.4);
    return;
  }
  if (i === 3) {
    // the ship and the hot vents are as deep as the real ones
    const k = (u / 100) * 0.9 * wide, bed = at(3008), vent = at(2500), floor = at(7432);
    const dark = haze(bed + u, floor);
    slab([[x - 9, floor], [x - 9, bed - u * 0.3], [x + u * 0.8, bed - u * 0.06], [x + u * 2.2 * wide, bed + u * 0.12], [x + u * 2.9 * wide, bed + u * 0.42], [x + u * 2 * wide, bed + u * 1.3], [x + u * 1.3, bed + u * 3], [x + u * 0.7, floor]], dark, 0);
    slab([[right + 9, floor], [right + 9, vent], [right - u * 1.5 * wide, vent + u * 0.1], [right - u * 2.2 * wide, vent + u * 0.6], [right - u * 1.5, vent + u * 2.2], [right - u * 0.9, floor]], dark, 0);
    const [sx, sy] = [x + u * 1.6 * wide, bed + u * 0.08];
    paint(ROPES, sx, sy, k * 0.88, "", 1, 5);
    for (const m of MASTS) paint(m, sx, sy, k * 0.88, t.land, lw, 5);
    paint(SHIP, sx, sy, k * 0.88, t.land, lw, 5);
    paint(PLANKS, sx, sy, k * 0.88, "", 1.4, 5);
    // hot water comes out of the rock and turns to smoke
    for (const [px, s, o] of [[right - u * 0.5 * wide, 1, 0], [right - u * 1.24 * wide, 0.66, 3]]) {
      const top = vent + u * (0.12 - 1.42 * 0.9 * wide * s), smoke = c.createLinearGradient(0, top, 0, top - u * 2.5 * s);
      smoke.addColorStop(0, mix(t.water, t.land, 0.62));
      smoke.addColorStop(1, `${mix(t.water, t.land, 0.3)}00`);
      c.beginPath();
      for (let n = 0; n < 22; n++) { const a = (n + ((time * 0.86 + o) % 1)) / 22, r = u * (0.08 + a * 0.46) * s, cx = px + Math.sin(a * 6 + time * 0.4 + o) * u * 0.3 * a - u * 0.05 * s, cy = top - a * 2.4 * u * s; c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, 7); }
      c.fillStyle = smoke;
      c.fill();
      paint(SMOKER, px, vent + u * 0.12, (u / 100) * 0.9 * wide * s, t.land);
      paint(CRUST, px, vent + u * 0.12, (u / 100) * 0.9 * wide * s, "", 1.4);
    }
    // the bed of the real ocean, and the hole in it
    broken(floor);
    return;
  }
}

/** The pool can have its glacier further off than usual, to leave room for something big. */
export interface Pool extends Place { cliff?: number }
/** How far down the ice goes: 250 m, which is an ordinary thickness for an ice shelf. */
const FOOT = down(250);
/** The top of the glacier from its edge inland, in angler widths over the water, with a crack wherever it drops. */
const TOPS: [number, number][] = [[0.02, 2.5], [0.12, 2.86], [0.5, 2.98], [0.6, 2.9], [0.66, 2.44], [0.76, 2.96], [0.86, 3.3], [1.3, 3.44], [1.42, 3.34], [1.48, 2.8], [1.6, 3.2], [2.1, 3.36], [2.18, 2.94], [2.3, 3.5], [3, 3.74], [3.08, 3.3], [3.22, 3.66], [4.2, 3.9], [4.3, 3.5], [4.44, 3.96], [5.4, 4.05], [5.5, 3.7], [5.66, 4.1], [7.6, 4.3], [99, 5]];
/** The face of the ledge and the face of the glacier, each from the top down to where the ice stops. `deep` is how tall one water is on the screen. */
function faces(P: Pool, deep: number): [number, number][][] {
  const { w, u, deck, level, jetty } = P, foot = level + deep * FOOT, cliff = glacier(P), out = Math.min(jetty * 0.62, u * 1.9), under = Math.max(cliff, w - out);
  return [
    [...[[-0.05, 0.36], [0.03, 0.64], [-0.14, 1.5], [-0.05, 2.3], [-0.3, 3.4]].map(([x, y]) => [jetty + u * x, deck + u * y]), [out, level + deep * 0.62], [out * 1.08, level + deep * 0.9], [out * 0.8, foot]] as [number, number][],
    [...[[-0.1, -1.9], [0.04, -1.2], [-0.05, -0.4], [0.05, 0.5], [-0.12, 1.4], [0.06, 2.6]].map(([x, y]) => [cliff + u * x, level + u * y]), [under, level + deep * 0.52], [under - u * 0.16, level + deep * 0.86], [w - out * 0.66, foot]] as [number, number][],
  ];
}
/** Where the open water starts and ends between the two, at a height in the picture. */
export const between = (P: Pool, deep: number, y: number): [number, number] => faces(P, deep).map((side, n) => {
  const i = side.findIndex(([, at]) => at > y), [a, b] = [side[Math.max(0, i - 1)], side[i]];
  return i < 0 ? n * P.w : a[0] + (b[0] - a[0]) * (a === b ? 0 : (y - a[1]) / (b[1] - a[1]));
}) as [number, number];
/** The ledge he stands on and the glacier across the pool: two walls of ice that go down past the first water and stop in the second. */
export function ice(c: CanvasRenderingContext2D, P: Pool, deep: number, lw: number): void {
  const { w, u, deck, level, jetty } = P, foot = level + deep * FOOT, cliff = glacier(P), [ledge, wall] = faces(P, deep);
  const fill = c.createLinearGradient(0, level, 0, level + deep * 1.4);
  WATERS.slice(0, 2).forEach((t, i) => fill.addColorStop(i * 0.9, t.land));
  c.lineJoin = c.lineCap = "round";
  c.fillStyle = fill;
  c.strokeStyle = WATERS[0].line;
  const close = () => { c.closePath(); c.fill(); c.lineWidth = lw; c.stroke(); };
  // the ledge: flat on top, then a face that leans in as it goes down
  c.beginPath();
  c.moveTo(-9, deck);
  c.lineTo(jetty - u * 0.1, deck);
  c.quadraticCurveTo(jetty, deck, jetty, deck + u * 0.14);
  for (const at of ledge) c.lineTo(...at);
  drips(c, ledge.slice(-1)[0][0], -9, foot, u * 2, u * 0.5, 1);
  close();
  // the glacier: a broken cliff over the pool, and far more of it under the water
  const last = TOPS.findIndex(([x]) => cliff + u * x > w), [p, q] = [TOPS[last - 1], TOPS[last]];
  if (p) {
    c.beginPath();
    c.moveTo(w + 9, foot);
    c.lineTo(w + 9, level - u * (p[1] + ((q[1] - p[1]) * ((w - cliff) / u - p[0])) / (q[0] - p[0])));
    for (const [x, y] of TOPS.slice(0, last).reverse()) c.lineTo(cliff + u * x, level - u * y);
    for (const at of wall) c.lineTo(...at);
    drips(c, wall.slice(-1)[0][0], w + 9, foot, u * 2, u * 0.5, 4);
    close();
  }
  // the cracks run on down its face, and the snow of each year lies in it as a line
  c.beginPath();
  for (const [x, ...ys] of [[0.66, 2.44, 1.9, 1.35], [1.48, 2.8, 2.1, 1.6], [2.18, 2.94, 2.4, 1.7], [3.08, 3.3, 2.5, 1.9]]) ys.forEach((y, i) => (i ? c.lineTo(cliff + u * (x + 0.07 * (i % 2 ? -1 : 1)), level - u * y) : c.moveTo(cliff + u * x, level - u * y)));
  for (const [x, y, by] of [[0.14, -1.0, 0.5], [0.95, -0.7, 0.6], [0.2, 0.9, 0.7], [1.1, 1.6, 0.8], [0.1, 2.4, 0.5]]) { c.moveTo(cliff + u * x, level + u * y); c.lineTo(cliff + u * (x + by), level + u * (y + 0.05)); }
  for (const [x, y, by] of [[1.1, 0.5, 0.6], [0.5, 1.2, 0.34], [1.5, 1.9, 0.8], [0.7, 2.7, 0.5]]) { c.moveTo(jetty - u * x, deck + u * y); c.lineTo(jetty - u * (x - by), deck + u * (y - 0.05)); }
  c.lineWidth = 1.4;
  c.stroke();
}
/** Where the glacier meets the water. */
export const glacier = ({ w, u, jetty, cliff }: Pool): number => cliff ?? Math.max(w - Math.max(w * 0.15, u * 0.9), jetty + u * 3.1);
