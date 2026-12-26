import type { CSSProperties } from "react";
import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { MON } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./half-hourly-settlement.css";

const { day, bills } = data, last = bills[4], [Y0, M0] = day.split("-").map(Number);
const pad = (n: number) => String(n).padStart(2, "0");
const ROWS = Array.from({ length: 15 }, (_, i) => {
  const y = Y0 + Math.floor((M0 - 1 + i) / 12), m = (M0 - 1 + i) % 12;
  return { name: MON[m], year: i === 0 || m === 0 ? y : 0, days: Array.from({ length: new Date(Date.UTC(y, m + 1, 0)).getUTCDate() }, (_, d) => `${y}-${pad(m + 1)}-${pad(d + 1)}`) };
});
const tone = (d: string) => (d === day ? "used" : bills.includes(d) ? "bill" : d < day || d > last ? "off" : d < bills[2] ? "new" : "old");
const NTH = ["1st bill", "2nd", "3rd", "4th", "5th"];

/** A year planner with one cell a day: the wait for each bill, and in orange the ten months the planned timetable drops. */
export function Planner() {
  const fig = useSeen<HTMLElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const small = w < 420, L = small ? 46 : 74, R = small ? 50 : 66, H = small ? 19 : 29, step = (w - L - R) / 31, gap = small ? 1.2 : 2.5;
  return (
    <Box title="Dates a Supplier Is Billed for One Day's Electricity" sub="one day a square">
      <figure className="hs-plan" ref={fig}>
        <div ref={ref}>
          <svg width={w} height={H * ROWS.length} aria-hidden="true">
            {ROWS.map((r, i) => {
              const k = bills.findIndex((b) => r.days.includes(b)), mark = r.days.includes(day) ? "Used" : k >= 0 ? NTH[k] : "";
              return (
                <g key={i} transform={`translate(0 ${i * H})`} style={{ "--i": i } as CSSProperties}>
                  <text x={0} y={H / 2 + 4}>{r.name}{r.year > 0 && (small ? ` ’${r.year % 100}` : ` ${r.year}`)}</text>
                  {w > 0 && r.days.map((d, j) => <rect key={d} className={tone(d)} x={L + j * step} y={gap} width={step - gap} height={H - 2 * gap} rx={small ? 0.5 : 1} />)}
                  <text className="mark" x={w - R + 8} y={H / 2 + 4}>{mark}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="legend"><span><i className="new" />Days to the last bill, planned timetable</span><span><i className="old" />Extra days on the current timetable</span></div>
        <figcaption className="sr-only">
          A planner with a cell for every day from May 2026 to July 2027. Electricity used on 18 May 2026 is paid for on or around 16 June, 13 July, 15 September and 22 December 2026, then for the last time around 13 July 2027.
          On the timetable planned for electricity used from April 2027, the third bill, after four months, is the last. The ten months after it are in orange.
        </figcaption>
      </figure>
    </Box>
  );
}
