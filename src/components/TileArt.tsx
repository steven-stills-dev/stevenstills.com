import type { CSSProperties } from "react";
import { outline } from "./squad/units";

const i = (n: number) => ({ ["--i" as string]: n }) as CSSProperties;

const FROM = 2017;
const YEARS = Array.from({ length: new Date().getFullYear() - FROM + 1 }, (_, k) => k);   // one bead a year, to the current one

/** Trace a string of beads of radius r joined by liquid necks 2h thick, as one closed path. */
function beads(xs: number[], y: number, r: number, h: number) {
  const a = 0.87, c = Math.cos(a) * r, s = Math.sin(a) * r;   // where a neck leaves its bead
  const q = c + Math.sin(a) * ((s - h) / Math.cos(a));        // control point on the bead's tangent, so the neck is smooth
  const n = (v: number) => v.toFixed(2);
  const last = xs.length - 1;
  let d = `M${n(xs[0] + c)} ${n(y - s)}`;
  for (let k = 0; k < last; k++) {
    const m = (xs[k] + xs[k + 1]) / 2, x = xs[k + 1];
    d += `Q${n(xs[k] + q)} ${n(y - h)} ${n(m)} ${n(y - h)}Q${n(x - q)} ${n(y - h)} ${n(x - c)} ${n(y - s)}`;
    d += k + 1 < last ? `A${r} ${r} 0 0 1 ${n(x + c)} ${n(y - s)}` : `A${r} ${r} 0 1 1 ${n(x - c)} ${n(y + s)}`;
  }
  for (let k = last; k > 0; k--) {
    const m = (xs[k] + xs[k - 1]) / 2, x = xs[k - 1];
    d += `Q${n(xs[k] - q)} ${n(y + h)} ${n(m)} ${n(y + h)}Q${n(x + q)} ${n(y + h)} ${n(x + c)} ${n(y + s)}`;
    if (k > 1) d += `A${r} ${r} 0 0 1 ${n(x - c)} ${n(y + s)}`;
  }
  return `${d}A${r} ${r} 0 1 1 ${n(xs[0] + c)} ${n(y - s)}Z`;
}

/** A timeline of beads, one a year since 2017, that orange liquid runs along to today. */
export function Timeline() {
  const xs = YEARS.map((k) => 14 + (k * 228) / (YEARS.length - 1)), y = 26;
  return (
    <svg className="ta ta-time" viewBox="0 0 256 56" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <clipPath id="ta-run"><rect className="ta-run" width="256" height="56" /></clipPath>
      <path className="ta-stem" d={`M${xs[0]} ${y + 11.5}V56`} />
      <path className="ta-line ta-bg" d={beads(xs, y, 11.5, 4)} />
      <path fill="url(#liq)" clipPath="url(#ta-run)" d={beads(xs, y, 8, 1.8)} />
      <circle className="ta-now" cx={xs[xs.length - 1]} cy={y} r="11.5" fill="url(#liq)" />
    </svg>
  );
}

/** A watch at quarter past, its first fifteen minutes filled with orange liquid. */
export function Watch({ n, unit }: { n: number; unit: string }) {
  return (
    <svg className="ta" viewBox="0 0 132 144" role="img" aria-label={`${n} ${unit}`}>
      <path className="ta-strap" d="M44 0H88L92 30H40Z M40 114H92L88 144H44Z" />
      <rect className="ta-line ta-bg" x="118" y="64" width="10" height="16" rx="1" />
      <circle className="ta-line ta-bg" cx="66" cy="72" r="54" />
      <circle className="ta-line ta-bg" cx="66" cy="72" r="47" />
      <circle className="ta-quarter" cx="66" cy="72" r="19" pathLength={1} stroke="url(#liq)" transform="rotate(-90 66 72)" />
      {[0, 1, 2, 3, 4, 8, 9, 10, 11].map((k) => <line key={k} className="ta-tick" x1="66" y1="29" x2="66" y2={k % 3 ? 33 : 36} transform={`rotate(${k * 30} 66 72)`} />)}
      <line className="ta-hand" x1="66" y1="72" x2="66" y2="46" />
      <line className="ta-hand ta-min" x1="66" y1="72" x2="66" y2="36" />
      <circle className="ta-hub" cx="66" cy="72" r="3.5" />
      <text className="ta-n" x="66" y="99">{n}</text><text className="ta-u" x="66" y="110">{unit}</text>
    </svg>
  );
}

/** Three page thumbnails being written: lines of text run on and a chart pours into the front one. */
export function Pages() {
  const text = (x: number, y: number, ws: number[]) => ws.map((w, k) => <rect key={k} className={`ta-text l${k}`} x={x} y={y + k * 8} width={w} height="3" />);
  return (
    <svg className="ta ta-pages" viewBox="0 0 230 128" aria-hidden="true">
      <g className="ta-back" transform="rotate(-9 60 76)">
        <rect className="ta-sheet" x="18" y="22" width="82" height="104" rx="2" />
        {text(28, 34, [46, 60, 52])}
        <path className="ta-plot" pathLength={1} d="M28 100C38 100 40 78 50 80S62 96 70 84S82 66 90 70" />
      </g>
      <g className="ta-back" transform="rotate(8 172 76)">
        <rect className="ta-sheet" x="130" y="22" width="82" height="104" rx="2" />
        {text(140, 34, [40, 60])}
        <circle className="ta-dough" cx="171" cy="88" r="17" pathLength={1} stroke="url(#liq)" />
        <circle className="ta-dough-rest" cx="171" cy="88" r="17" />
      </g>
      <g className="ta-front">
        <rect className="ta-sheet" x="67" y="8" width="96" height="122" rx="2" />
        <rect className="ta-title" x="79" y="20" width="54" height="6" />
        {text(79, 34, [70, 64, 72, 40])}
        {[20, 32, 26, 46].map((h, k) => <rect key={k} className={k === 3 ? "ta-bar on" : "ta-bar"} x={80 + k * 19} y={118 - h} width="12" height={h} style={i(k)} />)}
        <circle className="ta-nib" cx="124" cy="59.5" r="4.5" fill="url(#liq)" />
      </g>
    </svg>
  );
}

const S = 17;   // one cell of the game board
/** One SQUAD unit: a circle, a square or a triangle with two dot eyes. */
const Mini = ({ c, r, x0, on, k = 0, kind = 0 }: { c: number; r: number; x0: number; on?: boolean; k?: number; kind?: number }) => {
  const x = x0 + (c + 0.5) * S, y = 21 + (r + 0.5) * S, eye = y + (kind === 2 ? 2 : -0.9);
  return (
    <g className={on ? "ta-unit on" : "ta-unit"} style={i(k)}>
      <path d={outline(String(kind), x, y, S - 3, S - 3)} />
      <circle cx={x - 2.2} cy={eye} r="1.4" /><circle cx={x + 2.2} cy={eye} r="1.4" />
    </g>
  );
};

/** A SQUAD fight in play: three in a row fuse into a liquid attack that crosses the middle and hits the far board. */
export function Fight() {
  const cells = (x0: number) => Array.from({ length: 24 }, (_, k) => <rect key={k} className="ta-cell" x={x0 + (k % 6) * S + 1} y={21 + Math.floor(k / 6) * S + 1} width={S - 2} height={S - 2} rx="1" />);
  return (
    <svg className="ta ta-fight" viewBox="0 0 256 102" aria-hidden="true">
      <rect className="ta-line ta-bg" x="1" y="1" width="254" height="100" rx="2" />
      <rect className="ta-hp" x="14" y="10" width="102" height="5" /><rect className="ta-hp" x="140" y="10" width="102" height="5" />
      <rect className="ta-hp-near" x="14" y="10" width="102" height="5" /><rect className="ta-hp-far" x="140" y="10" width="102" height="5" />
      {cells(14)}{cells(140)}
      <path className="ta-mid" d="M128 22V89" />
      <Mini x0={14} c={5} r={0} kind={1} /><Mini x0={14} c={4} r={2} kind={2} /><Mini x0={14} c={5} r={2} /><Mini x0={14} c={5} r={3} kind={1} /><Mini x0={14} c={3} r={3} />
      <g className="ta-far"><Mini x0={140} c={0} r={0} kind={2} /><Mini x0={140} c={1} r={0} kind={1} /><Mini x0={140} c={0} r={2} /><Mini x0={140} c={1} r={3} kind={1} /><Mini x0={140} c={0} r={3} kind={2} /></g>
      <g className="ta-wall"><Mini x0={140} c={1} r={1} kind={1} /></g>
      {[3, 4, 5].map((c, k) => <Mini key={c} x0={14} c={c} r={1} on k={k} />)}
      <g filter="url(#goo-s)"><rect x="92" y="30" width="84" height="33" fill="none" /><circle className="ta-shot" cx="108" cy="46.5" r="8" fill="url(#liq)" /><circle className="ta-shot tail" cx="108" cy="46.5" r="5" fill="url(#liq)" /></g>
    </svg>
  );
}
