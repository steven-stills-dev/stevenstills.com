import { axisTicks, tickDecimals } from "./charts/geom";
import { fmt } from "../lib/format";
import { useSize } from "../lib/useSize";
import { useSeen } from "./Liquid";

export type Chart =
  | { kind: "bars"; unit: string; items: { label: string; value: number }[]; mark: number }
  | { kind: "lines"; unit: string; x: string[]; series: { name: string; values: number[]; tone: "mark" | "ink" | "mute" }[] };

// headroom, so the tallest bar never fills its tube to the brim
const ticksFor = (max: number) => axisTicks(max * 1.08, 4);

/** Draw a chart as liquid: bars rise in inset wells, lines pour along the plot. */
export default function LiquidChart({ chart, alt }: { chart: Chart; alt: string }) {
  return (
    <figure className="lchart">
      {chart.kind === "bars" ? <Bars c={chart} /> : <Lines c={chart} />}
      <figcaption className="sr-only">{alt}</figcaption>
    </figure>
  );
}

function Axis({ ticks, unit, d }: { ticks: number[]; unit: string; d: number }) {
  const top = ticks[ticks.length - 1];
  return (
    <div className="lc-axis" aria-hidden="true">
      <span className="lc-unit">{unit}</span>
      {ticks.map((t) => <span key={t} className="lc-tick" style={{ bottom: `${(t / top) * 100}%` }}><b>{fmt(t, d)}</b></span>)}
    </div>
  );
}

function Bars({ c }: { c: Extract<Chart, { kind: "bars" }> }) {
  const ref = useSeen<HTMLDivElement>();
  const ticks = ticksFor(Math.max(...c.items.map((i) => i.value)));
  const top = ticks[ticks.length - 1];
  const d = tickDecimals(ticks[1] - ticks[0]);
  const vd = c.items.some((i) => i.value % 1 !== 0) ? (top < 10 ? 2 : 1) : 0;
  return (
    <div ref={ref} className="lc lc-bars">
      <Axis ticks={ticks} unit={c.unit} d={d} />
      <div className="lc-plot" role="list">
        {c.items.map((it, i) => (
          <div key={it.label} className={`lc-col${i === c.mark ? " mark" : ""}`} style={{ ["--v" as string]: it.value / top, ["--i" as string]: i }} tabIndex={0} role="listitem"
            aria-label={`${it.label}: ${fmt(it.value, vd)} ${c.unit}`}>
            <div className="lc-well">
              <div className="lc-liq">
                <svg className="wave" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10 Q25 0 50 10 T100 10 T150 10 T200 10 V20 H0Z" /></svg>
              </div>
            </div>
            <span className="lc-val" aria-hidden="true">{fmt(it.value, vd)}</span>
            <span className="lc-x" aria-hidden="true">{it.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Lines({ c }: { c: Extract<Chart, { kind: "lines" }> }) {
  const seen = useSeen<HTMLDivElement>();
  const [ref, { w, h }] = useSize<HTMLDivElement>();
  const ticks = ticksFor(Math.max(...c.series.flatMap((s) => s.values)));
  const top = ticks[ticks.length - 1];
  const d = tickDecimals(ticks[1] - ticks[0]);
  const X = (i: number) => (i / (c.x.length - 1)) * w;
  const Y = (v: number) => h - (v / top) * h;
  // primary lines draw last so they sit on top
  const order = [...c.series].sort((a, b) => (a.tone === "mark" ? 1 : 0) - (b.tone === "mark" ? 1 : 0));
  return (
    <div ref={seen} className="lc lc-lines" aria-hidden="true">
      <Axis ticks={ticks} unit={c.unit} d={d} />
      <div className="lc-plot">
        <div ref={ref} className="lc-svg">
          {w > 0 && (
            <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
              {order.map((s, k) => (
                <path key={s.name} className={`lc-line ${s.tone}`} pathLength={1} style={{ ["--i" as string]: k }}
                  d={s.values.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("")} />
              ))}
              {order.map((s) => s.values.map((v, i) => (
                <circle key={s.name + i} className={`lc-dot ${s.tone}`} cx={X(i)} cy={Y(v)} r={3.5}><title>{`${s.name}, ${c.x[i]}: ${fmt(v, 2)}${c.unit}`}</title></circle>
              )))}
            </svg>
          )}
        </div>
        <div className="lc-xs" aria-hidden="true">{c.x.map((x) => <span key={x}>{x}</span>)}</div>
      </div>
      <ul className="lc-legend" aria-hidden="true">
        {c.series.map((s) => <li key={s.name} className={s.tone}><i />{s.name}</li>)}
      </ul>
    </div>
  );
}
