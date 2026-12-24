import Art from "../../components/Art";
import "./escalation.css";

const BOSS = { x: 158, y: 28, width: 232, height: 232, rx: 46 };

/** Two small squares looking up at an enormous one, which is filling with liquid. */
export default function Escalation() {
  return (
    <Art>
      <clipPath id="es-boss"><rect {...BOSS} /></clipPath>
      <rect className="a-fill" {...BOSS} />
      <g clipPath="url(#es-boss)"><path className="a-liq-v es-slosh" d="M88 92Q123 80 158 92T228 92T298 92T368 92T438 92T508 92T578 92V262H88Z" /></g>
      <rect className="a-line" {...BOSS} />
      <circle className="a-solid" cx="212" cy="152" r="16" /><circle className="a-solid" cx="288" cy="152" r="16" />
      {[10, 84].map((x, i) => (
        <g key={x} className={`es-m-hop h${i}`}>
          <rect className="a-fill" x={x} y="204" width="56" height="56" rx="12" />
          <circle className="a-solid" cx={x + 25} cy="222" r="4.5" /><circle className="a-solid" cx={x + 44} cy="222" r="4.5" />
        </g>
      ))}
      <path className="a-line" d="M4 260H396" />
    </Art>
  );
}
