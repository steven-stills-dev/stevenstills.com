import { useState } from "react";
import { useSize } from "../../lib/useSize";
import Box from "../Box";
import { DEEP, LOOK, Side } from "./Parts";
import type { Unit } from "./units";
import foes from "./foes.json";

/** What each fight is like, in the order the game opens them. */
const ABOUT: Record<string, string> = {
  tutorial: "Teaches the game one move at a time and only accepts the right one, so you can't lose it.",
  duel: "An army the same size as yours, played by the computer or by someone sitting next to you.",
  giant: "Walks from side to side, calls sheep to stand in front of it, knocks down walls and throws a boulder.",
  shipton: "Sends in aliens and drains your attacks. She has two moves to begin with and four once she's down to half her health.",
  colossus: "Covers 6 of the 16 columns and always has two moves on the way. All four of its moves change at half health.",
  hydra: "Has one head to begin with. Cut a head off and two smaller ones grow, until there are eight.",
  demons: "As wide as all four of your armies. Damage to either side fills a meter, and two generals land when it's full.",
};

/** The seven fights: who you face, drawn from the game's own boards, with how much health each side has. */
export default function Foes() {
  const [box, { w }] = useSize<HTMLDivElement>(), [on, pick] = useState(2), f = foes[on];
  const wide = w > 640, room = wide ? Math.min(560, w - 270) : w, c = Math.min(34, (room - 4) / f.rows), stage = Math.min(34, (room - 4) / 8) * DEEP, most = Math.max(...foes.map((v) => v.health[1]));
  const facts = [["Armies on your side", `${f.armies}`], [f.armies > 1 ? "Each army's health" : "Your health", `${f.health[0] / f.armies}`], ["Enemy health", `${f.health[1]}`], ["Players", f.two ? "1 or 2" : "1"]];
  return (
    <Box title="The seven fights">
      <div className="sq-acts mid top">
        {foes.map((v, i) => <button type="button" key={v.id} className={i === on ? "chip on" : "chip"} aria-pressed={i === on} onClick={() => pick(i)}>{v.name}</button>)}
      </div>
      <div ref={box} className={wide ? "sq-foes wide" : "sq-foes"}>
        {w > 0 && <>
          <svg className="sq-svg" width={room} height={stage + 4} aria-hidden="true"><g key={f.id} className="sq-fade" transform={`translate(${(room - f.rows * c) / 2} ${(stage - DEEP * c) / 2 + 2})`}>
            <rect width={f.rows * c} height={DEEP * c} rx={3} fill={LOOK.lit[1]} />
            <path fill="none" stroke={LOOK.line} opacity={0.12} d={[...Array.from({ length: f.rows - 1 }, (_, k) => `M${(k + 1) * c} 0v${DEEP * c}`), ...Array.from({ length: DEEP - 1 }, (_, k) => `M0 ${(k + 1) * c}h${f.rows * c}`)].join("")} />
            <Side units={f.foe as unknown as Unit[]} c={c} y={0} foe boss={f.id} cross={f.id === "demons"} />
            <rect width={f.rows * c} height={DEEP * c} rx={3} fill="none" stroke={LOOK.line} strokeWidth={1.5} />
          </g></svg>
          <div aria-live="polite">
            <p className="sq-about"><b>{f.name}</b> {ABOUT[f.id]}</p>
            <dl className="sq-facts">{facts.map(([n, v]) => <div key={n}><dt>{n}</dt><dd><span>{v}</span>{n.endsWith("health") && <i style={{ width: `calc((100% - 3em) * ${Number(v) / most})`, background: n !== "Enemy health" ? "var(--or-2)" : LOOK.theirs[1] }} />}</dd></div>)}</dl>
            <a className="chip sq-play" href={`https://squad.stevenstills.com/#${f.id}`} target="_blank" rel="noopener">Play {f.name === "Tutorial" ? "the tutorial" : f.name === "Duel" ? "a duel" : f.name.replace("The ", "the ")}</a>
          </div>
        </>}
      </div>
    </Box>
  );
}
