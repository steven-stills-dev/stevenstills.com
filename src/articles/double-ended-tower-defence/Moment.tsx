import { useRef, useState } from "react";
import Box from "../../components/Box";
import { cell, COLS, type Defender, drawCarried, drawDefender, drawRunner, flow, type Match, type Pod, route, ROWS, RUNNERS, start, theme } from "../../components/scrum/game.js";
import { half, open, Pitch, Show } from "../../components/scrum/Pitch";
import { still } from "../../components/squad/Parts";
import { useSize } from "../../lib/useSize";
import data from "./data.json";

const { moment } = data, bags = moment.defenders.filter((d) => d.kind === "bag").length, players = moment.defenders.length - bags + moment.pods.reduce((n, p) => n + p.runners.length, 0);
const ADDS: [name: string, say: string][] = [
  ["Colour", `This busy moment has ${players} players and ${bags} tackle bags. Red is the home team, and blue, with white stripes, is away.`],
  ["Shape", "Defenders are solid, with arms to tackle, a boot to punt or a ball to kick. Runners are glass, with a shape for each kind."],
  ["Stamina", "The liquid in a runner is the stamina it has left."],
  ["Balls", "The white ovals are balls, and every pod has one."],
  ["Routes", "Each team's next pod starts at the square with a ball on it. Red's takes the dashed line and blue's the dotted one."],
  ["Everything", "Red is the home team and blue, with white stripes, is away. Solid players defend, glass ones run, and the white ovals are balls."],
];

/** The match as it stood, with everybody on the pitch or with nobody. */
function scene(all: boolean): Match {
  const m = open();
  m.tick = moment.tick;
  m.sides.forEach((s, t) => { s.row = moment.sides[t].row; });
  if (!all) return m;
  m.sides.forEach((s, t) => { s.pods = moment.sides[t].pods; });
  m.defenders = moment.defenders as Defender[];
  m.pods = moment.pods as Pod[];
  for (const d of m.defenders) m.walls[d.team ? 0 : 1][d.cell] = 1;
  m.steps = [flow(m.walls[0], 0), flow(m.walls[1], 1)];
  return m;
}
const FULL = scene(true), BARE = scene(false);

export function Moment() {
  const [box, { w }] = useSize<HTMLDivElement>(), step = useRef(5), [n, setN] = useState(5);
  const [show] = useState(() => {
    const s = new Show(FULL, false, (o) => { o.way = (_, t) => (step.current > 3 ? route(FULL.steps[t], t, cell(start(t), FULL.sides[t].row)) : []); });
    s.over = (ctx, L) => {
      if (step.current > 4) return;
      const { c } = L, size = c * 0.66;
      // the fans' places stay out of it until the fans are in them
      for (const x of [-1.2, COLS + 0.1]) { const q = L.box(x, 0, 1.1, ROWS); ctx.clearRect(q.x, q.y, q.w, q.h); }
      const plain = (x: number, y: number, team: number) => {
        ctx.beginPath();
        ctx.roundRect(x - size / 2, y - size / 2, size, size, c * 0.05);
        ctx.fillStyle = team ? theme.away[1] : theme.home[1];
        ctx.fill();
        ctx.fillStyle = theme.light;
        if (team) for (const k of [0.05, 0.22]) ctx.fillRect(x - size / 2, y + k * c, size, c * 0.085);
        ctx.strokeStyle = theme.line;
        ctx.lineWidth = Math.max(1.5, c * 0.045);
        ctx.stroke();
      };
      for (const d of FULL.defenders) { const p = L.at((d.cell % COLS) + 0.5, Math.floor(d.cell / COLS) + 0.5); if (step.current) drawDefender(ctx, d.kind, d.team, p.x, p.y, c, {}); else plain(p.x, p.y, d.team); }
      for (const p of FULL.pods) for (const r of p.runners) {
        const q = L.at(r.x, r.y), dx = Math.sign((r.next % COLS) - (r.cell % COLS)), dy = Math.sign(r.next - r.cell), way = dx || !dy ? { x: dx || (p.team ? -1 : 1), y: 0 } : { x: 0, y: dy }, ahead = L.wide ? way : { x: way.y, y: -way.x };
        if (step.current) drawRunner(ctx, p.kind, p.team, q.x, q.y, c * 0.96, { ahead, level: step.current > 1 ? r.stamina / RUNNERS[p.kind].stamina : 1 }); else plain(q.x, q.y, p.team);
        if (step.current > 2 && r.id === p.ball) drawCarried(ctx, p.kind, q.x, q.y, c * 0.96, ahead);
      }
    };
    return s;
  });
  const pick = (to: number) => { step.current = to; setN(to); show.now(to > 4 ? FULL : BARE); if (still()) show.settle(); };
  const up = w < 560, frame = { cols: [-0.9, 22.9] as [number, number], rows: [0, ROWS] as [number, number], c: half(up ? Math.min(24, w / 12.8) : Math.min(42, w / 24.6)), up, pad: 0 };
  // players in the top row lean out over the edge
  frame.pad = Math.floor(frame.c * 0.4);
  return (
    <Box title="What the colours, shapes and lines on the pitch mean">
      <div className="sq-acts mid top sc-steps">
        {ADDS.map(([name], i) => <button key={name} type="button" className={n === i ? "chip on" : "chip"} aria-pressed={n === i} onClick={() => pick(i)}>{name}</button>)}
      </div>
      <p className="sq-say" aria-live="polite" aria-atomic="true">{ADDS[n][1]}{up && n > 4 && " The pitch stands on its end here, with red at the bottom."}</p>
      <div ref={box}>{w > 0 && <Pitch show={show} whole frame={frame} />}</div>
      <p className="sr-only">The pitch has {players} players and {bags} tackle bags on it, with each team's fans behind its try line. The buttons build it up from plain squares, in red or in blue with white stripes. Then each gets the shape of its job, solid for a defender and glass for a runner. Then come the runners' stamina as liquid, the balls and both teams' routes.</p>
    </Box>
  );
}
