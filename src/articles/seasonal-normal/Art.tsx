import Art from "../../components/Art";

const TUBES = [[70, 172], [170, 138], [270, 84]];

/** Three thermometers, each reading higher than the last, against a normal that stayed where it was. */
export default function SeasonalNormal() {
  return (
    <Art>
      {TUBES.map(([x, y], i) => (
        <g key={x}>
          <path className="a-fill" d={`M${x + 12} 190V38a4 4 0 0 1 4 -4h28a4 4 0 0 1 4 4V190a32 32 0 1 1 -36 0Z`} />
          <path className={i === 2 ? "a-liq-v" : "a-mid"} d={`M${x + 21} ${y}h18V196a23 23 0 1 1 -18 0Z`} />
        </g>
      ))}
      <path className="a-line" d="M36 172H364" strokeDasharray="6 8" />
    </Art>
  );
}
