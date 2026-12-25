import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import "./gas-standing-charge.css";

const COST = 0.2968 * 365;   // the gas standing charge for a year, October to December 2026
// average gas use per customer, as used over weather corrected: DESNZ, Energy Consumption in the UK 2026, Table C9
const YEARS = [{ name: "Cold year, 2010", use: 17233.8 / 14799.6 }, { name: "Normal year", use: 1 }, { name: "Mild year, 2024", use: 9962.5 / 10980.6 }];
const TEN = 10, ROOM = 12;   // sections that pay the fixed cost, and the most any year fills

/** Three radiators, ten sections to the fixed cost, each filled as far as that year's gas would have paid. */
export default function Radiators() {
  const seen = useSeen<HTMLDivElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const wide = w > 440, pitch = w / ROOM, fin = pitch * 0.78, tall = wide ? 118 : 72, pad = wide ? 5 : 3.5;
  const top = 32, row = tall + (wide ? 66 : 60), H = top + 3 * row - 14, X = (k: number) => k * pitch + (pitch - fin) / 2, inside = tall - 2 * pad;
  return (
    <Box title="Standing Charge Added to the Price of Gas" sub="£ a home a year">
      <div ref={seen} className="gsc">
        <div ref={ref}>
          {w > 0 && (
            <svg width={w} height={H} aria-hidden="true">
              <clipPath id="gsc-in"><rect x={pad} y={pad} width={fin - 2 * pad} height={inside} rx={1} /></clipPath>
              {YEARS.map(({ name, use }, i) => {
                const y = top + i * row + 34, n = Math.max(TEN, Math.ceil(use * TEN)), mid = fin / 2, end = X(n - 1) + mid;
                return (
                  <g key={name} className={i === 2 ? "gsc-mark" : undefined}>
                    <text className="gsc-b" x={X(0)} y={y - 11}><tspan className="gsc-n">£{fmt(COST * use)}</tspan><tspan dx={9}>{name}</tspan></text>
                    <path className="gsc-line" d={`M${X(0) + mid} ${y + tall}v8M${end} ${y + tall}v8`} />
                    {[0.14, 0.86].map((f) => <rect key={f} className="gsc-body" x={X(0) + mid} y={y + tall * f - 5} width={end - X(0) - mid} height={10} />)}
                    {Array.from({ length: n }, (_, k) => {
                      const full = Math.min(1, Math.max(0, use * TEN - k));
                      return (
                        <g key={k} transform={`translate(${X(k)} ${y})`}>
                          <rect className="gsc-body" width={fin} height={tall} rx={1.5} />
                          <g clipPath="url(#gsc-in)"><rect className="gsc-liq" y={pad + inside * (1 - full)} width={fin} height={inside * full} style={{ transitionDelay: `${i * 180 + k * 70}ms` }} /></g>
                        </g>
                      );
                    })}
                  </g>
                );
              })}
              <path className="gsc-line gsc-cost" d={`M${TEN * pitch} 2V${H}`} />
              <text className="gsc-b" x={TEN * pitch - 9} y={14} textAnchor="end">Standing charge now, £{fmt(COST)}</text>
            </svg>
          )}
        </div>
      </div>
      <p className="sr-only">Three radiators, drawn so that ten full sections stand for the £{fmt(COST)} a home that has to be paid whatever the weather. {YEARS.map((d) => `${d.name}: ${fmt(d.use * TEN, 1)} sections are full, which is £${fmt(COST * d.use)}.`).join(" ")}</p>
    </Box>
  );
}
