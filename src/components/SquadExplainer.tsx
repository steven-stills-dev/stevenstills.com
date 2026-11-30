import type { ReactNode } from "react";

// card grid in the 1080 by 670 view
const W = 340, H = 320, GAP = 30;
const WARM = ["--sq-red", "--sq-orange", "--sq-amber"], COOL = ["--sq-teal", "--sq-blue", "--sq-indigo"];
const c = (v: string) => `var(${v})`;

/** One unit: a square with an ink outline and dot eyes, as in the game. */
export function Unit({ x, y, w, h = w, fill, pale }: { x: number; y: number; w: number; h?: number; fill: string; pale?: boolean }) {
  const e = Math.max(1.4, Math.min(w, h) * 0.09);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={pale ? `color-mix(in srgb, ${c(fill)} 45%, var(--b-paper))` : c(fill)} stroke="var(--b-ink)" strokeWidth={1.5} />
      <circle cx={x + w * 0.34} cy={y + Math.min(h, w) * 0.4} r={e} fill="var(--b-ink)" />
      <circle cx={x + w * 0.66} cy={y + Math.min(h, w) * 0.4} r={e} fill="var(--b-ink)" />
    </g>
  );
}

/** A grid of empty cells, cols by rows, cell size s. */
export function Cells({ x, y, cols, rows, s }: { x: number; y: number; cols: number; rows: number; s: number }) {
  return (
    <g fill="var(--b-mist)" stroke="var(--b-paper)" strokeWidth={2}>
      {Array.from({ length: cols * rows }, (_, i) => <rect key={i} x={x + (i % cols) * s} y={y + Math.floor(i / cols) * s} width={s} height={s} />)}
    </g>
  );
}

/** A countdown badge: turns left before an attack fires. */
const Badge = ({ x, y, n }: { x: number; y: number; n: number }) => (
  <g>
    <circle cx={x} cy={y} r={9} fill="var(--b-ink)" />
    <text x={x} y={y + 4} textAnchor="middle" className="sx-badge">{n}</text>
  </g>
);

/** A card: outline, title and a one-line caption. */
function Card({ i, title, note, children }: { i: number; title: string; note: string; children: ReactNode }) {
  const x = (i % 3) * (W + GAP), y = Math.floor(i / 3) * (H + GAP);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={1.5} y={1.5} width={W - 3} height={H - 3} fill="var(--b-paper)" stroke="var(--b-ink)" strokeWidth={3} />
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
  const s = 18, gx = 29, gy = 64;
  // warm units on the left board, packed to the front (the right edge); [col, row, colour, w, h]
  const left: [number, number, number, number, number][] = [[6, 0, 0, 1, 1], [5, 0, 1, 1, 1], [5, 1, 2, 2, 1], [6, 2, 0, 1, 1], [5, 3, 1, 2, 2], [6, 5, 2, 1, 1], [5, 5, 0, 1, 1], [6, 6, 1, 1, 1], [4, 7, 0, 1, 1], [5, 7, 0, 1, 1], [6, 7, 0, 1, 1]];
  // cool units on the right board, front is the left edge
  const right: [number, number, number, number, number][] = [[0, 0, 1, 1, 1], [0, 1, 0, 1, 1], [1, 1, 2, 1, 1], [0, 2, 0, 2, 2], [0, 4, 1, 1, 1], [0, 5, 2, 2, 1], [0, 6, 0, 1, 1], [1, 6, 1, 1, 1], [0, 7, 2, 1, 1]];
  const rx = gx + 7 * s + 30;
  const curve = Array.from({ length: 43 }, (_, i) => i / 42).map((t, i) => `${i ? "L" : "M"}${(176 + t * 140).toFixed(1)} ${(230 - backEase(t) * 110).toFixed(1)}`).join("");
  return (
    <svg className="sx" viewBox="0 0 1080 670" role="img" aria-label="SQUAD explained in six panels: two 8 by 7 boards facing each other; three units of one colour in a row make an attack with a countdown and three side by side make a wall; attacks of one colour that fire on the same turn link for 1.5, 2 or 2.5 times power; attacks travel and stop at each unit in their row; feedback comes in three tiers, from a refused press to a hero hit with a 0.08 second freeze; menus slide in over 0.42 seconds with a small overshoot and an orange slab marks the focus.">
      <Card i={0} title="Two boards, 8 by 7" note="Clash of Heroes, turned 90 degrees.">
        <Cells x={gx} y={gy} cols={7} rows={8} s={s} />
        <Cells x={rx} y={gy} cols={7} rows={8} s={s} />
        <line x1={gx + 7 * s + 15} y1={gy - 4} x2={gx + 7 * s + 15} y2={gy + 8 * s + 4} stroke="var(--b-ink)" strokeWidth={2} strokeDasharray="4 5" />
        {left.map(([cx, cy, k, w, h], i) => <Unit key={i} x={gx + cx * s + 2} y={gy + cy * s + 2} w={w * s - 4} h={h * s - 4} fill={WARM[k]} pale={cy === 7} />)}
        {right.map(([cx, cy, k, w, h], i) => <Unit key={i} x={rx + cx * s + 2} y={gy + cy * s + 2} w={w * s - 4} h={h * s - 4} fill={COOL[k]} />)}
        <Badge x={gx + 7 * s - 2} y={gy + 7 * s + 9} n={2} />
        <text x={gx} y={gy + 8 * s + 24} className="sx-l">Elites lie 2 by 1, megas 2 by 2</text>
      </Card>

      <Card i={1} title="Make three" note="Lift the back unit, drop it on a row.">
        <text x={20} y={78} className="sx-l">Three in a row: an attack</text>
        <Cells x={20} y={88} cols={7} rows={1} s={s + 4} />
        {[4, 5, 6].map((k) => <Unit key={k} x={20 + k * (s + 4) + 2} y={90} w={s} fill="--sq-red" />)}
        <path d="M188 124 v14 m-6 -7 l6 7 l6 -7" fill="none" stroke="var(--b-ink)" strokeWidth={2} />
        <Cells x={20} y={144} cols={7} rows={1} s={s + 4} />
        <Unit x={20 + 4 * (s + 4) + 2} y={146} w={3 * (s + 4) - 4} h={s} fill="--sq-red" pale />
        <Badge x={20 + 7 * (s + 4)} y={155} n={3} />
        <text x={20} y={202} className="sx-l">Three side by side: a wall</text>
        <Cells x={20} y={212} cols={2} rows={3} s={s - 2} />
        {[0, 1, 2].map((k) => <Unit key={k} x={20 + 16 + 2} y={212 + k * 16 + 2} w={12} fill="--sq-blue" />)}
        <path d="M70 236 h18 m-7 -6 l7 6 l-7 6" fill="none" stroke="var(--b-ink)" strokeWidth={2} />
        <Cells x={96} y={212} cols={2} rows={3} s={s - 2} />
        <rect x={96 + 16 + 2} y={214} width={12} height={44} fill="var(--wall)" stroke="var(--b-ink)" strokeWidth={1.5} />
      </Card>

      <Card i={2} title="Links" note="Same colour, same turn: +0.5 each.">
        {[1, 1.5, 2, 2.5].map((m, k) => (
          <g key={m}>
            <text x={20} y={92 + k * 46} className="sx-l">{k + 1} linked</text>
            <rect x={110} y={76 + k * 46} width={m * 70} height={22} fill={k ? "var(--b-signal)" : "var(--rest-bar)"} />
            <text x={118 + m * 70} y={92 + k * 46} className="sx-l sx-b">×{m}</text>
          </g>
        ))}
        <text x={20} y={268} className="sx-l">Power of each attack</text>
      </Card>

      <Card i={3} title="Attacks travel" note="Each hit scales with its damage.">
        {(["march", "leap", "blast"] as const).map((style, k) => {
          const y = 84 + k * 62;
          const path = style === "march" ? `M60 ${y + 9} q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0`
            : style === "leap" ? `M60 ${y + 9} Q100 ${y - 34} 150 ${y + 2} Q195 ${y - 34} 240 ${y + 2}` : `M60 ${y + 9} H236`;
          return (
            <g key={style}>
              <text x={20} y={y - 10} className="sx-l">{style}</text>
              <Cells x={20} y={y} cols={14} rows={1} s={s + 2} />
              <Unit x={22} y={y + 2} w={s - 2} fill="--sq-orange" pale />
              <path d={path} fill="none" stroke="var(--b-ink)" strokeWidth={2} strokeDasharray={style === "blast" ? "" : "3 4"} />
              {[150, 240].map((ux) => (
                <g key={ux}>
                  <Unit x={ux + 2} y={y + 2} w={s - 2} fill="--sq-teal" />
                  <path d={`M${ux - 2} ${y - 6} l-6 -6 M${ux - 4} ${y + 10} h-9 M${ux - 2} ${y + 24} l-6 6`} stroke="var(--b-signal)" strokeWidth={2.5} strokeLinecap="round" />
                </g>
              ))}
            </g>
          );
        })}
      </Card>

      <Card i={4} title="Feedback in tiers" note="The heaviest tools are rationed.">
        {[{ n: "Refused press", d: "cursor shakes", w: "no wait", size: 26, lines: 1 },
          { n: "Hit", d: "flash, number", w: "0.07 s", size: 34, lines: 2 },
          { n: "Hero hit", d: "freeze from 5", w: "0.3 s", size: 46, lines: 3 }].map((t, k) => {
          const cx = 60 + k * 110, base = 170;
          return (
            <g key={t.n}>
              <Unit x={cx - t.size / 2} y={base - t.size} w={t.size} fill={k === 2 ? "--sq-red" : k ? "--sq-amber" : "--sq-blue"} />
              {Array.from({ length: t.lines }, (_, j) => (
                <g key={j} stroke="var(--b-ink)" strokeWidth={2} strokeLinecap="round">
                  <line x1={cx - t.size / 2 - 6 - j * 6} y1={base - t.size + 6} x2={cx - t.size / 2 - 6 - j * 6} y2={base - 6} />
                  <line x1={cx + t.size / 2 + 6 + j * 6} y1={base - t.size + 6} x2={cx + t.size / 2 + 6 + j * 6} y2={base - 6} />
                </g>
              ))}
              <text x={cx} y={base + 24} textAnchor="middle" className="sx-l sx-b">{t.n}</text>
              <text x={cx} y={base + 42} textAnchor="middle" className="sx-l">{t.d}</text>
              <text x={cx} y={base + 60} textAnchor="middle" className="sx-l">{t.w}</text>
            </g>
          );
        })}
      </Card>

      <Card i={5} title="Menus that move" note="Arrive in 0.42 s, a small overshoot.">
        <text x={24} y={92} className="sx-m">Tutorial</text>
        <polygon points="40,104 150,104 140,136 30,136" fill="var(--b-signal)" />
        <text x={50} y={128} className="sx-m sx-on">Versus</text>
        <rect x={50} y={132} width={78} height={3} fill="var(--b-ink)" />
        <text x={24} y={164} className="sx-m">Co-op</text>
        <line x1={176} y1={230} x2={316} y2={230} stroke="var(--hair-line)" strokeWidth={1.5} />
        <line x1={176} y1={120} x2={316} y2={120} stroke="var(--hair-line)" strokeWidth={1.5} strokeDasharray="3 4" />
        <path d={curve} fill="none" stroke="var(--b-ink)" strokeWidth={2.5} />
        <text x={176} y={252} className="sx-l">start</text>
        <text x={316} y={252} textAnchor="end" className="sx-l">rest</text>
        <text x={24} y={200} className="sx-l">The slab slides</text>
        <text x={24} y={218} className="sx-l">36 px with focus</text>
      </Card>
    </svg>
  );
}
