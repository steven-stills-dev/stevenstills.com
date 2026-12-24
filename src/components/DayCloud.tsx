import { useId, useMemo, useState, type MouseEvent } from "react";
import days from "../data/maths/days.json";
import grid from "../data/maths/grid.json";
import { fmt } from "../lib/format";
import { useSize } from "../lib/useSize";
import { ChartTip } from "./charts/ChartTip";

/** Every day of the year the maths articles learn from: 1 October 2023 to 30 September 2024. */
export const DAYS = days.temp.map((temp, i) => ({ temp, gw: days.gw[i], off: days.off[i] === 1, date: new Date(Date.UTC(2023, 9, 1 + i)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) }));
/** The temperatures a model's curve is drawn at, -3 to 24 °C in quarter degrees. */
export const GRID: number[] = grid;

export interface CloudLine { name: string; values: number[]; tone?: "mark" | "ink" | "mid"; at?: number[] }
const XT = [0, 5, 10, 15, 20], YT = [20, 25, 30, 35, 40, 45];
const L = 34, R = 10, B = 30;

/** One dot a day, temperature across and GB demand up, with any number of model lines through it. `misses` hang a bar from each dot to the line. `paired` prints the unit over the axis, for a chart that shares its panel with another. `top` is the GW at the top of the picture. */
export default function DayCloud({ lines = [], misses = [], days: only = "all", h = 420, paired = false, top = 41, alt }: {
  lines?: CloudLine[]; misses?: { temp: number; gw: number; line: number }[]; days?: "all" | "working"; h?: number; paired?: boolean; top?: number; alt: string;
}) {
  const [ref, { w }] = useSize<HTMLDivElement>();
  const [hi, setHi] = useState<number | null>(null), clip = useId();
  const T = paired ? 26 : 10;
  const X = (t: number) => L + ((t + 3) / 27) * (w - L - R);
  const Y = (g: number) => T + ((top - g) / (top - 20)) * (h - T - B);
  const shown = useMemo(() => DAYS.filter((d) => only === "all" || !d.off), [only]);
  const move = (e: MouseEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
    let best = -1, bd = 324;
    shown.forEach((d, i) => { const q = (X(d.temp) - mx) ** 2 + (Y(d.gw) - my) ** 2; if (q < bd) { bd = q; best = i; } });
    setHi(best < 0 ? null : best);
  };
  const p = hi == null ? null : shown[hi];
  return (
    <figure className="cloud">
      <div ref={ref} className="cloud-plot" style={{ height: h }}>
        {w > 0 && (
          <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true" onMouseMove={move} onMouseLeave={() => setHi(null)}>
            {paired && <text className="cl-u" x={0} y={12}>GW</text>}
            <clipPath id={clip}><rect x={L} y={T - 8} width={w - L} height={h - T - B + 8} /></clipPath>
            {YT.filter((t) => t <= top).map((t) => <text key={t} x={L - 12} y={Y(t) + 4} textAnchor="end">{t}</text>)}
            {XT.map((t) => <text key={t} x={X(t)} y={h - 6} textAnchor="middle">{t}{t === 20 ? " °C" : ""}</text>)}
            {shown.map((d, i) => <circle key={i} className={d.off ? "cl-off" : "cl-day"} cx={X(d.temp)} cy={Y(d.gw)} r={3.2} />)}
            {misses.map((m, i) => <path key={i} className="cl-miss" d={`M${X(m.temp)} ${Y(m.gw)}V${Y(m.line)}`} />)}
            {lines.map((l) => <path key={l.name} clipPath={`url(#${clip})`} className={`cl-line ${l.tone ?? "mark"}`} d={l.values.map((v, i) => `${i ? "L" : "M"}${X((l.at ?? GRID)[i]).toFixed(1)} ${Y(v).toFixed(1)}`).join("")} />)}
            {misses.map((m, i) => <circle key={i} className="cl-pick" cx={X(m.temp)} cy={Y(m.gw)} r={4.5} />)}
            {p && <circle className="cl-hi" cx={X(p.temp)} cy={Y(p.gw)} r={6.5} />}
          </svg>
        )}
        {p && <ChartTip x={X(p.temp)} y={Y(p.gw)} cw={w} title={p.date} rows={[{ name: "Temperature", value: `${fmt(p.temp, 1)} °C`, color: "transparent" }, { name: p.off ? "Demand, day off" : "Demand, working day", value: `${fmt(p.gw, 1)} GW`, color: "transparent" }]} />}
      </div>
      <ul className="lc-legend" aria-hidden="true">
        <li className="dot"><i />Working day</li>
        {only === "all" && <li className="ring"><i />Weekend or holiday</li>}
        {lines.map((l) => <li key={l.name} className={l.tone ?? "mark"}><i />{l.name}</li>)}
      </ul>
      <figcaption className="sr-only">{alt}</figcaption>
    </figure>
  );
}
