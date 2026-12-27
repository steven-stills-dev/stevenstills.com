import Art from "../../components/Art";
import { draw, svg } from "./rig";
import { BABY, CENTIGER, MEDIUM, type Tiger } from "./tigers";
import "./tigers.css";

const ONE = 76, one = (t: Tiger, id: string) => svg(draw(t), id);
const ALL: [Tiger, number, number, string][] = [[CENTIGER, 246, 246, one(CENTIGER, "ta")], [MEDIUM, 148, 254, one(MEDIUM, "tb")], [BABY, 62, 262, one(BABY, "tc")]];

/** The three tigers, each 1.414 times the height of the one in front. */
export default function SketchArt() {
  return (
    <Art>
      {ALL.map(([t, x, y, html], i) => <g key={i} transform={`translate(${x} ${y}) scale(${(ONE * t.size) / 100})`}><g className="tg-hop" style={{ animationDelay: `${(2 - i) * 0.14}s` }} dangerouslySetInnerHTML={{ __html: html }} /></g>)}
    </Art>
  );
}
