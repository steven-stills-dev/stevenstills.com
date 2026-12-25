import { SHAPES } from "../../lib/fishman/draw/shapes";

/** One of the ten fish, the same outline the game draws, facing left. */
export default function Fish({ id, w }: { id: string; w: number }) {
  const s = SHAPES[id];
  return (
    <svg className="fm-fish" width={w} height={w * 0.7} viewBox={`${(s.wide[0] + s.wide[1]) / 2 - 96} -67 192 134`} aria-hidden="true">
      <path d={s.body} /><path className="mark" d={s.marks} />{s.eyes.map(([x, y, r]) => <circle key={y} cx={x} cy={y} r={r} />)}
    </svg>
  );
}
