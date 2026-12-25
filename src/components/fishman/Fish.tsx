import { SHAPES } from "../../lib/fishman/draw/shapes";

/** One of the ten fish, the same outline the game draws, facing left. */
export default function Fish({ id, w }: { id: string; w: number }) {
  const s = SHAPES[id];
  return (
    <svg className="fm-fish" width={w} height={w * 0.7} viewBox="-96 -67 192 134" aria-hidden="true">
      {s.tail && <path d={s.tail} />}<path d={s.body} />{s.marks && <path className="mark" d={s.marks} />}<circle cx={s.eye[0]} cy={s.eye[1]} r={5} />
    </svg>
  );
}
