import { useMemo, useState } from "react";
import Box from "../../components/Box";
import Quant, { type QBand, type QSeries } from "../../components/charts/Quant";
import Slider from "../../components/charts/Slider";
import { odds } from "../../components/fishman/odds";
import { Bot } from "../../lib/fishman/rules/bot";
import { NORMAL, Reel, type Fish, type Swim as Way } from "../../lib/fishman/rules/fishing";
import { Rng } from "../../lib/fishman/rules/rng";
import { fmt } from "../../lib/format";
import { LATE } from "./facts";

const WAYS: [Way, string][] = [["smooth", "Smooth"], ["dart", "Dart"], ["floater", "Floater"], ["sinker", "Sinker"], ["mixed", "Mixed"]];
const LONG = 8, FIGHTS = 200;
const made = (swim: Way, hard: number): Fish => ({ id: swim, name: swim, size: 1, hard: hard as Fish["hard"], swim, rarity: "common", points: 0 });

/** Eight seconds of one fight, read every tenth of a second: how high the fish is, and the liquid of the computer player chasing it, stretched as far as a fish it holds. */
function watch(fish: Fish, seed: number) {
  const reel = new Reel(fish, NORMAL, new Rng(seed)), bot = new Bot(LATE, seed), path: QSeries["pts"] = [], liquid: QBand["pts"] = [];
  let inside = 0, turns = 0, aim = reel.target, moved = false;
  for (let i = 0; i <= LONG * 60; i++) {
    if (i % 6 === 0) { const out = reel.inside ? reel.out : 0; path.push([i / 60, reel.fish * 100]); liquid.push([i / 60, (reel.zone + Math.min(0, out)) * 100, (reel.zone + reel.span + Math.max(0, out)) * 100]); }
    reel.step(1 / 60, bot.reel(reel));
    inside += Number(reel.inside);
    // a dash aims afresh at every step, and that's still one decision
    const moves = reel.target !== aim;
    turns += Number(moves && !moved);
    moved = moves;
    aim = reel.target;
  }
  return { path, liquid, inside: Math.round((inside / (LONG * 60)) * 100), turns, top: fmt(reel.topSpeed, 2) };
}

/** How each kind of fish moves through a fight, at any difficulty. */
export default function Swim() {
  const [way, setWay] = useState<Way>("smooth"), [hard, setHard] = useState(3), [seed, setSeed] = useState(19077);
  const fish = useMemo(() => made(way, hard), [way, hard]), run = useMemo(() => watch(fish, seed), [fish, seed]);
  const won = useMemo(() => Math.round(odds(fish, NORMAL, LATE, FIGHTS) * 100), [fish]);
  return (
    <Box title="Making a fish drift, dart, float or sink">
      <div className="sq-acts fm-ways">{WAYS.map(([id, name]) => <button type="button" key={id} className={id === way ? "chip on" : "chip"} aria-pressed={id === way} onClick={() => setWay(id)}>{name}</button>)}</div>
      <Slider label="Difficulty" min={1} max={5} value={hard} onChange={setHard} unit="of 5" />
      <Quant h={340} x={{ min: 0, max: LONG, step: 1, minor: 2, title: "Time in the fight, seconds", unit: "seconds", digits: 1 }}
        panels={[{
          y: { min: 0, max: 100, step: 20, minor: 2, title: "Height above the bed, % of the depth", unit: "%", digits: 0 },
          bands: [{ name: "Liquid, moved by the computer", pts: run.liquid, fade: 0.34 }],
          // the liquid's two edges, because its fill is faint on its own
          series: [{ name: "Fish", pts: run.path, r: 2, every: 2 }, ...([1, 2] as const).map((k): QSeries => ({ name: `Edge ${k}`, quiet: true, mark: "none", tone: "mark", pts: run.liquid.map((q) => [q[0], q[k]]) }))],
        }]}
        alt={`The height of a ${way} fish of difficulty ${hard} over ${LONG} seconds, with the liquid of a computer player that acts ${LATE} seconds late chasing it. The fish changes its mind ${run.turns} times, at up to ${run.top} depths a second, and is in the liquid ${run.inside}% of the time. The computer wins ${won}% of ${FIGHTS} fights like it.`} />
      <dl className="fm-save even" aria-live="polite">
        {[["Fish's top speed, depths/s", run.top], ["New heights it picked", `${run.turns}`], ["Time in the liquid", `${run.inside}%`], [`Share of ${FIGHTS} fights the computer wins`, `${won}%`]].map(([dt, dd]) => <div key={dt} aria-atomic><dt>{dt}</dt><dd>{dd}</dd></div>)}
      </dl>
      <div className="sq-acts mid"><button type="button" className="chip" onClick={() => setSeed(seed + 1)}>Show another fight</button></div>
    </Box>
  );
}
