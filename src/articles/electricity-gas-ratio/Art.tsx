import Art from "../../components/Art";
import "./electricity-gas-ratio.css";

const BLADES = [0, 120, 240];

/** A heat pump with its fan turning and three waves of heat coming off the top. */
export default function ElectricityGasRatio() {
  return (
    <Art>
      {[120, 200, 280].map((x) => <path key={x} className="a-stroke" strokeWidth="11" d={`M${x - 9} 88C${x - 9} 62 ${x + 9} 66 ${x + 9} 40`} />)}
      <rect className="a-fill" x="56" y="108" width="288" height="150" rx="4" />
      <path className="a-line" d="M92 258V274M308 258V274M36 274H364M266 146H314M266 170H314M266 194H314M266 218H314" />
      <circle className="a-line" cx="162" cy="183" r="60" />
      <g className="egr-m-fan">
        <circle className="a-soft" cx="162" cy="183" r="52" />
        {BLADES.map((a) => <path key={a} className="a-mid" transform={`rotate(${a} 162 183)`} d="M162 183C146 164 150 136 172 134C192 134 190 160 162 183Z" />)}
      </g>
      <circle className="a-solid" cx="162" cy="183" r="9" />
    </Art>
  );
}
