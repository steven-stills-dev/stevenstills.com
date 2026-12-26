import { useState } from "react";
import Box from "../../components/Box";
import { blind, Chip, LOOKS, paint, Piece, Squares, Tank, type Way } from "../../components/squad/Parts";
import { useSize } from "../../lib/useSize";

type Bit = { kind: number; len?: number; big?: boolean; attack?: { power: number; left: number; fill: number }; wall?: number };
const u = (kind: number): Bit => ({ kind });
/** One moment of a duel, front first: your side, then theirs. */
const MINE: Bit[][] = [[{ kind: 1, wall: 0.5 }, u(2), u(1)], [{ kind: 0, len: 3, attack: { power: 18, left: 1, fill: 0.9 } }, u(1)], [{ kind: 1, len: 2, big: true }, u(0), u(2)], [u(2), u(0), u(1)], [{ kind: 2, len: 3, attack: { power: 18, left: 2, fill: 0.62 } }]];
const THEIRS: Bit[][] = [[u(0), u(1), u(2)], [{ kind: 1, wall: 0.8 }, u(0), u(2)], [{ kind: 1, len: 3, attack: { power: 12, left: 2, fill: 0.4 } }, u(0)], [u(2), u(1), u(0)], [{ kind: 1, wall: 0.4 }, u(2), u(1)]];
const ROWS = 5, DEEP = 4;

/** The same moment of a fight in each of the game's colour themes, and how it looks to someone who can't tell red from green. */
export default function Themes() {
  const [box, { w }] = useSize<HTMLDivElement>(), [on, pick] = useState(0), [green, setGreen] = useState(false);
  const look = green ? blind(LOOKS[on]) : LOOKS[on], wide = w > 600;
  const pad = wide ? 28 : 14, tube = wide ? 26 : 20, gap = wide ? 56 : 34, c = wide ? Math.min(58, (w - 2 * (pad + tube + 14) - gap) / (2 * DEEP)) : Math.min(50, (w - 2 * pad - 10) / ROWS);
  const long = 2 * DEEP * c + gap + 2 * (tube + 14), W = wide ? long : ROWS * c, H = wide ? ROWS * c : long;
  const side = (bits: Bit[][], foe: boolean) => {
    const way: Way = wide ? (foe ? "left" : "right") : foe ? "down" : "up";
    return bits.flatMap((row, i) => {
      let depth = 0;
      return row.map((b, j) => {
        const len = b.len ?? 1, near = foe ? (wide ? depth : DEEP - depth - len) : wide ? DEEP - depth - len : depth;
        depth += len;
        const [x, y, bw, bh] = wide ? [near * c, i * c, len * c, c] : [i * c, near * c, c, len * c];
        return <g key={`${i}${j}`} transform={`translate(${x} ${y})`}><Piece kind={b.kind} w={bw} h={bh} c={c} way={way} look={look} foe={foe} big={b.big} attack={b.attack} wall={b.wall} /></g>;
      });
    });
  };
  const board = (bits: Bit[][], foe: boolean, x: number, y: number) => <g transform={`translate(${x} ${y})`}><Squares w={wide ? DEEP : ROWS} h={wide ? ROWS : DEEP} c={c} look={look} foe={foe} />{side(bits, foe)}</g>;
  const mine = tube + 14, theirs = mine + DEEP * c + gap, play = { href: `https://squad.stevenstills.com/#duel+${LOOKS[on].id}`, target: "_blank", rel: "noopener" };
  return (
    <Box title="Keeping one colour strongest">
      <div className="sq-acts mid top">
        {LOOKS.map((l, i) => <button type="button" key={l.id} className={i === on ? "chip on sq-dye" : "chip sq-dye"} aria-pressed={i === on} onClick={() => pick(i)}><i aria-hidden="true">{[l.page, l.units[1], l.theirs[1], l.yours[1]].map((v) => <b key={v} style={{ background: v }} />)}</i>{l.name}</button>)}
      </div>
      <div ref={box}>
        {w > 0 && (
          <a className="sq-press" {...play} tabIndex={-1}><svg className="sq-svg sq-scene2" width={W + 2 * pad} height={H + 2 * pad} role="img" aria-label={`A fight in the ${LOOKS[on].name} theme${green ? ", as someone with red-green colour blindness sees it" : ""}`}>
            <rect width={W + 2 * pad} height={H + 2 * pad} rx={6} fill={look.page} stroke={look.line} strokeWidth={1.5} />
            <g transform={`translate(${pad} ${pad})`}>
              {wide ? <>
                <Tank w={tube} h={H} value={38} of={50} look={look} />{board(MINE, false, mine, 0)}{board(THEIRS, true, theirs, 0)}
                <g transform={`translate(${W - tube} 0)`}><Tank w={tube} h={H} value={29} of={50} foe look={look} /></g>
                <path d={`M${W / 2} 4V${H - 4}`} stroke={look.text} strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="3 8" />
              </> : <>
                {[[29, true, 0], [38, false, H - tube]].map(([v, foe, y]) => <g key={String(foe)} transform={`translate(0 ${y})`}><rect width={W} height={tube} rx={4} fill={look.glass} /><rect width={(W * Number(v)) / 50} height={tube} rx={4} fill={paint(look, foe ? "theirs" : "yours")} /><rect width={W} height={tube} rx={4} fill="none" stroke={look.text} strokeWidth={1.5} /><Chip x={18} y={tube / 2} size={24} text={String(v)} look={look} /></g>)}
                {board(THEIRS, true, 0, mine)}{board(MINE, false, 0, theirs)}
              </>}
            </g>
          </svg></a>
        )}
      </div>
      <div className="sq-acts mid">
        <button type="button" className={green ? "chip on" : "chip"} aria-pressed={green} onClick={() => setGreen(!green)}>Show with red-green colour blindness</button>
        <a className="chip" style={{ minWidth: 126, justifyContent: "center" }} {...play}>Play SQUAD in {LOOKS[on].name}</a>
      </div>
    </Box>
  );
}
