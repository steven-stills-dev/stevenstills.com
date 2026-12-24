import Box from "../../components/Box";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./storm-amy.css";

const PRICE = data.price.map((v) => v / 10);                       // £/MWh to p/kWh, one an hour from 18:00 on Friday 3 October 2025
const RATE = data.rate as [string, number][];                      // the capped unit rate from the bottom up, p/kWh with VAT
const CAP = RATE.reduce((a, [, v]) => a + v, 0);
const TONES = ["var(--sa-paper)", "#D3D9D5", "#BCC5C0", "#A3ADA7"];
const LOW = PRICE.indexOf(Math.min(...PRICE)), HIGH = Math.max(...PRICE);
const DAYS: [string, number, number][] = [["Fri", 0, 6], ["Sat", 6, 30], ["Sun", 30, 54]];

/** The capped rate as flat layers across the weekend, with the hourly auction price at its foot on the same scale. */
export function RateAndPrice() {
  const [ref, { w }] = useSize<HTMLDivElement>();
  const H = w < 480 ? 470 : 560, top = 30, base = H - 56, u = (base - top) / CAP;
  const pad = 8, step = (w - 2 * pad) / PRICE.length, bar = step - Math.max(1, step * 0.2), X = (k: number) => pad + k * step + (step - bar) / 2;
  let y = base;
  const layers = RATE.map(([name, v], i) => { y -= v * u; return { name, y, h: v * u, tone: TONES[i] }; });
  const tank = `M.75 ${base}V${top + 13}Q.75 ${top} 13.75 ${top}H${w - 13.75}Q${w - 0.75} ${top} ${w - 0.75} ${top + 13}V${base}Z`;
  return (
    <Box title="Capped Rate and Auction Price" sub="p/kWh">
      <p className="sr-only">Every hour from 18:00 on Friday 3 October to midnight on Sunday 5 October 2025, on one scale. The capped unit rate stays at 26.35p a kilowatt hour: 12.7p of energy, 4.6p of networks, 5.3p of policy costs and 3.7p for the supplier. The day-ahead auction price sits at the foot of it, between 7.2p at its highest and 0.4p below zero at midday on the Saturday.</p>
      <div className="sa-fig" ref={ref} style={{ height: H }}>
        {w > 0 && (
          <svg width={w} height={H} aria-hidden="true">
            <clipPath id="sa-tank"><path d={tank} /></clipPath>
            <g clipPath="url(#sa-tank)">
              {layers.map((l) => <rect key={l.name} y={l.y} width={w} height={l.h} fill={l.tone} />)}
              {PRICE.map((v, k) => v > 0 && <rect key={k} x={X(k)} y={base - v * u} width={bar} height={v * u + 6} rx={Math.min(3, bar / 2)} fill="var(--ink)" />)}
            </g>
            {PRICE.map((v, k) => v < 0 && <rect key={k} x={X(k)} y={base + 0.75} width={bar} height={-v * u} fill="url(#liq-v)" />)}
            <path d={tank} className="sa-line" />
            <text y={top - 11}><tspan className="b">26.35p</tspan> capped rate</text>
            {layers.map((l, i) => <text key={l.name} x={16} y={i ? l.y + l.h / 2 + 5 : l.y + 28}>{i ? l.name : "Energy, bought ahead"}</text>)}
            <text x={w - 14} y={base - HIGH * u - 12} textAnchor="end">Auction price</text>
            <text x={X(LOW) + bar / 2} y={base - PRICE[LOW] * u + 19} textAnchor="middle" className="b">−0.4p</text>
            {DAYS.map(([d, a, b]) => <text key={d} x={pad + ((a + b) / 2) * step} y={H - 4} textAnchor="middle" className="q">{d}</text>)}
          </svg>
        )}
      </div>
    </Box>
  );
}
