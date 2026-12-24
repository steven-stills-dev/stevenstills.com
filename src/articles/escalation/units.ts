/** A unit's place: row, depth from the front, rows wide, squares long, and what it is. */
export type Unit = [lane: number, depth: number, rows: number, length: number, kind: string];

/** SQUAD's three kinds, told apart by shape and by shade: light circles, grey squares, dark triangles. */
export const SHADE: Record<string, string> = { 0: "#F7F9F8", 1: "#A9B4AE", 2: "#3A4541", 9: "#56625C" };

const f = (v: number) => v.toFixed(1);
/** An ellipse. Its width is twice the rounded radius, or the arcs overshoot and small circles come out tall. */
const round = (x: number, y: number, rx: number, ry: number) => `M${f(x - +f(rx))} ${f(y)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * +f(rx))} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * +f(rx))} 0Z`;
const HEX = [[-0.26, -0.5], [0.26, -0.5], [0.52, 0], [0.26, 0.5], [-0.26, 0.5], [-0.52, 0]], TRI = [[0, -0.52], [0.54, 0.47], [-0.54, 0.47]];

/** The outline of a unit in a box around x, y. */
export function outline(kind: string, x: number, y: number, w: number, h: number): string {
  if (kind === "0") return round(x, y, w / 2, h / 2);
  if (kind === "1" || kind === "wall") return `M${f(x - w / 2)} ${f(y - h / 2)}h${f(w)}v${f(h)}h${f(-w)}Z`;
  return `M${(kind === "2" ? TRI : HEX).map(([a, b]) => `${f(x + a * w)} ${f(y + b * h)}`).join("L")}Z`;
}

/** Two dot eyes for a face of size s. */
export const eyes = (x: number, y: number, s: number) => round(x - s * 0.19, y, s * 0.075, s * 0.075) + round(x + s * 0.19, y, s * 0.075, s * 0.075);
/** The brows of a unit that means harm, and its mouth. */
export const brows = (x: number, y: number, s: number) => [-1, 1].map((k) => `M${f(x + k * s * 0.33)} ${f(y - s * 0.24)}L${f(x + k * s * 0.09)} ${f(y - s * 0.12)}`).join("");
export const mouth = (x: number, y: number, s: number) => `M${f(x - s * 0.12)} ${f(y + s * 0.24)}L${f(x + s * 0.12)} ${f(y + s * 0.2)}`;

// how a colour looks without green cones: the severity 1.0 matrix of Machado, Oliveira and Fernandes, 2009, on linear RGB
const CONES = [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]];
export function greenBlind(hex: string): string {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const seen = CONES.map((row) => Math.min(1, Math.max(0, row.reduce((s, m, i) => s + m * rgb[i], 0)))).map((v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
  return "#" + seen.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
}
