import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { useSize } from "../../lib/useSize";
import Box from "../Box";
import { End, Tool } from "./Buttons";
import { Beast, Chip, LOOK, paint, Piece, Splash, Squares, Tank, useArrival } from "./Parts";
import { advise, ARMY, canDrop, canTake, count, deal, DEEP, drop, HEALTH, LESSONS, lifted, MOVES, ROWS, strike, take, tick, used, type News, type Piece as Unit, type Rows } from "./rules";
import { outline } from "./units";

const NAME = ["circle", "square", "triangle"];
const points = (n: number) => (n === 1 ? "1 point" : `${n} points`), turns = (n: number) => (n === 1 ? "1 turn" : `${n} turns`), spare = (n: number) => (n === 1 ? "1 move left." : `${n} moves left.`);
const last = (r: Unit[]): Unit | undefined => r[r.length - 1];
const call = (p: Unit) => (p.state === "wall" ? "wall" : (p.big ? "elite " : "") + NAME[p.kind]);
const inRow = (r: Unit[]) => r.map((p) => (p.state === "attack" ? `${NAME[p.kind]} attack, ${p.power} damage, ${turns(p.left)} left` : p.state === "wall" ? `wall, ${p.health} health` : call(p))).join(", ") || "empty";
/** Two presses on one unit this close together remove it, as in the game, and this long without a press brings up the next move. */
const DOUBLE = 400, NUDGE = 700;

interface State {
  rows: Rows; moves: number; mine: number; theirs: number; say: string;
  /** The row whose back unit is in hand, another unit that was pressed instead, which the bin would take, and whether the bin is waiting for one. */
  held: number | null; aim: number; bin: boolean;
  /** Matches the lesson still wants, and what Undo goes back to, this turn only. */
  left: number; past: Pick<State, "rows" | "moves" | "left">[];
  /** The move the ghost shows, or the button to press next. */
  tip: [from: number, to: number] | "end" | null;
  /** Attacks on their way across, the enemy's on its way back and what is going, front first. */
  flying: number[]; shot: boolean; lost: number[]; foe: boolean; busy: boolean;
  /** Counts hits on each side, presses that can't work and ghosts, so each one plays afresh, and what the last hit did. */
  hit: number; hurt: number; no: number; shown: number; did: number;
}
const fresh = (k: number): State => ({ rows: deal(LESSONS[k].rows), moves: MOVES, mine: HEALTH, theirs: HEALTH, say: LESSONS[k].goal, held: null, aim: 0, bin: false, left: LESSONS[k].moves.length, past: [], tip: null, flying: [], shot: false, lost: [], foe: false, busy: false, hit: 0, hurt: 0, no: 0, shown: 0, did: 0 });

/** What a move made, for a screen reader. */
function told(rows: Rows, news: News[], moves: number): string {
  return [...new Set(news.map((n) => {
    const p = rows.flat().find((q) => q.id === n.id);
    if (n.type === "wall") return `A wall with ${ARMY.wall} health in each row.`;
    return p ? `${n.type === "elite" ? "An elite" : "A"} ${NAME[p.kind]} attack: ${points(p.start)} of damage now, ${p.full} when it lands in ${turns(p.left)}.` : "";
  })), spare(Math.max(0, moves))].filter(Boolean).join(" ");
}

/** A board to try SQUAD's four kinds of move on, by the game's own rules and with its controls: upright for a finger, on its side for a mouse. */
export default function Practice() {
  const [box, { w }] = useSize<HTMLDivElement>(), [seen, see] = useState(false), arrive = useArrival<HTMLDivElement>(() => see(true));
  const [k, pick] = useState(0), [s, setState] = useState(() => fresh(0)), [at, point] = useState<{ row: number; depth: number } | null>(null);
  const now = useRef(s), run = useRef(0), press = useRef<{ row: number; depth: number; lifted: boolean } | null>(null), tap = useRef({ id: 0, at: 0 });
  const set = (v: Partial<State>) => { now.current = { ...now.current, ...v }; setState(now.current); };
  useEffect(() => () => { run.current++; }, []);
  /** Wait, and say whether this is still the same go. */
  const wait = async (ms: number) => { const me = run.current; await new Promise((r) => setTimeout(r, ms)); return me === run.current; };

  const { moves: lesson, shot } = LESSONS[k], done = !s.theirs || !s.mine;
  const start = (n = k) => { run.current++; pick(n); point(null); set(fresh(n)); };
  const next = useMemo(() => (s.busy ? undefined : advise(s.rows, lesson)), [s.busy, s.rows, lesson]);
  /** Whether an attack is on its way, and whether nothing more can happen here: the fight is over, or nothing is left to line up. */
  const coming = s.rows.flat().some((p) => p.state === "attack"), spent = done || (!s.busy && !shot && !next && !coming);

  /** Show what a move or a removal made and pay for it. The last move ends the turn. */
  const pay = async (o: ReturnType<typeof drop>, moves: number, was: State["past"][number], said = "") => {
    const left = moves - 1;
    set({ rows: o.rows, lost: [], moves: left, left: was.left - o.made, past: [...now.current.past, was], busy: left < 1, say: said + told(o.rows, o.news, left) });
    if (left < 1 && (await wait(700))) await end();
  };
  const move = async (from: number, to: number) => {
    const { rows, moves, left } = now.current, on = rows.map((r) => [...r]);
    on[to].push(on[from].pop()!);
    set({ rows: on, held: null, aim: 0, busy: true });
    if (!(await wait(300))) return;
    const o = drop(rows, from, to);
    await pay(o, moves + Math.max(0, o.made - 1), { rows, moves, left });   // a move that makes two things gives one back
  };
  const remove = async (id: number) => {
    const { rows, moves, left } = now.current;
    if (!canTake(rows, id)) { refuse(); return; }
    set({ held: null, aim: 0, bin: false, tip: null, lost: [id], busy: true });
    if (!(await wait(240))) return;
    const o = take(rows, id);
    await pay(o, moves + o.made, { rows, moves, left }, `Removed the ${call(rows.flat().find((p) => p.id === id)!)}. `);   // and a removal gets one back for each
  };

  /** The enemy goes, then your turn opens with your own attacks, as in the game. */
  const end = async () => {
    set({ held: null, aim: 0, bin: false, tip: null, past: [], busy: true, foe: true, say: "Enemy turn." });
    if (!(await wait(600))) return;
    if (shot) {
      set({ shot: true });
      if (!(await wait(340))) return;
      const o = strike(now.current.rows, shot.row, shot.power), mine = Math.max(0, now.current.mine - o.through);
      set({ lost: o.lost, shot: false, mine, hurt: now.current.hurt + 1, say: `The enemy hits row ${shot.row + 1} for ${shot.power}. ${o.walls ? `Your wall takes ${o.walls}` : "There's no wall in the way"}${o.units ? `, the units ${o.walls ? "behind it " : ""}take ${o.units}` : ""} and ${o.through ? `${o.through} reaches you` : "nothing reaches you"}.${mine ? "" : " You lost."}` });
      if (!(await wait(160 * o.lost.length + 500))) return;
      set({ rows: o.rows, lost: [], busy: mine > 0 });
      if (!mine) return;
    }
    const before = now.current, after = tick(before.rows), hits = after.news.flatMap((n) => (n.type === "hit" ? [n] : []));
    set({ foe: false, moves: MOVES, rows: count(before.rows), say: `Your turn. ${spare(MOVES)}` });
    if (hits.length) {
      if (!(await wait(620))) return;
      set({ flying: hits.map((h) => h.id) });
      if (!(await wait(300))) return;
      const theirs = Math.max(0, before.theirs - after.damage), each = hits.map((h) => h.power).join(" and ");
      set({ rows: after.rows, flying: [], theirs, hit: before.hit + 1, did: after.damage, say: `${hits[0].linked > 1 ? "Linked, your attacks hit" : hits.length > 1 ? "Your attacks hit" : "Your attack hits"} for ${each}. ${theirs ? `The enemy has ${theirs} health left. ${spare(MOVES)}` : "You won."}` });
      if (theirs && !(await wait(500))) return;
    }
    set({ busy: false });
  };

  const refuse = () => set({ no: now.current.no + 1, tip: null, say: "That can't move there." });
  /** Lift the back unit of a row, or drop the one in hand there. */
  const use = (row: number, id = 0) => {
    const { rows, held, busy } = now.current, unit = lifted(rows, row);
    if (busy || done) return;
    if (held === null) { if (unit) set({ held: row, aim: id !== unit.id && canTake(rows, id) ? id : 0, tip: null, say: `Lifted the ${call(unit)} from row ${row + 1}.` }); else refuse(); }
    else if (held === row) set({ held: null, aim: 0, say: "Put back." });
    else if (canDrop(rows, held, row)) void move(held, row);
    else refuse();
  };
  const undo = () => { const { past } = now.current; set({ ...past[past.length - 1], past: past.slice(0, -1), held: null, aim: 0, bin: false, tip: null, say: "Undone." }); };
  const show = (say: string) => set({ held: null, aim: 0, bin: false, tip: next ?? "end", shown: now.current.shown + 1, say });
  const hint = () => show(next ? `Try row ${next[0] + 1} to row ${next[1] + 1}.` : "Try ending your turn.");
  const bin = () => { const { held, aim, rows } = now.current; if (held === null) set({ bin: !s.bin, tip: null, say: s.bin ? "Cancelled." : "Choose a unit to remove." }); else void remove(aim || lifted(rows, held)!.id); };
  // as in the tutorial, a quiet moment brings up what to do next
  useEffect(() => {
    if (!seen || done || s.busy || s.held !== null || s.tip || s.bin) return;
    const t = setTimeout(() => { if (s.left > 0) { if (next) show(s.say); } else if (coming || (shot && !s.hurt)) set({ tip: "end" }); }, NUDGE);
    return () => clearTimeout(t);
  });

  const up = w <= 560 || matchMedia("(pointer: coarse)").matches;   // a finger moves units across the screen, which leaves up and down for the page
  const tube = up ? 20 : 34, body = up ? 52 : 116, gap = up ? 36 : 92, rim = tube + (up ? 12 : 16);
  const c = up ? Math.min(52, (w - 12) / ROWS) : Math.min(60, (w - rim * 2 - body - gap - 4) / DEEP), long = DEEP * c, wide = ROWS * c, far = long + gap;
  const W = up ? wide : rim * 2 + far + body, H = up ? rim * 2 + far + body : wide, x0 = (w - W) / 2 + (up ? 0 : rim), y0 = 6 + (up ? rim + body + gap : 0);
  /** Where so many squares of a row are, from a depth back, and a place given along the rows towards the enemy and across them. */
  const area = (row: number, depth: number, len = 1): [number, number, number, number] => (up ? [row * c, depth * c, c, len * c] : [(DEEP - depth - len) * c, row * c, len * c, c]);
  const spot = (along: number, across: number) => (up ? [across, long - along] : [along, across]);
  const rect = ([x, y, rw, rh]: number[], p = 0) => ({ x: x - p, y: y - p, width: rw + p * 2, height: rh + p * 2 });
  const shape = (p: Unit, row: number, depth: number) => { const [x, y, pw, ph] = area(row, depth, p.len); return outline(String(p.kind), x + pw / 2, y + ph / 2, pw - c * 0.16, ph - c * 0.16); };
  const start0 = (row: number, i = s.rows[row].length - 1) => used(s.rows[row].slice(0, i)), find = (row: number, depth: number) => s.rows[row].find((p, i) => depth >= start0(row, i) && depth < start0(row, i) + p.len);

  /** The row and the square under a pointer. A finger may land just off the board and still mean the row. */
  const where = (e: PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), x = e.clientX - b.left - x0, y = e.clientY - b.top - y0;
    const row = Math.floor((up ? x : y) / c), depth = Math.floor((up ? y : long - x) / c);
    return row >= 0 && row < ROWS && depth > -2 && depth <= DEEP ? { row, depth: Math.max(0, Math.min(DEEP - 1, depth)) } : null;
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const h = where(e), { held, busy } = now.current;
    if (!h || !e.isPrimary || e.button === 1 || busy || done) return;
    const id = find(h.row, h.depth)?.id ?? 0, twice = id > 0 && id === tap.current.id && e.timeStamp - tap.current.at < DOUBLE;
    tap.current = { id: twice ? 0 : id, at: e.timeStamp };
    point(h);
    if (e.button === 2 || s.bin || twice) { void remove(id); return; }
    e.currentTarget.querySelectorAll("button")[h.row].setPointerCapture(e.pointerId);
    if (held === null) use(h.row, id);
    press.current = { ...h, lifted: held === null };
  };
  const over = (e: PointerEvent<HTMLDivElement>) => {
    const h = where(e);
    if (press.current ? h && h.row !== at?.row : e.pointerType === "mouse" && (h?.row !== at?.row || h?.depth !== at?.depth)) point(h);
  };
  const release = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current, h = where(e);
    press.current = null;
    if (!p) return;
    if (h?.row !== p.row || h.depth !== p.depth) tap.current.id = 0;   // a press that travels is no half of a double tap
    if (e.type === "pointercancel") { if (p.lifted) set({ held: null, aim: 0 }); point(null); return; }   // the finger was scrolling the page
    if (h && (!p.lifted || h.row !== p.row) && now.current.held !== null) use(h.row);
    if (e.pointerType !== "mouse" && now.current.held === null) point(null);
  };
  /** The game's keys, while the keyboard is on the board. */
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const all = [...e.currentTarget.querySelectorAll("button")], row = all.indexOf(e.target as HTMLButtonElement), step: Record<string, number> = up ? { ArrowLeft: -1, ArrowRight: 1 } : { ArrowUp: -1, ArrowDown: 1 };
    const x = () => { if (s.held === null) void remove(last(s.rows[row])?.id ?? 0); else bin(); };
    const acts: Record<string, () => void> = { x, Backspace: x, Delete: x, z: () => { if (s.past.length) undo(); }, h: hint, e: () => void end(), Escape: () => { if (s.held !== null) use(s.held); } };
    if (k in step) all[row + step[k]]?.focus();
    else if (!(k in acts)) return;
    else if (!s.busy && !done && !e.repeat) acts[k]();
    e.preventDefault();
  };

  const unit = s.held === null ? undefined : lifted(s.rows, s.held), row = s.busy || done ? undefined : at?.row ?? s.held ?? undefined;
  /** Where the unit in hand would land in a row, and what it would start there. */
  const lands = (to: number) => (to === s.held ? start0(to) : Math.min(DEEP - unit!.len, used(s.rows[to])));
  const good = useMemo(() => (s.held === null ? [] : s.rows.flatMap((_, to) => { const news = canDrop(s.rows, s.held!, to) ? drop(s.rows, s.held!, to).news : []; return news.length ? [{ to, attack: news.some((n) => n.type !== "wall") }] : []; })), [s.rows, s.held]);
  const ring = s.held !== null ? s.aim : row === undefined ? 0 : (s.bin ? find(row, at!.depth) : lifted(s.rows, row))?.id;
  const tip = Array.isArray(s.tip) ? s.tip : null, ghost = tip && lifted(s.rows, tip[0]);
  return (
    <Box title="Practice board for the four kinds of move">
      <div className="sq-acts mid top">
        {LESSONS.map((l, i) => <button type="button" key={l.name} className={i === k ? "chip on" : "chip"} aria-pressed={i === k} onClick={() => start(i)}>{l.name}</button>)}
      </div>
      <p className="sq-turn" aria-hidden="true">{!s.theirs ? "You won" : !s.mine ? "You lost" : s.foe ? "Enemy turn" : <>Your turn{Array.from({ length: s.moves }, (_, i) => <i key={i} />)}</>}</p>
      <p className="sr-only" aria-live="polite">{s.say}</p>
      <div ref={arrive}><div ref={box} className={s.busy || done ? "sq-table sq-hand off" : "sq-table sq-hand"} style={{ height: H + 12 }} role="group" aria-label="Board. The arrow keys choose a row. Space lifts its back unit and drops it. X removes a unit, Z undoes, H shows a move and E ends your turn."
        onPointerDown={down} onPointerMove={over} onPointerUp={release} onPointerCancel={release} onPointerLeave={() => { if (!press.current && s.held === null) point(null); }} onContextMenu={(e) => e.preventDefault()} onKeyDown={key} onBlur={(e) => { if (!press.current && !e.currentTarget.contains(e.relatedTarget)) point(null); }}>
        {w > 0 && <>
          <svg className="sq-svg" width={w} height={H + 12} aria-hidden="true"><g transform={`translate(${x0} ${y0})`}>
            <g transform={`translate(${up ? [0, long + rim - tube] : [-rim, 0]})`}><Tank w={up ? wide : tube} h={up ? tube : wide} value={s.mine} of={HEALTH} /></g>
            <Squares w={up ? ROWS : DEEP} h={up ? DEEP : ROWS} c={c} />
            {shot && !done && <rect className="sq-due" {...rect(area(shot.row, 0, DEEP), -2)} />}
            <g key={s.no} className={s.no ? "sq-no" : undefined}>
              {row !== undefined && <rect className="sq-band" {...rect(area(row, 0, DEEP), -1)} rx={4} />}
              {unit && <path className="sq-land" d={shape(unit, row ?? s.held!, lands(row ?? s.held!))} />}
              {unit && good.map(({ to, attack }) => { const [x, y, gw, gh] = area(to, lands(to), unit.len), r = c * 0.17; return attack ? <circle key={to} className="sq-good" cx={x + gw / 2} cy={y + gh / 2} r={c * 0.2} /> : <rect key={to} className="sq-good wall" x={x + gw / 2 - r * (up ? 1.5 : 0.5)} y={y + gh / 2 - r * (up ? 0.5 : 1.5)} width={r * (up ? 3 : 1)} height={r * (up ? 1 : 3)} rx={1.5} />; })}
            </g>
            {s.rows.flatMap((r, i) => r.map((p, j) => {
              const [x, y, pw, ph] = area(i, start0(i, j), p.len), held = p === unit, off = s.flying.includes(p.id), into = Math.min(p.len * c * 0.4, body * 0.8);
              const attack = p.state === "attack" ? { power: p.power, left: Math.max(0, p.left), fill: 0.34 + 0.56 * Math.min(1, (p.total - p.left) / (p.total - 1)) } : undefined;
              const [fx, fy] = up ? [x, -gap - into] : [far + into - pw, y], mid = { transformOrigin: `${pw / 2}px ${ph / 2}px` };
              return (
                <g key={`${p.id}-${p.len}`} className={off ? "sq-go off" : "sq-go"} style={{ transform: `translate(${off ? fx : x}px, ${off ? fy : y}px)` }}>
                  {p.id === ring && <rect className="sq-ring" {...rect([0, 0, pw, ph], c * 0.02)} rx={c * 0.1} />}
                  {held && <path className="sq-shade" d={outline(String(p.kind), pw / 2, ph / 2 + c * 0.02, pw * 0.94, ph * 0.94)} />}
                  <g className={s.lost.includes(p.id) ? "sq-lost" : held ? "sq-up on" : "sq-up"} style={{ ...mid, animationDelay: `${s.lost.indexOf(p.id) * 0.16}s`, transform: held ? `translateY(${-c * 0.16}px) scale(1.12)` : undefined }}><Piece key={p.state} kind={p.kind} big={p.big} w={pw} h={ph} c={c} way={up ? "up" : "right"} attack={attack} wall={p.state === "wall" ? p.health / ARMY.thickest : undefined} /></g>
                </g>
              );
            }))}
            {shot && <rect className={s.shot ? "sq-shot go" : "sq-shot"} style={{ transform: `translate(${spot(s.shot ? long - c * 0.5 : far, (shot.row + 0.5) * c).join("px, ")}px)` }} x={-c * 0.25} y={-c * 0.25} width={c * 0.5} height={c * 0.5} rx={4} fill={paint(LOOK, "theirs")} stroke={LOOK.line} strokeWidth={1.5} />}
            <g key={`f${s.hit}`} className={s.hit ? (up ? "sq-jolt up" : "sq-jolt") : undefined}><g transform={`translate(${up ? [0, -gap - body] : [far, 0]})`}><Beast w={up ? wide : body} h={up ? body : wide} out={!s.theirs} /></g></g>
            <g transform={`translate(${up ? [0, -gap - body - rim] : [far + body + rim - tube, 0]})`}><Tank w={up ? wide : tube} h={up ? tube : wide} value={s.theirs} of={HEALTH} foe /></g>
            {shot && !done && !s.shot && (([x, y]) => <Chip x={x} y={y} size={up ? 22 : 24} text={`−${shot.power}`} dark />)(spot(long + gap / 2 + 2, (shot.row + 0.5) * c))}
            {ghost && tip && (() => {
              const [from, to] = tip, a = start0(from), b = used(s.rows[to]), back = Math.max(a, b) + 0.9, go = (r: number, d: number) => `translate(${area(r, d, ghost.len).slice(0, 2).join("px, ")}px)`, [, , gw, gh] = area(0, 0, ghost.len);
              return (
                <g key={s.shown}>
                  {["", " in"].map((v) => <g key={v} className={`sq-show${v}`}><rect {...rect(area(from, a, ghost.len))} rx={c * 0.1} /><path strokeDasharray="5 5" d={shape(ghost, to, b)} /></g>)}
                  <g className="sq-try" style={{ "--a": go(from, a), "--b": go(from, back), "--c": go(to, back), "--d": go(to, b) } as CSSProperties}><Piece kind={ghost.kind} big={ghost.big} w={gw} h={gh} c={c} way={up ? "up" : "right"} /></g>
                </g>
              );
            })()}
            {s.hit > 0 && (([x, y]) => <g key={`h${s.hit}`}><Splash x={x} y={y} r={up ? 44 : 74} ink={paint(LOOK, "yours")} /><text className="sq-did" x={up ? wide * 0.2 : far + body / 2} y={up ? -gap - body / 2 + 8 : wide * 0.2} textAnchor="middle" style={{ fill: LOOK.light }}>−{s.did}</text></g>)(spot(far, wide / 2))}
            {s.hurt > 0 && shot && (([x, y]) => <Splash key={`o${s.hurt}`} x={x} y={y} r={up ? 30 : 44} ink={paint(LOOK, "theirs")} n={9} />)(spot(long - c * 0.4, (shot.row + 0.5) * c))}
          </g></svg>
          {s.rows.map((r, i) => {
            const [x, y, bw, bh] = area(i, 0, DEEP), top = lifted(s.rows, i), [gx, gy, gw, gh] = area(i, start0(i), top?.len);
            return <button type="button" key={i} className="sq-row" style={{ left: x0 + x, top: y0 + y, width: bw, height: bh }} aria-pressed={s.held === i} aria-disabled={s.busy || done} onFocus={(e) => { if (e.target.matches(":focus-visible")) point({ row: i, depth: Math.max(0, used(r) - 1) }); }}
              aria-label={`Row ${i + 1}: ${inRow(r)}. ${s.bin ? "Remove the one at the back" : unit && s.held !== i ? (canDrop(s.rows, s.held!, i) ? `Drop the ${call(unit)} here` : "Full") : s.held === i ? "Put it back" : top ? `Lift the ${call(top)}` : "Nothing to lift"}.`}
              onClick={(e) => { if (e.detail || s.busy || done) return; if (s.bin) void remove(last(r)?.id ?? 0); else use(i); }}>
              {top && <i className="sq-grip" style={{ left: gx - x, top: gy - y, width: gw, height: gh }} />}
            </button>;
          })}
        </>}
      </div></div>
      <div className="sq-bar" style={{ maxWidth: Math.max(W, 340) }}>
        <div>
          <Tool icon="undo" label="Undo" off={s.busy || done || !s.past.length} onClick={undo} />
          <Tool icon="hint" label="Show a move" off={s.busy || done} onClick={hint} />
          <Tool icon="bin" label="Remove a unit" off={s.busy || done} on={s.bin} lit={s.held !== null} onClick={bin} />
        </div>
        {spent ? <End onClick={() => start()}>Start again</End> : <End off={s.busy} call={s.tip === "end"} onClick={() => void end()} />}
      </div>
    </Box>
  );
}
