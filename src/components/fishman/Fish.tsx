import { corner, SHAPES, view } from "../../lib/fishman/draw/shapes";

/** One of the ten fish as the game draws it. `turn` is how far round its front is, from 0 degrees facing left to 180 facing right, and each block is a little behind the one in front until they all get there. */
export default function Fish({ id, w, turn = 0 }: { id: string; w: number; turn?: number }) {
  const s = SHAPES[id], round = (turn * Math.PI) / 180, r = s.eyes[0][2], high = s.tall + 8;
  const { boxes, eye } = view(s, s.parts.map((_, i) => ({ round: Math.max(0, round - 0.35 * i * Math.sin(round)), up: 0 })));
  return (
    <svg className="fm-fish" width={w} height={(w * high) / 192} viewBox={`${(s.wide[0] + s.wide[1]) / 2 - 96} ${-high / 2} 192 ${high}`} aria-hidden="true">
      {boxes.map((b, i) => {
        const [x, wide] = b.first === "end" ? [b.left, b.split - b.left] : [b.split, b.right - b.split], rx = corner(b.right - b.left, b.high);
        return <g key={i} transform={`translate(${b.x} ${b.y})`}><rect x={b.left} y={b.top} width={b.right - b.left} height={b.high} rx={rx} />{wide > 0.5 && <rect className="end" x={x} y={b.top} width={wide} height={b.high} rx={rx} />}</g>;
      })}
      <rect className="eye" x={eye.x - r * eye.thin} y={eye.y - r} width={2 * r * eye.thin} height={2 * r} />
    </svg>
  );
}
