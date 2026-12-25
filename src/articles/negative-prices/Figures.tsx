import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./negative-prices.css";

const TIMES: [number, string][] = [[0, "Midnight"], [7, "07:00"], [12, "Midday"], [18, "18:00"], [23, "23:00"]];
const LINE = 26, GAP = 20;   // px from a year's label to its zero line, and from its last drop to the next label
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const LAST = data.years.length - 1;

/** Every half hour below zero as a drop, hung under its year's zero line at the hour it fell. */
export default function BelowZero() {
  const seen = useSeen<HTMLDivElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const col = w / 24, across = w > 440 ? 4 : 3, step = (col * 0.92) / across, drop = step * 0.84;
  let y = 0;
  const rows = data.byHour.map((hours) => {
    const zero = y + LINE;
    y = zero + 5 + Math.ceil(Math.max(...hours) / across) * step + GAP;
    return { hours, zero };
  });
  // each drop is a zero-length line with a round cap, so an hour is one path
  const drops = (h: number, n: number, zero: number) => Array.from({ length: n }, (_, k) =>
    `M${(h * col + (col - across * step) / 2 + ((k % across) + 0.5) * step).toFixed(1)} ${(zero + 5 + (Math.floor(k / across) + 0.5) * step).toFixed(1)}h0`).join("");
  return (
    <Box title="GB Power Price Below Zero by Time of Day" sub="half hours a year">
      <div ref={seen} className="np">
        <div ref={ref}>
          {w > 0 && (
            <svg width={w} height={y + 22} aria-hidden="true">
              <rect className="np-night" width={7 * col} height={y} /><rect className="np-night" x={23 * col} width={col} height={y} />
              {rows.map(({ hours, zero }, i) => (
                <g key={data.years[i]} className={i === LAST ? "np-now" : undefined}>
                  <text className="np-year" x={8} y={zero - 9}>{data.years[i]}</text>
                  <text className="np-year" x={23 * col - 8} y={zero - 9} textAnchor="end">{sum(hours)}</text>
                  {hours.map((n, h) => n > 0 && <path key={h} className="np-drops" d={drops(h, n, zero)} strokeWidth={drop} style={{ transitionDelay: `${i * 120 + h * 25}ms` }} />)}
                  <path className="np-zero" d={`M0 ${zero}H${w}`} />
                </g>
              ))}
              {TIMES.map(([h, t], i) => (w > 250 || h !== 18) && <text key={t} x={h * col} y={y + 16} textAnchor={i === 0 ? "start" : i === 4 ? "end" : "middle"}>{t}</text>)}
            </svg>
          )}
        </div>
      </div>
      <div className="legend" aria-hidden="true"><span><i style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--ste-secondary)", verticalAlign: 1 }} />One half hour with Elexon's market index price below £0/MWh</span><span><i style={{ background: "rgba(29, 36, 33, .14)" }} />Night, 23:00 to 07:00</span></div>
      <p className="sr-only">Half hours below zero in each year, hung under the hour of the day they fell in. {data.years.map((yr, i) => {
        const v = data.byHour[i];
        return `${yr}: ${sum(v)}, of which ${sum(v.slice(0, 7)) + v[23]} between 23:00 and 07:00 and ${sum(v.slice(10, 16))} between 10:00 and 16:00.`;
      }).join(" ")}</p>
    </Box>
  );
}
