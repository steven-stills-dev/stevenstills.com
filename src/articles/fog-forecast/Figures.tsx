import Box from "../../components/Box";
import Quant, { type QSeries } from "../../components/charts/Quant";
import { fmt } from "../../lib/format";
import { mae, mean, sum } from "../../lib/stats";
import data from "./data.json";

// every half hour of 7 December in French time, midnight to midnight, in GW
const [demand, demandForecast, solar, solarForecast] = [data.demand, data.demandForecast, data.solar, data.solarForecast].map((v) => v.map((mw) => mw / 1000));
const LAST = demand.length - 1, DAWN = solar.findIndex((v) => v > 0) - 1, DUSK = LAST - [...solar].reverse().findIndex((v) => v > 0) + 1;
const USUAL = 0.9;   // the average demand miss on the other days from 1 November to 19 December
const clock = (i: number) => `${String(i >> 1).padStart(2, "0")}:${i % 2 ? "30" : "00"}`;
const gw = (a: number, b: number) => `${fmt(a - b, 1)} GW`, plus = (v: number, d = 1) => (v > 0 ? "+" : "") + fmt(v, d);
const pts = (v: number[]) => v.map((y, i): [number, number] => [i, y]);
const missD = demand.map((v, i) => v - demandForecast[i]), missS = solar.map((v, i) => v - solarForecast[i]);
const furthest = (v: number[]) => v.reduce((a, m, i) => (Math.abs(m) > Math.abs(v[a]) ? i : a), 0);
const top = demand.indexOf(Math.max(...demand)), low = demand.indexOf(Math.min(...demand)), sun = solarForecast.indexOf(Math.max(...solarForecast)), wd = furthest(missD), ws = furthest(missS);
const lit = solar.map((_, i) => i).filter((i) => i > DAWN && i < DUSK);
const pair = (real: number[], plan: number[]): QSeries[] => [{ name: "Forecast the day before", tone: "mid", dash: true, mark: "ring", pts: pts(plan) }, { name: "Actual", tone: "ink", mark: "dot", pts: pts(real) }];

/** The day's demand and solar, forecast and actual, with the miss each half hour between them. */
export default function FoggyDay() {
  return (
    <Box title="French Electricity Demand and Solar Output, 7 December">
      <Quant h={680} shade={[[0, DAWN], [DUSK, LAST]]} tip={clock} foot="49 half-hourly readings from RTE's éCO2mix, still provisional, in French time. The error is actual minus forecast. MAE is its average size and bias its average with the sign kept, for solar over the lit half hours only. The total adds up every half hour's error, in gigawatt hours (GWh). The grey band is the demand MAE on the other days from 1 November to 19 December. Shaded hours had no solar."
        x={{ min: 0, max: LAST, step: 6, minor: 3, title: "French time, 7 December 2026", fmt: clock }}
        alt={`France on Monday 7 December 2026, in French time. Demand ran above the forecast from 08:00 until midnight. The gap was ${gw(demand[28], demandForecast[28])} at 14:00, ${gw(demand[32], demandForecast[32])} at 16:00 and ${gw(demand[36], demandForecast[36])} at 18:00, when there was no solar at all. Solar ran below its forecast by ${gw(solarForecast[26], solar[26])} at 13:00, and that gap had closed by 17:00.`}
        panels={[
          { y: { min: 55, max: 85, step: 5, minor: 5, title: "Demand, GW", unit: "GW", digits: 1 }, series: pair(demand, demandForecast),
            bands: [{ pts: demand.map((v, i): [number, number, number] => [i, demandForecast[i], Math.max(v, demandForecast[i])]), fade: 0.22 }],
            notes: [{ x: top, y: demand[top], text: `${clock(top)}: ${fmt(demand[top], 1)} GW`, dx: 0, dy: -12 }, { x: low, y: demand[low], text: `${clock(low)}: ${fmt(demand[low], 1)} GW`, dx: 26, dy: 10 }],
            table: { at: "tl", head: ["Forecast error", "Demand", "Solar"], rows: [
              ["Largest", `${plus(missD[wd])} GW`, `${plus(missS[ws])} GW`], ["Time of largest", clock(wd), clock(ws)],
              ["Average size (MAE)", `${fmt(mae(missD), 1)} GW`, `${fmt(mae(lit.map((i) => missS[i])), 1)} GW`], ["Average, sign kept (bias)", `${plus(mean(missD))} GW`, `${plus(mean(lit.map((i) => missS[i])))} GW`],
              ["Total over the day", `${plus(sum(missD.slice(0, LAST)) / 2, 0)} GWh`, `${plus(sum(missS.slice(0, LAST)) / 2, 0)} GWh`],
            ] } },
          { share: 0.5, y: { min: -5, max: 10, step: 5, minor: 5, title: "Actual minus forecast, GW", unit: "GW", digits: 1, fmt: (v) => plus(v, 0) },
            bars: [{ name: "Demand error", pts: pts(missD), w: 0.7, tone: "mark" }], series: [{ name: "Solar error", tone: "ink", mark: "square", r: 2, pts: pts(missS) }],
            bands: [{ pts: [[0, -USUAL, USUAL], [LAST, -USUAL, USUAL]], tone: "mid", fade: 0.22 }], rules: [{ y: 0, solid: true }, { y: USUAL }, { y: -USUAL, text: `Usual demand error, ±${USUAL} GW`, low: true }] },
          { share: 0.5, y: { min: 0, max: 16, step: 4, minor: 4, title: "Solar output, GW", unit: "GW", digits: 1 }, series: pair(solar, solarForecast),
            bands: [{ pts: solar.map((v, i): [number, number, number] => [i, v, Math.max(v, solarForecast[i])]), tone: "mid", fade: 0.25 }],
            notes: [{ x: sun, y: solarForecast[sun], text: `${clock(sun)}: ${fmt(solarForecast[sun], 1)} GW forecast`, dx: 34, dy: -3 }, { x: sun, y: solar[sun], text: `${fmt(solar[sun], 1)} GW`, dx: 0, dy: 30 }] },
        ]} />
    </Box>
  );
}
