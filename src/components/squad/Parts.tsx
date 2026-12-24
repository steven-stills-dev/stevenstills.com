import { Fragment, useEffect, useId, useRef } from "react";
import themes from "./themes.json";
import { brows, eyes, greenBlind, mouth, outline, type Unit } from "./units";
import "./squad.css";

/** One of the game's colour themes. The first is the one it opens in. */
export type Look = (typeof themes)[number];
export const LOOKS: Look[] = themes, LOOK = LOOKS[0];
/** The same theme to someone without green cones. */
export const blind = (l: Look): Look => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, k === "id" ? `${v}-g` : k === "name" ? v : Array.isArray(v) ? v.map(greenBlind) : greenBlind(v)])) as Look;
const PAINTED = [...LOOKS, ...LOOKS.map(blind)];
/** A theme's liquids and its brickwork, once <Paints> is on the page, which also gives squad.css the first theme's colours. */
export const paint = (look: Look, what: "yours" | "theirs" | "wall") => `url(#sq-${look.id}-${what})`;
export function Paints() {
  return (
    <svg className="goo-defs" aria-hidden="true" focusable="false">
      <style>{`:root{--sq-lit:${LOOK.light};--sq-glass:${LOOK.glass};--sq-mid:${LOOK.units[1]};--sq-foe:${LOOK.theirs[1]};--sq-deep:${LOOK.theirs[2]}}`}</style>
      <defs>
        {PAINTED.map((l) => (
          <Fragment key={l.id}>
            {(["yours", "theirs"] as const).map((k) => <linearGradient key={k} id={`sq-${l.id}-${k}`}>{l[k].map((c, i) => <stop key={i} offset={i / 2} stopColor={c} />)}</linearGradient>)}
            <pattern id={`sq-${l.id}-wall`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill={l.wall} /><path d="M0 0V7" stroke={l.line} strokeWidth="2.5" /></pattern>
            <pattern id={`sq-${l.id}-wall-s`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill={l.wall} /><path d="M0 0V4" stroke={l.line} strokeWidth="2" /></pattern>
          </Fragment>
        ))}
      </defs>
    </svg>
  );
}

export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Run something once, when the element first scrolls into view. What it returns is called on the way out. */
export function useArrival<T extends Element>(run: () => (() => void) | void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    let stop: (() => void) | void;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); stop = run(); } }, { threshold: 0.5 });
    io.observe(ref.current!);
    return () => { io.disconnect(); stop?.(); };
  }, []);
  return ref;
}

export const corner = (s: number) => Math.min(4, s * 0.05);
/** Two dot eyes on a square of side s that stands on 0, 0. */
export const Eyes = ({ s }: { s: number }) => <g className="sq-eyes"><circle cx={-s * 0.16} cy={-s * 0.6} r={s * 0.075} /><circle cx={s * 0.16} cy={-s * 0.6} r={s * 0.075} /></g>;
export const Square = ({ s }: { s: number }) => <><rect x={-s / 2} y={-s} width={s} height={s} rx={corner(s)} /><Eyes s={s} /></>;

/** Which way a side's front points. */
export type Way = "right" | "left" | "down" | "up";
/** The turn that lays something drawn along a row, back to front, into a box of w by h facing this way. */
const TURN: Record<Way, (w: number, h: number) => string | undefined> = { right: () => undefined, left: (w) => `matrix(-1 0 0 1 ${w} 0)`, down: () => "matrix(0 1 1 0 0 0)", up: (_, h) => `matrix(0 -1 1 0 0 ${h})` };
const long = (way: Way, w: number, h: number) => (way === "right" || way === "left" ? [w, h] : [h, w]);

/** Liquid in a box, filled from the back towards the front with a lapping edge. It flows to a new level. */
function Level({ w, h, way, fill, ink, r }: { w: number; h: number; way: Way; fill: number; ink: string; r: number }) {
  const id = useId().replace(/:/g, ""), [L, S] = long(way, w, h), lap = Math.min(5, S * 0.07), n = 36;
  // three laps of the wave, so sliding it by one is a loop
  const edge = Array.from({ length: n + 1 }, (_, i) => `L${(L + Math.sin((i / n) * 6 * Math.PI) * lap).toFixed(1)} ${(-S + (i / n) * 3 * S).toFixed(1)}`).join("");
  return (
    <>
      <clipPath id={id}><rect width={w} height={h} rx={r} /></clipPath>
      <g clipPath={`url(#${id})`}><g transform={TURN[way](w, h)}>
        <g className="sq-level" style={{ transform: `translateX(${(fill * (L + lap * 2) - L - lap).toFixed(1)}px)` }}>
          <path key={fill} className="sq-lap" style={{ "--lap": `${S}px` } as React.CSSProperties} fill={ink} d={`M${-L * 0.2} ${-S}${edge}L${-L * 0.2} ${2 * S}Z`} />
        </g>
      </g></g>
    </>
  );
}

/** A number in a small round label, dark when it is urgent. */
export function Chip({ x, y, size, text, look = LOOK, dark }: { x: number; y: number; size: number; text: string | number; look?: Look; dark?: boolean }) {
  const font = Math.max(13, size * 0.62), w = Math.max(size, String(text).length * font * 0.62 + 8);
  return (
    <g key={text} transform={`translate(${x} ${y})`}><g className="sq-chip">
      <rect x={-w / 2} y={-size / 2} width={w} height={size} rx={size / 2} fill={dark ? look.text : look.page} stroke={look.text} strokeWidth={1.5} />
      <text y={font * 0.35} textAnchor="middle" style={{ fontSize: font, fill: dark ? look.page : look.text }}>{text}</text>
    </g></g>
  );
}

/** A unit: its shape says which kind it is and its shade says it again. */
export function Body({ kind, x, y, w, h, look = LOOK, big, cross }: { kind: number; x: number; y: number; w: number; h: number; look?: Look; big?: boolean; cross?: boolean }) {
  const deep = kind === 2, m = Math.min(w, h), s = m * (deep ? 0.8 : 0.95) * (big ? 0.86 : 1), ey = y + (deep ? h * 0.14 : 0), ink = deep ? look.light : look.dark;
  return (
    <>
      {kind === 1 ? <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={corner(m * 1.6)} fill={look.units[1]} stroke={look.line} strokeWidth={1.5} />
        : <path d={outline(String(kind), x, y, w, h)} fill={look.units[kind]} stroke={look.line} strokeWidth={1.5} strokeLinejoin="round" />}
      <path d={eyes(x, ey, s)} fill={ink} />
      {(big || cross) && <path d={(cross ? brows(x, ey, s) : "") + (big ? mouth(x, ey, s) : "")} fill="none" stroke={ink} strokeWidth={Math.max(1.5, s * 0.05)} strokeLinecap="round" />}
    </>
  );
}

export interface PieceProps {
  kind: number; w: number; h: number;
  /** One square, and which way the front points. */
  c: number; way?: Way;
  look?: Look; foe?: boolean; big?: boolean;
  /** Counting down: its power now, its turns left and how full it is. */
  attack?: { power: number; left: number; fill: number };
  /** A wall's strength, 0 to 1. */
  wall?: number;
}
/** Anything that stands on a board, drawn the way the game draws it in a box of w by h: a unit, a wall, or an attack filling with liquid from the back. */
export function Piece({ kind, w, h, c, way = "right", look = LOOK, foe, big, attack, wall }: PieceProps) {
  const [L, S] = long(way, w, h);
  if (wall != null) {
    const thick = L * (0.36 + 0.56 * wall), side = way === "right" || way === "left", at = way === "right" ? w - thick : way === "down" ? h - thick : 0;
    return <rect className="sq-in" x={side ? at : 1.5} y={side ? 1.5 : at} width={side ? thick : w - 3} height={side ? h - 3 : thick} rx={2} fill={paint(look, "wall")} stroke={look.line} strokeWidth={2} />;
  }
  if (!attack) return <Body kind={kind} x={w / 2} y={h / 2} w={w * (1 - (0.13 * c) / w)} h={h * (1 - (0.13 * c) / h)} look={look} big={big} />;
  const gap = c * 0.05, bw = w - gap * 2, bh = h - gap * 2, two = S > c * 1.5, font = Math.max(14, c * 0.27), chip = Math.min(S - 4, Math.max(22, Math.min(c * 0.56, 34)));
  const flat = way === "right" || way === "left", at = (p: number, s: number) => (way === "right" ? [p, s] : way === "left" ? [w - p, s] : way === "down" ? [s, p] : [s, h - p]);
  const back = flat ? font * 1.75 : font * 1.4, front = L - chip * 1.2, room = Math.min(two ? c * 0.95 : S * 0.62, front - back - 4), [bx, by] = at((back + front) / 2, S / 2);
  const [px, py] = at(flat ? Math.min(font * 0.95 + 2, L * 0.29) : font * 0.85, two && flat ? font + 2 : S / 2), [cx, cy] = at(L - chip * 0.66, two && flat ? chip * 0.7 : S / 2);
  return (
    <g className="sq-in" style={{ transformOrigin: `${w / 2}px ${h / 2}px` }}><g className={attack.left <= 1 ? "sq-near" : undefined} key={attack.left}>
      <g transform={`translate(${gap} ${gap})`}>
        <rect width={bw} height={bh} rx={4} fill={look.glass} />
        <Level w={bw} h={bh} way={way} fill={attack.fill} ink={paint(look, foe ? "theirs" : "yours")} r={4} />
        <rect width={bw} height={bh} rx={4} fill="none" stroke={look.line} strokeWidth={2} />
      </g>
      {room > 8 && <Body kind={kind} x={bx} y={by} w={room} h={room} look={look} cross />}
      <text x={px} y={py + font * 0.35} textAnchor="middle" className="sq-power" style={{ fontSize: font, fill: foe ? look.light : look.on }}>{attack.power}</text>
      {attack.left > 0 && <Chip x={cx} y={cy} size={chip} text={attack.left} look={look} dark={attack.left <= 1} />}
    </g></g>
  );
}

/** A side's health: a tube of its liquid with the number at the foot. */
export function Tank({ w, h, value, of, foe, look = LOOK }: { w: number; h: number; value: number; of: number; foe?: boolean; look?: Look }) {
  return (
    <>
      <rect width={w} height={h} rx={4} fill={look.glass} />
      <Level w={w} h={h} way="up" fill={value / of} ink={paint(look, foe ? "theirs" : "yours")} r={4} />
      <rect width={w} height={h} rx={4} fill="none" stroke={look.text} strokeWidth={1.5} />
      <Chip x={w / 2} y={h - (w < 30 ? 8 : 13)} size={24} text={value} look={look} />
    </>
  );
}

/** The enemy as one dark body. Out cold when it has no health left. */
export function Beast({ w, h, look = LOOK, out }: { w: number; h: number; look?: Look; out?: boolean }) {
  const s = Math.min(w * 0.95, h * 0.8), y = h * 0.46;
  return (
    <>
      <rect width={w} height={h} rx={4} fill={look.theirs[2]} stroke={look.line} strokeWidth={1.5} />
      {out ? <path d={[-1, 1].map((k) => { const x = w / 2 + k * s * 0.19, d = s * 0.08; return `M${x - d} ${y - d}l${d * 2} ${d * 2}M${x + d} ${y - d}l${-d * 2} ${d * 2}`; }).join("")} stroke={look.light} strokeWidth={Math.max(1.5, s * 0.05)} strokeLinecap="round" />
        : <><path d={eyes(w / 2, y, s)} fill={look.light} /><path d={brows(w / 2, y, s) + mouth(w / 2, y, s)} fill="none" stroke={look.light} strokeWidth={Math.max(1.5, s * 0.05)} strokeLinecap="round" /></>}
    </>
  );
}

/** Drops of liquid thrown off a hit at x, y. Give it a new key for each hit. */
export function Splash({ x, y, r, ink, n = 14 }: { x: number; y: number; r: number; ink: string; n?: number }) {
  return (
    <g filter="url(#goo-s)" fill={ink} transform={`translate(${x} ${y})`}>
      <circle r={r} fill="none" />{/* room for the filter to follow the drops */}
      {Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28 + (i % 3) * 0.3, far = r * (0.55 + 0.45 * ((i * 7) % 5) / 4); return <circle key={i} className="sq-spray" r={r * (0.09 + 0.05 * (i % 3))} style={{ "--dx": `${Math.cos(a) * far}px`, "--dy": `${Math.sin(a) * far}px` } as React.CSSProperties} />; })}
    </g>
  );
}

/** The squares of a board, w across and h down, each c by d. */
export function Squares({ w, h, c, d = c, look = LOOK, foe }: { w: number; h: number; c: number; d?: number; look?: Look; foe?: boolean }) {
  const g = Math.max(1, c * 0.03);
  return (
    <>
      <rect x={-5} y={-5} width={w * c + 10} height={h * d + 10} rx={6} fill={look.lit[foe ? 1 : 0]} stroke={look.line} strokeWidth={1.5} />
      <path fill={look.line} opacity={0.07} d={Array.from({ length: w * h }, (_, i) => `M${(i % w) * c + g} ${Math.floor(i / w) * d + g}h${c - 2 * g}v${d - 2 * g}h${2 * g - c}Z`).join("")} />
    </>
  );
}

export const DEEP = 7;
/** Everything on one side of a board in a few paths, for a drawing with hundreds of units. Its front faces the middle, `y` is the top edge and `c` one square. */
export function Side({ units, c, y, foe, boss, cross, look = LOOK }: { units: Unit[]; c: number; y: number; foe?: boolean; boss?: string; cross?: boolean; look?: Look }) {
  const fill: Record<string, string> = {}, face = { dark: "", light: "" }, line = { dark: "", light: "" }, big: Unit[] = [], hide = look.theirs[2], tone: Record<string, string> = { 0: look.units[0], 1: look.units[1], 2: look.units[2], 9: look.theirs[0] };
  const at = ([lane, depth, rows, length]: Unit) => ({ x: (lane + rows / 2) * c, y: y + (foe ? DEEP - depth - length / 2 : depth + length / 2) * c, w: rows * c - c * 0.14, h: length * c - c * 0.14 });
  for (const u of units) {
    const q = at(u), kind = u[4];
    if (kind === "king" || kind === "boss") { big.push(u); continue; }
    fill[kind] = (fill[kind] ?? "") + outline(kind, q.x, q.y, q.w, q.h);
    if (kind === "wall") continue;
    const tint = kind === "2" || kind === "9" ? "light" : "dark", ey = q.y + (kind === "2" ? q.h * 0.14 : 0), s = Math.min(q.w, q.h);
    face[tint] += eyes(q.x, ey, s);
    line[tint] += (cross ? brows(q.x, ey, s) : "") + (u[2] * u[3] > 1 ? mouth(q.x, ey, s) : "");
  }
  return (
    <>
      {Object.entries(fill).map(([kind, d]) => <path key={kind} className="sq-unit" d={d} fill={tone[kind] ?? `url(#sq-${look.id}-wall-s)`} stroke={look.line} />)}
      <path d={face.dark} fill={look.dark} /><path d={face.light} fill={look.light} />
      <g fill="none" strokeWidth={Math.max(0.75, c * 0.05)} strokeLinecap="round"><path d={line.dark} stroke={look.dark} /><path d={line.light} stroke={look.light} /></g>
      {big.map((u) => {
        const q = at(u), horn = u[4] === "king" ? q.h * 0.16 : 0, top = q.y - q.h / 2 + horn, m = Math.min(q.w, q.h - horn), wise = boss === "shipton", cy = (top + q.y + q.h / 2) / 2 + (wise ? q.h * 0.12 : 0), s = m * (wise ? 0.66 : 0.86);
        return (
          <g key={u.join()} className="sq-unit" stroke={look.line}>
            {horn > 0 && [-1, 1].map((k) => <path key={k} fill={hide} d={`M${q.x + k * q.w * 0.16} ${top}Q${q.x + k * q.w * 0.42} ${top} ${q.x + k * q.w * 0.47} ${top - horn}Q${q.x + k * q.w * 0.53} ${top} ${q.x + k * q.w * 0.44} ${top + horn * 0.4}Z`} />)}
            {boss === "hydra" && <path fill={hide} d={`M${q.x - q.w * 0.2} ${y}h${q.w * 0.4}V${q.y}h${-q.w * 0.4}Z`} />}
            {wise ? <path fill={hide} d={outline("2", q.x, q.y, q.w, q.h)} /> : <rect fill={hide} x={q.x - q.w / 2} y={top} width={q.w} height={q.h - horn} rx={corner(m)} />}
            <path d={eyes(q.x, cy, s)} fill={look.light} stroke="none" />
            <path fill="none" stroke={look.light} d={brows(q.x, cy, s) + mouth(q.x, cy, s)} strokeWidth={Math.max(1.2, m * 0.05)} />
          </g>
        );
      })}
    </>
  );
}
