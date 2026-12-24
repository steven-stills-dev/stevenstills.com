import Art from "../../components/Art";

const LEVELS = [84, 84, 84, 96, 142, 196];

/** A radiator that runs out of heat before the last of its sections. */
export default function GasStandingCharge() {
  return (
    <Art>
      <path className="a-line" d="M20 262H380M40 262V224M53 212H70M94 238V262M334 238V262" />
      <rect className="a-fill" x="70" y="92" width="280" height="16" /><rect className="a-fill" x="70" y="204" width="280" height="16" />
      {LEVELS.map((y, i) => (
        <g key={i} transform={`translate(${74 + i * 48} 0)`}>
          <rect className="a-fill" y="62" width="40" height="176" rx="20" />
          <path className="a-liq-v" d={y > 84 ? `M9 ${y}H31V218a11 11 0 0 1 -22 0Z` : "M9 82a11 11 0 0 1 22 0V218a11 11 0 0 1 -22 0Z"} />
        </g>
      ))}
      <rect className="a-solid" x="27" y="184" width="26" height="40" rx="8" />
    </Art>
  );
}
