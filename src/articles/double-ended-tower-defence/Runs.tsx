import { useRef, useState } from "react";
import Box from "../../components/Box";
import { HZ, type Match, make, RUNNERS, type RunnerId, step, type Team } from "../../components/scrum/game.js";
import { build, half, open, outline, Pitch, Show, skip } from "../../components/scrum/Pitch";
import { still } from "../../components/squad/Parts";
import { useSize } from "../../lib/useSize";
import data from "./data.json";

const send = (m: Match, t: Team, kind: RunnerId) => make(m, t, { do: "send", kind });
const front = (m: Match, t: Team) => m.pods.find((p) => p.team === t)?.runners[0]?.x ?? (t ? 0 : 99);

// ── two pods in midfield ─────────────────────────────────────

const REDS: [RunnerId, string][] = [["winger", "Wingers"], ["forward", "Forwards"], ["number8", "Number 8s"]];
/** Steps to the middle of the pitch, so the slower side can set off first and they meet there. */
const walk = (kind: RunnerId) => Math.round((10.6 / RUNNERS[kind].speed) * HZ);
function meeting(red: RunnerId, last?: Match): Match {
  const m = open(last), late = walk("number8") - walk(red), [first, second]: [Team, Team] = late < 0 ? [0, 1] : [1, 0], who = [red, "number8"] as const;
  m.sides[0].row = m.sides[1].row = 5;
  send(m, first, who[first]);
  skip(m, () => m.tick >= Math.abs(late));
  send(m, second, who[second]);
  return skip(m, () => front(m, 1) - front(m, 0) < 3.4);
}
const stamina = (m: Match, t: Team) => Math.round(m.pods.filter((p) => p.team === t).reduce((n, p) => n + p.runners.reduce((k, r) => k + r.stamina, 0), 0));

export function Meet() {
  const [box, { w }] = useSize<HTMLDivElement>(), stop = useRef(0), [red, setRed] = useState<RunnerId>("winger"), [say, setSay] = useState("Two pods are about to run into each other in midfield. Pick who red sends."), [left, setLeft] = useState<[number, number]>([54, 225]);
  const [show] = useState(() => new Show(meeting("winger"), true));
  const go = (kind: RunnerId) => {
    const m = meeting(kind, show.m), mine = stamina(m, 0), theirs = stamina(m, 1), reds = REDS.find(([k]) => k === kind)![1].replace("W", "w").replace("F", "f");
    setRed(kind);
    setLeft([mine, theirs]);
    setSay(`Red's ${reds} run into navy's Number 8s.`);
    stop.current = 0;
    show.now(m);
    show.heard = (ev, now) => {
      if (ev.some((e) => e.type === "pushed")) {
        // the second the weaker pod is held up for
        stop.current = now.tick + 30;
        setLeft([stamina(now, 0), stamina(now, 1)]);
        setSay(mine === theirs ? "They're level, so both lose a fifth of their stamina and are held up for another second." : mine < theirs ? "Navy had more stamina, so red loses a fifth of its own and is held up for another second while navy gets away." : "Red had more stamina, so navy loses a fifth of its own and is held up for another second while red gets away.");
      }
      if (stop.current && now.tick >= stop.current) show.live = false;
    };
    show.run();
  };
  return (
    <Box title="What happens when two pods of runners meet in midfield" sub="stamina a pod">
      <div className="sq-acts mid top" role="group" aria-label="Red sends">
        <span className="sc-lead" aria-hidden="true">Red sends</span>
        {REDS.map(([kind, name]) => <button key={kind} type="button" className={red === kind ? "chip on" : "chip"} aria-pressed={red === kind} onClick={() => go(kind)}>{name}</button>)}
      </div>
      <p className="sq-say" aria-live="polite" aria-atomic="true">{say}</p>
      <div ref={box}>{w > 0 && <><Pitch show={show} frame={{ cols: [6, 16], rows: [3, 8], c: half(Math.min(60, (w - 4) / 10)) }} />
        <p className="sc-two" style={{ width: half(Math.min(60, (w - 4) / 10)) * 10 }}>{(["Red", "Navy"] as const).map((name, t) => <span key={name}>{name} <b>{left[t]}</b></span>)}</p></>}</div>
      <p className="sr-only">The middle of the pitch, ten squares from side to side. Red's pod comes from the left and navy's Number 8s from the right, and they push against each other for a second. The pod with less stamina between its three runners is held up for a second longer. Wingers lose to Number 8s, forwards beat them, and two pods of Number 8s are level, so both are held up.</p>
    </Box>
  );
}

// ── where the ball starts ────────────────────────────────────

const PLACES = ["Front", "Middle", "Back"], ENDS = ["Nobody is behind to take a pass, so the ball is lost.", "The ball is passed back once and then lost.", "The ball is passed back twice and then lost."];
function pod(at: number, last?: Match): Match {
  const m = open(last, !!last);
  m.sides[0].row = 5;
  if (!last) build(m, 1, "tackler", [14, 4]);
  send(m, 0, "winger");
  m.pods[0].ball = m.pods[0].runners[at].id;
  return skip(m, () => front(m, 0) >= 11.2);
}
/** Passes until red has lost the ball. */
function passes(m: Match): number {
  let n = 0;
  while (m.pods.some((p) => p.team === 0)) for (const e of step(m)) if (e.type === "pass") n++;
  return n;
}

export function Ball() {
  const [box, { w }] = useSize<HTMLDivElement>(), timer = useRef(0), [at, setAt] = useState(1), [say, setSay] = useState("Three wingers are about to meet a tackler. The orange outline is on whoever has the ball.");
  const [show] = useState(() => {
    const s = new Show(pod(1), true, (o) => { const usual = o.way; o.way = (m, t) => (t ? [] : usual(m, t)); });
    // whoever has the ball
    s.over = (ctx, L) => {
      const p = s.m.pods.find((q) => q.team === 0), r = p?.runners.find((q) => q.id === p.ball);
      if (!r) return;
      const q = L.at(r.x, r.y), e = L.c * 0.5;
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
      // navy runs it back out of the picture, and the next pod gets ready
      if (now.pods.some((p) => p.team === 0 || p.runners.some((r) => r.x > 8.5))) return;
      show.live = false;
      timer.current = window.setTimeout(() => show.now(pod(place, now)), 700);
    };
    show.run();
  };
  const c = half(Math.min(60, (w - 4) / 9));
  return (
    <Box title="Passes a pod of three runners makes before losing the ball">
      <div className="sq-acts mid top" role="group" aria-label="Runner with the ball">
        <span className="sc-lead" aria-hidden="true">Runner with the ball</span>
        {PLACES.map((name, i) => <button key={name} type="button" className={at === i ? "chip on" : "chip"} aria-pressed={at === i} onClick={() => go(i)}>{name}</button>)}
      </div>
      <p className="sq-say" aria-live="polite" aria-atomic="true">{say}</p>
      <div ref={box}>{w > 0 && <Pitch show={show} frame={{ cols: [9, 18], rows: [2, 7], c }} />}</div>
      <p className="sc-means"><em>Average passes a pod, over {data.matches} matches:</em> {PLACES.map((name, i) => <span key={name} className={at === i ? "on" : undefined}>{name.toLowerCase()} <b>{data.ball[i].passes.toFixed(2)}</b></span>)}</p>
      <p className="sr-only">Three of red's wingers in a line run at one navy tackler. With the ball at the front it is passed back twice before it is lost, in the middle once, and at the back never, because nobody is behind to take it.</p>
    </Box>
  );
}
