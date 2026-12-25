import { useRef, useState } from "react";
import Box from "../../components/Box";
import { apart, cell, centre, col, COLS, DEFENDERS, drawDefender, type Match, make, row, ROWS, route, theme, type Team } from "../../components/scrum/game.js";
import { build, Ground, half, open, outline, Pitch, Show } from "../../components/scrum/Pitch";
import { still, useArrival } from "../../components/squad/Parts";
import { useSize } from "../../lib/useSize";
import { countSteps } from "./countSteps.js";
import { forEveryone, forTeam, nextStep } from "./nextStep.js";

/** The end a team scores in, where the count starts. */
const tryLine = (t: Team) => Array.from({ length: ROWS }, (_, y) => cell(t ? 0 : COLS - 1, y));
const walls = (m: Match, t: Team) => new Set([...m.walls[t]].flatMap((up, at) => (up ? [at] : [])));
const kickOff = (m: Match, t: Team) => cell(t ? COLS - 1 : 0, m.sides[t].row);

/** Which line is whose, drawn the way the game draws them. */
export function Key() {
  return (
    <p className="sq-key sc-key">
      {(["Red's runners", "Navy's runners"] as const).map((name, t) => (
        <span key={name}><svg width="41" height="12" aria-hidden="true">{[["#fff", 9], [t ? theme.away[1] : theme.home[1], 4.5]].map(([ink, w]) => <path key={w} d="M5 6H36" stroke={String(ink)} strokeWidth={w} strokeLinecap="round" strokeDasharray={t ? ".5 9" : "10 11"} />)}</svg>{name}</span>
      ))}
    </p>
  );
}

// ── both ends ────────────────────────────────────────────────

/** The same wall at each end: three tacklers in it, tackle bags in the rest, and one gap in row 10. */
const WALL = [7, 14] as const;
function mirrored(): Match {
  const m = open();
  for (const t of [0, 1] as const) {
    build(m, t, "tackler", ...[4, 5, 6].map((y): [number, number] => [WALL[t], y]));
    build(m, t, "bag", ...[0, 1, 2, 3, 7, 8, 10, 11].map((y): [number, number] => [WALL[t], y]));
    m.sides[t].row = 2;
  }
  return m;
}

export function Ends() {
  const [box, { w }] = useSize<HTMLDivElement>(), own = useRef(false), [mine, setMine] = useState(false);
  const way = (m: Match, t: Team) => {
    const steps = countSteps(walls(m, t), tryLine(t)), out = [kickOff(m, t)], order = own.current ? forTeam(t ? -1 : 1, m.sides[t].row < ROWS / 2 ? 22 : -22) : forEveryone;
    for (let at = out[0]; steps.get(at); out.push(at)) at = nextStep(steps, at, order)!;
    return out;
  };
  /** The other team's tacklers who can reach somebody on the way. */
  const met = (m: Match, t: Team) => m.defenders.filter((d) => d.team !== t && d.kind === "tackler" && way(m, t).some((at) => apart(centre(at), centre(d.cell)) <= DEFENDERS.tackler.reach));
  const [show] = useState(() => {
    const s = new Show(mirrored(), false, (scene) => { scene.way = way; });
    s.over = (ctx, L) => {
      for (const t of [0, 1] as const) for (const d of met(s.m, t)) { const q = L.box(col(d.cell), row(d.cell), 1, 1); ctx.beginPath(); ctx.roundRect(q.x, q.y, q.w, q.h, 2); outline(ctx, Math.max(2, L.c * 0.09)); }
    };
    return s;
  });
  const pick = (to: boolean) => { own.current = to; setMine(to); show.now(show.m); };
  const [red, navy] = ([0, 1] as const).map((t) => met(show.m, t).length), up = w < 560, c = half(up ? Math.min(23, (w - 4) / ROWS) : Math.min(42, (w - 4) / COLS));
  return (
    <Box title="Tacklers on each team's route, with the same wall at both ends">
      <div className="sq-acts mid top" role="group" aria-label="Runners check">
        <span className="sc-lead" aria-hidden="true">Runners check</span>
        <button type="button" className={mine ? "chip" : "chip on"} aria-pressed={!mine} onClick={() => pick(false)}>Up, right, down, left</button>
        <button type="button" className={mine ? "chip on" : "chip"} aria-pressed={mine} onClick={() => pick(true)}>Forwards first</button>
      </div>
      <p className="sq-say" aria-live="polite" aria-atomic="true">{red === navy ? `Both teams run past ${red} tacklers.` : `Red runs past ${red} tacklers and navy runs past ${navy || "none"}.`}</p>
      <div ref={box}>{w > 0 && <Pitch show={show} whole frame={{ cols: [0, COLS], rows: [0, ROWS], c, up, pad: 2 }} />}</div>
      <Key />
      <p className="sr-only">The whole pitch, with the same wall across each half: three tacklers above one gap, and tackle bags in the rest. When every runner checks up, right, down and left, red runs up to the wall and along it, past the three tacklers, and navy goes across at its own try line first and misses them. With forwards first both run up to the wall and along it, and both pass three.</p>
    </Box>
  );
}

// ── the count ────────────────────────────────────────────────

/** Milliseconds the picture takes over each step of a count, which the game does all at once. */
const PACE = 24;
interface Tally { steps: Map<number, number>; born: number; /** A bag that's only up while the count is tried. */ trial: number }

/** Red's half with navy's steps written in the squares. Tap one to put a tackle bag up or take it down. */
function useTally(bags: [number, number][], rows: [number, number], way: (m: Match, t: Team) => number[]) {
  const timer = useRef(0), tally = useRef<Tally | null>(null);
  const lay = () => { const m = open(); m.sides[0].row = rows[0]; m.sides[1].row = rows[1]; return build(m, 0, "bag", ...bags); };
  const count = (m: Match, trial = -1): Tally => { const up = walls(m, 1); if (trial >= 0) up.add(trial); return { steps: countSteps(up, tryLine(1)), born: still() ? -1e9 : performance.now(), trial }; };
  const [show] = useState(() => {
    const s = new Show(lay(), false, (scene) => {
      scene.lanes = [0.2, 0.2];
      // nobody has a route while a count is being tried
      scene.way = (m, t) => (tally.current!.trial < 0 ? way(m, t) : []);
    });
    s.over = (ctx, L) => {
      const { steps, born, trial } = tally.current!, age = performance.now() - born, { c } = L;
      if (trial >= 0) { const p = L.at(col(trial) + 0.5, row(trial) + 0.5); ctx.globalAlpha = 0.6; drawDefender(ctx, "bag", 0, p.x, p.y, c, {}); ctx.globalAlpha = 1; }
      ctx.font = `600 ${Math.max(10.5, Math.min(13, c * 0.36))}px Geist, system-ui, sans-serif`;
      ctx.strokeStyle = "#C2DAE3";
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      for (const [at, n] of steps) {
        const x = col(at), since = age - n * PACE;
        if (since < 0 || x > 10 || at === kickOff(s.m, 0)) continue;
        const q = L.box(x, row(at), 1, 1);
        // the edge of the count, as it spreads
        if (since < 130) { ctx.fillStyle = "#FE7039B3"; ctx.fillRect(q.x + 1, q.y + 1, q.w - 2, q.h - 2); }
        ctx.fillStyle = theme.text;
        // a rim in the pitch's own colour keeps a number clear of a line that runs behind it
        for (const put of [ctx.strokeText, ctx.fillText]) put.call(ctx, String(n), q.x + c * 0.1, q.y + c * 0.1);
      }
    };
    return s;
  });
  tally.current ??= { ...count(show.m), born: -1e9 };
  const again = (m = show.m) => { tally.current = count(m); show.wake(); };
  /** Returns why a bag can't go there, or "". */
  const pick = (at: number): string => {
    const m = show.m, up = m.defenders.some((d) => d.cell === at);
    clearTimeout(timer.current);
    const ev = make(m, 0, up ? { do: "sell", cell: at } : { do: "build", cell: at, kind: "bag" }), no = ev.find((e) => e.type === "refused");
    if (no?.type !== "refused" || no.why !== "seal") { again(); show.now(m, ev); return no?.type === "refused" ? no.why : ""; }
    // the game has already said no: here is how it knew, at a speed you can follow
    tally.current = count(m, at);
    show.now(m);
    const far = Math.max(...tally.current.steps.values());
    timer.current = window.setTimeout(() => { again(); show.now(m, ev); }, (still() ? 0 : far * PACE) + 2500);
    return "seal";
  };
  const reset = () => { clearTimeout(timer.current); const m = lay(); m.ids += show.m.ids; m.defenders.forEach((d) => { d.id += show.m.ids; }); again(m); show.now(m); };
  return { show, pick, again, reset };
}

const lengthOf = (cells: number[]) => cells.length - 1;
function Board({ c, t, pick }: { c: number; t: ReturnType<typeof useTally>; pick: (at: number) => void }) {
  const ref = useArrival<HTMLDivElement>(() => t.again());
  return <div ref={ref} className="sc-edge"><Pitch show={t.show} frame={{ cols: [0, 11], rows: [0, ROWS], c }}><Ground c={c} what="a tackle bag" taken={(at) => t.show.m.defenders.some((d) => d.cell === at)} pick={pick} /></Pitch></div>;
}
/** A board beside its words, or above them where there isn't room for both. */
const room = (w: number) => ({ wide: w > 720, c: half(w > 720 ? 42 : Math.min(42, (w + 28) / 11)) });

const MAZE: [number, number][] = [...[3, 4, 5, 6, 7, 8, 9, 10, 11].map((y): [number, number] => [6, y]), ...[0, 1, 2, 3, 4].map((y): [number, number] => [3, y])];
export function Maps() {
  const [box, { w }] = useSize<HTMLDivElement>(), shared = useRef(true), [one, setOne] = useState(true), [, redraw] = useState(0);
  // when red's bags block both teams, red's runners go round whatever navy's have to
  const way = (m: Match, t: Team): number[] => {
    if (t || !shared.current) return route(m.steps[t], t, kickOff(m, t));
    const steps = countSteps(walls(m, 1), tryLine(0)), out = [kickOff(m, 0)];
    for (let at = out[0]; steps.get(at); out.push(at)) at = nextStep(steps, at, forTeam(1, m.sides[0].row < ROWS / 2 ? 22 : -22))!;
    return out;
  };
  const t = useTally(MAZE, [8, 1], way), m = t.show.m, red = lengthOf(way(m, 0)), navy = lengthOf(way(m, 1)), [no, setNo] = useState(""), { wide, c } = room(w);
  const pick = (to: boolean) => { shared.current = to; setOne(to); t.show.now(m); };
  return (
    <Box title="Navy's steps from each square to red's try line" sub="steps">
      <p className="sr-only">Red's half of the pitch, seen from above, with tackle bags in two staggered lines. Every open square holds its number of steps to red's try line, counted round the bags, and navy's runners follow the numbers down. Red's own runners go round red's bags when the bags block both teams, and straight past them when they block navy only.</p>
      <div ref={box} className={wide ? "sq-pick wide" : "sq-pick"}>{w > 0 && <>
        <Board c={c} t={t} pick={(at) => { setNo(t.pick(at)); redraw((n) => n + 1); }} />
        <div>
          <p className="sq-say left sc-do">Tap a square to put a bag up or take one down.</p>
          <div className="sq-acts">
            <button type="button" className={one ? "chip on" : "chip"} aria-pressed={one} onClick={() => pick(true)}>Red's bags block both teams</button>
            <button type="button" className={one ? "chip" : "chip on"} aria-pressed={!one} onClick={() => pick(false)}>Red's bags block navy only</button>
          </div>
          <p className="sq-say left" aria-live="polite" aria-atomic="true">{no === "full" ? "That's 16 bags, which is all the defenders a team can have. Tap one to take it down. " : no === "seal" ? "A bag there would leave navy no way through, so it comes back down. " : ""}Navy's runners take {navy} steps to cross the pitch and red's take {red}.</p>
          <Key />
          <div className="sq-acts sc-again"><button type="button" className="chip" onClick={() => { t.reset(); setNo(""); redraw((n) => n + 1); }}>Start again</button></div>
        </div>
      </>}</div>
    </Box>
  );
}

const SHUT = 5, LAST = 8, WALLED = Array.from({ length: ROWS }, (_, y): [number, number] => [SHUT, y]).filter(([, y]) => y !== LAST);
export function Sealed() {
  const [box, { w }] = useSize<HTMLDivElement>(), t = useTally(WALLED, [5, 4], (m, side) => (side ? route(m.steps[1], 1, kickOff(m, 1)) : [])), { wide, c } = room(w);
  const first = "One gap is left in this wall, and navy's route goes through it. Put a bag in the gap.", [say, setSay] = useState(first);
  const pick = (at: number) => {
    const why = t.pick(at), m = t.show.m;
    if (why === "seal") {
      const up = walls(m, 1).add(at), open = COLS * ROWS - up.size - countSteps(up, tryLine(1)).size;
      setSay(`A bag there stops the count at the wall and leaves ${open} squares with no number, navy's end among them. The bag comes back down and costs nothing.`);
    } else setSay(why === "full" ? "That's 16 bags, which is all the defenders a team can have. Tap one to take it down." : `Navy still has a way through, ${lengthOf(route(m.steps[1], 1, kickOff(m, 1)))} steps from end to end.`);
  };
  const gap = () => Array.from({ length: ROWS }, (_, y) => cell(SHUT, y)).find((at) => !t.show.m.walls[1][at]);
  return (
    <Box title="Steps to red's try line when a bag blocks the last gap" sub="steps">
      <p className="sr-only">Red's half of the pitch with a wall of tackle bags across it and one gap. Every open square holds its number of steps to red's try line. When a bag goes in the gap the count starts again from the try line and stops at the wall, and navy has no route, so the bag comes down, the gap lights up and the count carries on through it.</p>
      <div ref={box} className={wide ? "sq-pick wide" : "sq-pick"}>{w > 0 && <>
        <Board c={c} t={t} pick={pick} />
        <div>
          <div className="sq-acts">
            <button type="button" className="chip" onClick={() => pick(gap()!)}>Close the gap</button>
            <button type="button" className="chip" onClick={() => { t.reset(); setSay(first); }}>Start again</button>
          </div>
          <p className="sq-say left sc-long" aria-live="polite" aria-atomic="true">{say}</p>
        </div>
      </>}</div>
    </Box>
  );
}
