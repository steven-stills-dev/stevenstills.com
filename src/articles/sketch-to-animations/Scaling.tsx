import { useRef, useState } from "react";
import Box from "../../components/Box";
import Slider from "../../components/charts/Slider";
import { still } from "../../components/squad/Parts";
import { Actor, POSED } from "./moves";
import { floor, put, shade, useScene } from "./Stage";
import { RATIO, TIGERS } from "./drawn";

const tidy = (v: number) => String(Number(v.toFixed(2)));

/** The three tigers side by side, with the step between them under the reader's slider. A press makes all three jump. */
export default function Scaling() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), [ratio, setRatio] = useState(RATIO), now = useRef(RATIO), up = useRef(false), all = useRef<Actor[]>([]);
  if (!all.current.length) all.current = TIGERS.map((t, i) => { const a = new Actor(t, i); a.t = i * 700; a.pen = [1.45, 1.1, 1][i]; return a; });
  const redraw = useScene(box, canvas, () => ({
    tall: (w) => Math.min(440, Math.max(210, w * 0.6)),
    step: (ms, pace) => all.current.forEach((a, i) => { a.size = now.current ** i; a.step(a.clip.loop ? ms * pace : ms); }),
    paint: (g, w, h) => {
      const r = now.current, two = r * r, xs = [0, 50 + 66 * r, 50 + 130 * r + 64 * two], left = -76, right = xs[2] + 92 * two, s = Math.min(w / (right - left), (h - 40) / (190 * two)), y = h - 32, x0 = (w - (right + left) * s) / 2;
      floor(g, w, y);
      g.fillStyle = "#1D2421"; g.font = "600 13px Geist, system-ui, sans-serif"; g.textAlign = "center";
      for (const i of [2, 1, 0]) { const a = all.current[i], k = r ** i, x = x0 + xs[i] * s; shade(g, x + (a.pose.x ?? 0) * k * s, y + 2, 48 * k * s, -(a.pose.y ?? 0)); put(g, a.shapes(), x, y, k * s); }
      for (const i of [0, 1, 2]) { g.fillStyle = "#1D2421"; g.fillText(tidy(r ** i), x0 + xs[i] * s, h - 8); }
    },
  }));
  const jump = () => { if (still()) { up.current = !up.current; all.current.forEach((a, i) => a.seek(up.current ? "Jump" : "Idle", up.current ? POSED.Jump[i] : 0)); redraw.current(); } else all.current.forEach((a) => a.play("Jump")); };
  return (
    <Box title="Scaling three tigers by one ratio" sub="Height, baby tigers" alt={`The baby tiger, the medium tiger and the Centiger side by side. Each is ${ratio} times the height of the one before, so the medium tiger is ${tidy(ratio)} baby tigers tall and the Centiger is ${tidy(ratio * ratio)}. When all three jump, the bigger ones move more slowly.`}>
      <Slider label="Ratio" min={1.2} max={2} step={0.002} digits={3} value={ratio} onChange={(v) => { const to = Math.abs(v - RATIO) < 0.012 ? RATIO : v; now.current = to; setRatio(to); redraw.current(); }} />
      <div ref={box} className="tg-stage sq-press" onClick={jump}><canvas ref={canvas} aria-hidden="true" /></div>
      <div className="sq-acts mid"><button type="button" className="chip" onClick={jump}>Jump</button></div>
    </Box>
  );
}
