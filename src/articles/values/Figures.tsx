import type { CSSProperties } from "react";
import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { useSize } from "../../lib/useSize";

/* Drawn in centimetres to one scale. `deep` is how far up a litre comes in each (wip/values/litre.py). */
const VESSELS = [
  { name: "tube", wide: 6, deep: 35.56, d: "M-3 -40V0H3V-40" },
  { name: "bottle", wide: 9.4, deep: 14.84, d: "M-1.5 -24V-18.6C-1.5 -16.4 -4.7 -14.8 -4.7 -12.6V0H4.7V-12.6C4.7 -14.8 1.5 -16.4 1.5 -18.6V-24" },
  { name: "flared", wide: 17.2, deep: 10.38, d: "M-8.6 -14L-3.6 0H3.6L8.6 -14" },
  { name: "flask", wide: 14.4, deep: 7.76, d: "M-1.9 -18.5V-13.24A7.2 7.2 0 0 0 -3.5 0H3.5A7.2 7.2 0 0 0 1.9 -13.24V-18.5" },
  { name: "dish", wide: 26, deep: 1.93, d: "M-13 -4.6V0H13V-4.6" },
];
const RIM = { tube: 40, bottle: 24, flared: 14, flask: 18.5, dish: 4.6 } as Record<string, number>;
const GAP = 6;
const span = (row: typeof VESSELS) => row.reduce((a, v) => a + v.wide, 0) + GAP * (row.length - 1);

/** The same litre standing in five vessels, tallest to flattest. */
export function FiveVessels() {
  const seen = useSeen<HTMLElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const rows = w < 620 ? [VESSELS.slice(0, 3), VESSELS.slice(3)] : [VESSELS];
  const s = Math.min(8.4, ...rows.map((r) => (w - 8) / (span(r) + 2)));
  return (
    <Box title="One Litre in Each of Five Vessels">
      <figure className="va-fig" ref={seen}>
        <div ref={ref} aria-hidden="true">
          {w > 0 && rows.map((row, k) => {
            const top = Math.max(...row.map((v) => RIM[v.name])) * s + 10, x0 = (w - span(row) * s) / 2;
            return (
              <svg key={k} viewBox={`0 0 ${w} ${top + 40}`} width={w} height={top + 40}>
                {row.map((v, i) => {
                  const cx = x0 + (span(row.slice(0, i + 1)) - v.wide / 2) * s;
                  return (
                    <g key={v.name} transform={`translate(${cx} ${top})`}>
                      <clipPath id={`va-${v.name}`}><path d={v.d} transform={`scale(${s})`} /></clipPath>
                      <g clipPath={`url(#va-${v.name})`}><rect className={`va-liq${v.name === "dish" ? " mark" : ""}`} x={-v.wide * s} y={-v.deep * s} width={v.wide * s * 2} height={v.deep * s} /></g>
                      <path className="va-line" d={v.d} transform={`scale(${s})`} />
                      <text y={26} textAnchor="middle">1 litre</text>
                    </g>
                  );
                })}
                <path className="va-line" d={`M${x0 - s} ${top}H${w - x0 + s}`} />
              </svg>
            );
          })}
        </div>
        <figcaption className="sr-only">Five vessels drawn to the same scale, each holding exactly one litre. In a narrow tube the litre is 36 cm deep, in a bottle 15 cm, in a flared glass 10 cm, in a round flask 8 cm and in a wide dish, marked in orange, only 2 cm.</figcaption>
      </figure>
    </Box>
  );
}
