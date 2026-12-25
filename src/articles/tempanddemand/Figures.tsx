import Box from "../../components/Box";
import Quant from "../../components/charts/Quant";
import { dlabel, fmt, MON, signed } from "../../lib/format";
import { corr, mae, mean, quantile, r2, rmse, sd, sum } from "../../lib/stats";
import { data, END } from "./BellCurve";

/** Every day since 1 January 2015, with none missing: its average temperature in °C and the gas the local networks carried in GWh. */
const DAYS = data.scatter.flatMap((g) => g.points.map(([t, gwh], i) => ({ t, gwh, year: +g.name, date: new Date(Date.UTC(+g.name, 0, 1 + i)).toISOString().slice(0, 10) })));
type Day = (typeof DAYS)[number];
const dated = (d: Day) => `${dlabel(d.date)} ${d.year}`, most = (of: (d: Day) => number) => DAYS.reduce((a, d) => (of(d) > of(a) ? d : a));

/** A straight line through demand on the days colder than 14 °C, the ones that need heating. */
function heating(days: Day[]) {
  const cold = days.filter((d) => d.t < 14), t = cold.map((d) => d.t), g = cold.map((d) => d.gwh), slope = (corr(t, g) * sd(g)) / sd(t), level = mean(g) - slope * mean(t);
  const at = (v: number) => level + slope * v, miss = cold.map((d) => d.gwh - at(d.t));
  return { at, slope, r2: r2(g, miss), rmse: rmse(miss) };
}
/** Days and average demand in each 2 °C, by the middle of the 2 °C. */
const steps = (days: Day[]) => Array.from({ length: 17 }, (_, k) => 2 * k - 5).map((mid) => { const g = days.filter((d) => Math.floor(d.t / 2) * 2 + 1 === mid).map((d) => d.gwh); return { mid, n: g.length, gwh: g.length ? mean(g) : 0 }; });
const period = (from: number, to: number) => {
  const days = DAYS.filter((d) => d.year >= from && d.year <= to), warm = days.filter((d) => d.t >= 19);
  return { name: `${from} to ${to}`, years: to - from + 1, days, steps: steps(days), fit: heating(days), avg: mean(days.map((d) => d.gwh)), floor: mean(warm.map((d) => d.gwh)) };
};
const OLD = period(2015, 2017), NOW = period(2022, 2025), OTHER = DAYS.filter((d) => !OLD.days.includes(d) && !NOW.days.includes(d));
const ENOUGH = 10;   // days in both periods before an average is worth comparing
const CHANGE = OLD.steps.map((o, k) => ({ mid: o.mid, v: NOW.steps[k].gwh - o.gwh, ok: o.n >= ENOUGH && NOW.steps[k].n >= ENOUGH })).filter((c) => c.ok);
const at5 = (p: typeof OLD) => p.steps.find((s) => s.mid === 5)!;
/** Demand less the average of every day in the same 1 °C, so a mild year isn't mistaken for a frugal one. */
const same = new Map<number, number>();
for (const b of new Set(DAYS.map((d) => Math.floor(d.t)))) same.set(b, mean(DAYS.filter((d) => Math.floor(d.t) === b).map((d) => d.gwh)));
const YEARS = data.years.filter((y) => y < +data.last.slice(0, 4)).map((year) => { const d = DAYS.filter((v) => v.year === year); return { year, avg: mean(d.map((v) => v.gwh)), gap: mean(d.map((v) => v.gwh - same.get(Math.floor(v.t))!)) }; });

/** Gas demand against temperature, a dot a day, and how much less gas the same temperature now takes. */
export function DemandCloud() {
  const top = most((d) => d.gwh), hot = most((d) => d.t), few = most((d) => -d.gwh), drop = CHANGE.map((c) => -c.v), before = YEARS.filter((y) => y.year < 2022), since = YEARS.filter((y) => y.year >= 2022);
  const dots = (days: Day[]) => days.map((d): [number, number] => [d.t, d.gwh]), averages = (p: typeof OLD) => p.steps.filter((s) => s.n >= ENOUGH).map((s): [number, number] => [s.mid, s.gwh]);
  const row = (name: string, v: (p: typeof OLD) => string) => [name, v(OLD), v(NOW)], span = (v: number[]) => `${fmt(Math.min(...v))} to ${fmt(Math.max(...v))}`;
  return (
    <Box title="Gas Demand Against Temperature" className="bc-tight">
      <div className="bc-pair">
        <Quant h={640} near="point" x={{ min: -5, max: 30, step: 5, minor: 5, title: "Day's average temperature, °C", unit: "°C", digits: 1 }}
          tip={(t, name, i) => (name.startsWith("Average") ? `${fmt(t - 1)} to ${fmt(t + 1)} °C, ${name.slice(9)}` : `${dated((name === OLD.name ? OLD.days : name === NOW.name ? NOW.days : OTHER)[i])}, ${fmt(t, 1)} °C`)}
          alt={`A dot for each of the ${fmt(DAYS.length)} days from 1 January 2015 to ${END}. In ${NOW.name} demand averages ${NOW.steps.filter((s) => [1, 11, 21].includes(s.mid)).map((s) => `${fmt(s.gwh)} GWh on days of ${s.mid - 1} to ${s.mid + 1} °C`).join(", ")}. It falls by ${fmt(-NOW.fit.slope)} GWh a day for each degree up to 14 °C and levels off at ${fmt(NOW.floor)} GWh from 19 °C. In every 2 °C with enough days to compare, ${NOW.name} sits below ${OLD.name}, by ${span(drop)} GWh a day.`}
          panels={[
            {
              y: { min: 0, max: 4200, step: 1000, minor: 5, title: "Gas demand, GWh a day", unit: "GWh", digits: 0 },
              series: [
                { name: "Other years", line: false, tone: "pale", r: 1.4, fade: 0.55, pts: dots(OTHER) }, { name: OLD.name, line: false, tone: "mid", r: 1.4, fade: 0.7, pts: dots(OLD.days) }, { name: NOW.name, line: false, tone: "mark", r: 1.4, fade: 0.45, pts: dots(NOW.days) },
                { name: "Fit", quiet: true, dash: true, mark: "none", pts: [[-4.4, NOW.fit.at(-4.4)], [14, NOW.fit.at(14)], [14, null], [19, NOW.floor], [hot.t, NOW.floor]] },
                { name: `Average, ${OLD.name}`, mark: "square", r: 3.6, pts: averages(OLD) }, { name: `Average, ${NOW.name}`, tone: "mark", r: 3.6, pts: averages(NOW) },
              ],
              notes: [
                { x: top.t, y: top.gwh, text: `${dated(top)}: ${fmt(top.gwh)} GWh`, dx: 26, dy: 0 }, { x: hot.t, y: hot.gwh, text: `${dated(hot)}: ${fmt(hot.t, 1)} °C`, dx: 0, dy: -44, wide: true },
                { x: 9, y: NOW.fit.at(9), text: `${NOW.name}: ${fmt(NOW.fit.slope)} GWh a day per °C`, dx: 34, dy: -112, wide: true }, { x: few.t, y: few.gwh, text: `${dated(few)}: ${fmt(few.gwh)} GWh`, dx: -40, dy: 14, wide: true },
              ],
            },
            {
              share: 0.3, y: { min: -400, max: 0, step: 100, minor: 2, title: "Change, GWh a day", unit: "GWh", digits: 0 },
              bars: [{ w: 1.6, tone: "ink", hot: (i) => CHANGE[i].mid === 5, pts: CHANGE.map((c) => [c.mid, c.v]) }], notes: [{ x: 5, y: at5(NOW).gwh - at5(OLD).gwh, text: `${signed(at5(NOW).gwh - at5(OLD).gwh, 0)} GWh a day`, dx: 0, dy: 20 }],
              draw: (X, Y) => <text className="qt-lab" x={X(30) - 6} y={Y(-400) - 9} textAnchor="end">{X(30) - X(-5) > 215 ? `${NOW.name} against` : X(30) - X(-5) > 170 ? "Change since" : "Since"} {OLD.name}</text>,
            },
            {
              share: 0.26, y: { min: 0, max: 60, step: 20, minor: 2, title: "Days a year", digits: 0 },
              bars: [OLD, NOW].map((p, k) => ({ w: 0.8, tone: k ? "mark" as const : "mid" as const, pts: p.steps.map((s): [number, number] => [s.mid + (k ? 0.4 : -0.4), s.n / p.years]) })),
            },
          ]} />
        <Quant h={465} x={{ min: YEARS[0].year - 0.7, max: YEARS[YEARS.length - 1].year + 0.7, step: 1, title: "Year", fmt: String }} tip={(y) => String(y)}
          alt={`Average demand ran between ${span(before.map((y) => y.avg)).replace(" to ", " and ")} GWh a day in each year from 2015 to 2021 and between ${span(since.map((y) => y.avg)).replace(" to ", " and ")} from 2022 to 2025. Set against all days at the same temperature, the years to 2021 ran ${span(before.map((y) => y.gap))} GWh a day above average and the years since ${span(since.map((y) => -y.gap))} below.`}
          panels={[
            {
              y: { min: 1100, max: 1600, step: 100, minor: 4, title: "Demand, GWh a day", unit: "GWh a day", digits: 0 },
              series: [
                { name: "Average demand", mark: "square", r: 3, pts: YEARS.map((y) => [y.year, y.avg]) },
                { name: "Average, 2015 to 2021 and 2022 to 2025", dash: true, mark: "none", pts: [before, since].flatMap((g, k): [number, number | null][] => [...(k ? [[g[0].year - 0.5, null] as [number, null]] : []), ...g.map((y): [number, number] => [y.year, mean(g.map((v) => v.avg))])]) },
              ],
              draw: (X, Y) => [before, since].map((g, k) => { const v = mean(g.map((y) => y.avg)), b = X(g[g.length - 1].year); return <text key={v} className="qt-lab" x={k ? b + 8 : (X(g[0].year) + b) / 2} y={Y(v) + 34} textAnchor={k ? "end" : "middle"}>{fmt(v)} GWh a day</text>; }),
            },
            {
              y: { min: -150, max: 150, step: 50, minor: 2, title: "Gap to average, GWh a day", unit: "GWh a day", digits: 0, fmt: (v) => signed(v, 0) },
              bars: [{ name: "Gap to the average at the same temperature", w: 0.7, tone: "ink", hot: (i) => YEARS[i].year >= 2022, pts: YEARS.map((y) => [y.year, y.gap]) }], rules: [{ y: 0, solid: true }],
              table: { head: ["", OLD.name, NOW.name], rows: [
                row("Days", (p) => fmt(p.days.length)), row("Average demand", (p) => `${fmt(p.avg)} GWh a day`), row("Demand at 4 to 6 °C", (p) => `${fmt(at5(p).gwh)} GWh a day`), row("Demand at 19 °C and up", (p) => `${fmt(p.floor)} GWh a day`),
                row("Slope per °C", (p) => `${fmt(p.fit.slope)} GWh a day`), row("R² of the line", (p) => fmt(p.fit.r2, 2)), row("RMSE of the line", (p) => `${fmt(p.fit.rmse)} GWh a day`),
              ] },
            },
          ]} />
      </div>
      <p className="qt-foot">Each dot is a day from 1 January 2015 to {END}: gas leaving the national network for the local ones, against the Met Office's average temperature for Central England. The averages are for each 2 °C. The dashed line through the dots is a straight fit to {NOW.name} below 14 °C, then the average from 19 °C up. R² is the share of demand's ups and downs that fit explains, and RMSE its typical error. The gap compares each finished year with all days since 2015 in the same 1 °C. Differences are taken before rounding.</p>
    </Box>
  );
}

/* Gas years: day 0 is 1 October, and 29 February shares the place of the 28th. */
const DAY = 864e5, OCT = Date.UTC(2001, 9, 1);
const gasDay = (d: Date) => { const m = d.getUTCMonth(); return (Date.UTC(m > 8 ? 2001 : 2002, m, m === 1 ? Math.min(d.getUTCDate(), 28) : d.getUTCDate()) - OCT) / DAY; };
const gasDate = (i: number, start: number) => { const d = new Date(OCT + i * DAY), m = d.getUTCMonth(); return `${d.getUTCDate()} ${MON[m]} ${m > 8 ? start : start + 1}`; };
const MONTHS = [9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8].map((m): [number, string] => [gasDay(new Date(Date.UTC(2001, m, 1))), MON[m]]), monthEnd = (k: number) => MONTHS[k + 1]?.[0] ?? 365;
/** A year of values as points, by day of the gas year. */
const line = (v: (number | null)[]) => v.map((y, i): [number, number | null] => [i, y]);
const YEAR_AXIS = { min: 0, max: 364, step: 14, minor: 1, ticks: MONTHS, title: "Gas year, from 1 October" }, SPRING: [number, number] = [MONTHS[5][0], MONTHS[8][0]];

/** The composite weather variable on every day it was published since the seasonal normal last changed, in October 2022, and its gap to that normal. */
const WEATHER = data.cwvDays.actual.flatMap((v, k) => {
  const d = new Date(Date.parse(data.cwvDays.from) + k * DAY), m = d.getUTCMonth(), start = d.getUTCFullYear() - (m < 9 ? 1 : 0), i = gasDay(d);
  return v == null || start < 2022 ? [] : [{ start, i, m, v, gap: v - data.cwvYears.normal[i] }];
});
const LOOK = [{ tone: "pale", mark: "tri" }, { tone: "mid", mark: "box" }, { tone: "ink", mark: "square" }, { tone: "mark", mark: "dot" }] as const;
const GAS_YEARS = data.cwvYears.years.map((y, k) => {
  const days = WEATHER.filter((d) => d.start === y.end - 1), gaps = (of: (d: (typeof days)[number]) => boolean) => days.filter(of).map((d) => d.gap);
  return { ...y, ...LOOK[k], start: y.end - 1, days, sd: sd(gaps(() => true)), spring: mean(gaps((d) => d.m > 1 && d.m < 5)), months: MONTHS.map((_, q) => gaps((d) => d.m === (q + 9) % 12)), all: data.cwv.find((c) => c.name === y.name)! };
});
/** Where eight days in ten fall around each week's date, all four gas years together. */
const USUAL = Array.from({ length: 53 }, (_, k) => k * 7).map((i): [number, number, number] => { const v = WEATHER.filter((d) => Math.min(Math.abs(d.i - i), 365 - Math.abs(d.i - i)) <= 15).map((d) => d.v); return [i, quantile(v, 0.1), quantile(v, 0.9)]; });

/** The composite weather variable against its seasonal normal: the level, each day's gap, and each month's. */
export function WeatherYears() {
  const far = [1, -1].map((s) => WEATHER.reduce((a, d) => (s * d.gap > s * a.gap ? d : a))), normal = data.cwvYears.normal, low = Math.min(...normal), springs = GAS_YEARS.map((y) => y.spring);
  const months = GAS_YEARS.map((y, k) => y.months.flatMap((g, q): [number, number][] => (g.length ? [[MONTHS[q][0] + (monthEnd(q) - MONTHS[q][0]) * (0.17 + 0.22 * k), mean(g)]] : [])));
  return (
    <Box title="Composite Weather Against the Seasonal Normal" className="bc-tight">
      <Quant h={680} near="point" x={YEAR_AXIS} shade={[SPRING]} tip={(x, name) => { const day = gasDate(Math.floor(x), +name.slice(0, 4)); return name.endsWith("month") ? day.slice(day.indexOf(" ") + 1) : `${day}, normal ${fmt(normal[x], 1)}°`; }}
        alt={`Four gas years of composite weather, each as a 31-day average, against a seasonal normal that runs from ${fmt(low, 1)} degrees in ${gasDate(normal.indexOf(low), 2022).split(" ")[1]} to ${fmt(Math.max(...normal), 1)} in ${gasDate(normal.indexOf(Math.max(...normal)), 2022).split(" ")[1]}. Day by day the weather was warmer than the normal on ${GAS_YEARS.map((y) => `${fmt(y.all.warmer)}% of days in ${y.name}`).join(", ")}. The widest daily gaps were ${far.map((d) => `${signed(d.gap)} degrees on ${gasDate(d.i, d.start)}`).join(" and ")}. March to May averaged warmer than the normal in all four, by ${fmt(Math.min(...springs), 1)} to ${fmt(Math.max(...springs), 1)} degrees.`}
        panels={[
          {
            y: { min: 0, max: 16, step: 4, minor: 4, title: "Composite weather, 31-day average, degrees", unit: "degrees", digits: 1 },
            bands: [{ name: "Range of 8 in 10 daily readings", tone: "mid", fade: 0.14, pts: USUAL }],
            series: [
              ...GAS_YEARS.map((y) => ({ name: y.name, tone: y.tone, mark: y.mark, every: 14, r: 2.8, pts: line(y.values) })),
              { name: "Seasonal normal", dash: true, mark: "none", pts: line(normal) },
            ],
            notes: [{ x: 290, y: GAS_YEARS[3].values[290]!, text: "Composite weather stops rising at about 15°", dx: 0, dy: 46, wide: true }],
            table: { at: "br", head: ["Gas year", "Days", "Warmer days", "Average gap", "SD of gap", "Spring gap"], rows: GAS_YEARS.map((y) => [y.name, fmt(y.all.days), `${fmt(y.all.warmer, 1)}%`, `${signed(y.all.gap, 2)}°`, `${fmt(y.sd, 2)}°`, `${signed(y.spring, 2)}°`]) },
          },
          {
            share: 0.6, y: { min: -7, max: 7, step: 3, minor: 3, title: "Daily gap to normal, degrees", unit: "degrees", digits: 1, fmt: (v) => signed(v, 0) },
            series: GAS_YEARS.map((y, k) => ({ name: `${y.name} gap`, quiet: true, line: false, tone: k < 3 ? "pale" as const : y.tone, r: 1.5, fade: 0.75, pts: y.days.map((d): [number, number] => [d.i, d.gap]) })), rules: [{ y: 0, solid: true }],
            notes: far.map((d, k) => ({ x: d.i, y: d.gap, text: `${gasDate(d.i, d.start)}: ${signed(d.gap)}°`, dx: 26, dy: k ? 0 : -10 })),
          },
          {
            share: 0.5, y: { min: -2, max: 3, step: 1, minor: 2, title: "Monthly gap, degrees", unit: "degrees", digits: 1, fmt: (v) => signed(v, 0) },
            bars: months.map((pts, k) => ({ w: 6, tone: LOOK[k].tone, pts })), series: months.map((pts, k) => ({ name: `${GAS_YEARS[k].name} month`, quiet: true, line: false, tone: LOOK[k].tone, r: 0, pts })),   // the bars have no read-out of their own here
            rules: [{ y: 0, solid: true }, { x: SPRING[0], text: "March to May" }],
          },
        ]} />
      <p className="qt-foot">National Gas's composite weather variable, a blend of temperature and wind, against its own seasonal normal on {fmt(WEATHER.length)} days, 1 October 2022 to {END}. The band holds eight in ten of the four years' daily readings within 15 days of the date. In the daily gaps the three earlier years share one grey. In the table, warmer days is the share above the normal, average gap the average day's distance from it, SD of gap the usual spread of those distances and spring gap the average from March to May.</p>
    </Box>
  );
}

/* The last full gas year: each day's demand, National Gas's seasonal normal forecast for it, and how far demand fell short, running up to a total. */
const { sndYear: YEAR, sndShort: SHORT, weatherCum: LOST } = data, START = +YEAR.name.slice(0, 4);
const DEMAND = DAYS.filter((d) => d.date >= `${START}-10-01` && d.date < `${START + 1}-10-01`).map((d) => d.gwh), PLAN = DEMAND.map((g, i) => g + SHORT[i]);
const RUNNING = SHORT.reduce<number[]>((a, v) => [...a, (a[a.length - 1] ?? 0) + v / 1000], []), TOTAL = RUNNING[364], WEATHER_TWH = LOST.central[364];

/** Demand against the seasonal normal forecast: the two of them, each day's shortfall, and the running total with the weather's part of it. */
export function ForecastYear() {
  const peak = DEMAND.indexOf(Math.max(...DEMAND)), low = DEMAND.indexOf(Math.min(...DEMAND)), worst = SHORT.indexOf(Math.max(...SHORT)), over = SHORT.indexOf(Math.min(...SHORT)), below = SHORT.filter((v) => v > 0).length, twh = (v: number[]) => fmt(sum(v) / 1000);
  const day = (i: number) => gasDate(i, START), pin = (v: number[], i: number, sign = false) => ({ x: i, y: v[i], text: `${day(i).slice(0, -5)}: ${sign ? signed(v[i], 0) : fmt(v[i])} GWh`, dx: 26, dy: 0 });
  return (
    <Box title="Gas Demand Against the Seasonal Normal Forecast">
      <Quant h={700} x={YEAR_AXIS} tip={day}
        alt={`The ${YEAR.name} gas year. Demand came to ${twh(DEMAND)} TWh against a forecast of ${twh(PLAN)} TWh, and ran below it on ${below} of the 365 days. The widest shortfall was ${fmt(SHORT[worst])} GWh on ${day(worst)}, and the widest overshoot ${fmt(-SHORT[over])} GWh on ${day(over)}. Demand peaked at ${fmt(DEMAND[peak])} GWh on ${day(peak)}. The shortfall adds up to ${twh(SHORT)} TWh by the end of September, about ${fmt(WEATHER_TWH)} TWh of it from the weather.`}
        panels={[
          {
            y: { min: 0, max: 3400, step: 1000, minor: 5, title: "Demand, GWh a day", unit: "GWh", digits: 0 },
            bands: [{ name: "Gap between the averages", tone: "mark", fade: 0.12, pts: YEAR.forecast.map((f, i) => [i, YEAR.actual[i], f]) }],
            series: [
              { name: "Daily demand", line: false, tone: "mid", r: 1.6, fade: 0.75, pts: line(DEMAND) }, { name: "Demand, 7-day average", tone: "mark", mark: "none", pts: line(YEAR.actual) },
              { name: "Forecast, 7-day average", dash: true, mark: "none", pts: line(YEAR.forecast) },
            ],
            notes: [{ ...pin(DEMAND, peak), dx: 14 }, { ...pin(DEMAND, low), dx: 0, dy: -46, wide: true }],
            table: { at: "tr", rows: [
              ["Forecast", `${twh(PLAN)} TWh`], ["Demand", `${twh(DEMAND)} TWh`], ["Shortfall", `${twh(SHORT)} TWh`], ["Shortfall as a share of forecast", `${fmt((100 * sum(SHORT)) / sum(PLAN), 1)}%`], ["Days below forecast", `${below} of 365`],
              ["Average error (MAE)", `${fmt(mae(SHORT))} GWh a day`], ["Typical error (RMSE)", `${fmt(rmse(SHORT))} GWh a day`], ["MAE as a share of demand", `${fmt((100 * sum(SHORT.map(Math.abs))) / sum(DEMAND), 1)}%`],
            ] },
          },
          {
            share: 0.55, y: { min: -800, max: 1000, step: 400, minor: 4, title: "Shortfall, GWh a day", unit: "GWh", digits: 0, fmt: (v) => signed(v, 0) },
            bars: [{ name: "Daily shortfall", w: 1, tone: "mid", hot: (i) => i === worst || i === over, pts: SHORT.map((v, i) => [i, v]) }], rules: [{ y: 0, solid: true }],
            notes: [pin(SHORT, worst, true), { ...pin(SHORT, over, true), dy: 6 }],
          },
          {
            share: 0.6, y: { min: -10, max: 70, step: 20, minor: 4, title: "Total shortfall so far, TWh", unit: "TWh", digits: 1 },
            series: [{ name: "Shortfall so far", mark: "square", every: 14, r: 2.8, pts: line(RUNNING) }, { name: "Shortfall due to warmer weather", tone: "mark", every: 14, r: 2.8, pts: line(LOST.central) }], rules: [{ y: 0, solid: true }],
            notes: [{ x: 364, y: TOTAL, text: `${fmt(TOTAL)} TWh`, dx: -26, dy: 56 }, { x: 364, y: WEATHER_TWH, text: `${fmt(WEATHER_TWH)} TWh`, dx: -26, dy: 20 }],
          },
        ]} />
      <p className="qt-foot">Gas carried on the local networks in the {YEAR.name} gas year against the forecast National Gas made in June 2024 for seasonal normal weather. A shortfall below zero is demand above the forecast. RMSE counts big errors for more than MAE does. The shortfall due to warmer weather is my estimate, built up in the next chart.</p>
    </Box>
  );
}

/** Demand on every day since October 2021 with both weather values, against the composite weather variable. */
const RESPONSE = data.cwvDays.actual.flatMap((v, k) => { const d = DAYS[(Date.parse(data.cwvDays.from) - Date.UTC(2015, 0, 1)) / DAY + k]; return v == null ? [] : [{ ...d, v }]; });

/** The demand lost to warm weather as the gas year goes on, month by month underneath, beside the line it is worked out from. */
export function ShortfallYear() {
  const f = data.facts, at = (v: number) => f.fit.level + f.slope * v, day = (i: number) => gasDate(i, START), c = LOST.central, twh = (v: number) => fmt(v, 1);
  const month = MONTHS.map(([from], q) => c[monthEnd(q) - 1] - (c[from - 1] ?? 0)), spring = c[SPRING[1] - 1] - c[SPRING[0] - 1];
  const mine = RESPONSE.filter((d) => d.date >= `${START}-10-01` && d.date < `${START + 1}-10-01`), rest = RESPONSE.filter((d) => !mine.includes(d)), low = Math.min(...RESPONSE.map((d) => d.v)), top = Math.max(...RESPONSE.map((d) => d.v));
  const miss = (days: typeof RESPONSE) => days.map((d): [number, number] => [d.v, d.gwh - at(d.v)]);
  return (
    <Box title="Shortfall in Gas Demand Due to Warmer Weather">
      <div className="bc-pair">
        <Quant h={600} x={YEAR_AXIS} shade={[SPRING]} tip={(i) => `${day(i)}, range ${twh(LOST.lo[i])} to ${twh(LOST.hi[i])} TWh`}
          alt={`The running total of demand lost to weather warmer than the seasonal normal in the ${YEAR.name} gas year. It stands at ${twh(f.to_february_twh)} TWh at the end of February, gains ${twh(spring)} TWh from March to May and ends September at ${twh(c[364])} TWh, within a range of ${twh(LOST.lo[364])} to ${twh(LOST.hi[364])} TWh. December added ${twh(month[2])} TWh and January took back ${twh(-month[3])} TWh.`}
          panels={[
            {
              y: { min: -5, max: 30, step: 5, minor: 5, title: "Total shortfall so far, TWh", unit: "TWh", digits: 1 }, bands: [{ name: "Range of the estimate", fade: 0.16, pts: c.map((_, i) => [i, LOST.lo[i], LOST.hi[i]]) }],
              series: [{ name: "Shortfall due to warmer weather", tone: "mark", every: 14, r: 2.8, pts: line(c) }], rules: [{ y: 0, solid: true }],
              notes: [{ x: SPRING[0] - 1, y: c[SPRING[0] - 1], text: `28 Feb: ${twh(f.to_february_twh)} TWh`, dx: 26, dy: 44 }, { x: 364, y: c[364], text: `${twh(c[364])} TWh`, dx: -26, dy: 58 }],
              table: { at: "tl", rows: [["Estimated shortfall", `${twh(f.weather_twh)} TWh`], ["Range in 95% of refits", `${twh(f.weather_ci[0])} to ${twh(f.weather_ci[1])} TWh`], ["Ignoring warmth above 14°", `${twh(f.weather_to_warm)} TWh`], ["Range from both tests", `${twh(LOST.lo[364])} to ${twh(LOST.hi[364])} TWh`]] },
            },
            {
              share: 0.5, y: { min: -8, max: 12, step: 5, minor: 5, title: "Shortfall each month, TWh", unit: "TWh", digits: 1, fmt: (v) => signed(v, 0) },
              bars: [{ quiet: true, w: 24, tone: "ink", pts: month.map((v, q) => [MONTHS[q][0] + 15, v]) }], rules: [{ y: 0, solid: true }, { x: SPRING[0] }],
              draw: (X, Y) => <><text className="qt-lab" x={Math.min(X(SPRING[0]) + 6, X(365) - 134)} y={Y(12) + 17}>{`Mar to May: ${signed(spring)} TWh`}</text>{[2, 3].map((q) => <text key={q} className="qt-lab" x={X(MONTHS[q][0] + 15)} y={Y(month[q]) + (month[q] > 0 ? -7 : 17)} textAnchor="middle">{signed(month[q])} TWh</text>)}</>,
            },
          ]} />
        <Quant h={452} near="point" x={{ min: -2, max: 17, step: 4, minor: 4, title: "Composite weather, degrees", unit: "degrees", digits: 1 }} tip={(v, name, i) => `${dated((name.startsWith(YEAR.name) ? mine : rest)[i])}, ${fmt(v, 1)} degrees`}
          alt={`Daily demand against the composite weather variable on ${fmt(RESPONSE.length)} days since October 2021. Demand falls by ${fmt(-f.slope)} GWh a day for each degree, on a straight line that explains ${fmt(100 * f.fit.r2)}% of its ups and downs.`}
          panels={[
            {
              y: { min: 0, max: 3500, step: 1000, minor: 5, title: "Demand, GWh a day", unit: "GWh", digits: 0 },
              series: [{ name: "Other days since October 2021", line: false, tone: "pale", r: 1.5, fade: 0.8, pts: rest.map((d) => [d.v, d.gwh]) }, { name: YEAR.name, line: false, tone: "mark", r: 1.5, fade: 0.8, pts: mine.map((d) => [d.v, d.gwh]) }, { name: "Fitted line", mark: "none", pts: [[low, at(low)], [top, at(top)]] }],
              table: { rows: [
                ["Slope per degree", `${fmt(f.slope)} GWh a day`], ["Slope in 95% of refits", `${fmt(f.slope_ci[0])} to ${fmt(f.slope_ci[1])} GWh a day`], ["Days fitted", fmt(f.fit.days)], ["R²", fmt(f.fit.r2, 2)], ["RMSE", `${fmt(f.fit.rmse)} GWh a day`], [`Average error on ${YEAR.name}`, `${fmt(f.holdout_mape, 1)}% of demand`],
              ] },
            },
            {
              share: 0.4, y: { min: -750, max: 750, step: 250, minor: 5, title: "Gap to line, GWh a day", unit: "GWh", digits: 0, fmt: (v) => signed(v, 0) },
              bands: [{ tone: "mid", fade: 0.16, pts: [[low, -f.fit.rmse, f.fit.rmse], [top, -f.fit.rmse, f.fit.rmse]] }], rules: [{ y: 0, solid: true }],
              series: [{ name: "Gap, other days", quiet: true, line: false, tone: "pale", r: 1.3, fade: 0.8, pts: miss(rest) }, { name: `${YEAR.name} gap`, quiet: true, line: false, tone: "mark", r: 1.3, fade: 0.8, pts: miss(mine) }],
            },
          ]} />
      </div>
      <p className="qt-foot">The shortfall due to warmer weather is each day's gap between actual and seasonal normal weather times the slope of the fitted line, added up over the {f.weather_days} days of {YEAR.name} that have both values. The refits redraw whole months at random 2,000 times, and the other test counts no warmth above 14 degrees of composite weather. The average error on {YEAR.name} is from a line fitted to the other years only.</p>
    </Box>
  );
}
