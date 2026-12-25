import Box from "../../components/Box";
import Quant from "../../components/charts/Quant";
import { fmt, signed } from "../../lib/format";
import { corr, sd } from "../../lib/stats";
import data from "./data.json";
import "./seasonal-normal.css";

type Month = "jan" | "jul";
const { first: FIRST } = data.years, LAST = data.decades.length - 1, HALF = 4.5;   // years either side of a column's middle, which leaves a one-year gap between columns
/** The years behind a decade's average, or behind the 1990 to 2019 normal. */
const within = (m: Month, from: number, to = from + 10) => data.years[m].slice(from - FIRST, to - FIRST);
/** Standard error: roughly how far luck alone moves an average of so few years. */
const se = (v: number[]) => sd(v) / Math.sqrt(v.length), both = (a: number[], b: number[]) => Math.hypot(se(a), se(b));
const OLD = [1990, 2020] as const, line = (m: Month) => { const v = data.years[m], x = v.map((_, i) => i); return (10 * corr(x, v) * sd(v)) / sd(x); };

/** Each decade as a column from its mid-January average up to its mid-July one, over the years that made them, with the change from the decade before. */
export default function Decades() {
  const D = data.decades, now = D[LAST], dots = (m: Month) => data.years[m].map((v, i): [number, number] => [FIRST + i + 0.5, v]);
  const change = (m: Month) => D.slice(1).map((d, i) => ({ x: d.decade + 5 + (m === "jan" ? -1.9 : 1.9), v: d[m] - D[i][m], e: both(within(m, d.decade), within(m, d.decade - 10)) })), months: Month[] = ["jan", "jul"];
  const edge = (m: Month, pick: (...v: number[]) => number) => { const v = pick(...data.years[m]), i = data.years[m].indexOf(v); return { x: FIRST + i + 0.5, y: v, text: `${FIRST + i}: ${fmt(v, 1)} °C` }; }, coldest = edge("jan", Math.min), hottest = edge("jul", Math.max);
  const row = (name: string, v: (m: Month) => string) => [name, ...months.map(v)];
  return (
    <Box title="Normal Temperature by Decade">
      <Quant h={560} near="point" x={{ min: 1940, max: 2030, step: 10, minor: 1, ticks: D.map((d) => [d.decade + 5, `${d.decade}s`]), title: "Decade" }} tip={(x, name) => `8 to 22 ${name} ${Math.floor(x)}`}
        alt={`Average temperature in the middle of January and the middle of July, by decade. ${D.map((d) => `${d.decade}s: ${fmt(d.jan, 1)} and ${fmt(d.jul, 1)} °C.`).join(" ")} A normal averaged over 1990 to 2019 is ${fmt(data.normal.jan, 1)} °C in January and ${fmt(data.normal.jul, 1)} °C in July. Single years run from ${fmt(coldest.y, 1)} °C in January ${Math.floor(coldest.x)} to ${fmt(hottest.y, 1)} °C in July ${Math.floor(hottest.x)}. A second panel shows the change from the decade before, with one standard error either side.`}
        panels={[
          {
            y: { min: -6, max: 23, step: 5, minor: 5, title: "Temperature, °C", unit: "°C", digits: 1 },
            bands: D.map((d, i) => ({ tone: i === LAST ? "mark" as const : "mid" as const, fade: i === LAST ? 0.4 : 0.3, pts: [-HALF, HALF].map((o): [number, number, number] => [d.decade + 5 + o, d.jan, d.jul]) })),
            series: [
              { name: "July", line: false, tone: "mid", r: 1.8, pts: dots("jul") }, { name: "January", line: false, tone: "ink", mark: "square", r: 1.8, pts: dots("jan") },
              { name: "1990 to 2019 normal", dash: true, mark: "none", pts: months.flatMap((m): [number, number | null][] => [[1990, data.normal[m]], [2030, data.normal[m]], [2030, null]]) },
            ],
            notes: [{ ...coldest, dx: 26, dy: 0 }, { ...hottest, dx: 0, dy: -10 }],
            draw: (X, Y) => {
              const pitch = X(1950) - X(1940), turned = pitch < 26, unit = pitch < 50 ? "" : " °C";   // on the narrowest phones the values turn to fit their columns
              return D.map((d) => (
                <g key={d.decade} textAnchor="middle" className={pitch < 32 ? "sn-small" : undefined}>
                  <path className="qt-rule" d={`M${X(d.decade + 5 - HALF)} ${Y(d.jan)}H${X(d.decade + 5 + HALF)}V${Y(d.jul)}H${X(d.decade + 5 - HALF)}Z`} />
                  {[[d.jul, 12.2], [d.jan, 8.9]].map(([v, at]) => <text key={at} className="qt-ax" transform={`translate(${X(d.decade + 5) + (turned ? 4 : 0)} ${Y(at)})${turned ? " rotate(-90)" : ""}`}>{fmt(v, 1)}{unit}</text>)}
                </g>
              ));
            },
            table: { head: ["", "January", "July"], rows: [
              row("1990 to 2019 normal", (m) => `${fmt(data.normal[m], 2)} °C`), row("SD of single years, 1990 to 2019", (m) => `${fmt(sd(within(m, ...OLD)), 2)} °C`), row("2020s so far", (m) => `${fmt(now[m], 2)} °C`),
              row("2020s minus 1990 to 2019 normal", (m) => `${signed(now[m] - data.normal[m], 2)} °C`), row("Standard error of the difference", (m) => `${fmt(both(within(m, 2020), within(m, ...OLD)), 2)} °C`), row("Trend per decade, 1940 to 2026", (m) => `${signed(line(m), 2)} °C`),
            ] },
          },
          {
            share: 0.4, y: { min: -4, max: 5, step: 2, minor: 4, title: "Change, °C", unit: "°C", digits: 1, fmt: (v) => signed(v, 0) },
            bars: months.map((m) => ({ w: 3.4, tone: m === "jan" ? "ink" as const : "mid" as const, pts: change(m).map((c): [number, number] => [c.x, c.v]) })), rules: [{ y: 0, solid: true }],
            draw: (X, Y) => <><text className="qt-lab" x={X(1940) + 8} y={Y(5) + 17}>Change from decade before</text><path className="qt-rule" d={months.flatMap(change).map((c) => `M${X(c.x)} ${Y(c.v - c.e)}V${Y(c.v + c.e)}M${X(c.x) - 3} ${Y(c.v - c.e)}h6M${X(c.x) - 3} ${Y(c.v + c.e)}h6`).join("")} /></>,
          },
        ]} />
      <p className="qt-foot">Each mark is one year's average over 8 to 22 January or 8 to 22 July, from ERA5 weather data for 12 towns and cities weighted by population. SD, the standard deviation, is a single year's usual distance from that normal. A column runs from its decade's January average up to its July one, and the 2020s have seven years so far. The thin lines mark one standard error either side of each change, roughly how far luck alone would move it.</p>
    </Box>
  );
}
