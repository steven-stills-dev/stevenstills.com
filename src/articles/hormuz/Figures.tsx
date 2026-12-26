import Box from "../../components/Box";
import Quant, { type Axis, type QSeries } from "../../components/charts/Quant";
import { dlabel, fmt } from "../../lib/format";
import { mean, quantile, sd } from "../../lib/stats";
import data from "./data.json";

/* Daily from 1 February (day 0) to 16 April 2026 (day 74). The strikes on Iran began on day 27, 28 February. */
const { sap: GAS, tankers: SHIPS, history: PAST } = data;
const EVENT = 27, LAST = GAS.length - 1, WIN = 14;
const day = (i: number) => dlabel(new Date(Date.UTC(2026, 1, 1 + i)).toISOString().slice(0, 10));
const p = (v: number, d = 1) => `${fmt(v, d)}p`, plus = (v: number) => (v > 0 ? "+" : "") + p(v), pc = (v: number, d = 0) => `${fmt(v, d)}%`;
const pts = (v: number[], from = 0) => v.map((y, i): [number, number] => [from + i, y]);
const at = (v: number[], f: (...n: number[]) => number) => v.indexOf(f(...v));
const cut = (v: number[], n: number) => [v.slice(0, n), v.slice(n)];

const MOVES = GAS.slice(1).map((v, i) => v - GAS[i]);   // the first is the change on 2 February, day 1
const [gas0, gas1] = cut(GAS, EVENT), [move0, move1] = cut(MOVES, EVENT - 1), [pct0, pct1] = cut(MOVES.map((m, i) => (100 * m) / GAS[i]), EVENT - 1);
const row = (name: string, f: (v: number[]) => string, a: number[], b: number[]) => [name, f(a), f(b)];

const TIME: Axis = { min: -1, max: LAST + 1, step: 7, minor: 1, ticks: GAS.flatMap((_, i): [number, string][] => (i % 14 ? [] : [[i, day(i)]])), title: "Date, 2026" };
/** Whether a week is wide enough for a long label. Where it isn't, the table under the plot says the same. */
const roomy = (X: (v: number) => number, px = 60) => X(7) - X(0) > px;
const STRIKES = { x: EVENT, text: `${day(EVENT)}: strikes on Iran` };
/** A period's average as a dashed line across the days it covers. */
const level = (v: number[], from: number): QSeries => ({ name: `average ${from}`, quiet: true, dash: true, mark: "none", pts: [[from, mean(v)], [from + v.length - 1, mean(v)]] });

const TOP = at(GAS, Math.max), LOW = at(GAS, Math.min), UP = at(MOVES, Math.max), DOWN = at(MOVES, Math.min);
const usual = MOVES.flatMap((_, i): [number, number, number][] => { const s = i + 1 < WIN ? 0 : sd(MOVES.slice(i + 1 - WIN, i + 1)); return s ? [[i + 1, -s, s]] : []; });

export function GasPrice() {
  return (
    <Box title="System Average Price of Gas">
      <Quant h={560} x={TIME} tip={day}
        alt={`Daily from 1 February to 16 April 2026. The price averaged ${p(mean(gas0))} a therm up to 27 February, with a low of ${p(GAS[LOW])} on ${day(LOW)}. It averaged ${p(mean(gas1))} from 28 February, with a high of ${p(GAS[TOP])} on ${day(TOP)}. It was ${p(GAS[LAST])} on 16 April. The largest daily changes were a rise of ${p(MOVES[UP])} on ${day(UP + 1)} and a fall of ${p(-MOVES[DOWN])} on ${day(DOWN + 1)}.`}
        foot={`${GAS.length} daily ONS prices to ${day(LAST)}, in pence (p) a therm. A change is the price minus the day before's. SD is the standard deviation, the usual size of a change. The band takes the latest ${WIN} changes.`}
        panels={[
          { y: { min: 60, max: 180, step: 20, minor: 4, title: "Price, p/therm", unit: "p/therm", digits: 1 },
            series: [{ name: "Price", tone: "ink", pts: pts(GAS), tag: true }, level(gas0, 0), level(gas1, EVENT)],
            rules: [STRIKES],
            notes: [{ x: TOP, y: GAS[TOP], text: `${day(TOP)}: ${p(GAS[TOP])}`, dx: 22, dy: -14 }, { x: LOW, y: GAS[LOW], text: `${day(LOW)}: ${p(GAS[LOW])}`, dx: -20, dy: 18 }],
            draw: (X, Y) => roomy(X) && <><text className="qt-lab" x={X(9.4)} y={Y(mean(gas0)) - 6}>Average {p(mean(gas0))}</text><text className="qt-lab" x={X(46)} y={Y(mean(gas1)) + 16}>Average {p(mean(gas1))}</text></>,
            table: { at: "tl", head: ["", "To 27 Feb", "From 28 Feb"], rows: [
              row("Days", (v) => fmt(v.length), gas0, gas1), row("Average", (v) => p(mean(v)), gas0, gas1), row("Lowest", (v) => p(Math.min(...v)), gas0, gas1), row("Highest", (v) => p(Math.max(...v)), gas0, gas1),
              row("SD of change", (v) => p(sd(v)), move0, move1), row("SD of % change", (v) => pc(sd(v), 1), pct0, pct1),
            ] } },
          { share: 0.55, y: { min: -50, max: 50, step: 20, minor: 4, title: "Daily change, p/therm", unit: "p/therm", digits: 1, fmt: (v) => (v > 0 ? "+" : "") + fmt(v) },
            bands: [{ name: `±1 SD, latest ${WIN} changes`, pts: usual, tone: "mid", fade: 0.22 }], rules: [{ y: 0, solid: true }, { x: EVENT }],
            bars: [{ name: "Change of 5p or less", tone: "mid", w: 0.7, pts: pts(MOVES, 1).filter((q) => Math.abs(q[1]) <= 5) }, { name: "Change of more than 5p", tone: "mark", w: 0.7, pts: pts(MOVES, 1).filter((q) => Math.abs(q[1]) > 5) }],
            notes: [{ x: UP + 1, y: MOVES[UP], text: `${day(UP + 1)}: ${plus(MOVES[UP])}`, dx: 20, dy: -2 }, { x: DOWN + 1, y: MOVES[DOWN], text: `${day(DOWN + 1)}: ${plus(MOVES[DOWN])}`, dx: 0, dy: 2 }] },
        ]} />
    </Box>
  );
}

/** A period's moves by size, smallest first, each with the share of days that moved at least that much. */
const ranked = (moves: number[], from: number) => moves.map((m, i) => ({ m, size: Math.abs(m), on: from + i })).sort((a, b) => a.size - b.size).map((d, i, all) => ({ ...d, share: (100 * (all.length - i)) / all.length }));
const BEFORE = "Each day, 2 to 27 February", SINCE = "Each day, 28 February to 16 April";
const PERIODS = [{ name: BEFORE, tone: "ink", mark: "box", days: ranked(move0, 1) }, { name: SINCE, tone: "mark", mark: "dot", days: ranked(move1, EVENT) }] as const;
const sizes = PERIODS.map((d) => d.days.map((m) => m.size));
/** The size nine days in ten stayed within, read where the staircase crosses 10%. */
const p90 = (v: number[]) => v[Math.ceil(0.9 * v.length) - 1];
const over = (v: number[]) => (100 * v.filter((s) => Math.abs(s) > 5).length) / v.length;
const med = sizes.map((v) => quantile(v, 0.5)), far = sizes.map(p90);

export function MoveSizes() {
  return (
    <Box title="Size of Daily Gas Price Moves" className="hz-moves">
      <Quant h={560} near="point" x={{ min: 0, max: 35, step: 5, minor: 5, title: "Size of the move, p/therm", unit: "p/therm", digits: 1 }}
        tip={(_, name, i) => { const d = (name === BEFORE ? PERIODS[0] : PERIODS[1]).days[i]; return `${day(d.on)}: ${plus(d.m)}`; }}
        alt={`The share of days that moved by at least each amount. Up to 27 February half of the ${sizes[0].length} moves were under ${p(med[0])} a therm, ${pc(over(sizes[0]))} were above 5p and the largest was ${p(Math.max(...sizes[0]))}. From 28 February half of the ${sizes[1].length} moves were under ${p(med[1])}, ${pc(over(sizes[1]))} were above 5p and the largest was ${p(Math.max(...sizes[1]))}. Of all ${fmt(PAST.n)} moves from January 2018 to 27 February 2026, ${pc(PAST.over5)} were above 5p.`}
        foot="Every marker is one day's change in the System Average Price, up or down, in pence (p) a therm. The 90th percentile is the size nine days in ten stayed within. The last two rows take each move as a share of the price the day before."
        panels={[
          { y: { min: 0, max: 104, step: 25, minor: 5, title: "Share of days with a move of at least this size, %", unit: "%", digits: 0 },
            series: [{ name: "All days, January 2018 to 27 February 2026", tone: "mid", dash: true, mark: "none", pts: PAST.size.map((s, i): [number, number] => [s, PAST.share[i]]) },
              ...PERIODS.flatMap(({ name, tone, mark, days }): QSeries[] => [
                { name: `${name} line`, quiet: true, tone, mark: "none", pts: [[0, 100], ...days.flatMap((d): [number, number][] => [[d.size, d.share], [d.size, d.share - 100 / days.length]])] },
                { name, tone, mark, line: false, r: 2.8, pts: days.map((d) => [d.size, d.share]) },
              ])],
            rules: [{ y: 50, text: "Median", end: true, low: true }, { y: 10, text: "90th percentile", end: true }, { x: 5, text: "5p" }],
            draw: (X, Y) => ([[med, 50], [far, 10]] as [number[], number][]).flatMap(([v, y]) => v.map((x, k) => (
              <g key={x}>
                <circle className="qt-pin" cx={X(x)} cy={Y(y)} r={4} />
                {(k > 0 || X(5) - X(0) > 50) && <text className="qt-lab" x={X(x) + (k ? 8 : -6)} y={Y(y) + (k ? (y === 10 && X(5) - X(0) < 50 ? -22 : -8) : 17)} textAnchor={k ? "start" : "end"}>{p(x)}</text>}
              </g>
            ))),
            table: { at: "tr", head: ["Daily moves", "2018 to Feb 2026", "2–27 Feb", "From 28 Feb"], rows: [
              ["Days", fmt(PAST.n), ...sizes.map((v) => fmt(v.length))], ["Median", p(PAST.median), ...med.map((v) => p(v))], ["90th percentile", p(PAST.p90), ...far.map((v) => p(v))],
              ["Largest", p(PAST.max), ...sizes.map((v) => p(Math.max(...v)))], ["Days above 5p", pc(PAST.over5), ...sizes.map((v) => pc(over(v)))], ["Days above 5%", pc(PAST.over5Pct), ...[pct0, pct1].map((v) => pc(over(v)))], ["Median, %", pc(PAST.medianPct, 1), ...[pct0, pct1].map((v) => pc(quantile(v.map(Math.abs), 0.5), 1))],
            ] } },
          { share: 0.28, y: { min: 0, max: 10, step: 5, minor: 5, title: "Days per 1p step", unit: "days" },
            bars: PERIODS.map(({ name, tone }, k) => ({ name, tone, quiet: true, w: 0.36, pts: Array.from({ length: 35 }, (_, b): [number, number] => [b + 0.31 + 0.38 * k, sizes[k].filter((s) => Math.floor(s) === b).length]) })) },
        ]} />
    </Box>
  );
}

const [ships0, ships1] = cut(SHIPS, EVENT + 1), MOST = at(SHIPS, Math.max);   // 36 tankers still crossed on 28 February
const week = SHIPS.flatMap((_, i): [number, number][] => (i < 6 ? [] : [[i, mean(SHIPS.slice(i - 6, i + 1))]]));

export function Transits() {
  const average: QSeries = { name: "7-day average", tone: "mark", mark: "none", pts: week }, days = pts(SHIPS);
  return (
    <Box title="Daily Tanker Transits Through the Strait of Hormuz">
      <Quant h={560} x={TIME} tip={day}
        alt={`Tankers a day through the strait, 1 February to 16 April 2026. February averaged ${fmt(mean(ships0), 1)} a day, between ${Math.min(...ships0)} and ${Math.max(...ships0)}. The count fell from ${SHIPS[EVENT]} on 28 February to ${SHIPS[EVENT + 1]} on 1 March and from then averaged ${fmt(mean(ships1), 1)} a day, with none at all on ${ships1.filter((v) => !v).length} of ${ships1.length} days.`}
        foot="Counts from IMF PortWatch, approximate because ships with transponders off are missed. The strikes on Iran began on 28 February, when 36 tankers still crossed, so that day is counted with February. Each 7-day average covers the day and the six before it. SD is the standard deviation, a day's usual distance from the average."
        panels={[
          { y: { min: 0, max: 80, step: 20, minor: 4, title: "Tankers a day", digits: 0 },
            series: [{ name: "Tankers", tone: "ink", pts: days, tag: true }, average, level(ships0, 0), level(ships1, EVENT + 1)],
            rules: [STRIKES],
            notes: [{ x: MOST, y: SHIPS[MOST], text: `${day(MOST)}: ${SHIPS[MOST]}`, dx: -22, dy: -10 }, { x: EVENT, y: SHIPS[EVENT], text: `${day(EVENT)}: ${SHIPS[EVENT]}`, dx: 20, dy: -8 }, { x: EVENT + 1, y: SHIPS[EVENT + 1], text: `${day(EVENT + 1)}: ${SHIPS[EVENT + 1]}`, dx: -22, dy: -14 }],
            draw: (X, Y) => roomy(X) && <><text className="qt-lab" x={X(1.4)} y={Y(mean(ships0)) - 6}>Average {fmt(mean(ships0), 1)}</text><text className="qt-lab" x={X(38)} y={Y(mean(ships1)) - 12}>Average {fmt(mean(ships1), 1)}</text></>,
            table: { at: "tr", head: ["Tankers a day", "February", "1 Mar–16 Apr"], rows: [
              row("Days", (v) => fmt(v.length), ships0, ships1), row("Average", (v) => fmt(mean(v), 1), ships0, ships1), row("Median", (v) => fmt(quantile(v, 0.5), 1), ships0, ships1), row("SD", (v) => fmt(sd(v), 1), ships0, ships1),
              row("Lowest", (v) => fmt(Math.min(...v)), ships0, ships1), row("Highest", (v) => fmt(Math.max(...v)), ships0, ships1), row("Days with none", (v) => fmt(v.filter((n) => !n).length), ships0, ships1),
            ] } },
          { share: 0.4, y: { min: 0, max: 6, step: 2, minor: 2, title: "Tankers a day, 0 to 6", digits: 1 },
            bands: [{ pts: [[-1, 0, 6], [EVENT + 0.5, 0, 6]], tone: "mid", fade: 0.2 }],
            bars: [{ name: "Tankers", quiet: true, tone: "mid", w: 0.7, pts: days.slice(EVENT + 1) }], series: [{ ...average, quiet: true, tag: true }], rules: [{ x: EVENT }],
            draw: (X, Y) => <text className="qt-lab" x={X(EVENT / 2)} y={Y(3) + 4} textAnchor="middle">{roomy(X, 40) && "February: "}{Math.min(...ships0)} to {Math.max(...ships0)}{roomy(X, 40) && " a day"}{roomy(X, 66) && ", above this scale"}</text> },
        ]} />
    </Box>
  );
}
