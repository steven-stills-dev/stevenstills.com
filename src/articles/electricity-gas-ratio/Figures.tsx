import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import "./electricity-gas-ratio.css";

// Ofgem price cap unit rates as billed, p/kWh, average for Great Britain by direct debit. `free` marks the periods with no VAT on electricity.
const CAPS = [
  { month: "Oct", year: 2025, elec: 26.35, gas: 6.29 }, { month: "Jan", year: 2026, elec: 27.69, gas: 5.93 }, { month: "Apr", year: 2026, elec: 24.67, gas: 5.74 },
  { month: "Jul", year: 2026, elec: 26.11, gas: 7.33 }, { month: "Oct", year: 2026, elec: 26.32, gas: 7.97, free: true }, { month: "Jan", year: 2027, elec: 32.69, gas: 10.96, free: true },
].map((c) => ({ ...c, ratio: c.elec / c.gas }));
const PUMP = 3, VAT = 1.05;

/** One unit of electricity as a stack of units of gas: what it costs in each cap, beside the heat a heat pump gets out of it. */
export default function Stacks() {
  const seen = useSeen<HTMLDivElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const wide = w > 440, col = w / (CAPS.length + 1), bw = col * (wide ? 0.68 : 0.8), u = wide ? 66 : 46, top = 58, floor = top + 4.7 * u, H = floor + 44;
  const X = (i: number) => i * col + (col - bw) / 2, Y = (v: number) => floor - v * u;
  /** The blocks from the floor up to v, the last one cut to size. */
  const blocks = (v: number) => Array.from({ length: Math.ceil(v) }, (_, k) => ({ k, y: Y(Math.min(v, k + 1)) + 1.5, h: (Math.min(v, k + 1) - k) * u - 3 }));
  return (
    <Box title="Price and Heat Output of One Unit of Electricity" sub="units of gas">
      <div ref={seen} className="egr">
        <div ref={ref}>
          {w > 0 && (
            <svg width={w} height={H} aria-hidden="true">
              <text className="egr-b" x={X(0)} y={14}>Price</text><text className="egr-b" x={X(6) + bw / 2} y={14} textAnchor="middle">Heat</text>
              {CAPS.map((c, i) => (
                <g key={i} textAnchor="middle">
                  {blocks(c.ratio).map(({ k, y, h }) => <rect key={k} className={k < PUMP ? "egr-gas" : "egr-over"} x={X(i)} y={y} width={bw} height={h} rx={Math.min(2, h / 2)} style={{ transitionDelay: `${i * 110 + k * 90}ms` }} />)}
                  {c.free && <rect className="egr-vat" x={X(i)} y={Y(c.ratio * VAT)} width={bw} height={(c.ratio * VAT - c.ratio) * u} />}
                  <text className="egr-n" x={X(i) + bw / 2} y={Y(2.5) + 6}>{fmt(c.ratio, 2)}</text>
                  <text x={X(i) + bw / 2} y={floor + 19}>{c.month}</text>
                  {(i === 0 || c.month === "Jan") && <text x={X(i) + bw / 2} y={floor + 36}>{c.year}</text>}
                </g>
              ))}
              {blocks(PUMP).map(({ k, y, h }) => <rect key={k} className="egr-heat" x={X(6)} y={y} width={bw} height={h} rx={2} />)}
              <g textAnchor="middle"><text className="egr-n" x={X(6) + bw / 2} y={Y(2.5) + 6}>{PUMP}</text><text className="egr-b" x={X(6) + bw / 2} y={floor + 19}>Heat</text><text className="egr-b" x={X(6) + bw / 2} y={floor + 36}>pump</text></g>
              <path className="egr-line egr-level" d={`M0 ${Y(PUMP)}H${w}`} /><path className="egr-line" d={`M0 ${floor}H${w}`} />
            </svg>
          )}
        </div>
      </div>
      <div className="legend"><span><i className="egr-key" />What 5% VAT on electricity would add</span><span><i className="egr-key heat" />Heat from one unit of electricity in a heat pump</span></div>
      <p className="sr-only">The price of one unit of electricity in units of gas, in each price cap. {CAPS.map((c) => `${c.month} ${c.year}: ${fmt(c.ratio, 2)}${c.free ? `, or ${fmt(c.ratio * VAT, 2)} if electricity had 5% VAT` : ""}.`).join(" ")} A heat pump gets about {PUMP} times as much heat out of one unit of electricity as a boiler gets out of one unit of gas.</p>
    </Box>
  );
}
