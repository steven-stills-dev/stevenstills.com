import { useRef, useState } from "react";
import Box from "../../components/Box";
import { still } from "../../components/squad/Parts";
import { MEDIUM } from "./drawn";
import { Actor } from "./moves";
import { floor, put, shade, useScene } from "./Stage";

const PARTS = [["between", "In-between frames"], ["smear", "Smear frames"]] as const;
type Part = (typeof PARTS)[number][0];
/** How much slower than its real run, so that the frames can be seen, and the drawings in a stride before any are added. */
const SLOW = 0.3, FEW = 4;

/** The medium tiger's run, slowed down, with the frames between its key drawings switched on and off. */
export default function Legs() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), [on, setOn] = useState<Part[]>([]), actor = useRef<Actor>(), parts = useRef(on);
  const a = (actor.current ??= new Actor(MEDIUM, 1));
  const redraw = useScene(box, canvas, () => {
    a.seek("Run", 30);
    return {
      tall: (w) => Math.min(330, Math.max(190, w * 0.5)),
      step: (ms, pace) => a.step(ms * SLOW * pace),
      paint: (g, w, h) => {
        const y = h - 18, s = Math.min(w / 240, (h - 24) / 150), x = w / 2 + 6 * s, each = a.clip.ms / FEW, now = a.t;
        a.smear = parts.current.includes("smear"); a.weight = parts.current.includes("between");
        if (!a.weight) a.t = Math.floor(now / each) * each + each / 2;
        floor(g, w, y); shade(g, x, y + 3, 50 * s, 0); put(g, a.shapes(), x, y, s); a.t = now;
      },
    };
  });
  const flip = (id: Part) => { parts.current = on.includes(id) ? on.filter((p) => p !== id) : [...on, id]; setOn(parts.current); redraw.current(); };
  return (
    <Box title="Adding frames to a run" alt={`The medium tiger runs on the spot${still() ? "" : " at about a third of its real speed"}. ${on.includes("between") ? "Its legs pass through every bend between straight and fully bent." : "It jumps between four drawings in each stride."}${on.includes("smear") ? " A leg that swings fast is drawn longer and wider, back towards where it was." : ""}`}>
      <div className="sq-acts fm-ways" style={{ justifyContent: "center" }}>{PARTS.map(([id, name]) => <button type="button" key={id} className={on.includes(id) ? "chip on" : "chip"} role="switch" aria-checked={on.includes(id)} onClick={() => flip(id)}>{name}</button>)}</div>
      <div ref={box} className="tg-stage"><canvas ref={canvas} aria-hidden="true" /></div>
    </Box>
  );
}
