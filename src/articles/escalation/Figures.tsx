import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Box from "../../components/Box";
import { useSize } from "../../lib/useSize";
import { ADDS, DAMAGE, DROPS, END, FULL, LAND, LIFT, STILL, drop, pose, type Mode, type Shape } from "./hit";
import { SHADE, brows, eyes, greenBlind, mouth, outline, type Unit } from "./units";
import boards from "./boards.json";
import data from "./data.json";
import "./escalation.css";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const WIDE = 560;   // px of drawing width from which a figure uses its larger sizes

/** Run something once, when the element first scrolls into view. What it returns is called on the way out. */
function useArrival<T extends Element>(run: () => (() => void) | void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    let stop: (() => void) | void;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); stop = run(); } }, { threshold: 0.5 });
    io.observe(ref.current!);
    return () => { io.disconnect(); stop?.(); };
  }, []);
  return ref;
}

/** Two dot eyes on a square of side s that stands on 0, 0. */
const Eyes = ({ s }: { s: number }) => <g className="es-eyes"><circle cx={-s * 0.16} cy={-s * 0.6} r={s * 0.075} /><circle cx={s * 0.16} cy={-s * 0.6} r={s * 0.075} /></g>;
const corner = (s: number) => Math.min(4, s * 0.05);
const Square = ({ s }: { s: number }) => <><rect x={-s / 2} y={-s} width={s} height={s} rx={corner(s)} /><Eyes s={s} /></>;

type Board = { rows: number; you: Unit[]; foe: Unit[] };
const STEPS = data.steps, BOARDS = boards as unknown as Board[], DEEP = 7;
const EDGE = 4, GAP = 2.4;   // px around a board, and squares between two of them
const ROWS = BOARDS.reduce((s, b) => s + b.rows, 0), MOST = Math.max(...BOARDS.map((b) => b.rows));

/** One side of a board in a few paths, its front towards the middle. `y` is the top edge and `c` one square. */
function Side({ units, c, y, foe }: { units: Unit[]; c: number; y: number; foe?: boolean }) {
  const paint: Record<string, string> = {}, look = { dark: "", light: "" }, big: Unit[] = [];
  const at = ([lane, depth, rows, length]: Unit) => ({ x: (lane + rows / 2) * c, y: y + (foe ? DEEP - depth - length / 2 : depth + length / 2) * c, w: rows * c - c * 0.14, h: length * c - c * 0.14 });
  for (const u of units) {
    const q = at(u), kind = u[4];
    if (kind === "king" || kind === "boss") { big.push(u); continue; }
    paint[kind] = (paint[kind] ?? "") + outline(kind, q.x, q.y, q.w, q.h);
    if (kind !== "wall") look[kind === "2" || kind === "9" ? "light" : "dark"] += eyes(q.x, q.y + (kind === "2" ? q.h * 0.14 : 0), Math.min(q.w, q.h));
  }
  return (
    <>
      {Object.entries(paint).map(([kind, d]) => <path key={kind} className="es-unit" d={d} fill={SHADE[kind] ?? "url(#es-hatch)"} />)}
      <path d={look.dark} fill="#1D2421" /><path d={look.light} fill="#F3F5F4" />
      {big.map((u) => {
        const q = at(u), horn = u[4] === "king" ? q.h * 0.16 : 0, top = q.y - q.h / 2 + horn, m = Math.min(q.w, q.h - horn), cy = (top + q.y + q.h / 2) / 2;
        return (
          <g key={u.join()}>
            {horn > 0 && [-1, 1].map((k) => <path key={k} className="es-unit" fill="#2B3330" d={`M${q.x + k * q.w * 0.16} ${top}Q${q.x + k * q.w * 0.42} ${top} ${q.x + k * q.w * 0.47} ${top - horn}Q${q.x + k * q.w * 0.53} ${top} ${q.x + k * q.w * 0.44} ${top + horn * 0.4}Z`} />)}
            <rect className="es-unit" fill="#2B3330" x={q.x - q.w / 2} y={top} width={q.w} height={q.h - horn} rx={corner(m)} />
            <path d={eyes(q.x, cy, m * 0.86)} fill="#F3F5F4" />
            <path className="es-brow" d={brows(q.x, cy, m * 0.86) + mouth(q.x, cy, m * 0.86)} strokeWidth={Math.max(1.2, m * 0.05)} />
          </g>
        );
      })}
    </>
  );
}

/** The five steps of the ladder at one scale, from the game's own boards: yours at the bottom, with an orange health bar for each of you. */
export function Fights() {
  const [box, { w }] = useSize<HTMLDivElement>();
  const [on, setOn] = useState(still);
  const seen = useArrival<HTMLDivElement>(() => setOn(true));
  const line = (w - 2 * EDGE * BOARDS.length) / (ROWS + GAP * (BOARDS.length - 1));   // all five side by side, or the widest filling a phone
  const c = Math.min(15, line > 8 ? line : (w - 2 * EDGE) / MOST);
  const bar = Math.max(5, c * 0.62), mid = c * 0.9, y0 = EDGE + bar + 5, y1 = y0 + DEEP * c + mid, H = y1 + DEEP * c + 5 + bar + EDGE;
  return (
    <Box title="The Five Steps to One Scale" sub="% of fights lost">
      <div ref={seen}><div ref={box} className={on ? "es-fights on" : "es-fights"} style={{ columnGap: GAP * c }}>
        {w > 0 && BOARDS.map((b, i) => {
          const wide = b.rows * c, own = STEPS[i].you, each = wide / own;
          return (
            <div key={STEPS[i].name}>
              <svg width={wide + 2 * EDGE} height={H} viewBox={`${-EDGE} 0 ${wide + 2 * EDGE} ${H}`} aria-hidden="true">
                {i === 0 && <defs><pattern id="es-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#C3CBC6" /><path d="M0 0V4" stroke="#1D2421" strokeWidth="2" /></pattern></defs>}
                <rect className="es-foe" y={EDGE} width={wide} height={bar} rx={1} />
                {[y0, y1].map((y) => <g key={y}><rect className="es-board" y={y} width={wide} height={DEEP * c} rx={2} /><path className="es-squares" d={[...Array.from({ length: b.rows - 1 }, (_, k) => `M${(k + 1) * c} ${y}v${DEEP * c}`), ...Array.from({ length: DEEP - 1 }, (_, k) => `M0 ${y + (k + 1) * c}h${wide}`)].join("")} /><rect className="es-line" y={y} width={wide} height={DEEP * c} rx={2} /></g>)}
                <Side units={b.foe} c={c} y={y0} foe />
                <Side units={b.you} c={c} y={y1} />
                {Array.from({ length: own }, (_, k) => (
                  <g key={k}>
                    {k > 0 && <path className="es-line" d={`M${k * each} ${y1}v${DEEP * c}`} />}
                    <rect className="es-mine" x={k * each + (k ? 1.5 : 0)} y={H - EDGE - bar} width={each - (own > 1 ? (k && k < own - 1 ? 3 : 1.5) : 0)} height={bar} rx={1} style={{ transitionDelay: `${i * 0.16 + k * 0.1}s` }} />
                  </g>
                ))}
              </svg>
              <p><b>{STEPS[i].name}</b> <span>{STEPS[i].lost}%</span></p>
            </div>
          );
        })}
      </div></div>
      <p className="sr-only">Five pairs of boards drawn to one scale, yours below and the enemy's above, each with the share of simulated fights a careful computer player lost. In the tutorial you face a small army that plays from a script, and nobody can lose. One against one, an army like yours, {STEPS[1].lost}% lost. One against a boss, a dark square with an angry face and four sheep in front of it, {STEPS[2].lost}%. Two against a boss, on a board twice as wide with a boss that covers six of its sixteen rows, {STEPS[3].lost}%. Four against the demon army, on a board four times as wide as the first, packed with small units and two horned generals, {STEPS[4].lost}%.</p>
    </Box>
  );
}

const RED = "#E93541", GREEN = "#29A331";   // a plain red and green that turn into the same olive without green cones
const CROWD = [["0", "1", "2"], ["2", "0", "1"], ["1", "2", "0"], ["0", "0", "0"], ["2", "1", "0"]], HOT = 3;   // front to back, and the column about to strike

/** One enemy board told by colour alone, or the way SQUAD draws it, with every colour passed through somebody's eyes. */
function Crowd({ plain, eye }: { plain?: boolean; eye: (hex: string) => string }) {
  const c = 40, s = c * 0.86, ink = eye("#1D2421"), light = eye("#F7F9F8");
  return (
    <svg viewBox={`-2 -2 ${CROWD.length * c + 4} ${3 * c + 4}`} aria-hidden="true">
      <rect width={CROWD.length * c} height={3 * c} rx={3} fill={eye("#E1E5E2")} stroke={ink} strokeWidth={1.5} />
      {CROWD.map((column, i) => (!plain && i === HOT ? null : column.map((k, j) => {
        const kind = plain ? "1" : k, x = (i + 0.5) * c, y = (2.5 - j) * c;
        return (
          <g key={`${i}${j}`}>
            {kind === "1" ? <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={corner(s)} fill={eye(plain ? (i === HOT ? RED : GREEN) : SHADE[1])} stroke={ink} strokeWidth={1.5} />
              : <path d={outline(kind, x, y, s, s)} fill={eye(SHADE[kind])} stroke={ink} strokeWidth={1.5} strokeLinejoin="round" />}
            <path d={eyes(x, y + (kind === "2" ? s * 0.16 : 0), s)} fill={kind === "2" ? light : ink} />
          </g>
        );
      })))}
      {!plain && (
        <g transform={`translate(${(HOT + 0.5) * c} 0)`} stroke={ink} strokeWidth={1.5}>
          <rect x={-s / 2} y={c * 0.07} width={s} height={3 * c - c * 0.14} rx={corner(s)} fill={eye("#3A4541")} />
          <text y={c * 0.5 + 6} textAnchor="middle" fill={light} stroke="none">18</text>
          <circle cy={c * 1.5} r={s * 0.4} fill={light} />
          <path d={eyes(0, c * 1.55, s * 0.8)} fill={ink} stroke="none" /><path d={brows(0, c * 1.55, s * 0.8)} />
          <circle cy={c * 2.5} r={s * 0.36} fill={ink} />
          <text y={c * 2.5 + 6} textAnchor="middle" fill={light} stroke="none">1</text>
        </g>
      )}
    </svg>
  );
}

const same = (hex: string) => hex;

/** The same three units a turn from attacking, told by colour alone and as SQUAD tells it, for two pairs of eyes. */
export function Warning() {
  return (
    <Box title="One Attack Through Two Pairs of Eyes">
      <div className="es-eyes2">
        <b>Most people</b><b>Red-green colour blind</b>
        <p>Colour alone</p><Crowd plain eye={same} /><Crowd plain eye={greenBlind} />
        <p>Shape, shade and numbers</p><Crowd eye={same} /><Crowd eye={greenBlind} />
      </div>
      <p className="sr-only">One enemy board of fifteen units, drawn four times. Told by colour alone, every unit is the same square: twelve are green and the column of three about to attack is red. To someone with red-green colour blindness all fifteen are the same olive and the attack is gone. As SQUAD draws it, circles are white, squares are grey and triangles are nearly black, and the three about to attack have joined into one long dark tube with an angry face, an 18 for how hard it will hit and a 1 for the turns left. That looks the same to both.</p>
    </Box>
  );
}

const MODES = ["Number only", "Movement", "Everything"];

/** One hit for the same damage, played as a number, with movement, and with a freeze, a shake and a splash as well. */
export function Hit() {
  const [box, { w }] = useSize<HTMLDivElement>();
  const svg = useRef<SVGSVGElement>(null), raf = useRef(0);
  const [mode, setMode] = useState<Mode>(2), [shake, setShake] = useState(() => !still());
  const wide = w > WIDE, a = wide ? 84 : 44, b = a * 1.8, k = a / 84, H = wide ? 324 : 202, floor = H - 22;
  const x0 = wide ? w * 0.22 : a * 0.95, xt = wide ? w * 0.74 : w - b * 0.5 - 84 * k, touch = xt - b / 2, reach = touch - a / 2 - x0, high = a * (LIFT + 0.5);

  const draw = (t: number, m: Mode, shaking: boolean, held = false) => {
    const root = svg.current!, p = pose(t, m, shaking, reach, a, k);
    const set = (c: string, attrs: Record<string, string | number>) => root.querySelectorAll(c).forEach((e) => { for (const n in attrs) e.setAttribute(n, String(attrs[n])); });
    const put = (v: Shape, x: number, px: number, py: number) => `translate(${x + v.x} ${floor + v.y}) rotate(${v.turn} ${px} ${py}) scale(${v.sx} ${v.sy})`;
    set(".es-stage", { transform: `translate(${p.shakeX} ${p.shakeY})` });
    // on the ground it leans on its back corner, in the air it turns about its middle
    set(".es-hitter", { transform: p.hitter.y ? put(p.hitter, x0, 0, -a / 2) : put(p.hitter, x0, -a / 2, 0) });
    set(".es-target", { transform: put(p.target, xt, b / 2, 0) });
    set(".es-target .es-eyes", { transform: p.shut ? `translate(0 ${-b * 0.54}) scale(1.25 .16)` : "" });
    set(".es-health", { width: (b - 4) * ((held ? FULL - DAMAGE : p.health) / FULL) });   // a held frame shows all the damage done
    set(".es-dmg", { transform: `translate(${xt} ${floor - b - 54 * k - 12 - p.number.rise * 14 * k}) scale(${p.number.scale})`, opacity: p.number.fade });
    set(".es-marks", { transform: `translate(${touch} ${floor - a * 1.5}) scale(${1.3 - 0.3 * p.marks})`, opacity: p.marks });
    root.querySelectorAll(".es-drop").forEach((e, i) => {
      const d = drop(DROPS[i], p.since, high, Math.max(k, 0.66)), on = m === 2 && p.since > 0;   // shrinks less than the squares on a phone, so the drops still come apart
      e.setAttribute("transform", `translate(${touch + d.x} ${floor - high + d.y}) rotate(${d.turn})`);
      e.setAttribute("rx", String(on ? d.rx : 0)); e.setAttribute("ry", String(on ? d.ry : 0));
    });
  };
  useLayoutEffect(() => { if (w) { cancelAnimationFrame(raf.current); draw(STILL[mode], mode, false, true); } }, [w]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const play = (m: Mode, shaking = shake) => {
    setMode(m); setShake(shaking);
    cancelAnimationFrame(raf.current);
    if (still() && !shaking) { draw(STILL[m], m, false, true); return; }   // with reduced motion set, only ticking Shake by hand plays it
    const from = performance.now();
    const tick = (now: number) => { const t = Math.max(0, now - from); draw(Math.min(t, END), m, shaking); if (t < END) raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
  };

  const add = ADDS[mode], px = (v: number) => `${Math.round(v * k)} pixels`;
  const spec = [["Damage", `${DAMAGE} points`], ["Shove", px(add.shove)], ["Freeze", `${add.freeze} s`], ["Shake", px(shake ? add.shake : 0)], ["Splash", `${add.drops} drops`]];
  return (
    <Box title="One Hit Played Three Ways">
      <div ref={box} className="es-bleed">
        {w > 0 && (
          <svg ref={svg} className="es-svg es-scene" width={w} height={H} aria-hidden="true">
            <g className="es-stage">
              <path className="es-line" d={`M-20 ${floor}H${w + 20}`} />
              {still() && !shake && mode > 0 && [0.12, 0.46].map((f) => { const p = pose(LAND - 260 * (1 - f), mode, false, reach, a, k).hitter; return <g key={f} className="es-ghost" transform={`translate(${x0 + p.x} ${floor + p.y})`}><Square s={a} /></g>; })}
              <g filter="url(#goo-s)" fill="url(#liq)">
                <g className="es-hitter"><rect x={-a / 2} y={-a} width={a} height={a} rx={corner(a)} /></g>
                {DROPS.map((_, i) => <ellipse key={i} className="es-drop" />)}
              </g>
              <g className="es-hitter es-over"><Square s={a} /></g>
              {/* in front of the splash, so no drop lands on its face or its number */}
              <g className="es-target"><Square s={b} /></g>
              <g transform={`translate(${touch} ${floor - b - 42 * k - 4})`}><rect className="es-meter" width={b} height={10} rx={1} /><rect className="es-health" x={2} y={2} height={6} /></g>
              <g className="es-marks">{[-158, -127, -99].map((d) => { const x = Math.cos((d * Math.PI) / 180) * k, y = Math.sin((d * Math.PI) / 180) * k; return <path key={d} d={`M${x * 16} ${y * 16}L${x * 44} ${y * 44}`} />; })}</g>
              <g className="es-dmg"><text className={`es-dmg-${mode}`} textAnchor="middle">{DAMAGE}</text></g>
            </g>
          </svg>
        )}
      </div>
      <dl className="es-spec">{spec.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl>
      <div className="es-acts mid">
        {MODES.map((n, m) => <button type="button" key={n} className={m === mode ? "chip on" : "chip"} aria-pressed={m === mode} onClick={() => play(m as Mode)}>{n}</button>)}
        <button type="button" className={shake ? "chip on" : "chip"} aria-pressed={shake} style={{ marginLeft: 16 }} onClick={() => play(2, !shake)}>Shake</button>
      </div>
      <p className="sr-only">An orange square hits a larger grey one for {DAMAGE} damage in every version. In the first only the number appears. In the second the orange square leans back, leaps across and shoves the grey one, which rocks and settles. The third holds both still for {ADDS[2].freeze} seconds at the moment they touch, then shoves the grey square further, shakes the scene and throws {ADDS[2].drops} drops of orange liquid. The shake can be switched off.</p>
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

  const wide = w > WIDE, W = Math.min(w, 780), size = HEADS.map((h) => (wide ? 108 : 78) * Math.sqrt(h / HEADS[0]));
  const last = size[HEADS.length - 1], pitch = last + (wide ? 11 : 8), tall = pitch * 2 ** (HEADS.length - 1), y0 = 34, H = y0 + tall + 34;
  const run = (W - 4 - size.reduce((a, b) => a + b, 0)) / (HEADS.length - 1);   // the pipe between two generations
  const X = (l: number) => (w - W) / 2 + 2 + size.slice(0, l).reduce((a, b) => a + b + run, 0) + size[l] / 2;
  const Y = (i: number) => y0 + (tall * (i + 1.5 - 2 ** LEVEL[i])) / 2 ** LEVEL[i];
  return (
    <Box title="The Hydra's Heads by Health" sub="total health of each set">
      <div ref={box}>
        {w > 0 && (
          <svg className="es-svg" width={w} height={H} aria-hidden="true">
            {LEVEL.map((l, i) => {
              if (!l) return null;
              const p = (i - 1) >> 1, x1 = X(l - 1) + size[l - 1] / 2, x2 = X(l) - size[l] / 2, m = (x1 + x2) / 2, d = `M${x1} ${Y(p)}C${m} ${Y(p)} ${m} ${Y(i)} ${x2} ${Y(i)}`;
              return <g key={i}><path className="es-line" d={d} /><path className={heads[i] === "wait" ? "es-flow" : "es-flow on"} pathLength={1} d={d} /></g>;
            })}
            {LEVEL.map((l, i) => (
              <g key={i} className={`es-head ${heads[i]}`} transform={`translate(${X(l)} ${Y(i) + size[l] / 2})`} onClick={() => cut(i)}>
                <rect className="es-body" x={-size[l] / 2} y={-size[l]} width={size[l]} height={size[l]} rx={corner(size[l])} />
                <rect className="es-blob" x={-size[l] / 2} y={-size[l]} width={size[l]} height={size[l]} rx={corner(size[l])} style={{ transformOrigin: `${(heads[i] === "cut" ? 1 : -1) * (size[l] / 2)}px ${-size[l] / 2}px` }} />
                <rect className="es-line" x={-size[l] / 2} y={-size[l]} width={size[l]} height={size[l]} rx={corner(size[l])} />
                <g transform={heads[i] === "cut" ? `translate(0 ${-size[l] * 0.54}) scale(1.25 .16)` : undefined}><Eyes s={size[l]} /></g>
              </g>
            ))}
            {HEADS.map((h, l) => (
              <g key={l} textAnchor="middle" className="es-sum">
                <text x={X(l)} y={14}>{2 ** l}{l === 0 && " head"}</text>
                <text x={X(l)} y={H - 4}>{h * 2 ** l}{l === 0 && " health"}</text>
              </g>
            ))}
          </svg>
        )}
      </div>
      <div className="es-acts mid">
        <button type="button" className="chip" aria-disabled={!live} onClick={() => cut(heads.indexOf("live"))}>Cut a head</button>
        <button type="button" className="chip" aria-disabled={heads === START} onClick={() => setHeads(START)}>Start again</button>
      </div>
      <p className="sr-only" aria-live="polite">{live === 1 ? "1 head" : `${live} heads`} to watch.</p>
      <p className="sr-only">A family tree of the Hydra's heads, drawn to scale by health. One head with {HEADS[0]} health splits into two with {HEADS[1]} each, then four with {HEADS[2]}, then eight with {HEADS[3]}, so the four sets hold {HEADS.map((h, l) => h * 2 ** l).join(", ")} health in all.</p>
    </Box>
  );
}
