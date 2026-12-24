import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import LiquidChart from "../../components/LiquidChart";
import { useSize } from "../../lib/useSize";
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

/** Trace a shape between two times as a path across part of a 100 by 40 strip. */
const trace = (f: Shape, a: number, b: number, x0 = 0, x1 = 100, n = 240) =>
  Array.from({ length: n + 1 }, (_, i) => `${i ? "L" : "M"}${(x0 + ((x1 - x0) * i) / n).toFixed(2)} ${(37 - 33 * f(a + ((b - a) * i) / n - (i === n ? 1e-6 : 0))).toFixed(2)}`).join("");

function Strip({ ink, model }: { ink: string; model?: string }) {
  return <svg className="af-strip" viewBox="0 0 100 40" preserveAspectRatio="none"><path className="af-ink" d={ink} />{model && <path className="af-model" pathLength={1} d={model} />}</svg>;
}

/** Fitting your own model beside borrowing one: one history gone over many times, or many histories and then yours. */
export function TwoWays() {
  const seen = useSeen<HTMLDivElement>();
  const next = <div className="af-next"><Strip ink={trace(yours, 0, 5, 0, 72)} model={trace(yours, 5, 6.99, 72, 100)} /><span>Your numbers</span><span>Next</span></div>;
  return (
    <Box title="Your Own Model and a Pretrained One">
      <div ref={seen} className="af-ways" aria-hidden="true">
        <div className="af-way">
          <p>Your own</p>
          <div className="af-tries">{TRIES.map((f, i) => <div key={i} style={{ ["--i" as string]: i }}><Strip ink={trace(yours, 0, 5)} model={trace(f, 0, 5)} /><span>Try {i + 1}</span></div>)}</div>
          {next}
        </div>
        <div className="af-way">
          <p>Pretrained</p>
          <div className="af-wall">{OTHERS.map(([name, f]) => <div key={name}><Strip ink={trace(f, 0, 3.4)} /><span>{name}</span></div>)}</div>
          {next}
        </div>
      </div>
      <div className="legend"><span><i style={{ background: "var(--ink)" }} />What happened</span><span><i style={{ background: "#D2491C" }} />The model's line</span></div>
      <p className="sr-only">Two ways to get a forecast, drawn side by side. For your own model, the same history appears three times, and the model's line starts flat, then roughly follows it, then sits on top of it. For a pretrained model, eight other histories appear instead: {OTHERS.map(([n]) => n.toLowerCase()).join(", ")}. Both then take your numbers and draw what comes next.</p>
    </Box>
  );
}

/* Two blocks, because two kinds of test are behind them: ECMWF's own pair, then newer learned models on one year's records. */
const CLOSER: [string, [string, "physics" | "learned" | "split"][]][] = [
  ["ECMWF's two models", [["Everyday temperature", "learned"], ["Rain", "learned"], ["Tropical storm path", "learned"], ["Everyday wind", "split"], ["Tropical storm strength", "physics"]]],
  ["Newer models, records of 2022", [["Record heat", "learned"], ["Record cold", "learned"], ["Record wind", "split"]]],
];
const SAYS = { physics: "physics is closer", learned: "machine learning is closer", split: "no clear winner" };

/** One switch for each thing a weather forecast has to get right, thrown to whichever kind of model came closer. */
export function Closer() {
  const seen = useSeen<HTMLDivElement>();
  return (
    <Box title="The Closer Weather Forecast">
      <div ref={seen} className="af-sw">
        {CLOSER.map(([test, rows]) => (
          <div key={test}>
            <p><b>{test}</b><span aria-hidden="true">Physics</span><span aria-hidden="true">Machine learning</span></p>
            <ul>
              {rows.map(([what, side], i) => (
                <li key={what} className={side} style={{ ["--i" as string]: i }}><span>{what}</span><i aria-hidden="true" /><span className="sr-only">: {SAYS[side]}</span></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Box>
  );
}

export function GermanGrid() {
  return (
    <Box title="Average Miss on a German Grid" sub="MW">
      <LiquidChart alt="Average miss when forecasting the demand of the grid in Baden-Württemberg up to four days ahead, in 2024 and 2025: the best neural network trained on that grid 143.6 MW, boosted trees 186.0, Chronos-2 186.5, linear regression 237.7 and repeating the last similar day 355.3."
        chart={{ kind: "hbars", unit: "MW", mark: 2, items: [
          { label: "Best neural network", value: 143.6 }, { label: "Boosted trees", value: 186 }, { label: "Chronos-2", value: 186.5 },
          { label: "Linear regression", value: 237.7 }, { label: "Last similar day", value: 355.3 },
        ] }} />
    </Box>
  );
}

const FROM = 2011, TO = 2027, READ_TO = 2022;
const TESTS = [{ at: 2014.92, simple: 330.59, t0: 144.13 }, { at: 2024.92, simple: 614.57, t0: 379.58 }];

/** Two tests of one model standing on a timeline: one inside the years it may have read, one after them. */
export function FairTest() {
  const seen = useSeen<HTMLDivElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const wide = w > 560, H = wide ? 400 : 350, tape = H - 58, tube = wide ? 96 : 58, top = 26;
  const X = (y: number) => ((y - FROM) / (TO - FROM)) * w, tall = (mw: number) => (mw / TESTS[1].simple) * (tape - top);
  return (
    <Box title="Average Miss on Victoria's Demand" sub="MW">
      <div ref={seen} className="af-fair">
        <div ref={ref}>
          {w > 0 && (
            <svg width={w} height={H} aria-hidden="true">
              <path className="af-read" d={`M8 ${tape}H${X(READ_TO)}V${tape + 34}H8a8 8 0 0 1 -8 -8V${tape + 8}a8 8 0 0 1 8 -8Z`} />
              <rect className="af-edge" x={0} y={tape} width={w} height={34} rx={8} />
              <g textAnchor="middle">
                <text className="af-b" x={X((FROM + READ_TO) / 2)} y={tape + 22}>May have been read</text><text className="af-b" x={X((READ_TO + TO) / 2)} y={tape + 22}>Unread</text>
                {[2012, 2016, 2020, 2024].map((y) => <text key={y} x={X(y + 0.5)} y={H - 4}>{y}</text>)}
              </g>
              {TESTS.map((t, i) => {
                const x = X(t.at) - tube / 2, y = tape - tall(t.simple), l = tape - tall(t.t0), side = i ? x - 14 : x + tube + 14;
                return (
                  <g key={t.at} className={i ? "af-now" : undefined}>
                    <clipPath id={`af-t${i}`}><path d={`M${x} ${tape}V${y + 14}a14 14 0 0 1 14 -14h${tube - 28}a14 14 0 0 1 14 14V${tape}Z`} /></clipPath>
                    <g clipPath={`url(#af-t${i})`}><rect className="af-liq" x={x} y={l} width={tube} height={tape - l} /></g>
                    <path className="af-edge" d={`M${x} ${tape}V${y + 14}a14 14 0 0 1 14 -14h${tube - 28}a14 14 0 0 1 14 14V${tape}`} />
                    <g textAnchor="middle"><text x={x + tube / 2} y={y - 9}>{Math.round(t.simple)}</text><text className="af-b" x={x + tube / 2} y={l + 21}>{Math.round(t.t0)}</text></g>
                    <g textAnchor={i ? "end" : "start"}><text className="af-big" x={side} y={(y + l) / 2 + 4}>{Math.round((1 - t.t0 / t.simple) * 100)}%</text><text x={side} y={(y + l) / 2 + 22}>smaller</text></g>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>
      <div className="legend"><span><i className="af-k" />Repeating yesterday</span><span><i className="af-k old" />t0, late 2014</span><span><i className="af-k now" />t0, late 2024</span></div>
      <p className="sr-only">Average miss when forecasting hourly electricity demand in Victoria, Australia, a day ahead. In late 2014, a stretch in t0's training data, t0 missed by 144 MW and repeating yesterday by 331 MW, so t0's miss was 56% smaller. In late 2024, after everything it had read, t0 missed by 380 MW and repeating yesterday by 615 MW, 38% smaller.</p>
    </Box>
  );
}
