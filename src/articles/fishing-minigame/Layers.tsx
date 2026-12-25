import { useRef, useState } from "react";
import Box from "../../components/Box";
import Lake, { begin } from "../../components/fishman/Lake";
import { still } from "../../components/squad/Parts";
import type { Scene } from "../../lib/fishman/draw/scene";
import { Bot } from "../../lib/fishman/rules/bot";
import { NORMAL } from "../../lib/fishman/rules/fishing";
import type { Spring } from "../../lib/fishman/play/clock";

const PARTS = [
  ["water", "Water", "The water is a row of columns. The two beside each one pull on it, so a knock runs along the top as a wave."],
  ["line", "Line", "The line hangs loose while it waits and pulls tight when something bites, and the rod bends with it."],
  ["drops", "Drops", "Anything that hits the water throws drops up, and more of them for a bigger fish."],
  ["weight", "Weight", "The angler leans, squashes and hops, the screen shakes, and time stops for 80 milliseconds as the fish comes out."],
] as const;
type Part = (typeof PARTS)[number][0];
/** The pieces of the game's scene that this picture takes away. */
type Inside = Record<"lean" | "squash" | "hop" | "hat" | "bend" | "jelly", Spring> & { surface: { top: Float32Array }; clock: { frozen: number }; drops: unknown[]; trail: unknown[]; beads: unknown[]; trauma: number; sag: (...a: unknown[]) => number };
const REST = { lean: 0, squash: 1, hop: 0, hat: 0 };

/** One cast and one catch, over and over, with the parts that make it look like fishing switched on one at a time. */
export default function Layers() {
  const [on, setOn] = useState<Part[]>([]), [last, setLast] = useState(-1), [run, setRun] = useState(() => !still()), parts = useRef(on), bot = useRef(new Bot(0.12));
  parts.current = on;
  const dress = (scene: Scene) => {
    const s = scene as unknown as Inside, has = (p: Part) => parts.current.includes(p), { step, on: answer } = scene, sag = s.sag;
    // someone who asked for less motion has pressed Play to get here, so they see the parts too, without the shake
    scene.look = { calm: false, shake: !still() };
    const strip = () => {
      if (!has("water")) s.surface.top.fill(0);
      if (!has("line")) s.bend.x = s.bend.v = 0;
      if (!has("drops")) [s.drops, s.trail, s.beads] = [[], [], []];
      if (has("weight")) return;
      for (const [k, at] of Object.entries(REST)) Object.assign(s[k as keyof typeof REST], { x: at, v: 0 });
      Object.assign(s.jelly, { x: s.jelly.to, v: 0 });
      s.trauma = s.clock.frozen = 0;
    };
    scene.step = (ms, session) => { const dt = step.call(scene, ms, session); strip(); return dt; };
    scene.on = (ev, session) => { answer.call(scene, ev, session); strip(); };
    s.sag = (...a) => (has("line") ? sag.apply(s, a) : 0);
  };
  return (
    <Box title="One catch, with each effect on or off">
      <div className="sq-acts fm-ways">{PARTS.map(([id, name], i) => <button type="button" key={id} className={on.includes(id) ? "chip on" : "chip"} role="switch" aria-checked={on.includes(id)} onClick={() => { setLast(i); setOn(on.includes(id) ? on.filter((p) => p !== id) : [...on, id]); }}>{name}<b aria-hidden="true">{on.includes(id) ? "On" : "Off"}</b></button>)}</div>
      <Lake make={() => begin("ready", { fish: "puffer", t: { ...NORMAL, waitMin: 1, waitMax: 1.6 } })} hand={(s) => bot.current.hold(s, 0.62)} dress={dress} frozen={!run}>
        <button type="button" className="chip fm-go" onClick={() => setRun(!run)}>{run ? "Pause" : "Play"}</button>
      </Lake>
      <p className="sq-say" aria-live="polite">{last < 0 ? "These are only the shapes. Switch on one effect at a time." : PARTS[last][2]}</p>
      <p className="sr-only">The computer casts, hooks a Magma Puffer and lands it, over and over. With every part off, the shapes slide about on flat water.</p>
    </Box>
  );
}
