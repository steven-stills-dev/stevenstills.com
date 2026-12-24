import Art from "../../components/Art";

const IN = [38, 122, 206];

/** Boxes and arrows: three small boxes feeding one large one, the last of them full of whatever is left over. */
export default function StatisticalModels() {
  return (
    <Art>
      {IN.map((y, i) => (
        <g key={y}>
          <path className="a-line" d={`M126 ${y + 28}C190 ${y + 28} 178 ${118 + i * 32} 246 ${118 + i * 32}`} />
          <path className="a-line" d={`M236 ${109 + i * 32}l11 9l-11 9`} />
          <rect className={i === 2 ? "a-liq" : "a-fill"} x="30" y={y} width="96" height="56" rx="12" />
          {i === 2 && <rect className="a-line" x="30" y={y} width="96" height="56" rx="12" />}
        </g>
      ))}
      <rect className="a-solid" x="256" y="84" width="116" height="132" rx="16" />
    </Art>
  );
}
