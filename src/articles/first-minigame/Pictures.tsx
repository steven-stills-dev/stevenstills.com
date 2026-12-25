import { useRef, useState } from "react";
import Box from "../../components/Box";
import Slider from "../../components/charts/Slider";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import Pour, { type PourHandle } from "./Stage";
import { allowed, FLOW, LINE, off, THICK, type Look } from "./scene";

/** Seconds of holding that bring the drink to the middle of the line. */
const reach = (width: number) => ((LINE / FLOW) * width).toFixed(1);

/** Picture 1: the game as flat rectangles, a line and a button. */
export const Plain = () => <Box title="The pouring game with no artwork" alt={`A tap over a glass with a line ${LINE * 100}% of the way up. The drink rises while the button is held and reaches the line after ${reach(1)} seconds. Letting go within ${Math.round(allowed({ width: 1, line: THICK }) / 2)} milliseconds of that, early or late, is a hit.`}><Pour look="plain" robot={0} /></Box>;

const KEEP = 10, SIDE = 400;

/** Picture 2: the width of the glass and the thickness of the line, and what they do to the time there is to let go. */
export function Difficulty() {
  const [box, { w }] = useSize<HTMLDivElement>(), pour = useRef<PourHandle>(null);
  const [width, setWidth] = useState(1), [line, setLine] = useState(THICK), [tries, setTries] = useState<number[]>([]);
  const time = allowed({ width, line }), mid = w / 2, X = (ms: number) => mid + (Math.max(-SIDE, Math.min(SIDE, ms)) / SIDE) * (mid - 8), y = 26, last = tries[tries.length - 1];
  const live = (part: { width?: number; line?: number }) => { pour.current!.again(); Object.assign(pour.current!.bar.glasses[0], part); };
  return (
    <Box title="Time allowed to let go of the button" sub="ms" alt={`The same glass, with a scale under it that marks each drink you pour as early, late or on the line. The drink reaches the line after ${reach(width)} seconds of holding, and the time to let go is ${fmt(time)} milliseconds.`}>
      <Pour handle={pour} look="plain" widths={[width]} line={line} tall={270} robot={0} onDone={(g, _, robot) => { if (!robot) setTries((all) => [...all, Math.round(off(g))].slice(-KEEP)); }} />
      <div className="fm-two">
        <Slider label="Glass width" min={30} max={100} step={5} unit="% of the widest" value={Math.round(width * 100)} onChange={(v) => { setWidth(v / 100); live({ width: v / 100 }); }} />
        <Slider label="Line thickness" min={2} max={20} unit="% of the glass" value={Math.round(line * 100)} onChange={(v) => { setLine(v / 100); live({ line: v / 100 }); }} />
      </div>
      <p className="fm-out" aria-live="polite"><b>{`${fmt(time)} ms`}</b> to let go: the thickness of the line divided by how fast the drink rises</p>
      <div ref={box} className="fm-strip">
        {w > 0 && (
          <svg className="sq-svg" width={w} height={72} aria-hidden="true">
            <rect className="fm-lane" x={1} y={y - 16} width={w - 2} height={32} rx={2} />
            <rect className="fm-open" x={X(-time / 2)} y={y - 16} width={X(time / 2) - X(-time / 2)} height={32} />
            {tries.map((v, i) => <circle key={i} className={i === tries.length - 1 ? "fm-dot on" : "fm-dot"} cx={X(v)} cy={y} r={6} />)}
            {([[-SIDE, `${SIDE} ms early`, "start"], [0, "On the line", "middle"], [SIDE, `${SIDE} ms late`, "end"]] as const).map(([v, t, a]) => <text key={v} x={v ? (v < 0 ? 1 : w - 1) : mid} y={y + 36} textAnchor={a}>{t}</text>)}
          </svg>
        )}
      </div>
      <p className="sq-say short" aria-live="polite">{last === undefined ? "Each drink you pour is marked here, early or late." : `${last ? `You let go ${fmt(Math.abs(last))} ms ${last < 0 ? "early" : "late"}` : "You let go right in the middle"}. ${tries.length > 1 ? `${tries.filter((v) => Math.abs(v) <= time / 2).length} of your last ${tries.length} would be on this line` : `That would ${Math.abs(last) <= time / 2 ? "be on" : "miss"} this line`}.`}</p>
    </Box>
  );
}

/** One person's presses in a laboratory were spread by about this much around their own average, in milliseconds (Woods and others, 2015). */
const SPREAD = 40;
export const ROUNDS = [1, 0.85, 0.7, 0.55, 0.4];
/** The share of presses that land within so many milliseconds either side, when their spread is known. */
const within = (ms: number) => { let sum = 0; const z = ms / SPREAD, n = 400; for (let i = 0; i < n; i++) sum += Math.exp(-((((i + 0.5) / n) * z) ** 2) / 2); return (sum / n) * z * Math.sqrt(2 / Math.PI); };
export const steady = ROUNDS.map((width) => within(allowed({ width, line: THICK }) / 2));

/** Picture 3: five glasses, each narrower than the last, with the time to let go and how a steady-handed computer player gets on. */
export function Rounds() {
  const pour = useRef<PourHandle>(null), [hits, setHits] = useState<boolean[]>([]), [robot, setRobot] = useState(true), who = robot ? "The computer" : "You", done = hits.length === ROUNDS.length, got = hits.filter(Boolean).length;
  return (
    <Box title="Five rounds, each with a narrower glass">
      <Pour handle={pour} look="plain" widths={ROUNDS} tall={378} robot={SPREAD} notes={[["Time allowed to let go, ms", ROUNDS.map((width) => `${Math.round(allowed({ width, line: THICK }))}`)], ["Computer's chance of a hit, %", steady.map((v) => `${Math.round(v * 100)}`)]]}
        onStart={(computer) => { setRobot(computer); setHits([]); }} onDone={(g, i) => setHits((all) => [...all.slice(0, i), g.hit])}>
        <button type="button" className="chip" onClick={() => pour.current!.watch()}>Computer's turn</button>
      </Pour>
      <p className="sq-say" aria-live="polite">{!hits.length ? (robot ? "Watch the computer pour all five, then try to beat it." : "Let go at the line in each glass, from the widest to the narrowest.") : `${who} got ${got} of ${hits.length} on the line.${done ? ` ${robot ? "It" : "The computer"} gets all five in ${Math.round(steady.reduce((a, b) => a * b, 1) * 100)}% of its tries.${robot ? " Your turn." : ""}` : ""}`}</p>
      <p className="sr-only">{ROUNDS.map((width, i) => `Glass ${i + 1} is ${Math.round(width * 100)}% as wide as the first: ${reach(width)} seconds of holding to reach the line, ${Math.round(allowed({ width, line: THICK }))} milliseconds to let go, and the computer hits ${Math.round(steady[i] * 100)}% of the time`).join(". ")}.</p>
    </Box>
  );
}

const LOOKS: [Look, string, string][] = [["number", "Number", "Only a number: how much of the glass is full, in percent"], ["plain", "Glass", "A glass, its line and the drink, as flat shapes"], ["full", "Everything", "The glass with a surface that moves, drops that splash and, on a hit, a stop of 90 milliseconds"]];

/** Picture 4: one set of rules shown three ways. */
export function Feedback() {
  const [look, setLook] = useState<Look>("number");
  return (
    <Box title="The pouring game shown three ways" alt={`${LOOKS.find(([id]) => id === look)![2]}. The drink reaches the line after ${reach(1)} seconds of holding.`}>
      <div className="sq-acts fm-ways">{LOOKS.map(([id, name]) => <button type="button" key={id} className={id === look ? "chip on" : "chip"} aria-pressed={id === look} onClick={() => setLook(id)}>{name}</button>)}</div>
      <Pour key={look} look={look} robot={0} />
    </Box>
  );
}
