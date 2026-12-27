import { useState } from "react";
import Box from "../../components/Box";
import Slider from "../../components/charts/Slider";
import Fish from "../../components/fishman/Fish";
import { FISH } from "../../lib/fishman/rules/fishing";

/** All ten fish, turning together under the reader's slider. */
export default function Turning() {
  const [turn, setTurn] = useState(25);
  return (
    <Box title="Making flat blocks turn" alt="Ten fish made of squares and rectangles, each over its name. At 0 degrees they face left, at 90 they face you and at 180 they face right. On the way round, the side of every block narrows while its darker end widens, and the blocks at the back turn after the ones in front.">
      <Slider label="Turn" min={0} max={180} step={5} unit="degrees" value={turn} onChange={setTurn} />
      <ul className="fm-ten">{FISH.map((f) => <li key={f.id}><Fish id={f.id} w={160} turn={turn} />{f.name}</li>)}</ul>
    </Box>
  );
}
