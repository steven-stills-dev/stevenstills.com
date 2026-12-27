import type { CSSProperties } from "react";
import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { useSize } from "../../lib/useSize";

/* Three identical glasses. Heights of the ground and depths of water are both in litres, so a surface sits at ground + pour. */
const GROUND = [0.8, 0, 0.4], LEVEL = 1.4;
const SHARES = [
  { name: "Equal amounts", pour: GROUND.map(() => 1), level: false },
  { name: "Equal levels", pour: GROUND.map((g) => LEVEL - g), level: true },   // 0.6 + 1.4 + 1.0 is still three litres
];

function Glasses({ name, pour, level, w }: (typeof SHARES)[number] & { w: number }) {
  const k = Math.min(1, w / 440), W = 84 * k, litre = 86 * k, tall = 1.72 * litre, r = 2 * k, pad = W / 2 + 12 * k;
  const y0 = 34 + 0.8 * litre + tall, y = (g: number) => y0 - g * litre;
  const cx = GROUND.map((_, i) => w / 2 + (i - 1) * 142 * k), H = y0 + 34;
  let ground = `M0 ${y(GROUND[0]) + 16 * k}`, px = 0, py = y(GROUND[0]) + 16 * k;
  GROUND.forEach((g, i) => { const a = cx[i] - pad, m = (px + a) / 2; ground += `C${m} ${py} ${m} ${y(g)} ${a} ${y(g)}H${cx[i] + pad}`; px = cx[i] + pad; py = y(g); });
  ground += `C${(px + w) / 2} ${py} ${(px + w) / 2} ${py + 12 * k} ${w} ${py + 12 * k}`;
  const glass = `M${-W / 2} ${-tall}V${-r}A${r} ${r} 0 0 0 ${-W / 2 + r} 0H${W / 2 - r}A${r} ${r} 0 0 0 ${W / 2} ${-r}V${-tall}`;
  const id = level ? "eq-l" : "eq-a";
  return (
    <svg viewBox={`0 0 ${w} ${H}`} width={w} height={H}>
      <clipPath id={id}><path d={glass} /></clipPath>
      <text className="eq-name" x={w / 2} y={14} textAnchor="middle">{name}</text>
      {pour.map((p, i) => (
        <g key={i} transform={`translate(${cx[i]} ${y(GROUND[i])})`}>
          <g clipPath={`url(#${id})`}><rect className={level ? "eq-water share" : "eq-water"} style={{ "--even": 1 / p } as CSSProperties} x={-W / 2} y={-p * litre} width={W} height={p * litre} /></g>
          <path className="eq-line" d={glass} />
        </g>
      ))}
      <path className="eq-line" d={ground} />
      {level && <path className="eq-level" pathLength={1} d={`M${cx[0] - W / 2 - 26 * k} ${y(LEVEL)}H${cx[2] + W / 2 + 26 * k}`} />}
      {pour.map((p, i) => <text key={i} x={cx[i]} y={H - 6} textAnchor="middle">{p.toFixed(1)}</text>)}
    </svg>
  );
}

/** The same three litres shared out evenly, then shared out to reach one level. */
export function SharedWater() {
  const seen = useSeen<HTMLElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const each = w < 620 ? w : Math.floor((w - 57) / 2);   // a pixel to spare: the measured width can be rounded up, and the pair would wrap
  return (
    <Box title="Three Litres Shared by Amount and by Level" sub="litres a glass">
      <figure className="eq-fig" ref={seen}>
        <div ref={ref} className="eq-two" aria-hidden="true">{w > 0 && SHARES.map((s) => <Glasses key={s.name} {...s} w={each} />)}</div>
        <figcaption className="sr-only">Three identical glasses stand on uneven ground, drawn twice. With one litre in each, the water sits at three different heights. With the same three litres shared as 0.6, 1.4 and 1.0, most to the glass on the lowest ground, all three surfaces meet one straight line, marked in orange.</figcaption>
      </figure>
    </Box>
  );
}
