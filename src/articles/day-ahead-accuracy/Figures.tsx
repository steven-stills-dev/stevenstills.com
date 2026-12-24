import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./day-ahead-accuracy.css";

const now = data.y2026, then = data.y2022;

/** The average miss in each hour on a 24-hour clock, midday at the top: this year as a pool of liquid, 2022 in grey on top of it. */
export default function MissClock() {
  const seen = useSeen<HTMLDivElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const S = Math.min(w, 500), c = S / 2, R = c - 46;   // R is 1 GW
  const at = (h: number, gw: number): [number, number] => {
    const a = ((h + 0.5) / 24) * 2 * Math.PI;
    const r = R * Math.sqrt(gw);   // so the area carries the miss
    return [c - r * Math.sin(a), c + r * Math.cos(a)];
  };
  // a closed smooth line through the 24 hours
  const ring = (v: number[]) => {
    const p = v.map((g, h) => at(h, g)), n = p.length, f = (x: number) => x.toFixed(1);
    return `M${p[0].map(f)}${p.map((b, i) => {
      const a = p[(i + n - 1) % n], d = p[(i + 1) % n], e = p[(i + 2) % n];
      return `C${[b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]].map(f)}`;
    }).join("")}Z`;
  };
  return (
    <Box title="Average Forecast Miss by Time of Day" sub="GW">
      <div ref={seen} className="da">
        <div ref={ref}>
          {w > 0 && (
            <svg width={S} height={S} aria-hidden="true">
              <path className="da-now" d={ring(now)} /><path className="da-then" d={ring(then)} /><path className="da-edge" d={ring(now)} />
              <circle className="da-ring" cx={c} cy={c} r={R} /><circle className="da-ring" cx={c} cy={c} r={R * Math.SQRT1_2} />
              {now.map((_, h) => h % 6 > 0 && <path key={h} className="da-tick" d={`M${at(h - 0.5, 1)}L${at(h - 0.5, 0.95)}`} />)}
              <g textAnchor="middle">
                <text className="da-b" x={c} y={c - R - 22}>Midday</text><text className="da-b" x={c} y={c + R + 20}>Midnight</text>
                <text x={c - R * 0.71 - 6} y={c + R * 0.71 + 14}>1</text><text x={c - R * 0.5 - 6} y={c + R * 0.5 + 14}>0.5</text>
              </g>
              <text className="da-b" x={c - R - 8} y={c + 4} textAnchor="end">06:00</text><text className="da-b" x={c + R + 8} y={c + 4}>18:00</text>
            </svg>
          )}
        </div>
      </div>
      <div className="legend"><span><i className="da-key" />2026</span><span><i className="da-key old" />2022</span></div>
      <p className="sr-only">The average size of the forecast's miss in each hour of the day, on a 24-hour clock with midday at the top. In 2026 it is {fmt(now[13], 2)} GW in the hour from 13:00 and {fmt(now[18], 2)} GW in the hour from 18:00. In 2022 it was {fmt(then[13], 2)} GW and {fmt(then[18], 2)} GW.</p>
    </Box>
  );
}
