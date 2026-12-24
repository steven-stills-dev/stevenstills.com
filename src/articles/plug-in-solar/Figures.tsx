import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./plug-in-solar.css";

type Pt = [number, number];
const { used, meter, kwh } = data, N = used.length, TOP = 0.46;   // kW at the top of each picture
const HOURS = [0, 9, 17, 24];

/** A smooth curve on through the points, never dipping below the base line. */
const curve = (p: Pt[], base: number) => p.slice(1).map(([x, y], i) => {
  const a = p[Math.max(0, i - 1)], b = p[i], d = p[Math.min(p.length - 1, i + 2)];
  return `C${b[0] + (x - a[0]) / 6} ${Math.min(base, b[1] + (y - a[1]) / 6)} ${x - (d[0] - b[0]) / 6} ${Math.min(base, y - (d[1] - b[1]) / 6)} ${x} ${y}`;
}).join("");

/** One home's day twice over: what it used, with the panel's share in orange, then what is left for the meter to see. */
export function SunnyDay() {
  const fig = useSeen<HTMLElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const h = w < 420 ? 124 : 200, Y = (kw: number) => h - (kw / TOP) * h;
  const line = (v: number[]): Pt[] => [[0, Y(v[0])], ...v.map((kw, i): Pt => [((i + 0.5) / N) * w, Y(kw)]), [w, Y(v[N - 1])]];
  const U = line(used), M = line(meter), under = (p: Pt[]) => `M0 ${h}L${p[0]}${curve(p, h)}L${w} ${h}Z`;
  const top = `M${U[0]}${curve(U, h)}`, bite = `${top}L${M[M.length - 1]}${curve([...M].reverse(), h)}Z`;
  return (
    <Box title="The Average Home on a Sunny Day">
      <figure className="ps-day" ref={fig}>
        <div ref={ref}>
          <p className="ps-row">Home used <b>{fmt(kwh.used, 1)} kWh</b></p>
          <svg width={w} height={h} aria-hidden="true">
            <path className="ps-meter" d={under(M)} />
            <g className="ps-panel"><path d={bite} /><text x={(13 / 24) * w} y={h * 0.62} textAnchor="middle">Panel<tspan x={(13 / 24) * w} dy="1.3em">{fmt(kwh.panel, 1)} kWh</tspan></text></g>
            <path className="ps-line" d={`${top}M0 ${h - 0.5}H${w}`} />
          </svg>
          <p className="ps-row">Meter saw <b>{fmt(kwh.meter, 1)} kWh</b></p>
          <svg width={w} height={h} aria-hidden="true">
            <path className="ps-line gone" d={top} /><path className="ps-meter" d={under(M)} />
            <path className="ps-line" d={`M0 ${h - 0.5}H${w}`} />
          </svg>
          <p className="ps-axis" aria-hidden="true">{HOURS.map((t) => <span key={t} style={{ left: `${(t / 24) * 100}%` }}>{String(t).padStart(2, "0")}:00</span>)}</p>
        </div>
        <figcaption className="sr-only">
          Two pictures of the same day in the average gas-heated home. In the first it uses {fmt(kwh.used, 1)} kilowatt hours, from about 0.2 kilowatts overnight to 0.43 in the early evening, and an 800-watt panel supplies {fmt(kwh.panel, 1)} of them.
          In the second, what the meter saw, only {fmt(kwh.meter, 1)} kilowatt hours are left and there is nothing at all between 09:00 and 17:00. The use is an average of about 7,080 homes on days between 15 and 20 °C in 2023. The panel is Britain's average solar output on 8 July 2025, scaled to 800 watts.
        </figcaption>
      </figure>
    </Box>
  );
}
