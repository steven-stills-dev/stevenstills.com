import type { CSSProperties } from "react";
import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { useSize } from "../../lib/useSize";

/* Drawn in centimetres to one scale. `deep` is how far up a litre comes in each (wip/values/litre.py). */
const VESSELS = [
  { name: "tube", wide: 6, deep: 35.56, d: "M-3 -40V-1.2A1.2 1.2 0 0 0 -1.8 0H1.8A1.2 1.2 0 0 0 3 -1.2V-40" },
  { name: "bottle", wide: 9.4, deep: 14.84, d: "M-1.5 -24V-18.6C-1.5 -16.4 -4.7 -14.8 -4.7 -12.6V-1.2A1.2 1.2 0 0 0 -3.5 0H3.5A1.2 1.2 0 0 0 4.7 -1.2V-12.6C4.7 -14.8 1.5 -16.4 1.5 -18.6V-24" },
  { name: "flared", wide: 17.2, deep: 10.38, d: "M-8.6 -14L-4.03 -1.2Q-3.6 0 -2.4 0H2.4Q3.6 0 4.03 -1.2L8.6 -14" },
  { name: "flask", wide: 14.4, deep: 7.76, d: "M-1.9 -18.5V-13.24A7.2 7.2 0 0 0 -3.5 0H3.5A7.2 7.2 0 0 0 1.9 -13.24V-18.5" },
  { name: "dish", wide: 26, deep: 1.93, d: "M-13 -4.6V-1.2A1.2 1.2 0 0 0 -11.8 0H11.8A1.2 1.2 0 0 0 13 -1.2V-4.6" },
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
    <Box title="A Litre in Five Vessels">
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
        <figcaption className="sr-only">Five vessels drawn to the same scale, each holding exactly one litre. In a narrow tube the litre is 36 cm deep, in a bottle 15 cm, in a flared glass 10 cm, in a round flask 8 cm, and in a wide dish, marked in orange, only 2 cm.</figcaption>
      </figure>
    </Box>
  );
}

/* Minutes on the phone in one week, two weeks before and a month after: Grant and others (2007), table 1. */
const CALLERS = [
  { who: "Met the student", before: 107.55, after: 260.73 },
  { who: "Read his letter", before: 143.29, after: 147.05 },
  { who: "Neither", before: 119.73, after: 178.93 },
];
const HANDSET = "M3 17H11A3 3 0 0 0 14 14V13C14 11 15.5 9.5 17.5 9.5H24.5C26.5 9.5 28 11 28 13V14A3 3 0 0 0 31 17H39A3 3 0 0 0 42 14V9C42 4 38 0 33 0H9C4 0 0 4 0 9V14A3 3 0 0 0 3 17Z";

/** A coiled cord exactly `len` pixels long, as curves drawn left to right from the origin. */
function cord(len: number) {
  const loops = Math.max(1, Math.round(len / 10)), pitch = len / loops, high = 6.5, lean = 3.6;
  const q = Math.PI / 2, k = pitch / (2 * Math.PI);
  const at = (t: number) => [k * t + lean * (Math.cos(t) - 1), -high * Math.sin(t)];
  const by = (t: number) => [k - lean * Math.sin(t), -high * Math.cos(t)];
  let d = "M0 0";
  for (let i = 0; i < loops * 4; i++) {
    const [t, u] = [i * q, (i + 1) * q], [a, b, da, db] = [at(t), at(u), by(t), by(u)];
    d += `C${[a[0] + (da[0] * q) / 3, a[1] + (da[1] * q) / 3, b[0] - (db[0] * q) / 3, b[1] - (db[1] * q) / 3, b[0], b[1]].map((n) => n.toFixed(1)).join(" ")}`;
  }
  return d;
}

/** Telephone cords pulled out as far as each group's time on the phone. */
export function Cords() {
  const seen = useSeen<HTMLElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const small = w < 620, x0 = small ? 50 : 76, set = small ? 0.72 : 1;
  const px = (w - x0 - 6) / 4.4;   // pixels to the hour; the longest call week is 4.35 hours
  const G = 112, H = CALLERS.length * G + 22;
  return (
    <Box title="Time on the Phone in a Week" sub="hours">
      <figure className="va-fig" ref={seen}>
        <div ref={ref} aria-hidden="true">
          {w > 0 && (
            <svg viewBox={`0 0 ${w} ${H}`} width={w} height={H}>
              {CALLERS.map((c, i) => (
                <g key={c.who} transform={`translate(0 ${i * G})`}>
                  <text className="va-who" y={14}>{c.who}</text>
                  {([["Before", c.before], ["After", c.after]] as const).map(([when, min], k) => {
                    const len = (min / 60) * px - 42 * set;
                    return (
                      <g key={when} className={`va-cord${k ? (i ? " ink" : " mark") : ""}`} transform={`translate(${x0} ${44 + k * 36})`} style={{ "--len": `${-len}px` } as CSSProperties}>
                        <text x={-x0} y={4}>{when}</text>
                        <path className="va-coil" d={cord(len)} pathLength={1} />
                        <g transform={`translate(${len} 0) scale(${set})`}><path className="va-set" d={HANDSET} transform="translate(0 -13)" /></g>
                      </g>
                    );
                  })}
                  <path className="va-line" d={`M${x0} 30V94`} />
                </g>
              ))}
              {[0, 1, 2, 3, 4].map((h) => <text key={h} x={x0 + h * px} y={H - 4} textAnchor="middle">{h}</text>)}
            </svg>
          )}
        </div>
        <figcaption className="sr-only">Six telephone cords drawn as long as the time each group of callers spent on the phone in a week. The 17 who met the student went from 1 hour 48 minutes to 4 hours 21 minutes a month later, marked in orange. The 12 who only read his letter went from 2 hours 23 minutes to 2 hours 27 minutes, and the 10 who had neither from 2 hours to 2 hours 59 minutes.</figcaption>
      </figure>
    </Box>
  );
}
