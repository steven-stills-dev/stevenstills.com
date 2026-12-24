import { useState, type MouseEvent } from "react";
import { fmt, MON } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import { axisTicks, niceStep, ramp, tickDecimals, PAD_L, PAD_R } from "../../components/charts/geom";
import { ChartTip } from "../../components/charts/ChartTip";

const TOP = 20, BOT = 26;

/** "1 Jan" .. "31 Dec" for a 365-day year. */
const DAYS = Array.from({ length: 365 }, (_, d) => {
  const x = new Date(Date.UTC(2001, 0, 1 + d));
  return `${x.getUTCDate()} ${MON[x.getUTCMonth()]}`;
});

/** "1 Oct" .. "30 Sep" for a 365-day gas year, and its ticks every other month from October. */
export const GAS_DAYS = Array.from({ length: 365 }, (_, d) => {
  const x = new Date(Date.UTC(2001, 9, 1 + d));
  return `${x.getUTCDate()} ${MON[x.getUTCMonth()]}`;
});
export const GAS_TICKS = [9, 11, 1, 3, 5, 7].map((m) => ({
  i: Math.round((Date.UTC(m >= 9 ? 2001 : 2002, m, 1) - Date.UTC(2001, 9, 1)) / 864e5), label: MON[m],
}));

/** A year's colour: the brand ramp from the first year, and Night for the latest. */
const yearColor = (year: string, years: number[]) => {
  const k = years.indexOf(+year);
  return k === years.length - 1 ? "var(--ste-night)" : ramp(k, years.length - 1);
};

/** Y ticks from zero with their decimals. */
function yAxis(max: number) {
  const t = axisTicks(max, 4);
  return { t, top: t[t.length - 1] || 1, dig: tickDecimals(t.length > 1 ? t[1] - t[0] : 1) };
}

/** One line per gas year, gaps left open; hover picks out the nearest year. */
export function YearLines({ lines, unit, digits }: {
  lines: { name: string; values: (number | null)[]; color: string; dash?: string }[]; unit: string; digits: number;
}) {
  const [ref, { w: W, h: H }] = useSize<HTMLDivElement>();
  const [h, set] = useState<{ i: number; year: string } | null>(null);
  const { t, top, dig } = yAxis(Math.max(...lines.flatMap((l) => l.values.filter((v): v is number => v != null))));
  const X = (i: number) => PAD_L + (i / 364) * (W - PAD_L - PAD_R);
  const Y = (v: number) => H - BOT - (v / top) * (H - BOT - TOP);
  const path = (vals: (number | null)[]) => vals.reduce<string>((d, v, i) =>
    v == null ? d : d + `${i && vals[i - 1] != null ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`, "");
  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.max(0, Math.min(364, Math.round(((e.clientX - r.left - PAD_L) / (W - PAD_L - PAD_R)) * 364)));
    const py = e.clientY - r.top;
    let k = -1, best = Infinity;
    lines.forEach((l, j) => {
      const v = l.values[i];
      if (v != null && Math.abs(Y(v) - py) < best) { best = Math.abs(Y(v) - py); k = j; }
    });
    set(k >= 0 ? { i, year: lines[k].name } : null);
  };
  const hl = h ? lines.find((l) => l.name === h.year) : undefined;
  const hv = h && hl ? hl.values[h.i] : null;

  return (
    <>
      <div ref={ref} className="chart-fill">
        {W > 0 && H > 0 && (
          <>
            <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" onMouseMove={onMove} onMouseLeave={() => set(null)}
              style={{ display: "block", cursor: "crosshair" }}>
              <line x1={PAD_L} x2={PAD_L} y1={Y(top)} y2={Y(0)} stroke="var(--hairline)" />
              {t.map((v) => (
                <text key={v} x={PAD_L - 6} y={Y(v) + 3} textAnchor="end" fontSize="12" fill="var(--ste-dusk)">{fmt(v, dig)}</text>
              ))}
              {GAS_TICKS.map((m) => (
                <text key={m.i} x={X(m.i)} y={H - 6} textAnchor="middle" fontSize="12" fill="var(--ste-dusk)">{m.label}</text>
              ))}
              {h && <line x1={X(h.i)} x2={X(h.i)} y1={Y(top)} y2={Y(0)} stroke="var(--ste-dusk)" strokeDasharray="3 3" />}
              {lines.map((l) => (
                <path key={l.name} d={path(l.values)} fill="none" stroke={l.color} strokeLinejoin="round" strokeDasharray={l.dash}
                  strokeWidth={2.25} opacity={h && h.year !== l.name ? 0.25 : 1} />
              ))}
              {h && hv != null && hl && (
                <circle cx={X(h.i)} cy={Y(hv)} r={4} fill={hl.color} stroke="var(--ste-night)" strokeWidth={1.2} />
              )}
            </svg>
            {h && hv != null && (
              <ChartTip x={X(h.i)} y={Y(hv)} cw={W} title={`${h.year} · ${GAS_DAYS[h.i]}`} value={`${fmt(hv, digits)} ${unit}`} />
            )}
          </>
        )}
      </div>
      <div className="legend">
        {lines.map((l) => (
          <span key={l.name}><i style={l.dash ? { background: "none", border: `1.5px dashed ${l.color}` } : { background: l.color }} />{l.name}</span>
        ))}
      </div>
    </>
  );
}

/** Clean ticks spanning lo..hi, negatives allowed. */
function span(lo: number, hi: number, target = 5) {
  const step = niceStep(hi - lo, target);
  const out: number[] = [];
  for (let v = Math.floor(lo / step) * step; v <= hi + step * 1e-6; v += step) out.push(+v.toFixed(6));
  if (out[out.length - 1] < hi) out.push(out[out.length - 1] + step);
  return { t: out, dig: tickDecimals(step) };
}

/** Daily points of y against x, coloured by year; hover picks the nearest day and brings its year forward. */
export function YearScatter({ groups, years, xUnit, yUnit, xDigits = 1, yDigits = 0 }: {
  groups: { name: string; points: [number, number, number][] }[]; years: number[];
  xUnit: string; yUnit: string; xDigits?: number; yDigits?: number;
}) {
  const [ref, { w: W, h: H }] = useSize<HTMLDivElement>();
  const [hi, setHi] = useState<{ g: number; p: number } | null>(null);
  const all = groups.flatMap((g) => g.points);
  const xs = span(Math.min(...all.map((p) => p[0])), Math.max(...all.map((p) => p[0])));
  const ys = yAxis(Math.max(...all.map((p) => p[1])));
  const x0 = xs.t[0], x1 = xs.t[xs.t.length - 1];
  const X = (v: number) => PAD_L + ((v - x0) / (x1 - x0)) * (W - PAD_L - PAD_R);
  const Y = (v: number) => H - BOT - (v / ys.top) * (H - BOT - TOP);
  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    let best = 24 * 24, hit: { g: number; p: number } | null = null;
    groups.forEach((g, gi) => g.points.forEach((p, pi) => {
      const d = (X(p[0]) - mx) ** 2 + (Y(p[1]) - my) ** 2;
      if (d < best) { best = d; hit = { g: gi, p: pi }; }
    }));
    setHi(hit);
  };
  const hp = hi ? groups[hi.g].points[hi.p] : null;

  return (
    <>
      <div ref={ref} className="chart-fill">
        {W > 0 && H > 0 && (
          <>
            <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" onMouseMove={onMove} onMouseLeave={() => setHi(null)}
              style={{ display: "block", cursor: "crosshair" }}>
              <line x1={PAD_L} x2={PAD_L} y1={Y(ys.top)} y2={Y(0)} stroke="var(--hairline)" />
              <line x1={PAD_L} x2={W - PAD_R} y1={Y(0)} y2={Y(0)} stroke="var(--hairline)" />
              {ys.t.map((v) => (
                <text key={v} x={PAD_L - 6} y={Y(v) + 3} textAnchor="end" fontSize="12" fill="var(--ste-dusk)">{fmt(v, ys.dig)}</text>
              ))}
              {xs.t.map((v, i) => (
                <text key={v} x={X(v)} y={H - 6} textAnchor="middle" fontSize="12" fill="var(--ste-dusk)">{fmt(v, xs.dig)}{i === xs.t.length - 1 ? ` ${xUnit}` : ""}</text>
              ))}
              {groups.map((g, gi) => (
                <g key={g.name} fill={yearColor(g.name, years)} opacity={hi && hi.g !== gi ? 0.12 : 0.85}>
                  {g.points.map((p, pi) => <circle key={pi} cx={X(p[0])} cy={Y(p[1])} r={2.4} />)}
                </g>
              ))}
              {hp && hi && (
                <circle cx={X(hp[0])} cy={Y(hp[1])} r={5} fill={yearColor(groups[hi.g].name, years)} stroke="var(--ste-night)" strokeWidth={1.4} />
              )}
            </svg>
            {hp && hi && (
              <ChartTip x={X(hp[0])} y={Y(hp[1])} cw={W} title={`${DAYS[hp[2]]} ${groups[hi.g].name}`}
                rows={[
                  { name: "Temperature", value: `${fmt(hp[0], xDigits)} ${xUnit}`, color: yearColor(groups[hi.g].name, years) },
                  { name: "Gas demand", value: `${fmt(hp[1], yDigits)} ${yUnit}`, color: yearColor(groups[hi.g].name, years) },
                ]} />
            )}
          </>
        )}
      </div>
      <div className="legend">
        {groups.filter((_, i) => i === 0 || i > groups.length - 3).map((g) => <span key={g.name}><i style={{ background: yearColor(g.name, years) }} />{g.name}</span>)}
      </div>
    </>
  );
}
