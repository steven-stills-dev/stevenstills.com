import { useState } from "react";
import Box from "../../components/Box";
import DayCloud, { DAYS, GRID } from "../../components/DayCloud";
import Quant from "../../components/charts/Quant";
import Slider from "../../components/charts/Slider";
import { fmt } from "../../lib/format";

/* The fit to all 366 days: demand = 36.92 - 0.591 x temperature - 3.47 on a day off. */
export const START = 36.92, SLOPE = -0.591, OFF = -3.47;
/* The same fit with a bend: flat above 14.5 °C, 0.698 GW for each degree below it. */
const BEND = { at: 14.5, flat: 27.58, rise: 0.698 };
const straight = (t: number) => START + SLOPE * t;

export function TwoLines() {
  return (
    <Box title="Daily Demand Against Temperature">
      <DayCloud alt={`A scatter of 366 days. Demand falls as temperature rises. Two parallel straight lines run through it: working days from ${fmt(straight(-3), 1)} GW at minus 3 °C down to ${fmt(straight(21), 1)} GW at 21 °C, and days off 3.47 GW lower throughout. A panel underneath shows how far each day landed from its line.`}
        lines={[{ name: "Working day line", values: GRID.map(straight), fits: "work" }, { name: "Day off line", values: GRID.map((t) => straight(t) + OFF), tone: "ink", fits: "off" }]} />
    </Box>
  );
}

const PICKS = [
  { temp: -1.4, gw: 38.79, line: 37.75 }, { temp: 6.0, gw: 35.48, line: 33.34 }, { temp: 9.3, gw: 30.58, line: 31.42 },
  { temp: 12.0, gw: 30.58, line: 29.81 }, { temp: 14.7, gw: 27.74, line: 28.2 }, { temp: 19.6, gw: 27.69, line: 25.35 },
];

export function Misses() {
  return (
    <Box title="Demand Minus the Line on Six Working Days">
      <DayCloud days="working" misses={PICKS} lines={[{ name: "Working day line", values: GRID.map(straight), fits: "work" }]}
        alt="The working days with the straight line through them. Six days are picked out, each joined to the line by an orange bar: the bars are between 0.5 and 2.3 GW long." />
    </Box>
  );
}

// with the day-off step fixed, the best starting level for any slope runs the line through the average day
const n = DAYS.length, adj = DAYS.map((d) => d.gw - (d.off ? OFF : 0));
const mt = DAYS.reduce((a, d) => a + d.temp, 0) / n, mg = adj.reduce((a, b) => a + b, 0) / n;
const score = (s: number) => DAYS.reduce((a, d, i) => a + (adj[i] - mg - s * (d.temp - mt)) ** 2, 0) / n;
const S0 = -1.4, S1 = 0.1, BEST = 2.18;   // much past 0.1 the line reaches the table and the figure grows
const bowl = Array.from({ length: 31 }, (_, i): [number, number] => { const v = S0 + i * 0.05; return [v, score(v)]; });

/** Tilt the line and watch its score roll round the bowl. */
export function Bowl() {
  const [s, setS] = useState(-0.1), now = score(s);
  return (
    <Box title="Average Squared Error by Slope" className="lr-bowl">
      <Slider label="Slope" min={S0} max={S1} step={0.01} value={s} onChange={setS} digits={2} unit="GW per °C" />
      <div className="lr-pair">
        <DayCloud h={470} lines={[{ name: "Your line, working days", values: GRID.map((t) => mg + s * (t - mt)), fits: "work" }, { name: "Your line, days off", values: GRID.map((t) => mg + OFF + s * (t - mt)), tone: "ink", fits: "off" }]} alt="All 366 days with a line you can tilt, drawn 3.47 GW lower for the days off, and a panel underneath of how far each day lands from it." />
        <div>
          <Quant h={380} x={{ min: S0, max: S1, step: 0.4, minor: 4, title: "Slope, GW per °C", unit: "GW per °C", digits: 2, fmt: (v) => fmt(v, 1) }} foot="Scored on all 366 days."
            alt="A bowl-shaped curve of the average squared error for each slope, lowest at 2.18 GW squared when the slope is minus 0.59 GW per degree."
            panels={[{ y: { min: 0, max: 18, step: 3, minor: 3, title: "Average squared error, GW²", unit: "GW²", digits: 2 },
              series: [{ name: "Error at each slope", tone: "ink", mark: "dot", every: 2, r: 2, pts: bowl }, { name: "Error at your slope", line: false, tone: "mark", r: 6, pts: [[s, now]] }],
              rules: [{ y: BEST, text: `Lowest, ${BEST} GW²`, low: true }, { x: SLOPE, text: `Best slope: ${fmt(SLOPE, 2)}` }] }]} />
          <p className="lr-score" aria-live="polite">Average squared error <b>{fmt(now, 2)}</b> GW², or {fmt(Math.sqrt(now), 2)} GW on a typical day</p>
        </div>
      </div>
    </Box>
  );
}

export function Bend() {
  return (
    <Box title="Straight and Bent Regression Lines">
      <DayCloud days="working" rules={[{ x: BEND.at, text: `Bend, ${BEND.at} °C`, low: true, end: true }]} alt="The working days with two lines: the straight line, which keeps falling through the warm days and passes under them, and a bent line that falls to 27.6 GW at 14.5 °C and then stays flat. A panel underneath shows how far each day landed from both."
        lines={[{ name: "Straight line", values: GRID.map(straight), tone: "ink", fits: "work" }, { name: "Bent line", values: GRID.map((t) => BEND.flat + BEND.rise * Math.max(0, BEND.at - t)), fits: "work" }]} />
    </Box>
  );
}
