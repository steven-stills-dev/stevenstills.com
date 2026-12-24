import Art from "../../components/Art";

const NIGHT = [[40, 74], [78, 104], [292, 98], [330, 66]], DAY = [[128, 58], [166, 104], [204, 126], [242, 82]];

/** A day of prices standing on their zero line at night and hanging below it at midday. */
export default function NegativePrices() {
  return (
    <Art>
      {NIGHT.map(([x, h]) => <path key={x} className="a-fill" d={`M${x} 140V${152 - h}a12 12 0 0 1 12 -12h6a12 12 0 0 1 12 12V140`} />)}
      {DAY.map(([x, h]) => <path key={x} className="a-liq-v" d={`M${x} 140h30v${h - 15}a15 15 0 0 1 -30 0Z`} />)}
      <path className="a-line" d="M20 140H380" />
    </Art>
  );
}
