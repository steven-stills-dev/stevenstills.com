import type { CSSProperties } from "react";
import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import "./long-storage.css";

/** Ofgem's Table 1, 26 June 2026: name, kind, megawatts and hours at full power, longest lasting last. */
const TANKS: [string, "hydro" | "lithium" | "other", number, number][] = [
  ["Frontier Legacy", "other", 65, 8], ["Ocker Hill", "lithium", 145, 8], ["Sundon", "lithium", 500, 8], ["Drakelow", "lithium", 385, 8.7],
  ["Springwell", "lithium", 400, 11.1], ["Thornton 2", "lithium", 100, 11.11], ["East Claydon", "lithium", 500, 12], ["Earba", "hydro", 1800, 15],
  ["Long Stratton", "lithium", 400, 16.05], ["Netherton", "lithium", 400, 16.3], ["Fyrish", "lithium", 200, 16.5], ["Rigifa", "lithium", 200, 18.03],
  ["New Deer", "lithium", 400, 18.03], ["Loch Kemp", "hydro", 660, 22.3], ["TeesCAES", "other", 50, 30], ["Coire Glas", "hydro", 1440, 32],
];
const MW = TANKS.reduce((s, t) => s + t[2], 0), gwh = (t: (typeof TANKS)[number]) => (t[2] * t[3]) / 1000, GWH = TANKS.reduce((s, t) => s + gwh(t), 0);
const LONGEST = TANKS[TANKS.length - 1];

/** Every project as a tank lying on its side: as deep as its power, as long as its hours, so what it holds is the energy. */
export function Tanks() {
  const fig = useSeen<HTMLElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const small = w < 420, L = 16, H = small ? 430 : 470, X = (h: number) => (h / 32) * (w - L - 1);
  let y = 26;
  const rows = TANKS.map((t) => { const at = y, d = (t[2] / MW) * H; y += d; return { t, at, d, name: 0 }; });
  // a tank too thin for its name has it past the end, and those names keep a line apart
  let under = Infinity;
  for (const r of [...rows].reverse()) if (r.d <= 18) r.name = (under = Math.min(r.at + r.d - 2, under - 14)) - r.at;
  return (
    <Box title="Power and Running Time of Sixteen Energy Storage Projects">
      <figure className="ls-tanks" ref={fig}>
        <div ref={ref}>
          <div className="ls-sum" aria-hidden="true"><b>{fmt(GWH)} GWh of energy</b><span className="hydro">Pumped hydro</span><span className="lithium">Lithium battery</span><span className="other">Other</span></div>
          <svg width={w} height={y + 1} aria-hidden="true">
            <text x={0} y={13}>{fmt(MW / 1000, 1)} GW{w > 260 && " of power"}</text>
            <path className="ls-line" d={`M0 26.5H7M3.5 26.5V${y - 0.5}M0 ${y - 0.5}H7`} />
            {w > 0 && [8, 16, 24, 32].map((h) => <path key={h} className="ls-grid" d={`M${L + X(h)} 26V${y}`} />)}
            {w > 0 && rows.map(({ t: [name, kind, , h], at, d, name: base }) => {
              const e = X(h), shape = `M0 0H${e}V${d}H0Z`, last = h > 28;   // no room past the end of the second longest
              return (
                <g key={name} className={name === LONGEST[0] ? "big" : kind} transform={`translate(${L} ${at})`} style={{ "--h": h } as CSSProperties}>
                  <path className="ls-fill" d={shape} /><path className="ls-line" d={shape} />
                  {d > 18 ? <text x={10} y={d / 2 + 4.5}>{name}</text> : <text x={last ? e : e + 8} y={last ? -5 : base} textAnchor={last ? "end" : "start"}>{name}</text>}
                </g>
              );
            })}
            <text className="ls-gwh" x={w - 8} y={y - (LONGEST[2] / MW) * H / 2 + 4.5} textAnchor="end">{fmt(gwh(LONGEST))} GWh</text>
          </svg>
          <p className="ls-axis" aria-hidden="true" style={{ marginLeft: L }}>{[0, 8, 16, 24, 32].map((h) => <span key={h} style={{ left: `${(h / 32) * 100}%` }}>{h}{h === 32 && " hours"}</span>)}</p>
        </div>
        <figcaption className="sr-only">
          Sixteen tanks lying on their sides, each as deep as the project's power and as long as the hours it can run for, so the area is the energy. Together they come to {fmt(MW / 1000, 1)} gigawatts and about {fmt(GWH)} gigawatt hours.
          Coire Glas, at 1,440 megawatts for 32 hours, holds {fmt(gwh(LONGEST))} gigawatt hours, a third of the total. The other two pumped hydro schemes are Earba (15 hours) and Loch Kemp (just over 22). Eleven lithium batteries run for between 8 and 18 hours.
        </figcaption>
      </figure>
    </Box>
  );
}
