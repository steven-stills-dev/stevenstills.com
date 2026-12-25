import Box from "../../components/Box";
import Quant from "../../components/charts/Quant";
import { fmt } from "../../lib/format";
import { sum } from "../../lib/stats";
import data from "./data.json";

// average power in each half hour, kW: `made` is the panel on 8 July 2025, the best solar day of the year, `dull` on 18 August, the summer's worst
const { used, meter, made, dull } = data;
const covered = used.map((u, t) => u - meter[t]), dullMeter = used.map((u, t) => Math.max(0, u - dull[t]));
const clock = (t: number) => `${String((t >> 1) % 24).padStart(2, "0")}:${t % 2 ? "30" : "00"}`;
const pts = (v: number[]) => v.map((y, t): [number, number] => [t, y]);
const top = (v: number[]) => v.indexOf(Math.max(...v)), kw = (v: number) => `${fmt(v, 2)} kW`, peak = (v: number[]) => `${clock(top(v))}: ${kw(v[top(v)])}`;
const energy = (v: number[]) => sum(v) / 2, kwh = (v: number[]) => `${fmt(energy(v), 1)} kWh`, share = (bought: number[]) => `${fmt(100 * (1 - energy(bought) / energy(used)))}%`;

/** What the home drew and the panel made on the sunny day, then what was left for the meter to see, with the dullest day for scale. */
export function SunnyDay() {
  const spare = made.map((m, t) => m - covered[t]);
  return (
    <Box title="Average Home's Electricity Use and Plug-In Solar Output">
      <Quant h={620} x={{ min: -0.5, max: 47.5, step: 6, minor: 3, title: "Start of the half hour, UK time", fmt: clock }} tip={(t) => `${clock(t)} to ${clock(t + 1)}`}
        foot="The home is University College London's average of about 7,080 gas-heated homes on days of 15 to 20 °C in 2023, so it is the same on both dates. The panel is Britain's solar output on each date in 2025, from Sheffield Solar, scaled to 800 watts. Rounding can leave a sum 0.1 kWh out."
        alt={`The average gas-heated home on 8 July. It uses ${kwh(used)}, from about 0.2 kilowatts overnight to ${kw(used[top(used)])} at ${clock(top(used))}. An 800-watt panel makes ${kwh(made)}, reaching ${kw(made[top(made)])} at ${clock(top(made))}, and covers ${kwh(covered)} of the home's use. The other ${kwh(meter)} comes through the meter, with nothing at all between ${clock(meter.indexOf(0))} and ${clock(meter.lastIndexOf(0) + 1)}. On 18 August, the dullest day of that summer, the panel makes ${kwh(dull)} and ${kwh(dullMeter)} comes through the meter.`}
        panels={[
          { y: { min: 0, max: 0.7, step: 0.1, minor: 2, title: "Power, kW", unit: "kW", digits: 2 },
            bands: [{ pts: covered.map((v, t): [number, number, number] => [t, 0, v]), fade: 0.24 }, { pts: made.map((v, t): [number, number, number] => [t, covered[t], v]), tone: "mid", fade: 0.2 }],
            series: [{ name: "Used by the home", tone: "ink", mark: "dot", pts: pts(used) }, { name: "Made by the panel, 8 July", tone: "mark", mark: "diamond", pts: pts(made) }],
            notes: [{ x: top(made), y: made[top(made)], text: peak(made), dx: 0, dy: -32 }, { x: top(used), y: used[top(used)], text: peak(used), dx: 0, dy: -56 }],
            draw: (X, Y) => [[0.385, kwh(spare), "left over"], [0.13, kwh(covered), "solar used"]].map(([y, energy, what]) => <text key={what} className="qt-lab" y={Y(+y)} textAnchor="middle"><tspan x={X(25.5)}>{energy}</tspan><tspan x={X(25.5)} dy={15}>{what}</tspan></text>),
            table: { at: "tl", head: ["", "8 July", "18 August"], rows: [
              ["Used by the home", kwh(used), kwh(used)], ["Made by the panel", kwh(made), kwh(dull)], ["Solar used at home", kwh(covered), kwh(dull)], ["Through the meter", kwh(meter), kwh(dullMeter)],
              ["Share of use met by solar", share(meter), share(dullMeter)], ["Peak power through the meter", kw(meter[top(meter)]), kw(dullMeter[top(dullMeter)])], ["Time of that peak", clock(top(meter)), clock(top(dullMeter))],
            ] } },
          { share: 0.72, y: { min: 0, max: 0.5, step: 0.1, minor: 2, title: "Power through the meter, kW", unit: "kW", digits: 2 },
            bands: [{ pts: meter.map((v, t): [number, number, number] => [t, 0, v]), tone: "ink", fade: 0.14 }],
            series: [{ name: "Used by the home, no panel", quiet: true, tone: "ink", dash: true, mark: "none", pts: pts(used) }, { name: "Through the meter, 18 August", tone: "mid", mark: "tri", pts: pts(dullMeter) }, { name: "Through the meter, 8 July", tone: "ink", mark: "square", pts: pts(meter) }],
            notes: [{ x: top(meter), y: meter[top(meter)], text: peak(meter), dx: 0, dy: -33 }],
            draw: (X, Y) => <g textAnchor="middle"><text className="qt-lab" x={X(19)} y={Y(0.34)}>No panel: {kwh(used)}</text>
              {X(47) - X(0) > 400 && <><text className="qt-lab" x={X(25.5)} y={Y(0.065)}>18 August: {kwh(dullMeter)}</text><text className="qt-lab" x={X(25.5)} y={Y(0.02)}>8 July: {kwh(meter)}</text></>}</g> },
        ]} />
    </Box>
  );
}
