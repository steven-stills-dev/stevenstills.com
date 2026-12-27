/**
 * The three tigers as pieces for a rig, measured off Steven's own drawings of the segments, the head and the legs.
 * Lengths are hundredths of the tiger's height, across from its middle and down from the ground at 0, so up is negative.
 */
export type XY = [number, number];
/** A piece of body: which bones move it, where its middle is and its outline round that middle. */
export interface Segment { bone: Bone; at: XY; ring: XY[] }
/** Rump, belly and head: Steven's 3, 2 and 1. */
export type Bone = "r" | "m" | "h";
/** A place on the body that moves with one of its pieces. */
export type Pin = [bone: Bone, x: number, y: number];
export interface Leg { bone: Bone; hip: XY; foot: XY; r: number; far?: boolean }
export interface Tiger {
  name: string; size: number; line: number;
  segments: Segment[];
  /** Discs in a row that fill the underside, so the pieces share one belly. */
  under: [...Pin, number][];
  /** Where the upright half turns, on the Centiger. */
  waist?: XY;
  legs: Leg[];
  tail: XY[]; thick: [number, number, number]; rings: [number, number][];
  /** The tail grows out of the body with no line between them. */
  grown?: boolean;
  face: [x: number, y: number, rx: number, ry: number]; smile: number;
  /** The low points between the tufts of fur, from the back of the belly to the front of the chest. */
  fur: Pin[]; tufts: number[];
  /** Stripes: the two ends of the base, just outside the body, and the tip. */
  stripes: [Pin, Pin, Pin][];
  crown?: [x: number, y: number, wide: number];
  arm?: { near: [XY, XY]; far: [XY, XY]; r: number }; spear?: { tip: XY; neck: XY; butt: XY };
}

/** "x,y" for a smooth point and "!" after a corner. */
const dots = (s: string) => s.trim().split(/\s+/).map((p) => { const [x, y] = p.replace("!", "").split(",").map(Number); return { x, y, corner: p.includes("!") }; });
/** An outline from the drawing as close points round 0,0, `wide` by `tall`. */
function ring(s: string, wide: number, tall: number): XY[] {
  const p = dots(s), m = p.length, at = (i: number) => p[(i + m) % m], out: XY[] = [];
  for (let i = 0; i < m; i++) for (let j = 0; j < 5; j++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)], t = j / 5, k = (f: "x" | "y") => {
      const one = b.corner ? c[f] - b[f] : (c[f] - a[f]) / 2, two = c.corner ? c[f] - b[f] : (e[f] - b[f]) / 2;
      return (2 * t ** 3 - 3 * t * t + 1) * b[f] + (t ** 3 - 2 * t * t + t) * one + (3 * t * t - 2 * t ** 3) * c[f] + (t ** 3 - t * t) * two;
    };
    out.push([k("x"), k("y")]);
  }
  const xs = out.map((q) => q[0]), ys = out.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return out.map(([x, y]) => [((x - (x0 + x1) / 2) / (x1 - x0)) * wide, ((y - (y0 + y1) / 2) / (y1 - y0)) * tall]);
}
const RUMP = "276,849 359,868 433,912 490,977 521,1057 528,1143 513,1227 469,1301 399,1350 316,1375 231,1366 156,1323 100,1258 66,1179 65,1093 84,1009 130,936 196,881";
const BELLY = "826,885 919,901 999,952 1055,1029 1080,1121 1075,1216 1041,1305 981,1379 901,1430 808,1450 714,1434 634,1383 579,1306 553,1214 559,1119 593,1030 652,955 733,904";
const HEAD = "1165,729 1200,685 1242,671 1275,688 1287,713! 1371,702 1440,714! 1470,696 1512,707 1545,760 1565,842 1574,941 1560,1039 1523,1131 1469,1214 1394,1278 1325,1289 1250,1269 1176,1205 1133,1115 1115,1018 1114,919 1131,821";
const BALL = "215,460 258,374 300,398 318,456! 450,456 600,456 780,472 945,506! 985,440 1022,418 1062,446 1086,540 1100,700 1098,890 1070,1060 985,1200 850,1300 680,1348 520,1345 370,1290 250,1190 180,1050 160,880 170,700 188,570";

export const RATIO = 1.414;
export const BABY: Tiger = {
  name: "Baby tiger", size: 1, line: 2.3,
  segments: [{ bone: "r", at: [0, -58], ring: ring(BALL, 86, 82) }], under: [],
  legs: [{ bone: "r", hip: [-17, -32], foot: [-19, 0], r: 11 }, { bone: "r", hip: [17, -30], foot: [17, 0], r: 10.5, far: true }],
  tail: [[-30, -36], [-46, -34], [-59, -42], [-64, -56], [-60, -70], [-50, -79]], thick: [8.5, 8, 6.5], rings: [[1.6, 1], [2.5, -1], [3.5, 1], [4.3, -1]],
  face: [0, -69, 18, 11], smile: 0,
  fur: [["r", -52, -34], ["r", -27, -42], ["r", -8, -45], ["r", 11, -45], ["r", 30, -41], ["r", 54, -34]], tufts: [9, 10, 12, 10, 9],
  stripes: [
    [["r", -47, -84], ["r", -47, -75], ["r", -35, -80]], [["r", -48, -55], ["r", -48, -45], ["r", -34, -49]],
    [["r", 47, -84], ["r", 47, -75], ["r", 36, -80]], [["r", 48, -55], ["r", 48, -45], ["r", 34, -49]],
  ],
};
export const MEDIUM: Tiger = {
  name: "Medium tiger", size: RATIO, line: 1.9,
  segments: [{ bone: "r", at: [-31, -50], ring: ring(RUMP, 62, 60) }, { bone: "h", at: [30, -60], ring: ring(HEAD, 62, 80) }],
  under: [["r", -31, -46, 26], ["r", -8, -45, 27], ["h", 8, -46, 26], ["h", 28, -44, 24]],
  legs: [
    { bone: "r", hip: [-38, -37.5], foot: [-42, 0], r: 13 }, { bone: "r", hip: [-14, -31], foot: [-12, 0], r: 11, far: true },
    { bone: "h", hip: [16, -33], foot: [15, 0], r: 11.5 }, { bone: "h", hip: [40, -30], foot: [44, 0], r: 10.5, far: true },
  ],
  tail: [[-42, -56], [-52, -74], [-56, -92], [-54, -110], [-46, -127], [-33, -140]], thick: [11, 9.5, 7], rings: [[1.5, 1], [2.3, -1], [3.3, 1], [4.2, -1]], grown: true,
  face: [33, -77, 11, 8], smile: 1,
  fur: [["r", -66, -30], ["r", -40, -36], ["r", -18, -31], ["h", 2, -27], ["h", 18, -36], ["h", 33, -47], ["h", 46, -46], ["h", 66, -40]], tufts: [6, 7, 6, 5, 7, 7, 6],
  stripes: [
    [["r", -31, -84], ["r", -19, -83], ["r", -30, -61]], [["r", -13, -82], ["r", -2, -78], ["r", -14, -54]],
    [["r", -19, -26], ["r", -6, -26], ["r", -8, -50]], [["h", 21, -26], ["h", 32, -36], ["h", 21, -56]],
    [["h", -4, -79], ["h", -5, -68], ["h", 9, -61]], [["h", 64, -66], ["h", 63, -56], ["h", 50, -60]],
  ],
  crown: [35, -108, 15],
};
export const CENTIGER: Tiger = {
  name: "Centiger", size: RATIO * RATIO, line: 1.75,
  segments: [{ bone: "r", at: [-31, -52], ring: ring(RUMP, 58, 62) }, { bone: "m", at: [-1, -46], ring: ring(BELLY, 60, 62) }, { bone: "h", at: [31, -63], ring: ring(HEAD, 57, 76) }],
  under: [["r", -31, -45, 24], ["m", -14, -42, 25], ["m", 6, -41, 25], ["h", 25, -48, 21]], waist: [22, -40],
  legs: [
    { bone: "r", hip: [-39, -40], foot: [-43, 0], r: 14 }, { bone: "r", hip: [-14, -32], foot: [-13, 0], r: 11.5, far: true },
    { bone: "m", hip: [14, -35.5], foot: [11, 0], r: 12.5 }, { bone: "h", hip: [33, -31], foot: [38, 0], r: 11, far: true },
  ],
  tail: [[-48, -60], [-56, -74], [-53, -89], [-41, -97], [-27, -96], [-13, -92], [-1, -97], [3, -109], [-4, -119]], thick: [8, 8, 6.5], rings: [[1.4, 1], [2.3, -1], [3.7, 1], [4.8, -1], [6, 1], [7, -1]],
  face: [34, -84, 9.6, 6.6], smile: 0,
  fur: [["r", -64, -48], ["r", -46, -40], ["r", -24, -34], ["m", -6, -30], ["m", 8, -28], ["h", 24, -42], ["h", 38, -52], ["h", 49, -51], ["h", 64, -47]], tufts: [6, 7, 5, 4, 8, 8, 6, 5],
  stripes: [
    [["r", -40, -86], ["r", -25, -86], ["r", -39, -64]], [["m", -13, -82], ["m", -1, -80], ["m", -12, -57]],
    [["r", -22, -28], ["r", -10, -28], ["r", -12, -56]], [["m", 0, -26], ["m", 9, -28], ["m", 1, -48]],
    [["h", 0, -72], ["h", 0, -60], ["h", 11, -60]], [["h", 3, -97], ["h", 1, -89], ["h", 12, -90]], [["h", 61, -98], ["h", 62, -89], ["h", 53, -93]], [["h", 63, -75], ["h", 62, -65], ["h", 51, -69]],
  ],
  crown: [32, -111, 17],
  arm: { near: [[11, -66], [15, -48]], far: [[54, -63], [77, -68]], r: 4.6 }, spear: { tip: [60, -149], neck: [65.5, -123], butt: [87, -26] },
};
export const TIGERS = [BABY, MEDIUM, CENTIGER];
