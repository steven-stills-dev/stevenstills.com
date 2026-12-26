import type { ReactNode } from "react";

/** The game's own icons. */
const ICON = {
  undo: "M4 9h10a5.5 5.5 0 0 1 0 11h-3M4 9l4.5-4.5M4 9l4.5 4.5",
  hint: "M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z",
  bin: "M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5",
  end: "M5 12h13M12.5 6l6 6-6 6",
};
const Icon = ({ name }: { name: keyof typeof ICON }) => <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[name]} /></svg>;

/** One of the round buttons under the game's board. */
export const Tool = ({ icon, label, off, on, lit, onClick }: { icon: "undo" | "hint" | "bin"; label: string; off?: boolean; on?: boolean; lit?: boolean; onClick: () => void }) => (
  <button type="button" className={lit ? "sq-btn lit" : "sq-btn"} aria-label={label} aria-disabled={off} aria-pressed={on} onClick={() => { if (!off) onClick(); }}><Icon name={icon} /></button>
);

/** The orange button that ends a turn. `call` makes it stand out when it is the next thing to press. */
export const End = ({ children = "End turn", off, call, onClick }: { children?: ReactNode; off?: boolean; call?: boolean; onClick: () => void }) => (
  <button type="button" className={call ? "sq-btn sq-turnover call" : "sq-btn sq-turnover"} aria-disabled={off} onClick={() => { if (!off) onClick(); }}><Icon name="end" />{children}</button>
);
