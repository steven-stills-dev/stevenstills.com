import Box from "../../components/Box";
import Quant, { TONE, type QBand, type QBars, type QRule } from "../../components/charts/Quant";
import { fmt } from "../../lib/format";
import { mean, sum } from "../../lib/stats";
import data from "./data.json";

/* One auction price an hour from 18:00 on Friday 3 October 2025. £/MWh over 10 is p/kWh. */
const PRICE = data.price.map((v) => v / 10), N = PRICE.length, SEPT = data.september / 10;
const RATE = data.rate as [string, number][], CAP = sum(RATE.map(([, v]) => v));   // the capped unit rate from the bottom up, p/kWh with VAT
const LAYERS = RATE.map(([name, v], i) => { const lo = sum(RATE.slice(0, i).map((r) => r[1])); return { name, v, lo, hi: lo + v }; });
const HOME = 2700 / 8760;   // kWh a typical home uses in an hour, spread evenly over the year
const BELOW = PRICE.filter((v) => v < 0), LOW = PRICE.indexOf(Math.min(...PRICE)), HIGH = PRICE.indexOf(Math.max(...PRICE));
/** Each run of hours below zero: the first hour, and the hour it ends. */
const RUNS = PRICE.reduce<[number, number][]>((a, v, k) => { const last = a[a.length - 1]; if (v < 0) last?.[1] === k ? (last[1] = k + 1) : a.push([k, k + 1]); return a; }, []);
let total = 0;
const PAID = PRICE.map((v, k): [number, number] => [k + 0.5, (total -= Math.min(v, 0) * HOME)]);

const hour = (k: number) => `${["Fri", "Sat", "Sun", "Mon"][Math.floor((k + 18) / 24)]} ${String((k + 18) % 24).padStart(2, "0")}:00`;
const pts = (keep: (v: number) => boolean) => PRICE.flatMap((v, k): [number, number][] => (keep(v) ? [[k + 0.5, v]] : []));
const BARS: QBars[] = [{ name: "Auction price", tone: "ink", w: 0.8, pts: pts((v) => v >= 0) }, { name: "Auction price below zero", tone: "mark", w: 0.8, pts: pts((v) => v < 0) }];
const GREY = [0, 0.16, 0.3, 0.44];   // how dark each layer is
const MIDNIGHT: QRule[] = [{ x: 6 }, { x: 30 }];
/** The hours below zero, shaded from the bottom of a panel to the top. */
const shaded = (lo: number, hi: number) => RUNS.map(([a, b]): QBand => ({ pts: [[a, lo, hi], [b, lo, hi]], tone: "mid", fade: 0.14 }));
const both = (name: string, v: number) => [name, fmt(v, 2), fmt(v * 10, 2)];

/** The capped rate in layers with the auction price at its foot on one scale, the price again close to zero, and what the hours below zero add up to for a home. */
export function RateAndPrice() {
  return (
    <Box title="Electricity Price Cap and Hourly Auction Price">
      <Quant h={700} tip={(x) => `${hour(x - 0.5)} to ${hour(x + 0.5).slice(4)}`}
        x={{ min: 0, max: N, step: 6, minor: 2, ticks: Array.from({ length: 8 }, (_, i): [number, string] => [6 + 6 * i, i % 4 ? hour(6 + 6 * i).slice(4) : hour(6 + 6 * i).slice(0, 3)]).concat([[N, "24:00"]]), title: "UK time from 18:00 on Fri 3 Oct 2025" }}
        alt={`Every hour from 18:00 on Friday 3 October to midnight on Sunday 5 October 2025. The price cap stays at ${fmt(CAP, 2)}p a kilowatt hour: ${LAYERS.map((l) => `${fmt(l.v, 1)}p for ${l.name.startsWith("Supplier") ? "the " : ""}${l.name.toLowerCase()}`).join(", ")}. The auction price at its foot runs from ${fmt(PRICE[HIGH], 1)}p at its highest to ${fmt(-PRICE[LOW], 1)}p below zero at midday on the Saturday, and is below zero for ${BELOW.length} of the ${N} hours. Paid for those hours, a typical home would have made ${fmt(total, 1)}p.`}
        foot={`Hourly day-ahead prices from Nord Pool, without VAT, which the price cap includes. Shaded hours are below zero, and the lowest panel adds up what a home using 2,700 kWh a year, ${fmt(HOME, 2)} kWh an hour, would have been paid for them. The ${fmt(N * HOME, 1)} kWh it used over all ${N} hours cost £${fmt((N * HOME * CAP) / 100, 2)} at the price cap.`}
        panels={[
          { y: { min: -2, max: 30, step: 5, minor: 5, title: "Price, p/kWh", unit: "p/kWh", digits: 2 }, bars: BARS,
            bands: LAYERS.map(({ lo, hi }, i) => ({ pts: [[0, lo, hi], [N, lo, hi]], tone: "mid", fade: GREY[i] })),
            rules: [...MIDNIGHT, { y: 0, solid: true }, { y: CAP, solid: true }, { y: SEPT }],
            notes: [{ x: HIGH + 0.5, y: PRICE[HIGH], text: `${hour(HIGH)}: ${fmt(PRICE[HIGH], 1)}p`, dx: 0, dy: -12 }],
            draw: (X, Y) => { const x = X(X(6) - X(0) > 40 ? 6 : 0) + 8; return <>
              <text className="qt-lab" x={x} y={Y(CAP) - 7}>{`Price cap, ${fmt(CAP, 2)}p`}</text>
              {LAYERS.map((l, i) => <text key={l.name} className="qt-lab" style={{ stroke: `color-mix(in srgb, ${TONE.mid} ${GREY[i] * 100}%, var(--qt-bg))` }} x={x} y={(i ? Y((l.lo + l.hi) / 2) : Y(l.hi) + 18) + 4}>{`${l.name}${!i && X(6) - X(0) > 20 ? ", bought ahead" : ""}, ${fmt(l.v, 1)}p`}</text>)}
              <text className="qt-lab" x={X(N / 2)} y={Y(SEPT) - 6} textAnchor="middle">{`${X(6) - X(0) > 20 ? "September average" : "September"}, ${fmt(SEPT, 1)}p`}</text>
            </>; } },
          { share: 0.5, y: { min: -0.5, max: 0.3, step: 0.2, minor: 4, title: "Auction price, p/kWh", unit: "p/kWh", digits: 2 }, bands: shaded(-0.5, 0.3), bars: BARS.map((b) => ({ ...b, quiet: true })), rules: [...MIDNIGHT, { y: 0, solid: true }],
            notes: [{ x: LOW + 0.5, y: PRICE[LOW], text: `${hour(LOW)}: ${fmt(PRICE[LOW], 2)}p`, dx: 0, dy: 2 }],
            draw: (X, Y) => RUNS.map(([a, b]) => <text key={a} className="qt-lab" x={X((a + b) / 2)} y={Y(0.2) + 4} textAnchor="middle">{b - a} hours</text>) },
          { share: 0.42, y: { min: 0, max: 2, step: 1, minor: 4, title: "Payment so far, p", unit: "p", digits: 2 }, bands: shaded(0, 2), rules: MIDNIGHT, series: [{ name: "What a typical home would have been paid", tone: "mark", r: 2, pts: PAID, tag: true }],
            table: { head: ["Auction price", "p/kWh", "£/MWh"], rows: [
              both(`Highest, ${hour(HIGH)}`, PRICE[HIGH]), both("Average in September", SEPT), both(`Average over all ${N} hours`, mean(PRICE)), both("Average when below zero", mean(BELOW)), both(`Lowest, ${hour(LOW)}`, PRICE[LOW]), both("Price cap, to compare", CAP),
            ] } },
        ]} />
    </Box>
  );
}
