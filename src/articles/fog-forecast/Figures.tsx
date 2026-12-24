import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./fog-forecast.css";

// MW every half hour of 7 December in French time, midnight to midnight
const { demand, demandForecast, solar, solarForecast } = data, LAST = demand.length - 1;
const HIGH = 83, LOW = 55, SUN = 10.6;   // GW: the top and foot of the demand picture, and the top of the solar one
const DAWN = solar.findIndex((v) => v > 0) - 1, DUSK = LAST - [...solar].reverse().findIndex((v) => v > 0) + 1;
const TIMES: [number, string][] = [[0, "00:00"], [12, "06:00"], [24, "12:00"], [36, "18:00"], [48, "24:00"]];
const gw = (a: number, b: number) => `${fmt((a - b) / 1000, 1)} GW`;

/** The day's demand over the day's solar, forecast and actual, on one scale, so the two misses can be compared by eye. */
export default function FoggyDay() {
  const seen = useSeen<HTMLDivElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const wide = w > 440, u = wide ? 11.5 : 9, left = 26, top = 8, foot = top + (HIGH - LOW) * u, base = foot + (wide ? 34 : 28) + SUN * u, H = base + 24;
  const X = (i: number) => left + (i / LAST) * (w - left), D = (mw: number) => foot - (mw / 1000 - LOW) * u, S = (mw: number) => base - (mw / 1000) * u;
  const line = (v: number[], y: (mw: number) => number) => v.map((mw, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${y(mw).toFixed(1)}`).join("");
  /** Fill between two series, only where the first is the higher. */
  const gap = (a: number[], b: number[], y: (mw: number) => number) => `${line(a.map((v, i) => Math.max(v, b[i])), y)}${b.map((_, i) => `L${X(LAST - i).toFixed(1)} ${y(b[LAST - i]).toFixed(1)}`).join("")}Z`;
  return (
    <Box title="French Demand and Solar, 7 December" sub="GW">
      <div ref={seen} className="ff">
        <div ref={ref}>
          {w > 0 && (
            <svg width={w} height={H} aria-hidden="true">
              <clipPath id="ff-day"><rect className="ff-wipe" x={left - 2} width={w - left + 4} height={H} /></clipPath><clipPath id="ff-under"><path d={`${line(demand, D)}V${foot}H${X(0)}Z`} /></clipPath>
              {[[0, foot], [base - SUN * u, SUN * u]].map(([y, h]) => <g key={y}><rect className="ff-dark" x={X(0)} y={y} width={X(DAWN) - X(0)} height={h} /><rect className="ff-dark" x={X(DUSK)} y={y} width={X(LAST) - X(DUSK)} height={h} /></g>)}
              {[60, 70, 80].map((t) => <text key={t} x={0} y={D(t * 1000) + 4}>{t}</text>)}{[0, 10].map((t) => <text key={t} x={0} y={S(t * 1000) + 4}>{t}</text>)}
              <g clipPath="url(#ff-day)">
                <g clipPath="url(#ff-under)"><path className="ff-miss" d={gap(demand, demandForecast, D)} /></g><path className="ff-short" d={gap(solarForecast, solar, S)} />
                <path className="ff-line ff-plan" d={line(demandForecast, D)} /><path className="ff-line ff-plan" d={line(solarForecast, S)} />
                <path className="ff-line" d={line(demand, D)} /><path className="ff-line" d={line(solar, S)} />
              </g>
              <text className="ff-b" x={X(0) + 10} y={top + 20}>Demand</text><text className="ff-b" x={X(0) + 10} y={base - SUN * u + 28}>Solar</text>
              {TIMES.map(([i, t], k) => (w > 280 || k % 2 === 0) && <text key={i} x={X(i)} y={base + 20} textAnchor={k === 0 ? "start" : k === 4 ? "end" : "middle"}>{t}</text>)}
            </svg>
          )}
        </div>
      </div>
      <div className="legend"><span><i className="ff-key" />Actual</span><span><i className="ff-key plan" />Forecast the day before</span></div>
      <p className="sr-only">France on Monday 7 December 2026, in French time. Demand ran above the forecast from 08:00 until midnight. The gap was {gw(demand[28], demandForecast[28])} at 14:00, {gw(demand[32], demandForecast[32])} at 16:00 and {gw(demand[36], demandForecast[36])} at 18:00, when there was no solar at all. Solar ran below its forecast by {gw(solarForecast[26], solar[26])} at 13:00, and that gap had closed by 17:00.</p>
    </Box>
  );
}
