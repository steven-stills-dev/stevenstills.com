import Art from "../../components/Art";

const DROPS = [[58, 66], [112, 32], [288, 32], [342, 66], [30, 138], [370, 138], [62, 216], [338, 216]];

/** A house under an umbrella, with orange rain falling everywhere but on it. */
export default function StormAmy() {
  return (
    <Art>
      {DROPS.map(([x, y]) => <path key={`${x}-${y}`} className="a-liq" d={`M${x} ${y - 20}C${x + 4} ${y - 8} ${x + 12} ${y - 2} ${x + 12} ${y + 7}A12 12 0 0 1 ${x - 12} ${y + 7}C${x - 12} ${y - 2} ${x - 4} ${y - 8} ${x} ${y - 20}Z`} />)}
      <path className="a-line" d="M200 34V22M200 150V180" />
      <path className="a-fill" d="M70 152C70 84 126 34 200 34S330 84 330 152Q298 128 265 152Q232 128 200 152Q168 128 135 152Q102 128 70 152Z" />
      <path className="a-line" d="M200 34Q142 78 135 152M200 34V152M200 34Q258 78 265 152" />
      <path className="a-solid" d="M200 180L268 228H252V280H148V228H132Z" />
      <path className="a-line" d="M84 280H316" />
    </Art>
  );
}
