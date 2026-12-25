import { useEffect, useRef, useState } from "react";
import { useSize } from "../../lib/useSize";
import Box from "../Box";
import { Beast, Chip, LOOK, paint, Piece, Splash, Squares, Tank } from "./Parts";
import { ARMY, canDrop, count, deal, DEEP, drop, HEALTH, LESSONS, lifted, MOVES, ROWS, strike, tick, type News, type Piece as Unit, type Rows } from "./rules";

const NAME = ["circle", "square", "triangle"], UP = "Tap a row to lift the unit at its back.";
const points = (n: number) => (n === 1 ? "1 point" : `${n} points`), turns = (n: number) => (n === 1 ? "1 turn" : `${n} turns`);
const call = (p: Unit) => (p.big ? "elite " : "") + NAME[p.kind];
const inRow = (r: Unit[]) => r.map((p) => (p.state === "attack" ? `${NAME[p.kind]} attack, ${p.power} damage, ${turns(p.left)} left` : p.state === "wall" ? `wall, ${p.health} health` : call(p))).join(", ") || "empty";

interface State {
  rows: Rows; moves: number; mine: number; theirs: number; say: string;
  /** The row whose back unit is in the air, attacks on their way across, the enemy's on its way back and what it is knocking out, front first. */
  held: number | null; flying: number[]; shot: boolean; lost: number[]; busy: boolean;
  /** Counts hits on each side, so each one plays afresh, and what the last one did. */
  hit: number; hurt: number; did: number; took: number;
}
const fresh = (k: number): State => ({ rows: deal(LESSONS[k].rows), moves: MOVES, mine: HEALTH, theirs: HEALTH, say: `${LESSONS[k].goal} ${UP}`, held: null, flying: [], shot: false, lost: [], busy: false, hit: 0, hurt: 0, did: 0, took: 0 });

/** What a move made, in words, and what to do next. */
function told(rows: Rows, news: News[], moves: number, goal: string): string {
  const said = [...new Set(news.map((n) => {
    const p = rows.flat().find((q) => q.id === n.id);
    if (n.type === "wall") return `A wall with ${ARMY.wall} health in each row${news.some((q) => q.type !== "wall") ? "" : ", which moves to the front"}.`;
    return p ? `${n.type === "elite" ? "An elite" : "A"} ${NAME[p.kind]} attack: ${points(p.start)} of damage now, ${p.full} when it lands in ${turns(p.left)}.` : "";
  }))].filter(Boolean);
  return [...said, moves > 0 ? `${moves === 1 ? "1 move" : `${moves} moves`} left${said.length > 1 ? "." : said.length ? ", or press End turn." : `. ${goal}`}` : "That was your last move."].join(" ");
}

/** A board to try SQUAD's four kinds of move on, by the game's own rules. */
export default function Practice() {
  const [box, { w }] = useSize<HTMLDivElement>();
  const [k, pick] = useState(0), [s, setState] = useState(() => fresh(0));
  const now = useRef(s), run = useRef(0);
  const set = (v: Partial<State>) => { now.current = { ...now.current, ...v }; setState(now.current); };
  useEffect(() => () => { run.current++; }, []);
  /** Wait, and say whether this is still the same go. */
  const wait = async (ms: number) => { const me = run.current; await new Promise((r) => setTimeout(r, ms)); return me === run.current; };
  /** Wait long enough to read the line above the board, at four words a second. */
  const read = () => wait(Math.min(4000, Math.max(1100, now.current.say.split(" ").length * 250)));

  const start = (n = k) => { run.current++; pick(n); set(fresh(n)); };
  const over = s.theirs === 0 || s.mine === 0, shot = LESSONS[k].shot;

  const move = async (from: number, to: number) => {
    const { rows } = now.current, next = rows.map((r) => [...r]);
    next[to].push(next[from].pop()!);
    set({ rows: next, held: null, busy: true });
    if (!(await wait(300))) return;
    const made = drop(rows, from, to), moves = now.current.moves - 1 + Math.max(0, made.made - 1);
    set({ rows: made.rows, moves, busy: false, say: told(made.rows, made.news, moves, LESSONS[k].goal) });
    if (moves > 0) return;
    set({ busy: true });
    if (await read()) await end();
  };

  const end = async () => {
    set({ held: null, busy: true });
    const before = now.current, after = tick(before.rows), hits = after.news.flatMap((n) => (n.type === "hit" ? [n] : []));
    const left = after.rows.flat().filter((p) => p.state === "attack");
    set({ rows: count(before.rows), say: hits.length ? (hits.length > 1 ? "Your attacks fire." : "Your attack fires.") : left.length ? `${turns(Math.min(...left.map((p) => p.left)))} until your ${left.length > 1 ? "first attack" : "attack"} lands.` : shot ? `The enemy attacks row ${shot.row + 1}.` : "Nothing of yours is counting down." });
    if (!(await (shot && !hits.length ? read() : wait(620)))) return;
    if (hits.length) {
      set({ flying: hits.map((h) => h.id) });
      if (!(await wait(300))) return;
      const theirs = Math.max(0, before.theirs - after.damage);
      const how = hits.length > 1 ? (hits[0].linked > 1 ? `Linked, they hit for ${hits.map((h) => h.power).join(" and ")}: ${points(after.damage)} of damage in all.` : `They land for ${hits.map((h) => h.power).join(" and ")}: ${points(after.damage)} of damage in all.`) : `It lands for ${points(after.damage)} of damage.`;
      set({ rows: after.rows, flying: [], theirs, hit: before.hit + 1, did: after.damage, say: `${how} ${theirs ? `The enemy has ${theirs} health left.` : `The enemy only had ${before.theirs}, so you win.`}` });
      if (!theirs) { set({ busy: false }); return; }
      if (!(await (shot ? read() : wait(900)))) return;
    }
    if (shot) {
      set({ shot: true });
      if (!(await wait(340))) return;
      const o = strike(now.current.rows, shot.row, shot.power), mine = Math.max(0, now.current.mine - o.through);
      set({ lost: o.lost, shot: false, mine, hurt: now.current.hurt + 1, took: o.through, say: `The enemy hits row ${shot.row + 1} for ${shot.power}. ${o.walls ? `Your wall takes ${o.walls}` : "There's no wall in the way"}${o.units ? `, the units ${o.walls ? "behind it " : ""}take ${o.units}` : ""} and ${o.through ? `${o.through} reaches you` : "nothing reaches you"}.${mine ? "" : " You have no health left. Press Start again."}` });
      if (!(await wait(160 * o.lost.length + 120))) return;
      set({ rows: o.rows, lost: [], busy: mine > 0 });
      if (!mine || !(await wait(700))) return;
    }
    set({ moves: MOVES, busy: false });
  };

  const tap = (row: number) => {
    const { rows, held, busy } = now.current, up = lifted(rows, row);
    if (busy || over) return;
    if (held === null) set(up ? { held: row, say: `You've lifted the ${call(up)} from row ${row + 1}. Tap the row to drop it on.` } : { say: rows[row].length ? "Attacks and walls can't be lifted." : "There's nothing in that row to lift." });
    else if (held === row) set({ held: null, say: `${LESSONS[k].goal} ${UP}` });
    else if (canDrop(rows, held, row)) void move(held, row);
    else set({ say: `Row ${row + 1} is full.` });
  };

  const show = async () => {
    start();
    const me = run.current;
    set({ busy: true });
    if (!(await wait(500))) return;
    for (const [from, to] of LESSONS[k].moves) {
      set({ held: from, say: `Lift the ${call(lifted(now.current.rows, from)!)} from row ${from + 1} and drop it on row ${to + 1}.` });
      if (!(await read())) return;
      await move(from, to);
      if (me !== run.current) return;
      set({ busy: true, say: now.current.say.replace(", or press End turn", "") });   // the button is off while this plays
      if (!(await read())) return;
    }
    // then turn after turn until something lands, so the reader sees what the moves were for
    for (;;) {
      await end();
      if (me !== run.current || now.current.hit || now.current.hurt) return;
      set({ busy: true });
      if (!(await read())) return;
    }
  };

  const wide = w > 560, tube = wide ? 34 : 20, body = wide ? 116 : 34, gap = wide ? 92 : 24, side = tube + (wide ? 16 : 12);
  const c = Math.min(60, (w - side * 2 - body - gap - 4) / DEEP), d = Math.max(44, c), W = side * 2 + DEEP * c + gap + body, H = ROWS * d, x0 = (w - W) / 2 + side, foe = DEEP * c + gap;
  const lift = s.held === null ? undefined : lifted(s.rows, s.held);
  return (
    <Box title="Practice board for the four kinds of move">
      <div className="sq-acts mid top">
        {LESSONS.map((l, i) => <button type="button" key={l.name} className={i === k ? "chip on" : "chip"} aria-pressed={i === k} onClick={() => start(i)}>{l.name}</button>)}
      </div>
      <p className="sq-say" aria-live="polite">{s.say}</p>
      <div ref={box} className="sq-table" style={{ height: H + 12 }}>
        {w > 0 && <>
          <svg className="sq-svg" width={w} height={H + 12} aria-hidden="true"><g transform={`translate(${x0} 6)`}>
            <g transform={`translate(${-side} 0)`}><Tank w={tube} h={H} value={s.mine} of={HEALTH} /></g>
            <Squares w={DEEP} h={ROWS} c={c} d={d} />
            {shot && !over && <g transform={`translate(0 ${shot.row * d})`}><rect className="sq-due" x={2} y={2} width={DEEP * c - 4} height={d - 4} /></g>}
            {lift && s.rows.map((r, i) => canDrop(s.rows, s.held!, i) && <rect key={i} className="sq-slot" x={r.reduce((n, p) => n + p.len, 0) * -c + (DEEP - lift.len) * c + 3} y={i * d + (d - c) / 2 + 3} width={lift.len * c - 6} height={c - 6} rx={3} />)}
            {s.rows.flatMap((r, i) => {
              let depth = 0;
              return r.map((p) => {
                const len = p.len, x = (DEEP - depth - len) * c, up = p === lift, off = s.flying.includes(p.id);
                depth += len;
                const attack = p.state === "attack" ? { power: p.power, left: Math.max(0, p.left), fill: 0.34 + 0.56 * Math.min(1, (p.total - p.left) / (p.total - 1)) } : undefined;
                return (
                  <g key={`${p.id}-${p.len}`} className={off ? "sq-go off" : "sq-go"} style={{ transform: `translate(${off ? foe + Math.min(len * c * 0.4, body * 0.8) - len * c : x}px, ${i * d + (d - c) / 2 - (up ? 7 : 0)}px)` }}>
                    <g className={s.lost.includes(p.id) ? "sq-lost" : undefined} style={{ animationDelay: `${s.lost.indexOf(p.id) * 0.16}s` }}><Piece key={p.state} kind={p.kind} big={p.big} w={len * c} h={c} c={c} attack={attack} wall={p.state === "wall" ? p.health / ARMY.thickest : undefined} /></g>
                  </g>
                );
              });
            })}
            {shot && <rect className={s.shot ? "sq-shot go" : "sq-shot"} style={{ transform: `translate(${s.shot ? (DEEP - 0.5) * c : foe}px, ${shot.row * d + (d - c * 0.5) / 2}px)` }} width={c * 0.7} height={c * 0.5} rx={4} fill={paint(LOOK, "theirs")} stroke={LOOK.line} strokeWidth={1.5} />}
            <g key={`f${s.hit}`} className={s.hit ? "sq-jolt" : undefined}><g transform={`translate(${foe} 0)`}><Beast w={body} h={H} out={!s.theirs} /></g></g>
            <g transform={`translate(${foe + body + side - tube} 0)`}><Tank w={tube} h={H} value={s.theirs} of={HEALTH} foe /></g>
            {shot && !over && !s.shot && <Chip x={wide ? DEEP * c + 5 + (gap - 5) / 2 : tube / 2 - side} y={(shot.row + 0.5) * d} size={wide ? 24 : 20} text={`−${shot.power}`} dark />}
            {s.hit > 0 && <g key={`h${s.hit}`}><Splash x={foe} y={H / 2} r={wide ? 74 : 40} ink={paint(LOOK, "yours")} /><text className="sq-did" x={foe + body / 2} y={H * 0.2} textAnchor="middle" style={{ fill: LOOK.light }}>−{s.did}</text></g>}
            {s.hurt > 0 && shot && <Splash key={`o${s.hurt}`} x={DEEP * c - c * 0.4} y={(shot.row + 0.5) * d} r={wide ? 44 : 30} ink={paint(LOOK, "theirs")} n={9} />}
          </g></svg>
          {s.rows.map((r, i) => (
            <button type="button" key={i} className="sq-row" style={{ left: x0 - 4, top: 6 + i * d, width: DEEP * c + 8, height: d }} aria-pressed={s.held === i} aria-disabled={s.busy || over}
              aria-label={`Row ${i + 1}: ${inRow(r)}. ${lift && s.held !== i ? (canDrop(s.rows, s.held!, i) ? `Drop the ${call(lift)} here` : "Full") : s.held === i ? "Put it back" : lifted(s.rows, i) ? `Lift the ${call(lifted(s.rows, i)!)}` : "Nothing to lift"}.`} onClick={() => tap(i)} />
          ))}
        </>}
      </div>
      <p className="sq-moves"><span>Moves left</span>{Array.from({ length: Math.max(MOVES, s.moves) }, (_, i) => <i key={i} className={i < s.moves ? "on" : undefined} />)}<span className="sr-only">{s.moves}</span></p>
      <div className="sq-acts mid">
        <button type="button" className="chip" aria-disabled={s.busy || over} onClick={() => { if (!s.busy && !over) { run.current++; void end(); } }}>End turn</button>
        <button type="button" className="chip" onClick={() => void show()}>Show me the moves</button>
        <button type="button" className="chip" onClick={() => start()}>Start again</button>
      </div>
    </Box>
  );
}
