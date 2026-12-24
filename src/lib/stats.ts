/* The few statistics the charts print, worked out from the points they draw so the two can't drift apart. */
export const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
export const mean = (v: number[]) => sum(v) / v.length;
/** Standard deviation of a sample. */
export const sd = (v: number[]) => { const m = mean(v); return Math.sqrt(sum(v.map((x) => (x - m) ** 2)) / (v.length - 1)); };
/** The value a share `p` of the points sit below, straight-line between neighbours. */
export const quantile = (v: number[], p: number) => {
  const s = [...v].sort((a, b) => a - b), k = (s.length - 1) * p, i = Math.floor(k);
  return s[i] + (k - i) * ((s[i + 1] ?? s[i]) - s[i]);
};
export const mae = (miss: number[]) => mean(miss.map(Math.abs));
export const rmse = (miss: number[]) => Math.sqrt(mean(miss.map((m) => m * m)));
/** Share of the ups and downs in `y` that a model explains, from its misses. */
export const r2 = (y: number[], miss: number[]) => { const m = mean(y); return 1 - sum(miss.map((e) => e * e)) / sum(y.map((v) => (v - m) ** 2)); };
/** How closely two series move together, -1 to 1. */
export const corr = (a: number[], b: number[]) => {
  const ma = mean(a), mb = mean(b);
  return sum(a.map((v, i) => (v - ma) * (b[i] - mb))) / Math.sqrt(sum(a.map((v) => (v - ma) ** 2)) * sum(b.map((v) => (v - mb) ** 2)));
};
/** Read a line drawn through (xs, ys) at x. Where two points share an x, as on a staircase, the later one counts. */
export const readAt = (xs: number[], ys: number[], x: number) => {
  let i = xs.length - 1;
  while (i > 0 && xs[i] > x) i--;
  if (i === xs.length - 1 || xs[i] > x) return ys[i];
  return ys[i] + ((x - xs[i]) / (xs[i + 1] - xs[i] || 1)) * (ys[i + 1] - ys[i]);
};
