import { useRef, useState } from "react";
import Box from "../../components/Box";
import { STEP } from "../../components/fishman/Lake";
import { useLoop } from "../../components/fishman/useLoop";
import { still } from "../../components/squad/Parts";
import { DEEP, Dive } from "../../lib/fishman/abyss/dive";
import { fresh } from "../../lib/fishman/abyss/kit";
import { SCALE, metres } from "../../lib/fishman/abyss/pool";
import { Sea } from "../../lib/fishman/abyss/scene";
import { Rng } from "../../lib/fishman/rules/rng";
import { fmt } from "../../lib/format";

/** The narrowest the game's sea is drawn. A smaller box gets a smaller picture of it. */
const NARROW = 320;
/** Two casts of the same hook. The first keeps the speed it has in the shallows and the second takes as long over every level. Nothing bites, so both go all the way down. */
const WAYS = ["At a steady speed", `${DEEP.sink} seconds a level`];
/** At a steady speed, a level four times as deep takes four times as long. */
const steady = (v: number) => DEEP.sink * (v > 1 ? Math.log(SCALE) * SCALE ** (v - 1) : 1);
const cast = () => new Dive({ ...DEEP, waitMin: 1e6, waitMax: 1e6 }, new Rng(7), { ...fresh(), line: 3, rod: 3, reel: 3 });

export default function Sinking() {
  const box = useRef<HTMLDivElement>(null), sheets = useRef<(HTMLCanvasElement | null)[]>([]), press = useRef(false);
  const [at, setAt] = useState<[number, number][]>([[0, 0], [0, 0]]), [going, setGoing] = useState(false), [said, setSaid] = useState("");

  useLoop(box, () => {
    const calm = still(), seas = WAYS.map((_, i) => { const dive = cast(); return { dive, scene: new Sea(sheets.current[i]!, { calm, shake: false }, dive.kit), secs: 0 }; });
    let left = 0, on = false, falling = 0, down = !calm;
    const step = (held: boolean) => seas.forEach((sea, i) => {
      const { dive, scene } = sea, sinks = dive.sinking;
      if (sinks) { if (!i) dive.t.sink = steady(dive.v); sea.secs += STEP; }
      for (const ev of dive.step(STEP, held && (sinks || dive.state === "ready"))) scene.on(ev, dive);
    });
    const tell = () => {
      setAt(seas.map(({ dive, secs }) => [metres(dive.v), secs]));
      const sinking = seas.filter(({ dive }) => dive.sinking).length, landed = sinking < falling;
      on = sinking > 0 || seas.some(({ dive }) => dive.state === "charge" || dive.state === "fly");
      setGoing(sinking > 0);
      falling = sinking;
      if (landed) setSaid(seas.map(({ dive, secs }, i) => `${WAYS[i]}: ${fmt(metres(dive.v), 0)} metres after ${fmt(secs, 1)} seconds`).join(". "));
    };
    return {
      fit: () => {
        seas.forEach(({ scene }, i) => {
          const { clientWidth: w, clientHeight: h } = sheets.current[i]!.parentElement!, k = Math.max(1, NARROW / w), [W, H] = [w * k, h * k];
          scene.resize(W, H, { x: 0, y: 0, w: W, h: H });
        });
        // with less motion it opens where the quicker one gets to the bottom, once the seas have a size to do it in
        if (!down) { down = true; step(true); for (let i = 0; i < 1200 && !(seas[1].dive.state === "wait" && !seas[1].dive.sinking); i++) step(false); step(true); tell(); }
        for (const { dive, scene } of seas) { if (calm) for (let i = 0; i < 90; i++) scene.step(STEP * 1000, dive); scene.draw(dive); }
      },
      frame: (ms, pace) => {
        const idle = !on && !press.current;
        if (idle && (calm || !pace)) return;
        for (const { dive, scene } of seas) scene.step(idle ? ms * pace : ms, dive);
        for (left += ms / 1000; left >= STEP; left -= STEP) {
          const held = press.current;
          press.current = false;
          // a press once both have stopped brings them up and casts again
          if (held && !on) seas.forEach((sea) => { if (sea.dive.state !== "ready") { const { kit } = sea.dive; sea.dive = Object.assign(cast(), { kit }); } sea.secs = 0; });
          step(held);
        }
        tell();
        for (const { dive, scene } of seas) scene.draw(dive, left / STEP);
      },
    };
  });

  const go = () => { press.current = true; };
  return (
    <Box title="Making every level take 1.7 seconds" alt="FISH MAN ABYSS twice, side by side. A press casts both hooks. The one that takes 1.7 seconds a level reaches the bottom of the abyss at 7,680 metres after 6.8 seconds. The one at a steady speed is only at about 500 metres by then.">
      <div ref={box} className="sg-two sq-press" onClick={go}>
        {WAYS.map((way, i) => (
          <div key={way}>
            <p><span>{way}</span></p>
            <div className="fm-lake"><canvas ref={(el) => { sheets.current[i] = el; }} aria-hidden="true" /></div>
            <p aria-hidden="true"><b>{fmt(at[i][0], 0)} m</b> <span>{fmt(at[i][1], 1)} s</span></p>
          </div>
        ))}
      </div>
      <div className="sq-acts mid"><button type="button" className="chip fm-go" onClick={go}>{going ? "Stop" : "Cast"}</button></div>
      <p className="sr-only" aria-live="polite">{said}</p>
    </Box>
  );
}
