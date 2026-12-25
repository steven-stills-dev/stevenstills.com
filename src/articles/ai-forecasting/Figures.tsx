import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import LiquidChart from "../../components/LiquidChart";
import Quant, { Table, TONE, type QSeries } from "../../components/charts/Quant";
import { fmt } from "../../lib/format";
import "./ai-forecasting.css";

/* Drawn shapes, not data: each is a height from 0 to 1 at a time in days, enough to tell a rush hour from a shower. */
type Shape = (t: number) => number;
const hump = (t: number, at: number, wide: number) => Math.exp(-((((t % 1) * 24 - at) / wide) ** 2));
const yours: Shape = (t) => 0.14 + [1, 0.9, 1.04, 0.94, 1.02, 0.9, 1][Math.floor(t) % 7] * (0.4 * hump(t, 8, 2.8) + 0.74 * hump(t, 18, 3));
const TRIES: Shape[] = [() => 0.4, (t) => 0.4 + 0.24 * Math.cos((t - 0.62) * 2 * Math.PI), (t) => 0.05 + 0.92 * yours(t)];
const OTHERS: [string, Shape][] = [
  ["Hire bikes", (t) => 0.04 + 0.86 * (hump(t, 8, 1.3) + hump(t, 17.5, 1.7)) * (Math.floor(t) === 2 ? 0.35 : 1)],
  ["Taxis", (t) => 0.86 - 0.74 * hump(t, 5, 3.4) - 0.24 * hump(t, 14, 3)],
  ["Footfall", (t) => 0.05 + [0.6, 0.66, 0.9, 0.72][Math.floor(t) % 4] * hump(t, 13.5, 4)],
  ["Web pages", (t) => 0.08 + (t < 0.7 ? 0 : 0.84 * Math.exp(-(t - 0.7) / 0.7)) + 0.05 * Math.sin(t * 13)],
  ["Rain", (t) => 0.03 + [[0.35, 0.5], [0.62, 0.86], [1.9, 0.34], [2.75, 0.68], [3.02, 0.4]].reduce((a, [at, h]) => a + h * Math.exp(-(((t - at) / 0.07) ** 2)), 0)],
  ["Wind farms", (t) => Math.min(0.9, Math.max(0.06, 0.5 + 0.36 * Math.sin(1.7 * t + 0.4) + 0.2 * Math.sin(4.3 * t)))],
  ["Smart meters", (t) => 0.12 + 0.05 * Math.sin(t * 40) + [0.5, 0.3, 0.62, 0.4][Math.floor(t) % 4] * hump(t, 7.5, 0.9) + 0.72 * hump(t, 18.5, 1.1) + 0.36 * hump(t, 21, 0.8)],
  ["Servers", (t) => 0.2 + 0.56 * +((t * 24) % 24 > 9 && (t * 24) % 24 < 19) + 0.04 * Math.sin(t * 60)],
];

/** Follow a shape from day a to day b, as points on a plot 100 wide and 40 high that covers so many days. */
const follow = (f: Shape, days: number, a = 0, b = days, n = 320) =>
  Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return `${((100 * t) / days).toFixed(2)} ${(37 - 33 * f(t - (i === n ? 1e-6 : 0))).toFixed(2)}`; });

/** A small framed plot with a line at every midnight and a fine one at noon. It has no scale up the side, because nothing on it was measured. */
function Strip({ days, ink, model, now }: { days: number; ink: string[]; model?: string[]; now?: number }) {
  const noons = Array.from({ length: days }, (_, i) => (100 * (i + 0.5)) / days), midnights = noons.slice(1).map((x) => x - 50 / days);
  const uprights = (xs: number[]) => xs.map((x) => `M${x} 0V40`).join("");
  return (
    <>
      <svg className="af-strip" viewBox="0 0 100 40" preserveAspectRatio="none">
        <rect className="qt-bg" width={100} height={40} />
        <path className="qt-grid fine" d={`M0 10H100M0 20H100M0 30H100${uprights(noons)}`} /><path className="qt-grid" d={uprights(midnights)} />
        <g className="qt-data">
          {model && !now && <path className="af-gap" d={`M${model.join("L")}L${[...ink].reverse().join("L")}Z`} />}
          <path className="qt-line" stroke={TONE.ink} d={`M${ink.join("L")}`} />
          {model && <path className="qt-line" stroke={TONE.mark} d={`M${model.join("L")}`} />}
        </g>
        {now && <path className="qt-rule" strokeDasharray="4 3" d={`M${(100 * now) / days} 0V40`} />}
        <rect className="qt-frame" width={100} height={40} /><path className="qt-tick" d={midnights.map((x) => `M${x} 40v-4M${x} 0v4`).join("")} />
      </svg>
      <p className="af-days">{Array.from({ length: days }, (_, i) => <span key={i}>{i ? i + 1 : "Day 1"}</span>)}</p>
    </>
  );
}

/** Fitting your own model beside borrowing one: one history gone over many times, or many histories and then yours. */
export function TwoWays() {
  const seen = useSeen<HTMLDivElement>();
  const next = <div className="af-next"><p><span>Your numbers</span><b>Forecast</b></p><Strip days={7} ink={follow(yours, 7, 0, 5)} model={follow(yours, 7, 5, 7)} now={5} /></div>;
  return (
    <Box title="Training of Fitted and Pretrained Models">
      <div ref={seen} className="qt" aria-hidden="true">
        <ul className="qt-key">
          <li><svg width={26} height={12}><path className="qt-line" stroke={TONE.ink} d="M0 6H26" /></svg>Actual values</li>
          <li><svg width={26} height={12}><path className="qt-line" stroke={TONE.mark} d="M0 6H26" /></svg>The model's line</li>
          <li><i className="af-miss" />Gap between the two lines</li>
        </ul>
        <div className="af-ways">
          <div className="af-way">
            <p className="af-name">Fitted to your own numbers</p>
            <div className="af-tries">{TRIES.map((f, i) => <div key={i}><span>Try {i + 1}</span><div><Strip days={5} ink={follow(yours, 5)} model={follow(f, 5)} /></div></div>)}</div>
            {next}
          </div>
          <div className="af-way">
            <p className="af-name">Pretrained on other people's numbers</p>
            <div className="af-wall">{OTHERS.map(([name, f]) => <div key={name}><span>{name}</span><Strip days={4} ink={follow(f, 4)} /></div>)}</div>
            {next}
          </div>
        </div>
        <p className="qt-foot">Every line here is drawn to show the idea and none of it is real data, so the plots have no scale up the side.</p>
      </div>
      <p className="sr-only">Two ways to get a forecast, drawn side by side with made-up lines. For your own model, the same five days appear three times, and the model's line starts flat, then roughly follows them, then sits on top of them, so the shaded gap between the two closes. For a pretrained model, eight other histories appear instead: {OTHERS.map(([n]) => n.toLowerCase()).join(", ")}. Both then take five days of your numbers and draw the two that come next.</p>
    </Box>
  );
}

/* Two blocks, because two kinds of test are behind them: ECMWF's own pair, then newer learned models on one year's records.
   By how much: temperature and storms from ECMWF's Technical Memorandum 938, sections 4.1 and 5.2; rain from its review of 2025; the second look at
   wind from Kocsis and Baran, section 4; records from Van Velthoven and others, section 5.1, the fall in the score at 48 hours for each of four models. */
const CLOSER: [test: string, how: string, rows: [what: string, side: "physics" | "learned" | "split", by: string][]][] = [
  ["ECMWF's two models", "Machine learning against physics", [
    ["Everyday temperature", "learned", "Clear lead at five days out"], ["Rain", "learned", "About 10% better, or half a day to a day further out"], ["Tropical storm path", "learned", "Accurate half a day to a day further out"],
    ["Everyday wind", "split", "Learned model ahead in ECMWF's checks, 3 to 4% behind in a second study"], ["Tropical storm strength", "physics", "The learned model makes storms too weak"],
  ]],
  ["Newer models, record weather of 2022", "Four learned models against physics", [["Record heat", "learned", "18 to 34% better"], ["Record cold", "learned", "34 to 41% better"], ["Record wind", "split", "Learned models 19% better to 29% worse"]]],
];
const SAYS = { physics: "physics is more accurate", learned: "machine learning is more accurate", split: "no clear winner" };

/** One switch for each thing a weather forecast has to get right, thrown to whichever kind of model came closer. */
export function Closer() {
  const seen = useSeen<HTMLDivElement>();
  return (
    <Box title="More Accurate Model by Type of Weather">
      <div ref={seen} className="qt af-sw">
        {CLOSER.map(([test, how, rows]) => (
          <div key={test}>
            <p><b>{test}</b><span aria-hidden="true"><span>Physics</span><span>Machine learning</span></span><b aria-hidden="true">{how}</b></p>
            <ul>
              {rows.map(([what, side, by], i) => (
                <li key={what} className={side} style={{ ["--i" as string]: i }}><span>{what}</span><i aria-hidden="true" /><span className="sr-only">: {SAYS[side]}. </span><span className="af-by">{by}</span></li>
              ))}
            </ul>
          </div>
        ))}
        <p className="qt-foot">A block in the middle means no clear winner. The records are heat, cold and wind over land that passed anything from 1979 to 2021, forecast two days ahead, and the percentages compare scores for the odds that four models gave. In the second wind study the learned model's average error was about 3% bigger and its score for the odds about 4% worse.</p>
      </div>
    </Box>
  );
}

/* Hertel and others, table 4, the TransnetBW columns: average error in MW, the same as a % of average demand, and RMSE in MW. */
const GERMAN: [name: string, mae: number, share: number, rmse: number][] = [
  ["Best neural network", 143.6, 2.22, 191.7], ["Boosted trees", 186, 2.87, 259.8], ["Chronos-2", 186.5, 2.88, 280], ["Linear regression", 237.7, 3.67, 322.2], ["Repeating last similar day", 355.3, 5.49, 487.1],
];

export function GermanGrid() {
  return (
    <Box title="Average Demand Forecast Error on a German Grid" sub="MW">
      <LiquidChart alt={`Average error when forecasting the demand of the grid in Baden-Württemberg up to four days ahead, in 2024 and 2025. ${GERMAN.map(([name, mae]) => `${name}: ${fmt(mae, 1)} MW.`).join(" ")}`}
        chart={{ kind: "hbars", unit: "MW", mark: 2, items: GERMAN.map(([label, value]) => ({ label, value })) }} />
      <div className="qt">
        <Table t={{ head: ["", "Average error, MW", "Average error, % of demand", "RMSE, MW"], rows: GERMAN.map(([name, mae, share, rmse]) => [name, fmt(mae, 1), fmt(share, 2), fmt(rmse, 1)]) }} className="under" />
        <p className="qt-foot">Hourly demand on the TransnetBW grid in Baden-Württemberg through 2024 and 2025, forecast up to four days ahead, from the Karlsruhe test. The last similar day is the latest one of the same kind: working day, Saturday, or Sunday and holiday. The % of demand is the average error over average demand, and RMSE is a typical error that counts big ones for more.</p>
      </div>
    </Box>
  );
}

/* The t0 paper, tables 10 and 11: average miss in MW, late in 2014 and then late in 2024, for every model given the temperature and the holidays both times. */
const AT = [2014.92, 2024.92], WHEN = ["Late 2014", "Late 2024"];
const SIMPLE = [330.59, 614.57], T0 = [144.13, 379.58], TABICL = [210.75, 463.1];
const RIVALS: [string, number[]][] = [["TS-ICL", [139.93, 358.19]], ["Chronos-2 small", [160.05, 369.38]], ["Nori", [193.33, 388.6]]];
/** How much smaller a model's miss is than repeating yesterday's, in %. */
const cut = (mw: number[], i: number) => 100 * (1 - mw[i] / SIMPLE[i]);
const RIVAL: Partial<QSeries> = { tone: "mid", mark: "box", dash: true };
/** `says` follows each name in the read-out, for the panel that isn't in MW and stays out of the key. */
const lines = (f: (mw: number[], i: number) => number, says = ""): QSeries[] => [
  ...RIVALS.map(([name, mw]): QSeries => ({ ...RIVAL, name: name + says, quiet: true, pts: AT.map((x, i) => [x, f(mw, i)]) })),
  { name: `TabICL${says}`, quiet: !!says, mark: "ring", r: 3, dash: true, pts: AT.map((x, i) => [x, f(TABICL, i)]) },
  { name: `t0${says}`, quiet: !!says, tone: "mark", mark: "diamond", r: 5, dash: true, pts: AT.map((x, i) => [x, f(T0, i)]) },
];

/** Two tests of one model on a timeline, one inside the years it may have read and one after them, beside models that sat both. */
export function FairTest() {
  const mw = (of: number[], i: number, dy: number) => ({ x: AT[i], y: of[i], text: `${fmt(of[i])} MW`, dx: 0, dy }), pc = (of: number[], i: number, dy: number) => ({ x: AT[i], y: cut(of, i), text: `${fmt(cut(of, i))}%`, dx: 0, dy });
  const row = (name: string, of: number[]) => [name, `${fmt(cut(of, 0))}%`, `${fmt(cut(of, 1))}%`, `${fmt(cut(of, 0) - cut(of, 1), 1)} points`];
  return (
    <Box title="Demand Forecast Error in Victoria, Australia">
      <Quant h={560} near="point" shade={[[2013, 2022]]} x={{ min: 2013, max: 2026.5, step: 1, minor: 1, ticks: [[AT[0], WHEN[0]], [AT[1], WHEN[1]]], title: "Year, fine lines on 1 January" }}
        tip={(x) => WHEN[+(x > 2020)]}
        foot="Two tests from the paper on t0, of hourly demand forecast a day ahead with three weeks of history and the actual temperature: 61 days in 2014 and 62 in 2024, with nothing measured in between. The lower panel and the table show how much smaller each error is than repeating yesterday's, and a point is one percentage point. t0 may have read anything in the shaded years, up to the end of 2021, and TabICL learned only from computer-made data."
        alt={`Average error when forecasting hourly electricity demand in Victoria, Australia, a day ahead. In late 2014, a stretch in t0's training data, t0 missed by ${fmt(T0[0])} MW and repeating yesterday by ${fmt(SIMPLE[0])} MW, so t0's error was ${fmt(cut(T0, 0))}% smaller. In late 2024, after everything it had read, t0 missed by ${fmt(T0[1])} MW and repeating yesterday by ${fmt(SIMPLE[1])} MW, ${fmt(cut(T0, 1))}% smaller. TabICL, which learned only from computer-made data, went from ${fmt(cut(TABICL, 0))}% smaller to ${fmt(cut(TABICL, 1))}%. Three more models also lost ground: ${RIVALS.map(([n, of]) => `${n} from ${fmt(cut(of, 0))}% to ${fmt(cut(of, 1))}%`).join(", ")}.`}
        panels={[
          { y: { min: 0, max: 900, step: 200, minor: 4, title: "Average error, MW", unit: "MW", digits: 0 }, rules: [{ x: 2022, text: "1 January 2022", wide: true }],
            series: [{ name: "Room", quiet: true, line: false, mark: "none", pts: Array.from({ length: 21 }, (_, i) => [AT[0] + i / 2, SIMPLE[0] + (i / 20) * (SIMPLE[1] - SIMPLE[0])]) },   // unseen: it keeps the table off the long line
              { name: "Repeating yesterday", dash: true, r: 3, pts: AT.map((x, i) => [x, SIMPLE[i]]) }, { ...RIVAL, name: "TS-ICL, Chronos-2 small and Nori", pts: [] }, ...lines((of, i) => of[i])],   // the empty one puts all three in one line of the key
            notes: [mw(SIMPLE, 0, -10), mw(SIMPLE, 1, -10), mw(T0, 0, 12), mw(T0, 1, 34)],
            table: { at: "tl", head: ["Error below repeating yesterday", "2014", "2024", "Fall"], rows: [row("t0", T0), ...RIVALS.map(([n, of]) => row(n, of)), row("TabICL", TABICL)] } },
          { share: 0.7, y: { min: 0, max: 70, step: 20, minor: 4, title: "Error below repeating yesterday, %", unit: "%", digits: 0 }, rules: [{ x: 2022, text: "In t0's training", end: true, low: true }, { x: 2022, text: "Unseen", low: true }], series: lines(cut, ", error below repeating yesterday by"),
            draw: (X, Y) => X(AT[0]) - X(2013) > 110 && RIVALS.map(([name, mw]) => <text key={name} className="qt-lab" x={X(AT[0]) - 10} y={Y(cut(mw, 0)) + 4} textAnchor="end">{name}</text>),
            notes: [pc(T0, 0, -14), pc(T0, 1, -22), pc(TABICL, 0, 12), pc(TABICL, 1, 12)] },
        ]} />
    </Box>
  );
}
