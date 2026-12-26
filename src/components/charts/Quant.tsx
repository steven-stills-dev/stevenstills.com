import { useId, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import { useSeen } from "../Liquid";
import { ChartTip } from "./ChartTip";
import { tickDecimals } from "./geom";
import "./quant.css";

/* An analyst's plot: closed frame, two grids, ticks on every side, axis titles with units, a marker on every reading, labelled
   values and a table of statistics. Panels stack on one x axis, so a miss can sit under the lines it comes from. */

export type Tone = "mark" | "ink" | "mid" | "pale";
export type Mark = "dot" | "ring" | "square" | "box" | "diamond" | "tri" | "cross";
export const TONE: Record<Tone, string> = { mark: "#D2491C", ink: "var(--ink)", mid: "#6F7974", pale: "#A3ADA7" };

export interface Axis {
  min: number; max: number;
  /** distance between labelled ticks, and how many parts the fine grid cuts it into */
  step: number; minor?: number;
  /** labelled ticks that don't fall on a regular step, such as months; `step` and `minor` then only set the fine grid */
  ticks?: [at: number, label: string][];
  /** what is measured and its unit: "Demand, GW" */
  title: string;
  /** for the read-out: the unit after a value, and its decimals */
  unit?: string; digits?: number;
  fmt?: (v: number) => string;
}
export interface QSeries {
  name: string; pts: [x: number, y: number | null][]; tone?: Tone;
  /** a line through the points (default) or the markers alone */
  line?: boolean; dash?: boolean;
  /** marker shape, on every `every`th point, or every second or fourth of those where they would run together; "none" for a model's line, which has no readings on it */
  mark?: Mark | "none"; every?: number; r?: number; fade?: number;
  /** the last value in a tag on the right-hand axis, with a unit after it if one is given */
  tag?: boolean | string;
  /** left out of the key and the read-out */
  quiet?: boolean;
}
export interface QBand { name?: string; pts: [x: number, lo: number, hi: number][]; tone?: Tone; fade?: number }
export interface QBars { name?: string; pts: [x: number, y: number][]; w: number; tone?: Tone; hot?: (i: number) => boolean; from?: number; quiet?: boolean }
/** A reference line across (y) or up (x) the panel. */
export interface QRule { x?: number; y?: number; text?: string; end?: boolean; low?: boolean; solid?: boolean; wide?: boolean }
/** A value picked out, its label joined to its point by a leader. A label with no room moves closer in, to the other side, or over or under, and last of all drops its date: "8 Mar: 152p" becomes "152p". `wide` leaves it off phones. */
export interface QNote { x: number; y: number; text: string; dx: number; dy: number; wide?: boolean }
/** Statistics, inset in the corner asked for, or another one if data is in the way, or under the plot if every corner is taken. `from` keeps it under the plot on anything narrower, in px, so it stays put while a slider moves the data. */
export interface QTable { at?: Corner; from?: number; head?: string[]; rows: string[][] }
type Corner = "tl" | "tr" | "bl" | "br";
export interface QPanel {
  y: Axis; share?: number; bands?: QBand[]; bars?: QBars[]; rules?: QRule[]; series?: QSeries[]; notes?: QNote[]; table?: QTable;
  draw?: (X: (v: number) => number, Y: (v: number) => number) => ReactNode;
}

type Pt = [number, number];
const n1 = (v: number) => v.toFixed(1);
/** Points every 8px on the way from one place to another. */
const between = ([a, b]: Pt, [c, d]: Pt): Pt[] => { const n = Math.ceil(Math.hypot(c - a, d - b) / 8) || 1; return Array.from({ length: n }, (_, i) => [a + (i / n) * (c - a), b + (i / n) * (d - b)]); };
/** A label with only its number: "8 Mar: 152p" becomes "152p", and "Usual, ±0.9 GW" becomes "±0.9 GW". */
const short = (text: string) => text.split(/[:,] /).pop()!;
const CHAR = 6.6;   // the average width of a character in the 12px labels
/** Every marker of a series as one path, so a year of days is one element. */
function marks(kind: Mark, at: [number, number][], r: number) {
  const s = r * 0.9, t = r * 1.18;
  const one: Record<Mark, (x: number, y: number) => string> = {
    dot: (x, y) => `M${n1(x - r)} ${n1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
    ring: (x, y) => `M${n1(x - r)} ${n1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
    square: (x, y) => `M${n1(x - s)} ${n1(y - s)}h${2 * s}v${2 * s}h${-2 * s}Z`,
    box: (x, y) => `M${n1(x - s)} ${n1(y - s)}h${2 * s}v${2 * s}h${-2 * s}Z`,
    diamond: (x, y) => `M${n1(x)} ${n1(y - t)}l${t} ${t}l${-t} ${t}l${-t} ${-t}Z`,
    tri: (x, y) => `M${n1(x)} ${n1(y - t)}l${t} ${1.8 * t}h${-2 * t}Z`,
    cross: (x, y) => `M${n1(x - s)} ${n1(y - s)}l${2 * s} ${2 * s}M${n1(x + s)} ${n1(y - s)}l${-2 * s} ${2 * s}`,
  };
  return at.map(([x, y]) => one[kind](x, y)).join("");
}
const HOLLOW = new Set<Mark | "none">(["ring", "box", "cross"]);
const ticksOf = (a: Axis): [number, string][] => a.ticks ?? stepped(a.min, a.max, a.step).map((v) => [v, a.fmt ? a.fmt(v) : fmt(v, tickDecimals(a.step))]);
const stepped = (lo: number, hi: number, step: number) => { const i0 = Math.ceil(lo / step - 1e-6); return Array.from({ length: Math.floor(hi / step + 1e-6) - i0 + 1 }, (_, i) => +((i0 + i) * step).toFixed(6)); };

function Swatch({ tone = "ink", line, dash, mark, fade }: { tone?: Tone; line?: boolean; dash?: boolean; mark?: Mark | "none"; fade?: number }) {
  return (
    <svg width={line ? 26 : 10} height={12} aria-hidden="true">
      {line && <path d="M0 6H26" className="qt-line" stroke={TONE[tone]} strokeDasharray={dash ? "4 3" : undefined} />}
      {mark && mark !== "none" && <path d={marks(mark, [[line ? 13 : 5, 6]], 3)} fill={HOLLOW.has(mark) ? "var(--qt-bg)" : TONE[tone]} stroke={TONE[tone]} strokeWidth={1.25} opacity={fade} />}
    </svg>
  );
}

export function Table({ t, style, className = "" }: { t: QTable; style?: { [k: string]: number }; className?: string }) {
  return (
    <table className={`qt-table ${className}`} style={style}>
      {t.head && <thead><tr>{t.head.map((c, i) => c ? <th key={i} scope="col">{c}</th> : <td key={i} />)}</tr></thead>}
      <tbody>{t.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>)}</tr>)}</tbody>
    </table>
  );
}

const sizeOf = (t: QTable) => {
  const all = [...(t.head ? [t.head] : []), ...t.rows];
  return { w: 2 + all[0].reduce((a, _, c) => a + 20 + CHAR * Math.max(...all.map((r) => r[c].length)), 0), h: 10 + all.length * 20.5 };
};

/** A reading picked out by a pointer or the arrow keys: its panel, series and place in it. */
interface Spot { x: number; y: number; p: number; name: string; i: number; tone?: Tone }

/**
 * Draw the panels over one x axis. `near` picks what a pointer or the arrow keys read: every series at the nearest x, or the one nearest marker.
 * `foot` names the sample. `onPick` hears which x is pressed, or passed over with a finger or button held down. The first panel is the main one; give the others a `share` of its height.
 */
export default function Quant({ x, panels, h = 420, near = "x", shade = [], foot, tip, alt, legend = true, onPick }: {
  x: Axis; panels: QPanel[]; h?: number; near?: "x" | "point"; shade?: [from: number, to: number][]; foot?: string; tip?: (x: number, series: string, i: number) => string; alt: string; legend?: boolean; onPick?: (x: number) => void;
}) {
  const [ref, { w }] = useSize<HTMLDivElement>(), seen = useSeen<HTMLElement>();
  const [picked, setHi] = useState<Spot | null>(null), id = useId(), press = useRef<{ x: number; y: number; along: boolean } | null>(null);
  const small = w < 520, tagged = panels.some((p) => p.series?.some((s) => s.tag));
  const digits = Math.max(...panels.flatMap((p) => ticksOf(p.y).map((q) => q[1].length)));
  const L = small && digits < 5 ? (digits > 2 ? 50 : 46) : 58, R = tagged ? 50 : 18, T = 8, B = 44, GAP = 16;
  const shares = panels.map((p) => p.share ?? 1), total = shares.reduce((a, b) => a + b, 0), room = h - T - B - GAP * (panels.length - 1);
  let at = T;
  const boxes = shares.map((s) => { const top = at, height = (room * s) / total; at += height + GAP; return { top, height, foot: top + height }; });
  const X = (v: number) => L + ((v - x.min) / (x.max - x.min)) * (w - L - R);
  const Ys = panels.map((p, k) => (v: number) => boxes[k].foot - ((v - p.y.min) / (p.y.max - p.y.min)) * boxes[k].height);
  const xt = ticksOf(x), xf = x.minor ? stepped(x.min, x.max, x.step / x.minor) : [];
  // on a phone the labels that would touch are dropped, keeping the first
  const roomFor = xt.reduce<[number, string][]>((a, t) => (!a.length || X(t[0]) - X(a[a.length - 1][0]) > 7 * Math.max(t[1].length, a[a.length - 1][1].length) + 6 ? [...a, t] : a), []);
  const path = (pts: [number, number | null][], Y: (v: number) => number) => pts.reduce((d, [px, y], i) => (y == null ? d : `${d}${i && pts[i - 1][1] != null ? "L" : "M"}${n1(X(px))} ${n1(Y(y))}`), "");
  /** Every reading there is to pick. */
  const spotsIn = () => panels.flatMap((p, k) => (near === "x" ? [...(p.series ?? []).filter((s) => !s.quiet), ...(p.bars ?? []).filter((b) => !b.quiet)] : (p.series ?? []).filter((s) => s.mark !== "none"))
    .flatMap((s) => (s.pts as [number, number | null][]).flatMap(([px, y], i): Spot[] => (y == null ? [] : [{ x: px, y, p: k, name: s.name ?? "", i, tone: s.tone }]))));
  const read = (e: PointerEvent<SVGSVGElement> | MouseEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
    let best: Spot | null = null, bd = near === "x" ? Infinity : 400;
    for (const s of spotsIn()) {
      const d = near === "x" ? Math.abs(X(s.x) - mx) : (X(s.x) - mx) ** 2 + (Ys[s.p](s.y) - my) ** 2;
      // the read-out opens over the panel being pointed at, which may be the only one on the screen
      if (d < bd) { bd = d; best = near === "x" ? { ...s, p: Math.max(0, boxes.filter((o) => o.top <= my).length - 1) } : s; }
    }
    if (e.type === "click") { if (best) onPick?.(best.x); return; }
    setHi(best);
    if (e.type === "pointerdown") press.current = { x: e.clientX, y: e.clientY, along: "pointerType" in e && e.pointerType === "mouse" };
    else if (!e.buttons) press.current = null;
    const p = press.current;
    if (!p || e.type === "pointerdown") return;
    p.along ||= Math.abs(e.clientX - p.x) > Math.max(8, Math.abs(e.clientY - p.y));   // a finger going up or down is scrolling the page
    if (best && p.along) onPick?.(best.x);
  };
  const step = (e: KeyboardEvent<SVGSVGElement>) => {
    const all = spotsIn().sort((a, b) => a.x - b.x).filter((s, i, a) => near === "point" || !i || s.x !== a[i - 1].x);
    const now = hi ? all.findIndex((s) => s.x === hi.x && (near === "x" || (s.p === hi.p && s.name === hi.name && s.i === hi.i))) : -1;
    const to = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to == null || !all.length) return;
    e.preventDefault(); setHi(all[Math.min(all.length - 1, Math.max(0, to))]);
  };
  // a marker is read afresh each time, because a slider may have moved it
  const mark = picked && panels[picked.p]?.series?.find((s) => s.name === picked.name)?.pts[picked.i];
  const hi = near === "x" || !picked ? picked : mark?.[1] == null ? null : { ...picked, x: mark[0], y: mark[1] };
  /** What each panel draws, as points a label or a table could hide. The labels join it as they are placed. */
  const ink = panels.map((p, k): Pt[] => [
    ...(p.series ?? []).flatMap((s) => { const at = s.pts.flatMap(([a, b]): Pt[] => (b == null ? [] : [[X(a), Ys[k](b)]])); return s.line === false ? at : at.flatMap((q, i) => between(q, at[i - 1] ?? q)); }),
    ...(p.bars ?? []).flatMap((b) => b.pts.flatMap(([a, v]) => between([X(a), Ys[k](v)], [X(a), Ys[k](b.from ?? 0)]))),
  ]);
  /** How many of a panel's points a label would hide. */
  const hides = (k: number, from: number, wide: number, base: number) => ink[k].filter(([a, b]) => a > from - 2 && a < from + wide + 2 && b > base - 12 && b < base + 4).length;
  /** The first corner of a panel where its table hides no reading, line or label. */
  const corner = (p: QPanel, k: number): Corner | null => {
    const t = p.table!, size = sizeOf(t), { top, foot: base } = boxes[k], want = t.at ?? "tr";
    if (small || w < (t.from ?? 0) || size.h > base - top - 20) return null;
    return ([want, "tr", "tl", "br", "bl"] as Corner[]).find((c) => {
      const x0 = c[1] === "l" ? L + 12 : w - R - 12 - size.w, y0 = c[0] === "t" ? top + 12 : base - 12 - size.h;
      return !ink[k].some(([a, b]) => a > x0 - 5 && a < x0 + size.w + 5 && b > y0 - 5 && b < y0 + size.h + 5);
    }) ?? null;
  };
  /** Where a note's label goes: where it was asked for if that is inside the frame, and on a phone clear of the data. If not, closer in, on the other side, over or under its point, then all of those without its date: the first that hides nothing, or the one that hides least. */
  const place = (o: QNote, k: number) => {
    const px = X(o.x), py = Ys[k](o.y), away = Math.abs(o.dx), side = o.dx < 0 ? -1 : 1, level = o.dy > 0 ? [16, -12] : [-12, 16];
    const tries = [...(away < 12 ? [[0, o.dy]] : [side * away, side * 10, -side * away, -side * 10].map((d) => [d, o.dy])), ...level.map((d) => [0, d])];
    const all = [o.text, short(o.text)].flatMap((text) => tries.map(([dx, dy]) => {
      const wide = text.length * CHAR, tx = px + dx, ty = py + dy, from = dx ? (dx < 0 ? tx - 4 - wide : tx + 4) : Math.max(Math.min(px - wide / 2, w - R - 4 - wide), L + 4);
      return { text, px, py, tx, ty, from, wide, base: ty + (dx ? 4 : dy < 0 ? -5 : 14), anchor: dx ? (dx < 0 ? ("end" as const) : ("start" as const)) : ("middle" as const),
        inside: from >= L + 4 && from + wide <= w - R - 4 && (dx !== 0 || (dy < 0 ? ty - 22 >= boxes[k].top : ty + 22 <= boxes[k].foot)) };
    }));
    const best = all[0].inside && !(small && hides(k, all[0].from, all[0].wide, all[0].base)) ? all[0] : all.filter((a) => a.inside).map((a) => ({ ...a, n: hides(k, a.from, a.wide, a.base) })).sort((a, b) => a.n - b.n)[0] ?? all[0];
    ink[k].push(...between([best.from, best.base - 4], [best.from + best.wide, best.base - 4]));
    return best;
  };
  /** An upright line's label goes on the side asked for, on the other where that is too narrow, then without its date, and across the line where nothing fits. */
  const beside = (r: QRule, k: number) => {
    const at = X(r.x!), right = w - R, sides = r.end ? (["end", "start"] as const) : (["start", "end"] as const), y = r.low ? boxes[k].foot - 9 : boxes[k].top + 17;
    const fit = [r.text!, short(r.text!)].flatMap((text) => sides.map((anchor) => ({ text, anchor, wide: text.length * 5.9 + 8 }))).find((a) => (a.anchor === "start" ? at + a.wide < right : at - a.wide > L));
    const { text, anchor, wide } = fit ?? { text: r.text!, anchor: "middle" as const, wide: r.text!.length * 5.9 + 8 };
    return { text, anchor, y, x: fit ? at + (anchor === "end" ? -6 : 6) : Math.min(Math.max(at, L + wide / 2), right - wide / 2) };
  };
  /** A level line's label goes over or under its line at the end asked for. On a phone it loses its name where that would hide more than one point. */
  const along = (r: QRule, k: number) => {
    const y = Ys[k](r.y!) + (r.low ? 18 : -6), anchor = r.end ? ("end" as const) : ("start" as const), x = r.end ? w - R - 10 : L + 10;
    const [a, b] = [r.text!, short(r.text!)].map((text) => ({ text, anchor, x, y, n: hides(k, r.end ? x - text.length * 5.9 : x, text.length * 5.9, y) }));
    return small && a.n > 1 && b.n < a.n ? b : a;
  };
  // the lines' labels first, then each note clear of them and of the notes before it
  const ruled = panels.map((p, k) => (p.rules ?? []).filter((r) => r.text && !(small && r.wide)).map((r) => {
    const a = r.y != null ? along(r, k) : beside(r, k), wide = a.text.length * 5.9, from = a.x - { start: 0, middle: wide / 2, end: wide }[a.anchor];
    ink[k].push(...between([from, a.y - 4], [from + wide, a.y - 4]), ...(small && r.y != null ? between([L, Ys[k](r.y)], [w - R, Ys[k](r.y)]) : []));
    return a;
  }));
  const noted = panels.map((p, k) => (p.notes ?? []).filter((o) => !small || !o.wide).map((o) => ({ ...o, ...place(o, k) })));
  const val = (v: number, a: Axis) => { const n = fmt(v, a.digits ?? tickDecimals(a.step / 10)); return `${n}${a.unit ? (a.unit === "%" ? "%" : ` ${n === "1" ? a.unit.replace(/^([a-z]+(?:ch|sh|ss|x))es$|^([a-z]+)s$/, "$1$2") : a.unit}`) : ""}`; };
  const same = (a: number) => hi != null && Math.abs(a - hi.x) < 1e-9;
  // a name used in two panels is read out with what its panel measures: "Solar, actual"
  const inFull = (s: QSeries, p: QPanel) => (panels.filter((o) => o.series?.some((q) => !q.quiet && q.name === s.name)).length > 1 ? `${p.y.title.split(",")[0]}, ${s.name[0].toLowerCase()}${s.name.slice(1)}` : s.name);
  const rows = hi == null ? [] : near === "point"
    ? [{ name: hi.name, value: val(hi.y, panels[hi.p].y), color: TONE[hi.tone ?? "ink"] }]
    : panels.flatMap((p) => [
      ...(p.series ?? []).filter((s) => !s.quiet).flatMap((s) => { const q = s.pts.find((c) => same(c[0]) && c[1] != null); return q ? [{ name: inFull(s, p), value: val(q[1]!, p.y), color: TONE[s.tone ?? "ink"] }] : []; }),
      ...(p.bars ?? []).filter((b) => b.name && !b.quiet).flatMap((b) => { const q = b.pts.find((c) => same(c[0])); return q ? [{ name: b.name!, value: val(q[1], p.y), color: TONE[b.tone ?? "mid"] }] : []; }),
    ]);
  const spots = panels.map((p, k) => (w > 0 && p.table ? corner(p, k) : null));
  const head = hi && (tip ? tip(hi.x, hi.name, hi.i) : `${fmt(hi.x, x.digits ?? 0)}${x.unit ? ` ${x.unit}` : ""}`);
  return (
    <figure ref={seen} className="qt">
      {legend && (
        <ul className="qt-key" aria-hidden="true">
          {panels.flatMap((p) => [
            ...(p.series ?? []).filter((s) => !s.quiet).map((s) => ({ name: s.name, icon: <Swatch tone={s.tone} line={s.line !== false} dash={s.dash} mark={s.mark ?? "dot"} /> })),
            ...(p.bands ?? []).filter((b) => b.name).map((b) => ({ name: b.name!, icon: <i style={{ background: TONE[b.tone ?? "mark"], opacity: (b.fade ?? 0.2) + 0.15 }} /> })),
            ...(p.bars ?? []).filter((b) => b.name).map((b) => ({ name: b.name!, icon: <i style={{ background: TONE[b.tone ?? "mid"] }} /> })),
          ]).filter((e, i, all) => all.findIndex((o) => o.name === e.name) === i).map((e) => <li key={e.name}>{e.icon}{e.name}</li>)}
        </ul>
      )}
      <div ref={ref} className="qt-plot" style={{ height: h }}>
        {w > 0 && (
          <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} onPointerMove={read} onPointerDown={read} onPointerLeave={(e) => { if (e.pointerType !== "touch") setHi(null); }} onPointerCancel={() => setHi(null)}
            onPointerUp={onPick && (() => setHi(null))} onClick={read} style={onPick && { cursor: "pointer" }}
            tabIndex={0} role="slider" aria-label={`Chart values, ${x.title}`} aria-valuemin={x.min} aria-valuemax={x.max} aria-valuenow={hi?.x ?? x.min} aria-valuetext={head ? `${head}: ${rows.map((r) => `${r.name} ${r.value}`).join(", ")}` : "The arrow keys read each one"} onKeyDown={step} onBlur={() => setHi(null)}>
            {panels.map((p, k) => {
              const { top, height, foot: base } = boxes[k], Y = Ys[k], yt = ticksOf(p.y), yf = p.y.minor ? stepped(p.y.min, p.y.max, p.y.step / p.y.minor) : [], right = w - R;
              /** A series' markers inside the panel, or the ones touching its frame: those go on top of it, whole. */
              const dots = (s: QSeries, onFrame: boolean) => {
                const kind = s.mark ?? "dot", r = s.r ?? 2.4;
                if (kind === "none") return null;
                let nth = s.every ?? 1;
                while (s.every && nth < s.pts.length - 1 && X(s.pts[nth][0]) - X(s.pts[0][0]) < 5 * r) nth *= 2;
                return (
                  <path className="qt-mark" stroke={TONE[s.tone ?? "ink"]} fill={HOLLOW.has(kind) ? "var(--qt-bg)" : TONE[s.tone ?? "ink"]} opacity={s.fade}
                    d={marks(kind, s.pts.flatMap(([px, y], i): [number, number][] => {
                      if (y == null || i % nth) return [];
                      const a = X(px), b = Y(y), room = Math.min(a - L, right - a, b - top, base - b);
                      return room > -0.5 && room < r + 1 === onFrame ? [[a, b]] : [];
                    }), r)} />
                );
              };
              return (
                <g key={k}>
                  <clipPath id={`${id}${k}`}><rect x={L} y={top} width={right - L} height={height} /></clipPath>
                  <rect className="qt-bg" x={L} y={top} width={right - L} height={height} />
                  {shade.map(([a, b]) => <rect key={a} className="qt-shade" x={X(a)} y={top} width={X(b) - X(a)} height={height} />)}
                  <path className="qt-grid fine" d={xf.map((v) => `M${n1(X(v))} ${top}V${base}`).join("") + yf.map((v) => `M${L} ${n1(Y(v))}H${right}`).join("")} />
                  <path className="qt-grid" d={xt.map(([v]) => `M${n1(X(v))} ${top}V${base}`).join("") + yt.map(([v]) => `M${L} ${n1(Y(v))}H${right}`).join("")} />
                  <g clipPath={`url(#${id}${k})`}><g className="qt-data">
                    {p.bands?.map((b, i) => <path key={i} fill={TONE[b.tone ?? "mark"]} fillOpacity={b.fade ?? 0.2} d={`${path(b.pts.map((q) => [q[0], q[2]]), Y)}${path([...b.pts].reverse().map((q) => [q[0], q[1]]), Y).replace("M", "L")}Z`} />)}
                    {p.bars?.map((b, i) => [false, true].map((hot) => (
                      <path key={`${i}${hot}`} fill={TONE[hot ? "mark" : b.tone ?? "mid"]} d={b.pts.map(([bx, v], j) => (!!b.hot?.(j) !== hot ? "" : `M${n1(X(bx - b.w / 2))} ${n1(Y(b.from ?? 0))}V${n1(Y(v))}H${n1(X(bx + b.w / 2))}V${n1(Y(b.from ?? 0))}Z`)).join("")} />
                    )))}
                    {p.rules?.map((r, i) => <path key={i} className="qt-rule" strokeDasharray={r.solid ? undefined : "4 3"} d={r.y != null ? `M${L} ${n1(Y(r.y))}H${right}` : `M${n1(X(r.x!))} ${top}V${base}`} />)}
                    {/* in the order given, so a line listed after a cloud of dots lies over it */}
                    {p.series?.map((s) => <g key={s.name}>{s.line !== false && <path className="qt-line" stroke={TONE[s.tone ?? "ink"]} strokeDasharray={s.dash ? "4 3" : undefined} opacity={s.fade} d={path(s.pts, Y)} />}{dots(s, false)}</g>)}
                    {p.draw?.(X, Y)}</g>
                    {hi && near === "x" && <path className="qt-hair" d={`M${n1(X(hi.x))} ${top}V${base}`} />}
                  </g>
                  {ruled[k].map((r, i) => <text key={i} className="qt-lab" x={r.x} y={r.y} textAnchor={r.anchor}>{r.text}</text>)}
                  {noted[k].map((a, i) => {
                    // the ring goes round the outside of the marker it picks out, and the leader starts from it
                    const at = (p.series ?? []).filter((s) => s.mark !== "none" && s.pts.some((q) => q[0] === a.x && q[1] === a.y));
                    const r = 1.6 + Math.max(2.4, ...at.map((s) => (s.r ?? 2.4) * (s.mark === "diamond" || s.mark === "tri" ? 1.18 : 1))), f = Math.min(1, r / Math.hypot(a.tx - a.px, a.ty - a.py));
                    return (
                      <g key={i}>
                        <path className="qt-lead" d={`M${n1(a.px + f * (a.tx - a.px))} ${n1(a.py + f * (a.ty - a.py))}L${n1(a.tx)} ${n1(a.ty)}`} /><circle className="qt-pin" cx={a.px} cy={a.py} r={r} />
                        <text className="qt-lab" x={a.from + { start: 0, middle: a.wide / 2, end: a.wide }[a.anchor]} y={a.base} textAnchor={a.anchor}>{a.text}</text>
                      </g>
                    );
                  })}
                  <rect className="qt-frame" x={L} y={top} width={right - L} height={height} />
                  <path className="qt-tick" d={xt.map(([v]) => `M${n1(X(v))} ${base}v-6M${n1(X(v))} ${top}v6`).join("") + xf.map((v) => `M${n1(X(v))} ${base}v-3M${n1(X(v))} ${top}v3`).join("")
                    + yt.map(([v]) => `M${L} ${n1(Y(v))}h6M${right} ${n1(Y(v))}h-6`).join("") + yf.map((v) => `M${L} ${n1(Y(v))}h3M${right} ${n1(Y(v))}h-3`).join("")} />
                  <g className="qt-data">{p.series?.map((s) => <g key={s.name}>{dots(s, true)}</g>)}</g>
                  {yt.map(([v, t]) => <text key={v} x={L - 7} y={Y(v) + 4} textAnchor="end">{t}</text>)}
                  <text className="qt-ax" transform={`translate(12 ${top + height / 2}) rotate(-90)`} textAnchor="middle">{p.y.title}</text>
                  {p.series?.map((s) => {
                    const end = [...s.pts].reverse().find((q) => q[1] != null);
                    return s.tag && end && (
                      <g key={s.name} transform={`translate(${right + 3} ${n1(Y(end[1]!))})`}>
                        <path fill={TONE[s.tone ?? "ink"]} d="M0 0L5 -9H45V9H5Z" /><text className="qt-tag" x={25} y={4} textAnchor="middle">{fmt(end[1]!, p.y.digits ?? tickDecimals(p.y.step / 10))}{typeof s.tag === "string" && s.tag}</text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
            {roomFor.map(([v, t]) => <text key={v} x={X(v)} y={h - B + 17} textAnchor="middle">{t}</text>)}
            <text className="qt-ax" x={L + (w - L - R) / 2} y={h - 6} textAnchor="middle">{x.title}</text>
            {hi && near === "point" && <circle className="qt-pin" cx={X(hi.x)} cy={Ys[hi.p](hi.y)} r={6} />}
          </svg>
        )}
        {panels.map((p, k) => { const c = spots[k]; return c && <Table key={k} t={p.table!} style={{ [c[0] === "t" ? "top" : "bottom"]: c[0] === "t" ? boxes[k].top + 12 : h - boxes[k].foot + 12, [c[1] === "l" ? "left" : "right"]: c[1] === "l" ? L + 12 : R + 12 }} />; })}
        {hi && head && rows.length > 0 && <ChartTip x={X(hi.x)} y={near === "x" ? boxes[hi.p].top + 40 : Ys[hi.p](hi.y)} cw={w} title={head} rows={rows} />}
      </div>
      {w > 0 && panels.map((p, k) => p.table && !spots[k] && <Table key={k} t={p.table} className="under" />)}
      {foot && <p className="qt-foot">{foot}</p>}
      <figcaption className="sr-only">{alt}</figcaption>
    </figure>
  );
}
