import { memo, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import Box from "../../components/Box";
import { Range } from "../../components/charts/Slider";
import Quant, { TONE } from "../../components/charts/Quant";
import { dlabel, fmt, signed } from "../../lib/format";
import { mean, readAt, sum } from "../../lib/stats";
import bell from "./bell.json";

type Mode = "mean" | "max" | "min";
type Day = [sd: number, celsius: number, date: string];

interface ModeData {
  /** per year shown: kernel density of daily σ scores on the grid, ×1000 */
  kde: number[][];
  /** per year shown: % of days in each category */
  share: number[][];
  /** per year shown: mean difference from 1961–1990, °C */
  shift: number[];
  /** per year shown: days counted, and how many fell in each half σ from −4 up */
  n: number[]; bins: number[][];
  /** per year shown: mean and standard deviation of the daily σ scores */
  mean: number[]; sd: number[];
  /** per year shown: the coldest and the warmest day for its date */
  lo: Day[]; hi: Day[];
}

export interface BellData {
  last: string;
  years: number[];
  grid: { z0: number; dz: number; n: number };
  modes: Record<Mode, ModeData>;
  /** every day from 1 January 2015, by year: [°C, LDZ offtake in GWh, day of year] */
  scatter: { name: string; points: [number, number, number][] }[];
  /** per gas year: % of days the national CWV beat its seasonal normal, and the mean gap */
  cwv: { name: string; days: number; warmer: number; gap: number }[];
  /** gas-year days from 1 October: the national seasonal normal CWV and each gas year's actual, 31-day smoothed */
  cwvYears: { normal: number[]; years: { name: string; end: number; values: (number | null)[] }[] };
  /** the actual national CWV day by day, null where it or its normal wasn't published */
  cwvDays: { from: string; actual: (number | null)[] };
  /** one gas year from 1 October: National Gas's seasonal normal LDZ forecast and the actual, 7-day smoothed, GWh */
  sndYear: { name: string; forecast: number[]; actual: number[] };
  /** how far each of those days fell short of the forecast, GWh; below zero, demand beat it */
  sndShort: number[];
  /** one gas year from 1 October: cumulative demand lost to weather warmer than the seasonal normal, TWh, with its band */
  weatherCum: { central: number[]; lo: number[]; hi: number[] };
  /** what the build script worked out for that estimate and its tests, as the notes quote them */
  facts: {
    slope: number; slope_ci: number[]; weather_twh: number; weather_ci: number[]; weather_to_warm: number; weather_days: number; to_february_twh: number; holdout_mape: number;
    /** the straight line through demand on every day since October 2021 */
    fit: { days: number; level: number; r2: number; rmse: number };
  };
}

export const data = bell as unknown as BellData;

const CATS = [
  { name: "Extremely cold", lo: -4, hi: -3 }, { name: "Very cold", lo: -3, hi: -2 }, { name: "Cold", lo: -2, hi: -0.43 }, { name: "Normal", lo: -0.43, hi: 0.43 },
  { name: "Warm", lo: 0.43, hi: 2 }, { name: "Very warm", lo: 2, hi: 3 }, { name: "Extremely warm", lo: 3, hi: 6 },
].map((c, k) => ({ ...c, color: `var(--bc-cat-${k})` }));
const LAST = data.years.length - 1, FIRST = data.years[0];
/** The last day of data, in full. */
export const END = new Date(data.last).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const RATE = 1;  // years per second
const MODES: { key: Mode; label: string }[] = [{ key: "mean", label: "Daily mean" }, { key: "max", label: "Daily high" }, { key: "min", label: "Daily low" }];
const Z = Array.from({ length: data.grid.n }, (_, g) => data.grid.z0 + g * data.grid.dz);
const HALF = data.modes.mean.bins[0].map((_, k) => -3.75 + k / 2);   // the middle of each half σ the days are counted in
const tail = (y: number) => (y === LAST && !data.last.endsWith("-12-31") ? `to ${dlabel(data.last)}` : "");
/** The share of a year's days in categories `from` up to `to`, from whole days rather than the rounded shares. */
const part = (m: ModeData, y: number, from: number, to: number) => (100 * sum(m.share[y].slice(from, to).map((v) => Math.round((v * m.n[y]) / 100)))) / m.n[y];

/** One year's days by how far each ran from normal, over 2015's, with the change since 2015 underneath. `t` is a fractional year
 *  index, so frames blend. */
function Days({ mode, t }: { mode: Mode; t: number }) {
  const m = data.modes[mode], i = Math.min(Math.floor(t), LAST), j = Math.min(i + 1, LAST), y = Math.round(t), year = data.years[y];
  const blend = (a: number, b: number) => a + (b - a) * (t - i), counted = (k: number) => m.bins[k].map((c) => (100 * c) / m.n[k]);
  // a density of 0.4 per σ puts 20% of the days in half a σ
  const now = m.kde[i].map((v, g) => blend(v, m.kde[j][g]) / 20), then = m.kde[0].map((v) => v / 20);
  const next = counted(j), days = counted(i).map((v, k) => blend(v, next[k])), first = counted(0);
  const hi = m.hi[y], lo = m.lo[y];
  return (
    <Quant h={560} legend={false} tip={(z) => `${signed(z - 0.25)} to ${signed(z + 0.25)} SD`}
      alt={`Daily ${mode} temperature in Central England in ${year}${tail(y) && ` ${tail(y)}`}, by how far each day ran from the normal for its date. ${fmt(part(m, y, 4, 7))}% of the ${m.n[y]} days ran warmer than normal and ${fmt(part(m, y, 0, 3))}% colder. The average day sat ${signed(m.mean[y], 2)} standard deviations from normal, against ${signed(m.mean[0], 2)} in ${FIRST}. The warmest day for its date was ${dlabel(hi[2])}, at ${fmt(hi[1], 1)} °C and ${signed(hi[0])} standard deviations.`}
      x={{ min: -4, max: 6, step: 1, minor: 2, title: "Gap to normal, standard deviations", fmt: (v) => signed(v, 0) }}
      panels={[
        {
          y: { min: 0, max: 32, step: 5, minor: 5, title: "Days in each half SD, %", unit: "%", digits: 1 },
          // the read-out's numbers; the marks are drawn over the bands below
          series: [{ name: String(year), line: false, mark: "none", pts: HALF.map((z, k) => [z, days[k]]) }, ...(y ? [{ name: String(FIRST), line: false, mark: "none" as const, tone: "mid" as const, pts: HALF.map((z, k): [number, number] => [z, first[k]]) }] : [])],
          draw: (X, Y) => {
            const d = (at: number[], v: (z: number) => number) => at.map((z, k) => `${k ? "L" : "M"}${X(z).toFixed(1)} ${Y(v(z)).toFixed(1)}`).join("");
            const seen = Z.filter((z) => z >= -4), roomy = X(1) - X(0) > 46;
            /** A year's mean with one SD either side: dashed and hollow for 2015, like its curve. */
            const span = (k: number, mu: number, sd: number, at: number, old: boolean) => (
              <g>
                <path className="bc-span" strokeDasharray={old ? "4 3" : undefined} d={`M${X(mu - sd)} ${Y(at)}H${X(mu + sd)}`} /><path className="bc-span" d={`M${X(mu - sd)} ${Y(at) - 5}v10M${X(mu + sd)} ${Y(at) - 5}v10`} />
                <path className="bc-span" strokeDasharray="1.5 3.5" d={`M${X(mu)} ${Y(at)}V${Y(0)}`} /><circle className={old ? "bc-old" : undefined} cx={X(mu)} cy={Y(at)} r={3.5} />
                <text className="qt-lab" x={X(mu + (old ? -sd : sd)) + (old ? -9 : 9)} y={Y(at) + 4} textAnchor={old ? "end" : "start"}>{`${data.years[k]}${roomy ? `: ${signed(m.mean[k], 2)} ± ${fmt(m.sd[k], 2)} SD` : ""}`}</text>
              </g>
            );
            /** The coldest or warmest day for its date, on two lines over its place on the axis and above everything near it. */
            const day = ([z, c, date]: Day, side: 1 | -1) => {
              const px = X(1) - X(0), way = z + (side * 48) / px < -4 || z + (side * 48) / px > 6 ? -side : side;
              // a dot is cleared a little further out than a curve, or it reads as this day's own marker
              const near = (zs: number[], v: number[], reach: number) => zs.map((at, k) => { const out = (at - z) * way * px; return out >= 0 && out <= reach ? v[k] : 0; });
              const top = Math.max(Y(24.4), Y(Math.max(...near(Z, now, 48), ...near(Z, y ? then : now, 48), ...near(HALF, days, 68))) - 10);   // and under the years' bars
              return (
                <g>
                  <path className="qt-lead" d={`M${X(z)} ${Y(0)}V${top - 23}`} /><path d={`M${X(z)} ${Y(0) - 7}l4 7h-8Z`} />
                  <text className="qt-lab" textAnchor={way > 0 ? "start" : "end"}><tspan x={X(z) + way * 5} y={top - 14}>{dlabel(date)}</tspan><tspan x={X(z) + way * 5} y={top}>{fmt(c, 1)} °C</tspan></text>
                </g>
              );
            };
            return (
              <>
                <g className="bc-bands">{CATS.map((c) => <path key={c.name} fill={c.color} d={`${d([c.lo, ...seen.filter((z) => z > c.lo && z < c.hi), c.hi], (z) => readAt(Z, now, z))}V${Y(0)}H${X(c.lo)}Z`} />)}</g>
                <path className="qt-line" stroke={TONE.ink} strokeDasharray="4 3" d={d(seen, (z) => readAt(Z, then, z))} /><path className="qt-line" stroke={TONE.ink} d={d(seen, (z) => readAt(Z, now, z))} />
                {HALF.map((z, k) => days[k] > 0 && <circle key={z} cx={X(z)} cy={Y(days[k])} r={2.6} fill={TONE.ink} />)}
                {y > 0 && span(0, m.mean[0], m.sd[0], 30, true)}{span(y, blend(m.mean[i], m.mean[j]), blend(m.sd[i], m.sd[j]), y ? 27.8 : 30, false)}
                {day(lo, -1)}{day(hi, 1)}
                {X(1) - X(0) > 40 && <><text className="bc-yr" x={X(5.85)} y={Y(20.5)} textAnchor="end">{year}</text><text x={X(5.85)} y={Y(20.5) + 18} textAnchor="end">{tail(y)}</text></>}
              </>
            );
          },
        },
        {
          share: 0.36, y: { min: -12, max: 12, step: 6, minor: 3, title: "Change, percentage points", unit: "points", digits: 1, fmt: (v) => signed(v, 0) },
          bars: [{ name: `Change since ${FIRST}`, w: 0.36, tone: "ink", pts: HALF.map((z, k) => [z, days[k] - first[k]]) }], rules: [{ y: 0, solid: true }, { x: -4, solid: true, text: `Change since ${FIRST}` }],
        },
      ]} />
  );
}

/** Every year's days by category, stacked from the warm end so the share warmer than normal reads off the axis, with the average gap in degrees underneath. */
const Years = memo(function Years({ mode, y }: { mode: Mode; y: number }) {
  const m = data.modes[mode], year = data.years[y], at = (v: (k: number) => number) => data.years.map((yr, k): [number, number] => [yr, v(k)]);
  const full = tail(LAST) ? LAST : LAST + 1, usual = mean(m.shift.slice(0, full)), both = y ? [0, y] : [0];
  const row = (name: string, v: (k: number) => string) => [name, ...both.map(v)];
  return (
    <Quant h={372} legend={false} tip={(yr) => `${yr} ${tail(data.years.indexOf(yr))}`}
      alt={`Share of days warmer than normal in each year: ${data.years.map((yr, k) => `${yr}, ${fmt(part(m, k, 4, 7))}%`).join("; ")}. The average day ran ${signed(m.shift[0], 2)} °C from normal in ${FIRST} and ${signed(m.shift[LAST], 2)} °C in ${data.years[LAST]} ${tail(LAST)}.`}
      x={{ min: FIRST - 0.7, max: data.years[LAST] + 0.7, step: 1, title: "Year", fmt: String }}
      panels={[
        {
          y: { min: 0, max: 115, step: 20, minor: 4, title: "Days in each band, %", unit: "%", digits: 0 },
          series: ([["Warmer than normal", 4, 7, "mark"], ["Normal", 3, 4, "pale"], ["Colder than normal", 0, 3, "mid"]] as const).map(([name, a, b, tone]) => ({ name, tone, line: false, mark: "none" as const, pts: at((k) => part(m, k, a, b)) })),
          draw: (X, Y) => (
            <>
              {data.years.map((yr, k) => {
                let base = 0;
                return [...CATS].reverse().map((c, q) => { const v = part(m, k, 6 - q, 7 - q), top = (base += v); return <rect key={c.name + yr} x={X(yr - 0.4)} width={X(yr + 0.4) - X(yr - 0.4)} y={Y(top)} height={Y(top - v) - Y(top)} fill={c.color} />; });
              })}
              {data.years.map((yr) => <rect key={yr} className={yr === year ? "bc-col on" : "bc-col"} x={X(yr - 0.4)} width={X(yr + 0.4) - X(yr - 0.4)} y={Y(100)} height={Y(0) - Y(100)} />)}
              <text className="qt-lab" x={Math.min(Math.max(X(year), X(FIRST - 0.7) + 78), X(data.years[LAST] + 0.7) - 78)} y={Y(100) - 7} textAnchor="middle">{`${fmt(part(m, y, 4, 7))}% warmer than normal`}</text>
            </>
          ),
        },
        {
          share: 0.5, y: { min: 0, max: 4, step: 1, minor: 2, title: "Gap to normal, °C", unit: "°C", digits: 2 },
          series: [{ name: "Average gap to normal", pts: at((k) => m.shift[k]) }, { name: `${year} gap`, quiet: true, line: false, tone: "mark", r: 5, pts: [[year, m.shift[y]]] }],
          rules: [{ y: usual, text: `Average, ${signed(usual)} °C`, low: true, end: true }],
          table: { head: ["", ...both.map((k) => String(data.years[k]))], rows: [
            row("Days counted", (k) => String(m.n[k])), row("Average gap to normal", (k) => `${signed(m.shift[k], 2)} °C`), row("Average gap, in SDs", (k) => `${signed(m.mean[k], 2)} SD`), row("Spread of the gaps", (k) => `${fmt(m.sd[k], 2)} SD`),
            row("Days warmer than normal", (k) => `${fmt(part(m, k, 4, 7))}%`), row("Days colder than normal", (k) => `${fmt(part(m, k, 0, 3))}%`), row("Days beyond ±2 SD", (k) => `${fmt(part(m, k, 0, 2) + part(m, k, 5, 7), 1)}%`),
          ] },
        },
      ]} />
  );
});

/** Daily temperature in Central England scored against its date's normal, one year at a time from 2015, playing through once. */
export default function BellFigure() {
  const [t, setT] = useState(0), [playing, setPlaying] = useState(false), [mode, setMode] = useState<Mode>("mean");
  const tRef = useRef(0), plot = useRef<HTMLDivElement>(null), y = Math.round(t);
  const seek = (v: number) => { tRef.current = v; setT(v); };

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    seek(still ? LAST : 0);
    if (still) return;
    // it starts when half the plot is on screen, so it hasn't finished before anyone scrolls to it
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPlaying(true); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(plot.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0, prev: number | null = null;
    const step = (ts: number) => {
      const dt = prev == null ? 0 : (ts - prev) / 1000;
      prev = ts;
      if (tRef.current >= LAST) { setPlaying(false); return; }
      seek(Math.min(LAST, tRef.current + dt * RATE));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const toggle = () => {
    if (playing) seek(Math.round(tRef.current)); else if (tRef.current >= LAST) seek(0);   // it rests on a whole year
    setPlaying(!playing);
  };

  return (
    <Box title="Daily Temperature Against the 1961 to 1990 Average">
      <div className="bc-bar">
        <div className="bc-controls">
          <button type="button" className="bc-play" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
            {playing ? <Pause strokeWidth={1.5} /> : <Play strokeWidth={1.5} />}
          </button>
          <Range max={LAST} value={y} onChange={(v) => { setPlaying(false); seek(v); }} aria-label="Year" aria-valuetext={String(data.years[y])} />
          <b className="bc-now" aria-hidden="true">{data.years[y]}</b>
        </div>
        <div className="bc-modes" role="group" aria-label="Daily temperature">
          {MODES.map((o) => (
            <button key={o.key} type="button" className={"chip" + (mode === o.key ? " on" : "")} aria-pressed={mode === o.key} onClick={() => setMode(o.key)}>{o.label}</button>
          ))}
        </div>
      </div>
      <ul className="qt-key" aria-hidden="true">
        {CATS.map((c, k) => <li key={c.name}><i className={k === 3 ? "bc-ring" : undefined} style={{ background: c.color }} />{c.name}</li>)}
        <li><svg width={10} height={12}><circle cx={5} cy={6} r={3} /></svg>Days in each half SD</li>
        <li><svg width={26} height={12}><path className="qt-line" stroke={TONE.ink} strokeDasharray="4 3" d="M0 6H26" /></svg>{FIRST}</li>
      </ul>
      <div className="bc-pair">
        <div ref={plot}><Days mode={mode} t={t} /></div>
        <Years mode={mode} y={y} />
      </div>
      <p className="qt-foot">Every day from 1 January {FIRST} to {END} in the Met Office's Central England series. Normal is the 1961 to 1990 average for the date, give or take 0.43 of a standard deviation (SD), which is the usual spread around it. The bars at the top are each year's average gap, give or take one SD. The curve smooths the dots, while the two dated labels are the coldest and warmest days for the time of year. The average gap in the last panel leaves out the unfinished year.</p>
    </Box>
  );
}
