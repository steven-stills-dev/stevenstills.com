import { useRef, useState } from "react";
import Box from "../../components/Box";
import { losses, type Match, make, type RunnerId, step, type Team } from "../../components/scrum/game.js";
import { build, Dice, half, open, outline, Pitch, Show, skip } from "../../components/scrum/Pitch";
import { still } from "../../components/squad/Parts";
import { useSize } from "../../lib/useSize";

const send = (m: Match, t: Team, kind: RunnerId, row: number) => make(m, t, { do: "send", kind, row });
const front = (m: Match, t: Team) => m.pods.find((p) => p.team === t)?.runners[0]?.x ?? (t ? 0 : 99);

// ── two attacks meet ─────────────────────────────────────────

const REDS: [RunnerId, string][] = [["runner", "Runners"], ["winger", "Wingers"]];
type Rolls = [red: number[], blue: number[]];
/** Which dice are out: each is only matched against the one across from it, and a tie takes both. */
const out = ([a, b]: Rolls): [boolean[], boolean[]] => [a.map((n, i) => i < b.length && n <= b[i]), b.map((n, i) => i < a.length && n <= a[i])];
const list = (n: number[]) => (n.length > 1 ? `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}` : `${n[0]}`);
function meeting(red: RunnerId, seed: number, last?: Match): Match {
  const m = open(last, false, seed);
  send(m, 0, red, 2);
  send(m, 1, "runner", 2);
  return skip(m, () => front(m, 1) - front(m, 0) < 3);
}

export function Meet() {
  const [box, { w }] = useSize<HTMLDivElement>(), turn = useRef(1), stop = useRef(0), [red, setRed] = useState<RunnerId>("runner"), [say, setSay] = useState("Two attacks are about to run into each other. Pick who red sends."), [rolls, setRolls] = useState<Rolls | null>(null);
  const [show] = useState(() => new Show(meeting("runner", 1), true));
  const go = (kind: RunnerId) => {
    setRed(kind);
    setRolls(null);
    stop.current = 0;
    show.now(meeting(kind, ++turn.current, show.m));
    show.heard = (ev, now) => {
      for (const e of ev) {
        if (e.type === "clash") stop.current = now.tick;
        if (e.type !== "clash") continue;
        const [r, b] = losses(e.rolls), [mine, yours] = e.rolls;
        setSay(`Red rolls ${list(mine)}. Blue rolls ${list(yours)}. Red loses ${r || "none"} and blue loses ${b || "none"}.`);
        // the dice under the picture stay after the ones on the pitch have settled
        const tell = () => setRolls(e.rolls);
        if (still()) tell(); else window.setTimeout(tell, 500);
      }
      if (stop.current && now.tick >= stop.current + 60) show.live = false;
    };
    show.run();
  };
  const c = half(Math.min(56, (w - 4) / 10)), lost = rolls && out(rolls);
  return (
    <Box title="Settling a meeting of two attacks with dice">
      <div className="sq-acts mid top" role="group" aria-label="Red sends">
        <span className="sc-lead" aria-hidden="true">Red sends</span>
        {REDS.map(([kind, name]) => <button key={kind} type="button" className={red === kind ? "chip on" : "chip"} aria-pressed={red === kind} onClick={() => go(kind)}>{name}</button>)}
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{say}</p>
      <div ref={box}>{w > 0 && <Pitch show={show} frame={{ cols: [3, 13], rows: [0, 5], c }} />}</div>
      <div className="sc-dice" aria-hidden="true">{rolls && lost && (["Red", "Blue"] as const).map((name, t) => <span key={name}>{name}<Dice team={t as Team} faces={rolls[t]} lost={lost[t]} /></span>)}</div>
      <p className="sr-only">The middle of the pitch, ten squares from side to side. Red's three come from the left and blue's three from the right, and they stop where they meet. Each side rolls a dice for every runner in that lane, three for Runners in single file and one for Wingers side by side, and the ones that lose leave the pitch. Pressing a button sends another three and rolls again.</p>
    </Box>
  );
}

// ── where the ball starts ────────────────────────────────────

const PLACES = ["Front", "Middle", "Back"], ENDS = ["Nobody is behind to take a pass, so the attack is over.", "The ball is passed back once, and then the attack is over.", "The ball is passed back twice, and then the attack is over."];
function pod(at: number, last?: Match): Match {
  const m = open(last, !!last);
  if (!last) build(m, 1, "tackler", [10, 1], [11, 1], [12, 1]);
  send(m, 0, "runner", 2);
  m.pods[0].runners.forEach((r, i) => { r.ball = i === at; });
  return skip(m, () => front(m, 0) >= 8.4);
}
/** Passes until red has been stopped. */
function passes(m: Match): number {
  let n = 0;
  while (m.pods.some((p) => p.team === 0)) for (const e of step(m)) if (e.type === "pass") n++;
  return n;
}

export function Ball() {
  const [box, { w }] = useSize<HTMLDivElement>(), timer = useRef(0), [at, setAt] = useState(0), [say, setSay] = useState("Three runners are about to meet three tacklers. The orange outline is on whoever has the ball.");
  const [show] = useState(() => {
    const s = new Show(pod(0), true, (o) => { const usual = o.way; o.way = (m, t) => (t ? [] : usual(m, t)); });
    // whoever has the ball
    s.over = (ctx, L) => {
      const r = s.m.pods.flatMap((p) => p.runners).find((q) => q.ball);
      if (!r) return;
      const q = L.at(r.x, r.y), e = L.c * 0.44;
      ctx.beginPath();
      ctx.roundRect(q.x - e, q.y - e, e * 2, e * 2, 3);
      outline(ctx, Math.max(2, L.c * 0.06));
    };
    return s;
  });
  const go = (place: number) => {
    const m = pod(place, show.m), end = ENDS[passes(pod(place, m))];
    clearTimeout(timer.current);
    setAt(place);
    show.now(m);
    // with less motion the picture stays on the pod and its ball, and the words say what comes of it
    if (still()) { show.settle(); setSay(end); return; }
    setSay(`The ball starts ${place === 1 ? "in" : "at"} the ${PLACES[place].toLowerCase()}.`);
    show.heard = (ev, now) => {
      if (ev.some((e) => e.type === "turnover")) setSay(end);
      // the next pod gets ready
      if (now.pods.length) return;
      show.live = false;
      timer.current = window.setTimeout(() => show.now(pod(place, now)), 700);
    };
    show.run();
  };
  const c = half(Math.min(60, (w - 4) / 8));
  return (
    <Box title="Choosing who carries the ball">
      <div className="sq-acts mid top" role="group" aria-label="Runner with the ball">
        <span className="sc-lead" aria-hidden="true">Runner with the ball</span>
        {PLACES.map((name, i) => <button key={name} type="button" className={at === i ? "chip on" : "chip"} aria-pressed={at === i} onClick={() => go(i)}>{name}</button>)}
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{say}</p>
      <div ref={box}>{w > 0 && <Pitch show={show} frame={{ cols: [7, 15], rows: [0, 4], c }} />}</div>
      <p className="sr-only">Three of red's runners in a line run past three blue tacklers. With the ball at the front it is passed back twice before the attack is over, in the middle once, and at the back never, because nobody is behind to take it.</p>
    </Box>
  );
}
