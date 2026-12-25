import { useState } from "react";
import Box from "../../components/Box";
import DayCloud from "../../components/DayCloud";
import LiquidChart from "../../components/LiquidChart";
import Quant, { Table, type Mark, type Tone } from "../../components/charts/Quant";
import { fmt, signed } from "../../lib/format";
import { mae } from "../../lib/stats";
import { useSize } from "../../lib/useSize";
import { Curve, SCORED, Sheet, Steps, plural, scoreTable } from "../trees-and-forests/parts";
import data from "./data.json";

const TOP = 46, BASE = 392, FULL = 40, HIGH = 500, Y = (v: number) => BASE - ((BASE - TOP) * v) / FULL;
/** A miss in GW to one decimal, never "−0.0". */
const gap = (v: number) => signed(+v.toFixed(1) + 0);
const MISS = data.paths.map((p, k) => p.map((f, n): [number, number] => [n, data.days[k].gw - f]));
const LOOK: [Tone, Mark][] = [["ink", "dot"], ["ink", "box"], ["mid", "diamond"], ["mid", "ring"], ["pale", "square"], ["pale", "tri"]];

/** Six columns to bring to six marks. Each new tree moves neighbouring days together, by a tenth of what they are still missing. */
export function SixDays() {
  const [i, setI] = useState(1);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const r = data.early[i], small = w < 520, L = small ? 54 : 58, R = small ? 1 : 18, c = (w - L - R) / 6, bw = Math.min(56, c - 8), two = small ? 14 : 0;   // on a phone the month takes a line of its own
  const X = (k: number) => L + c * (k + 0.5), now = MISS.map((m) => m[r.rounds][1]);
  // neighbours the newest tree moved by the same amount shared one of its answers
  const groups: { a: number; b: number; v: number }[] = [];
  r.step?.forEach((v, k) => { const g = groups[groups.length - 1]; if (g && g.v === v) g.b = k; else groups.push({ a: k, b: k, v }); });
  const gw = small ? "" : " GW", rows: [string, (k: number) => string][] = [[small ? "Temp, °C" : "Temperature", (k) => fmt(data.days[k].temp, 1) + (small ? "" : " °C")], ["Demand", (k) => fmt(data.days[k].gw, 1) + gw], ["Forecast", (k) => fmt(r.forecast[k], 1) + gw], ["Error", (k) => gap(now[k]) + gw]];
  return (
    <Box title="Forecast Error on Six Days by Number of Trees" className="gb">
      <Steps label="Trees" stops={data.early.map((e) => e.rounds)} i={i} onChange={setI} />
      <div className="mp-pair top">
        <figure className="qt mp-sheet">
          <ul className="qt-key" aria-hidden="true"><li><i className="gb-k-far" />Demand covered by the forecast</li><li><i className="gb-k-miss" />Forecast error</li><li><i className="gb-k-real" />Actual demand</li><li><i className="gb-k-new" />Change from the newest tree, GW</li></ul>
          <div ref={ref} style={{ height: HIGH }}>
            {w > 0 && (
              <svg width={w} height={HIGH} aria-hidden="true">
                <Sheet l={L} r={w - R} t={TOP} b={BASE} max={FULL} title="Average demand, GW" />
                {groups.map((g) => { const x0 = X(g.a) - bw / 2, x1 = X(g.b) + bw / 2; return <g key={g.a}><path className="gb-hold" d={`M${x0} ${TOP - 8}v-9H${x1}v9`} /><text className="on" x={(x0 + x1) / 2} y={TOP - 24} textAnchor="middle">{signed(g.v, 2)}{gw}</text></g>; })}
                {data.days.map((d, k) => {
                  const f = r.forecast[k], hi = Math.max(f, d.gw), lo = Math.min(f, d.gw), x = X(k) - bw / 2;
                  return (
                    <g key={d.day}>
                      <rect className="gb-so-far" x={x} width={bw} height={1} style={{ transform: `translateY(${Y(lo)}px) scaleY(${BASE - Y(lo)})` }} />
                      <rect className="gb-miss" x={x} width={bw} height={1} style={{ transform: `translateY(${Y(hi)}px) scaleY(${Y(lo) - Y(hi)})` }} />
                      <path className="gb-mark" d={`M${x - 3} ${Y(d.gw)}h${bw + 6}`} />
                      <text className="on" x={X(k)} y={BASE + 20} textAnchor="middle">{two ? d.day.split(" ").map((s, n) => <tspan key={s} x={X(k)} dy={n * two}>{s}</tspan>) : d.day}</text>
                      {rows.map(([name, v], n) => <text key={name} className={n === 3 ? "on now" : undefined} x={X(k)} y={BASE + 38 + two + n * 18} textAnchor="middle">{v(k)}</text>)}
                    </g>
                  );
                })}
                {rows.map(([name], n) => <text key={name} x={0} y={BASE + 38 + two + n * 18}>{name}</text>)}
              </svg>
            )}
          </div>
          <p className="qt-foot">Six days the model learned from, coldest first, with demand and forecasts in GW averaged over the day. A bracket joins the days the newest tree gave the same answer to, under the tenth of it that the model keeps.</p>
          <figcaption className="sr-only">{`Six columns, one for each day, after ${plural(r.rounds, "tree")}. `}{data.days.map((d, k) => `${d.day}, ${fmt(d.temp, 1)} °C: used ${fmt(d.gw, 1)} GW, forecast ${fmt(r.forecast[k], 1)} GW.`).join(" ")}</figcaption>
        </figure>
        <Quant h={HIGH} tip={(n) => plural(n, "tree")} foot="The forecast error is demand minus forecast, so above nought the forecast is still too low. A marker every fifth tree. MAE is the average size of the six errors."
          alt={`The error on each of the six days as trees are added, from none to ${MISS[0].length - 1}. ${data.days.map((d, k) => `${d.day}: from ${gap(MISS[k][0][1])} to ${gap(MISS[k][MISS[k].length - 1][1])} GW.`).join(" ")}`}
          x={{ min: -2, max: 62, step: 10, minor: 5, title: "Trees" }}
          panels={[{
            y: { min: -4, max: 10, step: 2, minor: 4, title: "Forecast error, GW", unit: "GW", digits: 1, fmt: (v) => signed(v, 0) },
            series: [...data.days.map((d, k) => ({ name: d.day, tone: LOOK[k][0], mark: LOOK[k][1], every: 5, pts: MISS[k] })), { name: "Now", quiet: true, line: false, tone: "mark" as const, r: 4, pts: MISS.map((m) => m[r.rounds]) }],
            rules: [{ y: 0, solid: true }, { x: r.rounds, text: `${plural(r.rounds, "tree")}: MAE ${fmt(mae(now), 1)} GW`, low: true, end: r.rounds > 30 }],
            notes: [[0, 0, 26, 0], [1, 60, -20, -30], [0, 60, -20, 66]].map(([k, n, dx, dy]) => ({ x: n, y: MISS[k][n][1], text: `${data.days[k].day}: ${gap(MISS[k][n][1])} GW`, dx, dy })),
          }]} />
      </div>
    </Box>
  );
}

const byName = (name: string) => data.against.find((m) => m.name === name)!;

/** How many trees, and how much of each: the forecast on the left, its misses on both years on the right. */
export function Rounds() {
  const [i, setI] = useState(6), [all, setAll] = useState(false);
  const runs = all ? data.all : data.tenth, r = runs[i], curve = data.curves[all ? "all" : "tenth"], best = curve.reduce((a, o) => (o.after < a.after ? o : a)), line = byName("Regression, two facts").mape;
  return (
    <Box title="Boosting Forecast by Number of Trees" className="gb">
      <div className="mp-ctl">
        <Steps label="Trees" stops={runs.map((o) => o.rounds)} i={i} onChange={setI} />
        <div className="mp-chips" role="group" aria-label="How much of each tree to keep">
          {["Keep a tenth of each tree", "Keep all of each tree"].map((n, k) => <button key={n} type="button" className={`chip${all === !!k ? " on" : ""}`} aria-pressed={all === !!k} onClick={() => setAll(!!k)}>{n}</button>)}
        </div>
      </div>
      <div className="mp-pair top">
        <DayCloud days="working" top={46} table={scoreTable(r)} foot={SCORED} lines={[{ name: "Forecast", values: r.values, at: r.at, fits: "work", fitted: r.fitted }]}
          alt={`The working days with the forecast after ${plural(r.rounds, "tree")}, and the error on each day underneath. Its average error is ${fmt(r.seen, 1)}% of demand on the year it learned from and ${fmt(r.after, 1)}% on the year after.`} />
        <Curve runs={curve} now={r.rounds} noun="tree" label={[best.n, 0, -90]} y={{ min: 0, max: 12, step: 2, minor: 4 }} gap={6} rules={[{ y: line, text: `Bent regression, ${fmt(line, 1)}%`, end: true, low: true }]}
          foot={`A log scale has no nought, so the flat ${fmt(data.early[0].forecast[0], 1)} GW the model starts from sits apart in the shaded strip. Hidden days are scored by models grown without them, about two months hidden at a time. The difference is the year after minus the year learned from, in percentage points. The bent regression was given the same two facts and is scored on the year after.`}
          alt={`Average error against the number of trees, as a share of demand, keeping ${all ? "all" : "a tenth"} of each. ${runs.map((o) => `${plural(o.rounds, "tree")}: ${fmt(o.seen, 1)}% on the year learned from, ${fmt(o.hidden, 1)}% on hidden days, ${fmt(o.after, 1)}% on the year after.`).join(" ")}`} />
      </div>
    </Box>
  );
}

/** Five scores on the same year, then boosting less the regression, marked on the same weeks each time. */
export function Against() {
  const rows = [
    ...data.against.map((m) => [m.name, `${fmt(m.mape, 2)}%`, `${fmt(m.low, 2)} to ${fmt(m.high, 2)}%`, `${fmt(m.mae, 2)} GW`]),
    ...data.duel.map((d) => [`Boosting minus regression, ${d.facts}`, `${signed(d.points, 2)} points`, `${signed(d.low, 2)} to ${signed(d.high, 2)} points`, ""]),
  ];
  return (
    <Box title="Average Demand Forecast Error by Model" sub="% of demand" className="gb">
      <LiquidChart alt={`Average error on the following year, as a share of demand. ${data.against.map((m) => `${m.name}: ${fmt(m.mape, 2)}%.`).join(" ")}`}
        chart={{ kind: "hbars", unit: "% of demand", mark: data.against.length - 1, items: data.against.map((m) => ({ label: m.name, value: m.mape })) }} />
      <div className="qt">
        <Table t={{ head: ["", "MAPE", "95% range", "MAE"], rows }} className="under gb-table" />
        <p className="qt-foot">{`Every score is over the 365 days from 1 October 2024, after learning from ${fmt(byName("Boosting, two facts").learned)} days with two facts or ${fmt(byName("Boosting, seven facts").learned)} with seven. MAE is the average size of an error, MAPE the same as a share of demand, and the range holds 19 in 20 of 4,000 scores on weeks picked at random. A difference is boosting less the regression, before rounding, and could be luck where its range crosses nought.`}</p>
      </div>
    </Box>
  );
}
