import { useRef, useState } from "react";
import Box from "../../components/Box";
import { still } from "../../components/squad/Parts";
import { Actor, MOVES, PACE, POSED, tempo, type Move } from "./moves";
import { floor, put, shade, useScene } from "./Stage";
import { THEMES } from "../../lib/fishman/draw/theme";
import { OWN, themed, TIGERS } from "./drawn";

/** How far each tiger reaches to its left and right in any move, in hundredths of its height, and how large it's drawn beside the Centiger. */
const ROOM = [[-100, 142, 0.86], [-105, 156, 0.95], [-90, 236, 1]], TOP = 232;
const WORDS: Record<Move, string> = { Idle: "It breathes, blinks and looks about.", Run: "It runs on the spot.", Jump: "It crouches, jumps and lands in another crouch.", Taunt: "", "Melee attack": "", "Magic attack": "It gathers a striped ball, throws it and is pushed back." };
const TAUNT = ["It hops from foot to foot and sticks its tongue out.", "It bows, wiggles its hips and springs up.", "It thumps its spear, tosses its crown and beckons."], HIT = ["It throws itself forward, head first.", "It rears up and swipes with a front paw.", "It swings the spear over its head and down."];

/** Steven's own colours, then the five the other games come in. */
const COLOURS = [{ name: "My colours", paint: OWN }, ...THEMES.map((t) => ({ name: t.name, paint: themed(t) }))];

/** All six moves for all three tigers. */
export default function Player() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), [who, setWho] = useState(1), [move, setMove] = useState<Move>("Idle"), [hue, setHue] = useState(0);
  const all = useRef<Actor[]>([]), at = useRef(1), last = useRef<Move>("Idle"), gone = useRef(0);
  if (!all.current.length) all.current = TIGERS.map((t, i) => new Actor(t, i));
  const redraw = useScene(box, canvas, () => ({
    tall: (w) => Math.min(400, Math.max(210, w * 0.62)),
    step: (real, pace) => { const a = all.current[at.current]; if (a.move === "Run" && pace < 1) { a.play("Idle"); setMove("Idle"); } const ms = a.clip.loop ? real * pace : real; a.step(ms); if (a.move === "Run") gone.current += (PACE[at.current] * ms) / tempo(a.size); },
    paint: (g, w, h) => {
      const a = all.current[at.current], [l, r, big] = ROOM[at.current], y = h - 26, s = Math.min((w / 318) * (big + (1 - big) * 0.6), ((h - 34) / TOP) * big), x = w / 2 - ((l + r) / 2) * s, p = a.pose, jolt = still() ? 0 : a.shake * [1, 1.6, 3.4][at.current];
      g.save(); g.translate(0, Math.sin(performance.now() / 11) * jolt); floor(g, w, y);
      if (a.move === "Run") { g.beginPath(); for (let i = -1; i < 9; i++) { const from = ((((i * 47 - gone.current) % 423) + 423) % 423) * s - 40 * s; g.moveTo(from, y + 8 + (i % 2) * 7); g.lineTo(from + (12 + (i % 3) * 7) * s, y + 8 + (i % 2) * 7); } g.stroke(); }
      shade(g, x + (p.x ?? 0) * s, y + 3, 50 * s, -(p.y ?? 0));
      put(g, a.shapes(), x, y, s, a.paint.line); g.restore();
    },
  }));
  const play = (m: Move) => {
    const a = all.current[at.current];
    last.current = m; setMove(m);
    if (still()) { a.seek(m, POSED[m][at.current]); redraw.current(); } else { a.done = () => setMove("Idle"); a.play(m); }
  };
  const pick = (i: number) => { at.current = i; setWho(i); play(last.current); };
  const dye = (i: number) => { setHue(i); all.current.forEach((a) => (a.paint = COLOURS[i].paint)); redraw.current(); };
  const says = `${TIGERS[who].name}, ${move.toLowerCase()}. ${move === "Taunt" ? TAUNT[who] : move === "Melee attack" ? HIT[who] : WORDS[move]}`;
  return (
    <Box title="Animating six moves for each tiger" alt={says}>
      <div className="sq-acts tg-pick" style={{ "--n": 3 } as React.CSSProperties} role="group" aria-label="Tiger">{TIGERS.map((t, i) => <button key={t.name} type="button" className={who === i ? "chip tg-one on" : "chip tg-one"} aria-pressed={who === i} onClick={() => pick(i)}>{t.name}</button>)}</div>
      <div ref={box} className="tg-stage sq-press" onClick={() => play(MOVES[(MOVES.indexOf(last.current) + 1) % MOVES.length])}><canvas ref={canvas} aria-hidden="true" /></div>
      <div className="sq-acts tg-moves" style={{ "--n": 3 } as React.CSSProperties} role="group" aria-label="Move">{MOVES.map((m) => <button key={m} type="button" className={move === m ? "chip tg-one on" : "chip tg-one"} aria-pressed={move === m} onClick={() => play(m)}>{m}</button>)}</div>
      <div className="sq-acts tg-hues" role="group" aria-label="Colours">{COLOURS.map(({ name, paint }, i) => <button key={name} type="button" aria-label={name} title={name} aria-pressed={hue === i} onClick={() => dye(i)}><i style={{ background: `linear-gradient(135deg, ${paint.fur[0]} 50%, ${paint.stripe[0]} 50%)` }} /></button>)}</div>
    </Box>
  );
}
