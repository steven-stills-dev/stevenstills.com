import { useState } from "react";
import Box from "../../components/Box";
import DayCloud, { DAYS } from "../../components/DayCloud";
import { TONE } from "../../components/charts/Quant";
import Slider from "../../components/charts/Slider";
import { fmt } from "../../lib/format";
import { mean, sd } from "../../lib/stats";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import { Curve, SCORED, Sheet, Steps, plural, scoreTable } from "./parts";

/* The tree with six answers: the days in each tube, highest forecast first. Each pair is a working day, then a day off. */
const TUBES = Array.from({ length: 6 }, (_, k) => { const gw = DAYS.filter((_, i) => data.leaf[i] === String(k)).map((d) => d.gw); return { gw, says: mean(gw), sd: sd(gw) }; });
const tubeFor = (t: number, off: boolean) => (t < 5.6 ? 0 : t < 11 ? 2 : 4) + (off ? 1 : 0);
const through = (...tubes: number[]) => tubes.flatMap((k) => TUBES[k].gw);

const MOUTH = 292, TALL = 190, FULL = 40;
type Pt = [number, number];
const bend = ([ax, ay]: Pt, [bx, by]: Pt) => `C${ax} ${(ay + by) / 2} ${bx} ${(ay + by) / 2} ${bx} ${by}`;
const level = (v: number) => MOUTH + TALL * (1 - v / FULL);

/** Pour a day in at the top; each question sends it one way or the other until it lands in a tube. */
export function Questions() {
  const [t, setT] = useState(8), [off, setOff] = useState(false);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const small = w < 520, L = small ? 54 : 58, R = small ? 1 : 18, c = (w - L - R) / 6;
  const pick = tubeFor(t, off), tw = Math.min(92, c - 10), X = (columns: number) => L + c * columns;
  const first: Pt = [X(3.5), 44], cold: Pt = [X(2), 130];
  const last = [1, 3, 5].map((k): Pt => [X(k), 216]);
  const mouths = TUBES.map((_, i): Pt => [X(i + 0.5), MOUTH]);
  const forks: [Pt, Pt][] = [[first, cold], [cold, last[0]], [cold, last[1]], [first, last[2]], ...mouths.map((m, i): [Pt, Pt] => [last[i >> 1], m])];
  const route = [first, ...(pick < 4 ? [cold] : []), last[pick >> 1], mouths[pick]];
  const pipes = `M${first[0]} 0V38` + forks.map(([a, b]) => `M${a[0]} ${a[1]}${bend(a, b)}`).join("");
  const run = `M${first[0]} 0V38${route.slice(1).map((p, i) => bend(route[i], p)).join("")}V${level(TUBES[pick].says)}`;
  const asks: [Pt, string, number[]][] = [[first, "Colder than 11.0 °C?", through(0, 1, 2, 3, 4, 5)], [cold, "Colder than 5.6 °C?", through(0, 1, 2, 3)], ...last.map((p, k): [Pt, string, number[]] => [p, "Working day?", through(2 * k, 2 * k + 1)])];
  const rows: [string, (k: number) => string][] = [["Forecast", (k) => fmt(TUBES[k].says, 1) + (small ? "" : " GW")], ["Days", (k) => fmt(TUBES[k].gw.length)], [small ? "SD, GW" : "SD", (k) => fmt(TUBES[k].sd, 1) + (small ? "" : " GW")]];
  return (
    <Box title="Decision Tree With Six Demand Forecasts" className="tf">
      <div className="mp-ctl">
        <Slider label="Temperature" min={-3} max={24} step={0.5} value={t} onChange={setT} digits={1} unit="°C" />
        <div className="mp-chips" role="group" aria-label="Type of day">
          {["Working day", "Day off"].map((n, i) => <button key={n} type="button" className={`chip${off === !!i ? " on" : ""}`} aria-pressed={off === !!i} onClick={() => setOff(!!i)}>{n}</button>)}
        </div>
      </div>
      <figure ref={ref} className="qt mp-sheet tf-plot">
        {w > 0 && (
          <svg width={w} height={MOUTH + TALL + 64} aria-hidden="true">
            <Sheet l={L} r={w - R} t={MOUTH} b={MOUTH + TALL} max={FULL} title="Average demand, GW" />
            <path className="tf-wall" d={pipes} /><path className="tf-bore" d={pipes} />
            {TUBES.map((tube, k) => {
              const x = mouths[k][0] - tw / 2;
              return (
                <g key={k}>
                  <rect className="tf-still" x={x} y={level(tube.says)} width={tw} height={MOUTH + TALL - level(tube.says)} />
                  {k === pick && <g key={pick}><path className="tf-run" d={run} pathLength={1} /><rect className="tf-in" x={x} y={level(tube.says)} width={tw} height={MOUTH + TALL - level(tube.says)} /></g>}
                  {/* one dot a day, spread across the tube so they don't hide each other */}
                  <path className="tf-days-in" d={tube.gw.map((v, i) => `M${(x + 5 + ((i * 0.618) % 1) * (tw - 10)).toFixed(1)} ${level(v).toFixed(1)}h0`).join("")} />
                  <path className="tf-level" d={`M${x} ${level(tube.says)}h${tw}`} /><rect className="tf-tube" x={x} y={MOUTH} width={tw} height={TALL} rx={2} />
                  {rows.map(([name, f], r) => <text key={name} className={r ? undefined : k === pick ? "on now" : "on"} x={mouths[k][0]} y={MOUTH + TALL + 20 + r * 18} textAnchor="middle">{f(k)}</text>)}
                </g>
              );
            })}
            {rows.map(([name], r) => <text key={name} x={0} y={MOUTH + TALL + 20 + r * 18}>{name}</text>)}
            {forks.map(([a, b], i) => {
              // clear of the pipe: beside it where it falls steeply, above it where it runs nearly flat, by the tube at the end
              const s = b[0] < a[0] ? -1 : 1, flat = Math.abs(b[0] - a[0]) > b[1] - a[1], end = flat && i > 3;
              if (i > 3 && w < 300) return null;   // no room by the tubes on the smallest phones, and the forks above show yes is the left one
              const x = end ? b[0] : (a[0] + b[0]) / 2, y = end ? b[1] - 20 : (a[1] + b[1]) / 2 - (flat ? 15 : 5);
              return <text key={i} x={x + s * (small ? 9 : 13)} y={y} textAnchor={s < 0 ? "end" : "start"}>{s < 0 ? "Yes" : "No"}</text>;
            })}
          </svg>
        )}
        {asks.map(([p, q, gw], i) => <span key={i} className="tf-q" aria-hidden="true" style={{ left: p[0], top: p[1] }}>{q}<small>{plural(gw.length, "day")}<i>, average {fmt(mean(gw), 1)} GW</i></small></span>)}
        <p className="qt-foot">Each dot is one of the 366 days from 1 October 2023 to 30 September 2024, at the demand it had. A tube is filled to the average of its days, which is the forecast it gives, and SD, the standard deviation, is how far those days typically sit from it.</p>
        <figcaption className="sr-only">{`A tree of pipes. The first question, asked of all ${DAYS.length} days, is whether the day is colder than 11.0 °C. If yes, the second is whether it is colder than 5.6 °C. The last is whether it is a working day. The six answers, working day then day off: `}{["below 5.6 °C", "from 5.6 to 11.0 °C", "warmer than that"].map((name, k) => `${name}, ${[2 * k, 2 * k + 1].map((i) => `${fmt(TUBES[i].says, 1)} GW from ${TUBES[i].gw.length} days`).join(" and ")}`).join("; ")}.</figcaption>
      </figure>
      <p className="sr-only" aria-live="polite">{`${fmt(t, 1)} °C, ${off ? "day off" : "working day"}: ${fmt(TUBES[pick].says, 1)} GW`}</p>
    </Box>
  );
}

const pc = (v: number) => `${fmt(v, 1)}%`;

/** The same tree on the dots, asked anything from one question to one short of a question a day, and what each size of tree scores. */
export function Staircase() {
  const [i, setI] = useState(2);
  const s = data.one[i], best = data.one.reduce((a, o) => (o.after < a.after ? o : a)), all = data.one.map((o) => ({ ...o, n: o.questions }));
  return (
    <Box title="Decision Tree Forecast by Number of Questions" className="tf">
      <Steps label="Questions" stops={data.one.map((o) => o.questions)} i={i} onChange={setI} />
      <div className="mp-pair top">
        <DayCloud days="working" top={46} table={scoreTable(s)} foot={SCORED} lines={[{ name: "Forecast", values: s.values, at: s.at, fits: "work", fitted: s.fitted }]}
          alt={`The working days with a tree's forecast as a staircase, and the error on each day underneath. After ${plural(s.questions, "question")} its average error is ${pc(s.seen)} of demand on the year it learned from and ${pc(s.after)} on the year after.`} />
        <Curve runs={all} now={s.questions} noun="question" label={[best.questions, 16, -64]} y={{ min: 0, max: 8, step: 2, minor: 4 }} gap={6} rules={[{ y: data.refs.line, text: `Straight regression, ${pc(data.refs.line)}`, end: true }]}
          foot="Hidden days are scored by trees of the same size grown without them, about two months hidden at a time. The difference is the year after minus the year learned from, in percentage points, and the straight regression is scored on the year after."
          alt={`Average error against the number of questions, as a share of demand. ${data.one.map((o) => `${plural(o.questions, "question")}: ${pc(o.seen)} on the year learned from, ${pc(o.hidden)} on hidden days, ${pc(o.after)} on the year after.`).join(" ")}`} />
      </div>
    </Box>
  );
}

const MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"];
const SQUARES = DAYS.map((d) => { const [day, m] = d.date.split(" "); return { x: Number(day) - 1, y: MONTHS.indexOf(m.slice(0, 3)) }; });
const ROW = 13, LEFT = 32, TIMES = ["Never", "Once", "Twice", "3 or more"], SHADE = ["var(--qt-bg)", "#C3CBC6", TONE.mid, "var(--ink)"];

// DayCloud draws one path a line, so the older trees go down as one, there and back again along the same steps
const older = (n: number) => {
  const all = data.trees.slice(0, Math.min(n - 1, 20)).map((t, k) => (k % 2 ? { at: [...t.at].reverse(), values: [...t.values].reverse() } : t));
  return { at: all.flatMap((t) => t.at), values: all.flatMap((t) => t.values) };
};

/** Add trees, each shown its own draw of the days, and watch the average settle. */
export function Forest() {
  const [i, setI] = useState(5);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const f = data.forest[i], c = (w - LEFT) / 31, times = [...f.saw].map((n) => Math.min(Number(n), 3)), count = TIMES.map((_, k) => times.filter((n) => n === k).length);
  const last = data.grow[data.grow.length - 1], nine = data.one.find((o) => o.questions === 9)!, [best, worst] = data.alone;
  return (
    <Box title="Random Forest Forecast by Number of Trees" className="tf">
      <Steps label="Trees" stops={data.forest.map((o) => o.trees)} i={i} onChange={setI} />
      <div className="mp-pair top">
        <DayCloud days="working" h={590} top={46} table={scoreTable(f)} foot={SCORED} lines={[{ name: f.trees > 20 ? "Twenty older trees" : "Older trees", ...older(f.trees), tone: "pale" }, { name: "Newest tree", ...f.newest, tone: "ink" }, { name: "Average of all trees", ...f.average, fits: "work", fitted: f.fitted }]}
          alt={i ? `The working days with the staircase of tree ${f.trees} in black, ${Math.min(f.trees - 1, 20)} of the trees before it in grey, and the average of all ${f.trees} in orange, with that average's error on each day underneath. The more trees there are, the smoother the average.` : "The working days with one tree's forecast, a jagged staircase, and its error on each day underneath."} />
        <div className="tf-side">
          <Curve h={300} runs={data.grow} now={f.trees} noun="tree" label={[last.n, -14, -14]} y={{ min: 2.5, max: 5.4, step: 0.5, minor: 5 }} luck={{ name: "Range of 19 in 20 random picks", pts: data.grow.map((g) => [g.n, g.low, g.high]), alone: data.alone }}
            rules={[{ y: nine.after, text: `Nine-question tree, ${pc(nine.after)}`, end: true }, { y: data.refs.bent, text: `Bent regression, ${pc(data.refs.bent)}`, end: true, low: true }]}
            foot="Each marker averages the first trees grown, and the band holds 19 in 20 of 2,000 random picks of that many, so its height is luck. Hidden days are scored by the trees that never saw them, once every day has one. The dashed lines, a single tree and a regression with one bend in it, are scored on the year after."
            alt={`Average error against the number of trees. One tree alone misses the year after by anything from ${pc(best)} to ${pc(worst)} of demand; the average of all ${last.n} misses it by ${pc(last.after)}.`} />
          <figure className="qt tf-days">
            <p>Times Each Day Was Shown to Tree {f.trees}</p>
            <ul className="qt-key" aria-hidden="true">{TIMES.map((n, k) => <li key={n}><i style={{ background: SHADE[k] }} />{n}, {plural(count[k], "day")}</li>)}</ul>
            <div ref={ref}>
              {w > 0 && (
                <svg width={w} height={ROW * 12 + 38} aria-hidden="true">
                  {MONTHS.map((m, y) => <text key={m} x={0} y={y * ROW + 10.5}>{m}</text>)}
                  {SQUARES.map((s, k) => <rect key={k} x={LEFT + s.x * c} y={s.y * ROW} width={c} height={ROW} style={{ fill: SHADE[times[k]] }} />)}
                  {[1, 5, 10, 15, 20, 25, 30].map((d) => <text key={d} x={LEFT + (d - 0.5) * c} y={ROW * 12 + 16} textAnchor="middle">{d}</text>)}
                  <text className="qt-ax" x={LEFT + 15.5 * c} y={ROW * 12 + 34} textAnchor="middle">Day of the month</text>
                </svg>
              )}
            </div>
            <figcaption className="sr-only">{`A calendar of the 366 days. Tree ${f.trees} was shown ${DAYS.length - count[0]} of them, ${count[2] + count[3]} more than once.`}</figcaption>
          </figure>
        </div>
      </div>
    </Box>
  );
}
