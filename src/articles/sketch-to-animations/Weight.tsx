import { useRef, useState } from "react";
import Box from "../../components/Box";
import { still } from "../../components/squad/Parts";
import { Actor, swipe } from "./moves";
import { floor, put, shade, useScene } from "./Stage";
import { MEDIUM } from "./drawn";

const PARTS = [["wind", "Wind-up"], ["timed", "Timing"], ["trail", "Trailing tail"], ["impact", "Impact"]] as const;
type Part = (typeof PARTS)[number][0];
const REST = 650;

/** One swipe over and over, with what gives it weight switched on a part at a time. */
export default function Weight() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), [on, setOn] = useState<Part[]>([]), actor = useRef<Actor>(), wait = useRef(REST), parts = useRef(on);
  parts.current = on;
  const a = (actor.current ??= new Actor(MEDIUM, 1));
  const dress = () => { const has = (p: Part) => parts.current.includes(p); a.weight = has("trail"); a.impact = has("impact"); return swipe(has("wind"), has("timed")); };
  const start = () => { a.own = dress(); wait.current = REST; if (still()) a.seek("Melee attack", a.own.hit! + 8); else a.play("Melee attack"); };
  const redraw = useScene(box, canvas, () => {
    a.done = () => { a.own = undefined; wait.current = REST; };
    if (still()) start();
    return {
      tall: (w) => Math.min(330, Math.max(190, w * 0.5)),
      step: (ms, pace) => { a.step(a.own ? ms : ms * pace); if (!a.own && (wait.current -= ms * pace) < 0) start(); },
      paint: (g, w, h) => {
        const y = h - 18, s = Math.min(w / 292, (h - 24) / 168), x = w / 2 - 22 * s;
        g.save(); g.translate(0, still() ? 0 : Math.sin(performance.now() / 11) * a.shake * 2.4); floor(g, w, y); shade(g, x + (a.pose.x ?? 0) * s, y + 3, 50 * s, 0); put(g, a.shapes(), x, y, s); g.restore();
      },
    };
  });
  const flip = (id: Part) => { parts.current = on.includes(id) ? on.filter((p) => p !== id) : [...on, id]; setOn(parts.current); start(); redraw.current(); };
  return (
    <Box title="Adding weight to an attack" alt="The medium tiger swipes with a front paw, over and over. With everything off it slides into the pose and out again at one speed. Wind-up makes it rear back first. Timing makes it hold the wind-up, hit in 0.08 seconds and hold again. Trailing tail lets the tail and the crown arrive after the body. Impact adds claw marks, a short freeze and a shake.">
      <div className="sq-acts fm-ways fm-four">{PARTS.map(([id, name]) => <button type="button" key={id} className={on.includes(id) ? "chip on" : "chip"} role="switch" aria-checked={on.includes(id)} onClick={() => flip(id)}>{name}</button>)}</div>
      <div ref={box} className="tg-stage"><canvas ref={canvas} aria-hidden="true" /></div>
    </Box>
  );
}
