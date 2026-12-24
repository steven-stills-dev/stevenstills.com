import { useMemo, useState, type MouseEvent } from "react";
import Box from "../../components/Box";
import { DAYS } from "../../components/DayCloud";
import { ChartTip } from "../../components/charts/ChartTip";
import Slider from "../../components/charts/Slider";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./machine-learning.css";

const RULE = 14.2, FIRST = [1, 4, 8, 19, 23];   // the house's own switching point, and the days shown to begin with
const HOUSE = "M-8.5 0V-10L0 -17.5L8.5 -10V0Z";

/** Show an imaginary house one more day and watch the stretch of temperatures the machine is unsure about close up. */
export function HeatingRule() {
  const [days, setDays] = useState(FIRST), [t, setT] = useState(13);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const on = Math.max(...days.filter((d) => d < RULE)), off = Math.min(...days.filter((d) => d > RULE)), known = days.includes(t);
  const X = (v: number) => 14 + (v / 25) * (w - 28);
  const put: { d: number; row: number }[] = [];
  for (const d of [...days, ...(known ? [] : [t])]) {
    let row = 0;
    while (put.some((p) => p.row === row && Math.abs(X(p.d) - X(d)) < 22)) row++;
    put.push({ d, row });
  }
  const BASE = w > 600 ? 40 : 78;   // houses only pile up where the scale is short
  return (
    <Box title="When the Heating Goes On">
      <div className="mac-acts">
        <Slider label="Next day" min={0} max={25} value={t} onChange={setT} unit="°C" />
        <button type="button" className="chip on" aria-disabled={known} onClick={() => !known && setDays([...days, t])}>Show it this day</button>
        <button type="button" className="chip" onClick={() => { setDays(FIRST); setT(13); }}>Start again</button>
      </div>
      <div ref={ref} className="mac-rule">
        {w > 0 && (
          <svg width={w} height={BASE + 66} aria-hidden="true">
            {put.map(({ d, row }) => (
              <path key={d} className={`mac-house${days.includes(d) ? (d < RULE ? " on" : "") : " next"}`} d={HOUSE} transform={`translate(${X(d)} ${BASE - 8 - row * 24})`} />
            ))}
            <rect className="mac-warm" x={X(0) - 9} y={BASE + 6} width={X(on) - X(0) + 9} height={16} rx={8} />
            <rect className="mac-gap" x={X(on)} y={BASE + 6} width={X(off) - X(on)} height={16} rx={8} />
            <rect className="mac-tube" x={1} y={BASE} width={w - 2} height={28} rx={14} />
            {[0, 5, 10, 15, 20, 25].map((v) => <text key={v} x={X(v)} y={BASE + 48} textAnchor={v === 25 ? "end" : "middle"} dx={v === 25 ? 12 : 0}>{v}{v === 25 ? " °C" : ""}</text>)}
          </svg>
        )}
      </div>
      <div className="legend">
        <span><i className="mac-k-on" />Heating on</span><span><i className="mac-k-off" />Heating off</span><span><i className="mac-k-gap" />Not sure yet</span>
      </div>
      <p className="mac-score" aria-live="polite"><span>Days shown <b>{days.length}</b></span><span>Heating goes on between <b>{on} and {off} °C</b></span></p>
      <p className="sr-only">A temperature scale from 0 to 25 °C with a small house at each day shown so far. The heating was on at 1, 4 and 8 °C and off at 19 and 23 °C, so the stretch between 8 and 19 °C is still unknown. Each new day inside that stretch makes it shorter; days outside it change nothing.</p>
    </Box>
  );
}

const L = 34, R = 10, T = 26, B = 30, H = 340;   // the same frame as DayCloud, which can't show some of its days
const LAST = data.steps.length - 1;
const since = (n: number) => new Date(Date.UTC(2024, 9, 1 - n)).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Add days of history to a model and see its idea of a working day, and its average miss on the following year, change. */
export function MoreDays() {
  const [n, setN] = useState(150);
  const [ref, { w }] = useSize<HTMLDivElement>(), [side, { w: sw }] = useSize<HTMLDivElement>();
  const X = (t: number) => L + ((t + 3) / 27) * (w - L - R), Y = (g: number) => T + ((41 - g) / 21) * (H - T - B);
  const SX = (d: number) => 30 + (d / 360) * (sw - 44), SY = (m: number) => T + ((9 - m) / 9) * (H - T - B);
  const step = data.steps[n / 15 - 1], seen = DAYS.slice(DAYS.length - n).filter((d) => !d.off);
  return (
    <Box title="Learning From More Days">
      <Slider label="Days seen" min={15} max={360} step={15} value={n} onChange={setN} unit="days" />
      <div className="mac-pair">
        <figure className="cloud">
          <div ref={ref} style={{ height: H }}>
            {w > 0 && (
              <svg width={w} height={H} aria-hidden="true">
                <text className="cl-u" x={0} y={12}>GW</text>
                {[20, 25, 30, 35, 40].map((t) => <text key={t} x={L - 12} y={Y(t) + 4} textAnchor="end">{t}</text>)}
                {[0, 5, 10, 15, 20].map((t) => <text key={t} x={X(t)} y={H - 6} textAnchor="middle">{t}{t === 20 ? " °C" : ""}</text>)}
                {data.test.temp.map((t, i) => <circle key={i} className="mac-later" cx={X(t)} cy={Y(data.test.gw[i])} r={3.2} />)}
                {seen.map((d) => <circle key={d.date} className="mac-seen" cx={X(d.temp)} cy={Y(d.gw)} r={3.2} />)}
                <path className="cl-line mark" d={step.line.map((v, i) => `${i ? "L" : "M"}${X(data.grid[i]).toFixed(1)} ${Y(v).toFixed(1)}`).join("")} />
              </svg>
            )}
          </div>
          <ul className="lc-legend" aria-hidden="true">
            <li className="dot mac-l-seen"><i />Working day it has seen</li><li className="dot mac-l-later"><i />Working day in the year after</li><li className="mark"><i />Forecast</li>
          </ul>
          <figcaption className="sr-only">Working days, temperature against demand. With {n} days of history, back to {since(n)}, the model expects {fmt(step.line[1], 1)} GW on a working day at 0 °C and {fmt(step.line[21], 1)} GW at 20 °C.</figcaption>
        </figure>
        <figure>
          <div ref={side}>
            {sw > 0 && (
              <svg width={sw} height={H} aria-hidden="true">
                <text x={0} y={12} className="u">%</text>
                {[0, 3, 6, 9].map((t) => <text key={t} x={18} y={SY(t) + 4} textAnchor="end">{t}</text>)}
                {[90, 180, 270, 360].filter((t) => sw > 250 || t !== 270).map((t) => <text key={t} x={SX(t)} y={H - 6} textAnchor={t === 360 ? "end" : "middle"} dx={t === 360 ? 12 : 0}>{t}{t === 360 ? " days" : ""}</text>)}
                <path className="mac-curve" d={data.steps.map((s, i) => `${i ? "L" : "M"}${SX(s.n).toFixed(1)} ${SY(s.miss).toFixed(1)}`).join("")} />
                <circle className="mac-ball" cx={SX(n)} cy={SY(step.miss)} r={10} />
              </svg>
            )}
          </div>
          <p className="mac-score" aria-live="polite"><span>Average miss, year after <b>{fmt(step.miss, 1)}%</b></span></p>
          <figcaption className="sr-only">Average miss on the following year by days of history: {fmt(data.steps[0].miss, 1)}% at 15 days, {fmt(data.steps[9].miss, 1)}% at 150, {fmt(data.steps[13].miss, 1)}% at 210, {fmt(data.steps[17].miss, 1)}% at 270 and {fmt(data.steps[LAST].miss, 1)}% at 360.</figcaption>
        </figure>
      </div>
    </Box>
  );
}

interface Marked { m: number; d: number; day: string; said: number; used: number; miss: number }
const mark = (start: number, said: number[], used: number[]): Marked[] => said.map((s, i) => {
  const at = new Date(Date.UTC(start, 9, 1 + i));
  return { m: (at.getUTCMonth() + 3) % 12, d: at.getUTCDate(), day: at.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }), said: s, used: used[i], miss: (Math.abs(used[i] - s) / used[i]) * 100 };
});
const YEARS = [{ name: "The year it learned from", avg: data.avg[0], days: mark(2023, data.own, DAYS.map((d) => d.gw)) }, { name: "The year it hadn't seen", avg: data.avg[1], days: mark(2024, data.next.said, data.next.used) }];
const WORST = YEARS[1].days.reduce((a, b) => (b.miss > a.miss ? b : a));
const MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"];

function YearOfMisses({ name, avg, days }: (typeof YEARS)[number]) {
  const [ref, { w }] = useSize<HTMLDivElement>(), [hi, setHi] = useState<Marked | null>(null);
  const col = (w - 34) / 31, row = Math.max(16, col * 1.45), r = (miss: number) => Math.sqrt(miss) * col * 0.2;
  const X = (d: number) => 34 + (d - 0.5) * col, Y = (m: number) => (m + 0.5) * row + 6;
  const dots = useMemo(() => [...days].sort((a, b) => +(a === WORST) - +(b === WORST) || b.miss - a.miss), [days]);
  const move = (e: MouseEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const m = Math.floor((e.clientY - b.top - 6) / row), d = Math.floor((e.clientX - b.left - 34) / col) + 1;
    setHi(days.find((x) => x.m === m && x.d === d) ?? null);
  };
  return (
    <figure>
      <p className="mac-year">{name}<b>{fmt(avg, 1)}%</b></p>
      <div ref={ref} className="mac-cal">
        {w > 0 && (
          <svg width={w} height={12 * row + 12} aria-hidden="true" onMouseMove={move} onMouseLeave={() => setHi(null)}>
            {MONTHS.map((m, i) => <text key={m} x={0} y={Y(i) + 4}>{m}</text>)}
            {dots.map((x) => <circle key={x.day} className={x === WORST ? "mac-worst" : "mac-miss"} cx={X(x.d)} cy={Y(x.m)} r={Math.max(0.8, r(x.miss))} />)}
          </svg>
        )}
        {hi && <ChartTip x={X(hi.d)} y={Y(hi.m)} cw={w} title={hi.day} rows={[{ name: "Expected", value: `${fmt(hi.said, 1)} GW`, color: "transparent" }, { name: "Used", value: `${fmt(hi.used, 1)} GW`, color: "transparent" }]} />}
      </div>
    </figure>
  );
}

/** The same model marked on the year it learned from and on the one after, a dot a day, sized by how far out it was. */
export function TwoYears() {
  return (
    <Box title="Miss on Each Day" sub="% of demand">
      <div className="mac-years">{YEARS.map((y) => <YearOfMisses key={y.name} {...y} />)}</div>
      <p className="sr-only">Two calendars with a dot for every day, sized by how far out the model was. On the year it learned from the average miss is {fmt(YEARS[0].avg, 1)}%; on the year it hadn't seen it is {fmt(YEARS[1].avg, 1)}%. The largest dot is {WORST.day}, when the model expected {fmt(WORST.said, 1)} GW and the country used {fmt(WORST.used, 1)} GW, a miss of {fmt(WORST.miss, 0)}%.</p>
    </Box>
  );
}
