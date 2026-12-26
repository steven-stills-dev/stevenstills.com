import { useState } from "react";
import Box from "../../components/Box";
import { Range } from "../../components/charts/Slider";
import Fish from "../../components/fishman/Fish";
import { kind } from "../../components/fishman/Lake";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import data from "./data.json";

const { states, ends, log } = data.trip;
/** One block for each cast: from its first press to its result, and to the next one. */
const CASTS = log.map((e, i) => {
  const charge = states.filter((s) => s.state === "charge")[i].from, done = states.filter((s) => s.state === "caught" || s.state === "lost")[i].from;
  return { ...e, from: charge, done, until: states.filter((s) => s.state === "charge")[i + 1]?.from ?? ends };
});
const BAIT = 8, END = Math.ceil(ends);

/** A real trip of three casts. Pull the plug at any moment and see what the save file would hold. */
export default function Saving() {
  const [box, { w }] = useSize<HTMLDivElement>(), [at, setAt] = useState(33), [each, setEach] = useState(true);
  // the plug stands over the slider's thumb, which is 16 pixels wide
  const X = (t: number) => 8 + (t / END) * (w - 16), over = at >= ends, mid = Math.max(92, Math.min(w - 92, X(at)));
  const kept = each || over ? CASTS.filter((c) => at >= c.done) : [], spent = each ? CASTS.filter((c) => at >= c.from).length : over ? CASTS.length : 0;
  const fish = kept.flatMap((c) => (c.fish ? [c] : [])), gone = CASTS.filter((c) => c.fish && at >= c.done && !kept.includes(c)), points = fish.reduce((a, c) => a + c.points, 0);
  return (
    <Box title="Saving each fish as it's caught">
      <div className="sq-acts fm-ways">{["Save at every step", "Save once, at the end"].map((name, i) => <button type="button" key={name} className={each === !i ? "chip on" : "chip"} aria-pressed={each === !i} onClick={() => setEach(!i)}>{name}</button>)}</div>
      <div ref={box}>
        {w > 0 && (
          <svg className="sq-svg" width={w} height={136} aria-hidden="true">
            {CASTS.map((c, i) => (
              <g key={i} className={at < c.from ? "fm-later" : undefined}>
                <rect className="fm-cast" x={X(c.from)} y={52} width={X(c.done) - X(c.from)} height={40} rx={2} />
                <text className="fm-n" x={X(c.from)} y={44}>{`Cast ${i + 1}`}</text>
                {c.fish && <foreignObject x={Math.min(w - 64, X(c.done) - 32)} y={-2} width={64} height={46} className={kept.includes(c) ? undefined : "fm-later"}><Fish id={c.fish} w={64} /></foreignObject>}
              </g>
            ))}
            <path className="sq-line" d={`M0 102H${w}`} />
            {[0, 10, 20, 30, 40].map((t) => t <= END && Math.abs(X(t) - mid) > 104 && <text key={t} x={X(t)} y={124} textAnchor={t ? "middle" : "start"} dx={t ? 0 : -8}>{t}</text>)}
            {/* the plug's own time takes the place of any number it would cover */}
            <path className="fm-plug" d={`M${X(at)} 52V108`} />
            <text className="fm-n" x={mid} y={124} textAnchor="middle">{`Plug pulled at ${fmt(at, 1)} seconds`}</text>
          </svg>
        )}
      </div>
      <Range min={0} max={END} step={0.5} value={at} onChange={setAt} aria-label="When the plug is pulled" aria-valuetext={`${fmt(at, 1)} seconds`} />
      <dl className="fm-save">
        <div><dt>Bait left</dt><dd>{BAIT - spent}</dd></div>
        <div><dt>Fish kept</dt><dd>{fish.length ? fish.map((c) => kind(c.fish!).name).join(", ") : "None"}</dd></div>
        <div><dt>Points</dt><dd>{points}</dd></div>
        <div><dt>Caught, not saved</dt><dd>{gone.length ? gone.map((c) => kind(c.fish!).name).join(", ") : "None"}</dd></div>
      </dl>
      <p className="sr-only" aria-live="polite">{`${BAIT - spent} bait left, ${fish.length} fish kept, ${points} points, ${gone.length} fish caught but not saved.`}</p>
    </Box>
  );
}
