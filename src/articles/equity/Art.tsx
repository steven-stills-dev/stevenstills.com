import Art from "../../components/Art";
import "./equity.css";

/** A ball at rest on a level table, whose two legs are different lengths because the ground is uneven. */
export default function Equity() {
  return (
    <Art>
      <path className="a-soft" d="M24 214C52 214 50 192 78 192H142C206 192 196 270 260 270H330C352 270 352 256 376 256V292H24Z" />
      <rect className="a-fill" x="101" y="116" width="18" height="76" /><rect className="a-fill" x="281" y="116" width="18" height="154" />
      <path className="a-line" d="M24 214C52 214 50 192 78 192H142C206 192 196 270 260 270H330C352 270 352 256 376 256" />
      <rect className="a-fill" x="58" y="98" width="284" height="20" rx="2" />
      <g className="eq-m-ball"><circle className="a-liq" cx="200" cy="58" r="40" /><circle className="a-shine" cx="186" cy="43" r="7" /></g>
    </Art>
  );
}
