import { useState } from "react";
import Box from "../../components/Box";
import Quant, { type Mark, type Tone } from "../../components/charts/Quant";
import { fmt } from "../../lib/format";
import data from "./data.json";

const DRAWN: { tone: Tone; mark: Mark; dash?: boolean }[] = [{ tone: "ink", mark: "dot" }, { tone: "mid", mark: "square" }, { tone: "mid", mark: "tri", dash: true }, { tone: "mark", mark: "diamond" }];

/** How often each fish is landed by a computer player that acts later and later, on both settings. */
export default function Everyone() {
  const [easier, setEasier] = useState(false), fish = data.everyone[easier ? "easier" : "normal"], end = fish[0].pts.length - 1;
  return (
    <Box title="Chance of the computer winning the fight, by how late it reacts" sub="%">
      <div className="sq-acts fm-ways">{["Normal setting", "Easier setting"].map((name, i) => <button type="button" key={name} className={easier === !!i ? "chip on" : "chip"} aria-pressed={easier === !!i} onClick={() => setEasier(!!i)}>{name}</button>)}</div>
      <Quant h={360} x={{ min: 0, max: 1.3, step: 0.2, minor: 2, title: "How late the computer is, seconds", unit: "seconds late", digits: 1 }}
        panels={[{
          y: { min: 0, max: 105, step: 20, minor: 2, title: "Chance of winning the fight, %", unit: "%", digits: 0 },
          series: fish.map((f, i) => ({ name: f.name, pts: f.pts as [number, number][], ...DRAWN[i], r: 3.2 })),
        }]}
        foot={`${fmt(data.fights)} simulated fights for each point, all played by a computer`}
        alt={`The share of fights a computer player wins on the ${easier ? "Easier" : "normal"} setting, from 0.1 to 1.2 seconds late. ${fish.map((f) => `${f.name}: ${fmt(f.pts[0][1])}% to ${fmt(f.pts[end][1])}%`).join(". ")}.`} />
    </Box>
  );
}
