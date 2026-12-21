import { useEffect, useState } from "react";

const OPTIONS = {
  corner: { label: "Corners", values: { round: "Round", square: "Square" } },
  surface: { label: "Surface", values: { emboss: "Embossed", lines: "Lines" } },
} as const;

type Key = keyof typeof OPTIONS;
type Theme = { [K in Key]: keyof (typeof OPTIONS)[K]["values"] };

const STORE = "ste-theme";
const DEFAULT: Theme = { corner: "round", surface: "emboss" };

function saved(): Theme & { open: boolean } {
  let raw: Record<string, unknown> = {};
  try { raw = JSON.parse(localStorage.getItem(STORE) ?? "{}"); } catch { /* storage blocked */ }
  const pick = <K extends Key>(k: K): Theme[K] => (typeof raw[k] === "string" && raw[k] as string in OPTIONS[k].values ? raw[k] : DEFAULT[k]) as Theme[K];
  return { corner: pick("corner"), surface: pick("surface"), open: new URLSearchParams(location.search).has("tray") || raw.open === true };
}

// set before the first pour measures a panel's corners
const first = saved();
document.documentElement.dataset.corner = first.corner;
document.documentElement.dataset.surface = first.surface;

/** Render the theme tray (corners and surface), opened with ?tray in the URL and remembered in this browser. */
export default function DesignTray() {
  const [state, setState] = useState(first);

  useEffect(() => {
    document.documentElement.dataset.corner = state.corner;
    document.documentElement.dataset.surface = state.surface;
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* storage blocked */ }
  }, [state]);

  if (!state.open) return null;
  return (
    <aside className="panel tray" aria-label="Theme tray">
      <div className="tray-head">
        <span>Theme</span>
        <button type="button" aria-label="Close theme tray" onClick={() => setState({ ...state, open: false })}>×</button>
      </div>
      {(Object.keys(OPTIONS) as Key[]).map((k) => (
        <div key={k} className="tray-row" role="group" aria-label={OPTIONS[k].label}>
          <span>{OPTIONS[k].label}</span>
          <div className="tray-seg">
            {Object.entries(OPTIONS[k].values).map(([v, name]) => (
              <button key={v} type="button" aria-pressed={state[k] === v} onClick={() => setState({ ...state, [k]: v })}>{name}</button>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}
