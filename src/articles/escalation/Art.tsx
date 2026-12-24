import Art from "../../components/Art";
import { eyes, outline } from "./units";
import "./escalation.css";

const BOSS = { x: 158, y: 62, width: 232, height: 198, rx: 4 };

/** Four small units looking up at one of the demon army's generals, which is filling with liquid. */
export default function Escalation() {
  return (
    <Art>
      <clipPath id="es-boss"><rect {...BOSS} /></clipPath>
      <path className="a-solid" d="M237 62Q177 62 165 26Q151 62 172 76ZM311 62Q371 62 383 26Q397 62 376 76Z" />
      <rect className="a-fill" {...BOSS} />
      <g clipPath="url(#es-boss)"><path className="a-liq-v es-slosh" d="M88 106Q123 94 158 106T228 106T298 106T368 106T438 106T508 106T578 106V262H88Z" /></g>
      <rect className="a-line" {...BOSS} />
      <circle className="a-solid" cx="212" cy="168" r="15" /><circle className="a-solid" cx="288" cy="168" r="15" />
      <path className="a-solid" d="M184 126L234 146V155L184 135ZM316 126L266 146V155L316 135Z" />
      {["0", "1", "2", "1"].map((kind, i) => (
        <g key={i} className="es-m-hop" style={{ animationDelay: `${i * 0.16}s` }}>
          <path className={kind === "2" ? "a-solid" : "a-fill"} d={outline(kind, 20 + i * 37, 243, 33, 33)} />
          <path d={eyes(23 + i * 37, kind === "2" ? 249 : 240, 33)} style={{ fill: kind === "2" ? "var(--a-bg)" : "var(--a-ink)" }} />
        </g>
      ))}
      <path className="a-line" d="M4 260H396" />
    </Art>
  );
}
