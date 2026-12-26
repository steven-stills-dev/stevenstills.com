import { useState } from "react";
import Box from "../../components/Box";
import DayCloud, { DAYS, GRID, OFF, WORK } from "../../components/DayCloud";
import Quant, { type QSeries } from "../../components/charts/Quant";
import Slider from "../../components/charts/Slider";
import { fmt, signed } from "../../lib/format";
import { corr, mae, mean, quantile, r2, readAt, rmse, sd } from "../../lib/stats";
import { useSize } from "../../lib/useSize";
import { Sheet, Steps } from "../trees-and-forests/parts";
import data from "./data.json";

const { scale, steps, curve, runs, shown, tree } = data;
const NET = steps[steps.length - 1].numbers;
const each = [0, 1, 2];
const xy = (xs: number[], f: (x: number, i: number) => number) => xs.map((x, i): [number, number] => [x, f(x, i)]);

/** Work a day through the 13 numbers: four for each switch, then the start. Everything comes back in GW. */
function work(n: number[], temp: number, off: boolean) {
  const t = (temp - scale.temp[0]) / scale.temp[1], d = (Number(off) - scale.off[0]) / scale.off[1];
  const start = scale.gw[0] + n[12] * scale.gw[1];
  const adds = each.map((k) => Math.max(0, n[2 * k] * t + n[2 * k + 1] * d + n[6 + k]) * n[9 + k] * scale.gw[1]);
  const comesOn = each.map((k) => scale.temp[0] - (scale.temp[1] * (n[2 * k + 1] * d + n[6 + k])) / n[2 * k]);
  return { start, adds, comesOn, total: start + adds[0] + adds[1] + adds[2] };
}

const TOP = 150, TALL = 230, BASE = TOP + TALL, FULL = 50;
const COLD = Math.min(...DAYS.map((d) => d.temp)), WARM = Math.max(...DAYS.map((d) => d.temp)), UNSEEN: [number, number][] = [[-9, COLD], [WARM, 25]];   // colder and warmer than any day learned from
const FIFTHS = Array.from({ length: 161 }, (_, i) => +(i / 5 - 8).toFixed(1));   // -8 to 24 °C
const PER = each.map((k) => (-NET[2 * k] * NET[9 + k] * scale.gw[1]) / scale.temp[1]);   // GW for each degree colder, once a switch is on

/** The whole network: two facts go in, each switch decides whether to add or take away, and the levels add up along the row. */
export function Switches() {
  const [t, setT] = useState(5), [off, setOff] = useState(false);
  const [ref, { w }] = useSize<HTMLDivElement>();
  // rounded first, so the sum in the table always adds up to what it says
  const net = work(NET, t, off), tenth = (v: number) => Math.round(v * 10) / 10, start = tenth(net.start), adds = net.adds.map(tenth);
  const phone = w < 420, L = phone ? 40 : 74, c = (w - L - 1) / 5, bw = Math.min(56, c * 0.64), X = (k: number) => L + c * (k + 0.5), Y = (v: number) => BASE - (TALL * v) / FULL;
  const after = each.map((k) => start + adds.slice(0, k + 1).reduce((a, b) => a + b, 0)), total = after[2];
  const wire = (a: number, b: number) => `M${X(a)} 30C${X(a)} 66 ${X(b)} 56 ${X(b)} 92`;
  const setting = [`below ${fmt(net.comesOn[0], 1)}\u00a0°C`, `below ${fmt(net.comesOn[1], 1)}\u00a0°C`, "days off"], day = off ? "day off" : "working day";
  const rows = [["", "Start", "Switch 1", "Switch 2", "Switch 3", "Forecast"], [`Amount at ${fmt(t, 1)}\u00a0°C`, ...[fmt(start, 1), ...adds.map((a) => signed(a)), fmt(total, 1)].map((v) => `${v}\u00a0GW`)],
    ["Comes on", "always", ...setting, "–"], ["Change per °C colder", "–", ...PER.map((p) => `${signed(p, 2)}\u00a0GW`), "–"]];
  // the headings sit under their bars; six columns don't fit a phone, so there the table lies on its side and the bars are named on the axis
  const [head, ...body] = phone ? rows[0].map((_, i) => rows.map((r) => r[i])) : rows;
  const dots: QSeries[] = each.map((k) => ({ name: `now ${k}`, quiet: true, line: false, tone: k === 2 ? "mid" : "ink", mark: (["dot", "square", "diamond"] as const)[k], r: 5, pts: [[t, net.adds[k]]] }));
  return (
    <Box title="Neural Network With Three Switches" className="nn">
      <div className="mp-ctl">
        <Slider label="Temperature" min={-8} max={24} step={0.5} value={t} onChange={setT} digits={1} unit="°C" />
        <div className="mp-chips" role="group" aria-label="Type of day">
          {["Working day", "Day off"].map((n, i) => <button key={n} type="button" className={`chip${off === !!i ? " on" : ""}`} aria-pressed={off === !!i} onClick={() => setOff(!!i)}>{n}</button>)}
        </div>
      </div>
      <div className="mp-pair nn-pair">
        <figure className="qt nn-net">
          <div ref={ref} className="nn-plot" style={{ height: BASE + (phone ? 24 : 8) }}>
            {w > 0 && (
              <svg width={w} height={BASE + (phone ? 24 : 8)} aria-hidden="true">
                <Sheet l={L} r={w - 1} t={TOP} b={BASE} max={FULL} title="Forecast demand, GW" />
                <path className="qt-grid fine" d={[1, 2, 3, 4].map((k) => `M${L + c * k} ${TOP}V${BASE}`).join("")} />
                {phone && ["Start", "1", "2", "3", "Forecast"].map((n, k) => <text key={n} x={X(k)} y={BASE + 18} textAnchor="middle">{n}</text>)}
                {[1, 3].flatMap((a) => [1, 2, 3].map((b) => <path key={`${a}${b}`} className="nn-wire" d={wire(a, b)} />))}
                <rect className="nn-start" x={X(0) - bw / 2} y={Y(start)} width={bw} height={BASE - Y(start)} />
                <rect className="nn-total" x={X(4) - bw / 2} y={TOP} width={bw} height={TALL} style={{ transform: `translateY(${Y(total) - TOP}px) scaleY(${total / FULL})` }} />
                {each.map((k) => {
                  const from = k ? after[k - 1] : start, hi = Math.max(from, after[k]);
                  return (
                    <g key={k} className={adds[k] ? "nn-on" : "nn-off"}>
                      <path className="nn-out" d={`M${X(k + 1)} 120V${Y(hi)}`} />
                      <rect className={adds[k] < 0 ? "nn-takes" : "nn-adds"} x={X(k + 1) - bw / 2} width={bw} height={1} style={{ transform: `translateY(${Y(hi)}px) scaleY(${Math.abs(Y(from) - Y(after[k]))})` }} />
                      <g transform={`translate(${X(k + 1)} 106) scale(${Math.min(1, (c - 6) / 52)})`}><rect className="nn-switch" x={-26} y={-14} width={52} height={28} rx={2} /><rect className="nn-knob" x={-21} y={-9} width={18} height={18} rx={1} /></g>
                    </g>
                  );
                })}
                {/* the level each column hands to the next, carried right across a switch */}
                {[start, ...after].map((v, k) => <path key={k} className="nn-level" d={`M${X(k) + bw / 2} 0H${X(k + 1) + (k < 3 ? 1 : -1) * (bw / 2)}`} style={{ transform: `translateY(${Y(v)}px)` }} />)}
              </svg>
            )}
            <span className="nn-in" aria-hidden="true" style={{ left: X(1) }}>{fmt(t, 1)} °C</span>
            <span className="nn-in" aria-hidden="true" style={{ left: X(3) }}>{off ? "Day off" : "Working day"}</span>
          </div>
          <table className={`qt-table under${phone ? "" : " nn-table"}`}>
            {!phone && <colgroup><col style={{ width: L }} /></colgroup>}
            <thead><tr><td />{head.slice(1).map((n, k) => <th key={k} scope="col">{n}</th>)}</tr></thead>
            <tbody>{body.map(([name, ...row], i) => <tr key={i}><th scope="row">{name}</th>{row.map((v, k) => <td key={k}>{v}</td>)}</tr>)}</tbody>
          </table>
          <figcaption className="sr-only">Two facts, the temperature and the type of day, are wired to three switches. The forecast starts at 27.5 GW. On a working day the first switch comes on below 14.2 °C and adds just under 0.80 GW a degree. The second comes on below 8.0 °C and takes back 0.17 GW a degree. The third comes on for days off and takes off 2.9 GW.</figcaption>
        </figure>
        <Quant h={440} shade={UNSEEN} x={{ min: -9, max: 25, step: 4, minor: 4, title: "Average temperature, °C", unit: "°C", digits: 1 }}
          alt={`The forecast at every temperature from minus 8 to 24 °C, with what each switch adds to it. On a working day it falls from ${fmt(work(NET, -8, false).total, 1)} GW at minus 8 °C to ${fmt(work(NET, 14.2, false).total, 1)} GW at 14.2 °C and then stays flat. A day off is ${fmt(-work(NET, 24, true).adds[2], 1)} GW lower once both temperature switches are off.`}
          foot="The lower panel is for the type of day chosen, with a circle, a square and a diamond on switches 1, 2 and 3 at the temperature chosen. The open circles are where switches 1 and 2 come on: each adds nothing on the warm side, then the same amount for every degree colder. Switch 3 goes by the type of day alone. Shaded temperatures are colder or warmer than any day the network learned from."
          panels={[
            { y: { min: 20, max: 50, step: 10, minor: 5, title: "Forecast, GW", unit: "GW", digits: 1 }, rules: [0, 1].map((k) => ({ x: net.comesOn[k] })), draw: (X, Y) => <path className="qt-hair" d={`M${X(t)} ${Y(net.total)}V${Y(20)}`} />,
              series: [
                ...[false, true].map((o): QSeries => ({ name: o ? "Day off" : "Working day", tone: o === off ? "mark" : "mid", dash: o !== off, mark: "none", pts: xy(FIFTHS, (v) => work(NET, v, o).total) })),
                { name: "now", quiet: true, line: false, tone: "mark", r: 6, pts: [[t, net.total]] },
              ],
              // a GW is 6.2px in this panel, so the label stays level with 46 GW, over both lines at every temperature
              notes: [{ x: t, y: net.total, text: `${fmt(t, 1)} °C: ${fmt(total, 1)} GW`, dx: 0, dy: 6.2 * (net.total - 46) }] },
            { y: { min: -10, max: 20, step: 5, minor: 5, title: "Added to the forecast, GW", unit: "GW", digits: 2, fmt: (v) => signed(v, 0) }, rules: [{ y: 0, solid: true }, ...[0, 1].map((k) => ({ x: net.comesOn[k] }))],
              draw: (X, Y) => <path className="qt-hair" d={`M${X(t)} ${Y(20)}V${Y(-10)}`} />, notes: [0, 1].map((k) => ({ x: net.comesOn[k], y: 0, text: `${fmt(net.comesOn[k], 1)} °C`, dx: 0, dy: k ? 22 : -26 })),
              series: [...each.map((k): QSeries => ({ name: `Switch ${k + 1}`, tone: dots[k].tone, dash: k === 1, mark: "none", pts: xy(FIFTHS, (v) => +work(NET, v, off).adds[k].toFixed(2) || 0) })), dots[0], dots[2], dots[1]] },
          ]} />
      </div>
      <p className="sr-only" aria-live="polite">{`${fmt(t, 1)} °C, ${day}. Start ${fmt(start, 1)} GW, ${adds.map((a, k) => `switch ${k + 1} ${a ? `${signed(a)} GW` : "off"}`).join(", ")}. Forecast ${fmt(total, 1)} GW.`}</p>
    </Box>
  );
}

const DESK: [string, (k: number) => number][] = [["Weight on temperature", (k) => 2 * k], ["Weight on day off", (k) => 2 * k + 1], ["Switch-on offset", (k) => 6 + k], ["Output weight", (k) => 9 + k]];
const Dial = ({ v }: { v: number }) => <td><span><svg className="nn-dial" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" /><path d="M22 22V6" style={{ transform: `rotate(${v * 108}deg)` }} /></svg>{fmt(v, 2)}</span></td>;
const LAST = curve.length - 1, lg = (r: number) => Math.log10(r + 1);   // most of the learning is in the first dozen adjustments, so they get most of the room
const [SEEN, AFTER, GAP] = [([a]: number[]) => a, ([, b]: number[]) => b, ([a, b]: number[]) => b - a].map((f) => curve.map((c, r): [number, number] => [lg(r), f(c)]));

/** Thirteen dials from random to trained, the forecast they add up to, and its average error after every adjustment. */
export function Training() {
  const [i, setI] = useState(0);
  const s = steps[i], now = lg(s.round), [r2After, rmseAfter, maeAfter, biasAfter] = s.next, count = `${s.round} adjustment${s.round === 1 ? "" : "s"}`;
  const fitted = [WORK, OFF].map((set, k) => set.map((d) => work(s.numbers, d.temp, !!k).total));
  const miss = [WORK, OFF].map((set, k) => set.map((d, n) => d.gw - fitted[k][n])), all = miss.flat(), gw = (v: number) => `${fmt(v, 2)} GW`;
  return (
    <Box title="Neural Network Forecast During Training" className="nn">
      <Steps label="Adjustments" stops={steps.map((o) => o.round)} i={i} onChange={setI} />
      <div className="mp-pair nn-pair">
        {/* the long row names keep this table under the plot, where the lines can't push it about as they move */}
        <DayCloud h={600} top={47} lift={92} alt={`Every day of the year with two lines, the network's forecast for working days and for days off, after ${count}. Underneath, the error on each day: ${gw(mae(miss[0]))} on an average working day and ${gw(mae(miss[1]))} on an average day off.`}
          table={{ head: ["", "Year it learned from", "Year after"], rows: [
            ["Days", fmt(all.length), "365"], ["R²", fmt(r2([...WORK, ...OFF].map((d) => d.gw), all), 2), fmt(r2After, 2)], ["RMSE", gw(rmse(all)), gw(rmseAfter)], ["MAE", gw(mae(all)), gw(maeAfter)],
            ["MAPE", `${fmt(s.seen, 1)}%`, `${fmt(s.after, 1)}%`], ["Bias, the average error with its sign", `${signed(mean(all), 2)} GW`, `${signed(biasAfter, 2)} GW`],
          ] }}
          foot={() => "MAE is the average size of an error and MAPE the same as a share of demand; RMSE is a typical error that counts big ones for more; R² is the share of demand's ups and downs the lines explain. An R² under 0 means the year's average would have done better."}
          lines={[{ name: "Working-day forecast", values: GRID.map((t) => work(s.numbers, t, false).total), fits: "work", fitted: fitted[0] }, { name: "Day-off forecast", tone: "ink", values: GRID.map((t) => work(s.numbers, t, true).total), fits: "off", fitted: fitted[1] }]} />
        <div className="qt">
          <table className="qt-table under nn-desk">
            <thead><tr><td />{each.map((k) => <th key={k} scope="col">Switch {k + 1}</th>)}</tr></thead>
            <tbody>
              {DESK.map(([name, n]) => <tr key={name}><th scope="row">{name}</th>{each.map((k) => <Dial key={k} v={s.numbers[n(k)]} />)}</tr>)}
              <tr><th scope="row">Starting offset</th><Dial v={s.numbers[12]} /><td colSpan={2} /></tr>
            </tbody>
          </table>
          <Quant h={480} x={{ min: lg(0) - 0.07, max: lg(90), step: 1, ticks: [0, 1, 2, 3, 5, 8, 12, 20, 40, 76].map((r) => [lg(r), String(r)]), title: "Adjustments, log(1 + n) scale" }} tip={(_, __, r) => `${r} adjustment${r === 1 ? "" : "s"}`}
            alt={`The network's average error after each of ${LAST} adjustments. It starts at ${fmt(SEEN[0][1], 1)}% of demand, reaches ${fmt(SEEN[12][1], 1)}% on the year it learned from and ${fmt(AFTER[12][1], 1)}% on the year after by the twelfth, then ends at ${fmt(SEEN[LAST][1], 1)}% and ${fmt(AFTER[LAST][1], 1)}%. A panel underneath shows the difference between the two years.`}
            foot="Every day of both years counts, days off included. The difference is the year after minus the year it learned from, in percentage points. The 13 numbers work on temperature, type of day and demand, each measured in standard deviations from its average."
            panels={[
              { y: { min: 0, max: 25, step: 5, minor: 5, title: "Average error, % of demand", unit: "%", digits: 1 }, rules: [{ x: now, solid: true }],
                series: [{ name: "Year it learned from", tone: "mid", mark: "ring", r: 2.2, pts: SEEN }, { name: "Year after", mark: "dot", r: 2.2, pts: AFTER }, { name: "now", quiet: true, line: false, tone: "mark", r: 5, pts: [[now, s.seen], [now, s.after]] }],
                notes: [{ x: lg(0), y: SEEN[0][1], text: `Before training: ${fmt(SEEN[0][1], 1)}%`, dx: 16, dy: 0 }, { x: lg(12), y: SEEN[12][1], text: `12 adjustments, year learned from: ${fmt(SEEN[12][1], 1)}%`, dx: 0, dy: 13 }, { x: lg(LAST), y: AFTER[LAST][1], text: `${LAST} adjustments, year after: ${fmt(AFTER[LAST][1], 1)}%`, dx: 0, dy: -30 }] },
              { share: 0.4, y: { min: -0.75, max: 1, step: 0.5, minor: 5, title: "Difference, % points", unit: "points", digits: 2, fmt: (v) => signed(v) }, rules: [{ y: 0, solid: true }, { x: now, solid: true }],
                series: [{ name: "Year after minus year learned from", mark: "square", r: 2, pts: GAP }, { name: "now", quiet: true, line: false, tone: "mark", r: 5, pts: [GAP[s.round]] }] },
            ]} />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{`After ${count}: average error ${fmt(s.seen, 1)}% of demand on the year it learned from, ${fmt(s.after, 1)}% on the year after`}</p>
    </Box>
  );
}

const WHOLE = Array.from({ length: 33 }, (_, i) => i - 8);
const says = (line: number[][], t: number) => readAt(line.map((p) => p[0]), line.map((p) => p[1]), t);
const FAN = WHOLE.map((t) => runs.map((r) => says(r.line, t)));   // what all 150 say at every whole degree
const BINS = Array.from({ length: 18 }, (_, i) => 36 + i), bin = (v: number) => Math.floor(v * 10);   // tenths of a point, from 3.6 to 5.3%
const STRAIGHT = new Set(data.straight), KINDS = [false, true].map((s) => runs.flatMap((r, k) => (STRAIGHT.has(k + 1) === s ? [{ ...r, place: k + 1 }] : [])));
const SCORES = runs.map((r) => r.after), OWN = runs.map((r) => r.seen), TOGETHER = corr(SCORES, OWN);
const point = (v: number) => `${fmt(v, 1)}%`, corner = (f: (v: number[]) => number) => [-8, 5, 20].map((t) => `${fmt(f(FAN[t + 8]), 1)} GW`);
const low = (v: number[]) => Math.min(...v), high = (v: number[]) => Math.max(...v), KIND = ["Run", "Run with a nearly straight forecast"];
const SPREAD = xy(WHOLE, (_, i) => high(FAN[i]) - low(FAN[i])), CLOSE = SPREAD.reduce((a, p, i) => (p[1] < SPREAD[a][1] ? i : a), 0);
const both = (name: string, f: (v: number[]) => number) => [name, point(f(SCORES)), point(f(OWN))];

/** Every run at once, with one picked out, best to worst on the year after: what they say on the left, how they scored on the right. */
export function Runs() {
  const [place, setPlace] = useState(shown);
  const r = runs[place - 1], picked = `Run ranked ${place}`;
  return (
    <Box title="Forecasts From 150 Training Runs" className="nn">
      <Slider label="Rank by average error" min={1} max={runs.length} value={place} onChange={setPlace} unit={`of ${runs.length}`} />
      <div className="mp-pair nn-pair">
        <Quant h={760} near="point" shade={UNSEEN} x={{ min: -9, max: 25, step: 4, minor: 4, title: "Average temperature, °C", unit: "°C", digits: 1 }}
          tip={(t, name, i) => (name === "Working day" ? `${WORK[i].date}, ${fmt(t, 1)} °C` : `${fmt(t, 1)} °C`)}
          alt={`The ${WORK.length} working days with 150 networks drawn through them, from minus 8 to 24 °C. Where there are days they nearly all agree. Below the coldest day, at ${fmt(COLD, 1)} °C, they fan out and at minus 8 °C they say anything from ${fmt(low(FAN[0]), 1)} to ${fmt(high(FAN[0]), 1)} GW. The nine-question tree stays flat at ${fmt(tree[0][1], 1)} GW. A panel underneath shows the spread between the runs at each degree and another counts the working days at each degree.`}
          foot={`Each marker is one of ${WORK.length} working days, 1 October 2023 to 30 September 2024, with demand from NESO and temperature from Open-Meteo. Shaded temperatures are colder or warmer than any day the networks learned from. The spread is the highest run minus the lowest. The middle 80% of runs is measured the same way.`}
          panels={[
            { y: { min: 20, max: 50, step: 5, minor: 5, title: "Demand on a working day, GW", unit: "GW", digits: 1 },
              rules: [{ x: COLD, text: `Coldest day, ${fmt(COLD, 1)} °C` }, { x: WARM, text: `Warmest day, ${fmt(WARM, 1)} °C`, end: true, low: true, wide: true }],
              series: [
                ...runs.map((o, k): QSeries => ({ name: k ? `run ${k}` : "Every run", quiet: k > 0, tone: "pale", mark: "none", fade: 0.35, pts: o.line as [number, number][] })),
                { name: "Working day", line: false, tone: "mid", fade: 0.6, r: 2.6, pts: WORK.map((d) => [d.temp, d.gw]) },
                { name: "Nine-question tree", mark: "none", pts: tree as [number, number][] },
                { name: "Median of the runs", dash: true, mark: "none", pts: xy(WHOLE, (_, i) => quantile(FAN[i], 0.5)) },
                { name: picked, tone: "mark", mark: "diamond", r: 3.2, pts: r.line as [number, number][] },
              ],
              table: { at: "tr", head: ["", "−8 °C", "5 °C", "20 °C"], rows: [["Highest", ...corner(high)], ["Median", ...corner((v) => quantile(v, 0.5))], ["Lowest", ...corner(low)], [`Run ranked ${place}`, ...[-8, 5, 20].map((t) => `${fmt(says(r.line, t), 1)} GW`)], ["Tree", ...[-8, 5, 20].map((t) => `${fmt(says(tree, t), 1)} GW`)]] } },
            { share: 0.36, y: { min: 0, max: 10, step: 5, minor: 5, title: "Spread between runs, GW", unit: "GW", digits: 2 }, notes: [{ x: WHOLE[CLOSE], y: SPREAD[CLOSE][1], text: `${WHOLE[CLOSE]} °C: ${fmt(SPREAD[CLOSE][1], 1)} GW`, dx: 0, dy: -26 }],
              series: [{ name: "Highest minus lowest", mark: "dot", pts: SPREAD }, { name: "Middle 80%", tone: "mid", mark: "ring", pts: xy(WHOLE, (_, i) => quantile(FAN[i], 0.9) - quantile(FAN[i], 0.1)) }] },
            { share: 0.3, y: { min: 0, max: 30, step: 10, minor: 2, title: "Days in each 1 °C", unit: "days", digits: 0 }, bars: [{ w: 0.86, tone: "mid", pts: WHOLE.map((t) => [t + 0.5, WORK.filter((d) => Math.floor(d.temp) === t).length]) }] },
          ]} />
        <Quant h={640} near="point" x={{ min: 3.5, max: 5.5, step: 0.5, minor: 5, title: "Average error, year after, % of demand", unit: "%", digits: 2 }}
          tip={(v, name, i) => `Run ranked ${name === "now" ? place : KINDS[+name.includes("straight")][i].place}, ${fmt(v, 2)}% on the year after`}
          alt={`How the 150 runs scored. ${SCORES.filter((v) => v < 3.9).length} missed by less than 3.9% of demand on the year after and ${STRAIGHT.size} nearly straight ones by ${point(KINDS[1][0].after)} to ${point(KINDS[1][STRAIGHT.size - 1].after)}. The worst missed by ${point(SCORES[149])}. Runs that did badly on the year after had nearly all done badly on the year they learned from, with a correlation of ${fmt(TOGETHER, 2)}.`}
          foot="One marker for each run, ranked from the lowest error on the year after to the highest. A hollow marker is a run with a nearly straight forecast. Both years count every day, days off included. A point is one percentage point of demand. SD, the standard deviation, is the usual distance from the mean. A correlation of 1 would mean the two years' scores moved exactly together."
          panels={[
            { share: 0.8, y: { min: 0, max: 80, step: 20, minor: 4, title: "Runs in each 0.1% point", unit: "runs", digits: 0 },
              bars: KINDS.map((set, k) => ({ name: KIND[k], w: 0.092, tone: k ? "pale" as const : "mid" as const, hot: (i: number) => BINS[i] === bin(r.after) && STRAIGHT.has(place) === !!k, pts: BINS.map((b): [number, number] => [b / 10 + 0.05, set.filter((o) => bin(o.after) === b).length]) })),
              draw: (X, Y) => <><text className="qt-lab" x={X(3.94)} y={Y(56)}>{SCORES.filter((v) => v < 3.9).length} runs under 3.9%</text><text className="qt-lab" x={X(4.88)} y={Y(22)} textAnchor="middle">{STRAIGHT.size} nearly straight{X(5.5) - X(3.5) > 380 && " forecasts"}</text></> },
            { y: { min: -6, max: 158, step: 50, minor: 5, title: "Rank, 1 has the lowest error", unit: "of 150", digits: 0 }, rules: [{ x: r.after, solid: true }],
              series: [...KINDS.map((set, k): QSeries => ({ name: KIND[k], line: false, tone: "mid", mark: k ? "ring" : "dot", r: 2.2, pts: set.map((o) => [o.after, o.place]) })), { name: "now", quiet: true, line: false, tone: "mark", r: 5, pts: [[r.after, place]] }],
              table: { at: "br", head: ["", "Year after", "Year learned from"], rows: [[`Run ranked ${place}`, point(r.after), point(r.seen)], both("Lowest", low), both("Median", (v) => quantile(v, 0.5)), both("Mean", mean), both("Highest", high), ["SD", ...[SCORES, OWN].map((v) => `${fmt(sd(v), 2)} points`)]] } },
            { y: { min: 3, max: 4.4, step: 0.5, minor: 5, title: "Average error, year learned from, %", unit: "%", digits: 2 },
              series: [...KINDS.map((set, k): QSeries => ({ name: `Year learned from${k ? ", nearly straight" : ""}`, quiet: true, line: false, tone: "mid", mark: k ? "ring" : "dot", r: 2.2, pts: set.map((o) => [o.after, o.seen]) })), { name: "now", quiet: true, line: false, tone: "mark", r: 5, pts: [[r.after, r.seen]] }],
              draw: (X, Y) => <><path className="qt-hair" d={`M${X(r.after)} ${Y(r.seen)}V${Y(3)}`} /><text className="qt-lab" x={X(3.5) + 12} y={Y(4.4) + 22}>Correlation {fmt(TOGETHER, 2)}</text></> },
          ]} />
      </div>
      <p className="sr-only" aria-live="polite">{`${picked}: average error ${point(r.after)} of demand on the year after, ${point(r.seen)} on the year it learned from`}</p>
    </Box>
  );
}
