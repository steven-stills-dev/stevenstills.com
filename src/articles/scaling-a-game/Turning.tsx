import { useState } from "react";
import Box from "../../components/Box";
import Slider from "../../components/charts/Slider";
import Fish from "../../components/fishman/Fish";
import { LOOKS, look } from "../../lib/fishman/abyss/creatures";
import { svg } from "../../lib/fishman/abyss/solid";
import { creature, paints } from "./Creature";

const ID = "seadevil", { wide: [a, b], tall } = LOOKS[ID], SIDE = svg(look(ID, 1, 0.6, 0, 0, 40), "sg-flat");

/** One of FISH MAN's blocks beside a creature from the sequel, drawn as a flat outline and as solids. All three turn under the reader's slider. */
export default function Turning() {
  // from the front the flat one is only a line, and past that it's the other way round
  const [turn, set] = useState(60), round = (turn * Math.PI) / 180, cos = Math.cos(round), flat = (cos < 0 ? -1 : 1) * Math.max(0.012, Math.abs(cos));
  const three = [
    ["Blocks", <Fish key="0" id="eel" w={400} turn={turn} />],
    ["Flat outline", `<g transform="scale(${flat.toFixed(3)} 1)">${SIDE}</g>`],
    ["Solids", svg(look(ID, 1 - turn / 90, 0.6, 0.6 * Math.sin(round), 0, 40), "sg-solid")],
  ] as const;
  return (
    <Box title="Drawing a fish that can turn round" alt={`A fish from FISH MAN made of square blocks, a flat outline of a sea devil and a sea devil made of solids, all turned ${turn} degrees. At 0 degrees they face left. At 90 the blocks show their darker ends, the flat outline is only a line and the solid sea devil faces you with its mouth open and both eyes showing. At 180 they face right.`}>
      <Slider label="Turn" min={0} max={180} step={5} unit="degrees" value={turn} onChange={set} />
      <div className="sg-three" style={paints(creature(ID).water)}>
        {three.map(([name, drawn]) => <div key={name}>{typeof drawn === "string" ? <svg className="sg-creature" viewBox={`${a - 4} ${-tall / 2 - 4} ${b - a + 8} ${tall + 8}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawn }} /> : drawn}{name}</div>)}
      </div>
    </Box>
  );
}
