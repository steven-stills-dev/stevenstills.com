import Art from "../../components/Art";
import "../../components/fishman/fishman.css";

/** Three glasses, each narrower than the last and each with a line to stop at. The first is full to it. */
const GLASSES = [[38, 132], [208, 88], [334, 46]];
const TOP = 96, FOOT = 262, LINE = 146;

export default function FirstMinigameArt() {
  return (
    <Art>
      <clipPath id="fm-glass"><rect x={GLASSES[0][0]} y={TOP} width={GLASSES[0][1]} height={FOOT - TOP} /></clipPath>
      <g clipPath="url(#fm-glass)"><path className="a-liq fm-slosh" d={`M-28 ${LINE}Q-11 ${LINE - 7} 5 ${LINE}T38 ${LINE}T71 ${LINE}T104 ${LINE}T137 ${LINE}T170 ${LINE}T203 ${LINE}V${FOOT}H-28Z`} /></g>
      {GLASSES.map(([x, w]) => (
        <g key={x}>
          <rect className="a-soft" x={x - 9} y={LINE - 8} width={w + 18} height={16} />
          <path className="a-line" d={`M${x - 9} ${LINE - 8}H${x + w + 9}M${x - 9} ${LINE + 8}H${x + w + 9}`} />
          <path className="a-line" d={`M${x} ${TOP}V${FOOT}H${x + w}V${TOP}`} />
        </g>
      ))}
      <path className="a-fill" d="M92 -2H116V34H92ZM86 34H122V54H86Z" />
      <circle className="a-liq fm-drip" cx="104" cy="66" r="6" />
      <path className="a-line" d="M4 262H396" />
    </Art>
  );
}
