import { useState } from "react";
import Box from "../../components/Box";
import Quant from "../../components/charts/Quant";
import Slider from "../../components/charts/Slider";
import { fmt } from "../../lib/format";
import data from "./data.json";

const { price, usual, matches } = data, at = (cheers: number) => price.find((p) => p.cheers === cheers)!, widest = Math.max(...price.map((p) => p.counts.length));
const spread = (counts: number[]) => { const all = counts.flatMap((n, tries) => Array<number>(n).fill(tries)); return `${all[Math.floor(all.length * 0.1)]} to ${all[Math.floor(all.length * 0.9)]}`; };

/** What the price of a tackler does to the number of tries. */
export function Price() {
  const [cheers, set] = useState(usual), now = at(cheers), then = at(usual);
  return (
    <Box title="Tries in a match, by the price of a tackler" sub={`${matches} matches`}>
      <Slider label="Price of a tackler" min={price[0].cheers} max={price[price.length - 1].cheers} step={10} value={cheers} onChange={set} unit="cheers" />
      <Quant h={340} legend={false} tip={(x) => `${x} ${x === 1 ? "try" : "tries"}`}
        alt={`A histogram of tries in ${matches} simulated matches. ${price.map((p) => `With tacklers at ${p.cheers} cheers the average is ${p.tries}`).join(". ")}. The game's price is ${usual}.`}
        x={{ min: -1, max: Math.ceil(widest / 5) * 5, step: 10, minor: 5, title: "Tries in a match, both teams", unit: "tries" }}
        panels={[{
          y: { min: 0, max: 60, step: 20, minor: 2, title: "Matches", unit: "matches", digits: 0 },
          bars: [{ name: "Matches", pts: now.counts.map((n, i): [number, number] => [i, n]), w: 0.8, tone: "mid" }],
          rules: [{ x: now.tries, text: `Average ${fmt(now.tries, 1)}` }],
          table: { at: "tr", from: 780, head: ["", "Your price", "SCRUM's price"], rows: [["Tackler, cheers", String(cheers), String(usual)], ["Average tries", fmt(now.tries, 1), fmt(then.tries, 1)], ["Middle 80%, tries", spread(now.counts), spread(then.counts)]] },
        }]} />
    </Box>
  );
}
