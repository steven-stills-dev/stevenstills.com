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

/* Share of staff who quit during the six-month trial, %: Bloom, Han and Liang (2024). */
const STAFF = [
  { who: "Women", rates: [9.19, 4.18] },
  { who: "Men", rates: [6.15, 5.15] },
  { who: "Non-managers", rates: [8.59, 5.33] },
  { who: "Managers", rates: [2.96, 3.13] },
];
const ACROSS = 20;

/** A hundred staff as dots, five rows of twenty, with those who quit stepped out above the rest. */
function Hundred({ out, w, mark }: { out: number; w: number; mark: boolean }) {
  const p = w / ACROSS, r = p * 0.34, top = 13, body = top + p * 1.35, H = body + p * 5;
  const row = (n0: number, n1: number, y: number) => `M${(n0 + 0.5) * p} ${y}H${(n1 - 0.5) * p + 0.01}`;
  const dots = { strokeWidth: r * 2, strokeDasharray: `0.01 ${p - 0.01}` };
  return (
    <svg viewBox={`0 0 ${w} ${H}`} width={w} height={H}>
      <path className="eq-dots" style={dots} d={[0, 1, 2, 3, 4].map((k) => row(k ? 0 : out, ACROSS, body + (k + 0.5) * p)).join("")} />
      <g className="eq-out" style={{ "--back": `${body + p / 2 - top}px` } as CSSProperties}>
        <path className={mark ? "eq-dots mark" : "eq-dots ink"} style={dots} d={row(0, out, top)} />
        <text x={out * p + 6} y={top + 5}>{out}</text>
      </g>
    </svg>
  );
}

/** Who quit out of every hundred, by group, with and without two days a week at home. */
export function Leavers() {
  const seen = useSeen<HTMLElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const narrow = w < 620, each = narrow ? (w - 22) / 2 : Math.min(270, (w - 250) / 2);
  return (
    <Box title="Staff Who Quit in Six Months" sub="per 100 staff">
      <figure className="eq-fig" ref={seen}>
        <div ref={ref} aria-hidden="true">
          {w > 0 && (
            <div className={`eq-staff${narrow ? " narrow" : ""}`} style={{ "--each": `${each}px` } as CSSProperties}>
              <b className="eq-h eq-first">Office all week</b><b className="eq-h">Two days at home</b>
              {STAFF.map((s) => (
                <div className="eq-row" key={s.who}>
                  <span>{s.who}</span>
                  {s.rates.map((r, i) => <Hundred key={i} out={Math.round(r)} w={each} mark={s.who === "Managers"} />)}
                </div>
              ))}
            </div>
          )}
        </div>
        <figcaption className="sr-only">Staff who quit in six months, out of every hundred, drawn as dots stepping out of a block of a hundred. Women: 9.19 with five days in the office, 4.18 with two days at home. Men: 6.15 and 5.15. People who don't manage anyone: 8.59 and 5.33. Managers, marked in orange: 2.96 and 3.13.</figcaption>
      </figure>
    </Box>
  );
}
