/**
 * The three tigers drawn from scratch as clean curves, in layers: flat colour, then fur, then stripes, then shadow, then ink.
 * Each part is one closed outline and everything on it is cut to that outline, so nothing can stick out or double up.
 */
export type XY = [number, number];
/** Every colour, with the one it turns in shadow. */
export interface Paint { line: string; fur: XX; stripe: XX; white: XX; skin: XX; gold: XX; steel: XX; wood: XX }
export type XX = [light: string, dark: string];
export type Hue = Exclude<keyof Paint, "line">;
export const OWN: Paint = { line: "#050505", fur: ["#FF851B", "#FF5A00"], stripe: ["#105EC2", "#0339A8"], white: ["#ECECE3", "#D6DBD4"], skin: ["#FFBE98", "#FBA078"], gold: ["#FFD023", "#FDB800"], steel: ["#83BCC9", "#5E9DAE"], wood: ["#C9775D", "#9F513F"] };

const f = (v: number) => v.toFixed(2), rad = Math.PI / 180;
/** A closed or open curve through points. "!" after a point makes it a corner. */
export function curve(s: string | (XY | [number, number, 1])[], open = false): string {
  const p = typeof s === "string" ? s.trim().split(/\s+/).map((q) => { const [x, y] = q.replace("!", "").split(",").map(Number); return { x, y, c: q.endsWith("!") }; }) : s.map((q) => ({ x: q[0], y: q[1], c: q[2] === 1 }));
  const m = p.length, at = (i: number) => p[open ? Math.max(0, Math.min(m - 1, i)) : (i + m) % m];
  let d = `M${f(p[0].x)} ${f(p[0].y)}`;
  for (let i = 0; i < (open ? m - 1 : m); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)], l = Math.hypot(c.x - b.x, c.y - b.y) / 3;
    // each handle runs along the line between a point's neighbours and is a third of the way to the next point
    const pull = (u: typeof a, v: typeof a) => { const k = Math.hypot(v.x - u.x, v.y - u.y) || 1; return [((v.x - u.x) / k) * l, ((v.y - u.y) / k) * l]; };
    const [ux, uy] = b.c ? [(c.x - b.x) / 3, (c.y - b.y) / 3] : pull(a, c), [vx, vy] = c.c ? [(c.x - b.x) / 3, (c.y - b.y) / 3] : pull(b, e);
    d += `C${f(b.x + ux)} ${f(b.y + uy)} ${f(c.x - vx)} ${f(c.y - vy)} ${f(c.x)} ${f(c.y)}`;
  }
  return open ? d : d + "Z";
}

/** Something painted on a part. Its line, if it has one, is drawn after the shadow. */
interface Mark { d: string; hue: Hue; line?: boolean; stripe?: boolean }
/** One part of a tiger: an outline, what is on it, where its shadow falls and the bare lines over the top. */
export interface Part { d: string; hue: Hue; marks?: Mark[]; shade?: string; lines?: string; thin?: number }

/* ---- legs: the same ten points in all three bends, so that any bend between them can be drawn ---- */
export const LEG: [number, number, 0 | 1][][] = [
  [[0, -.5, 0], [.33, -.39, 0], [.5, -.05, 0], [.43, .33, 0], [.25, .74, 0], [.02, 1.2, 1], [-.24, .74, 0], [-.44, .33, 0], [-.5, -.05, 0], [-.33, -.39, 0]],
  [[.03, -.5, 0], [.33, -.37, 0], [.47, .02, 0], [.38, .48, 0], [.12, .88, 0], [-.52, 1.2, 1], [-.45, .86, 0], [-.45, .45, 0], [-.5, .02, 0], [-.31, -.37, 0]],
  [[.06, -.47, 0], [.37, -.31, 0], [.47, .06, 0], [.31, .37, 0], [-.17, .61, 0], [-.84, .13, 1], [-.5, .11, 1], [-.49, -.06, 0], [-.4, -.22, 0], [-.23, -.37, 0]],
];
const HAIR: [number, number, number][] = [[-.2, -.06, 8], [.2, .06, -10], [-.1, .36, 14], [.14, .5, 24], [.02, -.24, 4]];
/** A leg with its thigh at x, y and `w` wide. A leg behind the body has -2 hairs: only the two low enough to be seen. `bend` is 0 straight, 1 part bent and 2 fully bent. */
export function leg(x: number, y: number, w: number, bend: number, turn = 0, hairs = 4): Part {
  const i = Math.min(1, Math.floor(bend)), k = bend - i, c = Math.cos(turn * rad), s = Math.sin(turn * rad);
  const put = (u: number, v: number): XY => [x + (u * c - v * s) * w, y + (u * s + v * c) * w];
  const p = LEG[i].map(([u, v, e], j) => { const [u2, v2, e2] = LEG[i + 1][j]; return [...put(u + (u2 - u) * k, v + (v2 - v) * k), e || (e2 && k > .5) ? 1 : 0] as unknown as [number, number, 1]; });
  // the light comes from the upper right, so the shadow is a band down the back of the leg
  const lit = [[.14, -.6], [-.13, -.3], [-.16, .1], [-.1, .5], [-.12 - .25 * Math.min(1, bend), 1.05], [-.2 - .5 * Math.min(1, bend), 1.4], [-1.3, 1.4], [-1.3, -.6]].map(([u, v]) => put(u, v));
  const lines = (hairs < 0 ? HAIR.slice(2, 4) : HAIR.slice(0, hairs)).map(([u, v, a]) => { const b = (a + bend * 6) * rad, dx = Math.sin(b) * .055, dy = Math.cos(b) * .055, sway = -.1 * Math.min(1, bend) * Math.max(0, v), [x0, y0] = put(u + sway + dx, v - dy), [x1, y1] = put(u + sway - dx, v + dy); return `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`; }).join("");
  return { d: curve(p), hue: "skin", shade: curve(lit), lines };
}

/* ---- stripes ---- */
/** A stripe: a horn with its base from a to z on the edge, both sides bowed the same way to a sharp tip. */
const horn = (a: XY, z: XY, tip: XY, bow = .16): Mark => {
  const side = (u: XY, v: XY, k: number) => `${f((u[0] + v[0]) / 2 - (v[1] - u[1]) * k)} ${f((u[1] + v[1]) / 2 + (v[0] - u[0]) * k)}`;
  return { d: `M${a.map(f).join(" ")}Q${side(a, tip, bow)} ${tip.map(f).join(" ")}Q${side(tip, z, -bow * .8)} ${z.map(f).join(" ")}Z`, hue: "stripe", line: true, stripe: true };
};

/* ---- tails and arms: a smooth line with a width ---- */
function tube(s: string, wide: number[]) {
  const p = s.trim().split(/\s+/).map((q) => q.split(",").map(Number) as XY), m = p.length - 1, at = (i: number) => p[Math.max(0, Math.min(m, i))];
  const spot = (u: number): XY => { const i = Math.min(m - 1, Math.floor(u)), t = u - i, [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; return [0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3)) as XY; };
  const width = (u: number) => { const k = (u / m) * (wide.length - 1), i = Math.min(wide.length - 2, Math.floor(k)); return wide[i] + (wide[i + 1] - wide[i]) * (k - i); };
  /** A place on the tail: `u` joints along it and `v` across, from -1 on its left edge to 1 on its right. */
  const on = (u: number, v: number): XY => { const q = Math.max(0, Math.min(m, u)), a = spot(Math.max(0, q - .02)), b = spot(Math.min(m, q + .02)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = width(q) * v, c = spot(q); return [c[0] - ((b[1] - a[1]) / l) * w, c[1] + ((b[0] - a[0]) / l) * w]; };
  const steps = Array.from({ length: m * 2 + 1 }, (_, i) => i / 2), end = spot(m), before = spot(m - .05), l = Math.hypot(end[0] - before[0], end[1] - before[1]), dx = (end[0] - before[0]) / l, dy = (end[1] - before[1]) / l, w = width(m), cap = [-50, 0, 50].map((a): XY => [end[0] + (dx * Math.cos(a * rad) - dy * Math.sin(a * rad)) * w, end[1] + (dy * Math.cos(a * rad) + dx * Math.sin(a * rad)) * w]);
  return { on, joints: p, d: curve([...steps.map((u) => on(u, -1)), ...cap, ...steps.reverse().map((u) => on(u, 1))]) };
}
/** A stripe on a tail, from one edge most of the way across. */
const ring = (t: ReturnType<typeof tube>, u: number, side: 1 | -1, size = 1.15) => {
  const far = (dir: 1 | -1) => { const c = t.on(u, side), w = Math.hypot(t.on(u, 0)[0] - c[0], t.on(u, 0)[1] - c[1]); let k = 0; while (k < 1.2 && Math.hypot(t.on(u + dir * k, side)[0] - c[0], t.on(u + dir * k, side)[1] - c[1]) < (w * size) / 2 * 1.15) k += .02; return u + dir * k; };
  return horn(t.on(far(-1), side * 1.2), t.on(far(1), side * 1.2), t.on(u + .14, side * -.22), side * .08);
};

/* ---- faces and crowns ---- */
const oval = (x: number, y: number, rx: number, ry: number, turn = 0) => curve(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, u = Math.cos(a) * rx, v = Math.sin(a) * ry, c = Math.cos(turn * rad), s = Math.sin(turn * rad); return [x + u * c - v * s, y + u * s + v * c] as XY; }));
/** What a face is doing: `eye` is how far its eyes are open and `open` its mouth. */
export interface Mood { eye?: number; open?: number; smile?: number; tongue?: number }
export type FaceAt = [x: number, y: number, rx: number, ry: number, smile: number, turn: number, long: number];
/** A face as the parts it is painted in: the plate, then ink dots, ink lines and a tongue. */
export function face([x, y, rx, ry, grin, turn, long]: FaceAt, { eye = 1, open = 0, smile = 0, tongue = 0 }: Mood = {}): { plate: string; dots: string; lines: string; tongue?: string } {
  const c = Math.cos(turn * rad), s = Math.sin(turn * rad), spot = (u: number, v: number): XY => { const a = u * rx, b = v * ry; return [x + a * c - b * s, y + a * s + b * c]; }, at = (u: number, v: number) => spot(u, v).map(f).join(" ");
  const k = Math.max(grin, smile), e = rx * .115, up = -.1 - open * .16, my = .36 + open * .05;
  const whisk = ([[-1.38, -.6, -1.72, -.92], [-1.4, .02, -1.8, -.02], [-1.38, .58, -1.74, .8], [1.38, -.6, 1.72, -.92], [1.4, .02, 1.8, -.02], [1.38, .58, 1.74, .8]] as const).map(([a, b, u, v]) => `M${at(a, b)}L${at(a + (u - a) * long, b + (v - b) * long)}`).join("");
  const mouth = open > .12 ? "" : `M${at(-.18 - k * .06, .3 - k * .06)}C${at(-.12 - k * .02, .3 + k * .3)} ${at(.12 + k * .02, .3 + k * .3)} ${at(.18 + k * .06, .3 - k * .06)}`;
  const tip = my + .1 + tongue * .75;
  return {
    plate: oval(x, y, rx * (1 + open * .04), ry * (1 + open * .1), turn), lines: mouth + whisk,
    dots: oval(...spot(-.42, up), e, e * 1.1 * Math.max(.2, eye), turn) + oval(...spot(.42, up), e, e * 1.1 * Math.max(.2, eye), turn) + (open > .12 ? oval(...spot(0, my), rx * .19, ry * .36 * Math.min(1.35, open), turn) : ""),
    tongue: tongue > .05 ? curve([[...spot(-.12, my), 1], [...spot(.12, my), 1], spot(.13, tip - .2), spot(0, tip), spot(-.13, tip - .2)] as [number, number, 1][]) : undefined,
  };
}
/** Three rounded points on a bowed base, never quite even. */
const crown = (x: number, y: number, k: number, turn = 0): Part => { const c = Math.cos(turn * rad), s = Math.sin(turn * rad), put = (q: string) => q.split(" ").map((v) => { const [a, b] = v.replace("!", "").split(",").map(Number); return `${f(x + (a * c - b * s) * k)},${f(y + (a * s + b * c) * k)}${v.endsWith("!") ? "!" : ""}`; }).join(" "); return { d: curve(put("-68,58! -78,0 -72,-34 -58,-42 -44,-26 -32,14! -26,-34 -10,-60 6,-44 18,-2! 28,-50 48,-74 66,-62 74,-10 70,60! 0,54")), hue: "gold", shade: curve(put("-100,24! 100,24! 100,90! -100,90!")) }; };

/* ---- the tigers ---- */
/** A leg where it is on the standing tiger: what `leg` needs, whether it's behind the body and whether the rump or the chest carries it. */
export interface Limb { at: [x: number, y: number, w: number, bend: number, turn: number, hairs: number]; far?: boolean }
export interface Tiger {
  name: string; /** Its height beside the baby. */ size: number;
  /** The middle, the ground and the height to the top of the ears, in the drawing's own units. */
  mid: number; ground: number; tall: number; line: number; box: [number, number, number, number];
  body: Part; face: FaceAt; top?: Part; tail?: Part; legs: Limb[]; spear?: Part[]; thumb?: Part;
  /** The skeleton: the rump, the chest, where the Centiger's upright half turns, and the joints of the tail and of each arm. */
  bones: { rump: XY; chest: XY; waist?: XY; tail: XY[]; near?: XY[]; far?: XY[] };
}
export const RATIO = 1.414;

const babyTail = tube("440,900 330,945 225,905 172,800 180,680 222,565 226,450", [66, 66, 60, 54]);
export const BABY: Tiger = {
  name: "Baby tiger", size: 1, mid: 735, ground: 1225, tall: 905, line: 25, box: [60, 260, 1160, 1010],
  tail: { d: babyTail.d, hue: "fur", marks: [ring(babyTail, 2.2, 1), ring(babyTail, 3, -1), ring(babyTail, 3.9, 1), ring(babyTail, 4.8, -1)], shade: curve("500,1040! 300,1040 120,960 90,780 110,620 170,500 200,380! 222,470 200,560 165,680 168,800 220,890 330,930 500,890!") },
  legs: [{ at: [500, 935, 244, .35, 4, 4] }, { at: [935, 935, 232, .15, -6, -2], far: true }],
  bones: { rump: [735, 740], chest: [735, 740], tail: babyTail.joints },
  body: {
    d: curve("332,660 344,510 385,388 430,328 474,322 506,350 524,396! 620,366 735,354 860,368 984,398! 1006,348 1048,320 1088,338 1122,400 1146,520 1154,660 1134,800 1070,930 950,1035 800,1085 650,1080 510,1015 398,900 346,780"), hue: "fur",
    marks: [
      { d: curve("420,1000 420,900 470,830 550,815 614,858! 628,760 700,690 768,716 790,790! 830,700 905,672 950,730 932,812! 1010,780 1075,820 1072,910! 1120,900 1190,930 1190,1160! 420,1160!"), hue: "white", line: true },
      horn([318, 560], [312, 668], [440, 640]), horn([322, 740], [350, 850], [440, 772], .1), horn([1160, 650], [1172, 546], [1040, 612]), horn([1130, 860], [1170, 750], [1040, 780], .1),
    ],
    shade: curve("300,300! 470,300! 440,400 415,520 412,660 440,800 520,920 650,990 820,1010 960,985 1080,900! 1160,1000! 900,1160! 300,1160!"),
  },
  face: [765, 535, 142, 90, 0, 0, 1],
};

export const MEDIUM: Tiger = {
  name: "Medium tiger", size: RATIO, mid: 670, ground: 1200, tall: 810, line: 21, box: [90, 70, 1160, 1170],
  legs: [{ at: [395, 926, 250, .8, 2, 4] }, { at: [610, 940, 214, .7, 4, 0], far: true }, { at: [850, 932, 224, .1, 2, 4] }, { at: [1010, 930, 214, 0, -10, -2], far: true }],
  bones: { rump: [390, 790], chest: [925, 690], tail: [[275, 660], [264, 560], [272, 460], [298, 360], [342, 275], [398, 210], [450, 168]] },
  body: {
    d: curve("660,566! 672,490 704,420 745,390 785,398 806,436! 880,420 960,424 1026,440! 1046,404 1088,398 1126,436 1158,530 1168,650 1146,775 1088,885 990,975 860,1035 700,1062 540,1056 400,1015 290,935 225,830 200,710 190,590 198,450 236,320 300,220 380,150 445,130 484,152 482,204 436,272 384,356 352,452 344,530 366,574 420,578 500,560 590,552"), hue: "fur",
    marks: [
      { d: curve("180,860! 270,850 330,890 372,960! 420,890 510,872 576,912 600,950! 650,915 730,920 790,960 806,1010! 800,900 836,830 900,824 942,872! 960,800 1010,760 1060,790 1068,850! 1090,810 1130,800 1200,830! 1250,1160! 180,1160!"), hue: "white", line: true },
      horn([176, 640], [180, 520], [290, 566], -.08), horn([398, 420], [376, 540], [292, 440], .08), horn([200, 360], [262, 250], [352, 330], -.1), horn([486, 246], [420, 330], [348, 236], .1),
      horn([440, 550], [548, 540], [452, 720], .14), horn([590, 540], [668, 560], [604, 740], .14), horn([470, 940], [566, 950], [540, 770], -.13), horn([690, 950], [776, 960], [724, 776], -.13),
      horn([664, 500], [650, 610], [770, 640], .12), horn([1180, 600], [1184, 700], [1072, 684], -.1),
    ],
    shade: curve("120,900! 150,400! 260,150! 420,100! 330,250 276,400 262,560 300,650 285,760 330,870 420,950 560,1000 720,1010 900,975 1040,890 1130,760! 1220,900! 1000,1150! 120,1150!"),
  },
  face: [925, 580, 100, 68, 1, 0, 1], top: crown(925, 330, .92, 4),
};

const digits = (x: number, y: number, k: number, turn: number): Part => ({ ...tube(`${x},${y} ${x + Math.cos(turn * rad) * k},${y + Math.sin(turn * rad) * k}`, [k * .34, k * .3]), hue: "skin", thin: .62 });
/**
 * An arm from its skeleton: the shoulder, the elbow and the hand. It's drawn straight and gets its bend from the joints, afresh for each frame,
 * so straightening it can't leave a dent. The back of the arm is on the side the elbow points to.
 */
export function armAlong([s, e, h]: XY[]): Part {
  const long = (a: XY, b: XY) => Math.hypot(b[0] - a[0], b[1] - a[1]), go = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], a = go(e, s, .62), b = go(e, h, .62);
  // two straight bones joined by a bend, then nine places the same distance apart along them
  const line = [s, ...Array.from({ length: 13 }, (_, i) => go(go(a, e, i / 12), go(e, b, i / 12), i / 12)), h], upTo = [0]; line.slice(1).forEach((q, i) => upTo.push(upTo[i] + long(line[i], q)));
  const spots = Array.from({ length: 9 }, (_, i) => { const want = (upTo[upTo.length - 1] * i) / 8, k = Math.max(1, upTo.findIndex((v) => v >= want - 1e-6)); return go(line[k - 1], line[k], (want - upTo[k - 1]) / (upTo[k] - upTo[k - 1] || 1)); });
  const slim = 1 / Math.sqrt(Math.max(1, (long(s, e) + long(e, h)) / 216)), t = tube(spots.map((q) => q.map((v) => v.toFixed(2)).join(",")).join(" "), [46, 49, 47, 43, 38, 34, 30, 28, 30].map((w) => w * slim));
  const back = (e[0] - s[0]) * (h[1] - s[1]) - (e[1] - s[1]) * (h[0] - s[0]) > 0 ? -1 : 1, x = (h[0] - t.on(7.6, 0)[0]) / (long(t.on(7.6, 0), h) || 1), y = (h[1] - t.on(7.6, 0)[1]) / (long(t.on(7.6, 0), h) || 1);
  /** A place on the hand: `u` past the palm and `v` across it. */
  const hand = (u: number, v: number): XY => [h[0] + x * u - y * v, h[1] + y * u + x * v], [cx, cy] = [spots[1][0] - s[0], spots[1][1] - s[1]], c = long(s, spots[1]) || 1, cap = [150, 120, 90, 60, 30].map((g): XY => { const r = 46 * slim, k = Math.cos(g * rad), m = Math.sin(g * rad); return [s[0] + (-cy / c) * k * r - (cx / c) * m * r, s[1] + (cx / c) * k * r - (cy / c) * m * r]; }).reverse();
  const say = (q: XY, corner = "") => q.map((v) => v.toFixed(2)).join(",") + corner, us = Array.from({ length: 16 }, (_, i) => i / 2), down = [...us].reverse();
  return {
    d: curve([...us.map((u) => say(t.on(u, -1))), say(hand(6, -33)), say(hand(20, -28)), say(hand(14, -11), "!"), say(hand(29, -7)), say(hand(29, 7)), say(hand(14, 11), "!"), say(hand(20, 28)), say(hand(6, 33)), ...down.map((u) => say(t.on(u, 1))), ...cap.map((q) => say(q))].join(" ")),
    hue: "skin", thin: .85, lines: [-11, 11].map((v) => "M" + [hand(14, v), hand(-7, v)].map((q) => q.map((n) => n.toFixed(2)).join(" ")).join("L")).join(""),
    shade: curve([hand(40, back * 50), hand(40, back * 14), ...down.map((u) => t.on(u, back * .3)), ...[[.3, 60], [1.6, 60]].map(([v, r]): XY => [s[0] - (cx / c) * r - (cy / c) * 46 * v * back, s[1] - (cy / c) * r + (cx / c) * 46 * v * back]), ...us.map((u) => t.on(u, back * 1.6))]),
  };
}
const centiTail = tube("300,800 214,700 216,570 300,486 408,462 505,476 585,452 626,380 602,300 546,266", [58, 62, 60, 54, 48]);
export const CENTIGER: Tiger = {
  name: "Centiger", size: RATIO * RATIO, mid: 660, ground: 1340, tall: 960, line: 22, box: [90, -40, 1400, 1420],
  tail: { d: centiTail.d, hue: "fur", marks: [ring(centiTail, 1.9, -1), ring(centiTail, 3, 1), ring(centiTail, 3.9, -1), ring(centiTail, 5, 1), ring(centiTail, 6.1, -1), ring(centiTail, 7.2, 1)], shade: curve("120,900! 120,560! 260,440! 420,440 400,480 420,520 520,548 610,540 640,600! 400,600! 270,640 270,720 340,800! 340,900!") },
  legs: [{ at: [330, 1032, 284, .9, 2, 5] }, { at: [545, 1070, 226, .7, 4, 0], far: true }, { at: [842, 1068, 236, .25, 6, 4] }, { at: [1010, 1055, 230, 0, -12, -2], far: true }],
  spear: [
    { d: curve("1218,208! 1250,202! 1446,1096! 1412,1103!"), hue: "wood", thin: .7, shade: "M1290 550L1330 540L1370 720L1300 730Z" },
    { d: curve("1200,-16! 1230,46 1248,110 1236,122 1246,134! 1258,202! 1210,212! 1196,136! 1202,122 1188,110 1186,50"), hue: "steel", thin: .8, lines: "M1206 34Q1206 80 1218 116" },
  ],
  thumb: { ...digits(1312, 678, 50, -10), thin: .75 },
  bones: { rump: [350, 900], chest: [900, 960], waist: [900, 860], tail: centiTail.joints, near: [[796, 705], [744, 800], [818, 878]], far: [[1120, 750], [1235, 716], [1340, 690]] },
  body: {
    d: curve("728,572! 726,500 752,426 795,388 840,380 868,396 878,426! 962,410 1058,434! 1072,406 1104,404 1138,440 1172,525 1194,640 1198,760 1178,880 1116,985 1022,1080 910,1158 780,1210 630,1232 480,1218 350,1168 250,1085 185,975 160,860 172,752 222,664 305,606 400,586 500,600 600,606 672,596"), hue: "fur",
    marks: [
      { d: curve("120,790! 200,776 246,800 252,850 236,900! 330,880 410,910 452,985! 500,930 570,940 612,992! 650,966 700,970 732,1010! 770,980 806,990 836,1010! 872,940 896,886 926,864! 884,786 922,738 978,740 1012,768! 1050,718 1092,724 1114,786! 1142,762 1182,766 1240,806! 1240,1300! 120,1300!"), hue: "white", line: true },
      horn([326, 590], [470, 590], [328, 754], .14), horn([552, 590], [662, 584], [566, 776], .14), horn([400, 960], [496, 990], [500, 764], -.13), horn([638, 1010], [738, 1020], [650, 832], .13),
      horn([690, 604], [716, 520], [796, 668], .12), horn([752, 420], [726, 494], [796, 480], .08), horn([1140, 430], [1186, 500], [1120, 486], -.08), horn([1194, 570], [1212, 660], [1110, 646], -.1),
    ],
    shade: curve("100,500! 330,560! 290,680 300,780 360,860 400,960 430,1080 560,1150 740,1160 920,1090 1060,970! 1180,980! 1000,1300! 100,1300!") + curve("680,500! 740,360! 880,366! 830,436 792,490 774,580 716,590!"),
  },
  face: [964, 512, 92, 60, 0, 0, .7],
  top: crown(950, 304, 1.02, 3),
};
export const TIGERS = [BABY, MEDIUM, CENTIGER];

/** A darker version of a colour for its shadow, leaning towards the ink. */
const deep = (a: string, ink: string, k = .2): XX => [a, "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(ink.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")];
/** The tigers in one of the games' colour themes. The skin and the crown stay as they are. */
export const themed = (t: { line: string; yours: string[]; hat: string; fish: string; water: string; body: string }): Paint => ({ line: t.line, fur: [t.yours[1], t.yours[2]], stripe: deep(t.hat, "#000000", .35), white: deep(t.fish, t.line, .13), skin: OWN.skin, gold: OWN.gold, steel: deep(t.water, t.line), wood: deep(t.body, t.line) });
