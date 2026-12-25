import { type ReactNode, useRef, useState } from "react";
import Box from "../../components/Box";
import { apart, cell, centre, COLS, DEFENDERS, make, type Match, route, ROWS, rows, start } from "../../components/scrum/game.js";
import { build, Ground, half, open, Pitch, Show, skip } from "../../components/scrum/Pitch";
import { still } from "../../components/squad/Parts";
import { useSize } from "../../lib/useSize";
import { quietRow } from "./quietRow.js";

const LINES = Array.from({ length: ROWS }, (_, y) => y), CELLS = Array.from({ length: COLS * ROWS }, (_, c) => c);
const POSTS: [number, number][] = [[3, 2], [6, 3], [4, 5], [7, 6], [5, 9]];
/** What the coach reads: navy's route from each row, and the squares each of red's tacklers can reach. */
const read = (m: Match) => ({
  routes: LINES.map((y) => route(m.steps[1], 1, cell(start(1), y))),
  tacklers: m.defenders.map((d) => ({ reach: new Set(CELLS.filter((c) => apart(centre(c), centre(d.cell)) <= DEFENDERS.tackler.reach)) })),
});
/** Only navy attacks here, so red's kick-off spot stays off the picture. */
const ready = (last?: Match, keep?: boolean) => { const m = open(last, keep); m.sides[0].row = -5; return m; };
const few = (n: number) => (n === 0 ? "no tackler can" : n === 1 ? "one tackler can" : `${n} tacklers can`);

export function Coach() {
  const [box, { w }] = useSize<HTMLDivElement>(), timer = useRef(0), picked = useRef(-1), [, redraw] = useState(0);
  const [say, setSay] = useState<ReactNode>("You're red, and navy attacks from the right. Each number is how many of your tacklers can reach a runner starting in that row, and the computer picks from the white rows, which have the fewest or one more.");
  const [show] = useState(() => {
    const s = new Show(build(ready(), 0, "tackler", ...POSTS), true, (o) => { o.lanes = [0, 0]; const usual = o.way; o.way = (m, t) => (t && picked.current >= 0 ? usual(m, t) : []); });
    s.over = (ctx, L) => {
      const risk = rows(s.m, 1), low = Math.min(...risk);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `600 ${Math.max(12, L.c * 0.38)}px Geist, system-ui, sans-serif`;
      for (const y of LINES) {
        const p = L.at(10.5, y + 0.5), r = L.c * 0.36, quiet = risk[y] <= low + 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, 7);
        ctx.fillStyle = quiet ? "#FFFFFF" : "#8FA6B0";
        ctx.fill();
        ctx.strokeStyle = y === picked.current ? "#D2491C" : "#0D2433";
        ctx.lineWidth = y === picked.current ? 3.5 : 1.5;
        ctx.stroke();
        ctx.fillStyle = "#0D2433";
        ctx.fillText(String(risk[y]), p.x, p.y + L.c * 0.02);
      }
    };
    return s;
  });
  const rest = () => { clearTimeout(timer.current); show.heard = () => {}; };
  const pick = (at: number) => {
    rest();
    picked.current = -1;
    const m = ready(show.m, true), up = m.defenders.some((d) => d.cell === at), ev = make(m, 0, up ? { do: "sell", cell: at } : { do: "build", cell: at, kind: "tackler" }), no = ev.find((e) => e.type === "refused");
    show.now(m, ev);
    const risk = rows(m, 1), low = Math.min(...risk), quiet = risk.filter((n) => n <= low + 1).length;
    setSay(no?.type === "refused" ? (no.why === "seal" ? "That would leave the computer no way through, so the tackler comes back down." : "That's 16 tacklers, which is all the defenders a team can have.") : quiet === 1 ? `In the white row, ${low || "none"} of your tacklers can reach a runner. The computer picks it.` : `In the ${quiet} white rows, ${low ? `${low} or ${low + 1}` : "no more than one"} of your tacklers can reach a runner. The computer picks one of them at random.`);
    redraw((n) => n + 1);
  };
  const attack = () => {
    rest();
    const m = ready(show.m, true), { routes, tacklers } = read(m), y = quietRow(routes, tacklers), n = rows(m, 1)[y];
    picked.current = y;
    make(m, 1, { do: "aim", row: y });
    show.now(m);
    const first = <>The computer picks the row ringed in orange<span className="sr-only">, row {y + 1}</span>, where {few(n)} reach a runner{still() ? "." : ", and shows its route for two seconds."}</>;
    setSay(first);
    // with less motion it all happens at once, so the words keep both halves
    const end = (how: string) => setSay(still() ? <>{first} {how}</> : how);
    const go = () => {
      make(m, 1, { do: "send", kind: "winger" });
      skip(m, () => (m.pods[0]?.runners[0]?.x ?? 0) < 11.5);
      show.now(m);
      show.heard = (ev, now) => {
        for (const e of ev) {
          if (e.type === "try" && e.team === 1) { end("The computer's wingers score."); show.live = false; }
          if (e.type === "turnover" && e.team === 0) end("The computer's wingers lose the ball to your tacklers.");
        }
        if (!now.pods.length || now.pods.every((p) => p.team === 0 && p.runners.every((r) => r.x > 11.5))) show.live = false;
      };
      show.run();
    };
    if (still()) go(); else timer.current = window.setTimeout(go, 2000);
  };
  const wide = w > 720, c = half(wide ? 42 : Math.min(42, (w + 28) / 11));
  const words = <p className="sq-say left sc-long" aria-live="polite" aria-atomic="true">{say}</p>;
  return (
    <Box title="Tacklers who can reach a runner starting in each row" sub="tacklers">
      <p className="sr-only">Red's half of the pitch with red's tacklers on it. The computer plays navy and attacks from the right, and beside each of the 12 rows is the number of red's tacklers who can reach a runner starting there: {rows(show.m, 1).map((n, y) => `row ${y + 1}, ${n}`).join("; ")}.</p>
      <div ref={box} className={wide ? "sq-pick wide" : "sq-pick"}>{w > 0 && <>
        {!wide && words}
        <div className="sc-edge"><Pitch show={show} frame={{ cols: [0, 11], rows: [0, ROWS], c }}><Ground c={c} what="a tackler" taken={(at) => show.m.defenders.some((d) => d.cell === at)} pick={pick} /></Pitch></div>
        <div>
          {wide && words}
          <p className="sq-say left sc-do">Tap a square to put a tackler up or take one down.</p>
          <div className="sq-acts">
            <button type="button" className="chip" onClick={attack}>Let the computer attack</button>
            <button type="button" className="chip" onClick={() => { rest(); picked.current = -1; const m = ready(show.m); build(m, 0, "tackler", ...POSTS); show.now(m); setSay("Your tacklers are back where they started."); redraw((n) => n + 1); }}>Start again</button>
          </div>
        </div>
      </>}</div>
    </Box>
  );
}
