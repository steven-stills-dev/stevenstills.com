import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Box from "../../components/Box";
import LiquidChart from "../../components/LiquidChart";
import { useSize } from "../../lib/useSize";
import { ADDS, DAMAGE, DROPS, END, FULL, LAND, LIFT, STILL, drop, pose, type Mode, type Shape } from "./hit";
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

const RUNGS = data.rungs, REST = 5, STEP = 360;   // the fight shown at rest is the first boss; ms between hops on the way there, under three a second
const TOP = Math.max(80, ...RUNGS.map((r) => r.lost)), TICKS = [0, 20, 40, 60, 80].filter((t) => t <= TOP);   // % of fights lost

/** The nine fights as platforms, each as high as the share of fights lost on it, with a player who climbs them. */
export function Climb() {
  const [box, { w }] = useSize<HTMLDivElement>();
  const [at, setAt] = useState(() => (still() ? REST : 0)), [asked, setAsked] = useState(false);
  const auto = useRef(0), was = useRef(at), hero = useRef<SVGGElement>(null);
  const stop = () => { clearInterval(auto.current); auto.current = 0; };
  const seen = useArrival<HTMLDivElement>(() => {
    if (still()) return;
    let i = 0;
    auto.current = window.setInterval(() => { setAt(++i); if (i === REST) stop(); }, STEP);
    return stop;
  });
  const go = (i: number) => { stop(); setAsked(true); setAt(Math.min(RUNGS.length - 1, Math.max(0, i))); };

  const wide = w > WIDE, s = wide ? 50 : 24, left = 34, cw = (w - left) / RUNGS.length, gap = wide ? 12 : 4, names = cw > 78;   // the longest name fits its column
  const H = wide ? 440 : 300, base = H - (names ? 48 : 24), head = s * 2.6;   // room for two to hop
  const Y = (v: number) => base - (v / TOP) * (base - head), X = (i: number) => left + cw * (i + 0.5);
  const top = (i: number) => Math.min(Y(RUNGS[i].lost), base - 3);
  const bar = (i: number) => { const x = X(i) - (cw - gap) / 2, r = Math.min(1, base - top(i)); return `M${x} ${base}V${top(i) + r}a${r} ${r} 0 0 1 ${r} ${-r}h${cw - gap - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}V${base}Z`; };

  useLayoutEffect(() => {
    const from = was.current, g = hero.current;
    was.current = at;
    if (!g || from === at || still()) return;
    const [leap, body] = [g.firstElementChild!, g.firstElementChild!.firstElementChild!];
    // a click in mid-hop carries on from where the square is, not from the step it was heading for
    const live = g.getAnimations().length > 0, at0 = (e: Element) => new DOMMatrix(getComputedStyle(e).transform);
    const x0 = live ? at0(g).m41 : X(from), y0 = live ? at0(leap).m42 : top(from), y1 = top(at), apex = Math.min(y0, y1) - s * 0.6;
    const ms = auto.current ? STEP - 20 : 440;
    g.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${X(at)}px)` }], { duration: ms, easing: "cubic-bezier(.45,.1,.55,.9)" });
    leap.animate([{ transform: `translateY(${y0}px)`, easing: "cubic-bezier(.2,.8,.5,1)" }, { transform: `translateY(${apex}px)`, offset: 0.45, easing: "cubic-bezier(.5,0,.8,.4)" }, { transform: `translateY(${y1}px)` }], { duration: ms });
    body.animate([{ transform: "scale(1.2,.76)" }, { transform: "scale(.9,1.14)", offset: 0.25 }, { transform: "scale(.94,1.08)", offset: 0.6 }, { transform: "scale(1.24,.7)", offset: 0.76 }, { transform: "scale(.96,1.06)", offset: 0.9 }, { transform: "none" }], { duration: ms * 1.4 });
  }, [at]);

  const now = RUNGS[at];
  return (
    <Box title="Difficulty of the Nine Fights" sub="% of fights lost">
      <div className="es-bar">
        <p className="es-now" aria-live={asked ? "polite" : "off"}><b>{at + 1}. {now.name}</b> <span>{now.adds}</span></p>
        <div className="es-acts">
          <button type="button" className="chip" aria-disabled={at === 0} onClick={() => go(at - 1)}>Back</button>
          <button type="button" className="chip" aria-disabled={at === RUNGS.length - 1} onClick={() => go(at + 1)}>Next fight</button>
        </div>
      </div>
      <div ref={seen}><div ref={box}>
        {w > 0 && (
          <svg className="es-svg" width={w} height={H} aria-hidden="true">
            {TICKS.map((t) => <path key={t} className="es-grid" d={`M${left} ${Y(t)}H${w}`} />)}
            {TICKS.map((t) => <text key={t} x={left - 12} y={Y(t) + (t ? 4 : 0)} textAnchor="end">{t}</text>)}
            {RUNGS.map((r, i) => (
              <g key={r.name} className={i === at ? "es-col on" : "es-col"} onClick={() => go(i)}>
                <rect className="es-hit" x={X(i) - cw / 2} y={0} width={cw} height={H} />
                <path className="es-body" d={bar(i)} />
                <path className="es-rise" d={bar(i)} style={{ transformOrigin: `0 ${base}px` }} />
                <path className="es-line" d={bar(i)} />
                <text className="es-n" x={X(i)} y={base + 18} textAnchor="middle">{i + 1}</text>
                {names && <text x={X(i)} y={base + 38} textAnchor="middle">{r.name.replace(/^The /, "")}</text>}
              </g>
            ))}
            <g ref={hero} style={{ transform: `translateX(${X(at)}px)` }}>
              <g style={{ transform: `translateY(${top(at)}px)` }}><g className="es-you">
                <Square s={s} />
                <g transform={`translate(0 ${-s})`}><g className={now.players > 1 ? "es-pal on" : "es-pal"}><Square s={s} /></g></g>
              </g></g>
            </g>
          </svg>
        )}
      </div></div>
      <p className="sr-only">Nine fights in order, each with the share of {data.fights.toLocaleString("en-GB")} simulated fights that a careful computer player lost and the idea the fight adds. {RUNGS.map((r, i) => `${i + 1}, ${r.name}, ${r.lost}% lost: ${r.adds.toLowerCase()}`).join(". ")}.</p>
    </Box>
  );
}

const CUES = ["Colour", "Shape", "Turns left"], SPOT = 3;   // which of the six squares is about to attack
const SPIKES = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 2 * Math.PI, r = i % 2 ? 19 : 25; return `${(Math.sin(a) * r).toFixed(1)} ${(-22 - Math.cos(a) * r).toFixed(1)}`; }).join("L");

/** The same warning in three rows of squares, told by colour, by shape and by a number, with a switch that drains the colour. */
export function Warning() {
  const [grey, setGrey] = useState(false);
  return (
    <Box title="One Warning Shown Three Ways">
      <div className={grey ? "es-cues grey" : "es-cues"}>
        {CUES.map((cue, k) => (
          <div key={cue}>
            <svg viewBox="0 0 306 74" aria-hidden="true">
              {/* greys that match the orange once its colour is gone */}
              <defs><linearGradient id={`es-grey-${k}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#AFB6B2" /><stop offset=".6" stopColor="#868C89" /><stop offset="1" stopColor="#6C726F" /></linearGradient></defs>
              {/* the marked square last, so its badge lies over its neighbour */}
              {[0, 1, 2, 3, 4, 5].sort((a, b) => +(a === SPOT) - +(b === SPOT)).map((i) => {
                const hot = i === SPOT;
                return (
                  <g key={i} transform={`translate(${28 + i * 50} 66)`} fill={hot && k === 0 ? "url(#liq)" : `url(#es-grey-${k})`}>
                    {hot && k === 1 ? <><path className="es-edge" d={`M${SPIKES}Z`} /><Eyes s={42} /></> : <g className="es-edge"><Square s={42} /></g>}
                    {hot && k === 2 && <><circle className="es-tag" cx="19" cy="-42" r="13" /><text className="es-tag-n" x="19" y="-37" textAnchor="middle">3</text></>}
                  </g>
                );
              })}
            </svg>
            <p>{cue}</p>
          </div>
        ))}
      </div>
      <div className="es-acts mid"><button type="button" className={grey ? "chip on" : "chip"} aria-pressed={grey} onClick={() => setGrey(!grey)}>Greyscale</button></div>
      <p className="sr-only">Three rows of six grey squares. In each row the fourth square is about to attack. The first row shows it in orange, the second gives it a spiked outline and the third puts a 3 on it for the turns left. In greyscale the orange square matches the other five and the warning in the first row is gone. The spikes and the number can still be read.</p>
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

  const draw = (t: number, m: Mode, shaking: boolean) => {
    const root = svg.current!, p = pose(t, m, shaking, reach, a, k);
    const set = (c: string, attrs: Record<string, string | number>) => root.querySelectorAll(c).forEach((e) => { for (const n in attrs) e.setAttribute(n, String(attrs[n])); });
    const put = (v: Shape, x: number, px: number, py: number) => `translate(${x + v.x} ${floor + v.y}) rotate(${v.turn} ${px} ${py}) scale(${v.sx} ${v.sy})`;
    set(".es-stage", { transform: `translate(${p.shakeX} ${p.shakeY})` });
    // on the ground it leans on its back corner, in the air it turns about its middle
    set(".es-hitter", { transform: p.hitter.y ? put(p.hitter, x0, 0, -a / 2) : put(p.hitter, x0, -a / 2, 0) });
    set(".es-target", { transform: put(p.target, xt, b / 2, 0) });
    set(".es-target .es-eyes", { transform: p.shut ? `translate(0 ${-b * 0.54}) scale(1.25 .16)` : "" });
    set(".es-health", { width: Math.max(0, (b - 4) * (p.health / FULL)) });
    set(".es-dmg", { transform: `translate(${xt} ${floor - b - 54 * k - 12 - p.number.rise * 14 * k}) scale(${p.number.scale})`, opacity: p.number.fade });
    set(".es-marks", { transform: `translate(${touch} ${floor - a * 1.5}) scale(${1.3 - 0.3 * p.marks})`, opacity: p.marks });
    root.querySelectorAll(".es-drop").forEach((e, i) => {
      const d = drop(DROPS[i], p.since, high, Math.max(k, 0.66)), on = m === 2 && p.since > 0;   // shrinks less than the squares on a phone, so the drops still come apart
      e.setAttribute("transform", `translate(${touch + d.x} ${floor - high + d.y}) rotate(${d.turn})`);
      e.setAttribute("rx", String(on ? d.rx : 0)); e.setAttribute("ry", String(on ? d.ry : 0));
    });
  };
  useLayoutEffect(() => { if (w) { cancelAnimationFrame(raf.current); draw(STILL[mode], mode, false); } }, [w]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const play = (m: Mode, shaking = shake) => {
    setMode(m); setShake(shaking);
    cancelAnimationFrame(raf.current);
    if (still() && !shaking) { draw(STILL[m], m, false); return; }   // with reduced motion set, only ticking Shake by hand plays it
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

const BOSSES = RUNGS.filter((r) => r.boss);

/** How often each boss leaves the players alone. */
export function Rests() {
  return (
    <Box title="Turns With No Attack on the Way" sub="% of turns">
      <LiquidChart alt={`Share of turns with no attack on the way, in ${data.fights.toLocaleString("en-GB")} simulated fights with each boss: ${BOSSES.map((r) => `${r.name} ${r.quiet}%`).join(", ")}.`}
        chart={{ kind: "hbars", unit: "% of turns", mark: BOSSES.length - 1, items: BOSSES.map((r) => ({ label: r.name, value: r.quiet })) }} />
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
