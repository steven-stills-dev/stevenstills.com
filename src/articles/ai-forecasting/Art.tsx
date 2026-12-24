import Art from "../../components/Art";

/** A stack of records, with the line on the front one carried on in orange. */
export default function AiForecasting() {
  return (
    <Art>
      {[0, 1, 2, 3].map((i) => <rect key={i} className="a-fill" x={128 - i * 32} y={28 + i * 32} width="240" height="148" rx="20" />)}
      <path className="a-stroke" style={{ stroke: "var(--a-ink)" }} strokeWidth="13" d="M58 214C70 164 82 164 94 200S118 238 130 200S154 162 166 198" />
      <path className="a-stroke" strokeWidth="13" d="M166 198C178 234 190 236 202 198S226 160 246 186" />
    </Art>
  );
}
