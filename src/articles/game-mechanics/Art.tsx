import Art from "../../components/Art";
import { brows, eyes, mouth, outline } from "../../components/squad/units";
import "../../components/squad/squad.css";

const BOSS = { x: 156, y: 26, width: 234, height: 234, rx: 4 }, FACE = [273, 146, 206] as const;

/** Four small units looking up at one of the demon army's generals, a big plain square filling with liquid. */
export default function GameMechanicsArt() {
  return (
    <Art>
      <clipPath id="sq-boss"><rect {...BOSS} /></clipPath>
      <rect className="a-fill" {...BOSS} />
      <g clipPath="url(#sq-boss)"><path className="a-mid sq-slosh" d="M86 74Q121 62 156 74T226 74T296 74T366 74T436 74T506 74T576 74V262H86Z" /></g>
      <rect className="a-line" {...BOSS} />
      <path className="a-solid" d={eyes(...FACE)} />
      <path className="a-line" style={{ strokeWidth: 9 }} d={brows(...FACE) + mouth(...FACE)} />
      {["0", "1", "2", "1"].map((kind, i) => (
        <g key={i} className="sq-m-hop" style={{ animationDelay: `${i * 0.16}s` }}>
          <path className="a-line a-liq" d={outline(kind, 20 + i * 37, 243, 33, 33)} />
          <path d={eyes(23 + i * 37, kind === "2" ? 249 : 240, 33)} style={{ fill: "var(--a-bg)" }} />
        </g>
      ))}
      <path className="a-line" d="M4 260H396" />
    </Art>
  );
}
