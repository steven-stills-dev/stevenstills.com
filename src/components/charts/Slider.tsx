import type { CSSProperties, InputHTMLAttributes } from "react";
import { fmt } from "../../lib/format";

/** A range input on a square-ended track, orange as far as its thumb. */
export function Range({ min = 0, max, value, onChange, ...rest }: { min?: number; max: number; value: number; onChange: (v: number) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, "min" | "max" | "value" | "onChange">) {
  return <input type="range" className="range" min={min} max={max} value={value} style={{ "--at": (value - min) / (max - min) } as CSSProperties} onChange={(e) => onChange(Number(e.target.value))} {...rest} />;
}

/** Labelled range input for what-if controls. */
export default function Slider({ label, min, max, step = 1, value, onChange, unit = "", digits = 0 }: {
  label: string; min: number; max: number; step?: number; value: number; onChange: (v: number) => void; unit?: string; digits?: number;
}) {
  const shown = `${fmt(value, digits)}${unit && (unit[0] === "%" ? unit : ` ${unit}`)}`;
  return (
    <label className="slider">
      <span>{label}</span>
      <Range min={min} max={max} step={step} value={value} onChange={onChange} aria-label={label} aria-valuetext={shown} />
      <b>{shown}</b>
    </label>
  );
}
