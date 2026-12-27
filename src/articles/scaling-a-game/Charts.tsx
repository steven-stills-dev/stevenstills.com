import { useState } from "react";
import Box from "../../components/Box";
import Quant, { type Axis, type QSeries } from "../../components/charts/Quant";
import Slider from "../../components/charts/Slider";
import { PACE } from "../../lib/fishman/abyss/kit";
import { SCALE } from "../../lib/fishman/abyss/pool";
import { fmt } from "../../lib/format";
import data from "./data.json";

const NAMES = ["Shallows", "Glacier bottom", "Deep water", "Sinking abyss"], SHORT = ["Shallows", "Glacier", "Deep", "Abyss"];
const levels: Axis = { min: 0.7, max: 4.3, step: 1, ticks: SHORT.map((name, i) => [i + 1, name]), title: "Level" };
const list = (all: number[]) => all.map((v, i) => `${NAMES[NAMES.length - all.length + i]} ${v}`).join(", ");
/** The table's cells: one a level, and nothing where there is no number. */
const cells = (all: number[], digits = 0) => [...Array<string>(NAMES.length - all.length).fill(""), ...all.map((v) => fmt(v, digits))];
const points = (all: number[]) => all.map((v, i): [number, number] => [NAMES.length - all.length + i + 1, v]);

/** How many fights in 100 with the rarest creature of each level a computer loses, with that level's gear, with older gear and with a creature that is no stronger for living deeper. */
export function Fair() {
  const [late, set] = useState(data.late), { own, above, flat } = data.fair.find((f) => f.late === late)!;
  const lines: [string, number[], Partial<QSeries>][] = [["Gear from the level above", above, { tone: "ink", mark: "square" }], ["This level's gear", own, { tone: "mark", r: 4 }], ["This level's gear, no extra strength", flat, { tone: "mid", mark: "diamond", dash: true }]];
  return (
    <Box title="Keeping every level equally hard" sub={`${fmt(data.fights, 0)} fights a level`}>
      <Slider label="Computer's reaction time" min={0.1} max={0.7} step={0.1} value={late} onChange={(v) => set(Math.round(v * 10) / 10)} unit="seconds" digits={1} />
      <div className="sg-tight"><Quant h={360} tip={(x) => NAMES[x - 1]} x={levels}
        alt={`Chance of losing the fight with the rarest creature on each level, as a percentage, for a computer that acts ${late} seconds late. ${lines.map(([name, all]) => `${name}: ${list(all)}`).join(". ")}.`}
        panels={[{
          y: { min: 0, max: 100, step: 20, minor: 2, title: "Chance of losing the fight, %", unit: "%", digits: 0 },
          notes: [above[2], own[3]].filter((y) => y >= 3).map((y) => ({ x: 4, y, text: `${y}%`, dx: -24, dy: -12 })),
          series: lines.map(([name, all, look]): QSeries => ({ name, pts: points(all), ...look })),
          table: { at: "tl", from: 960, head: ["Chance of losing,\u00a0%", ...SHORT], rows: lines.map(([name, all]) => [name, ...cells(all)]) },
        }]} /></div>
    </Box>
  );
}

/** How many times dearer the game makes each piece than the one before it. */
const OURS = SCALE * PACE;
/** How many casts it takes to pay for the next line at each level, for any growth in prices. It opens on prices that grow as fast as the points do. */
export function Prices() {
  const [grows, set] = useState(SCALE), of = (g: number) => data.prices.find((p) => p.grows === g)!.casts;
  const lines: [string, number[], Partial<QSeries>][] = [["The game's prices", of(OURS), { tone: "ink", mark: "square" }], ["Your prices", of(grows), { tone: "mark", r: 4 }]];
  return (
    <Box title="Pricing the next line" sub={`average of ${fmt(data.games, 0)} games`}>
      <Slider label="Each piece of gear costs" min={2} max={8} value={grows} onChange={set} unit="times the one before" />
      <div className="sg-tight"><Quant h={340} tip={(x) => NAMES[x - 1]} x={levels}
        alt={`Casts to pay for the next line when a catch is worth four times as much as on the level above. ${data.prices.map((p) => `Prices growing by ${p.grows}: ${list(p.casts)}`).join(". ")}. The game's prices grow by six.`}
        panels={[{
          y: { min: 0, max: 10, step: 2, minor: 2, title: "Casts to pay for the next line", unit: "casts", digits: 1 },
          notes: lines.map(([, all], i) => ({ x: 4, y: all[3], text: `${fmt(all[3], 1)} casts`, ...((i === 1) === (grows >= OURS) ? { dx: -24, dy: -10 } : { dx: 0, dy: 18 }) })).slice(+(grows === OURS)),
          series: lines.map(([name, all, look]): QSeries => ({ name, pts: points(all), ...look })),
          table: { at: "tl", from: 780, head: ["Casts", ...SHORT], rows: lines.map(([name, all]) => [name, ...cells(all, 1)]) },
        }]} /></div>
    </Box>
  );
}
