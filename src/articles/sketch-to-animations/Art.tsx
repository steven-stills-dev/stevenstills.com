import Art from "../../components/Art";
import { BABY, CENTIGER, MEDIUM, type Tiger } from "./drawn";
import { still } from "./rig";
import "./tigers.css";

const ONE = 76;
const ALL: [Tiger, number, number, string][] = [[CENTIGER, 246, 246, still(CENTIGER, "ta")], [MEDIUM, 148, 254, still(MEDIUM, "tb", { pen: 1.1 })], [BABY, 62, 262, still(BABY, "tc", { pen: 1.45 })]];

/** The three tigers, each 1.414 times the height of the one in front. */
export default function SketchArt() {
  return (
    <Art>
      {ALL.map(([t, x, y, html], i) => <g key={i} transform={`translate(${x} ${y}) scale(${(ONE * t.size) / 100})`}><g className="tg-hop" style={{ animationDelay: `${(2 - i) * 0.14}s` }} dangerouslySetInnerHTML={{ __html: html }} /></g>)}
    </Art>
  );
}
