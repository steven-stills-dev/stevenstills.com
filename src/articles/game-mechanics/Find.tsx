import { useState } from "react";
import Box from "../../components/Box";
import { Body, Piece, Squares } from "../../components/squad/Parts";
import { ARMY, count, DEEP, deal, settle, type Rows } from "../../components/squad/rules";
import { useSize } from "../../lib/useSize";

const NAME = ["circle", "square", "triangle"], WAYS = ["What a programmer sees", "What the user interface shows"], SIZES = ["One army", "Four armies"], WIDE = 4;
const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const mix = <T,>(list: T[]) => list.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((v) => v[1]);

/** One army's columns with two attacks on them, this many turns from landing, and nothing else lined up. */
function army(attacks: number[]): Rows {
  for (;;) {
    const left = mix([...attacks, 0, 0]);
    // circles take two turns, so only a square or a triangle can still have three to go
    const rows = settle(deal(left.map((n) => (n ? any(n === 3 ? ["b", "c"] : ["a", "b", "c"]).repeat(3) + any(["", "a", "b", "c"]) : Array.from({ length: 3 + Math.floor(Math.random() * 3) }, () => any(["a", "b", "c"])).join("")))));
    const ready = rows.rows.map((r) => r.filter((p) => p.state === "attack").length);
    if (rows.news.length !== attacks.length || left.some((n, i) => ready[i] !== Number(n > 0))) continue;
    // let time pass for each until it is as close as it should be
    return rows.rows.map((r, i) => r.map((p) => { let q = p; while (q.state === "attack" && q.left > left[i]) q = count([[q]])[0][0]; return q; }));
  }
}
/** One army or four, with a single attack a turn from landing among them. */
const boards = (size: number) => mix([[1, any([2, 3])], ...Array.from({ length: size ? 3 : 0 }, () => [any([2, 3]), any([2, 3])])]).flatMap(army);

/** The same enemy with every number showing and as the game draws it, one army or four, and how long it takes to spot what lands next. */
export default function Find() {
  const [box, { w }] = useSize<HTMLDivElement>();
  const [size, setSize] = useState(0), [way, setWay] = useState(0), [rows, setRows] = useState(() => boards(0)), [from, setFrom] = useState(0), [found, setFound] = useState<number | null>(null);
  const [word, setWord] = useState(""), [took, setTook] = useState<(number | null)[][]>([[null, null], [null, null]]), [say, setSay] = useState("The three numbers under each unit are its health, its damage and its turns until it attacks. Press Start, then pick the column that will hit you first.");
  const go = (s: number, n: number) => { setRows(boards(s)); setSize(s); setWay(n); setFound(null); setFrom(performance.now()); setWord(""); setSay("Pick the column that will hit you first."); requestAnimationFrame(() => box.current?.scrollIntoView({ block: "nearest" })); };
  const tap = (i: number) => {
    if (!from) { go(size, way); return; }   // the first press on the board starts the clock
    if (found !== null) return;
    const p = rows[i].find((q) => q.state === "attack");
    if (p?.left !== 1) { setWord("Missed"); setSay(p ? `That attack has ${p.left} turns to go. Try again.` : "Nothing in that column is attacking. Try again."); return; }
    const s = (performance.now() - from) / 1000;
    setFound(i);
    setWord("Found");
    setTook((t) => t.map((r, a) => r.map((v, b) => (a === size && b === way ? s : v))));
    setSay(`That's the next attack, with 1 turn left. You took ${s.toFixed(1)} seconds.`);
  };
  const across = !size ? 1 : w > 640 ? 4 : 2, down = rows.length / WIDE / across, gap = across > 2 ? 16 : 14, c = Math.min(60, (w - 12 - (across - 1) * gap) / (across * WIDE));
  const W = across * WIDE * c + (across - 1) * gap, H = down * DEEP * c + (down - 1) * gap, small = c < 32 ? 9 : Math.max(11, c * 0.21);   // the narrowest phones: three numbers still need gaps between them
  /** Where a column starts: its army's place, then its own. */
  const at = (i: number) => { const a = Math.floor(i / WIDE); return [(a % across) * (WIDE * c + gap) + (i % WIDE) * c, Math.floor(a / across) * (DEEP * c + gap)]; };
  return (
    <Box title="Showing only what the player needs" sub="seconds">
      <div className="sq-race">
        <span />{WAYS.map((n) => <b key={n} aria-hidden="true">{n}</b>)}
        {SIZES.map((name, s) => [<b key={name} aria-hidden="true">{name}</b>, ...WAYS.map((n, k) => {
          const t = took[s][k], on = from > 0 && s === size && k === way;
          return <button type="button" key={`${s}${k}`} className={on ? "chip on" : "chip"} aria-pressed={on} aria-label={`${name}, ${n.toLowerCase()}: ${t === null ? "start" : `${t.toFixed(1)} seconds, go again`}`} onClick={() => go(s, k)}>{t === null ? "Start" : t.toFixed(1)}</button>;
        })])}
      </div>
      <p className="sq-word" aria-hidden="true">{word}</p>
      <p className="sr-only" aria-live="polite">{say}</p>
      <div ref={box} className="sq-near-edge">
        {w > 0 && (
          <div className="sq-table" style={{ width: W + 12, height: H + 12 }}>
            <svg className="sq-svg" width={W + 12} height={H + 12} aria-hidden="true"><g transform="translate(6 6)">
              {Array.from({ length: rows.length / WIDE }, (_, a) => <g key={a} transform={`translate(${at(a * WIDE)})`}><Squares w={WIDE} h={DEEP} c={c} foe /></g>)}
              {rows.flatMap((r, i) => {
                let depth = 0;
                const [x0, y0] = at(i);
                return r.map((p) => {
                  const len = p.len, y = y0 + (DEEP - depth - len) * c;
                  depth += len;
                  if (way) return <g key={`${i}-${p.id}`} transform={`translate(${x0} ${y})`}><Piece kind={p.kind} w={c} h={len * c} c={c} way="down" foe attack={p.state === "attack" ? { power: p.power, left: p.left, fill: 0.34 + 0.56 * Math.min(1, (p.total - p.left) / (p.total - 1)) } : undefined} /></g>;
                  // every unit on its own, over its health, its damage and the turns until it hits, or would if it were lined up
                  return Array.from({ length: len }, (_, k) => {
                    const [health, power, turns] = ARMY.basic[p.kind], x = x0 + c / 2, top = y + k * c, on = p.state === "attack";
                    return (
                      <g key={`${i}-${p.id}-${k}`}>
                        <Body kind={p.kind} x={x} y={top + c * 0.38} w={c * 0.56} h={c * 0.56} />
                        {[health, on ? p.power : power, on ? p.left : turns].map((v, n) => <text key={n} className="sq-tiny" x={x + (n - 1) * c * (c < 32 ? 0.36 : 0.33)} y={top + c * 0.92} textAnchor="middle" style={{ fontSize: small }}>{v}</text>)}
                      </g>
                    );
                  });
                });
              })}
              {found !== null && <rect className="sq-found" x={at(found)[0] - 1} y={at(found)[1] - 1} width={c + 2} height={DEEP * c + 2} rx={4} />}
            </g></svg>
            {rows.map((r, i) => (
              <button type="button" key={i} className="sq-row" style={{ left: 6 + at(i)[0], top: 6 + at(i)[1], width: c, height: DEEP * c }} onClick={() => tap(i)}
                aria-label={`Column ${i + 1}: ${r.map((p) => (p.state === "attack" ? `${NAME[p.kind]} attack, ${p.left} to go` : NAME[p.kind])).join(", ")}`} />
            ))}
          </div>
        )}
      </div>
      <p className="sr-only">An enemy army four columns wide with two attacks on it, or four of those armies with eight, drawn two ways. What a programmer sees has three small numbers under each unit: health, damage and turns. In what the user interface shows, each attack is one long tube that fills with liquid, with its damage at one end and its turns left at the other, and the units that aren't attacking carry no numbers at all.</p>
    </Box>
  );
}
