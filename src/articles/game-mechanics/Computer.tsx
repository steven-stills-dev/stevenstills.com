import { useState } from "react";
import Box from "../../components/Box";
import Quant from "../../components/charts/Quant";
import Slider from "../../components/charts/Slider";
import { Body, DEEP, Side, Squares } from "../../components/squad/Parts";
import type { Unit } from "../../components/squad/units";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import data from "./data.json";

/** The reader's side's chance of losing, setting by setting, with one picked out by a slider. */
function Odds({ title, label, unit, axis, at, lost, usual, step, what, alt }: { title: string; label: string; unit: string; axis: string; at: number[]; lost: number[]; usual: number; step: number; what: "duels" | "fights"; alt: string }) {
  const [v, set] = useState(usual), y = (x: number) => lost[at.indexOf(x)], says = (x: number) => (unit === "%" ? `${x}%` : `${x} ${x === 1 ? "turn" : "turns"}`);
  const range = (p: number) => (p ? `±${fmt(196 * Math.sqrt(((p / 100) * (1 - p / 100)) / data.fights), 1)}%` : "under 1%");
  return (
    <Box title={title} sub="%">
      <Slider label={label} min={at[0]} max={at[at.length - 1]} step={step} value={v} onChange={set} unit={unit === "%" ? "%" : v === 1 ? "turn" : "turns"} />
      <Quant h={330} foot={`${fmt(data.fights)} simulated ${what} at each setting, with a computer playing your side too.`} alt={alt} tip={says}
        x={{ min: at[0] - step * 0.5, max: at[at.length - 1] + step * 0.5, step: unit === "%" ? 20 : 1, minor: unit === "%" ? 2 : 1, title: axis, unit }}
        panels={[{
          y: { min: 0, max: 100, step: 20, minor: 2, title: `Chance of losing the ${what.slice(0, -1)}, %`, unit: "%", digits: 0 },
          series: [{ name: "Every setting tested", tone: "ink", pts: at.map((x, i) => [x, lost[i]]), r: 3 }, { name: "Your setting", line: false, tone: "mark", r: 6.5, pts: [[v, y(v)]] }],
          rules: [{ x: usual, text: "In SQUAD", low: y(usual) > 40, end: usual > at[Math.floor(at.length / 2)] }],
          notes: [{ x: v, y: y(v), text: `${y(v)}%`, dx: 16, dy: y(v) > 84 ? -10 : -22 }],
          table: { at: "tr", head: ["", "Your setting", "In SQUAD"], rows: [[label, says(v), says(usual)], ["Chance of losing", `${y(v)}%`, `${y(usual)}%`], ["Margin of error", range(y(v)), range(y(usual))]] },
        }]} />
    </Box>
  );
}

const TURNS = data.warnings.map((_, i) => i + 1), SHARE = data.random.map((_, i) => i * 10);
export const Notice = () => (
  <Odds title="Chance of losing to the Giant, by boulder countdown" label="Boulder countdown" unit="turns" axis="Boulder countdown, turns" at={TURNS} lost={data.warnings} usual={data.usual.warning} step={1} what="fights"
    alt={`A line showing your side's chance of losing to the Giant, falling from ${data.warnings[0]}% when its boulder lands after one turn to ${data.warnings[7]}% when it takes eight. In SQUAD it takes ${data.warning}, and the chance is ${data.warnings[data.warning - 1]}%.`} />
);
export const Mistakes = () => (
  <Odds title="Chance of losing a duel, by how often the enemy moves at random" label="Random moves" unit="%" axis="Enemy moves made at random, %" at={SHARE} lost={data.random} usual={data.usual.random * 10} step={10} what="duels"
    alt={`A line showing your side's chance of losing a duel, falling from ${data.random[0]}% when the enemy never plays at random to ${data.random[5]}% when half its moves are random and 0% when they all are. In SQUAD a tenth are random and the chance is ${data.random[1]}%.`} />
);

const PICKS = data.picks as unknown as { units: [number, number, string][]; moves: [from: number, to: number, attack: number, wall: number, pair: number][] }[];
const KINDS = ["Start an attack", "Build a wall", "Pair two shapes"], DOES = ["starts an attack", "builds a wall", "puts two of a shape together"];

/** One of the enemy's boards, what its best attack, wall and pair are worth, and the move it goes for. */
export function Scores() {
  const [box, { w }] = useSize<HTMLDivElement>();
  const [n, setN] = useState(0), [attack, setAttack] = useState(data.scores.attack), [wall, setWall] = useState(data.scores.wall);
  const { units, moves } = PICKS[n], worth = (m: number[]) => m[2] * attack + m[3] * wall + m[4] * data.scores.pair;
  // the first of the highest, as the game picks when nothing is left to chance
  const best = (list: typeof moves) => list.reduce<(typeof moves)[number] | undefined>((a, m) => (!a || worth(m) > worth(a) ? m : a), undefined);
  const groups = [moves.filter((m) => m[2]), moves.filter((m) => m[3] && !m[2]), moves.filter((m) => m[4] && !m[3])].map(best), pick = best(moves)!, won = pick[2] ? 0 : pick[3] ? 1 : 2;
  const [from, to] = pick, depth = (lane: number) => units.filter((u) => u[0] === lane).length, d0 = depth(from) - 1, d1 = depth(to), kind = Number(units.find((u) => u[0] === from && u[1] === d0)![2]);
  const like = (lane: number, d: number) => (lane === to && d === d1) || (!(lane === from && d === d0) && units.some((u) => u[0] === lane && u[1] === d && Number(u[2]) === kind));
  let a = to, b = to;
  if (won === 1) { while (like(a - 1, d1)) a--; while (like(b + 1, d1)) b++; }
  const back = won === 0 ? 2 : won === 2 ? 1 : 0;
  const wide = w > 640, room = wide ? Math.min(380, w * 0.46) : w, c = Math.min(46, (room - 12) / 8), at = (lane: number, d: number) => [(lane + 0.5) * c, (DEEP - 0.5 - d) * c];
  const [x0, y0] = at(from, d0), [x1, y1] = at(to, d1), side = Math.sign(x1 - x0), tip = y1 - c * 0.52;
  const between = Math.max(0, ...Array.from({ length: Math.abs(to - from) - 1 }, (_, i) => depth(from + side * (i + 1))));
  const top = Math.max(-c * 0.4, Math.min((DEEP - between - 0.35) * c, tip - c * 0.75, y0 - c)), r = Math.min(c * 0.6, Math.abs(x1 - x0) / 2, tip - top - c * 0.1);
  const hop = `M${x0} ${y0}V${top + r}Q${x0} ${top} ${x0 + side * r} ${top}H${x1 - side * r}Q${x1} ${top} ${x1} ${top + r}V${tip}M${x1 - 5} ${tip - 7}l5 7l5 -7`;
  return (
    <Box title="How the computer scores its next move" sub="points">
      <div ref={box} className={wide ? "sq-pick wide" : "sq-pick"}>
        {w > 0 && <>
          <svg className="sq-svg" width={room} height={(DEEP + 0.4) * c + 12} aria-hidden="true"><g transform={`translate(${(room - 8 * c) / 2} ${c * 0.4 + 6})`}>
            <Squares w={8} h={DEEP} c={c} foe />
            <Side units={units.filter((u) => !(u[0] === from && u[1] === d0)).map(([l, d, k]): Unit => [l, d, 1, 1, k])} c={c} y={0} foe />
            <rect className="sq-slot" x={x0 - c / 2 + 3} y={y0 - c / 2 + 3} width={c - 6} height={c - 6} rx={3} />
            <g key={`${n}${from}${to}`} className="sq-fade">
              <rect className="sq-found" x={a * c} y={(DEEP - 1 - d1) * c} width={(b - a + 1) * c} height={(back + 1) * c} rx={4} />
              <Body kind={kind} x={x1} y={y1} w={c * 0.86} h={c * 0.86} />
              <path className="sq-hop" d={hop} />
            </g>
          </g></svg>
          <div>
            <div className="sq-acts">
              <button type="button" className="chip" onClick={() => setN((n + 1) % PICKS.length)}>Show another board</button>
              <button type="button" className="chip" aria-disabled={attack === data.scores.attack && wall === data.scores.wall} onClick={() => { setAttack(data.scores.attack); setWall(data.scores.wall); }}>Reset to SQUAD's scores</button>
            </div>
            <Slider label="Score for an attack" min={0} max={20} value={attack} onChange={setAttack} unit={attack === 1 ? "point" : "points"} />
            <Slider label="Score for a wall" min={0} max={20} value={wall} onChange={setWall} unit={wall === 1 ? "point" : "points"} />
            <p className="sq-aside">Putting two of a shape together adds {data.scores.pair} point.</p>
            <dl className="sq-worth">{groups.map((m, i) => m && <div key={KINDS[i]} className={i === won ? "on" : undefined}><dt>{KINDS[i]}</dt><dd><i style={{ width: `${(worth(m) / 27) * 100}%` }} />{worth(m)}</dd></div>)}</dl>
            <p className="sq-say left" aria-live="polite">The enemy moves a {["circle", "square", "triangle"][kind]} from column {from + 1} to column {to + 1} and {DOES[won]}.</p>
          </div>
        </>}
      </div>
      <p className="sr-only">One of the enemy's boards, eight columns wide, with the move it would make and the score of its best attack, its best wall and its best pair. Raising what a wall is worth above what an attack is worth makes it build instead.</p>
    </Box>
  );
}
