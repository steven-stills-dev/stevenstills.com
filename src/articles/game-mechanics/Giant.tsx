import { useState } from "react";
import Box from "../../components/Box";
import { corner, LOOK, paint } from "../../components/squad/Parts";
import { useSize } from "../../lib/useSize";
import data from "./data.json";

const ROW: Record<string, string> = { move: "Walk", summon: "Call sheep", walls: "Break walls", big: "Boulder" };
const MOVES = data.giant, LAST = 14, SHEEP = { start: 4, call: 2, most: 8 };
type Go = { row: number; from: number; to: number };

/** Which of its moves the Giant can pick. It only goes for a wall in front of it, and never calls more sheep than it can hold. */
const open = (wall: boolean, sheep: number) => MOVES.map((m) => (m.kind === "walls" && !wall ? 0 : m.kind === "summon" && sheep >= SHEEP.most ? 0 : m.weight));
/** One run of moves, each picked at random by weight as the last one lands. */
function deal(wall: boolean): Go[] {
  const out: Go[] = [];
  for (let at = 0, sheep = SHEEP.start, fell = false; at < LAST; ) {
    const odds = open(wall && !fell, sheep);   // one break clears every wall, so it never comes twice running
    let roll = Math.random() * odds.reduce((a, b) => a + b), row = 0;
    while ((roll -= odds[row]) > 0 && row < 3) row++;
    const m = MOVES[row], to = at + (at ? m.turns : m.first);
    out.push({ row, from: at, to });
    if (m.kind === "summon") sheep += SHEEP.call;
    fell = m.kind === "walls";
    at = to;
  }
  return out;
}
/** A run with the boulder in it, so the first one on the page shows what all the warning is for. */
const first = () => { for (;;) { const run = deal(true); if (run.some((g) => MOVES[g.row].kind === "big" && g.to <= LAST - 2) && new Set(run.map((g) => g.row)).size === 4) return run; } };

/** Fourteen turns of the Giant's moves: each counts down and lands before the next is picked. */
export default function Giant() {
  const [box, { w }] = useSize<HTMLDivElement>();
  const [wall, setWall] = useState(true), [run, setRun] = useState(first), [k, setK] = useState(0);
  const again = (on: boolean) => { setWall(on); setRun(deal(on)); setK(k + 1); };
  const wide = w > 560, left = wide ? 108 : 86, right = wide ? 74 : 40, c = (w - left - right) / LAST, h = wide ? 46 : 42, H = 4 * h + 30;
  const odds = open(wall, 0), all = odds.reduce((a, b) => a + b);
  return (
    <Box title="The Giant's moves over 14 turns" sub="chance, %">
      <div ref={box}>
        {w > 0 && (
          <svg className="sq-svg" width={w} height={H} aria-hidden="true">
            {MOVES.map((m, i) => (
              <g key={m.kind} transform={`translate(0 ${i * h})`} className={odds[i] ? undefined : "sq-off"}>
                <text x={0} y={h / 2 + 5} className="sq-name">{ROW[m.kind]}</text>
                <rect x={left} y={3} width={LAST * c} height={h - 6} rx={3} className="sq-lane" />
                <text x={w} y={h / 2 + 5} textAnchor="end" className="sq-name">{Math.round((odds[i] / all) * 100)}%</text>
              </g>
            ))}
            <path className="sq-lines" d={Array.from({ length: LAST - 1 }, (_, i) => `M${left + (i + 1) * c} 3V${4 * h - 3}`).join("")} />
            {Array.from({ length: LAST }, (_, i) => (wide || i % (c < 12 ? 3 : 2) === 0) && <text key={i} x={left + (i + 0.5) * c} y={4 * h + 17} textAnchor="middle">{i + 1}</text>)}
            <text x={0} y={4 * h + 17}>Turn</text>
            <g key={k}>{run.map((g, i) => {
              const big = MOVES[g.row].kind === "big", x = left + g.from * c, wide1 = (Math.min(g.to, LAST) - g.from) * c, y = g.row * h + 9, tall = h - 18, s = Math.min(c, tall);
              return (
                <g key={i} className="sq-turns" style={{ animationDelay: `${g.from * 0.06}s`, transformOrigin: `${x}px 0px` }}>
                  <rect x={x + 1} y={y} width={wide1 - 2} height={tall} rx={corner(60)} fill={big ? paint(LOOK, "theirs") : LOOK.units[1]} fillOpacity={big ? 1 : 0.55} stroke={LOOK.line} strokeWidth={1.5} />
                  {g.to <= LAST && <circle cx={x + wide1 - c / 2} cy={y + tall / 2} r={s * 0.3} fill={LOOK.page} stroke={LOOK.line} strokeWidth={1.5} />}
                </g>
              );
            })}</g>
          </svg>
        )}
      </div>
      <p className="sq-key"><span><i />Turns counting down to a move</span><span><i className="dot" />Turn the move happens</span></p>
      <div className="sq-acts mid">
        <button type="button" className="chip" onClick={() => again(wall)}>Show another 14 turns</button>
        <button type="button" className={wall ? "chip on" : "chip"} aria-pressed={wall} onClick={() => again(!wall)}>Wall in front of the Giant</button>
      </div>
      <p className="sr-only" aria-live="polite">{run.filter((g) => g.to <= LAST).map((g) => `Turn ${g.to}, ${ROW[MOVES[g.row].kind].toLowerCase()}`).join(". ")}.</p>
      <p className="sr-only">Four rows, one for each of the Giant's moves, over fourteen turns. It makes one move at a time, and each counts down and lands before the next is picked at random. The boulder takes longest, at {data.warning} turns. Without a wall in front of the Giant, Break walls never comes up, and it never comes up twice running. The chance of each: {MOVES.map((m, i) => `${ROW[m.kind].toLowerCase()} ${Math.round((odds[i] / all) * 100)}%`).join(", ")}.</p>
    </Box>
  );
}
