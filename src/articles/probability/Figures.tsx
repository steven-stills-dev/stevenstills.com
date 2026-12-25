import { useState } from "react";
import Box from "../../components/Box";
import Quant, { TONE, type QBand, type QSeries } from "../../components/charts/Quant";
import Slider from "../../components/charts/Slider";
import { MON, fmt, signed } from "../../lib/format";
import { mean } from "../../lib/stats";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./probability.css";

const days = (n: number) => `${fmt(n)} day${n === 1 ? "" : "s"}`;
/** One bar a day from the bottom of its range to the top, with a grey tick at both ends and a black one at the best guess. */
const ranges = (name: string, of: [x: number, lo: number, mid: number, hi: number][]) => ({
  boxes: of.map(([x, lo, , hi], i): QBand => ({ name: i ? undefined : name, tone: "mid", fade: 0.3, pts: [[x - 0.3, lo, hi], [x + 0.3, lo, hi]] })),
  ticks: (["Ends", "Middles"] as const).map((part): QSeries => ({ name: part, quiet: true, mark: "none", tone: part === "Ends" ? "mid" : "ink", pts: of.flatMap(([x, lo, mid, hi]) => (part === "Ends" ? [lo, hi] : [mid]).flatMap((y): [number, number | null][] => [[x - 0.3, y], [x + 0.3, y], [x, null]])) })),
});

const SEED = 4948;   // chosen so that the first hundred has exactly 20 outside
/** Where each of a hundred days lands in its own forecast, 0 to 1. A deal number always gives the same hundred. */
const deal = (n: number) => { let s = (n + 1) * SEED; return Array.from({ length: 100 }, () => (s = (s * 16807) % 2147483647) / 2147483647); };
const outside = (u: number) => u < 0.1 || u > 0.9;
/** Days outside so far, after each day of a deal. */
const tally = (of: number[]) => { let k = 0; return of.map((u, i): [number, number] => [i + 1, (k += +outside(u))]); };
/** The fewest and the most days outside that luck gives 19 times in 20 after n days, when one day in five should miss. */
const luck = (n: number): [n: number, fewest: number, most: number] => {
  let one = 0.8 ** n, all = one, k = 0, few = all > 0.025 ? 0 : -1;
  while (all < 0.975) { one *= ((n - k) / (k + 1)) * 0.25; all += one; k++; if (few < 0 && all > 0.025) few = k; }
  return [n, few, k];
};
const LUCK = Array.from({ length: 101 }, (_, n) => luck(n)), HUNDRED = ranges("80% range", Array.from({ length: 100 }, (_, i) => [i + 1, 10, 50, 90]));

/** A hundred days with an 80% range each and how each turned out, and the misses adding up. */
export function HundredDays() {
  const [n, setN] = useState(0);
  const of = deal(n), out = of.filter(outside).length, high = of.filter((u) => u > 0.9).length;
  // shortcut: keeps the latest 30 deals on the chart and in the average, raise it if anyone deals more
  const before = Array.from({ length: Math.min(n, 30) }, (_, k) => deal(n - 1 - k));
  const row = (name: string, got: number, due: number, d = 0) => [name, `${fmt(got, d)} days`, `${due} days`];
  return (
    <Box title="100 Simulated Days and Their 80% Ranges">
      <div className="pb-row">
        <button type="button" className="chip on" onClick={() => setN(n + 1)}>Simulate another 100 days</button>
        <p aria-live="polite">Days outside the range <b>{out} of 100</b></p>
      </div>
      <Quant key={n} h={560} x={{ min: 0, max: 101, step: 20, minor: 4, title: "Day" }} tip={(x) => (x ? `Day ${x}, ${outside(of[x - 1]) ? "outside" : "inside"} its range at ${fmt(100 * of[x - 1])}%` : "Day 0")}
        foot={`The days are simulated and aren't real ones. A marker's height is the chance the forecast gave of a lower outcome than that day's, so every 80% range runs from 10% to 90%. Chance keeps the count inside the lower grey band 19 times in 20, which is ${LUCK[100][1]} to ${LUCK[100][2]} days after a hundred. Earlier runs stay as pale lines.`}
        alt={`A hundred bars, each the 80% range for one day, with a marker for how the day turned out. In this hundred ${100 - out} markers land inside their bar and ${out} outside, ${high} above and ${out - high} below. A lower panel adds up the days outside, against a dashed line for the expected one in five and a band for what chance alone would give, which ends at ${LUCK[100][1]} to ${LUCK[100][2]}. Simulating another hundred changes which days fall outside and how many.`}
        panels={[
          { y: { min: -4, max: 104, step: 50, minor: 5, ticks: [[0, "0"], [10, "10"], [50, "50"], [90, "90"], [100, "100"]], title: "Forecast chance of a lower outcome, %", unit: "%", digits: 0 },
            bands: HUNDRED.boxes, series: [...HUNDRED.ticks,
              { name: "Inside the range", line: false, pts: [] }, { name: "Outside the range", line: false, tone: "mark", mark: "diamond", pts: [] },   // for the key: the read-out's title says where the day landed
              { name: "In", quiet: true, line: false, pts: of.map((u, i) => [i + 1, outside(u) ? null : 100 * u]) },
              { name: "Out", quiet: true, line: false, tone: "mark", mark: "diamond", r: 3.4, pts: of.map((u, i) => [i + 1, outside(u) ? 100 * u : null]) },
            ] },
          { y: { min: 0, max: 32, step: 10, minor: 5, title: "Days outside the range so far", unit: "days", digits: 0 },
            bands: [{ name: "Expected by chance, 19 times in 20", tone: "mid", fade: 0.2, pts: LUCK }],
            series: [
              { name: "Most", quiet: true, mark: "none", fade: 0, pts: LUCK.map(([d, , most]) => [d, most]) },   // unseen: it keeps the table off the band
              ...before.map((d, k): QSeries => ({ name: `Run ${k}`, quiet: true, tone: "pale", mark: "none", pts: tally(d) })),
              { name: "Expected count, one day in five", dash: true, mark: "none", pts: LUCK.map(([d]) => [d, d / 5]) },
              { name: "Days outside the range so far", every: 1, r: 1.7, pts: tally(of) },
            ],
            notes: [{ x: 100, y: out, text: `${out} after 100 days`, dx: -22, dy: (out - 30.4) * 7.7 }],   // up in the clear above the band
            table: { at: "tl", head: ["", "Simulated", "Expected"], rows: [
              row("Outside the range", out, 20), row("Above the range", high, 10), row("Below the range", out - high, 10),
              row(`Outside, average of ${before.length + 1} run${before.length ? "s" : ""}`, mean([of, ...before].map((d) => d.filter(outside).length)), 20, 1),
            ] } },
        ]} />
    </Box>
  );
}

const date = (i: number, more: Intl.DateTimeFormatOptions = {}) => new Date(Date.UTC(2024, 9, 28) + i * 864e5).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC", ...more });
const USED = data.used, MIDDLE = data.mid;

/** Four weeks of ranges against what the country used; a bigger promise needs a wider range. */
export function FourWeeks() {
  const [p, setP] = useState(80);
  const at = (q: number) => {
    const w = data.weeks.find((x) => x.p === q)!, over = USED.map((g, i) => Math.max(g - w.hi[i], 0) - Math.max(w.lo[i] - g, 0));   // GW outside the range, minus for below
    const above = over.filter((v) => v > 0).length, below = over.filter((v) => v < 0).length;
    return { ...w, over, above, below, wide: mean(w.hi.map((h, i) => h - w.lo[i])) };
  };
  const w = at(p), year = data.kept.careful.find((x) => x.p === p)!, out = w.above + w.below, worst = w.over.reduce((a, v, i) => (Math.abs(v) > Math.abs(w.over[a]) ? i : a), 0);
  const drawn = ranges(`${p}% range`, USED.map((_, i) => [i, w.lo[i], MIDDLE[i], w.hi[i]])), level = ranges(`${p}% range`, USED.map((_, i) => [i, w.lo[i] - MIDDLE[i], 0, w.hi[i] - MIDDLE[i]]));
  return (
    <Box title="Daily Demand and Its Forecast Range" className="pb-weeks">
      <Slider label="Days the range should hold" min={50} max={95} step={5} value={p} onChange={setP} unit="%" />
      <Quant h={620} shade={[5, 12, 19, 26].map((i) => [i - 0.5, i + 1.5])} tip={(i) => `${date(i, { weekday: "short" })}, range ${fmt(w.lo[i], 1)} to ${fmt(w.hi[i], 1)} GW`}
        x={{ min: -0.7, max: 27.7, step: 1, minor: 1, ticks: [0, 3, 7, 10, 14, 17, 21, 24].map((i) => [i, date(i)]), title: "Day, 28 Oct to 24 Nov 2024" }}
        foot="Four whole weeks out of the 365 days the model was marked on, with weekends shaded. Demand is each day's average, from NESO, and the best guess is the middle of the forecast. The lower panel takes that guess away from the demand and its range, so a bar that ends outside its box is a day outside the range."
        alt={`Forecast ranges for each day from 28 October to 24 November 2024, with a marker for the actual demand. ${[50, 80, 95].map((q) => { const k = at(q), y = data.kept.careful.find((x) => x.p === q)!; return `At ${q}% the ranges average ${fmt(k.wide, 1)} GW wide and ${k.above + k.below} of the 28 days fell outside, against ${y.above + y.below} of the whole 365.`; }).join(" ")} A lower panel shows each day's demand minus the best guess: the last five days all came in higher, ${date(24)} by ${fmt(USED[24] - MIDDLE[24], 1)} GW.`}
        panels={[
          { y: { min: 25, max: 42, step: 5, minor: 5, title: "Average demand, GW", unit: "GW", digits: 1 }, bands: drawn.boxes,
            series: [...drawn.ticks, { name: "Label", quiet: true, line: false, mark: "none", pts: [[14.8, 39.3]] },   // unseen: it holds the table's place as the slider moves
              { name: "Best guess", mark: "none", pts: MIDDLE.flatMap((g, i): [number, number | null][] => [[i, g], [i + 0.5, null]]) },
              { name: "Demand inside the range", line: false, r: 3.2, pts: USED.map((g, i) => [i, w.over[i] ? null : g]) },
              { name: "Demand outside the range", line: false, tone: "mark", mark: "diamond", r: 4.2, pts: USED.map((g, i) => [i, w.over[i] ? g : null]) },
            ],
            notes: [{ x: worst, y: USED[worst], text: `${date(worst)}: ${fmt(Math.abs(w.over[worst]), 1)} GW ${w.over[worst] > 0 ? "above" : "below"} range`, dx: worst > 24 ? 0 : -28, dy: worst > 24 ? 22.2 * (USED[worst] - 40.7) : -10 }],
            table: { at: "tl", head: [`${p}% range`, "28 days", "365 days"], rows: [
              ["Days inside the range", `${fmt((100 * (28 - out)) / 28)}%`, `${fmt(100 - (year.above + year.below) / 3.65)}%`], ["Above the range", days(w.above), days(year.above)], ["Below the range", days(w.below), days(year.below)],
              ["Average range width", `${fmt(w.wide, 1)} GW`, `${fmt(year.wide, 1)} GW`],
            ] } },
          { share: 0.46, y: { min: -3, max: 3, step: 1, minor: 2, title: "Demand minus best guess, GW", unit: "GW", digits: 1, fmt: (v) => signed(v, 0) }, bands: level.boxes, series: level.ticks, rules: [{ y: 0, solid: true }],
            bars: [{ name: "Demand minus best guess", tone: "ink", w: 0.24, pts: USED.map((g, i) => [i, g - MIDDLE[i]]), hot: (i) => w.over[i] !== 0 }] },
        ]} />
      <p className="sr-only" aria-live="polite">Days outside {out} of 28, average width {fmt(w.wide, 1)} GW</p>
    </Box>
  );
}

const YEAR = Array.from({ length: 365 }, (_, i) => { const at = new Date(Date.UTC(2024, 9, 1 + i)); return { m: (at.getUTCMonth() + 3) % 12, d: at.getUTCDate() }; });
// in data.json a 2 is a day above the range, a 1 a day inside it and a 0 a day below
const count = (sides: string, side: string) => sides.split(side).length - 1;
const run = (sides: string) => Math.max(...sides.split("1").map((s) => s.length));

function YearOfPromises({ name, sides }: { name: string; sides: string }) {
  const [ref, { w }] = useSize<HTMLDivElement>();
  const L = 34, R = 30, IN = 3, wide = w - L - R, col = (wide - 2 * IN) / 31, row = Math.min(21, Math.max(13, col * 1.25)), H = 12 * row, r = Math.min(4, col * 0.36);
  const X = (d: number) => L + IN + (d - 0.5) * col, each = (side: string, shape: (x: number, y: number) => string) => YEAR.map((c, i) => (sides[i] === side ? shape(X(c.d), (c.m + 0.5) * row) : "")).join("");
  const tri = (up: number) => (x: number, y: number) => `M${x.toFixed(1)} ${(y - up * r).toFixed(1)}l${r} ${1.8 * up * r}h${-2 * r}Z`;
  const LABELS = [1, 5, 10, 15, 20, 25, 30];
  return (
    <div className="qt">
      <p className="pb-year">{name}<b>{365 - count(sides, "1")} days</b></p>
      <div ref={ref}>
        {w > 0 && (
          <svg className="pb-cal" width={w} height={H + 38} aria-hidden="true">
            <rect className="qt-bg" x={L} y={0} width={wide} height={H} />
            <path className="qt-grid fine" d={LABELS.map((d) => `M${X(d)} 0V${H}`).join("") + MON.map((_, m) => `M${L} ${m * row}H${w - R}`).join("")} />
            <path className="pb-in" d={each("1", (x, y) => `M${x} ${y}h0`)} strokeWidth={r} />
            <path className="qt-mark" fill={TONE.mark} stroke={TONE.mark} d={each("2", tri(1))} /><path className="qt-mark" fill="var(--qt-bg)" stroke={TONE.mark} d={each("0", tri(-1))} />
            <rect className="qt-frame" x={L} y={0} width={wide} height={H} />
            <path className="qt-tick" d={LABELS.map((d) => `M${X(d)} ${H}v-4M${X(d)} 0v4`).join("")} />
            {MON.map((_, m) => <text key={m} x={L - 8} y={(m + 0.5) * row + 4} textAnchor="end">{MON[(m + 9) % 12]}</text>)}
            {MON.map((_, m) => <text key={m} className="qt-ax" x={w} y={(m + 0.5) * row + 4} textAnchor="end">{YEAR.filter((c, i) => c.m === m && sides[i] !== "1").length}</text>)}
            {LABELS.map((d) => <text key={d} x={X(d)} y={H + 16} textAnchor="middle">{d}</text>)}
            <text className="qt-ax" x={X(16)} y={H + 34} textAnchor="middle">Day of the month</text>
          </svg>
        )}
      </div>
    </div>
  );
}

const KEPT = data.kept, delivered = (k: { above: number; below: number }) => 100 - (k.above + k.below) / 3.65;
const gap = Math.max(...KEPT.careful.map((k) => k.p - delivered(k)));

/** Two models asked for the same 80% range, the days each of them missed, and how every other range went. */
export function TwoModels() {
  const a = KEPT.careful.find((k) => k.p === 80)!, b = KEPT.over.find((k) => k.p === 80)!;
  const pair = (f: (k: typeof a) => number): QSeries[] => [
    { name: "Regression", r: 3, pts: KEPT.careful.map((k) => [k.p, f(k)]) }, { name: "Gradient boosting", tone: "mark", mark: "diamond", r: 3.6, pts: KEPT.over.map((k) => [k.p, f(k)]) },
  ];
  const row = (name: string, f: (k: typeof a) => string) => [name, f(a), f(b)];
  return (
    <Box title="Days Outside the 80% Range">
      <div className="pb-pair">
        <div>
          <ul className="qt-key" aria-hidden="true">
            <li><svg width={10} height={12}><path className="pb-in" d="M5 6h0" strokeWidth={4} /></svg>Inside</li>
            <li><svg width={10} height={12}><path fill={TONE.mark} d="M5 2l4 7.2h-8Z" /></svg>Above the range</li>
            <li><svg width={10} height={12}><path fill="none" stroke={TONE.mark} d="M5 10l4 -7.2h-8Z" /></svg>Below the range</li>
          </ul>
          <YearOfPromises name="Regression" sides={data.careful} /><YearOfPromises name="Gradient boosting" sides={data.over} />
        </div>
        <Quant h={430} x={{ min: 45, max: 100, step: 10, minor: 2, title: "Days the range should hold, %" }} tip={(x) => `${x}% range`}
          foot="Ten ranges, each counted over the same 365 days, 1 October 2024 to 30 September 2025. The figure at the end of each calendar row is that month's days outside the range. The best guess is each model's middle forecast, and its average error is a share of demand."
          alt={`Two calendars from 1 October 2024 to 30 September 2025 with a mark for each day. At 80%, the regression missed ${365 - count(data.careful, "1")} days of 365, ${a.above} above the range and ${a.below} below. Gradient boosting missed ${365 - count(data.over, "1")}, ${b.above} above and ${b.below} below. Beside them, a chart of the share of days inside each range. The regression stays within ${fmt(Math.ceil(gap))} percentage points of the share its range should hold, from 50% to 95%. Gradient boosting's 50% range holds ${fmt(delivered(KEPT.over[0]))}% of days and its 95% range ${fmt(delivered(KEPT.over[9]))}%. Its 80% ranges average ${fmt(b.wide, 1)} GW wide, against ${fmt(a.wide, 1)} GW.`}
          panels={[
            { y: { min: 0, max: 100, step: 20, minor: 2, title: "Days inside the range, %", unit: "%", digits: 0 }, rules: [{ x: 80 }],
              series: [{ name: "Exact match", dash: true, tone: "mid", mark: "none", pts: KEPT.careful.map(({ p }) => [p, p]) }, ...pair(delivered)],
              notes: [{ x: 80, y: delivered(a), text: `${fmt(delivered(a))}%`, dx: 14, dy: 14 }, { x: 80, y: delivered(b), text: `${fmt(delivered(b))}%`, dx: 14, dy: 14 }],
              table: { head: ["80% range", "Regression", "Boosting"], rows: [
                row("Days inside the range", (k) => `${fmt(delivered(k))}%`), row("Above the range", (k) => days(k.above)), row("Below the range", (k) => days(k.below)),
                ["Longest run of days outside", days(run(data.careful)), days(run(data.over))], row("Average range width", (k) => `${fmt(k.wide, 2)} GW`), ["Average error, % of demand", ...data.mape.map((m) => `${fmt(m, 1)}%`)],
              ] } },
            { share: 0.5, y: { min: 0, max: 4, step: 1, minor: 2, title: "Mean range width, GW", unit: "GW", digits: 1 }, rules: [{ x: 80 }], series: pair((k) => k.wide) },
          ]} />
      </div>
    </Box>
  );
}

const T = data.twenty, LOW = 29.5, HIGH = 33.5, TURNED_UP = USED[7];
/** The demand with a share q of the chances below it, read between the twenty. */
const at = (q: number) => { const i = q * 20 - 0.5, a = Math.floor(i); return T[a] + (i - a) * (T[Math.min(19, a + 1)] - T[a]); };
const BEST = at(0.5), short = (b: number) => mean(T.map((g) => Math.max(0, g - b))), spare = (b: number) => mean(T.map((g) => Math.max(0, b - g)));
/** What buying the best guess costs on average, in % over buying the right amount, when running short costs n times as much. */
const extra = (b: number, n: number) => { const cost = (v: number) => n * short(v) + spare(v); return 100 * (cost(b) / cost(at(n / (n + 1))) - 1); };

/** Twenty equally likely demands for one day, and how far along them to buy when running short costs more than having some left over. */
export function HowMuch() {
  const [n, setN] = useState(4);
  const share = (100 * n) / (n + 1), buy = at(n / (n + 1)), over = T.filter((g) => g > buy).length;
  return (
    <Box title="Electricity to Buy for 4 November 2024" className="pb-buy">
      <Slider label="Cost of shortfall to surplus" min={1} max={9} value={n} onChange={setN} unit="to 1" />
      <Quant h={560} x={{ min: LOW, max: HIGH, step: 0.5, minor: 5, title: "Demand or amount bought, GW" }} tip={(x) => { const i = T.indexOf(x); return `${fmt(x, 1)} GW${i < 0 ? "" : `, ${fmt(5 * i + 2.5, 1)}% chance of this or less`}`; }}
        foot="The slider sets how many times more running short costs than having the same amount left over. Each ball is one of twenty equally likely amounts, 5% of the chances apiece, from the regression's ranges for that day, and the line reads between them. Extra cost is the average over all twenty, against buying the amount marked in orange. The dashed line is the actual demand."
        alt={`Twenty balls, each a one in twenty chance, climbing from ${fmt(T[0], 1)} to ${fmt(T[19], 1)} GW, the demand expected on 4 November 2024. When running short costs the same as having some left over, the best amount to buy is ${fmt(at(0.5), 1)} GW, with ten balls beyond it. At four times the cost it is ${fmt(at(0.8), 1)} GW, with four beyond it, and at nine times ${fmt(at(0.9), 1)} GW, with two. A lower panel shows what buying a different amount would cost. Buying the best guess of ${fmt(BEST, 1)} GW costs ${fmt(extra(BEST, 4))}% more on average at four times the cost, and ${fmt(extra(BEST, 9))}% more at nine.`}
        panels={[
          { y: { min: 0, max: 100, step: 20, minor: 4, title: "Chance of this demand or less, %", unit: "%", digits: 1 }, rules: [{ x: TURNED_UP, text: `Actual demand, ${fmt(TURNED_UP, 1)} GW`, end: true, low: true }],
            series: [
              { name: "Read between", quiet: true, mark: "none", tone: "mid", pts: T.map((g, i) => [g, 5 * i + 2.5]) },
              { name: "Buy", quiet: true, mark: "none", tone: "mark", pts: [[LOW, share], [buy, share], [buy, 0]] },
              { name: "Furthest", quiet: true, mark: "none", fade: 0, pts: [[at(0.9), 90], [at(0.9), 0]] },   // unseen: it holds the table's place as the slider moves
              { name: "Covered by the amount bought", line: false, mark: "ring", pts: [] }, { name: "More than the amount bought", line: false, tone: "mark", pts: [] },   // for the key: the read-out's title gives a ball's chance
              { name: "Balls bought", quiet: true, line: false, mark: "ring", r: 5, pts: T.map((g, i) => [g, g > buy ? null : 5 * i + 2.5]) },
              { name: "Balls short", quiet: true, line: false, tone: "mark", r: 5, pts: T.map((g, i) => [g, g > buy ? 5 * i + 2.5 : null]) },
            ],
            table: { at: "br", rows: [
              ["Chance of buying enough", `${fmt(share)}%`], ["Amount to buy", `${fmt(buy, 1)} GW`], ["Above the best guess", `${fmt(buy - BEST, 1)} GW`], ["Chance of shortfall", `${over} in 20`],
              ["Average shortfall", `${fmt(short(buy), 2)} GW`], ["Average surplus", `${fmt(spare(buy), 2)} GW`], ["Extra cost of buying the best guess", `+${fmt(extra(BEST, n))}%`], ["Actual demand", `${fmt(TURNED_UP, 1)} GW`],
            ] },
            draw: (X, Y) => X(buy) - X(LOW) > 90 && <text className="qt-lab" x={X(LOW) + 7} y={Y(share) - 7}>{`Buy ${fmt(buy, 1)} GW`}</text> },
          { share: 0.45, y: { min: -10, max: 165, step: 50, minor: 5, title: "Extra average cost, %", unit: "%", digits: 0 }, rules: [{ y: 0, solid: true }],
            series: [{ name: "Extra cost against the orange amount", mark: "none", pts: [LOW, ...T, HIGH].map((b) => [b, extra(b, n)]) }, { name: "Amount to buy", quiet: true, line: false, tone: "mark", r: 4, pts: [[buy, 0]] }],
            notes: n > 1 ? [{ x: BEST, y: extra(BEST, n), text: "Best guess", dx: 22, dy: n < 5 ? -30 : -12 }] : [] },
        ]} />
      <p className="sr-only" aria-live="polite">Buy {fmt(buy, 1)} GW, chance of running short {over} in 20</p>
    </Box>
  );
}
