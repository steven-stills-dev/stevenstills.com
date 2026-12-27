import { useState, type CSSProperties } from "react";
import Box from "../../components/Box";
import Slider from "../../components/charts/Slider";
import { GEAR, PACE } from "../../lib/fishman/abyss/kit";
import { SCALE, TOP, CREATURES } from "../../lib/fishman/abyss/pool";
import { WATERS } from "../../lib/fishman/abyss/waters";
import { fmt } from "../../lib/format";
import Creature from "./Creature";

const NAMES = [...WATERS.map((w) => w.name), "Secret level"], DARK = WATERS[3].line;
/** How tall the picture of the sea is drawn, in the units of its own paths. */
const TALL = 500;

/** The price of the line that opens a level, in two figures as in the game. */
const price = (i: number, grows: number) => Number((GEAR.line[1].price * (grows * PACE) ** (i - 1)).toPrecision(2));

/** The sea down to the secret, true to scale on the left and as the game shows it on the right, for any number of times deeper. */
export default function Levels() {
  const [grows, set] = useState(SCALE), foot = NAMES.map((_, i) => TOP * grows ** i), y = (metres: number) => ((metres / foot[4]) * TALL).toFixed(2);
  /** The top of a band, from where it is to scale to where its row starts. */
  const top = (i: number) => { const a = i ? y(foot[i - 1]) : 0, c = (i * TALL) / 5; return `M0 ${a}H22C62 ${a} 60 ${c} 100 ${c}`; };
  return (
    <Box title="Growing every level by the same number"
      alt={`The levels of the sea down to the secret one. ${NAMES.map((name, i) => `${name}: down to ${fmt(foot[i], 0)} metres, ${i < 4 ? `${fmt(10 * grows ** i, 0)} points for a common catch, ` : ""}${i ? `${fmt(price(i, grows), 0)} points for the line that reaches it` : "the first line is free"}`).join(". ")}. Drawn to scale, the shallows end ${fmt((100 * TOP) / foot[4], 1)}% of the way down.`}>
      <Slider label="Each level is" min={2} max={6} value={grows} onChange={set} unit="times the one above" />
      <div className="sg-sea" aria-hidden="true">
        <p className="sg-head"><span>Depth, to scale</span><span>Level and its creatures</span><span>Down to, m</span><span>Common catch, points</span><span>Line price, points</span></p>
        <div className="sg-true"><svg viewBox={`0 0 100 ${TALL}`} preserveAspectRatio="none">
          {NAMES.map((name, i) => {
            const b = y(foot[i]), d = ((i + 1) * TALL) / 5, path = `${top(i)}V${d}C60 ${d} 62 ${b} 22 ${b}H0Z`;
            return <path key={name} d={path} fill={WATERS[i]?.water ?? DARK} style={{ d: `path("${path}")` } as CSSProperties} />;
          })}
          {[3, 4].map((i) => <path key={i} className="edge" d={top(i)} style={{ d: `path("${top(i)}")` } as CSSProperties} />)}
        </svg></div>
        <div className="sg-rows">
          {NAMES.map((name, i) => (
            <div key={name} style={{ background: WATERS[i]?.water ?? DARK, color: i ? WATERS[3].light : WATERS[0].dark }}>
              <b>{name}</b>
              <span className="sg-four">{i < 4 ? CREATURES.filter((c) => c.water === i).map((c) => <Creature key={c.id} id={c.id} />) : [0, 1, 2, 3].map((k) => <i key={k}>?</i>)}</span>
              <span>{fmt(foot[i], 0)}</span><span>{i < 4 ? fmt(10 * grows ** i, 0) : "?"}</span><span>{i ? fmt(price(i, grows), 0) : "Free"}</span>
            </div>
          ))}
        </div>
      </div>
    </Box>
  );
}
