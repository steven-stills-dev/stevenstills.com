import type { ReactNode } from "react";
import { useSize } from "../lib/useSize";

// card grid in the 1080 by 670 view
const W = 340, H = 320, GAP = 30;
// the three colours a side plays with; orange is kept for attacks
type Fill = "white" | "grey" | "dark" | "hot";
const FILLS: Fill[] = ["white", "grey", "dark"];

/** One unit: a rounded square with an ink outline and dot eyes. */
function Unit({ x, y, w, h = w, fill }: { x: number; y: number; w: number; h?: number; fill: Fill }) {
  const e = Math.max(1.4, Math.min(w, h) * 0.09), ey = y + Math.min(h, w) * 0.42;
  return (
    <g className={`sx-u ${fill}`}>
      <rect x={x} y={y} width={w} height={h} rx={Math.min(w, h) * 0.24} />
      <circle cx={x + w * 0.34} cy={ey} r={e} /><circle cx={x + w * 0.66} cy={ey} r={e} />
    </g>
  );
}

/** A grid of empty cells, cols by rows, cell size s. */
function Cells({ x, y, cols, rows, s }: { x: number; y: number; cols: number; rows: number; s: number }) {
  return <g className="sx-cell">{Array.from({ length: cols * rows }, (_, i) => <rect key={i} x={x + (i % cols) * s + 1} y={y + Math.floor(i / cols) * s + 1} width={s - 2} height={s - 2} rx={s * 0.2} />)}</g>;
}

/** A countdown badge: turns left before an attack fires. */
const Badge = ({ x, y, n }: { x: number; y: number; n: number }) => (
  <g><circle cx={x} cy={y} r={9} className="sx-ink" /><text x={x} y={y + 4} textAnchor="middle" className="sx-badge">{n}</text></g>
);

/** A card: outline, title and a one-line caption. */
function Card({ i, cols, title, note, children }: { i: number; cols: number; title: string; note: string; children: ReactNode }) {
  const x = (i % cols) * (W + GAP), y = Math.floor(i / cols) * (H + GAP);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={1} y={1} width={W - 2} height={H - 2} rx={13} className="sx-line" />
      <text x={20} y={38} className="sx-t">{title}</text>
      {children}
      <text x={20} y={H - 20} className="sx-c">{note}</text>
    </g>
  );
}

// the game's arrival ease, 0.42 s, a small overshoot then settle
const backEase = (t: number) => { const k = t - 1; return 1 + k * k * (2.7 * k + 1.7); };

/** SQUAD on one page: the board, the turn, links, attack travel, feedback tiers and the menu motion. */
export default function SquadExplainer() {
  const [ref, { w: room }] = useSize<HTMLDivElement>();
  const cols = room && room < 700 ? 1 : 3;   // one card a row on phones, near full size
  const s = 18, gx = 29, gy = 64;
  // the left side's units, packed to the front (the right edge); [col, row, colour, w, h]
  const left: [number, number, number, number, number][] = [[6, 0, 0, 1, 1], [5, 0, 1, 1, 1], [5, 1, 2, 2, 1], [6, 2, 0, 1, 1], [5, 3, 1, 2, 2], [6, 5, 2, 1, 1], [5, 5, 0, 1, 1], [6, 6, 1, 1, 1]];
  // the right side's units, front is the left edge
  const right: [number, number, number, number, number][] = [[0, 0, 1, 1, 1], [0, 1, 0, 1, 1], [1, 1, 2, 1, 1], [0, 2, 0, 2, 2], [0, 4, 1, 1, 1], [0, 5, 2, 2, 1], [0, 6, 0, 1, 1], [1, 6, 1, 1, 1], [0, 7, 2, 1, 1]];
  const rx = gx + 7 * s + 30;
  const curve = Array.from({ length: 43 }, (_, i) => i / 42).map((t, i) => `${i ? "L" : "M"}${(176 + t * 140).toFixed(1)} ${(230 - backEase(t) * 110).toFixed(1)}`).join("");
  return (
    <div ref={ref}>
    <svg className="sx" viewBox={cols === 1 ? `0 0 ${W} ${6 * (H + GAP) - GAP}` : "0 0 1080 670"} role="img" aria-label="SQUAD explained in six panels: two 8 by 7 boards facing each other; three units of one colour in a row make an attack with a countdown and three side by side make a wall; attacks of one colour that fire on the same turn link for 1.5, 2 or 2.5 times power; attacks travel and stop at each unit in their row; feedback comes in three tiers, from a refused press to a hero hit with a 0.08 second freeze; menus slide in over 0.42 seconds with a small overshoot and an orange slab marks the focus.">
      <Card i={0} cols={cols} title="Two boards, 8 by 7" note="Clash of Heroes, turned 90 degrees.">
        <Cells x={gx} y={gy} cols={7} rows={8} s={s} />
        <Cells x={rx} y={gy} cols={7} rows={8} s={s} />
        <path d={`M${gx + 7 * s + 15} ${gy - 4}V${gy + 8 * s + 4}`} className="sx-line sx-dash" />
        {left.map(([cx, cy, k, w, h], i) => <Unit key={i} x={gx + cx * s + 2} y={gy + cy * s + 2} w={w * s - 4} h={h * s - 4} fill={FILLS[k]} />)}
        {[4, 5, 6].map((k) => <Unit key={k} x={gx + k * s + 2} y={gy + 7 * s + 2} w={s - 4} fill="hot" />)}
        {right.map(([cx, cy, k, w, h], i) => <Unit key={i} x={rx + cx * s + 2} y={gy + cy * s + 2} w={w * s - 4} h={h * s - 4} fill={FILLS[k]} />)}
        <Badge x={gx + 7 * s - 2} y={gy + 7 * s + 9} n={2} />
        <text x={gx} y={gy + 8 * s + 24} className="sx-l">Elites lie 2 by 1, megas 2 by 2</text>
      </Card>

      <Card i={1} cols={cols} title="Make three" note="Lift the back unit, drop it on a row.">
        <text x={20} y={78} className="sx-l">Three in a row: an attack</text>
        <Cells x={20} y={88} cols={7} rows={1} s={s + 4} />
        {[4, 5, 6].map((k) => <Unit key={k} x={20 + k * (s + 4) + 2} y={90} w={s} fill="dark" />)}
        <path d="M188 116 v18 m-6 -7 l6 7 l6 -7" className="sx-line" />
        <Cells x={20} y={140} cols={7} rows={1} s={s + 4} />
        <Unit x={20 + 4 * (s + 4) + 2} y={142} w={3 * (s + 4) - 4} h={s} fill="hot" />
        <Badge x={20 + 7 * (s + 4)} y={151} n={3} />
        <text x={20} y={198} className="sx-l">Three side by side: a wall</text>
        <Cells x={20} y={208} cols={2} rows={3} s={s} />
        {[0, 1, 2].map((k) => <Unit key={k} x={20 + s + 2} y={208 + k * s + 2} w={s - 4} fill="grey" />)}
        <path d="M70 235 h18 m-7 -6 l7 6 l-7 6" className="sx-line" />
        <Cells x={102} y={208} cols={2} rows={3} s={s} />
        <rect x={102 + s + 2} y={210} width={s - 4} height={3 * s - 4} rx={4} className="sx-ink" />
      </Card>

      <Card i={2} cols={cols} title="Links" note="Same colour, same turn: +0.5 each.">
        {[1, 1.5, 2, 2.5].map((m, k) => (
          <g key={m}>
            <text x={20} y={92 + k * 46} className="sx-l">{k + 1} linked</text>
            <rect x={104} y={74 + k * 46} width={187} height={26} rx={13} className="sx-line" />
            <rect x={108} y={78 + k * 46} width={m * 71.6} height={18} rx={9} className={k === 3 ? "sx-hot" : "sx-soft"} />
            <text x={298} y={92 + k * 46} className="sx-l sx-b">×{m}</text>
          </g>
        ))}
        <text x={20} y={268} className="sx-l">Power of each attack</text>
      </Card>

      <Card i={3} cols={cols} title="Attacks travel" note="Each hit scales with its damage.">
        {(["march", "leap", "blast"] as const).map((style, k) => {
          const y = 84 + k * 62;
          const path = style === "march" ? `M42 ${y + 10}${" q6.75 -8 13.5 0 t13.5 0".repeat(4)}`
            : style === "leap" ? `M42 ${y + 6} Q96 ${y - 30} 150 ${y + 6} M170 ${y + 6} Q202 ${y - 30} 232 ${y + 6}` : `M42 ${y + 10}H150 M170 ${y + 10}H230`;
          return (
            <g key={style}>
              <text x={20} y={y - 10} className="sx-l">{style}</text>
              <Cells x={20} y={y} cols={15} rows={1} s={s + 2} />
              <path d={path} className="sx-shot" />
              {style === "march" && <path d={`M170 ${y + 10}${" q5.2 -8 10.4 0 t10.4 0".repeat(3)}`} className="sx-shot" />}
              <Unit x={22} y={y + 2} w={s - 2} fill="hot" />
              {[7, 11].map((c) => (
                <g key={c}>
                  <Unit x={20 + c * (s + 2) - 6} y={y + 2} w={s - 2} fill="grey" />
                  <path d={`M${20 + c * (s + 2) - 10} ${y - 3} l-5 -5 M${20 + c * (s + 2) - 10} ${y + 23} l-5 5`} className="sx-shot" />
                </g>
              ))}
            </g>
          );
        })}
      </Card>

      <Card i={4} cols={cols} title="Feedback in tiers" note="The heaviest tools are rationed.">
        {[{ n: "Refused press", d: "cursor shakes", w: "no wait", size: 26 },
          { n: "Hit", d: "flash, number", w: "0.07 s wait", size: 34 },
          { n: "Hero hit", d: "0.08 s freeze", w: "0.3 s wait", size: 46 }].map((t, k) => {
          const cx = 60 + k * 110, base = 170;
          return (
            <g key={t.n}>
              <Unit x={cx - t.size / 2} y={base - t.size} w={t.size} fill={k === 2 ? "hot" : k ? "grey" : "white"} />
              {Array.from({ length: k + 1 }, (_, j) => (
                <path key={j} className="sx-line" d={`M${cx - t.size / 2 - 7 - j * 6} ${base - t.size + 6}V${base - 6}M${cx + t.size / 2 + 7 + j * 6} ${base - t.size + 6}V${base - 6}`} />
              ))}
              <text x={cx} y={base + 24} textAnchor="middle" className="sx-l sx-b">{t.n}</text>
              <text x={cx} y={base + 42} textAnchor="middle" className="sx-l">{t.d}</text>
              <text x={cx} y={base + 60} textAnchor="middle" className="sx-l">{t.w}</text>
            </g>
          );
        })}
      </Card>

      <Card i={5} cols={cols} title="Menus that move" note="Arrive in 0.42 s, a small overshoot.">
        <text x={24} y={92} className="sx-m">Tutorial</text>
        <polygon points="40,104 150,104 140,136 30,136" className="sx-hot" />
        <text x={50} y={128} className="sx-m sx-on">Versus</text>
        <text x={24} y={164} className="sx-m">Co-op</text>
        <path d="M176 230H316M176 120H316" className="sx-line sx-dash" />
        <path d={curve} className="sx-shot" />
        <text x={176} y={252} className="sx-l">start</text>
        <text x={316} y={252} textAnchor="end" className="sx-l">rest</text>
        <text x={24} y={200} className="sx-l">The slab slides</text>
        <text x={24} y={218} className="sx-l">36 px with focus</text>
      </Card>
    </svg>
    </div>
  );
}
