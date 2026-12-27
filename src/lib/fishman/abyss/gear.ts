// Copied from FISH MAN ABYSS by scripts/scaling-a-game/build.ts. Change it there, not here.
import { mix, theme } from "../draw/theme.ts";
import type { Bait } from "./kit.ts";

type At = { x: number; y: number };
type Pen = CanvasRenderingContext2D;
/** A rod from its butt to its tip. `mid` pulls the curve between his hand and the tip. */
export interface Rod { butt: At; hand: At; mid: At; tip: At }

const CANE = "#E9E3B4", STEEL = "#C3D3DB", WOOD = "#B57F58", PAINT = "#F2C14E", BOLT = "#FFE873", BRASS = "#E3B34C", MOON = "#F1F1EC", CRATER = "#CDD3D6";

const ink = (c: Pen, fill: string, lw: number, line: string | CanvasGradient = theme.line): void => {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); }
};
const shape = (c: Pen, d: string, x: number, y: number, k: number, turn: number, fill: string, lw: number, line = theme.line): void => {
  const p = new Path2D(), m = new DOMMatrix().translate(x, y).rotate((turn * 180) / Math.PI).scale(k);
  p.addPath(new Path2D(d), m);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (lw) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(p); }
};
const disc = (c: Pen, x: number, y: number, r: number, fill: string, lw: number): void => { c.beginPath(); c.arc(x, y, r, 0, 7); ink(c, fill, lw); };

/** A point some way along a line, and the direction it runs in there. `d` is in pixels from the start. */
function on(path: At[], d: number): At & { dx: number; dy: number } {
  for (let i = 1; ; i++) {
    const a = path[i - 1], b = path[i], l = Math.hypot(b.x - a.x, b.y - a.y) || 1e-6;
    if (d <= l || i === path.length - 1) return { x: a.x + ((b.x - a.x) * d) / l, y: a.y + ((b.y - a.y) * d) / l, dx: (b.x - a.x) / l, dy: (b.y - a.y) / l };
    d -= l;
  }
}
const length = (path: At[]): number => path.reduce((sum, p, i) => sum + (i ? Math.hypot(p.x - path[i - 1].x, p.y - path[i - 1].y) : 0), 0);
/** A pull from one point to another by way of a third, as a list of points. */
export const bow = (a: At, mid: At, b: At, n = 14): At[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = (1 - t) ** 2, q = 2 * t * (1 - t), r = t * t; return { x: p * a.x + q * mid.x + r * b.x, y: p * a.y + q * mid.y + r * b.y }; });
/** The line beside another. `off` says how far to its left it is, from its start, 0, to its end, 1. */
const beside = (path: At[], off: (t: number) => number): At[] => { const n = path.length - 1; return path.map((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = off(i / n); return { x: p.x - ((b.y - a.y) / l) * w, y: p.y + ((b.x - a.x) / l) * w }; }); };
/** Both sides of something long, as one outline. `wide` says how thick it is from its start to its end. */
function bar(c: Pen, path: At[], wide: (t: number) => number): void {
  c.beginPath();
  [...beside(path, (t) => wide(t) / 2), ...beside(path, (t) => -wide(t) / 2).reverse()].forEach(({ x, y }, i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
}
const trace = (c: Pen, path: At[]): void => { c.beginPath(); path.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); };

// ── the rods ──

const NEST = "M-13 -8L-10 9H10L13 -8Z", FLAG = "M0 0L30 7L0 15Z", SAIL = "M-34 -5C-30 -12 30 -12 34 -5C36 2 32 8 26 8C10 13 -10 13 -26 8C-32 8 -36 2 -34 -5Z";
export function rod(c: Pen, kind: number, r: Rod, u: number, lw: number, time: number, lit = true): void {
  const path = [r.butt, ...bow(r.hand, r.mid, r.tip)], long = length(path);
  c.lineJoin = c.lineCap = "round";
  if (kind === 0) {
    bar(c, path, (t) => u * (0.085 - t * 0.045));
    ink(c, CANE, lw);
    // the joints of the cane
    c.beginPath();
    for (let d = u * 0.62; d < long - u * 0.1; d += u * 0.27) { const p = on(path, d), w = u * (0.058 - (d / long) * 0.026); c.moveTo(p.x - p.dy * w, p.y + p.dx * w); c.lineTo(p.x + p.dy * w, p.y - p.dx * w); }
    ink(c, "", lw * 1.1);
    return;
  }
  if (kind === 1) {
    bar(c, path, (t) => u * (0.075 - t * 0.045));
    ink(c, STEEL, lw);
    for (const t of [0.5, 0.68, 0.84, 0.97]) { const p = on(path, long * t); c.beginPath(); c.arc(p.x - p.dy * u * 0.055, p.y + p.dx * u * 0.055, u * 0.034, 0, 7); ink(c, "", lw * 0.9); }
    bar(c, [r.butt, on(path, u * 0.6)], () => u * 0.115);
    ink(c, theme.hat, lw);
    return;
  }
  if (kind === 2) {
    bar(c, path, (t) => u * (0.17 - t * 0.09));
    ink(c, WOOD, lw);
    const nest = on(path, long * 0.6), yard = on(path, long * 0.82), top = on(path, long), k = u / 100, turn = (p: { dx: number; dy: number }) => Math.atan2(p.dy, p.dx) + Math.PI / 2;
    shape(c, FLAG, top.x, top.y - 13 * k, k, Math.sin(time * 3) * 0.08, theme.light, lw);
    shape(c, "M0 0V-15", top.x, top.y, k, 0, "", lw * 1.2);
    shape(c, SAIL, yard.x, yard.y, k * 0.92, turn(yard), theme.light, lw);
    shape(c, "M-17 -9V11M0 -10V12M17 -9V11", yard.x, yard.y, k * 0.92, turn(yard), "", lw * 0.8);
    shape(c, NEST, nest.x, nest.y, k * 1.15, turn(nest), WOOD, lw);
    shape(c, "M-11.6 0H11.6", nest.x, nest.y, k * 1.15, turn(nest), "", lw * 0.8);
    return;
  }
  if (kind === 3) {
    // two rails with a lattice between them, and a wheel at the end for the line to run over
    const n = 13, at = (i: number, side: number) => { const p = on(path, u * 0.3 + ((long - u * 0.3) * i) / n), w = u * (0.1 - (i / n) * 0.055) * side; return { x: p.x - p.dy * w, y: p.y + p.dx * w }; };
    const rails = [1, -1].map((s) => Array.from({ length: n + 1 }, (_, i) => at(i, s))), web = Array.from({ length: n + 1 }, (_, i) => at(i, i % 2 ? 1 : -1)), thick = Math.max(1.6, u * 0.036);
    for (const [colour, more] of [[theme.line, lw * 1.7], [PAINT, 0]] as const) for (const p of [web, ...rails]) { trace(c, p); ink(c, "", thick + more, colour); }
    bar(c, [r.butt, on(path, u * 0.56)], () => u * 0.15);
    ink(c, theme.hat, lw);
    const tip = on(path, long);
    disc(c, tip.x, tip.y, u * 0.085, PAINT, lw);
    disc(c, tip.x, tip.y, u * 0.022, theme.line, 0);
    return;
  }
  // it never keeps the same shape for long
  const n = 9, jag = Array.from({ length: n + 1 }, (_, i) => { const p = on(path, u * 0.42 + ((long - u * 0.42) * i) / n), w = i && i < n ? u * 0.095 * (i % 2 ? 1 : -1) * (0.85 + 0.25 * Math.sin(time * 5 + i * 2.1)) : 0; return { x: p.x - p.dy * w, y: p.y + p.dx * w }; });
  bar(c, jag, (t) => u * (0.15 - t * 0.12));
  ink(c, BOLT, lw);
  bar(c, [r.butt, on(path, u * 0.56)], () => u * 0.12);
  ink(c, theme.hat, lw);
}

// ── the reels ──

export function reel(c: Pen, kind: number, hub: At, knob: At, hand: At, u: number, lw: number, time: number, busy: boolean): void {
  const k = u / 100, turn = Math.atan2(knob.y - hub.y, knob.x - hub.x), foot = () => { c.beginPath(); c.moveTo(hub.x, hub.y); c.lineTo(hand.x, hand.y); c.strokeStyle = theme.text; c.lineWidth = Math.max(3.5, u * 0.05); c.stroke(); };
  const crank = () => { c.beginPath(); c.moveTo(hub.x, hub.y); c.lineTo(knob.x, knob.y); c.strokeStyle = theme.line; c.lineWidth = lw * 1.4; c.stroke(); };
  /** A wheel with spokes, so its turning shows. */
  const wheel = (r: number, fill: string, spokes: number) => { disc(c, hub.x, hub.y, r, fill, lw); c.beginPath(); for (let i = 0; i < spokes; i++) { const a = turn + (i * Math.PI * 2) / spokes; c.moveTo(hub.x, hub.y); c.lineTo(hub.x + Math.cos(a) * r, hub.y + Math.sin(a) * r); } ink(c, "", lw * 0.8); };
  foot();
  if (kind === 0) { crank(); disc(c, hub.x, hub.y, u * 0.095, theme.hat, lw); }
  else if (kind === 1) { wheel(u * 0.13, BRASS, 5); disc(c, hub.x, hub.y, u * 0.045, theme.light, lw); crank(); }
  else if (kind === 2) {
    // a motor on the back, with fins to keep it cool, and the drum in front
    shape(c, "M-36 -15H-8V15H-36Z", hub.x, hub.y, k, 0, STEEL, lw);
    shape(c, "M-30 -15V15M-24 -15V15M-18 -15V15", hub.x, hub.y, k, 0, "", lw * 0.8);
    shape(c, "M-40 -7H-36V7H-40Z", hub.x, hub.y, k, 0, theme.hat, lw);
    wheel(u * 0.145, STEEL, 3);
    crank();
  } else if (kind === 3) {
    // steam comes out while it works
    if (busy) for (let i = 0; i < 4; i++) { const a = (i + ((time * 1.6) % 1)) / 4; c.globalAlpha = 1 - a; disc(c, hub.x + k * (31 + a * 16), hub.y - k * (39 + a * 46), k * (4 + a * 11), theme.light, 0); c.globalAlpha = 1; }
    shape(c, "M36 -12V-36H39V-41H23V-36H26V-12Z", hub.x, hub.y, k, 0, theme.hat, lw);
    shape(c, "M46 -14H2V14H46C52 14 55 8 55 0C55 -8 52 -14 46 -14Z", hub.x, hub.y, k, 0, BRASS, lw);
    shape(c, "M40 -14V14M14 -14V14", hub.x, hub.y, k, 0, "", lw * 0.8);
    wheel(u * 0.17, theme.light, 6);
    disc(c, hub.x, hub.y, u * 0.05, theme.hat, lw);
    crank();
  } else {
    // the tide goes in and out for it
    c.globalAlpha = 0.3;
    disc(c, hub.x, hub.y, u * (0.255 + 0.012 * Math.sin(time * 2)), BOLT, 0);
    c.globalAlpha = 1;
    disc(c, hub.x, hub.y, u * 0.19, MOON, lw);
    for (const [a, d, r] of [[0.4, 0.09, 0.05], [2.4, 0.1, 0.036], [3.9, 0.075, 0.045], [5.4, 0.125, 0.026]]) disc(c, hub.x + Math.cos(turn + a) * u * d, hub.y + Math.sin(turn + a) * u * d, u * r, CRATER, 0);
    crank();
  }
  disc(c, knob.x, knob.y, u * 0.038, theme.fish, lw);
}

// ── the lines ──

/** Draw a line from the rod to the hook. The marks on it belong to it, so they go down with the hook. Nothing over `top` is drawn. */
export function line(c: Pen, kind: number, path: At[], level: number, u: number, top: number, time: number): void {
  // what is over the picture is cut off, or a chain would have ten thousand links
  let cut = path;
  const first = path.findIndex((p) => p.y > top);
  if (first > 0) { const a = path[first - 1], b = path[first], t = (top - a.y) / (b.y - a.y); cut = [{ x: a.x + (b.x - a.x) * t, y: top }, ...path.slice(first)]; }
  const back = [...cut].reverse(), long = length(back);
  c.lineJoin = c.lineCap = "round";
  if (kind === 0) {
    // pale against a dark sky, dark against pale water
    const string = c.createLinearGradient(0, level - 1, 0, level + 1);
    string.addColorStop(0, theme.text);
    string.addColorStop(1, theme.light);
    trace(c, cut);
    c.strokeStyle = string;
    c.lineWidth = 1.5;
    c.stroke();
    return;
  }
  if (kind === 1) {
    trace(c, cut);
    ink(c, "", 4.4);
    trace(c, cut);
    ink(c, "", 2, STEEL);
    return;
  }
  if (kind === 2) {
    // a link seen from the front, then one from the side
    const l = Math.max(9, u * 0.17), w = l * 0.36;
    for (const [colour, more] of [[theme.line, 2.6], [STEEL, 0]] as const) for (let d = l * 0.3, i = 0; d < long; d += l * 0.82, i++) {
      const p = on(back, d);
      c.beginPath();
      if (i % 2) c.ellipse(p.x, p.y, l * 0.62, w, Math.atan2(p.dy, p.dx), 0, 7);
      else { c.moveTo(p.x - p.dx * l * 0.45, p.y - p.dy * l * 0.45); c.lineTo(p.x + p.dx * l * 0.45, p.y + p.dy * l * 0.45); }
      ink(c, "", (i % 2 ? 1.8 : 3) + more, colour);
    }
    return;
  }
  if (kind === 3) {
    const w = Math.max(5.5, u * 0.115);
    trace(c, cut);
    ink(c, "", w + 3.6);
    trace(c, cut);
    ink(c, "", w, PAINT);
    // stripes, wound round it
    c.beginPath();
    for (let d = u * 0.1; d < long; d += u * 0.36) { const p = on(back, d), s = w * 0.5; c.moveTo(p.x - p.dy * s - p.dx * s * 0.6, p.y + p.dx * s - p.dy * s * 0.6); c.lineTo(p.x + p.dy * s + p.dx * s * 0.6, p.y - p.dx * s + p.dy * s * 0.6); }
    c.lineCap = "butt";
    ink(c, "", w * 0.62, theme.hat);
    c.lineCap = "round";
    return;
  }
  // it glows yellow in the air and pale in the water, where yellow would turn to mud
  const glow = c.createLinearGradient(0, level - 1, 0, level + 1);
  glow.addColorStop(0, BOLT);
  glow.addColorStop(1, theme.light);
  for (const [w, a, colour] of [[0.42, 0.16, glow], [0.22, 0.34, glow], [0.075, 1, "#FFFDF0"]] as const) {
    trace(c, cut);
    c.globalAlpha = a;
    ink(c, "", Math.max(a === 1 ? 3 : 8, u * w * (a === 1 ? 1 : 1 + 0.12 * Math.sin(time * 3))), colour);
    c.globalAlpha = 1;
  }
}

// ── the hook, and what is on it ──

/** A trapper's hat, simplified from a real sheepskin one: a soft crown, a fur band turned up at the front and two flaps for his ears. */
export const HAT = {
  crown: "M-47 -106C-52 -128 -36 -147 0 -148C36 -147 52 -128 47 -106Z",
  seam: "M0 -148C-3 -138 -3 -128 0 -120",
  band: "M-55 -92C-61 -94 -62 -102 -57 -106C-61 -112 -57 -120 -50 -120C-47 -126 -38 -127 -34 -122C-29 -128 -19 -128 -16 -123C-11 -129 -1 -129 3 -123C8 -129 18 -128 21 -122C26 -127 36 -126 38 -120C45 -124 54 -119 53 -112C60 -110 62 -101 56 -97C57 -91 50 -87 45 -90C40 -86 31 -86 28 -90C23 -86 13 -86 10 -90C5 -86 -5 -86 -8 -90C-13 -86 -22 -86 -25 -90C-30 -86 -39 -86 -42 -90C-46 -87 -53 -88 -55 -92Z",
  /** From where it joins the band, straight down. */
  flap: "M-15 -4C-20 2 -21 9 -17 13C-22 18 -21 26 -16 29C-19 36 -14 43 -8 43C-6 49 5 50 8 43C14 43 19 36 16 29C21 26 22 18 17 13C21 9 20 2 15 -4Z",
  far: "M-7 -4C-9 8 -9 24 -6 32C-2 37 6 34 7 28C11 24 11 17 8 13C11 9 10 2 6 -4Z",
  tie: "M0 45C-3 52 3 58 0 66",
};

const KRILL = "M-19 6C-20 -5 -11 -13 1 -13C13 -13 20 -5 19 5C18 12 12 17 5 16L-1 21L-2 14L-6 9C0 10 6 10 8 5C9 0 5 -3 0 -3C-6 -3 -9 1 -10 6C-12 10 -18 10 -19 6Z", KRILL_LINES = "M-19 3C-26 0 -30 1 -33 5M-18 0C-24 -6 -29 -7 -33 -5M-6 -11C-5 -8 -4 -6 -4 -4M3 -13C3 -9 3 -6 2 -3M11 -11C10 -7 8 -4 6 -1M17 -4C14 -2 11 1 8 3";
const STRIPS = "M-15 -5C-9 2 -21 9 -14 17C-8 24 -16 30 -12 37L-4 34C-6 27 0 22 -6 14C-11 7 -1 2 -6 -6ZM5 -6C11 2 1 8 8 15C14 22 6 27 11 33L18 29C14 23 21 18 15 10C10 4 18 0 14 -6Z";
const WORMS = ["M-12 -2C-20 5 -4 11 -13 19C-19 25 -9 29 -13 35", "M1 0C-6 8 9 14 1 23C-4 29 5 34 1 41", "M13 -2C20 6 5 11 13 18C19 24 9 28 14 34"];
const STAR = "M0 -20L6 -6.4L20.6 -5L9.6 4.8L12.8 19.4L0 11.8L-12.8 19.4L-9.6 4.8L-20.6 -5L-6 -6.4Z";
const COLOURS: Record<Bait, string> = { krill: "#FFD0DA", squid: "#D9CBFF", worms: "#A9F0CB", star: "#FFFFFF"};
/** The light round a bait that has some of its own. */
export function glow(c: Pen, kind: Bait, x: number, y: number, u: number, time: number): void {
  if (kind !== "worms" && kind !== "star") return;
  for (const [r, a] of [[0.95, 0.13], [0.6, 0.2]]) { c.globalAlpha = a; disc(c, x, y + (u * 14) / 100, u * r * (1 + 0.04 * Math.sin(time * 2.4)), COLOURS[kind], 0); }
  c.globalAlpha = 1;
}
/** Just the bait, with its top at x and y. */
export function bait(c: Pen, kind: Bait, x: number, y: number, u: number, lw: number, time: number, colour = COLOURS[kind]): void {
  const k = u / 100;
  if (kind === "krill") { shape(c, KRILL, x, y + 12 * k, k, 0, colour, lw); shape(c, KRILL_LINES, x, y + 12 * k, k, 0, "", lw * 0.8); disc(c, x - 13 * k, y + 13.5 * k, Math.max(1.2, 2.2 * k), theme.line, 0); }
  if (kind === "squid") { shape(c, STRIPS, x, y + 4 * k, k, Math.sin(time * 2) * 0.05, colour, lw); }
  if (kind === "worms") {
    c.lineCap = "round";
    for (const [ink, w] of [[theme.line, 9], [colour, 5.4]] as const) WORMS.forEach((d, i) => shape(c, d, x, y + 2 * k, k, Math.sin(time * 2.6 + i * 2) * 0.09, "", Math.max(2, w * k), ink));
  }
  if (kind === "star") { shape(c, STAR, x, y + 17 * k, k * 1.1, Math.sin(time * 1.3) * 0.12, colour, lw); }
}

/** Where the bait hangs under the float. */
const under = (y: number, u: number) => y + Math.max(4.5, u * 0.13) + u * 0.05;
/** The light round what is on the hook, which goes behind whatever comes to it. */
export const halo = (c: Pen, kind: Bait | null, x: number, y: number, u: number, time: number): void => { if (kind) glow(c, kind, x, under(y, u), u, time); };
/** The float that takes the bait down, half pale and half vivid as on the lake, with the hook under it. The bait is `pale` where its own colour is the colour of everything that lives there. */
export function lure(c: Pen, kind: Bait | null, x: number, y: number, u: number, lw: number, time: number, pale = 0): void {
  const k = u / 100, r = Math.max(4.5, u * 0.13);
  // the hook is pale with a dark edge, so it shows in any water
  for (const [colour, w] of [[theme.line, 7.5], [theme.light, 3.4]] as const) shape(c, "M0 8V30C0 41 -15 41 -15 30V27", x, y, k, 0, "", Math.max(1.4, w * k), colour);
  if (kind) bait(c, kind, x, under(y, u), u, lw, time, mix(COLOURS[kind], theme.light, pale));
  disc(c, x, y, r, theme.light, 0);
  c.beginPath();
  c.arc(x, y, r, Math.PI, 0);
  c.closePath();
  ink(c, theme.yours[1], 0);
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.moveTo(x - r, y);
  c.lineTo(x + r, y);
  ink(c, "", lw);
}
