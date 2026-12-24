import Art from "../../components/Art";

const PIPES = "M200 8V52C200 96 118 76 118 120V128C118 168 62 156 62 196M118 128C118 168 172 156 172 196M200 52C200 116 306 96 306 160V196";

/** A pipe that forks, with the liquid gone down one branch into its tube. */
export default function TreesAndForests() {
  return (
    <Art>
      <path className="a-line" d={PIPES} style={{ strokeWidth: 29, vectorEffect: "none" }} /><path className="a-line" d={PIPES} style={{ stroke: "var(--a-bg)", strokeWidth: 26, vectorEffect: "none" }} />
      <path className="a-stroke" strokeWidth="13" d="M200 8V52C200 96 118 76 118 120V128C118 168 172 156 172 200" />
      {[62, 172, 306].map((x) => <rect key={x} className="a-fill" x={x - 36} y="190" width="72" height="102" rx="26" />)}
      <path className="a-mid" d="M35 236H89V266a17 17 0 0 1 -17 17H52a17 17 0 0 1 -17 -17ZM279 256H333V266a17 17 0 0 1 -17 17H296a17 17 0 0 1 -17 -17Z" />
      <path className="a-liq-v" d="M165.500 190H178.500V216H199V266a17 17 0 0 1 -17 17H162a17 17 0 0 1 -17 -17V216H165.500Z" />
    </Art>
  );
}
