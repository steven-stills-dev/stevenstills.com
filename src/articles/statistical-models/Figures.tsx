import { useState, type MouseEvent, type ReactNode } from "react";
import Box from "../../components/Box";
import { DAYS } from "../../components/DayCloud";
import { useSeen } from "../../components/Liquid";
import { ChartTip } from "../../components/charts/ChartTip";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./statistical-models.css";

const NAMES = ["How warm it is", "Working day or not", "Hours of daylight"];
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
                return <g key={i} className="sm-arrow"><path d={`M4 ${y}C${w * 0.55} ${y} ${w * 0.4} ${to} ${tip} ${to}`} /><path d={`M${tip - 6} ${to - 5}L${tip} ${to}L${tip - 6} ${to + 5}`} /></g>;
              })}
            </svg>
          )}
        </div>
        <div className="sm-out"><span>Electricity used that day</span></div>
      </div>
      <p className="sr-only">A diagram with four boxes on the left: how warm it is, working day or not, hours of daylight, and everything else. An arrow runs from each of them into one box on the right, the electricity used that day.</p>
    </Box>
  );
}

const XMAS = 85;   // 25 December 2023 in DAYS; the box covers five days
const inXmas = (i: number) => i >= XMAS && i < XMAS + 5;
type Fit = { k: number[]; r2: number };
const fits = data.fits as Record<string, Fit>;
/** What each day used beyond what the model says, in GW. */
const leftover = ({ k }: Fit) => DAYS.map((d, i) => d.gw - (k[0] + k[1] * d.temp + (d.off ? k[2] : 0) + k[3] * data.light[i] + (inXmas(i) ? k[4] : 0)));
const BOXES = [{ name: NAMES[0], unit: "GW per °C" }, { name: NAMES[1], unit: "GW on a day off" }, { name: NAMES[2], unit: "GW per hour" }, { name: "25 to 29 December", unit: "GW a day" }];
const AS_IT_CAME = leftover(fits["0000"]);
const MONTHS: [number, string][] = [[0, "Oct"], [92, "Jan"], [183, "Apr"], [274, "Jul"]];

/** Switch the boxes on and off and see how much of the year is left unexplained. */
export function LeftOver() {
  const [on, setOn] = useState([true, true, true, false]);
  const [hi, setHi] = useState<number | null>(null);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const H = 340, X = (i: number) => 34 + (i / 365) * (w - 42), Y = (g: number) => 14 + ((10.6 - g) / 18.8) * (H - 44);
  const fit = fits[on.map(Number).join("")], left = leftover(fit);
  const move = (e: MouseEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
    let best = -1, bd = 324;
    left.forEach((g, i) => { const q = (X(i) - mx) ** 2 + (Y(g) - my) ** 2; if (q < bd) { bd = q; best = i; } });
    setHi(best < 0 ? null : best);
  };
  return (
    <Box title="Demand Left Unexplained" sub="GW">
      <div className="sm-switches" role="group" aria-label="Boxes in the model">
        {BOXES.map((b, i) => (
          <button key={b.name} type="button" className={on[i] ? "chip on" : "chip"} aria-pressed={on[i]} onClick={() => setOn(on.map((v, j) => (j === i ? !v : v)))}>
            <span>{b.name}</span><b>{on[i] ? `${fmt(fit.k[i + 1], i === 1 || i === 3 ? 1 : 2)} ${b.unit}` : "Left out"}</b>
          </button>
        ))}
      </div>
      <div ref={ref} className="sm-year" style={{ height: H }}>
        {w > 0 && (
          <svg width={w} height={H} aria-hidden="true" onMouseMove={move} onMouseLeave={() => setHi(null)}>
            {[-5, 0, 5, 10].map((t) => <text key={t} x={22} y={Y(t) + 4} textAnchor="end">{fmt(t, 0)}</text>)}
            {MONTHS.map(([i, m]) => <text key={m} x={X(i)} y={H - 2}>{m}</text>)}
            <path className="sm-zero" d={`M34 ${Y(0)}H${w}`} />
            {AS_IT_CAME.map((g, i) => <circle key={i} className="sm-came" cx={X(i)} cy={Y(g)} r={3.2} />)}
            {left.map((g, i) => <circle key={i} className={inXmas(i) ? "sm-day xmas" : "sm-day"} cx={X(i)} r={inXmas(i) ? 4.4 : 3.2} style={{ transform: `translateY(${Y(g).toFixed(1)}px)` }} />)}
            {hi != null && <circle className="sm-hi" cx={X(hi)} cy={Y(left[hi])} r={7} />}
          </svg>
        )}
        {hi != null && <ChartTip x={X(hi)} y={Y(left[hi])} cw={w} title={DAYS[hi].date} rows={[{ name: "Used", value: `${fmt(DAYS[hi].gw, 1)} GW`, color: "transparent" }, { name: "Unexplained", value: `${fmt(left[hi], 1)} GW`, color: "transparent" }]} />}
      </div>
      <div className="legend">
        <span><i className="sm-k came" />The year as it came</span><span><i className="sm-k" />Left unexplained</span><span><i className="sm-k xmas" />25 to 29 December</span>
      </div>
      <p className="sm-score" aria-live="polite"><span>Explained <b>{fmt(fit.r2, 0)}%</b></span><span>Left over <b>{fmt(100 - fit.r2, 0)}%</b></span></p>
      <p className="sr-only">A dot for each day from 1 October 2023 to 30 September 2024, placed by how much more or less electricity was used than the model says. With no boxes the dots run from 10 GW above the average in January to 6 GW below it in summer. Temperature explains 61%, temperature and working days 82%, and with daylight 88%. The five days from 25 to 29 December sit 3 to 5 GW below the rest until they get a box of their own.</p>
    </Box>
  );
}

const BIN = 0.5, FROM = -5, BINS = 20, SD = 1.23;
const heap: boolean[][] = Array.from({ length: BINS }, () => []);
leftover(fits["1110"]).forEach((g, i) => heap[Math.min(BINS - 1, Math.max(0, Math.floor((g - FROM) / BIN)))].push(inXmas(i)));
heap.forEach((b) => b.sort((a, c) => +c - +a));
const bell = Array.from({ length: 81 }, (_, i) => FROM + (i / 80) * BINS * BIN).map((x) => [x, (DAYS.length * BIN * Math.exp(-0.5 * (x / SD) ** 2)) / (SD * Math.sqrt(2 * Math.PI))]);

/** One ball a day, stacked by how far the model was from getting that day right. */
export function Heap() {
  const seen = useSeen<HTMLDivElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const bin = w / BINS, across = w > 600 ? 3 : 2, step = Math.min(bin / across, 11.5), foot = 26 * (across === 3 ? step : (step * 73) / 52) + 8;
  const X = (g: number) => ((g - FROM) / (BINS * BIN)) * w;
  return (
    <Box title="Days by Size of Miss" sub="GW">
      <div ref={seen} className="sm-heap">
        <div ref={ref}>
          {w > 0 && (
            <svg width={w} height={foot + 26} aria-hidden="true">
              {heap.map((b, i) => b.map((x, k) => (
                <circle key={`${i}-${k}`} className={x ? "xmas" : undefined} cx={(i + 0.5) * bin + ((k % across) - (across - 1) / 2) * step} cy={foot - (Math.floor(k / across) + 0.5) * step} r={step * 0.43} style={{ transitionDelay: `${Math.floor(k / across) * 28}ms` }} />
              )))}
              <path className="sm-bell" d={bell.map(([x, n], i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${(foot - (n / across) * step).toFixed(1)}`).join("")} />
              <path className="sm-zero" d={`M0 ${foot}H${w}`} />
              {[-5, -2.5, 0, 2.5, 5].map((t) => <text key={t} x={X(t)} y={foot + 20} textAnchor={t === -5 ? "start" : t === 5 ? "end" : "middle"}>{fmt(t, t % 1 ? 1 : 0)}</text>)}
            </svg>
          )}
        </div>
      </div>
      <div className="legend"><span><i className="sm-k xmas" />25 to 29 December</span><span><i style={{ width: 18, height: 3, background: "var(--ink)" }} />Bell curve</span></div>
      <p className="sr-only">A heap of 366 balls, one a day, sorted by how far the model with three boxes was from the demand that turned up. Most sit near zero and the heap thins out on both sides like a bell: 95% of the days are within 2.5 GW. The five days from 25 to 29 December are the five furthest to the left, 3 to 5 GW below what the model expected.</p>
    </Box>
  );
}
