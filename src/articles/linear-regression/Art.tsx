import Art from "../../components/Art";

const DOTS = [[78, 111], [96, 142], [112, 60], [128, 148], [150, 90], [166, 168], [186, 106], [204, 180], [222, 123], [240, 198], [258, 141], [276, 221], [296, 164], [318, 192], [140, 63], [214, 210], [262, 231], [178, 197]];

/** Droplets either side of a tilted tube of liquid. */
export default function LinearRegression() {
  return (
    <Art>
      {DOTS.map(([x, y]) => <circle key={x} className="a-mid" cx={x} cy={y} r={7} />)}
      <g transform="rotate(27 200 150)"><rect className="a-fill" x="38" y="137" width="324" height="26" rx="13" /><rect className="a-liq" x="44" y="143" width="312" height="14" rx="7" /></g>
    </Art>
  );
}
