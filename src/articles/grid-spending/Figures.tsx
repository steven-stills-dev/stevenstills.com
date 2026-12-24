import Box from "../../components/Box";
import { useSize } from "../../lib/useSize";
import { pylon } from "./pylon";
import "./grid-spending.css";

const WIRES = 10.3, PIPES = 17.8;   // £bn approved
/* Gas used by homes in Great Britain, weather taken out, 2005 to 2023, as a share of 2005. */
const GAS = [100, 97.2, 95.3, 91.9, 84.6, 83.8, 79, 78.7, 76.9, 75.9, 75.2, 75.5, 78, 77.9, 79, 80.6, 76.8, 67, 68.6];

/** What £28bn buys above the ground and below it, drawn to one scale. The money is written outside the pipe and the gas inside it, where it falls from 2005 to 2023. */
export function AboveAndBelow() {
  const [ref, { w }] = useSize<HTMLDivElement>();
  const small = w < 480, u = small ? 12 : 16;   // pixels for £1bn, the same above the ground and below it
  const ground = 8 + WIRES * u, y0 = ground + 28, y1 = y0 + PIPES * u, H = y1 + 72;
  const x0 = w * 0.07, x1 = w * 0.93;   // the pipe's two joints, which are also 2005 and 2023
  const pt = GAS.map((v, i) => [x0 + (i / (GAS.length - 1)) * (x1 - x0), y1 - (v / 100) * PIPES * u]);
  const P = (i: number) => pt[Math.max(0, Math.min(pt.length - 1, i))];
  const gas = `M0 ${pt[0][1]}H${x0}` + pt.slice(1).map(([x, y], i) => {   // a smooth line through every year
    const [a, b, d] = [P(i - 1), P(i), P(i + 2)];
    return `C${b[0] + (x - a[0]) / 6} ${b[1] + (y - a[1]) / 6} ${x - (d[0] - b[0]) / 6} ${y - (d[1] - b[1]) / 6} ${x} ${y}`;
  }).join("") + `H${w}V${y1}H0Z`;
  return (
    <Box title="Approved Spending and Household Gas Use">
      <p className="sr-only">A slice through the ground. Above it stands a pylon £10.3bn tall, for high-voltage electricity wires, and below it lies a pipe £17.8bn deep, for the gas networks, both to one scale of money. The gas in the pipe drops from full in 2005 to 69% full in 2023, because homes in Great Britain used 31% less gas in 2023 than in 2005.</p>
      <div className="gs-fig" ref={ref} style={{ height: H }}>
        {w > 0 && (
          <svg width={w} height={H} aria-hidden="true">
            <path className="gs-soil" d={`M0 ${ground}H${w}V${H - 12}Q${w} ${H} ${w - 12} ${H}H12Q0 ${H} 0 ${H - 12}Z`} />
            <rect className="gs-pipe" y={8} width={w} height={WIRES * u} />
            <path className="gs-line" d={pylon(w * 0.66, ground, WIRES * u, 0, w)} />
            <path className="gs-line" d={`M0 ${ground}H${w}`} />
            <rect className="gs-pipe" y={y0} width={w} height={y1 - y0} />
            <path d={gas} fill="url(#liq-v)" />
            <path className="gs-line" d={`M0 ${y0}H${w}M0 ${y1}H${w}`} />
            {[x0, x1].map((x) => [-9, 0].map((dx) => <rect key={x + dx} className="gs-pipe gs-line" x={x + dx} y={y0 - 9} width={9} height={y1 - y0 + 18} rx={2.5} />))}
            <text className="b" x={12} y={ground - 34}>£10.3bn</text><text x={12} y={ground - 14}>High-voltage wires</text>
            <text className="b" x={12} y={y1 + 34}>£17.8bn</text><text x={12} y={y1 + 54}>Gas pipes</text>
            <text className="b" x={x1 - 20} y={y0 + 0.46 * PIPES * u} textAnchor="end">69%</text><text x={x1 - 20} y={y0 + 0.46 * PIPES * u + 20} textAnchor="end">of 2005 home gas use</text>
            <text x={x0 + 20} y={y1 - 16}>2005</text><text x={x1 - 20} y={y1 - 16} textAnchor="end">2023</text>
          </svg>
        )}
      </div>
    </Box>
  );
}
