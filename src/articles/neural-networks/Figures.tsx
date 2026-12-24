import { useMemo, useState } from "react";
import Box from "../../components/Box";
import DayCloud, { DAYS, GRID } from "../../components/DayCloud";
import Slider from "../../components/charts/Slider";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import { Scores, Steps } from "../trees-and-forests/parts";
import data from "./data.json";

const { scale, steps, runs, shown, tree } = data;
const NET = steps[steps.length - 1].numbers;
const each = [0, 1, 2];
const signed = (v: number) => (v ? (v < 0 ? "−" : "+") + fmt(Math.abs(v), 1) : "0");

/** Work a day through the 13 numbers: four for each switch, then the start. Everything comes back in GW. */
function work(n: number[], temp: number, off: boolean) {
  const t = (temp - scale.temp[0]) / scale.temp[1], d = (Number(off) - scale.off[0]) / scale.off[1];
  const start = scale.gw[0] + n[12] * scale.gw[1];
  const adds = each.map((k) => Math.max(0, n[2 * k] * t + n[2 * k + 1] * d + n[6 + k]) * n[9 + k] * scale.gw[1]);
  const comesOn = each.map((k) => scale.temp[0] - (scale.temp[1] * (n[2 * k + 1] * d + n[6 + k])) / n[2 * k]);
  return { start, adds, comesOn, total: start + adds[0] + adds[1] + adds[2] };
}

const TUBE = 150, TALL = 220, FULL = 50, IN = 5;

/** The whole network: two facts go in, each switch decides whether to add or take away, and the levels add up along the row. */
export function Switches() {
  const [t, setT] = useState(5), [off, setOff] = useState(false);
  const [ref, { w }] = useSize<HTMLDivElement>();
  // rounded first, so the sum under the tubes always adds up to what it says
  const net = work(NET, t, off), tenth = (v: number) => Math.round(v * 10) / 10, start = tenth(net.start), adds = net.adds.map(tenth);
  const c = w / 5, tw = Math.min(64, c - 14), X = (k: number) => c * (k + 0.5), Y = (v: number) => TUBE + TALL - IN - ((TALL - 2 * IN) * v) / FULL;
  const after = each.map((k) => start + adds.slice(0, k + 1).reduce((a, b) => a + b, 0)), total = after[2];
  const wire = (a: number, b: number) => `M${X(a)} 30C${X(a)} 66 ${X(b)} 56 ${X(b)} 92`;
  const setting = [`below ${fmt(net.comesOn[0], 1)}\u00a0°C`, `below ${fmt(net.comesOn[1], 1)}\u00a0°C`, "days off"];
  return (
    <Box title="A Network With Three Switches" sub="GW" className="nn">
      <div className="mp-ctl">
        <Slider label="Temperature" min={-8} max={24} step={0.5} value={t} onChange={setT} digits={1} unit="°C" />
        <div className="mp-chips" role="group" aria-label="Type of day">
          {["Working day", "Day off"].map((n, i) => <button key={n} type="button" className={`chip${off === !!i ? " on" : ""}`} aria-pressed={off === !!i} onClick={() => setOff(!!i)}>{n}</button>)}
        </div>
      </div>
      <figure className="nn-net">
        <div ref={ref} className="nn-plot" style={{ height: TUBE + TALL }}>
          {w > 0 && (
            <svg width={w} height={TUBE + TALL} aria-hidden="true">
              {[1, 3].flatMap((a) => [1, 2, 3].map((b) => <path key={`${a}${b}`} className="nn-wire" d={wire(a, b)} />))}
              {each.map((k) => (
                <g key={k} className={adds[k] ? "nn-on" : "nn-off"}>
                  <path className="nn-out" d={`M${X(k + 1)} 120V${TUBE}`} />
                  <g transform={`translate(${X(k + 1)} 106) scale(${Math.min(1, (c - 6) / 52)})`}><rect className="nn-switch" x={-26} y={-14} width={52} height={28} rx={14} /><circle className="nn-knob" cx={-12} r={9} /></g>
                </g>
              ))}
              {[0, 1, 2, 3, 4].map((k) => (
                <g key={k}>
                  <clipPath id={`nn-t${k}`}><rect x={X(k) - tw / 2 + IN} y={TUBE + IN} width={tw - 2 * IN} height={TALL - 2 * IN} rx={tw / 2 - IN} /></clipPath>
                  <rect className="nn-tube" x={X(k) - tw / 2} y={TUBE} width={tw} height={TALL} rx={tw / 2} />
                </g>
              ))}
              <g clipPath="url(#nn-t0)"><rect className="nn-start" x={X(0) - tw / 2} y={Y(start)} width={tw} height={TALL} /></g>
              {each.map((k) => {
                const from = k ? after[k - 1] : start, hi = Math.max(from, after[k]);
                return <g key={k} clipPath={`url(#nn-t${k + 1})`}><rect className={adds[k] < 0 ? "nn-takes" : "nn-adds"} x={X(k + 1) - tw / 2} width={tw} height={1} style={{ transform: `translateY(${Y(hi)}px) scaleY(${Math.abs(Y(from) - Y(after[k]))})` }} /></g>;
              })}
              <g clipPath="url(#nn-t4)"><rect className="nn-total" x={X(4) - tw / 2} width={tw} height={TALL} style={{ transform: `translateY(${Y(total)}px)` }} /></g>
              {/* the level each column hands to the next, carried right across a switch */}
              {[start, ...after].map((v, k) => <path key={k} className="nn-level" d={`M${X(k) + tw / 2 - IN} 0H${X(k + 1) + (k < 3 ? 1 : -1) * (tw / 2 - IN)}`} style={{ transform: `translateY(${Y(v)}px)` }} />)}
            </svg>
          )}
          <span className="nn-in" aria-hidden="true" style={{ left: X(1) }}>{fmt(t, 1)} °C</span>
          <span className="nn-in" aria-hidden="true" style={{ left: X(3) }}>{off ? "Day off" : "Working day"}</span>
        </div>
        <div className="nn-sum" aria-hidden="true">
          <div><span>Start</span><b>{fmt(start, 1)}</b><span>always</span></div>
          {each.map((k) => <div key={k}><span>Switch {k + 1}</span><b>{signed(adds[k])}</b><span>{setting[k]}</span></div>)}
          <div><span>Forecast</span><b>= {fmt(total, 1)}</b></div>
        </div>
        <figcaption className="sr-only">Two facts, the temperature and the type of day, are wired to three switches. The forecast starts at 27.5 GW. On a working day the first switch comes on below 14.2 °C and adds just under 0.80 GW a degree, and the second comes on below 8.0 °C and takes back 0.17 GW a degree. The third comes on for days off and takes off 2.9 GW.</figcaption>
      </figure>
      <p className="sr-only" aria-live="polite">{`${fmt(t, 1)} °C, ${off ? "day off" : "working day"}. Start ${fmt(start, 1)}, ${adds.map((a, k) => `switch ${k + 1} ${a ? signed(a) : "off"}`).join(", ")}. Forecast ${fmt(total, 1)} GW.`}</p>
    </Box>
  );
}

const DESK: [string, (k: number) => number][] = [["Temperature", (k) => 2 * k], ["Day off", (k) => 2 * k + 1], ["Setting", (k) => 6 + k], ["Strength", (k) => 9 + k]];
const Dial = ({ v }: { v: number }) => <svg className="nn-dial" viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" /><path d="M22 22V9" style={{ transform: `rotate(${v * 108}deg)` }} /></svg>;

/** Thirteen dials from random to trained, with the forecast they add up to. */
export function Training() {
  const [i, setI] = useState(0);
  const s = steps[i];
  return (
    <Box title="Thirteen Numbers in Training" sub="GW" className="nn">
      <Steps label="Adjustments" stops={steps.map((o) => o.round)} i={i} onChange={setI} />
      <div className="mp-pair">
        <DayCloud h={340} top={47} lines={[{ name: "Day off line", tone: "ink", values: GRID.map((t) => work(s.numbers, t, true).total) }, { name: "Working day line", values: GRID.map((t) => work(s.numbers, t, false).total) }]}
          alt={`Every day of the year with two lines, the network's forecast for working days and for days off, after ${s.round} adjustment${s.round === 1 ? "" : "s"}. Its average miss is ${fmt(s.seen, 1)}% on the year it learned from and ${fmt(s.after, 1)}% on the year after.`} />
        <div className="nn-desk" aria-hidden="true">
          <span />{each.map((k) => <b key={k}>Switch {k + 1}</b>)}
          {DESK.map(([name, at]) => [<span key={name}>{name}</span>, ...each.map((k) => <Dial key={name + k} v={s.numbers[at(k)]} />)])}
          <span>Start</span><Dial v={s.numbers[12]} />
        </div>
      </div>
      <Scores seen={s.seen} after={s.after} top={25} />
    </Box>
  );
}

const L = 34, H = 420, X0 = -8, X1 = 24, LO = 19.5, HI = 50;

/** Every run at once, with one picked out, best to worst on the year after. */
export function Runs() {
  const [place, setPlace] = useState(shown);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const { path, all } = useMemo(() => {
    const X = (t: number) => L + ((t - X0) / (X1 - X0)) * (w - L - 8), Y = (g: number) => 10 + ((HI - g) / (HI - LO)) * (H - 40);
    const path = (pts: number[][]) => pts.map(([t, g], k) => `${k ? "L" : "M"}${X(t).toFixed(1)} ${Y(g).toFixed(1)}`).join("");
    return { path, all: (
      <>
        {[20, 30, 40, 50].map((g) => <text key={g} x={L - 12} y={Y(g) + 4} textAnchor="end">{g}</text>)}
        {[-8, 0, 8, 16, 24].map((t) => <text key={t} x={X(t)} y={H - 6} textAnchor={t === 24 ? "end" : "middle"}>{String(t).replace("-", "−")}{t === 24 ? " °C" : ""}</text>)}
        {runs.map((r, k) => <path key={k} className="nn-run" d={path(r.line)} />)}
        {DAYS.filter((d) => !d.off).map((d, k) => <circle key={k} className="cl-day" cx={X(d.temp)} cy={Y(d.gw)} r={3.2} />)}
        <path className="nn-tree" d={path(tree)} />
      </>
    ) };
  }, [w]);
  const r = runs[place - 1];
  return (
    <Box title="150 Runs of the Same Recipe" sub="GW" className="nn">
      <Slider label="Place" min={1} max={runs.length} value={place} onChange={setPlace} unit={`of ${runs.length}`} />
      <figure className="nn-fan">
        <div ref={ref} style={{ height: H }}>
          {w > 0 && <svg width={w} height={H} aria-hidden="true">{all}<path className="nn-pick" d={path(r.line)} /></svg>}
        </div>
        <ul className="lc-legend" aria-hidden="true"><li className="dot"><i />Working day</li><li className="mid"><i />Every run</li><li className="mark"><i />Run in place {place}</li><li className="ink"><i />Nine-question tree</li></ul>
        <p className="nn-score" aria-live="polite">Average miss, year after <b>{fmt(r.after, 1)}</b>% of demand</p>
        <figcaption className="sr-only">The working days with 150 networks drawn through them, from minus 8 to 24 °C. Where there are days they nearly all agree. Below the coldest day, at minus 2.4 °C, they fan out, and at minus 8 °C they say anything from 37.6 to 47.4 GW. The nine-question tree stays flat at 37.9 GW.</figcaption>
      </figure>
    </Box>
  );
}
