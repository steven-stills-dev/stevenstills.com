import days from "../data/maths/days.json";
import grid from "../data/maths/grid.json";
import { fmt, signed } from "../lib/format";
import { mae, r2, readAt, rmse } from "../lib/stats";
import Quant, { TONE, type QPanel, type QRule, type QTable, type Tone } from "./charts/Quant";

/** Every day of the year the maths articles learn from: 1 October 2023 to 30 September 2024. */
export const DAYS = days.temp.map((temp, i) => ({ temp, gw: days.gw[i], off: days.off[i] === 1, date: new Date(Date.UTC(2023, 9, 1 + i)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) }));
/** The temperatures a model's curve is drawn at, -3 to 24 °C in quarter degrees. */
export const GRID: number[] = grid;
export const WORK = DAYS.filter((d) => !d.off), OFF = DAYS.filter((d) => d.off);
/** The ends of the temperature axis, just past the coldest and the warmest day, where every line stops. */
const COLDEST = -3, WARMEST = 21, PICKED = "Day picked out";

/** `fits` names the days a line is a forecast for: their misses go in the lower panel and the table. `fitted` is the model's own
 *  number for each of those days, in date order. Without it the misses are read off the drawn line, which is right for a straight
 *  or smooth line and wrong for a staircase with more steps than the grid has points. */
export interface CloudLine { name: string; values: number[]; tone?: Tone; at?: number[]; fits?: "work" | "off"; fitted?: number[] }

/** One marker a day, temperature across and GB demand up, with any number of model lines through it and what each line misses by
 *  underneath. `misses` hang a bar from a day to the line. `top` is the GW at the top of the picture and `lift` how far over its day the peak's label sits, in px. `table` replaces the statistics,
 *  for a model whose published scores cover other days than the ones drawn, and `foot` the sentence that explains them, given the RMSE. */
export default function DayCloud({ lines = [], misses = [], rules, days: only = "all", h = 500, top = 42, lift = 10, table, foot, alt }: {
  lines?: CloudLine[]; misses?: { temp: number; gw: number; line: number }[]; rules?: QRule[]; days?: "all" | "working"; h?: number; top?: number; lift?: number; table?: QTable; foot?: (rmse: string) => string; alt: string;
}) {
  const fits = lines.filter((l) => l.fits).map((l) => {
    const set = l.fits === "off" ? OFF : WORK;
    return { ...l, set, miss: set.map((d, i) => d.gw - (l.fitted ? l.fitted[i] : readAt(l.at ?? GRID, l.values, d.temp))) };
  });
  const missOf = (l: CloudLine) => (fits.length > 1 ? `Error, ${l.name[0].toLowerCase()}${l.name.slice(1)}` : "Error");
  const picked = misses.map((m) => WORK.reduce((a, d) => (Math.hypot(d.temp - m.temp, d.gw - m.gw) < Math.hypot(a.temp - m.temp, a.gw - m.gw) ? d : a)));
  // two lines for two kinds of day are one model; two lines for the same days are rivals, with a column each
  const one = new Set(fits.map((f) => f.fits)).size === fits.length;
  const judged = one && fits.length > 1 ? [{ name: "All days", set: fits.flatMap((f) => f.set), miss: fits.flatMap((f) => f.miss) }] : fits;
  const peak = (only === "all" ? DAYS : WORK).reduce((a, d) => (d.gw > a.gw ? d : a));
  const reach = Math.max(2, ...fits.flatMap((f) => f.miss.map(Math.abs))), lim = reach > 8 ? Math.ceil(reach / 5) * 5 : Math.ceil(reach / 2) * 2, s = judged.length ? rmse(judged[judged.length - 1].miss) : 0;
  const row = (name: string, f: (j: (typeof judged)[number]) => string) => [name, ...judged.map(f)];
  const panels: QPanel[] = [{
    y: { min: 20, max: top, step: 5, minor: 5, title: "Average demand, GW", unit: "GW", digits: 1 },
    series: [
      { name: "Working day", line: false, tone: "mid", mark: "dot", fade: 0.6, r: 2.6, pts: WORK.map((d) => [d.temp, d.gw]) },
      ...(only === "all" ? [{ name: "Weekend or holiday", line: false, tone: "mid" as const, mark: "ring" as const, r: 2.6, pts: OFF.map((d): [number, number] => [d.temp, d.gw]) }] : []),
      ...lines.map((l) => ({ name: l.name, tone: l.tone ?? ("mark" as const), mark: "none" as const, pts: l.values.map((v, i): [number, number] => [(l.at ?? GRID)[i], v]) })),
      ...(misses.length ? [{ name: PICKED, line: false, r: 4, pts: misses.map((m): [number, number] => [m.temp, m.gw]) }] : []),
    ],
    rules,
    notes: [{ x: peak.temp, y: peak.gw, text: `${peak.date}: ${fmt(peak.gw, 1)} GW`, dx: 26, dy: -lift }],
    table: table ?? (judged.length ? { at: "tr", head: judged.length > 1 ? ["", ...judged.map((j) => j.name)] : undefined, rows: [
      row("Days", (j) => fmt(j.set.length)), row("R²", (j) => fmt(r2(j.set.map((d) => d.gw), j.miss), 2)), row("RMSE", (j) => `${fmt(rmse(j.miss), 2)} GW`),
      row("MAE", (j) => `${fmt(mae(j.miss), 2)} GW`), row("MAPE", (j) => `${fmt(mae(j.miss.map((m, i) => (100 * m) / j.set[i].gw)), 1)}%`),
    ] } : undefined),
    draw: misses.length ? (X, Y) => { let last = [-99, 0]; const taken: number[][] = []; return misses.map((m) => {
      const x = X(m.temp), y = Y(m.gw), over = m.gw > m.line, text = `${signed(m.gw - m.line)} GW`, wide = 6.6 * text.length;
      // under every day its label would cover, and under the label before it
      const clear = Math.max(...WORK.filter((d) => Math.abs(X(d.temp) - x) < 34).map((d) => Y(d.gw))) + 18, under = x - last[0] < 56 ? Math.max(clear, last[1] + 16) : clear;
      if (!over) last = [x, under];
      // above the line, beside its day or as near as the frame lets it be, and then up until it covers no other day or label
      const left = Math.min(x + 9, X(WARMEST) - 8 - wide);
      let up = y + (left < x ? -10 : 4);
      while (over && (WORK.some((d) => X(d.temp) > left - 4 && X(d.temp) < left + wide + 4 && Math.abs(Y(d.gw) - up + 4.5) < 10) || taken.some(([x0, x1, y0]) => x1 > left - 4 && x0 < left + wide + 4 && Math.abs(y0 - up) < 14))) up -= 2;
      if (over) taken.push([left, left + wide, up]);
      return (
        <g key={m.temp}>
          <path d={`M${x} ${y + (over ? 4 : -4)}V${Y(m.line)}`} stroke={TONE.mark} strokeWidth={3} />
          {!over ? <><path className="qt-lead" d={`M${x} ${y + 4}V${under - 12}`} /><text className="qt-lab" x={x} y={under} textAnchor="middle">{text}</text></>
            : <>{up < y && <path className="qt-lead" d={`M${x} ${y - 4}L${Math.max(x, left - 3)} ${up + (left < x ? 4 : -4)}`} />}<text className="qt-lab" x={left} y={up}>{text}</text></>}
        </g>
      );
    }); } : undefined,
  }];
  if (fits.length) panels.push({
    share: 0.36, y: { min: -1.06 * lim, max: 1.06 * lim, step: lim / 2, minor: lim > 4 ? 2 : 4, title: "Forecast error, GW", unit: "GW", digits: 1, fmt: (v) => signed(v, lim % 2 ? 1 : 0) },
    bands: [{ pts: [[COLDEST, -s, s], [WARMEST, -s, s]], tone: "mid", fade: 0.16 }], rules: [{ y: 0, solid: true }, { y: s }, { y: -s }],
    // in the corner on the cold side where it hides the fewer days
    draw: (X, Y) => {
      const roomy = X(WARMEST) - X(COLDEST) > 460, text = `${roomy && judged.length > 1 ? `${judged[judged.length - 1].name}, ` : ""}RMSE ±${fmt(s, 1)} GW`, x = X(COLDEST) + 10, [top, foot] = [Y(1.06 * lim) + 18, Y(-1.06 * lim) - 9];
      const hides = (y: number) => fits.flatMap((f) => f.set.filter((d, i) => X(d.temp) < x + 6.3 * text.length && Math.abs(Y(f.miss[i]) - y + 4) < 11)).length;
      return <text className="qt-lab" x={x} y={hides(foot) < hides(top) ? foot : top}>{text}</text>;
    },
    series: fits.map((f, k) => ({ name: missOf(f), line: false, tone: f.tone ?? "mark", mark: f.fits === "off" ? "ring" : k && !one ? "dot" : fits.length > 1 && !one ? "ring" : "dot", r: 2.1, fade: 0.75, pts: f.set.map((d, i) => [d.temp, f.miss[i]]) })),
  });
  return (
    <Quant h={fits.length ? h : h - 90} near="point" panels={panels} alt={alt} x={{ min: COLDEST, max: WARMEST, step: 5, minor: 5, title: "Average temperature, °C", unit: "°C", digits: 1 }}
      tip={(t, name, i) => { const d = (name === PICKED ? picked : name.startsWith("Weekend") || lines.some((l) => l.fits === "off" && name === missOf(l)) ? OFF : WORK)[i]; return `${d.date}, ${fmt(t, 1)} °C`; }}
      foot={`${only === "all" ? "Each marker is one of 366 days" : `Each marker is one of ${WORK.length} working days`}, 1 October 2023 to 30 September 2024, with demand from NESO and temperature from Open-Meteo.${fits.length ? " The forecast error is demand minus the line." : ""} ${foot?.(`±${fmt(s, 1)} GW`) ?? (fits.length ? "MAE is the average size of an error and MAPE the same as a share of demand; RMSE is a typical error that counts big ones for more; R² is the share of demand's ups and downs the line explains." : "")}`} />
  );
}
