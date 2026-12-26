import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Box from "../../components/Box";
import Slider from "../../components/charts/Slider";
import { blind, Body, corner, DEEP, Eyes, LOOK, paint, Piece, Side, Square, Squares, still, useArrival, type Look } from "../../components/squad/Parts";
import { brows, greenBlind, mouth, type Unit } from "../../components/squad/units";
import { useSize } from "../../lib/useSize";
import { DROPS, drop, effects, END, FULL, HARDEST, LAND, LIFT, moment, pose, SOFTEST, splash, type Mode, type Shape } from "./hit";
import boards from "./boards.json";
import data from "./data.json";

const WIDE = 560;   // px of drawing width from which a figure uses its larger sizes

type Board = { rows: number; you: Unit[]; foe: Unit[] };
const STEPS = data.steps, BOARDS = boards as unknown as Board[];
const EDGE = 4, GAP = 2.4;   // px around a board, and squares between two of them
/** The fight each step draws, by its address in the game. */
const OPENS = [["tutorial", "the tutorial"], ["duel", "a duel"], ["giant", "the Giant"], ["colossus", "the Colossus"], ["demons", "the Demon King"]];
const ROWS = BOARDS.reduce((s, b) => s + b.rows, 0), MOST = Math.max(...BOARDS.map((b) => b.rows));

/** The five steps of the ladder at one scale, from the game's own boards: yours at the bottom, with a health bar for each side's armies. */
export function Fights() {
  const [box, { w }] = useSize<HTMLDivElement>();
  const [on, setOn] = useState(still);
  const seen = useArrival<HTMLDivElement>(() => setOn(true));
  const line = (w - 2 * EDGE * BOARDS.length) / (ROWS + GAP * (BOARDS.length - 1));   // all five side by side, or the widest filling a phone
  const c = Math.min(15, line > 8 ? line : (w - 2 * EDGE) / MOST);
  const bar = Math.max(5, c * 0.62), mid = c * 0.9, y0 = EDGE + bar + 5, y1 = y0 + DEEP * c + mid, H = y1 + DEEP * c + 5 + bar + EDGE;
  return (
    <Box title="Making each fight harder than the last" sub="chance of losing, %">
      <div ref={seen}><div ref={box} className={on ? "sq-fights on" : "sq-fights"} style={{ columnGap: GAP * c }}>
        {w > 0 && BOARDS.map((b, i) => {
          const wide = b.rows * c, own = STEPS[i].you, each = wide / own;
          return (
            <div key={STEPS[i].name}>
              <a className="sq-press" href={`https://squad.stevenstills.com/#${OPENS[i][0]}`} target="_blank" rel="noopener" aria-label={`Play ${OPENS[i][1]}`}><svg width={wide + 2 * EDGE} height={H} viewBox={`${-EDGE} 0 ${wide + 2 * EDGE} ${H}`} aria-hidden="true">
                <rect className="sq-foe" y={EDGE} width={wide} height={bar} rx={1} fill={paint(LOOK, "theirs")} />
                {[y0, y1].map((y) => <g key={y}><rect className="sq-board" y={y} width={wide} height={DEEP * c} rx={2} /><path className="sq-squares" d={[...Array.from({ length: b.rows - 1 }, (_, k) => `M${(k + 1) * c} ${y}v${DEEP * c}`), ...Array.from({ length: DEEP - 1 }, (_, k) => `M0 ${y + (k + 1) * c}h${wide}`)].join("")} /><rect className="sq-line" y={y} width={wide} height={DEEP * c} rx={2} /></g>)}
                <Side units={b.foe} c={c} y={y0} foe cross={i === 4} />
                <Side units={b.you} c={c} y={y1} />
                {Array.from({ length: own }, (_, k) => (
                  <g key={k}>
                    {k > 0 && <path className="sq-line" d={`M${k * each} ${y1}v${DEEP * c}`} />}
                    <rect className="sq-mine" x={k * each + (k ? 1.5 : 0)} y={H - EDGE - bar} width={each - (own > 1 ? (k && k < own - 1 ? 3 : 1.5) : 0)} height={bar} rx={1} style={{ transitionDelay: `${i * 0.16 + k * 0.1}s` }} />
                  </g>
                ))}
              </svg></a>
              <p><b>{STEPS[i].name}</b> <span>{STEPS[i].lost}%</span></p>
            </div>
          );
        })}
      </div></div>
      <p className="sr-only">Five pairs of boards drawn to one scale, yours below and the enemy's above, each with your side's chance of losing, with a computer playing it. In the tutorial you face a small army that plays from a script, and nobody can lose. One against one, an army like yours, {STEPS[1].lost}%. One against a boss, a dark square with an angry face and four sheep in front of it, {STEPS[2].lost}%. Two against a boss, on a board twice as wide with a boss that covers six of its sixteen columns, {STEPS[3].lost}%. Four against the demon army, on a board four times as wide as the first, packed with small units and two generals, each a big square with an angry face, {STEPS[4].lost}%.</p>
    </Box>
  );
}

const RED = "#E93541", GREEN = "#29A331";   // a plain red and green that turn into the same olive without green cones
const CROWD = [[0, 1, 2], [2, 0, 1], [1, 2, 0], [0, 2, 1], [2, 1, 0]];   // front to back

/** One enemy board told by colour alone, or by shape as in SQUAD, to most people or to someone without green cones. A press on a column puts the attack there. */
function Crowd({ plain, green, c, hot, put }: { plain?: boolean; green?: boolean; c: number; hot: number; put: (column: number) => void }) {
  const look = green ? blind(LOOK) : LOOK, one = (hex: string): Look => ({ ...look, units: Array<string>(3).fill(green ? greenBlind(hex) : hex) });
  return (
    <svg className="sq-svg sq-press" width={5 * c + 12} height={3 * c + 12} viewBox={`-6 -6 ${5 * c + 12} ${3 * c + 12}`} aria-hidden="true"
      onClick={(e) => put(Math.max(0, Math.min(4, Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left - 6) / c))))}>
      <Squares w={5} h={3} c={c} look={look} foe />
      {CROWD.map((column, i) => column.map((k, j) => (!plain && i === hot ? null : <Body key={`${i}${j}`} kind={plain ? 1 : k} x={(i + 0.5) * c} y={(2.5 - j) * c} w={c * 0.87} h={c * 0.87} look={plain ? one(i === hot ? RED : GREEN) : look} />)))}
      {!plain && <g transform={`translate(${hot * c} 0)`}><Piece kind={0} w={c} h={3 * c} c={c} way="down" foe look={look} attack={{ power: 18, left: 1, fill: 0.9 }} /></g>}
    </svg>
  );
}

/** The heads of the two columns: the same picture for two pairs of eyes. */
const SEEN = <><b>What most people see</b><b>What <span style={{ whiteSpace: "nowrap" }}>colour-blind</span> people see</b></>;

/** The same three units a turn from attacking, told by colour alone and then by shape, for two pairs of eyes. */
export function Warning() {
  const [box, { w }] = useSize<HTMLDivElement>(), [hot, put] = useState(3), c = Math.min(52, ((w - 14) / 2 - 12) / 5), at = { c, hot, put };
  return (
    <Box title="Showing an attack without relying on colour">
      <div className="sq-eyes2" ref={box}>
        {w > 0 && <>
          {SEEN}
          <p>Using colour alone</p><Crowd plain {...at} /><Crowd plain green {...at} />
          <p>Using shapes to fix this</p><Crowd {...at} /><Crowd green {...at} />
        </>}
      </div>
      <div className="sq-acts mid"><button type="button" className="chip" onClick={() => put((hot + 1) % 5)}>Move the attack</button></div>
      <p className="sr-only" aria-live="polite">The attack is in column {hot + 1} of 5.</p>
      <p className="sr-only">One enemy board of fifteen units, drawn four times. Using colour alone, every unit is the same square: twelve are green and the column of three about to attack is red. To someone with red-green colour blindness all fifteen are the same olive and the attack is gone. Using shapes to fix this, circles are pale, squares are a middle shade and triangles are dark, and the three about to attack have joined into one long dark tube with an angry face, an 18 for its power so far and a 1 for the turns left. Those look the same to both.</p>
    </Box>
  );
}

// one army's three colours in the Godot game, before and after 27 November, and how far its waiting units were faded towards white
const BEFORE = { units: ["#21A595", "#2C6FC9", "#4B3BA8"], fade: 0.45 }, AFTER = { units: ["#4FCBB8", "#3F8FE0", "#3A2C8C"], fade: 0.25 };
const paler = (hex: string, k: number) => "#" + [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, "0"); }).join("");
/** The mark each colour was given: a circle, a triangle and a diamond. */
const MARKS = [(h: number) => `M${-h} 0a${h} ${h} 0 1 0 ${2 * h} 0a${h} ${h} 0 1 0 ${-2 * h} 0Z`, (h: number) => `M0 ${-h}L${h} ${h * 0.8}H${-h}Z`, (h: number) => `M0 ${-h}L${h} 0L0 ${h}L${-h} 0Z`];

/** Three units side by side in the room for larger ones: coloured squares, the same with marks, or the shapes the game has now. */
function Trio({ was, marks, green, c, room }: { was?: typeof BEFORE; marks?: boolean; green?: boolean; c: number; room: number }) {
  const look = green ? blind(LOOK) : LOOK, s = c * 0.84;
  return (
    <svg className="sq-svg" width={3 * room} height={room} aria-hidden="true"><g transform={`translate(${1.5 * (room - c)} ${(room - c) / 2})`}>
      {[0, 1, 2].map((k) => {
        const x = (k + 0.5) * c, y = c / 2;
        if (!was) return <Body key={k} kind={k} x={x} y={y} w={s} h={s} look={look} />;
        const hex = paler(was.units[k], was.fade);
        return <g key={k} transform={`translate(${x} ${y})`}><rect x={-s / 2} y={-s / 2} width={s} height={s} fill={green ? greenBlind(hex) : hex} stroke="#1C1C1C" strokeWidth={1.5} />{marks && <path d={MARKS[k](s * 0.17)} fill="#1C1C1C" fillOpacity={0.35} />}</g>;
      })}
    </g></svg>
  );
}

/** One square of the board on a 390 px phone when four armies fight the demons. */
const LAST_FIGHT = 19;

/** The same three units before 27 November, after it and now, for two pairs of eyes, up close or as small as the game makes them. */
export function Since() {
  const [box, { w }] = useSize<HTMLDivElement>(), [far, setFar] = useState(false), room = Math.min(76, (w - 14) / 6), c = far ? LAST_FIGHT : room;
  return (
    <Box title="Telling units apart without colour">
      <div className="sq-eyes2 sq-press" ref={box} onClick={() => setFar(!far)}>
        {w > 0 && <>
          {SEEN}
          <p>First version</p><Trio was={BEFORE} c={c} room={room} /><Trio was={BEFORE} green c={c} room={room} />
          <p>Second version</p><Trio was={AFTER} marks c={c} room={room} /><Trio was={AFTER} marks green c={c} room={room} />
          <p>Current version</p><Trio c={c} room={room} /><Trio green c={c} room={room} />
        </>}
      </div>
      <div className="sq-acts mid">
        {["Enlarged", "Actual size on a phone in the last fight"].map((n, i) => <button type="button" key={n} className={far === !!i ? "chip on" : "chip"} aria-pressed={far === !!i} onClick={() => setFar(!!i)}>{n}</button>)}
      </div>
      <p className="sr-only">The same three units at three stages, each drawn as most people see them and as someone with red-green colour blindness does. At first they were a teal, a blue and an indigo square, and the blue and the indigo come out as nearly the same colour. Then the colours were moved further apart and each got a faint mark in the middle: a circle, a triangle and a diamond. Now they are a pale circle, a mid-blue square and a dark triangle, and the shapes tell them apart for both. A switch shrinks them to the size of a unit on a phone in the last fight, where the marks are about 5 pixels wide and the shapes 16.</p>
    </Box>
  );
}

const MODES = ["Number only", "Movement", "Shake", "Everything"];

/** One hit played as a number, then with movement, then shaking the screen as well, then with a splash on top, each as large as the game makes it for the damage. */
export function Hit() {
  const [box, { w }] = useSize<HTMLDivElement>();
  const svg = useRef<SVGSVGElement>(null), raf = useRef(0);
  const [mode, setMode] = useState<Mode>(3), [damage, setDamage] = useState(27);
  const add = effects(damage, mode), drops = useMemo(() => splash(effects(damage, 3).drops), [damage]);
  const wide = w > WIDE, a = wide ? 84 : 44, b = a * 1.8, k = a / 84, H = wide ? 324 : 202, floor = H - 22;
  const x0 = wide ? w * 0.22 : a * 0.95, xt = wide ? w * 0.74 : w - b * 0.5 - 84 * k, touch = xt - b / 2, reach = touch - a / 2 - x0, high = a * (LIFT + 0.5);

  const draw = (t: number, m: Mode, held = false) => {
    const root = svg.current!, adds = effects(damage, m), p = pose(t, m, adds, damage, reach, a, k);
    const set = (c: string, attrs: Record<string, string | number>) => root.querySelectorAll(c).forEach((e) => { for (const n in attrs) e.setAttribute(n, String(attrs[n])); });
    const put = (v: Shape, x: number, px: number, py: number) => `translate(${x + v.x} ${floor + v.y}) rotate(${v.turn} ${px} ${py}) scale(${v.sx} ${v.sy})`;
    set(".sq-stage", { transform: held ? "" : `translate(${p.shakeX} ${p.shakeY})` });
    // on the ground it leans on its back corner, in the air it turns about its middle
    set(".sq-hitter", { transform: p.hitter.y ? put(p.hitter, x0, 0, -a / 2) : put(p.hitter, x0, -a / 2, 0) });
    set(".sq-target", { transform: put(p.target, xt, b / 2, 0) });
    set(".sq-target .sq-eyes", { transform: p.shut ? `translate(0 ${-b * 0.54}) scale(1.25 .16)` : "" });
    set(".sq-health", { width: (b - 4) * ((held ? FULL - damage : p.health) / FULL) });   // a held frame shows all the damage done
    set(".sq-dmg", { transform: `translate(${xt} ${floor - b - 54 * k - 12 - p.number.rise * 14 * k}) scale(${p.number.scale})`, opacity: p.number.fade });
    set(".sq-marks", { transform: `translate(${touch} ${floor - a * 1.5}) scale(${1.3 - 0.3 * p.marks})`, opacity: p.marks });
    root.querySelectorAll(".sq-drop").forEach((e, i) => {
      const on = i < drops.length && m === 3 && p.since > 0, d = drop(drops[on ? i : 0], p.since, high, Math.max(k, 0.66));   // shrinks less than the squares on a phone, so the drops still come apart
      e.setAttribute("transform", `translate(${touch + d.x} ${floor - high + d.y}) rotate(${d.turn})`);
      e.setAttribute("rx", String(on ? d.rx : 0)); e.setAttribute("ry", String(on ? d.ry : 0));
    });
  };
  useLayoutEffect(() => { if (w) { cancelAnimationFrame(raf.current); draw(moment(mode, add), mode, true); } }, [w, damage]);   // moving the slider holds the hit at its fullest
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const play = (m: Mode) => {
    setMode(m);
    cancelAnimationFrame(raf.current);
    if (still()) { draw(moment(m, effects(damage, m)), m, true); return; }
    const from = performance.now();
    const tick = (now: number) => { const t = Math.max(0, now - from); draw(Math.min(t, END), m); if (t < END) raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
  };

  const px = (v: number) => { const n = Math.round(v * k * 10) / 10, whole = n < 1 ? n : Math.round(n); return `${whole} ${whole === 1 ? "pixel" : "pixels"}`; };
  const spec = [["Shove", px(add.shove)], ["Freeze", `${Math.round(add.freeze * 100) / 100} s`], ["Shake", px(add.shake)], ["Splash", `${add.drops} drops`]];
  return (
    <Box title="Adding weight to a hit">
      <Slider label="Damage" min={SOFTEST} max={HARDEST} value={damage} onChange={setDamage} unit="points" />
      <div ref={box} className="sq-bleed">
        {w > 0 && (
          <svg ref={svg} className="sq-svg sq-scene sq-press" width={w} height={H} aria-hidden="true" onClick={() => play(mode)}>
            <g className="sq-stage">
              <path className="sq-line" d={`M-20 ${floor}H${w + 20}`} />
              {still() && mode > 0 && [0.12, 0.46].map((f) => { const p = pose(LAND - 260 * (1 - f), mode, add, damage, reach, a, k).hitter; return <g key={f} className="sq-ghost" transform={`translate(${x0 + p.x} ${floor + p.y})`}><Square s={a} /></g>; })}
              <g filter="url(#goo-s)" fill="url(#liq)">
                <g className="sq-hitter"><rect x={-a / 2} y={-a} width={a} height={a} rx={corner(a)} /></g>
                {Array.from({ length: DROPS }, (_, i) => <ellipse key={i} className="sq-drop" />)}
              </g>
              <g className="sq-hitter sq-over"><Square s={a} /></g>
              {/* in front of the splash, so no drop lands on its face or its number */}
              <g className="sq-target"><Square s={b} /></g>
              <g transform={`translate(${touch} ${floor - b - 42 * k - 4})`}><rect className="sq-meter" width={b} height={10} rx={1} /><rect className="sq-health" x={2} y={2} height={6} /></g>
              <g className="sq-marks">{[-158, -127, -99].map((d) => { const x = Math.cos((d * Math.PI) / 180) * k, y = Math.sin((d * Math.PI) / 180) * k; return <path key={d} d={`M${x * 16} ${y * 16}L${x * 44} ${y * 44}`} />; })}</g>
              <g className="sq-dmg"><text textAnchor="middle" style={{ fontSize: Math.max(16, add.text * Math.max(k, 0.7)) }}>{damage}</text></g>
            </g>
          </svg>
        )}
      </div>
      <dl className="sq-spec">{spec.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl>
      <div className="sq-acts mid sq-modes">
        {MODES.map((n, m) => <button type="button" key={n} className={m === mode ? "chip on" : "chip"} aria-pressed={m === mode} onClick={() => play(m as Mode)}>{n}</button>)}
      </div>
      <p className="sr-only">An orange square hits a larger dark blue one, and the slider sets the damage from {SOFTEST} to {HARDEST} points. Each of the four buttons adds to the one before. With Number only, the number appears and nothing moves. With Movement, the orange square leans back, leaps across, holds still for a moment as they touch and shoves the blue one, which rocks and settles. Shake also shakes the scene, and Everything throws drops of orange liquid as well. More damage means a further shove, a longer freeze, a stronger shake and more drops: {effects(SOFTEST, 3).drops} drops for {SOFTEST} points and {effects(HARDEST, 3).drops} for {HARDEST}.</p>
    </Box>
  );
}

const HEADS = data.heads, LEVEL = Array.from({ length: 2 ** HEADS.length - 1 }, (_, i) => Math.floor(Math.log2(i + 1)));
type Life = "wait" | "live" | "cut";
const START: Life[] = LEVEL.map((l) => (l ? "wait" : "live"));

/** The Hydra's whole family, drawn to scale by health. Cut a head and its liquid runs into the two that grow from it. */
export function Hydra() {
  const [box, { w }] = useSize<HTMLDivElement>();
  const [heads, setHeads] = useState(START);
  const cut = (i: number) => setHeads((h) => (h[i] === "live" ? h.map((v, j) => (j === i ? "cut" : j === 2 * i + 1 || j === 2 * i + 2 ? "live" : v)) : h));
  const live = heads.filter((h) => h === "live").length;

  const wide = w > WIDE, W = Math.min(w, 780), size = HEADS.map((h) => (wide ? 108 : Math.min(78, w * 0.255)) * Math.sqrt(h / HEADS[0]));
  const last = size[HEADS.length - 1], pitch = last + (wide ? 11 : 8), tall = pitch * 2 ** (HEADS.length - 1), y0 = 34, H = y0 + tall + 34;
  const run = (W - 4 - size.reduce((a, b) => a + b, 0)) / (HEADS.length - 1);   // the pipe between two generations
  const X = (l: number) => (w - W) / 2 + 2 + size.slice(0, l).reduce((a, b) => a + b + run, 0) + size[l] / 2;
  const Y = (i: number) => y0 + (tall * (i + 1.5 - 2 ** LEVEL[i])) / 2 ** LEVEL[i];
  return (
    <Box title="Splitting a boss into smaller ones" sub="total health">
      <div ref={box}>
        {w > 0 && (
          <svg className="sq-svg" width={w} height={H} aria-hidden="true">
            {LEVEL.map((l, i) => {
              if (!l) return null;
              const p = (i - 1) >> 1, x1 = X(l - 1) + size[l - 1] / 2, x2 = X(l) - size[l] / 2, m = (x1 + x2) / 2, d = `M${x1} ${Y(p)}C${m} ${Y(p)} ${m} ${Y(i)} ${x2} ${Y(i)}`;
              return <g key={i}><path className="sq-line" d={d} /><path className={heads[i] === "wait" ? "sq-flow" : "sq-flow on"} pathLength={1} d={d} /></g>;
            })}
            {LEVEL.map((l, i) => (
              <g key={i} className={`sq-head ${heads[i]}`} transform={`translate(${X(l)} ${Y(i) + size[l] / 2})`} onClick={() => cut(i)}>
                <rect className="sq-body" x={-size[l] / 2} y={-size[l]} width={size[l]} height={size[l]} rx={corner(size[l])} />
                <rect className="sq-blob" x={-size[l] / 2} y={-size[l]} width={size[l]} height={size[l]} rx={corner(size[l])} style={{ transformOrigin: `${(heads[i] === "cut" ? 1 : -1) * (size[l] / 2)}px ${-size[l] / 2}px` }} />
                <rect className="sq-line" x={-size[l] / 2} y={-size[l]} width={size[l]} height={size[l]} rx={corner(size[l])} />
                <g transform={heads[i] === "cut" ? `translate(0 ${-size[l] * 0.54}) scale(1.25 .16)` : undefined}><Eyes s={size[l]} />{heads[i] === "live" && <path className="sq-cross" d={brows(0, -size[l] * 0.6, size[l]) + mouth(0, -size[l] * 0.6, size[l])} strokeWidth={Math.max(1.5, size[l] * 0.05)} />}</g>
              </g>
            ))}
            {HEADS.map((h, l) => (
              <g key={l} textAnchor="middle" className="sq-sum">
                <text x={X(l)} y={14}>{2 ** l}{l === 0 && " head"}</text>
                <text x={X(l)} y={H - 4}>{h * 2 ** l}{l === 0 && " health"}</text>
              </g>
            ))}
          </svg>
        )}
      </div>
      <div className="sq-acts mid">
        <button type="button" className="chip" aria-disabled={!live} onClick={() => cut(heads.indexOf("live"))}>Cut off a head</button>
        <button type="button" className="chip" aria-disabled={heads === START} onClick={() => setHeads(START)}>Start again</button>
      </div>
      <p className="sr-only" aria-live="polite">{live ? `${live === 1 ? "1 head" : `${live} heads`} left.` : "No heads left, so the Hydra is beaten."}</p>
      <p className="sr-only">A family tree of the Hydra's heads, drawn to scale by health. One head with {HEADS[0]} health splits into two with {HEADS[1]} each, then four with {HEADS[2]}, then eight with {HEADS[3]}, so the four sets hold {HEADS.map((h, l) => h * 2 ** l).join(", ")} health in all.</p>
    </Box>
  );
}
