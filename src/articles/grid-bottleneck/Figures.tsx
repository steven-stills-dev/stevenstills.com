import type { CSSProperties } from "react";
import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { useSize } from "../../lib/useSize";
import "./grid-bottleneck.css";

const COIN = 25;   // £m
const SIDES = [{ key: "wind", name: "Paid to wind farms to switch off", m: 369 }, { key: "gas", name: "Paid to gas plants to switch on", m: 916 }];
const NUDGE = [0, 2, -1.5, 1, -2, .5, 1.5, -1];   // nobody stacks coins straight

/** A turbine at rest and a gas plant at work, each drawn standing on the point 0,0. */
const PLANT = {
  wind: <><path d="M-2 0L-1 -58H1L2 0Z" /><path d="M0 -58C5 -72 4 -84 0 -94C-4 -84 -5 -72 0 -58ZM0 -58C15 -55 25 -48 31 -40C20 -40 8 -46 0 -58ZM0 -58C-15 -55 -25 -48 -31 -40C-20 -40 -8 -46 0 -58Z" /></>,
  gas: <><path d="M12 -24L15 -66H25L28 -24M20 -74C14 -80 26 -84 20 -92" /><path d="M-34 0V-26L-18 -36V-26L-2 -36V-26H34V0Z" /></>,
};

/** What was paid each side of a full power line in 2024-25, as two stacks of coins standing where the line is pinched. */
export function Payments() {
  const fig = useSeen<HTMLElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const small = w < 420, rx = small ? 40 : 58, ry = small ? 7 : 10, t = small ? 5.6 : 7.6, s = small ? 6 : 8;
  const floor = Math.round(SIDES[1].m / COIN) * t + ry * 2 + 98, mid = floor + ry + 12 + 2 * s, neck = small ? 26 : 50, bend = small ? 26 : 60;
  return (
    <Box title="Grid Bottleneck Payments" sub="£25m a coin, 2024-25">
      <figure className="gb-pay" ref={fig}>
        <div ref={ref}>
          <svg width={w} height={mid + 2 * s + 22} aria-hidden="true">
            {w > 0 && [-2, -1, 0, 1, 2].map((i) => {
              const a = mid + i * s, b = mid + i * 1.6, c = w / 2;
              return <path key={i} className="wire" d={`M0 ${a}H${c - neck - bend}C${c - neck} ${a} ${c - neck - bend / 3} ${b} ${c - neck / 2} ${b}H${c + neck / 2}C${c + neck + bend / 3} ${b} ${c + neck} ${a} ${c + neck + bend} ${a}H${w}`} />;
            })}
            <text x={w / 2} y={mid + 2 * s + 18} textAnchor="middle">Bottleneck</text>
            {SIDES.map(({ key, m }, k) => {
              const n = Math.round(m / COIN);
              return (
                <g key={key} className={key} transform={`translate(${w * (k ? 0.75 : 0.25)} ${floor})`} style={{ "--n": n, "--h": `${n * t}px` } as CSSProperties}>
                  {Array.from({ length: n }, (_, i) => (
                    <path key={i} className="coin" style={{ "--i": i } as CSSProperties}
                      d={`M${NUDGE[i % 8] - rx} ${-(i + 1) * t}a${rx} ${ry} 0 0 1 ${2 * rx} 0v${t}a${rx} ${ry} 0 0 1 ${-2 * rx} 0Z`} />
                  ))}
                  <path className="coin rim" style={{ "--i": n - 1 } as CSSProperties} d={`M${NUDGE[(n - 1) % 8] - rx} ${-n * t}a${rx} ${ry} 0 0 0 ${2 * rx} 0`} />
                  <g transform={`translate(${NUDGE[(n - 1) % 8]} ${-n * t}) scale(${small ? 0.82 : 1})`}><g className="plant">{PLANT[key as "wind" | "gas"]}</g></g>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="gb-key" aria-hidden="true">{SIDES.map(({ key, name, m }) => <p key={key}>{name}<b>£{m}m</b></p>)}</div>
        <figcaption className="sr-only">
          A power line that narrows in the middle. A wind farm and a gas plant stand on what they were paid in the year to March 2025 because the line was full, drawn as stacks of coins worth £25 million each.
          The wind farms were paid £369 million to switch off (15 coins) and the gas plants £916 million to switch on (37 coins).
        </figcaption>
      </figure>
    </Box>
  );
}
