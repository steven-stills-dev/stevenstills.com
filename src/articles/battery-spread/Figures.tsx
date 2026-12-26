import Box from "../../components/Box";
import Quant, { TONE, type QPanel } from "../../components/charts/Quant";
import { dlabel, fmt } from "../../lib/format";
import { mean, quantile, sum } from "../../lib/stats";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./battery-spread.css";

const { hours, swing, timer } = data, DAYS = swing.length;
const LO = Math.min(...hours), HI = Math.max(...hours), FILL = hours.indexOf(LO), EMPTY = hours.indexOf(HI), FULL = LO + data.gap;   // £/MWh: the timer's two prices, and the battery's top
const MOST = data.low.indexOf(Math.max(...data.low)), BIG = swing.indexOf(Math.max(...swing));
const pounds = (v: number, d = 0) => `${v < 0 ? "−" : ""}£${fmt(Math.abs(v), d)}`;
/** Pounds to the nearest 10p, as the article gives them. */
const gbp = (v: number) => pounds(Math.round(v * 10) / 10, 2);
const clock = (h: number) => `${String(h).padStart(2, "0")}:00`;
const date = (i: number) => dlabel(new Date(Date.UTC(2025, 0, 1 + i)).toISOString()).replace(" ", "\u00a0");
/** A name over its price, in whole pounds where there is no room for the pence. */
const label = (x: number, y: number, name: string, v: number, o: { cls?: string; start?: boolean; bare?: boolean; whole?: boolean } = {}) => (
  <text key={name + v} className={o.cls ?? "qt-lab"} y={y} textAnchor={o.start ? "start" : "middle"} style={o.bare ? { stroke: "none" } : undefined}><tspan x={x}>{name}</tspan><tspan x={x} dy={15}>{o.whole ? pounds(v) : gbp(v)}</tspan></text>
);

/** The days whose lowest or highest half hour fell in each hour, with the timer's own hour picked out and the commonest labelled where it isn't that one. */
const when = (end: number, word: "Low" | "High", days: number[], pick: number, tone: "ink" | "mid", most = pick): QPanel => ({
  share: 0.26, y: { min: 0, max: 60, step: 30, minor: 3, title: "No. of days", unit: `of ${DAYS}`, digits: 0 }, rules: [{ x: 24, solid: true }],
  bars: [{ name: `Days this hour was ${word.toLowerCase()}est`, tone, w: 0.7, pts: days.map((v, h) => [h + 0.5, v]), hot: (h) => h === pick }],
  draw: (X, Y) => {
    const x = X((24 + end) / 2), roomy = X(end) - X(24) > 110;
    return <g textAnchor="middle">
      <text className="qt-lab" y={Y(30) - 4}><tspan x={x}>{roomy ? `${word} at ` : "At "}{clock(pick)}</tspan><tspan x={x} dy={16}>{days[pick]} of {DAYS}{roomy && " days"}</tspan></text>
      {most !== pick && <text className="qt-lab" x={X(most + 0.5)} y={Y(days[most]) - 6}>{`${clock(most)}: ${days[most]} days`}</text>}
    </g>;
  },
});

const W = 20, FROM = -120, TO = 240;   // £/MWh: the width of a bin, and the first and last edges drawn
const bins = (v: number[]) => Array.from({ length: (TO - FROM) / W }, (_, i): [number, number] => { const lo = FROM + i * W; return [lo + W / 2, v.filter((d) => d >= lo && d < lo + W).length]; });
const past = (v: number[]) => v.filter((d) => d >= TO).length;
const without = (v: number[]) => (sum(v) - v[BIG]) / (DAYS - 1);
const STATS: [string, (v: number[]) => string][] = [
  ["Mean", (v) => gbp(mean(v))], ["Median", (v) => gbp(quantile(v, 0.5))], ["10th percentile", (v) => gbp(quantile(v, 0.1))], ["90th percentile", (v) => gbp(quantile(v, 0.9))],
  [`Largest, ${date(BIG)}`, (v) => gbp(v[BIG])], ["Days below zero", (v) => fmt(v.filter((d) => d < 0).length)],
];

/** The average day's price with its usual range and, on the same scale, a battery as tall as the average daily swing, then how each day's swing and the timer's catch were spread over the year. */
export default function Tide() {
  const [ref, { w }] = useSize<HTMLDivElement>(), end = w > 0 && w < 300 ? 41 : 33;   // the hours run on past midnight to leave the battery room beside them, and more of it on the smallest phones
  return (
    <Box title="Daily Swing in the GB Imbalance Price in 2025">
      <div ref={ref} />
      <Quant h={500} tip={(x) => `${clock(x - 0.5)} to ${clock(x + 0.5)}`}
        x={{ min: 0, max: end, step: 3, ticks: Array.from({ length: 9 }, (_, i) => [3 * i, clock(3 * i)]), title: "Hour of the day, UK time" }}
        alt={`The average imbalance price in each hour of the day in 2025. It is lowest, ${gbp(LO)} a megawatt hour, in the hour from ${clock(FILL)} and highest, ${gbp(HI)}, in the hour from ${clock(EMPTY)}. On the same scale stands a battery as tall as the average daily swing, ${gbp(data.gap)}. A timer that fills and empties it in those two hours takes ${gbp(HI - LO)} and leaves ${gbp(data.gap - HI + LO)}. Two panels below count the days whose lowest and highest half hour fell in each hour. The low fell most often in the hour from ${clock(MOST)}, on ${data.low[MOST]} of ${DAYS} days. It fell in the timer's filling hour on ${data.low[FILL]}. The high fell in its emptying hour on ${data.high[EMPTY]}.`}
        foot={`Elexon's imbalance price for every half hour of 2025, averaged by hour. The band holds eight days in ten. The timer fills from ${clock(FILL)} and empties from ${clock(EMPTY)}, for an hour each. On ${data.first} days the high came before the low.`}
        panels={[
          { y: { min: -20, max: 240, step: 50, minor: 5, title: "Imbalance price, £/MWh", unit: "£/MWh", digits: 1 },
            bands: [{ name: "10th to 90th percentile", tone: "mid", fade: 0.2, pts: hours.map((_, h) => [h + 0.5, data.p10[h], data.p90[h]]) }],
            rules: [{ y: 0, solid: true }, { x: 24, solid: true }],
            series: [{ name: "Average price", pts: hours.map((v, h) => [h + 0.5, v]) }],
            bars: [{ name: "Battery on a timer", tone: "mark", w: 0, pts: [], quiet: true }],   // for the key
            draw: (X, Y) => {
              const a = X(24 + 0.155 * (end - 24)), b = X(24 + 0.845 * (end - 24)), mid = (a + b) / 2, fill = X(FILL + 0.5), empty = X(EMPTY + 0.5);
              return <>
                <path className="qt-rule" strokeDasharray="4 3" d={`M${fill} ${Y(LO)}H${a}M${empty} ${Y(HI)}H${a}`} />
                <rect x={a} y={Y(HI)} width={b - a} height={Y(LO) - Y(HI)} fill={TONE.mark} />
                <path className="qt-line" stroke={TONE.ink} d={`M${a} ${Y(LO)}V${Y(FULL)}H${b}V${Y(LO)}ZM${mid - 11} ${Y(FULL)}v-6h22v6`} />
                <circle className="qt-pin" cx={fill} cy={Y(LO)} r={4} /><circle className="qt-pin" cx={empty} cy={Y(HI)} r={4} />
                {label(mid, Y(FULL) - 28, b - a < 60 ? "Swing" : "Daily swing", data.gap)}
                {label(mid, (Y(FULL) + Y(HI)) / 2 - 3, "Rest", data.gap - HI + LO)}
                {label(mid, (Y(HI) + Y(LO)) / 2 - 3, "Timer", HI - LO, { cls: "qt-tag" })}
                {label(Math.max(fill, X(0) + 42), Y(LO) + 22, `Fills, ${clock(FILL)}`, LO, { bare: true })}
                {label(Math.min(empty, X(24) - 46), Y(HI) - 27, `Empties, ${clock(EMPTY)}`, HI, { bare: true })}
              </>;
            } },
          when(end, "Low", data.low, FILL, "ink", MOST),
          when(end, "High", data.high, EMPTY, "mid"),
        ]} />
      <div className="bs-pair">
        <Quant h={262} tip={(x) => `${pounds(x - W / 2)} to ${pounds(x + W / 2)}`}
          x={{ min: FROM, max: TO, step: 100, minor: 5, title: "Price difference, £/MWh" }}
          alt={`How the ${DAYS} days of 2025 were spread, in days for every £${W}. The daily swing had a mean of ${gbp(mean(swing))} a megawatt hour, with most days between ${gbp(quantile(swing, 0.1))} and ${gbp(quantile(swing, 0.9))}. The timer's price difference had a mean of ${gbp(mean(timer))} a megawatt hour and was below zero on ${timer.filter((v) => v < 0).length} days.`}
          panels={[{
            y: { min: 0, max: 100, step: 20, minor: 2, title: `Days in each £${W}/MWh step`, unit: `of ${DAYS}`, digits: 0 },
            bars: [{ name: "Daily swing, highest less lowest", tone: "mid", w: W * 0.86, pts: bins(swing) }], series: [{ name: `Timer, ${clock(EMPTY)} less ${clock(FILL)}`, tone: "mark", pts: bins(timer) }],
            rules: [{ x: 0, solid: true }, { x: mean(timer) }, { x: mean(swing) }],
            draw: (X, Y) => [timer, swing].map((v, k) => label(X(mean(v)) + 3 + 3 * k, Y(100) + 17, "Mean", mean(v), { start: true, whole: X(mean(swing)) - X(mean(timer)) < 44 })),
          }]} />
        <div className="qt">
          <table className="qt-table under">
            <thead><tr>{[`£/MWh, ${DAYS} days`, "Daily swing", "Timer"].map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>{STATS.map(([name, f]) => <tr key={name}><th scope="row">{name}</th><td>{f(swing)}</td><td>{f(timer)}</td></tr>)}</tbody>
          </table>
          <p className="qt-foot">The daily swing is a day's highest half hour less its lowest. The timer's figure is the day's price from {clock(EMPTY)} less its price from {clock(FILL)}. Past £{TO}, off the scale, the swing had {past(swing)} days and the timer {past(timer)}. Without {date(BIG)} the means are {gbp(without(swing))} and {gbp(without(timer))} a MWh.</p>
        </div>
      </div>
    </Box>
  );
}
