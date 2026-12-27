import { useState } from "react";
import Box from "../../components/Box";
import { CREATURES } from "../../lib/fishman/abyss/pool";
import { WATERS } from "../../lib/fishman/abyss/waters";
import Creature from "./Creature";

const ABYSS = WATERS[3];

/** The bottom of the game's list of creatures, before and after it owned up to one more level. */
export default function Secret() {
  const [told, set] = useState(true);
  return (
    <Box title="Hinting at a level below the abyss" alt={told ? "The last two rows of the game's list. Under the sinking abyss and its four creatures is a row called Secret level, from 7,680 to 30,720 metres, with four question marks." : "The last row of the game's list is the sinking abyss with its four creatures. Under it the list fades to black."}>
      <div className="sg-list sq-press" onClick={() => set(!told)} aria-hidden="true">
        <div style={{ background: ABYSS.water, color: ABYSS.light }}>
          <p><b>{ABYSS.name}</b><span>1,920 to 7,680 m</span></p>
          <div>{CREATURES.filter((c) => c.water === 3).map((c) => <span key={c.id}><Creature id={c.id} /></span>)}</div>
        </div>
        <div className={told ? "sg-told on" : "sg-told"} style={{ background: told ? ABYSS.line : `linear-gradient(${ABYSS.water}, ${ABYSS.line} 60%)`, color: ABYSS.light }}>
          <p><b>Secret level</b><span>7,680 to 30,720 m</span></p>
          <div>{[0, 1, 2, 3].map((k) => <i key={k}>?</i>)}</div>
        </div>
      </div>
      <div className="sq-acts mid" role="group" aria-label="Under the abyss">
        {[false, true].map((on) => <button key={String(on)} type="button" className={told === on ? "chip on" : "chip"} aria-pressed={told === on} onClick={() => set(on)}>{on ? "Question marks" : "Blank"}</button>)}
      </div>
    </Box>
  );
}
