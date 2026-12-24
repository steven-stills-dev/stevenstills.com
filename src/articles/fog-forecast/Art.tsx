import Art from "../../components/Art";
import "./fog-forecast.css";

const FOG = [[24, 168, 150], [206, 168, 170], [60, 202, 280], [20, 236, 200], [250, 236, 126]];

/** A street lamp switched on in daytime, with fog across it. */
export default function FogForecast() {
  return (
    <Art>
      <path className="a-liq-v" d="M218 92L150 272H342L274 92Z" />
      <path className="a-line" d="M112 276V74C112 34 152 28 190 28C216 28 232 34 246 50M92 276H132" />
      <path className="a-solid" d="M212 92C212 66 226 50 246 50S280 66 280 92Z" />
      {FOG.map(([x, y, w], i) => <rect key={i} className={`a-mid ff-m-${i % 2 ? "b" : "a"}`} x={x} y={y + 5} width={w} height="9" rx="1" />)}
    </Art>
  );
}
