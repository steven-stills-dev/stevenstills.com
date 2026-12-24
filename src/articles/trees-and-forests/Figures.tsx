import { useState } from "react";
import Box from "../../components/Box";
import DayCloud, { DAYS } from "../../components/DayCloud";
import Slider from "../../components/charts/Slider";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import { Scores, Steps } from "./parts";

/* The tree with six answers, in GW. Each pair is a working day, then a day off. */
const TUBES = [35.8, 32.1, 32.0, 28.6, 27.8, 24.9];
const tubeFor = (t: number, off: boolean) => (t < 5.6 ? 0 : t < 11 ? 2 : 4) + (off ? 1 : 0);

const MOUTH = 264, TALL = 160, FULL = 40, IN = 5;
type Pt = [number, number];
const bend = ([ax, ay]: Pt, [bx, by]: Pt) => `C${ax} ${(ay + by) / 2} ${bx} ${(ay + by) / 2} ${bx} ${by}`;

/** Pour a day in at the top; each question sends it one way or the other until it lands in a tube. */
export function Questions() {
  const [t, setT] = useState(8), [off, setOff] = useState(false);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const pick = tubeFor(t, off), tw = Math.min(60, w / 6 - 10);
  const first: Pt = [(w * 7) / 12, 38], cold: Pt = [w / 3, 116];
  const last = [1, 3, 5].map((k): Pt => [(w * k) / 6, 198]);
  const mouths = TUBES.map((_, i): Pt => [(w * (i + 0.5)) / 6, MOUTH]);
  const forks: [Pt, Pt][] = [[first, cold], [cold, last[0]], [cold, last[1]], [first, last[2]], ...mouths.map((m, i): [Pt, Pt] => [last[i >> 1], m])];
  const route = [first, ...(pick < 4 ? [cold] : []), last[pick >> 1], mouths[pick]];
  const pipes = `M${first[0]} 0V38` + forks.map(([a, b]) => `M${a[0]} ${a[1]}${bend(a, b)}`).join("");
  const level = (v: number) => MOUTH + TALL - IN - ((TALL - 2 * IN) * v) / FULL;
  const run = `M${first[0]} 0V38${route.slice(1).map((p, i) => bend(route[i], p)).join("")}V${level(TUBES[pick])}`;
  return (
    <Box title="A Tree With Six Answers" sub="GW" className="tf">
      <div className="mp-ctl">
        <Slider label="Temperature" min={-3} max={24} step={0.5} value={t} onChange={setT} digits={1} unit="°C" />
        <div className="mp-chips" role="group" aria-label="Type of day">
          {["Working day", "Day off"].map((n, i) => <button key={n} type="button" className={`chip${off === !!i ? " on" : ""}`} aria-pressed={off === !!i} onClick={() => setOff(!!i)}>{n}</button>)}
        </div>
      </div>
      <figure ref={ref} className="tf-plot" style={{ height: MOUTH + TALL + 26 }}>
        {w > 0 && (
          <svg width={w} height={MOUTH + TALL + 26} aria-hidden="true">
            <path className="tf-wall" d={pipes} /><path className="tf-bore" d={pipes} />
            {TUBES.map((v, i) => (
              <g key={i}>
                <clipPath id={`tf-t${i}`}><rect x={mouths[i][0] - tw / 2 + IN} y={MOUTH + IN} width={tw - 2 * IN} height={TALL - 2 * IN} rx={tw / 2 - IN} /></clipPath>
                <rect className="tf-tube" x={mouths[i][0] - tw / 2} y={MOUTH} width={tw} height={TALL} rx={tw / 2} />
                <rect className="tf-still" clipPath={`url(#tf-t${i})`} x={mouths[i][0] - tw / 2} y={level(v)} width={tw} height={TALL} />
                <text className={i === pick ? "on" : ""} x={mouths[i][0]} y={MOUTH + TALL + 20} textAnchor="middle">{fmt(v, 1)}</text>
              </g>
            ))}
            {forks.map(([a, b], i) => {
              // clear of the pipe: beside it where it falls steeply, above it where it runs nearly flat, by the tube at the end
              const s = b[0] < a[0] ? -1 : 1, flat = Math.abs(b[0] - a[0]) > b[1] - a[1], end = flat && i > 3;
              const x = end ? b[0] : (a[0] + b[0]) / 2, y = end ? b[1] - 20 : (a[1] + b[1]) / 2 - (flat ? 15 : 5);
              return <text key={i} x={x + s * (w < 260 ? 9 : 13)} y={y} textAnchor={s < 0 ? "end" : "start"}>{s < 0 ? "Yes" : "No"}</text>;
            })}
            <g key={pick}>
              <path className="tf-run" d={run} pathLength={1} />
              <g clipPath={`url(#tf-t${pick})`}><rect className="tf-in" x={mouths[pick][0] - tw / 2} y={level(TUBES[pick])} width={tw} height={MOUTH + TALL - level(TUBES[pick])} /></g>
            </g>
          </svg>
        )}
        {[[first, "Colder than 11.0 °C?"], [cold, "Colder than 5.6 °C?"], ...last.map((p) => [p, "Working day?"])].map(([p, q], i) => <span key={i} className="tf-q" aria-hidden="true" style={{ left: (p as Pt)[0], top: (p as Pt)[1] }}>{q as string}</span>)}
        <figcaption className="sr-only">A tree of pipes. The first question is whether the day is colder than 11.0 °C. If yes, the second is whether it is colder than 5.6 °C. The last is whether it is a working day. The six answers, working day then day off: below 5.6 °C, 35.8 and 32.1 GW; from 5.6 to 11.0 °C, 32.0 and 28.6 GW; warmer than that, 27.8 and 24.9 GW.</figcaption>
      </figure>
      <p className="sr-only" aria-live="polite">{`${fmt(t, 1)} °C, ${off ? "day off" : "working day"}: ${fmt(TUBES[pick], 1)} GW`}</p>
    </Box>
  );
}

/** The same tree on the dots, asked anything from one question to one short of a question a day. */
export function Staircase() {
  const [i, setI] = useState(2);
  const s = data.one[i];
  return (
    <Box title="One Tree's Forecast" sub="GW">
      <Steps label="Questions" stops={data.one.map((o) => o.questions)} i={i} onChange={setI} />
      <DayCloud days="working" lines={[{ name: "Forecast", values: s.values, at: s.at }]}
        alt={`The working days with a tree's forecast as a staircase. After ${s.questions} question${i ? "s" : ""} its average miss is ${fmt(s.seen, 1)}% on the year it learned from and ${fmt(s.after, 1)}% on the year after.`} />
      <Scores seen={s.seen} after={s.after} top={8} />
    </Box>
  );
}

const MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"];
const SQUARES = DAYS.map((d) => { const [day, m] = d.date.split(" "); return { x: Number(day) - 1, y: MONTHS.indexOf(m.slice(0, 3)) }; });
const ROW = 16, LEFT = 32;

// DayCloud draws one path a line, so the older trees go down as one, there and back again along the same steps
const older = (n: number) => {
  const all = data.trees.slice(0, Math.min(n - 1, 20)).map((t, k) => (k % 2 ? { at: [...t.at].reverse(), values: [...t.values].reverse() } : t));
  return { at: all.flatMap((t) => t.at), values: all.flatMap((t) => t.values) };
};

/** Add trees, each shown its own draw of the days, and watch the average settle. */
export function Forest() {
  const [i, setI] = useState(5);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const f = data.forest[i], c = (w - LEFT) / 31, saw = f.saw.split("1").length - 1;
  return (
    <Box title="A Forest's Forecast" sub="GW" className="tf-many">
      <Steps label="Trees" stops={data.forest.map((o) => o.trees)} i={i} onChange={setI} />
      <div className="mp-pair">
        <DayCloud h={380} days="working" lines={[...(i ? [{ name: f.trees > 20 ? "Twenty older trees" : "Older trees", ...older(f.trees), tone: "mid" as const }] : []), { name: "Newest tree", ...f.newest, tone: "ink" }, { name: "Average", ...f.average }]}
          alt={i ? `The working days with the staircase of tree ${f.trees} in black, ${Math.min(f.trees - 1, 20)} of the trees before it in grey, and the average of all ${f.trees} in orange. The more trees there are, the smoother the average.` : "The working days with one tree's forecast, a jagged staircase."} />
        <figure className="tf-days">
          <p>Days shown to tree {f.trees}</p>
          <div ref={ref}>
            {w > 0 && (
              <svg width={w} height={ROW * 12} aria-hidden="true">
                {MONTHS.map((m, y) => <text key={m} x={0} y={y * ROW + 11}>{m}</text>)}
                {SQUARES.map((s, k) => <rect key={k} className={f.saw[k] === "1" ? "on" : ""} x={LEFT + s.x * c + 0.75} y={s.y * ROW + 0.75} width={c - 2.5} height={ROW - 3} rx={2} />)}
              </svg>
            )}
          </div>
          <figcaption className="sr-only">A calendar of the 366 days. Tree {f.trees} was shown {saw} of them.</figcaption>
        </figure>
      </div>
    </Box>
  );
}
