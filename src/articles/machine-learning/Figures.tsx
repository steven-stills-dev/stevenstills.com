import { useState } from "react";
import Box from "../../components/Box";
import { DAYS } from "../../components/DayCloud";
import Quant, { type QSeries } from "../../components/charts/Quant";
import Slider from "../../components/charts/Slider";
import { fmt, signed } from "../../lib/format";
import { mean } from "../../lib/stats";
import data from "./data.json";
import "./machine-learning.css";

const pct = (v: number) => `${fmt(v, 1)}%`, gw = (v: number, d = 1) => `${fmt(v, d)} GW`;

const RULE = 14.2, FIRST = [1, 4, 8, 19, 23];   // the house's own switching point, and the days shown to begin with
const HOUSE = "M-8.5 8V-2L0 -9.5L8.5 -2V8Z";
/** The warmest day the heating was on and the coldest it was off: somewhere between the two is the rule. */
const doubt = (days: number[]) => [Math.max(...days.filter((d) => d < RULE)), Math.min(...days.filter((d) => d > RULE))];
const width = (days: number[]) => { const [on, off] = doubt(days); return off - on; };
const MIDDLE: [number, number][] = [[FIRST.length, width(FIRST)]];   // the worst that choosing the middle day every time can leave, down to one degree
for (let [n, left] = MIDDLE[0]; left > 1; ) MIDDLE.push([++n, left = Math.ceil(left / 2)]);

/** Show an imaginary house one more day and watch the stretch of temperatures the machine is unsure about close up. */
export function HeatingRule() {
  const [days, setDays] = useState(FIRST), [t, setT] = useState(13);
  const [on, off] = doubt(days), known = days.includes(t), clears = (d: number) => Math.max(0, Math.min(d - on, off - d));
  const level = (d: number) => (d <= on ? 2 : d >= off ? 0 : 1);
  return (
    <Box title="Possible Heating Switch-On Temperatures">
      <div className="mac-acts">
        <Slider label="Next day's temperature" min={0} max={25} value={t} onChange={setT} unit="°C" />
        <button type="button" className="chip on" aria-disabled={known} onClick={() => !known && setDays([...days, t])}>Add this day</button>
        <button type="button" className="chip" onClick={() => { setDays(FIRST); setT(13); }}>Start again</button>
      </div>
      <div className="mac-pair">
        <div>
          <ul className="qt-key" aria-hidden="true">
            {[["on", "Heating on"], ["", "Heating off"], ["next", "Next day"]].map(([k, name]) => <li key={name}><svg width={14} height={14} viewBox="-9.5 -10.5 19 19.5"><path className={`mac-house ${k}`} d={HOUSE} /></svg>{name}</li>)}
            <li><i className="mac-k" />On or off not known</li>
          </ul>
          <Quant h={420} legend={false} x={{ min: -1, max: 26, step: 5, minor: 5, title: "Outside temperature, °C", unit: "°C" }}
            alt={`A house at each of the ${days.length} days shown so far. The heating was on at ${on} °C and colder and off at ${off} °C and warmer, so the rule is somewhere in the ${off - on} °C between them. A panel underneath shows the least that each day would rule out: ${clears(t)} °C for a day at ${t} °C.`}
            foot="One imaginary house. The lower panel is the least a day would rule out, whichever way the heating turned out. A day outside the shaded stretch rules out nothing."
            panels={[
              { y: { min: -0.7, max: 2.7, step: 1, ticks: [[2, "On"], [0, "Off"]], title: "Heating" },
                series: [{ name: "Known", quiet: true, mark: "none", pts: [[-1, 2], [on, 2], [on, null], [off, 0], [26, 0]] }],
                draw: (X, Y) => {
                  const size = Math.min(1, (X(1) - X(0)) / 17), at = (d: number, y: number) => `translate(${X(d)} ${Y(y)}) scale(${size})`;
                  const fits = [`${off - on} °C unknown`, `${off - on} °C`].find((s) => 6 * s.length + 8 < X(off) - X(on));   // the longer label the box has room for, if any
                  return (
                    <>
                      <rect className="mac-gap" x={X(on)} y={Y(2)} width={X(off) - X(on)} height={Y(0) - Y(2)} />
                      <path className="qt-hair" d={`M${X(t)} ${Y(level(t))}V${Y(-0.7)}`} />
                      {days.map((d) => <path key={d} className={`mac-house${d < RULE ? " on" : ""}`} d={HOUSE} transform={at(d, d < RULE ? 2 : 0)} />)}
                      {!known && <path className="mac-house next" d={HOUSE} transform={at(t, level(t))} />}
                      <text className="qt-lab" x={X(on)} y={Y(2) - 18} textAnchor="middle">On at {on} °C</text><text className="qt-lab" style={{ strokeWidth: 8 }} x={X(off)} y={Y(0) + 27} textAnchor="middle">Off at {off} °C</text>
                      <text className="qt-lab mac-doubt" x={(X(on) + X(off)) / 2} y={Y(1.55)} textAnchor="middle">{fits}</text>
                    </>
                  );
                } },
              { share: 0.6, y: { min: 0, max: 6, step: 2, minor: 2, title: "Range ruled out, °C", unit: "°C", digits: 0 }, rules: [{ x: t, solid: true }],
                bars: [{ name: "Rules out at least", w: 0.7, tone: "mid", hot: (i) => i === t, pts: Array.from({ length: 26 }, (_, d) => [d, clears(d)]) }],
                draw: (X, Y) => off - on === 1 && <text className="qt-lab" style={{ strokeWidth: 8 }} x={X(-1) + 12} y={Y(6) + 22}>No whole degree left to try</text> },
            ]} />
        </div>
        <Quant h={300} x={{ min: FIRST.length - 0.4, max: Math.max(10, days.length) + 0.4, step: days.length > 14 ? 5 : 1, title: "Days shown to the machine", unit: "days" }}
          alt={`Range still unknown after each day shown: ${width(FIRST)} °C after ${FIRST.length} days and ${off - on} °C after ${days.length}. Choosing the middle day every time would leave at worst ${MIDDLE.slice(1).map(([n, left], i, all) => `${i && i === all.length - 1 ? "and " : ""}${left} °C after ${n}${i ? "" : " days"}`).join(", ").replace(/, and/, " and")}.`}
          foot="The dashed line is the widest range that choosing the middle day every time could leave."
          panels={[{ y: { min: 0, max: 12, step: 2, minor: 2, title: "Range still unknown, °C", unit: "°C", digits: 0 },
            series: [{ name: "Worst case, middle picked each time", tone: "mid", dash: true, mark: "ring", r: 3, pts: MIDDLE }, { name: "Days you picked", tone: "mark", r: 4, pts: days.slice(FIRST.length - 1).map((_, i) => [FIRST.length + i, width(days.slice(0, FIRST.length + i))]) }],
            table: { rows: [["Days shown", fmt(days.length)], ["Warmest day with heating on", `${on} °C`], ["Coldest day with heating off", `${off} °C`], ["Range still unknown", `${off - on} °C`], ["Next day rules out", clears(t) ? `${clears(t)} °C or more` : "0 °C"]] } }]} />
      </div>
      <p className="sr-only" aria-live="polite">{`Days shown ${days.length}. Heating goes on between ${on} and ${off} °C.`}</p>
    </Box>
  );
}

const { steps, test, bins, stats } = data;
const since = (n: number) => new Date(Date.UTC(2024, 9, 1 - n)).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const BACK = [...DAYS].reverse().map((d, i) => ({ ...d, n: i + 1 }));   // the history as the model is given it, from 30 September 2024 backwards
const COLDEST = BACK.map((d, i): [number, number] => [d.n, Math.min(...BACK.slice(0, i + 1).map((o) => o.temp))]);
const SEASONS: [string, number, number][] = [["Sep", 0, 30], ["Summer", 30, 122], ["Spring", 122, 214], ["Winter", 214, 305], ["Autumn", 305, 366]];
const [BEST, POOREST] = [1, -1].map((way) => steps.reduce((a, s) => (way * s.miss < way * a.miss ? s : a)));
const middle = (k: number) => 3 * k - 1.5, inBand = (days: { temp: number }[], k: number) => days.filter((d) => Math.floor((d.temp + 3) / 3) === k).length;

/** Add days of history to a model and see its idea of a working day, and its average error on the following year, change. */
export function MoreDays() {
  const [n, setN] = useState(150);
  const step = steps[n / 15 - 1], given = BACK.slice(0, n), seen = given.filter((d) => !d.off), temps = given.map((d) => d.temp), cold = Math.min(...temps), count = bins.map((_, k) => inBand(given, k));
  const tag = (X: (v: number) => number, Y: (v: number) => number, k: number, side: number, v: number, text: string) => <text key={`${k}${side}`} className="qt-lab" x={X(middle(k) + side)} y={Y(v) - 5} textAnchor="middle">{text}</text>;
  return (
    <Box title="Demand Forecast by Days of History">
      <Slider label="Days given to the model" min={15} max={360} step={15} value={n} onChange={setN} unit="days" />
      <div className="mac-pair">
        <Quant h={700} near="point" shade={[[-3, cold], [Math.max(...temps), 24]]} x={{ min: -3, max: 24, step: 3, minor: 3, title: "Average temperature, °C", unit: "°C", digits: 1 }}
          tip={(t, name, i) => (name === "Working day given to the model" ? `${seen[i].date}, ${fmt(t, 1)} °C` : `${fmt(t, 1)} °C`)}
          alt={`Working days, temperature against demand. With ${n} days of history, back to ${since(n)}, the coldest day the model has seen is ${fmt(cold, 1)} °C. It expects ${gw(step.line[1])} on a working day at 0 °C and ${gw(step.line[21])} at 20 °C. Underneath, its average error on the year after for every 3 °C of temperature, from ${pct(step.by[0])} on the coldest days to ${pct(step.by[8])} on the warmest, with how many days it has seen at each.`}
          foot="Markers are working days; the lower panels count every day. Demand is from NESO and temperature from Open-Meteo. The model hasn't seen the shaded temperatures. Orange bars are 3 °C stretches where it has no day at all. MAE is the average size of an error and MAPE the same as a share of demand; bias is demand minus forecast; R² is the share of demand's ups and downs explained. An R² under 0 means the year's average would have done better."
          panels={[
            { y: { min: 20, max: 42, step: 5, minor: 5, title: "Average demand, GW", unit: "GW", digits: 1 }, rules: [{ x: cold, text: `Coldest given, ${fmt(cold, 1)} °C`, low: true }],
              series: [
                { name: "Working day, year after", line: false, tone: "mid", mark: "ring", r: 2.6, pts: test.temp.map((t, i) => [t, test.gw[i]]) },
                { name: "Working day given to the model", line: false, r: 2.6, pts: seen.map((d) => [d.temp, d.gw]) },
                { name: "Forecast", tone: "mark", mark: "none", pts: data.grid.map((t, i) => [t, step.line[i]]) },
              ],
              table: { at: "tr", rows: [["MAPE, year after", pct(step.miss)], ["MAE", gw(step.mae, 2)], ["Bias", `${signed(step.bias, 2)} GW`], ["R²", fmt(step.r2, 2)], ["Average January demand, forecast", gw(step.jan)], ["Average January demand, actual", gw(data.january)]] } },
            { share: 0.36, y: { min: 0, max: 35, step: 10, minor: 5, title: "Average error, % of demand", unit: "%", digits: 1 }, bars: [{ w: 2.7, tone: "mid", hot: (k) => !count[k], pts: step.by.map((v, k) => [middle(k), v]) }],
              draw: (X, Y) => step.by.map((v, k) => tag(X, Y, k, 0, v, X(3) - X(0) > 40 ? pct(v) : fmt(v))) },
            { share: 0.36, y: { min: 0, max: 100, step: 50, minor: 5, title: "Days in each 3 °C", unit: "days", digits: 0 }, bars: [{ name: "Days given to the model", w: 1.3, tone: "ink", pts: count.map((v, k) => [middle(k) - 0.7, v]) }, { name: "Days in the year after", w: 1.3, tone: "pale", pts: bins.map((v, k) => [middle(k) + 0.7, v]) }],
              draw: (X, Y) => X(3) - X(0) > 40 && bins.map((v, k) => [tag(X, Y, k, -0.7, count[k], fmt(count[k])), tag(X, Y, k, 0.7, v, fmt(v))]) },
          ]} />
        <Quant h={540} near="point" shade={[[30, 122], [214, 305]]} x={{ min: 0, max: 372, step: 90, minor: 6, title: "Days back from 30 September 2024", unit: "days" }}
          tip={(x, name) => (name.startsWith("Day") ? BACK[x - 1].date : `${x} days, back to ${since(x)}`)}
          alt={`Average error on the following year by days of history: ${[15, 150, 210, 270, 360].map((d) => `${pct(steps[d / 15 - 1].miss)} at ${d} days`).join(", ")}. It was worst at ${POOREST.n} days (${pct(POOREST.miss)}) and best at ${BEST.n} (${pct(BEST.miss)}). Repeating the same day last week misses by ${pct(data.rival)}. A panel underneath shows the temperature of each day of history: summer, then spring, then the winter where the cold days are.`}
          foot="At every marker a model was trained on that many days and marked on the 365 days from 1 October 2024. Shading marks the summer and winter it learned from. Demand is from NESO and temperature from Open-Meteo."
          panels={[
            { y: { min: 0, max: 10, step: 2, minor: 2, title: "Average error, % of demand", unit: "%", digits: 1 }, rules: [{ y: data.rival }, { x: n, solid: true }],
              series: [{ name: "Average error, year after", mark: "dot", pts: steps.map((s) => [s.n, s.miss]) }, { name: "now", quiet: true, line: false, tone: "mark", r: 5, pts: [[n, step.miss]] }],
              notes: [{ x: POOREST.n, y: POOREST.miss, text: `${POOREST.n} days: ${pct(POOREST.miss)}`, dx: 0, dy: -20 }, { x: BEST.n, y: BEST.miss, text: `${BEST.n} days: ${pct(BEST.miss)}`, dx: 0, dy: 28 }],
              draw: (X, Y) => <>
                {SEASONS.filter(([name, a, b]) => X(b) - X(a) > 6.6 * name.length + 3).map(([name, a, b]) => <text key={name} className="qt-lab" x={X((a + b) / 2)} y={Y(0) - 10} textAnchor="middle">{name}</text>)}
                {/* the longest name that stops short of the curve */}
                <text className="qt-lab" x={X(0) + 8} y={Y(data.rival) + 15}>{[`Repeating last week: ${pct(data.rival)}`, "Repeating last week", "Last week"].find((s) => 6 * s.length + 8 < X(225) - X(0))}</text>
              </> },
            { share: 0.5, y: { min: -5, max: 25, step: 10, minor: 5, title: "Temperature, °C", unit: "°C", digits: 1 }, rules: [{ x: n, solid: true }],
              series: [
                { name: "Day not given yet", line: false, tone: "pale", mark: "ring", r: 1.5, pts: BACK.slice(n).map((d) => [d.n, d.temp]) }, { name: "Day given to the model", line: false, r: 1.5, pts: given.map((d) => [d.n, d.temp]) },
                { name: "Coldest day so far", mark: "none", tone: "mid", pts: COLDEST },
              ],
              // here and not on the panel above, because this one is too low to hold it: it always goes under the plot and never over the season names
              table: { head: ["History", "Average error, % of demand"], rows: [...[15, 150, 270].map((d) => [`${d} days`, pct(steps[d / 15 - 1].miss)]), ["366 days", pct(data.avg[1])], ...data.longer.filter(([d]) => d > 700 && d !== 900).map(([d, v]) => [`${fmt(d)} days`, pct(v)]), ["Repeating last week", pct(data.rival)]] } },
          ]} />
      </div>
      <p className="sr-only" aria-live="polite">{`${n} days of history: average error on the year after ${pct(step.miss)}`}</p>
    </Box>
  );
}

const MONTHS: [number, string][] = [[0, "Oct"], [31, "Nov"], [61, "Dec"], [92, "Jan"], [123, "Feb"], [152, "Mar"], [183, "Apr"], [213, "May"], [244, "Jun"], [274, "Jul"], [305, "Aug"], [336, "Sep"]];
/** A year of days with what the model expected and what was used, laid over a leap year so both years share their dates. */
const YEARS = ([["Year it learned from", 2023, data.own, DAYS.map((d) => d.gw)], ["Year after", 2024, data.next.said, data.next.used]] as [string, number, number[], number[]][]).map(([name, start, said, used]) => {
  const days = said.map((s, i) => ({ x: i + (start === 2024 && i > 150 ? 1 : 0), said: s, used: used[i], miss: ((used[i] - s) / used[i]) * 100, day: new Date(Date.UTC(start, 9, 1 + i)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) }));
  const week = days.flatMap((d, i): [number, number][] => (i > 2 && i < days.length - 3 ? [[d.x, mean(days.slice(i - 3, i + 4).map((o) => o.miss))]] : []));
  const month = MONTHS.map(([from], k): [number, number] => { const to = MONTHS[k + 1]?.[0] ?? 366; return [(from + to) / 2 + 0.25, mean(days.filter((d) => d.x >= from && d.x < to).map((d) => Math.abs(d.miss)))]; });
  const spread = Array.from({ length: 40 }, (_, k): [number, number] => [k - 19.5, days.filter((d) => Math.floor(d.miss) === k - 20).length]);
  return { name, days, week, month, spread, low: days.reduce((a, d) => (d.miss < a.miss ? d : a)), high: days.reduce((a, d) => (d.miss > a.miss ? d : a)) };
});
const [OWN, NEXT] = YEARS, WORST = NEXT.low, sign = (v: number) => `${signed(v)}%`;
const ROWS: [string, (v: number) => string][] = [["Days", (v) => fmt(v)], ["Average error, MAPE", pct], ["Median error", pct], ["90th percentile error", pct], ["Days out by over 5%", (v) => fmt(v)], ["Bias", (v) => `${signed(+v.toFixed(2), 2)} GW`], ["RMSE", (v) => gw(v, 2)], ["R²", (v) => fmt(v, 2)]];

/** The same model marked on the year it learned from and on the one after: every day's error, each month's, and how they are spread. */
export function TwoYears() {
  const marks: Pick<QSeries, "tone" | "mark">[] = [{ tone: "mid", mark: "ring" }, { tone: "mid", mark: "dot" }];
  return (
    <Box title="Daily Forecast Error Over Two Years">
      <div className="mac-pair">
        <Quant h={640} near="point" x={{ min: 0, max: 366, step: 7, minor: 1, ticks: MONTHS, title: "October to September" }}
          tip={(x, name, i) => { const y = YEARS.find((o) => o.name === name) ?? NEXT; if (!Number.isInteger(x)) return `${MONTHS[i][1]}, average error`; const d = name === "worst" ? WORST : y.days[i]; return `${d.day}: expected ${gw(d.said)}, used ${gw(d.used)}`; }}
          alt={`The model's error on every day, first on the year it learned from, where the average size is ${pct(stats[0][1])} of demand, then on the year after, where it is ${pct(stats[1][1])}. The largest is ${WORST.day}, when the model expected ${gw(WORST.said)} and the country used ${gw(WORST.used)}, an error of ${fmt(-WORST.miss, 0)}%. A third panel shows the average size in each month of both years.`}
          foot="Demand is from NESO and temperature from Open-Meteo. The error is demand used minus demand expected, as a share of demand used, so a day under the line used less than the model expected. The grey bands are the average size of an error either side of zero."
          panels={[
            ...YEARS.map((y, k) => ({
              y: { min: -28, max: 28, step: 10, minor: 5, title: k ? "Error, year after, % of demand" : "Error, year learned from, % of demand", unit: "%", digits: 1, fmt: (v: number) => signed(v, 0) },
              bands: [{ tone: "mid" as const, fade: 0.2, pts: [[0, -stats[k][1], stats[k][1]], [366, -stats[k][1], stats[k][1]]] as [number, number, number][] }], rules: [{ y: 0, solid: true }],
              series: [
                { name: y.name, line: false, r: 1.8, fade: 0.8, ...marks[k], pts: y.days.map((d): [number, number] => [d.x, d.miss]) }, { name: "7-day average", mark: "none" as const, pts: y.week },
                ...(k ? [{ name: "worst", quiet: true, line: false, tone: "mark" as const, r: 4.5, pts: [[WORST.x, WORST.miss]] as [number, number][] }] : []),
              ],
              notes: [y.low, y.high].map((d, i) => ({ x: d.x, y: d.miss, text: `${d.day}: ${sign(d.miss)}`, dx: 14, dy: i ? -14 : 8 })),
            })),
            { share: 0.7, y: { min: 0, max: 8, step: 2, minor: 4, title: "Average error, % of demand", unit: "%", digits: 1 }, series: YEARS.map((y, k) => ({ name: y.name, r: 3, ...marks[k], pts: y.month })),
              notes: YEARS.map((y, k) => { const top = y.month.reduce((a, m) => (m[1] > a[1] ? m : a)); return { x: top[0], y: top[1], text: `${MONTHS[y.month.indexOf(top)][1]}: ${pct(top[1])}`, dx: 14, dy: k ? -14 : 0, wide: !k }; }) },
          ]} />
        <Quant h={400} x={{ min: -20, max: 20, step: 10, minor: 10, title: "Error, % of demand used", fmt: (v) => signed(v, 0) }} tip={(x) => `Days out by ${signed(x - 0.5, 0)} to ${signed(x + 0.5, 0)}%`}
          alt={`How the errors are spread. ${stats[0][4]} of the ${stats[0][0]} days it learned from were out by more than 5% of demand, against ${stats[1][4]} of the ${stats[1][0]} days in the year after.`}
          foot="Each bar is 1% of demand wide. Nine days in ten were out by less than the 90th percentile. Bias is the average error with its sign kept, RMSE is a typical error that counts big ones for more and R² is the share of demand's ups and downs explained."
          panels={YEARS.map((y, k) => ({
            y: { min: 0, max: 100, step: 25, minor: 5, title: k ? "Days, year after" : "Days, year learned from", digits: 0 }, rules: [{ x: 0, solid: true }, { x: -5 }, { x: 5 }],
            draw: (X, Y) => <text className="qt-lab" x={Math.min(X(5) + 6, X(20) - 104)} y={Y(100) + 17}>{stats[k][4]} days past ±5%</text>,
            bars: [{ name: y.name, w: 0.86, tone: k ? "mid" as const : "pale" as const, pts: y.spread }],
            table: k ? { head: ["", "Year learned from", "Year after"], rows: ROWS.map(([name, f], i) => [name, f(stats[0][i]), f(stats[1][i])]) } : undefined,
          }))} />
      </div>
    </Box>
  );
}
