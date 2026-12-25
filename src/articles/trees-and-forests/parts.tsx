import Quant, { type QBand, type QPanel, type QRule, type QTable } from "../../components/charts/Quant";
import { Range } from "../../components/charts/Slider";
import { fmt, signed } from "../../lib/format";
import "./parts.css";

/** A slider that walks along a list of counts, so 1, 5 and 365 sit evenly apart. */
export function Steps({ label, stops, i, onChange }: { label: string; stops: number[]; i: number; onChange: (i: number) => void }) {
  return (
    <label className="slider mp-steps">
      <span>{label}</span>
      <Range max={stops.length - 1} value={i} onChange={onChange} aria-valuetext={fmt(stops[i])} />
      <b>{fmt(stops[i])}</b>
    </label>
  );
}

export const plural = (n: number, noun: string) => `${fmt(n)} ${noun}${n === 1 ? "" : "s"}`;

interface Marks { mae: number; bias: number; r2: number }
/** What a model scored on every day of both years, days off included: the scores the articles quote, for the corner of its scatter. */
export const scoreTable = (r: { seen: number; after: number; onSeen: Marks; onAfter: Marks }): QTable => {
  const both = (f: (m: Marks) => string) => [f(r.onSeen), f(r.onAfter)];
  return { at: "tr", head: ["", "Year learned from", "Year after"], rows: [
    ["Days", "366", "365"], ["MAPE", `${fmt(r.seen, 1)}%`, `${fmt(r.after, 1)}%`], ["MAE", ...both((m) => `${fmt(m.mae, 2)} GW`)], ["Bias", ...both((m) => `${signed(m.bias, 2)} GW`)], ["R²", ...both((m) => fmt(m.r2, 2))],
  ] };
};
export const SCORED = (rmse: string) => `The table scores days off too. MAE is the average size of an error, MAPE the same as a share of demand, bias the average with its sign kept and R² the share of demand's ups and downs explained; RMSE, ${rmse} for the days drawn, is a typical error that counts big ones for more.`;

export interface Score { n: number; seen: number; hidden: number | null; after: number }
/** Where a count sits on a log scale. Nought has no place on one, so it gets a shaded strip of its own. */
const at = (n: number) => (n ? Math.log10(n) : -0.45);
const LOG = [1, 10, 100, 1000].flatMap((k) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => d * k)), round = (over: number) => LOG.filter((n) => (over > 3 ? /^[13]/ : /^[125]/).test(String(n)));

/** Average error against how many questions or trees a model was allowed: on the days it learned from, on days hidden from it and on the year
 *  after, with the setting on the slider picked out, one count labelled (its leader runs `dx`, `dy`) and, given `gap`, the distance between
 *  the two years underneath. `luck` is the range other picks of as many trees would have scored, and the best and the worst tree alone. */
export function Curve({ runs, now, noun, y, label, gap, luck, rules = [], h = 500, foot, alt }: {
  runs: Score[]; now: number; noun: string; y: { min: number; max: number; step: number; minor: number }; label: [n: number, dx: number, dy: number]; gap?: number; luck?: { name: string; pts: [n: number, low: number, high: number][]; alone: number[] };
  rules?: QRule[]; h?: number; foot: string; alt: string;
}) {
  const one = (n: number) => runs.find((r) => r.n === n)!, [n0, dx, dy] = label, r = one(now), named = one(n0), end = at(runs[runs.length - 1].n), majors = round(end), zero = runs[0].n === 0, start = zero ? -0.7 : -0.1;
  const line = (k: "seen" | "hidden" | "after") => runs.flatMap((o): [number, number | null][] => (o.n ? [[at(o.n), o[k]]] : [[at(0), o[k]], [-0.2, null]]));
  const real = runs.filter((o) => o.n);
  // Quant's own fine grid is evenly spaced, so the uneven one a log scale needs is drawn here
  const fine = (lo: number, hi: number): QPanel["draw"] => (X, Y) => {
    const xs = LOG.filter((n) => !majors.includes(n) && at(n) < end).map((n) => X(at(n)).toFixed(1));
    return <><path className="qt-grid fine" d={xs.map((x) => `M${x} ${Y(lo)}V${Y(hi)}`).join("")} /><path className="qt-tick" d={xs.map((x) => `M${x} ${Y(lo)}v-3M${x} ${Y(hi)}v3`).join("")} /></>;
  };
  const bands: QBand[] = luck ? [{ name: luck.name, tone: "mid", fade: 0.18, pts: luck.pts.map(([n, low, high]) => [at(n), low, high]) }] : [{ tone: "mid", fade: 0.13, pts: real.map((o) => [at(o.n), o.seen, o.after]) }];
  return (
    <div>
      <Quant h={h} alt={alt} foot={foot} shade={zero ? [[start, -0.2]] : []} tip={(x) => plural(runs.find((o) => at(o.n) === x)?.n ?? 0, noun)}
        x={{ min: start, max: end + 0.1, step: 1, title: `${noun[0].toUpperCase()}${noun.slice(1)}s, log scale`, ticks: [...(zero ? [0] : []), ...majors.filter((n) => at(n) <= end)].map((n) => [at(n), fmt(n)]) }}
        panels={[
          { y: { ...y, title: "Average error, % of demand", unit: "%", digits: 1 }, bands,
            series: [{ name: "Year learned from", tone: "mid", mark: "ring", pts: line("seen") }, { name: "Days hidden from the model", tone: "mid", dash: true, mark: "box", r: 2, pts: line("hidden") }, { name: "Year after", tone: "ink", pts: line("after") },
              { name: "Now", quiet: true, line: false, tone: "mark", r: 5, pts: [[at(now), r.after]] }],
            rules: [...rules, { x: at(now), text: now === n0 ? undefined : `${plural(now, noun)}: ${fmt(r.after, 1)}%`, end: at(now) > end / 2 }],
            notes: [{ x: at(n0), y: named.after, text: `${plural(n0, noun)}: ${fmt(named.after, 1)}%`, dx, dy },
              ...(luck?.alone ?? []).map((v, k) => ({ x: at(1), y: v, text: `${k ? "Worst" : "Best"} single tree: ${fmt(v, 1)}%`, dx: 16, dy: k ? -4 : 56 }))],
            draw: fine(y.min, y.max) },
          ...(gap ? [{ share: 0.36, y: { min: 0, max: gap, step: 2, minor: 2, title: "Difference, % points", unit: "points", digits: 1 }, rules: [{ x: at(now) }],
            bars: [{ name: "Year after minus year learned from", pts: runs.map((o): [number, number] => [at(o.n), o.after - o.seen]), w: 0.07, hot: (i: number) => runs[i].n === now }], draw: fine(0, gap) }] : []),
        ]} />
      <p className="sr-only" aria-live="polite">{`${plural(now, noun)}: average error ${fmt(r.seen, 1)}% of demand on the year learned from, ${fmt(r.after, 1)}% on the year after`}</p>
    </div>
  );
}

/** The analyst's sheet under a drawing of tubes or columns: closed frame, two grids and a scale in GW from 0 to `max`. */
export function Sheet({ l, r, t, b, max, title }: { l: number; r: number; t: number; b: number; max: number; title: string }) {
  const Y = (v: number) => b - ((b - t) * v) / max, upto = (step: number) => Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  return (
    <>
      <rect className="qt-bg" x={l} y={t} width={r - l} height={b - t} />
      <path className="qt-grid fine" d={upto(2).map((v) => `M${l} ${Y(v)}H${r}`).join("")} /><path className="qt-grid" d={upto(10).map((v) => `M${l} ${Y(v)}H${r}`).join("")} />
      <rect className="qt-frame" x={l} y={t} width={r - l} height={b - t} />
      <path className="qt-tick" d={upto(10).map((v) => `M${l} ${Y(v)}h6M${r} ${Y(v)}h-6`).join("") + upto(2).map((v) => `M${l} ${Y(v)}h3M${r} ${Y(v)}h-3`).join("")} />
      {upto(10).map((v) => <text key={v} x={l - 7} y={Y(v) + 4} textAnchor="end">{v}</text>)}
      <text className="qt-ax" transform={`translate(12 ${(t + b) / 2}) rotate(-90)`} textAnchor="middle">{title}</text>
    </>
  );
}
