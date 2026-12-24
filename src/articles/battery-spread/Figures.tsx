import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./battery-spread.css";

const lo = Math.min(...data.hours), hi = Math.max(...data.hours);
const loH = data.hours.indexOf(lo), hiH = data.hours.indexOf(hi);
const pounds = (v: number) => `£${fmt(v)}`;

/** A smooth line through the points, as cubic curves. */
function curve(p: [number, number][]) {
  const at = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))];
  return p.slice(1).map(([x, y], i) => {
    const [a, b, d] = [at(i - 1), at(i), at(i + 2)];
    return `C${[b[0] + (x - a[0]) / 6, b[1] + (y - a[1]) / 6, x - (d[0] - b[0]) / 6, y - (d[1] - b[1]) / 6, x, y].map((v) => v.toFixed(1)).join(" ")}`;
  }).join("");
}

/** The average day's price as a tide, filling a battery as tall as the average daily swing. */
export default function Tide() {
  const seen = useSeen<HTMLDivElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const wide = w > 440;
  const H = wide ? 500 : 400, floor = H - 30, low = floor - (wide ? 74 : 56), top = 40;   // px: low water, and the top of the battery
  const bw = wide ? 150 : 82, bx = w - bw - 1, sea = bx - (wide ? 34 : 14);
  const Y = (v: number) => low - ((v - lo) / data.gap) * (low - top), X = (h: number) => (h / 23) * sea;
  const high = Y(hi), pts = data.hours.map((v, h): [number, number] => [X(h), Y(v)]);
  const line = `M0 ${pts[0][1]}${curve(pts)}`;
  return (
    <Box title="Daily Price Swing in 2025" sub="£ per MWh">
      <div ref={seen} className="bs">
        <div ref={ref}>
          {w > 0 && (
            <svg width={w} height={H} aria-hidden="true">
              <defs>
                <clipPath id="bs-cell"><rect x={bx} y={top} width={bw} height={low - top} rx={16} /></clipPath>
                <linearGradient id="bs-deep" gradientUnits="userSpaceOnUse" x1="0" y1={high} x2="0" y2={floor}><stop offset="0" stopColor="#A3ADA7" /><stop offset=".6" stopColor="#C3CBC6" /><stop offset="1" stopColor="#C3CBC6" stopOpacity="0" /></linearGradient>
              </defs>
              <path fill="url(#bs-deep)" d={`${line}V${floor}H0Z`} />
              <path className="bs-line" d={line} />
              <g clipPath="url(#bs-cell)"><rect className="bs-fill" x={bx} y={high} width={bw} height={low - high} /></g>
              <rect className="bs-line" x={bx} y={top} width={bw} height={low - top} rx={16} />
              <path className="bs-line" d={`M${bx + bw * 0.32} ${top}v-7a5 5 0 0 1 5 -5h${bw * 0.36 - 10}a5 5 0 0 1 5 5v7`} />
              <path className="bs-level" d={`M${X(loH)} ${low}H${bx}M${X(hiH)} ${high}H${bx}`} />
              {([[loH, low, lo, "Fill"], [hiH, high, hi, "Empty"]] as const).map(([h, y, v, t]) => (
                <g key={t} textAnchor="middle">
                  <circle className="bs-dot" cx={X(h)} cy={y} r={5} />
                  <text className="bs-b" x={X(h)} y={y - 38}>{t}</text><text x={X(h)} y={y - 21}>{pounds(v)}</text>
                  <text className="bs-b" x={X(h)} y={H - 6}>{`${String(h).padStart(2, "0")}:00`}</text>
                </g>
              ))}
              {X(hiH) - X(12) > 44 && <text x={X(12)} y={H - 6} textAnchor="middle">Midday</text>}
              <text className="bs-b" x={wide ? bx + bw / 2 : w - 1} y={18} textAnchor={wide ? "middle" : "end"}>Full swing <tspan className="bs-n">{pounds(data.gap)}</tspan></text>
              <g textAnchor="middle"><text className="bs-b" x={bx + bw / 2} y={(low + high) / 2 - 10}>Timer</text><text className="bs-n" x={bx + bw / 2} y={(low + high) / 2 + 17}>{pounds(hi - lo)}</text></g>
            </svg>
          )}
        </div>
      </div>
      <p className="sr-only">The average 2025 day is drawn as a tide, with the imbalance price at its lowest, {pounds(lo)} a megawatt hour, in the hour from 03:00 and at its highest, {pounds(hi)}, in the hour from 18:00. Beside the tide stands a battery as tall as the average daily swing of {pounds(data.gap)}. High water fills {pounds(hi - lo)} of it.</p>
    </Box>
  );
}
