import { useState } from "react";
import Box from "../../components/Box";
import Slider from "../../components/charts/Slider";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./probability.css";

const SEED = 4948;   // chosen so that the first hundred has exactly 20 outside
/** Where each of a hundred days lands in its own forecast, 0 to 1. A deal number always gives the same hundred. */
const deal = (n: number) => { let s = (n + 1) * SEED; return Array.from({ length: 100 }, () => (s = (s * 16807) % 2147483647) / 2147483647); };
const outside = (u: number) => u < 0.1 || u > 0.9;

/** A hundred days with an 80% range each, and a dot for how the day turned out. */
export function HundredDays() {
  const [n, setN] = useState(0);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const big = w > 600, days = deal(n), cell = w / 20, tube = big ? 19 : cell * 0.6, r = tube * 0.3, TALL = big ? 40 : 28, ROW = big ? 74 : 54;
  // inside, the dot sits along the tube; outside, it sits clear of the nearer end
  const dy = (u: number) => (outside(u) ? (u < 0.5 ? 1 : -1) * (TALL / 2 + r + 4) : ((0.5 - u) / 0.4) * (TALL / 2 - r - 2));
  return (
    <Box title="A Hundred Days With an 80% Range">
      <div ref={ref} className="pb-fig">
        {w > 0 && (
          <svg width={w} height={5 * ROW} aria-hidden="true">
            {days.map((u, i) => {
              const x = ((i % 20) + 0.5) * cell, y = (Math.floor(i / 20) + 0.5) * ROW;
              return (
                <g key={i}>
                  <rect className="pb-tube" x={x - tube / 2} y={y - TALL / 2} width={tube} height={TALL} rx={tube / 2} />
                  <circle className={outside(u) ? "pb-dot out" : "pb-dot"} cx={x} cy={y} r={r} style={{ transform: `translateY(${dy(u).toFixed(1)}px)` }} />
                </g>
              );
            })}
          </svg>
        )}
      </div>
      <div className="pb-row">
        <button type="button" className="chip on" onClick={() => setN(n + 1)}>Deal another hundred</button>
        <p className="pb-score" aria-live="polite"><span>Days outside <b>{days.filter(outside).length}</b></span></p>
      </div>
      <p className="sr-only">A hundred small tubes, each the 80% range for one day, with a dot for how the day turned out. In the first hundred 80 dots land inside their tube and 20 outside. Dealing another hundred changes which ones miss and how many.</p>
    </Box>
  );
}

const DAY0 = Date.UTC(2024, 9, 28);
const dayName = (i: number) => new Date(DAY0 + i * 864e5).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** How wide the drawn ranges are on average, in GW. */
const wide = (k: { lo: number[]; hi: number[] }) => k.hi.reduce((s, h, i) => s + h - k.lo[i], 0) / k.hi.length;

/** Four weeks of ranges against what the country used; a bigger promise needs a wider range. */
export function FourWeeks() {
  const [p, setP] = useState(80);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const H = 330, col = (w - 34) / 28, tube = Math.min(16, col * 0.7), dot = Math.min(4.6, col * 0.3);
  const X = (i: number) => 34 + (i + 0.5) * col, Y = (g: number) => 10 + ((40 - g) / 15) * (H - 40);
  const week = data.weeks.find((x) => x.p === p)!, miss = (i: number) => data.used[i] < week.lo[i] || data.used[i] > week.hi[i];
  return (
    <Box title="Four Weeks of Forecast Ranges" sub="GW">
      <Slider label="Promise" min={50} max={95} step={5} value={p} onChange={setP} unit="%" />
      <div ref={ref} className="pb-fig">
        {w > 0 && (
          <svg width={w} height={H} aria-hidden="true">
            {[25, 30, 35, 40].map((t) => <text key={t} x={22} y={Y(t) + 4} textAnchor="end">{t}</text>)}
            {[0, 7, 14, 21].map((i) => <text key={i} x={X(i)} y={H - 4} textAnchor="middle">{dayName(i)}</text>)}
            {data.used.map((g, i) => (
              <g key={i}>
                <rect className="pb-tube pb-move" x={X(i) - tube / 2} y={Y(week.hi[i])} width={tube} height={Y(week.lo[i]) - Y(week.hi[i])} rx={tube / 2} />
                <circle className={miss(i) ? "pb-dot out" : "pb-dot"} cx={X(i)} cy={Y(g)} r={dot} />
              </g>
            ))}
          </svg>
        )}
      </div>
      <p className="pb-score" aria-live="polite"><span>Days outside <b>{data.used.filter((_, i) => miss(i)).length} of 28</b></span><span>Average width <b>{fmt(wide(week), 1)} GW</b></span></p>
      <p className="sr-only">Forecast ranges for each day from 28 October to 24 November 2024, with a dot for the demand that turned up. {[50, 80, 95].map((q) => { const k = data.weeks.find((x) => x.p === q)!; return `At ${q}% the ranges average ${fmt(wide(k), 1)} GW wide and ${data.used.filter((g, i) => g < k.lo[i] || g > k.hi[i]).length} of the 28 days fell outside.`; }).join(" ")}</p>
    </Box>
  );
}

const MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"];
const YEAR = Array.from({ length: 365 }, (_, i) => { const at = new Date(Date.UTC(2024, 9, 1 + i)); return { m: (at.getUTCMonth() + 3) % 12, d: at.getUTCDate() }; });
const missed = (bits: string) => bits.split("0").length - 1;

function YearOfPromises({ name, bits }: { name: string; bits: string }) {
  const [ref, { w }] = useSize<HTMLDivElement>();
  const col = (w - 34) / 31, row = Math.max(15, col * 1.25);
  return (
    <figure>
      <p className="pb-year">{name}<b>{missed(bits)} days</b></p>
      <div ref={ref} className="pb-fig">
        {w > 0 && (
          <svg width={w} height={12 * row} aria-hidden="true">
            {MONTHS.map((m, i) => <text key={m} x={0} y={(i + 0.5) * row + 4}>{m}</text>)}
            {YEAR.map((d, i) => <circle key={i} className={bits[i] === "1" ? "pb-in" : "pb-out"} cx={34 + (d.d - 0.5) * col} cy={(d.m + 0.5) * row} r={col * 0.36} />)}
          </svg>
        )}
      </div>
    </figure>
  );
}

/** Two models that promised the same 80%, and the days each of them missed. */
export function TwoModels() {
  return (
    <Box title="Days Outside the 80% Range">
      <div className="pb-years"><YearOfPromises name="First model" bits={data.careful} /><YearOfPromises name="Cleverer model" bits={data.over} /></div>
      <p className="sr-only">Two calendars from 1 October 2024 to 30 September 2025 with a dot for each day, orange where demand fell outside the 80% range. The first model missed {missed(data.careful)} days of 365. The cleverer one missed {missed(data.over)}.</p>
    </Box>
  );
}

const T = data.twenty, FROM = 29.5, TO = 33.5, BALL = 0.21;
const heap: { g: number; y: number }[] = [];
/** The lowest a ball over demand g can settle on the ones already there. */
const rest = (g: number) => [0, ...heap.map((b) => b.y + Math.sqrt(Math.max(0, BALL ** 2 - (b.g - g) ** 2)))].sort((a, b) => a - b).find((y) => heap.every((b) => Math.hypot(b.g - g, b.y - y) > BALL - 1e-9))!;
// a ball never leaves its own demand, so the line has the right ones on each side; whichever can settle lowest goes next
for (const left = [...T]; left.length; ) {
  const next = left.map((g) => ({ g, y: rest(g) })).reduce((a, b) => (b.y < a.y ? b : a));
  heap.push(next);
  left.splice(left.indexOf(next.g), 1);
}
const TALL = Math.max(...heap.map((b) => b.y)) + BALL;
/** The demand with a share q of the chances below it, read between the twenty. */
const at = (q: number) => { const i = q * 20 - 0.5, a = Math.floor(i); return T[a] + (i - a) * (T[Math.min(19, a + 1)] - T[a]); };

/** Twenty equally likely demands for one day, and how far along them to buy when running short costs more than having some left over. */
export function HowMuch() {
  const [n, setN] = useState(4);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const gw = w / (TO - FROM), top = 34, foot = top + TALL * gw + 4, X = (g: number) => (g - FROM) * gw;
  const buy = at(n / (n + 1)), short = T.filter((g) => g > buy).length;
  return (
    <Box title="How Much to Buy for One Day" className="pb-buy">
      <Slider label="Cost of running short" min={1} max={9} value={n} onChange={setN} unit="to 1" />
      <div ref={ref} className="pb-fig">
        {w > 0 && (
          <svg width={w} height={foot + 24} aria-hidden="true">
            <path className="pb-base" d={`M0 ${foot}H${w}`} />
            <path className="pb-mark" d={`M0 ${top - 14}V${foot}`} style={{ transform: `translateX(${X(buy).toFixed(1)}px)` }} />
            {heap.map(({ g, y }) => <circle key={g} className={g > buy ? "pb-short" : "pb-enough"} cx={X(g)} cy={foot - (y + BALL / 2) * gw} r={BALL * 0.46 * gw} />)}
            {[30, 31, 32, 33].map((t) => <text key={t} x={X(t)} y={foot + 20} textAnchor="middle">{t}{t === 33 ? " GW" : ""}</text>)}
          </svg>
        )}
      </div>
      <div className="legend"><span><i className="pb-k" />Enough</span><span><i className="pb-k out" />Short</span></div>
      <p className="pb-score" aria-live="polite"><span>Buy <b>{fmt(buy, 1)} GW</b></span><span>Chance of running short <b>{short} in 20</b></span></p>
      <p className="sr-only">Twenty balls, each a one in twenty chance, spread over the demand expected on 4 November 2024, from 29.7 to 33.2 GW. When running short costs the same as having some left over, the best amount to buy is {fmt(at(0.5), 1)} GW, with ten balls beyond it. At four times the cost it is {fmt(at(0.8), 1)} GW, with four beyond it, and at nine times {fmt(at(0.9), 1)} GW, with two.</p>
    </Box>
  );
}
