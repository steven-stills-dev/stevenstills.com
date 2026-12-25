import { useState } from "react";
import Box from "../../components/Box";
import Lake, { begin } from "../../components/fishman/Lake";
import { EASIER, type State } from "../../lib/fishman/rules/fishing";

/** Each state in the order a cast goes through them, and what one press means in it. */
const STATES: [State[], string, string][] = [
  [["ready"], "Ready", "A press starts the swing."],
  [["charge"], "Charge", "Letting go throws the float."],
  [["fly"], "Fly", "A press does nothing until the float lands."],
  [["wait"], "Wait", "A press now is too soon and pulls the float back in."],
  [["bite"], "Bite", "A press hooks the fish."],
  [["reel"], "Reel", "Holding lifts the liquid and letting go drops it."],
  [["caught", "lost"], "Caught or lost", "A press starts the next cast."],
];

/** The whole game with the state it is in lit up underneath. */
export default function States() {
  const [at, setAt] = useState(0);
  return (
    <Box title="The state the game is in during a cast" alt="An angler on a jetty over a lake with ten fish in it, the biggest of them furthest out. Under the picture is a list of the states, with the one the game is in marked.">
      {/* the bite still ends by itself, but with five seconds to press everyone gets to see the fight */}
      <Lake make={() => begin("ready", { t: { ...EASIER, hookWindow: 5 } })} on={(_, s) => setAt(STATES.findIndex(([ids]) => ids.includes(s.state)))} />
      <ol className="fm-states">{STATES.map(([, name], i) => <li key={name} className={i === at ? "on" : undefined} aria-current={i === at ? "step" : undefined}>{name}</li>)}</ol>
      <p className="sq-say short">{STATES[at][2]}</p>
    </Box>
  );
}
