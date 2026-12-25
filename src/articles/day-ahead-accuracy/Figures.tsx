import Box from "../../components/Box";
import Quant from "../../components/charts/Quant";
import { fmt } from "../../lib/format";
import data from "./data.json";

// each UK half hour of the day, 1 January to 18 December of both years, in GW: `size` averages the misses, `lean` keeps their sign
const { size, lean, half, luck, year } = data, then = size["2022"], now = size["2026"], y22 = year["2022"], y26 = year["2026"];
const change = now.map((v, i) => v - then[i]), tilt = lean["2026"], chance = change.filter((v, i) => Math.abs(v) < luck[i]).length;
const clock = (i: number) => `${String((i >> 1) % 24).padStart(2, "0")}:${i % 2 ? "30" : "00"}`;
const gw = (v: number) => `${fmt(v, 2)} GW`, signed = (v: number, d = 2) => (+v.toFixed(d) > 0 ? "+" : "") + fmt(+v.toFixed(d) || 0, d);
const pts = (v: number[]) => v.map((y, i): [number, number] => [i, y]);
const top = (v: number[]) => v.indexOf(Math.max(...v)), low = (v: number[]) => v.indexOf(Math.min(...v));
const from13 = (v: number[]) => (v[26] + v[27]) / 2;   // the hour the text quotes
const note = (v: number[], i: number, dy: number, text = `${clock(i)}: ${signed(v[i])} GW`) => ({ x: i, y: v[i], text, dx: 0, dy });
const SIGNED = { min: -0.4, max: 0.4, step: 0.2, minor: 2, unit: "GW", digits: 2, fmt: (v: number) => signed(v, 1) };

/** How big the miss is in each half hour, how much of the change since 2022 luck could explain, and which way the miss leans. One scale in all three. */
export default function MissClock() {
  return (
    <Box title="Average Forecast Error by Time of Day">
      <Quant h={620} tip={(i) => `${clock(i)} to ${clock(i + 1)}`} x={{ min: -0.5, max: 47.5, step: 6, minor: 3, title: "Start of the half hour, UK time", fmt: clock }}
        foot={`Forecasts as they stood at 12:00 GMT the day before, against Elexon's first count of demand, on ${y22.days} days of 2022 and ${y26.days} of 2026, 1 January to 18 December with every month covered. An error is demand minus forecast: the top panel averages its size and the bottom panel keeps its sign. Nine errors in ten were smaller than the 90th percentile. Chance alone would keep 19 in 20 changes inside the grey band, allowing for errors that run on from day to day.`}
        alt={`Three panels by half hour of the day. The average error in 2026 is smallest at ${clock(low(now))}, ${gw(now[low(now)])}, and largest at ${clock(top(now))}, ${gw(now[top(now)])}. In 2022 it ran from ${gw(then[low(then)])} at ${clock(low(then))} to ${gw(then[top(then)])} at ${clock(top(then))}. The change is largest at ${clock(top(change))}, ${signed(change[top(change)])} GW, and lowest at ${clock(low(change))}, ${signed(change[low(change)])} GW, and in ${chance} of the 48 half hours it is no more than chance could explain. Demand in 2026 came in above the forecast by ${gw(tilt[top(tilt)])} on average at ${clock(top(tilt))} and below it by ${gw(-tilt[low(tilt)])} at ${clock(low(tilt))}.`}
        panels={[
          { y: { min: 0, max: 1.6, step: 0.4, minor: 4, title: "Average error, GW", unit: "GW", digits: 2 },
            bands: [{ name: "Middle half of 2026's errors", pts: now.map((_, i): [number, number, number] => [i, half[0][i], half[1][i]]), fade: 0.16 }],
            series: [{ name: "2022", tone: "ink", mark: "ring", pts: pts(then) }, { name: "2026", tone: "mark", mark: "dot", pts: pts(now) }],
            notes: [note(now, top(now), -24, `${clock(top(now))}: ${gw(now[top(now)])}`), note(then, top(then), 46, `${clock(top(then))}: ${gw(then[top(then)])}`),
              note(now, low(now), 0, ""), note(then, low(then), 26, `${clock(low(then))}: ${fmt(now[low(then)], 2)} and ${gw(then[low(then)])}`)],
            table: { at: "br", head: ["", "2022", "2026"], rows: [
              ["Average error", gw(y22.size), gw(y26.size)], ["Average error, % of demand", `${fmt(y22.share, 2)}%`, `${fmt(y26.share, 2)}%`], ["90th percentile error", gw(y22.p90), gw(y26.p90)],
              ["Largest half-hour average", gw(then[top(then)]), gw(now[top(now)])], ["Smallest half-hour average", gw(then[low(then)]), gw(now[low(now)])], ["Average, 13:00 to 14:00", gw(from13(then)), gw(from13(now))],
              ["Demand minus forecast", `${signed(y22.lean)} GW`, `${signed(y26.lean)} GW`],
            ] } },
          { share: 0.5, y: { ...SIGNED, title: "Change since 2022, GW" }, rules: [{ y: 0, solid: true }], bands: [{ name: "Range expected by chance", pts: luck.map((v, i): [number, number, number] => [i, -v, v]), tone: "mid", fade: 0.25 }],
            bars: [{ name: "Change since 2022", pts: pts(change), w: 0.7, tone: "mark" }], notes: [{ ...note(change, top(change), -9), dx: 22 }, note(change, low(change), 8)] },
          { share: 0.5, y: { ...SIGNED, title: "Demand − forecast, GW" }, rules: [{ y: 0, solid: true }], notes: [{ ...note(tilt, top(tilt), -3), dx: -22 }, note(tilt, low(tilt), 8)],
            series: [{ name: "2022, demand minus forecast", tone: "ink", mark: "box", r: 2, pts: pts(lean["2022"]) }, { name: "2026, demand minus forecast", tone: "mark", mark: "square", r: 2, pts: pts(tilt) }] },
        ]} />
    </Box>
  );
}
