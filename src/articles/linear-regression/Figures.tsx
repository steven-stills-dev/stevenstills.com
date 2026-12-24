import { useState } from "react";
import Box from "../../components/Box";
import DayCloud, { DAYS, GRID } from "../../components/DayCloud";
import Slider from "../../components/charts/Slider";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";

/* The fit to all 366 days: demand = 36.92 - 0.591 x temperature - 3.47 on a day off. */
export const START = 36.92, SLOPE = -0.591, OFF = -3.47;
/* The same fit with a bend: flat above 14.5 °C, 0.698 GW for each degree below it. */
const BEND = { at: 14.5, flat: 27.58, rise: 0.698 };
const straight = (t: number) => START + SLOPE * t;

export function TwoLines() {
  return (
    <Box title="Daily Demand Against Temperature" sub="GW">
      <DayCloud alt={`A scatter of 366 days. Demand falls as temperature rises. Two parallel straight lines run through it: working days from ${fmt(straight(-3), 1)} GW at minus 3 °C down to ${fmt(straight(24), 1)} GW at 24 °C, and days off 3.47 GW lower throughout.`}
        lines={[{ name: "Working day line", values: GRID.map(straight) }, { name: "Day off line", values: GRID.map((t) => straight(t) + OFF), tone: "ink" }]} />
    </Box>
  );
}

const PICKS = [
  { temp: -1.4, gw: 38.79, line: 37.75 }, { temp: 6.0, gw: 35.48, line: 33.34 }, { temp: 9.3, gw: 30.58, line: 31.42 },
  { temp: 12.0, gw: 30.58, line: 29.81 }, { temp: 14.7, gw: 27.74, line: 28.2 }, { temp: 19.6, gw: 27.69, line: 25.35 },
];

export function Misses() {
  return (
    <Box title="Misses on Six Working Days" sub="GW">
      <DayCloud days="working" misses={PICKS} lines={[{ name: "Working day line", values: GRID.map(straight) }]}
        alt="The working days with the straight line through them. Six days are picked out, each joined to the line by an orange bar: the bars are between 0.5 and 2.3 GW long." />
    </Box>
  );
}

// with the day-off step fixed, the best starting level for any slope runs the line through the average day
const n = DAYS.length, adj = DAYS.map((d) => d.gw - (d.off ? OFF : 0));
const mt = DAYS.reduce((a, d) => a + d.temp, 0) / n, mg = adj.reduce((a, b) => a + b, 0) / n;
const score = (s: number) => DAYS.reduce((a, d, i) => a + (adj[i] - mg - s * (d.temp - mt)) ** 2, 0) / n;
const S0 = -1.4, S1 = 0.2, TOP = 18;
const bowl = Array.from({ length: 81 }, (_, i) => S0 + (i / 80) * (S1 - S0));

/** Tilt the line and watch its score roll round the bowl. */
export function Bowl() {
  const [s, setS] = useState(-0.1);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const X = (v: number) => 34 + ((v - S0) / (S1 - S0)) * (w - 50), Y = (v: number) => 262 - (v / TOP) * 236;
  const path = bowl.map((v, i) => `${i ? "L" : "M"}${X(v).toFixed(1)} ${Y(score(v)).toFixed(1)}`).join("");
  return (
    <Box title="Finding the Best Slope" className="lr-bowl">
      <Slider label="Slope" min={S0} max={S1} step={0.01} value={s} onChange={setS} digits={2} unit="GW per °C" />
      <div className="lr-pair">
        <DayCloud paired h={320} lines={[{ name: "Your line", values: GRID.map((t) => mg + s * (t - mt)) }]} days="working" alt="The working days with a line you can tilt." />
        <figure>
          <div ref={ref}><svg width={w} height={300} aria-hidden="true">
            <text x={0} y={12} className="u">GW²</text>
            {[0, 5, 10, 15].map((t) => <text key={t} x={22} y={Y(t) + 4} textAnchor="end">{t}</text>)}
            {[-1.2, -0.8, -0.4, 0].map((t) => <text key={t} x={X(t)} y={292} textAnchor={t ? "middle" : "end"} dx={t ? 0 : 42}>{fmt(t, 1)}{t ? "" : " GW/°C"}</text>)}
            <path className="bowl" d={path} />
            <circle className="ball" cx={X(s)} cy={Y(score(s))} r={11} />
          </svg></div>
          <p className="lr-score" aria-live="polite">Average squared miss <b>{fmt(score(s), 2)}</b> GW²</p>
          <figcaption className="sr-only">A bowl-shaped curve of the average squared miss for each slope, lowest at 2.18 when the slope is minus 0.59 GW per degree.</figcaption>
        </figure>
      </div>
    </Box>
  );
}

export function Bend() {
  return (
    <Box title="A Straight Line and a Bent One" sub="GW">
      <DayCloud days="working" alt="The working days with two lines: the straight line, which keeps falling through the warm days and passes under them, and a bent line that falls to 27.6 GW at 14.5 °C and then stays flat."
        lines={[{ name: "Straight line", values: GRID.map(straight), tone: "ink" }, { name: "Bent line", values: GRID.map((t) => BEND.flat + BEND.rise * Math.max(0, BEND.at - t)) }]} />
    </Box>
  );
}
