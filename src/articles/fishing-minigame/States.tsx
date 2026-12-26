import { useState } from "react";
import Box from "../../components/Box";
import Lake, { begin } from "../../components/fishman/Lake";
import { EASIER, type State } from "../../lib/fishman/rules/fishing";

/** Each state in the order a cast goes through them. */
const STATES: [State[], string][] = [[["ready"], "Ready"], [["charge"], "Charge"], [["fly"], "Fly"], [["wait"], "Wait"], [["bite"], "Bite"], [["reel"], "Reel"], [["caught", "lost"], "Caught or lost"], [["home"], "Rehome"]];

/** The whole game with the state it is in lit up underneath. */
export default function States() {
  const [at, setAt] = useState(0);
  return (
    <Box title="Changing what one button does" alt="An angler on a jetty over a lake with ten fish in it, the biggest of them furthest out. Under the picture is a list of the states, with the one the game is in marked.">
      {/* the bite still ends by itself, but with five seconds to press everyone gets to see the fight */}
      <Lake make={() => begin("ready", { t: { ...EASIER, hookWindow: 5 } })} on={(_, s) => setAt(STATES.findIndex(([ids]) => ids.includes(s.state)))} />
      <ol className="fm-states">{STATES.map(([, name], i) => <li key={name} className={i === at ? "on" : undefined} aria-current={i === at ? "step" : undefined}>{name}</li>)}</ol>
    </Box>
  );
}
