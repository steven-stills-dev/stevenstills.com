import { useRef, useState } from "react";
import Box from "../../components/Box";
import Lake, { begin } from "../../components/fishman/Lake";
import { still } from "../../components/squad/Parts";
import { STAND } from "../../lib/fishman/draw/angler";
import type { Scene } from "../../lib/fishman/draw/scene";
import { Bot } from "../../lib/fishman/rules/bot";
import { NORMAL } from "../../lib/fishman/rules/fishing";
import type { Spring } from "../../lib/fishman/play/clock";

const PARTS = [["water", "Waves"], ["line", "Tension"], ["drops", "Splash"], ["weight", "Weight"]] as const;
type Part = (typeof PARTS)[number][0];
/** The pieces of the game's scene that this picture takes away. */
type Inside = { jelly: Spring; surface: { top: Float32Array }; clock: { frozen: number }; drops: unknown[]; trail: unknown[]; beads: unknown[]; trauma: number; sag: (...a: unknown[]) => number };
/** Hold a spring still. */
const fix = (s: Spring, x: number) => { [s.x, s.v] = [x, 0]; };

/** One cast and one catch, over and over, with the parts that make it look like fishing switched on one at a time. */
export default function Layers() {
  const [on, setOn] = useState<Part[]>([]), [run, setRun] = useState(() => !still()), parts = useRef(on), bot = useRef(new Bot(0.12));
  parts.current = on;
  const dress = (scene: Scene) => {
    const s = scene as unknown as Inside, { man } = scene, has = (p: Part) => parts.current.includes(p), { step, on: answer } = scene, sag = s.sag;
    // someone who asked for less motion has pressed Play to get here, so they see the parts too, without the shake
    scene.look = { calm: false, shake: !still() };
    const strip = () => {
      if (!has("water")) s.surface.top.fill(0);
      if (!has("line")) fix(man.at.flex, 0);
      if (!has("drops")) [s.drops, s.trail, s.beads] = [[], [], []];
      if (has("weight")) return;
      for (const k of ["sway", "knees", "lean", "heel", "toe", "tail", "hat"] as const) fix(man.at[k], STAND[k]);
      fix(man.squash, 1); fix(man.hop, 0); fix(s.jelly, s.jelly.to);
      s.trauma = s.clock.frozen = 0;
    };
    scene.step = (ms, session) => { const dt = step.call(scene, ms, session); strip(); return dt; };
    scene.on = (ev, session) => { answer.call(scene, ev, session); strip(); };
    s.sag = (...a) => (has("line") ? sag.apply(s, a) : 0);
  };
  return (
    <Box title="Adding impact to catching a fish" alt="The computer casts, hooks a Chubb-esque Rectangle, lands it and throws it back, over and over. With every effect off, the shapes slide about on flat water. Waves sends each knock along the top of the water. Tension lets the line sag and pull tight, and bends the rod. Splash throws up drops. Weight makes the angler lean, squash and hop, shakes the screen and stops time for 80 milliseconds as the fish comes out.">
      <div className="sq-acts fm-ways fm-four">{PARTS.map(([id, name]) => <button type="button" key={id} className={on.includes(id) ? "chip on" : "chip"} role="switch" aria-checked={on.includes(id)} onClick={() => setOn(on.includes(id) ? on.filter((p) => p !== id) : [...on, id])}>{name}</button>)}</div>
      <Lake make={() => begin("ready", { fish: "puffer", t: { ...NORMAL, waitMin: 1, waitMax: 1.6 } })} hand={(s) => bot.current.hold(s, 0.62)} dress={dress} frozen={!run}>
        <button type="button" className="chip fm-go" onClick={() => setRun(!run)}>{run ? "Pause" : "Play"}</button>
      </Lake>
    </Box>
  );
}
