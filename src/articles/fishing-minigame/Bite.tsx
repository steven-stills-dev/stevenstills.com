import { useRef, useState } from "react";
import Box from "../../components/Box";
import Slider from "../../components/charts/Slider";
import Lake, { begin, type LakeHandle } from "../../components/fishman/Lake";
import { NORMAL } from "../../lib/fishman/rules/fishing";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import { times } from "./facts";

const LAB = 231, MOST = 1600, KEEP = 10;

/** Waiting for a bite and pressing in time, with each of the reader's presses measured against the time allowed. */
export default function Bite() {
  const [box, { w }] = useSize<HTMLDivElement>(), lake = useRef<LakeHandle>(null), bit = useRef(0);
  const [time, setTime] = useState(NORMAL.hookWindow * 1000), [tries, setTries] = useState<number[]>([]), [soon, setSoon] = useState(0);
  // a miss is noted as the time that ran out, below nought
  const note = (ms: number) => setTries((all) => [...all, ms].slice(-KEEP));
  // the scale ends where the slider's thumb does, which is 16 pixels wide
  const X = (ms: number) => 8 + (ms / MOST) * (w - 16), y = 34, hit = tries.filter((v) => v > 0), last = tries[tries.length - 1];
  const mean = hit.length ? hit.reduce((a, b) => a + b, 0) / hit.length : 0;
  return (
    <Box title="Time you take to press after a bite" sub="ms" alt={`The lake, with a scale from 0 to ${fmt(MOST)} milliseconds under it. The time allowed runs to ${fmt(time)} milliseconds, the average adult in a lab is marked at ${LAB}, and each of your presses is a dot.`}>
      <Lake handle={lake} make={() => begin("ready", { t: { ...NORMAL, hookWindow: time / 1000 }, fish: "perch" })} tall={() => 300}
        on={(ev) => {
          if (ev === "bite") bit.current = performance.now();
          if (ev === "early") setSoon((n) => n + 1);
          if (ev === "missed") note(-time);
          // the answer is all this picture wants, so the fight never starts
          if (ev === "hooked") { note(Math.round((performance.now() - bit.current) / 10) * 10); lake.current!.again(); }
        }} />
      <div ref={box} className="fm-strip">
        {w > 0 && (
          <svg className="sq-svg" width={w} height={74} aria-hidden="true">
            <rect className="fm-lane" x={X(0)} y={y - 16} width={X(MOST) - X(0)} height={32} rx={2} />
            <rect className="fm-open" x={X(0)} y={y - 16} width={X(Math.min(MOST, time)) - X(0)} height={32} rx={2} />
            <path className="sq-line fm-lab" d={`M${X(LAB)} ${y - 18}V${y + 16}`} />
            <text x={X(LAB)} y={9} textAnchor={w < 620 ? "start" : "middle"} dx={w < 620 ? -14 : 0}>{w < 620 ? `Lab average, ${LAB} ms` : `Average adult in a lab, ${LAB} ms`}</text>
            {hit.map((v, i) => <circle key={i} className={v === last && i === hit.length - 1 ? "fm-dot on" : "fm-dot"} cx={X(Math.min(MOST, v))} cy={y} r={6} />)}
            {(w < 300 ? [0, 800, 1600] : [0, 400, 800, 1200, 1600]).map((v) => <text key={v} x={X(v)} y={y + 34} textAnchor={v === 0 ? "start" : v === MOST ? "end" : "middle"}>{fmt(v)}</text>)}
          </svg>
        )}
      </div>
      <Slider label="Time allowed" min={0} max={MOST} step={50} unit="ms" value={time} onChange={(n) => { const v = Math.max(200, Math.min(1500, n)); setTime(v); const s = lake.current!.session; s.t = { ...s.t, hookWindow: v / 1000 }; }} />
      <p className="sq-say" aria-live="polite">{!tries.length && !soon ? "Cast, wait for the float to go under, then press." : [last === undefined ? "" : last < 0 ? `Missed: the ${fmt(-last)} ms ran out.` : `That took you ${fmt(last)} ms.`, hit.length > 1 ? `Your last ${hit.length} average ${fmt(mean)} ms.` : "", soon ? `Too soon ${times(soon)}.` : ""].filter(Boolean).join(" ")}</p>
    </Box>
  );
}
