import { useState } from "react";
import Box from "../../components/Box";
import DayCloud from "../../components/DayCloud";
import LiquidChart from "../../components/LiquidChart";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import { Steps } from "../trees-and-forests/parts";
import data from "./data.json";

const TOP = 46, TALL = 216, FULL = 42, IN = 5;
const signed = (v: number) => (v < 0 ? "−" : v > 0 ? "+" : "") + fmt(Math.abs(v), 2);

/** Six tubes to fill to six marks. Each new tree moves neighbouring days together, by a tenth of what they are still missing. */
export function SixDays() {
  const [i, setI] = useState(1);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const r = data.early[i], G = 26, tw = Math.min(64, (w - G) / 6 - 8), h = TOP + TALL, two = w < 290 ? 14 : 0;   // on a narrow phone the month takes a line of its own
  const X = (k: number) => G + ((w - G) * (k + 0.5)) / 6, Y = (v: number) => h - IN - ((TALL - 2 * IN) * v) / FULL;
  // neighbours the newest tree moved by the same amount shared one of its answers
  const groups: { a: number; b: number; v: number }[] = [];
  r.step?.forEach((v, k) => { const g = groups[groups.length - 1]; if (g && g.v === v) g.b = k; else groups.push({ a: k, b: k, v }); });
  return (
    <Box title="Six Working Days, Corrected" sub="GW" className="gb">
      <Steps label="Trees" stops={data.early.map((e) => e.rounds)} i={i} onChange={setI} />
      <figure>
        <div ref={ref} style={{ height: h + 44 + two }}>
          {w > 0 && (
            <svg width={w} height={h + 44 + two} aria-hidden="true">
              {groups.map((g) => { const x0 = X(g.a) - tw / 2, x1 = X(g.b) + tw / 2; return <g key={g.a}><path className="gb-hold" d={`M${x0} ${TOP - 8}v-9H${x1}v9`} /><text className="on" x={(x0 + x1) / 2} y={TOP - 24} textAnchor="middle">{signed(g.v)}</text></g>; })}
              {[0, 20, 40].map((g) => <text key={g} x={0} y={Y(g) + 4}>{g}</text>)}
              {data.days.map((d, k) => {
                const f = r.forecast[k], hi = Math.max(f, d.gw), lo = Math.min(f, d.gw), x = X(k) - tw / 2;
                return (
                  <g key={d.day}>
                    <clipPath id={`gb-t${k}`}><rect x={x + IN} y={TOP + IN} width={tw - 2 * IN} height={TALL - 2 * IN} rx={tw / 2 - IN} /></clipPath>
                    <rect className="gb-tube" x={x} y={TOP} width={tw} height={TALL} rx={tw / 2} />
                    <g clipPath={`url(#gb-t${k})`}>
                      <rect className="gb-so-far" x={x} width={tw} height={TALL} style={{ transform: `translateY(${Y(lo)}px)` }} />
                      <rect className="gb-miss" x={x} width={tw} height={1} style={{ transform: `translateY(${Y(hi)}px) scaleY(${Y(lo) - Y(hi)})` }} />
                    </g>
                    <path className="gb-mark" d={`M${x - 4} ${Y(d.gw)}h${tw + 8}`} />
                    <text className="on" x={X(k)} y={h + 20} textAnchor="middle">{two ? d.day.split(" ").map((s, n) => <tspan key={s} x={X(k)} dy={n * two}>{s}</tspan>) : d.day}</text>
                    <text x={X(k)} y={h + 38 + two} textAnchor="middle">{fmt(d.temp, 1)}{k === data.days.length - 1 ? " °C" : ""}</text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
        <ul className="lc-legend" aria-hidden="true"><li className="mid"><i />Forecast so far</li><li className="mark"><i />Miss</li><li className="ink"><i />What happened</li><li className="gb-key"><i />Newest tree</li></ul>
        <figcaption className="sr-only">{`Six tubes, one for each day, after ${r.rounds} tree${r.rounds === 1 ? "" : "s"}. `}{data.days.map((d, k) => `${d.day}, ${fmt(d.temp, 1)} °C: used ${fmt(d.gw, 1)} GW, forecast ${fmt(r.forecast[k], 1)} GW.`).join(" ")}</figcaption>
      </figure>
    </Box>
  );
}

const L = 30, H = 300;

/** How many trees, and how much of each: the forecast on the left, its misses on both years on the right. */
export function Rounds() {
  const [i, setI] = useState(6), [all, setAll] = useState(false);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const runs = all ? data.all : data.tenth, r = runs[i];
  const X = (k: number) => L + (k / (runs.length - 1)) * (w - L - 16), Y = (v: number) => 268 - (v / 10) * 240;
  const line = (key: "seen" | "after") => runs.map((o, k) => `${k ? "L" : "M"}${X(k).toFixed(1)} ${Y(o[key]).toFixed(1)}`).join("");
  return (
    <Box title="More and More Trees" className="gb">
      <div className="mp-ctl">
        <Steps label="Trees" stops={runs.map((o) => o.rounds)} i={i} onChange={setI} />
        <div className="mp-chips" role="group" aria-label="How much of each tree to keep">
          {["Keep a tenth", "Keep it all"].map((n, k) => <button key={n} type="button" className={`chip${all === !!k ? " on" : ""}`} aria-pressed={all === !!k} onClick={() => setAll(!!k)}>{n}</button>)}
        </div>
      </div>
      <div className="mp-pair">
        <DayCloud paired h={340} days="working" lines={[{ name: "Forecast", values: r.values, at: r.at }]} alt={`The working days with the forecast after ${fmt(r.rounds)} tree${r.rounds === 1 ? "" : "s"}.`} />
        <figure className="gb-fork">
          <div ref={ref}>
            {w > 0 && (
              <svg width={w} height={H} aria-hidden="true">
                <text x={0} y={12} className="on">%</text>
                {[0, 2, 4, 6, 8, 10].map((t) => <text key={t} x={18} y={Y(t) + 4} textAnchor="end">{t}</text>)}
                {runs.map((o, k) => k % 2 === 0 && <text key={k} x={X(k)} y={H - 6} textAnchor={k === runs.length - 1 ? "end" : "middle"} dx={k === runs.length - 1 ? 16 : 0}>{fmt(o.rounds)}{k === runs.length - 1 && w > 250 ? " trees" : ""}</text>)}
                <path className="gb-seen" d={line("seen")} /><path className="gb-after" d={line("after")} />
                <circle className="gb-ball" style={{ transform: `translate(${X(i)}px, ${Y(r.after)}px)` }} r={9} />
              </svg>
            )}
          </div>
          <ul className="lc-legend" aria-hidden="true"><li className="mute"><i />Year it learned from</li><li className="ink"><i />Year after</li></ul>
          <p className="gb-score" aria-live="polite">Average miss, year after <b>{fmt(r.after, 1)}</b>% of demand</p>
          <figcaption className="sr-only">{`Average miss against the number of trees, keeping ${all ? "all" : "a tenth"} of each. ${runs.map((o) => `${fmt(o.rounds)} tree${o.rounds === 1 ? "" : "s"}: ${fmt(o.seen, 1)}% on the year it learned from, ${fmt(o.after, 1)}% on the year after.`).join(" ")}`}</figcaption>
        </figure>
      </div>
    </Box>
  );
}

export function Against() {
  return (
    <Box title="Average Miss by Model" sub="% of demand" className="gb">
      <LiquidChart alt="Average miss on the following year. With two facts about each day, the regression missed by 3.83% of demand and boosting by 3.97%. With seven facts and three years of days, the regression missed by 2.22% and boosting by 1.94%."
        chart={{ kind: "hbars", unit: "% of demand", mark: 3, items: [{ label: "Regression, two facts", value: 3.83 }, { label: "Boosting, two facts", value: 3.97 }, { label: "Regression, seven facts", value: 2.22 }, { label: "Boosting, seven facts", value: 1.94 }] }} />
    </Box>
  );
}
