import { fmt } from "../../lib/format";
import "./parts.css";

/** A slider that walks along a list of counts, so 1, 5 and 365 sit evenly apart. */
export function Steps({ label, stops, i, onChange }: { label: string; stops: number[]; i: number; onChange: (i: number) => void }) {
  return (
    <label className="slider mp-steps">
      <span>{label}</span>
      <input type="range" min={0} max={stops.length - 1} value={i} aria-valuetext={fmt(stops[i])} onChange={(e) => onChange(Number(e.target.value))} />
      <b>{fmt(stops[i])}</b>
    </label>
  );
}

/** Two tubes: a model's average miss on the year it learned from, and on the year after. `top` is a full tube, in %. */
export function Scores({ seen, after, top }: { seen: number; after: number; top: number }) {
  return (
    <div className="mp-scores" aria-live="polite">
      <p className="mp-what">Average miss, % of demand</p>
      <dl>
        {[["Year it learned from", seen], ["Year after", after]].map(([name, v]) => (
          <div key={name}><dt>{name}</dt><dd><i style={{ width: `${(Number(v) / top) * 100}%` }} /></dd><dd className="mp-n">{fmt(Number(v), 1)}</dd></div>
        ))}
      </dl>
    </div>
  );
}
