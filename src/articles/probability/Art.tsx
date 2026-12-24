import Art from "../../components/Art";

const TUBES = [[78, 62, 150], [139, 88, 196], [200, 50, 122], [261, 104, 214], [322, 74, 0]];

/** Five ranges side by side: four caught their day and the fifth didn't, which is what 80% means. */
export default function Probability() {
  return (
    <Art>
      {TUBES.map(([x, y, dot]) => (
        <g key={x}>
          <rect className="a-fill" x={x - 23} y={y} width="46" height="146" rx="23" />
          {dot > 0 && <circle className="a-solid" cx={x} cy={dot} r="13" />}
        </g>
      ))}
      <circle className="a-liq" cx="322" cy="254" r="19" />
    </Art>
  );
}
