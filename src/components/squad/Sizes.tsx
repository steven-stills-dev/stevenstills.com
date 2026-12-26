import { useEffect, useState } from "react";
import { useSize } from "../../lib/useSize";
import Box from "../Box";
import { End } from "./Buttons";
import { Beast, Piece, still, Tank } from "./Parts";
import { ARMY, HEALTH } from "./rules";

const [basic, elite, mega] = [ARMY.basic[1], ARMY.elite[1], ARMY.mega[1]];
/** Each size, how much of a board it covers, and the small squares it needs behind it. */
const SIZES = [
  { name: "Basic", needs: "3 basic squares in a line", rows: 1, len: 1, body: basic, behind: [1, 2], long: 3 },
  { name: "Elite", needs: "1 elite and 2 basic squares", rows: 1, len: 2, body: elite, behind: [2, 3], long: 2 },
  { name: "Mega", needs: "1 mega and 4 basic squares", rows: 2, len: 2, body: mega, behind: [2, 3], long: 2 },
];
const LAST = mega[2], ROOM = 4;

/** An attack of each size against an enemy of its own. Ending the turn moves all three on, as it does in the game. */
export default function Sizes() {
  const [box, { w }] = useSize<HTMLDivElement>(), [turn, setTurn] = useState(0);
  const wide = w > 560, tube = wide ? 26 : 20, foe = wide ? 72 : 36, side = foe + 6 + tube, c = Math.min(56, (w - side - (wide ? 90 : 24)) / ROOM), W = Math.min(w, ROOM * c + side + (wide ? 280 : 24)), x0 = (w - W) / 2, reach = W - side;
  const out = SIZES.filter(({ body }) => turn >= body[2]).length, [landed, land] = useState(0), next = () => setTurn(turn < LAST ? turn + 1 : 0);
  // an attack arrives before it hurts
  useEffect(() => { const t = setTimeout(() => land(out), still() ? 0 : 260); return () => clearTimeout(t); }, [out]);
  return (
    <Box title="Damage from each size of unit" sub="points">
      <p className="sq-turn" aria-live="polite">Turn {turn} of {LAST}</p>
      <div ref={box} className="sq-press" onClick={next}>
        {w > 0 && SIZES.map(({ name, needs, rows, len, body: [health, full, total], behind, long }, i) => {
          const h = rows * c, start = Math.max(health, Math.round(full / 2)), gone = turn >= total, hit = gone && landed > i, left = Math.max(0, HEALTH - full);
          const attack = turn && { power: Math.round(start + ((full - start) * Math.min(turn, total)) / total), left: Math.max(0, total - turn), fill: 0.34 + 0.56 * Math.min(1, turn / (total - 1)) };
          return (
            <div key={name} className="sq-size" style={{ width: W, marginLeft: x0 }}>
              <p><b>{name}</b> <span>{needs}</span></p>
              <svg className="sq-svg" width={W} height={h} aria-hidden="true">
                <path className="sq-way" d={`M${ROOM * c + 6} ${h / 2}H${reach - 6}`} />
                {!attack && behind.flatMap((q) => Array.from({ length: rows }, (_, r) => <g key={`${q}${r}`} transform={`translate(${(ROOM - 1 - q) * c} ${r * c})`}><Piece kind={1} w={c} h={c} c={c} /></g>))}
                <g key={attack ? "a" : "u"} className={gone ? "sq-go off" : "sq-go"} style={{ transform: `translateX(${gone ? reach - long * c * 0.7 : (ROOM - (attack ? long : len)) * c}px)` }}>
                  <Piece kind={1} big={len > 1} w={(attack ? long : len) * c} h={h} c={c} attack={attack || undefined} />
                </g>
                <g key={hit ? "hit" : "wait"} className={hit ? "sq-jolt" : undefined}><g transform={`translate(${reach} 0)`}><Beast w={foe} h={h} out={hit && !left} /></g></g>
                <g transform={`translate(${W - tube} 0)`}><Tank w={tube} h={h} value={hit ? left : HEALTH} of={HEALTH} foe /></g>
              </svg>
              <p className="sq-end">{hit ? `${full} points of damage on turn ${total}` : `Hits on turn ${total}`}</p>
            </div>
          );
        })}
      </div>
      <div className="sq-bar mid"><End onClick={next}>{turn < LAST ? "End turn" : "Start again"}</End></div>
      <p className="sr-only">Three attacks, each against an enemy with {HEALTH} health. An attack of three basic squares hits on turn {basic[2]} for {basic[1]} points of damage. An elite, two spaces long, with two basic squares behind it hits on turn {elite[2]} for {elite[1]}, which leaves the enemy on {HEALTH - elite[1]}. A mega, four spaces in all, with four basic squares behind it hits on turn {mega[2]} for {mega[1]}, enough to beat it twice.</p>
    </Box>
  );
}
