import Art from "../../components/Art";

/** Three switches wired to one tube, two of them on. */
export default function NeuralNetworks() {
  return (
    <Art>
      <path className="a-line" d="M84 84C84 150 170 130 170 190M200 84V190M316 84C316 150 230 130 230 190" />
      {[84, 200, 316].map((x, i) => (
        <g key={x}>
          <rect className={i < 2 ? "a-solid" : "a-fill"} x={x - 46} y="28" width="92" height="56" rx="28" />
          <circle cx={x + (i < 2 ? 18 : -18)} cy="56" r="19" style={{ fill: i < 2 ? "var(--a-bg)" : "var(--a-ink)" }} />
        </g>
      ))}
      <rect className="a-fill" x="60" y="190" width="280" height="82" rx="41" />
      <path className="a-liq" d="M101 198H250V264H101a33 33 0 0 1 0 -66Z" />
    </Art>
  );
}
