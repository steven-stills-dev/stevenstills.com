import { useState, type ReactNode } from "react";
import Box from "../../components/Box";
import { DAYS } from "../../components/DayCloud";
import Quant, { TONE } from "../../components/charts/Quant";
import { MON, fmt, signed } from "../../lib/format";
import { mae, mean, sd } from "../../lib/stats";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./statistical-models.css";

const NAMES = ["How warm it is", "Working day or not", "Hours of daylight"], UNITS = ["GW per °C", "GW on a day off", "GW per hour of daylight"], SHORT = ["GW per °C", "GW", "GW per\nhour", "GW"];   // what the number on each arrow is measured in, and the same on a phone
const PICS: ReactNode[] = [
  <><path className="sm-soft" d="M12.5 13h3v6.5a4 4 0 1 1-3 0Z" /><path d="M10.5 6a3.5 3.5 0 0 1 7 0v11.6a6 6 0 1 1-7 0Z" /></>,
  <>{Array.from({ length: 7 }, (_, i) => <rect key={i} className={i < 5 ? "sm-solid" : undefined} x={2 + (i % 4) * 6.4} y={i < 4 ? 7.5 : 14.5} width="4.4" height="4.4" rx="1" />)}</>,
  <><path className="sm-solid" d="M14 5a9 9 0 0 0 0 18Z" /><circle cx="14" cy="14" r="9" /></>,
  <>{[[6, 9, 2.4], [14, 6, 1.6], [22, 10, 3], [10, 17, 3.2], [18, 18, 1.8], [23, 21, 2.2], [5, 23, 1.6], [14, 24, 2.2]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</>,
];
const ROW = 62, GAP = 14, TALL = 4 * ROW + 3 * GAP;

/** The model as a drawing: three named boxes, one for everything else, and an arrow from each into the day's demand. */
export function BoxesAndArrows() {
  const [ref, { w }] = useSize<HTMLDivElement>();
  return (
    <Box title="The Model in Boxes and Arrows">
      <div className="sm-flow" aria-hidden="true">
        <div className="sm-in">
          {[...NAMES, "Everything else"].map((n, i) => (
            <div key={n} className={i === 3 ? "sm-box else" : "sm-box"}><svg viewBox="0 0 28 28" width="28" height="28">{PICS[i]}</svg><span>{n}</span></div>
          ))}
        </div>
        <div ref={ref}>
          {w > 0 && (
            <svg width={w} height={TALL}>
              {[0, 1, 2, 3].map((i) => {
                const y = ROW / 2 + i * (ROW + GAP), to = TALL / 2 + (i - 1.5) * 24, tip = w - 5;
                return <g key={i} className="sm-arrow"><path d={`M4 ${y}C${w * 0.55} ${y} ${w * 0.4} ${to} ${tip} ${to}`} /><path d={`M${tip - 6} ${to - 5}L${tip} ${to}L${tip - 6} ${to + 5}`} />{w > 72 && ((w > 260 && UNITS[i]) || SHORT[i]).split("\n").map((t, k) => <text key={k} x={w > 260 ? 14 : 6} y={y + (i < 2 ? -8 : 17) + k * 14}>{t}</text>)}</g>;
              })}
            </svg>
          )}
        </div>
        <div className="sm-out"><span>Electricity used that day</span></div>
      </div>
      <p className="sr-only">A diagram with four boxes on the left: how warm it is, working day or not, hours of daylight, and everything else. An arrow runs from each of them into one box on the right, the electricity used that day. Each arrow is marked with the unit its number is measured in: {UNITS.join(", ")} and GW.</p>
    </Box>
  );
}

const XMAS = 85;   // 25 December 2023 in DAYS; the box covers five days
const inXmas = (i: number) => i >= XMAS && i < XMAS + 5;
type Fit = { k: number[]; r2: number; same: number };
const fits = data.fits as Record<string, Fit>;
/** What each day used beyond what the model says, in GW. */
const leftover = ({ k }: Fit) => DAYS.map((d, i) => d.gw - (k[0] + k[1] * d.temp + (d.off ? k[2] : 0) + k[3] * data.light[i] + (inXmas(i) ? k[4] : 0)));
const BOXES = [{ name: NAMES[0], unit: UNITS[0] }, { name: NAMES[1], unit: UNITS[1] }, { name: NAMES[2], unit: "GW per hour" }, { name: "25 to 29 December", unit: "GW on each day" }];
const AS_IT_CAME = leftover(fits["0000"]), AVERAGE = fits["0000"].k[0], PEAK = AS_IT_CAME.indexOf(Math.max(...AS_IT_CAME));
const day = (i: number) => DAYS[i].date.replace(/ \d{4}$/, "");
/** The seven days round one, as "25 to 31 Dec". */
const seven = (i: number) => { const [a, m] = day(i - 3).split(" "), b = day(i + 3); return `${a}${b.endsWith(m) ? "" : ` ${m}`} to ${b}`; };

// the year runs in days from Monday 2 October 2023, so a grid every seven falls on Mondays
const at = (i: number) => i - 1, FIRST = at(0) - 3, LAST = at(365) + 3;
const MONTHS = Array.from({ length: 12 }, (_, m): [number, string] => [(Date.UTC(2023, 9 + m, 1) - Date.UTC(2023, 9, 2)) / 864e5, MON[(m + 9) % 12]]);
/** Average of the seven days round each day. The first and last three days have no full week round them. */
const week = (v: number[]) => v.map((_, i) => (i < 3 || i > v.length - 4 ? null : mean(v.slice(i - 3, i + 4))));

/** Switch the boxes on and off and see how much of the year is left unexplained. */
export function LeftOver() {
  const [on, setOn] = useState([true, true, true, false]);
  const fit = fits[on.map(Number).join("")], left = leftover(fit), s = sd(left), luck = (1.96 * s) / Math.sqrt(7);
  const flat = (y: number): [number, number, number][] => [[FIRST, -y, y], [LAST, -y, y]];
  const row = (name: string, f: (v: number[], fit: Fit) => string) => [name, f(AS_IT_CAME, fits["0000"]), f(left, fit)];
  const weeks = week(left), whole = weeks.filter((g) => g != null), ends = [Math.max(...whole), Math.min(...whole)].map((g) => weeks.indexOf(g));
  const labels = [0, 1, 2, 3, 4].map((k) => XMAS + k).sort((a, b) => left[b] - left[a]);
  return (
    <Box title="Demand Left Unexplained">
      <div className="sm-switches" role="group" aria-label="Boxes in the model">
        {BOXES.map((b, i) => (
          <button key={b.name} type="button" className={on[i] ? "chip on" : "chip"} aria-pressed={on[i]} onClick={() => setOn(on.map((v, j) => (j === i ? !v : v)))}>
            <span>{b.name}</span><b>{on[i] ? `${fmt(fit.k[i + 1], i === 1 || i === 3 ? 1 : 2)} ${b.unit}` : "Left out"}</b>
          </button>
        ))}
      </div>
      <div className="sm-year">
        <Quant h={580} x={{ min: FIRST, max: LAST, step: 7, minor: 1, ticks: MONTHS, title: "Day, Oct 2023 to Sep 2024" }} tip={(x) => DAYS[x + 1].date}
          foot={`366 daily averages of demand, from NESO, with fine lines on Mondays. The year as it came is each day minus the year's average, ${fmt(AVERAGE, 1)} GW, and left unexplained is each day minus the model. SD (standard deviation) is the usual spread round zero, shaded. If days had nothing to do with each other, luck alone would keep 19 in 20 of the seven-day averages, each plotted on its middle day, within ${fmt(luck, 1)} GW of zero, the lower band.`}
          alt={`A marker for each day from 1 October 2023 to 30 September 2024, placed by how much more or less electricity was used than the model says. With no boxes the days run from ${fmt(Math.max(...AS_IT_CAME), 0)} GW above the average in January to ${fmt(-Math.min(...AS_IT_CAME), 0)} GW below it in summer. Temperature explains ${fmt(fits["1000"].r2, 0)}% of the ups and downs in daily demand, temperature and working days ${fmt(fits["1100"].r2, 0)}%, and with daylight ${fmt(fits["1110"].r2, 0)}%. The five days from 25 to 29 December sit 3 to 5 GW below what the model expected until they get a box of their own. A lower panel averages the misses over seven days: they stay on one side of zero for weeks at a time.`}
          panels={[
            { y: { min: -8, max: 12, step: 4, minor: 4, title: "More or less than expected, GW", unit: "GW", digits: 1, fmt: (v) => signed(v, 0) },
              bands: [{ pts: flat(s), tone: "mid", fade: 0.16 }], rules: [{ y: 0, solid: true }, { y: s, text: "±1 SD", end: true, wide: true }, { y: -s }],
              series: [
                { name: "The year as it came", line: false, tone: "mid", mark: "ring", r: 2.2, fade: 0.7, pts: AS_IT_CAME.map((g, i) => [at(i), g]) },
                { name: "Left unexplained", line: false, tone: "ink", r: 2.4, pts: left.map((g, i) => [at(i), inXmas(i) ? null : g]) },
                { name: "25 to 29 December", line: false, tone: "mark", mark: "diamond", r: 3.6, pts: left.map((g, i) => [at(i), inXmas(i) ? g : null]) },
              ],
              notes: [{ x: at(PEAK), y: AS_IT_CAME[PEAK], text: `${day(PEAK)}: ${signed(AS_IT_CAME[PEAK])} GW`, dx: 24, dy: -8 }],
              table: { at: "tr", head: ["", "As it came", "Model"], rows: [
                row("Explained (R²)", (_, f) => `${fmt(f.r2, 0)}%`), row("SD", (v) => `${fmt(sd(v), 2)} GW`), row("Average miss", (v) => `${fmt(mae(v), 2)} GW`), row("Same side next day", (_, f) => `${fmt(f.same, 0)}%`),
              ] },
              draw: (X, Y) => (X(LAST) - X(FIRST) > 440 ? labels : labels.slice(4)).map((i, k, all) => {
                const x = X(at(XMAS + 4)) + 34, y = all.length > 1 ? Y(-3.6) + k * 15 : Y(-7.3);
                return <g key={i}><path className="qt-lead" d={`M${X(at(i))} ${Y(left[i])}L${x - 4} ${y - 4}`} /><text className="qt-lab" x={x} y={y}>{`${day(i)}: ${signed(left[i])} GW`}</text></g>;
              }) },
            { share: 0.42, y: { min: -5.5, max: 8.5, step: 4, minor: 4, title: "7-day average, GW", unit: "GW", digits: 1, fmt: (v) => signed(v, 0) },
              bands: [{ pts: flat(luck), tone: "mid", fade: 0.22 }], rules: [{ y: 0, solid: true }, { y: luck, text: "Luck alone", end: true, wide: true }, { y: -luck }],
              series: [{ name: "7-day average", tone: "ink", mark: "none", pts: weeks.map((g, i) => [at(i), g]) }],
              notes: ends.map((i, k) => ({ x: at(i), y: weeks[i]!, text: `${seven(i)}: ${signed(weeks[i]!)} GW`, dx: 16, dy: !k ? (weeks[i]! > 7 ? 6 : -2) : weeks[i]! > -4 ? 8 : -4 })) },
          ]} />
      </div>
      <p className="sr-only" aria-live="polite">The model explains {fmt(fit.r2, 0)}% of the ups and downs in daily demand and leaves {fmt(100 - fit.r2, 0)}%</p>
    </Box>
  );
}

const BIN = 0.5, FROM = -5.5, BINS = 21, MISS = leftover(fits["1110"]), M = mean(MISS), SD = sd(MISS);
const bins: number[][] = Array.from({ length: BINS }, () => []);
MISS.forEach((g, i) => bins[Math.floor((g - FROM) / BIN)].push(i));
bins.forEach((b) => b.sort((a, c) => +inXmas(c) - +inXmas(a)));
const mid = (b: number) => FROM + (b + 0.5) * BIN;
/** Days in 0.5 GW at x under the bell curve with the same average and spread, and in the whole of a bin. */
const bell = (x: number) => (MISS.length * BIN * Math.exp(-0.5 * ((x - M) / SD) ** 2)) / (SD * Math.sqrt(2 * Math.PI));
const due = bins.map((_, b) => mean(Array.from({ length: 10 }, (_, k) => bell(mid(b) + (k / 10 - 0.45) * BIN))));
const OVER = bins.map((b, i) => b.length - due[i]);
const beyond = (gw: number) => MISS.filter((g) => Math.abs(g - M) > gw).length;
const days = (n: number) => `${fmt(n)} day${Math.round(n) === 1 ? "" : "s"}`;
const LOW = MISS.indexOf(Math.min(...MISS)), HIGH = MISS.indexOf(Math.max(...MISS)), into = (g: number) => mid(Math.floor((g - FROM) / BIN));

/** One ball a day, stacked by how far the model was from getting that day right, against the bell curve. */
export function Heap() {
  return (
    <Box title="Days by Size of Miss">
      <Quant h={560} x={{ min: FROM, max: 5, step: 1, minor: 2, title: "Demand minus model, GW", fmt: (v) => signed(v, 0) }} tip={(x) => `${signed(x - BIN / 2)} to ${signed(x + BIN / 2)} GW`}
        foot={`Each ball is one of the 366 days the model with three boxes was fitted to, stacked in bins ${BIN} GW wide. The bell curve has the same mean and the same SD (standard deviation, the usual spread). The dashed lines mark the mean and one and two SDs either side of it.`}
        alt={`A heap of 366 balls, one a day, sorted by how far the model with three boxes was from the demand that turned up. Most sit near zero and the heap thins out on both sides like a bell: ${fmt((100 * (366 - beyond(2.5))) / 366, 0)}% of the days are within 2.5 GW. ${days(beyond(2 * SD))} are more than two standard deviations out, where a bell curve would have ${fmt(366 * 0.0455)}. The five days from 25 to 29 December are the five furthest to the left, 3 to 5 GW below what the model expected. A lower panel shows the bins near zero holding more days than the curve and those around 2 GW either side holding fewer.`}
        panels={[
          { y: { min: 0, max: 85, step: 20, minor: 4, title: `Days in each ${BIN} GW`, unit: "days", digits: 0 },
            series: [
              { name: "Whole year", line: false, tone: "pale", r: 0, pts: bins.map((b, i) => [mid(i), b.length]) },   // the balls and the curve over them are drawn below; these feed the key and the read-out
              { name: "25 to 29 December", line: false, tone: "mark", r: 0, pts: bins.map((b, i) => [mid(i), b.filter(inXmas).length || null]) },
              { name: "Bell curve", mark: "none", fade: 0, pts: due.map((n, i) => [mid(i), n]) },
              { name: "Lines", quiet: true, line: false, mark: "none", pts: [-2 * SD, 2 * SD, 2 * SD + 0.3, 2 * SD + 0.6].map((g) => [M + g, 80]) },   // unseen: it keeps the table off the ±2 SD lines and their labels
            ],
            rules: [{ x: M, text: "Mean" }, { x: M + SD, text: "+1 SD", wide: true }, { x: M + 2 * SD, text: "+2 SD" }, { x: M - SD, text: "−1 SD", wide: true }, { x: M - 2 * SD, text: "−2 SD" }],
            notes: [{ x: into(MISS[LOW]), y: 1.5, text: `${day(LOW)}: ${signed(MISS[LOW])} GW`, dx: 10, dy: -52, wide: true }, { x: into(MISS[HIGH]), y: 1.5, text: `${day(HIGH)}: ${signed(MISS[HIGH])} GW`, dx: 10, dy: -52, wide: true }],
            table: { at: "tl", head: ["", "Model", "Bell curve"], rows: [
              ["Mean", `${fmt(M, 2)} GW`, `${fmt(M, 2)} GW`], ["SD", `${fmt(SD, 2)} GW`, `${fmt(SD, 2)} GW`], ["Within 1 SD", days(366 - beyond(SD)), days(366 * 0.6827)],
              ["Beyond 2 SD", days(beyond(2 * SD)), days(366 * 0.0455)], ["Beyond 3 SD", days(beyond(3 * SD)), days(366 * 0.0027)],
              ...[LOW, HIGH].map((i) => [day(i), `${signed(MISS[i])} GW`, ""]),
            ] },
            draw: (X, Y) => {
              const wide = X(BIN) - X(0), across = wide > 24 ? 3 : 2, tall = Y(0) - Y(across), gap = Math.min(wide / across, tall);
              const balls = bins.map((b, k) => b.map((i, n) => {
                const line = Math.floor(n / across), beside = Math.min(across, b.length - line * across);
                return <circle key={i} fill={TONE[inXmas(i) ? "mark" : "pale"]} cx={X(mid(k)) + ((n % across) - (beside - 1) / 2) * gap} cy={Y(0) - (line + 0.5) * tall} r={gap * 0.43} />;
              }));
              return <>{balls}<path className="qt-line" stroke={TONE.ink} d={Array.from({ length: 85 }, (_, i) => FROM + i / 8).map((x, i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(bell(x)).toFixed(1)}`).join("")} /></>;
            } },
          { share: 0.32, y: { min: -20, max: 20, step: 10, minor: 2, title: "Days minus curve", unit: "days", digits: 1, fmt: (v) => signed(v, 0) }, rules: [{ y: 0, solid: true }],
            bars: [{ name: "Days minus curve", tone: "mid", w: 0.32, pts: OVER.map((n, i) => [mid(i), n]), hot: (i) => bins[i].some(inXmas) }],
            notes: [OVER.indexOf(Math.max(...OVER)), OVER.indexOf(Math.min(...OVER))].map((i) => ({ x: mid(i), y: OVER[i], text: `${signed(OVER[i], 0)} days`, dx: 26, dy: 4 })) },
        ]} />
    </Box>
  );
}
