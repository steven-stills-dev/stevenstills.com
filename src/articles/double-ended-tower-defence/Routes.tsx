import { type ReactNode, useRef, useState } from "react";
import Box from "../../components/Box";
import { apart, cell, centre, col, COLS, DEFENDERS, drawDefender, drawRunner, type Layout, type Match, make, row, ROWS, theme, type Team } from "../../components/scrum/game.js";
import { build, Ground as Squares, half, open, outline, Piece, Pitch, Show } from "../../components/scrum/Pitch";
import { still, useArrival } from "../../components/squad/Parts";
import { useSize } from "../../lib/useSize";
import { countSteps } from "./countSteps.js";
import { forEveryone, forTeam, nextStep } from "./nextStep.js";

/** The end a team scores in, where the count starts. */
const tryLine = (t: Team) => Array.from({ length: ROWS }, (_, y) => cell(t ? 0 : COLS - 1, y));
const walls = (m: Match, t: Team) => new Set([...m.walls[t]].flatMap((up, at) => (up ? [at] : [])));
const kickOff = (m: Match, t: Team) => cell(t ? COLS - 1 : 0, m.sides[t].row);

/** Which line is whose, drawn the way the game draws them. */
export function Key({ children }: { children?: ReactNode }) {
  return (
    <p className="sq-key sc-key">
      {(["Red's runners", "Blue's runners"] as const).map((name, t) => (
        <span key={name}><svg width="41" height="12" aria-hidden="true">{[["#fff", 9], [t ? theme.away[1] : theme.home[1], 4.5]].map(([ink, w]) => <path key={w} d="M5 6H36" stroke={String(ink)} strokeWidth={w} strokeLinecap="round" strokeDasharray={t ? ".5 9" : "10 11"} />)}</svg>{name}</span>
      ))}
      <span><svg width="16" height="16" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="2" fill={theme.text} /><ellipse cx="8" cy="8" rx="5" ry="3" fill="#fff" /></svg>Where runners start</span>
      {children}
    </p>
  );
}

// ── the pitch ────────────────────────────────────────────────

/** Whose ground is whose: the columns it covers and its name. */
const GROUND: [from: number, to: number, name: string, ink: string][] = [[1, 9, "Red builds here", `${theme.home[1]}2E`], [9, 13, "Nobody builds here", "#FFFFFF66"], [13, 21, "Blue builds here", `${theme.away[1]}2E`]];
export function Ground() {
  const [box, { w }] = useSize<HTMLDivElement>(), [show] = useState(() => {
    const m = open();
    m.sides[0].row = 1; m.sides[1].row = 10;
    const s = new Show(m, false, (scene) => {
      scene.lanes = [0, 0];
      scene.under = (ctx, L) => { for (const [a, b, , ink] of GROUND) { const q = L.box(a, 0, b - a, ROWS); ctx.fillStyle = ink; ctx.fillRect(q.x, q.y, q.w, q.h); } };
    });
    s.over = (ctx, L) => {
      const small = L.c < 24, size = small ? 13 : 15;
      ctx.font = `600 ${size}px Geist, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label = (text: string, x: number, turn = 0) => {
        const p = L.at(x, ROWS / 2), lines = small && !turn ? text.split(" ") : [text], long = Math.max(...lines.map((l) => ctx.measureText(l).width)) + (small ? 6 : 16), tall = size * 1.3 * lines.length;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(turn);
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.roundRect(-long / 2, -tall / 2, long, tall, 2); ctx.fill();
        ctx.fillStyle = theme.text;
        lines.forEach((l, i) => ctx.fillText(l, 0, 1 + (i - (lines.length - 1) / 2) * size * 1.3));
        ctx.restore();
      };
      for (const [a, b, name] of GROUND) label(name, (a + b) / 2);
      label("Red's try line", 0.5, -Math.PI / 2);
      label("Blue's try line", COLS - 0.5, -Math.PI / 2);
    };
    return s;
  }), c = half(Math.min(42, (w - 4) / COLS));
  return (
    <Box title="Where each team builds, runs and scores">
      <p className="sq-say">Each team's runners set off from the square with a ball on it, and run for the other team's try line.</p>
      <div ref={box}>{w > 0 && <Pitch show={show} whole frame={{ cols: [0, COLS], rows: [0, ROWS], c, pad: 2 }} />}</div>
      <Key />
      <p className="sr-only">The whole pitch from above, with a try line at each end. Red builds in the eight columns in front of its own try line, blue builds in the eight in front of its own, and nobody builds in the four between them. Red's runners cross the pitch one way and blue's the other.</p>
    </Box>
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
  const [red, blue] = ([0, 1] as const).map((t) => met(show.m, t).length), c = half(Math.min(42, (w - 4) / COLS));
  return (
    <Box title="Tacklers on each team's route, with the same wall at both ends">
      <div className="sq-acts mid top" role="group" aria-label="Runners check">
        <span className="sc-lead" aria-hidden="true">Runners check</span>
        <button type="button" className={mine ? "chip" : "chip on"} aria-pressed={!mine} onClick={() => pick(false)}>Up, right, down, left</button>
        <button type="button" className={mine ? "chip on" : "chip"} aria-pressed={mine} onClick={() => pick(true)}>Forwards first</button>
      </div>
      <p className="sq-say" aria-live="polite" aria-atomic="true">{red === blue ? `Both teams run past ${red} tacklers.` : `Red runs past ${red} tacklers and blue runs past ${blue || "none"}.`}</p>
      <div ref={box}>{w > 0 && <Pitch show={show} whole frame={{ cols: [0, COLS], rows: [0, ROWS], c, pad: 2 }} />}</div>
      <Key><span><i style={{ width: 16, height: 16, background: "none", borderColor: "#D2491C", borderWidth: 2.5 }} />Tackler on a route</span></Key>
      <p className="sr-only">The whole pitch, with the same wall across each half: three tacklers above one gap, and tackle bags in the rest. When every runner checks up, right, down and left, red runs up to the wall and along it, past the three tacklers, and blue goes across at its own try line first and misses them. With forwards first both run up to the wall and along it, and both pass three.</p>
    </Box>
  );
}

// ── the count ────────────────────────────────────────────────

/** A pitch small enough to read: red's try line on the left, six columns to build on, and blue's runner in the last one. Whatever's past its edges counts as wall. */
const WIDE = 8, HIGH = 5, RUNNER = cell(WIDE - 1, 1), PAST = Array.from({ length: COLS * ROWS }, (_, at) => at).filter((at) => col(at) >= WIDE || row(at) >= HIGH);
/** Milliseconds the picture takes over each step of a count, which the game does all at once. */
const PACE = 60;
interface Tally { steps: Map<number, number>; /** The squares the runner steps on. */ trail: Set<number>; born: number; /** A bag that's only up while the count is tried. */ trial: number }

function tallied(m: Match, trial = -1): Tally {
  const steps = countSteps(new Set([...PAST, ...walls(m, 1), trial]), tryLine(1)), trail = new Set<number>();
  for (let at = RUNNER; steps.get(at); trail.add(at)) at = nextStep(steps, at, forTeam(-1, 22))!;
  return { steps, trail, born: still() ? -1e9 : performance.now(), trial };
}

/** The steps, written in the squares, with the runner's own way picked out once the count has reached it. */
function write(ctx: CanvasRenderingContext2D, L: Layout, { steps, trail, born }: Tally): void {
  const { c } = L, age = performance.now() - born, grass = L.box(1, 0, WIDE - 1, HIGH), there = age > (steps.get(RUNNER) ?? 0) * PACE;
  // plain squares, because the pitch's own lines would run through the numbers
  ctx.fillStyle = "#C9DEE6";
  ctx.fillRect(grass.x + 2, grass.y, grass.w, grass.h);
  ctx.font = `600 ${Math.round(c * 0.4)}px Geist, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) {
    const at = cell(x, y), n = steps.get(at), q = L.box(x, y, 1, 1), on = there && trail.has(at), since = age - (n ?? 0) * PACE;
    if (on) { ctx.fillStyle = theme.away[1]; ctx.fillRect(q.x, q.y, q.w, q.h); }
    // the edge of the count, as it spreads
    else if (n !== undefined && since > 0 && since < 200) { ctx.fillStyle = "#FE7039B3"; ctx.fillRect(q.x, q.y, q.w, q.h); }
    if (x) { ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 1; ctx.strokeRect(q.x, q.y, q.w, q.h); }
    if (n === undefined || since < 0 || at === RUNNER) continue;
    if (!x && !on) { ctx.strokeStyle = "#C2DAE3"; ctx.lineWidth = 5; ctx.strokeText(String(n), q.x + c / 2, q.y + c / 2 + 1); }
    ctx.fillStyle = on ? "#FFFFFF" : theme.text;
    ctx.fillText(String(n), q.x + c / 2, q.y + c / 2 + 1);
  }
}

/** The small pitch, with these bags on it. Tap a square to put a tackle bag up or take it down. */
function useSteps(bags: [number, number][]) {
  const timer = useRef(0), tally = useRef<Tally | null>(null);
  // both kick-off spots are out of the picture
  const lay = () => { const m = open(); m.sides[0].row = m.sides[1].row = ROWS - 1; return build(m, 0, "bag", ...bags); };
  const [show] = useState(() => {
    const s = new Show(lay(), false, (scene) => { scene.way = () => []; scene.under = (ctx, L) => write(ctx, L, tally.current!); });
    s.over = (ctx, L) => {
      const { trial } = tally.current!, { c } = L, spot = (at: number) => L.at(col(at) + 0.5, row(at) + 0.5), p = spot(RUNNER);
      if (trial >= 0) { const q = spot(trial); ctx.globalAlpha = 0.6; drawDefender(ctx, "bag", 0, q.x, q.y, c, {}); ctx.globalAlpha = 1; }
      drawRunner(ctx, "winger", 1, p.x, p.y, c, { ahead: { x: -1, y: 0 } });
    };
    return s;
  });
  tally.current ??= { ...tallied(show.m), born: -1e9 };
  const again = (m = show.m) => { tally.current = tallied(m); show.wake(); };
  /** Returns why a bag can't go there, or "". */
  const pick = (at: number): string => {
    const m = show.m, up = m.defenders.some((d) => d.cell === at), trial = tallied(m, at);
    clearTimeout(timer.current);
    if (up || trial.steps.has(RUNNER)) {
      const ev = make(m, 0, up ? { do: "sell", cell: at } : { do: "build", cell: at, kind: "bag" }), no = ev.find((e) => e.type === "refused");
      again();
      show.now(m, ev);
      return no?.type === "refused" ? no.why : "";
    }
    // the count can't reach the runner: show that at a speed you can follow, and then the bag coming down
    tally.current = trial;
    show.now(m);
    timer.current = window.setTimeout(() => { again(); show.now(m, [{ type: "refused", team: 0, why: "seal", cell: at }]); }, (still() ? 0 : Math.max(...trial.steps.values()) * PACE) + 2500);
    return "seal";
  };
  const reset = () => { clearTimeout(timer.current); const m = lay(); m.ids += show.m.ids; m.defenders.forEach((d) => { d.id += show.m.ids; }); again(m); show.now(m); };
  return { show, pick, again, reset, left: () => tallied(show.m).steps.get(RUNNER)! };
}

function Board({ c, t, pick }: { c: number; t: ReturnType<typeof useSteps>; pick: (at: number) => void }) {
  const ref = useArrival<HTMLDivElement>(() => t.again());
  return <div ref={ref}><Pitch show={t.show} frame={{ cols: [0, WIDE], rows: [0, HIGH], c }}><Squares c={c} wide={WIDE - 2} high={HIGH} what="a tackle bag" taken={(at) => t.show.m.defenders.some((d) => d.cell === at)} pick={pick} /></Pitch></div>;
}
/** A board beside its words, or under them where there isn't room for both. */
const room = (w: number) => ({ wide: w > 720, c: half(Math.min(56, (w - 3) / WIDE)) });
/** What each thing on the small pitch is. */
const Legend = () => (
  <p className="sq-key sc-key">
    <span><Piece kind="winger" team={1} size={24} />Blue's runner</span>
    <span><i style={{ background: theme.away[1] }} />Its route</span>
    <span><Piece kind="bag" size={24} />Red's tackle bag</span>
  </p>
);
const FULL = "That's 16 bags, which is all the defenders a team can have. Tap one to take it down.";

export function Steps() {
  const [box, { w }] = useSize<HTMLDivElement>(), t = useSteps([0, 1, 2, 3].map((y): [number, number] => [4, y])), { wide, c } = room(w), [no, setNo] = useState(""), left = t.left();
  const say = <p className="sq-say left" aria-live="polite" aria-atomic="true">{no === "full" ? FULL : no === "seal" ? "A bag there would leave blue no way through, so it comes back down." : `Each number is how many steps it is from there to red's try line. Blue's runner has ${left} to go, and always moves to a lower number.`}</p>;
  return (
    <Box title="Steps from each square to red's try line" sub="steps">
      <p className="sr-only">A small pitch, eight squares by five, with red's try line on the left, a wall of tackle bags with a gap below it, and blue's runner on the right. Every open square holds its number of steps to the try line, counted round the bags, and the runner follows the numbers down.</p>
      <div ref={box} className={wide ? "sq-pick wide" : "sq-pick"}>{w > 0 && <>
        {!wide && say}
        <Board c={c} t={t} pick={(at) => setNo(t.pick(at) || `${at}`)} />
        <div>
          {wide && say}
          <Legend />
          <p className="sq-say left sc-do">Tap a square to put a bag up or take one down.</p>
          <div className="sq-acts sc-again"><button type="button" className="chip" onClick={() => { t.reset(); setNo(`again ${no}`); }}>Start again</button></div>
        </div>
      </>}</div>
    </Box>
  );
}

const SHUT = 4, GAP = cell(SHUT, 3);
export function Sealed() {
  const [box, { w }] = useSize<HTMLDivElement>(), t = useSteps([0, 1, 2, 4].map((y): [number, number] => [SHUT, y])), { wide, c } = room(w);
  const first = "One gap is left in this wall, and blue's route goes through it.", [text, setText] = useState(first);
  const pick = (at: number) => {
    const why = t.pick(at);
    setText(why === "seal" ? "The count stops at the wall, so the squares behind it get no number and blue has no way through. The bag comes straight back down." : why === "full" ? FULL : `Blue still has a way through, ${t.left()} steps long.`);
  };
  const say = <p className="sq-say left sc-long" aria-live="polite" aria-atomic="true">{text}</p>;
  return (
    <Box title="Steps to red's try line when a bag blocks the last gap" sub="steps">
      <p className="sr-only">The same small pitch, with a wall of tackle bags right across it and one gap. When a bag goes in the gap the count starts again from the try line and stops at the wall, and blue has no route, so the bag comes down, the gap lights up and the count carries on through it.</p>
      <div ref={box} className={wide ? "sq-pick wide" : "sq-pick"}>{w > 0 && <>
        {!wide && say}
        <Board c={c} t={t} pick={pick} />
        <div>
          {wide && say}
          <div className="sq-acts">
            <button type="button" className="chip" onClick={() => pick(GAP)}>Close the gap</button>
            <button type="button" className="chip" onClick={() => { t.reset(); setText(first); }}>Start again</button>
          </div>
        </div>
      </>}</div>
    </Box>
  );
}

// ── whose bags stop whom ─────────────────────────────────────

/** Red's bags, in one wall with the way round it at the top. */
const MAZE = [3, 4, 5, 6, 7, 8, 9, 10, 11].map((y): [number, number] => [6, y]);
export function Maps() {
  const [box, { w }] = useSize<HTMLDivElement>(), shared = useRef(true), [both, setBoth] = useState(true);
  const way = (m: Match, t: Team): number[] => {
    const steps = countSteps(walls(m, t || !shared.current ? t : 1), tryLine(t)), out = [kickOff(m, t)];
    for (let at = out[0]; steps.get(at); out.push(at)) at = nextStep(steps, at, forTeam(t ? -1 : 1, m.sides[t].row < ROWS / 2 ? 22 : -22))!;
    return out;
  };
  const [show] = useState(() => { const m = open(); m.sides[0].row = 8; m.sides[1].row = 6; return new Show(build(m, 0, "bag", ...MAZE), false, (scene) => { scene.way = way; }); });
  const pick = (to: boolean) => { shared.current = to; setBoth(to); show.now(show.m); };
  const [red, blue] = ([0, 1] as const).map((t) => way(show.m, t).length - 1), c = half(Math.min(42, (w - 4) / COLS));
  return (
    <Box title="Each team's route past red's tackle bags">
      <div className="sq-acts mid top">
        <button type="button" className={both ? "chip on" : "chip"} aria-pressed={both} onClick={() => pick(true)}>Bags block both teams</button>
        <button type="button" className={both ? "chip" : "chip on"} aria-pressed={!both} onClick={() => pick(false)}>Bags block blue only</button>
      </div>
      <p className="sq-say" aria-live="polite" aria-atomic="true">{both ? `Red's own runners have to go round red's bags, and take ${red} steps to cross the pitch.` : `Red's runners go straight past their own bags, in ${red} steps, and blue's still have to go round, in ${blue}.`}</p>
      <div ref={box}>{w > 0 && <Pitch show={show} whole frame={{ cols: [0, COLS], rows: [0, ROWS], c, pad: 2 }} />}</div>
      <Key />
      <p className="sr-only">The whole pitch, with a wall of red's tackle bags across red's half and the way round it at one end. When the bags block both teams, both routes go round the wall. When they block blue only, red's route goes straight past the bags and blue's still goes round.</p>
    </Box>
  );
}
