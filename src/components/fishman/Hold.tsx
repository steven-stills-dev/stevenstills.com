import { useRef, useSyncExternalStore, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";

/** Whether one press holds the button and the next lets go. The reader's choice in one picture holds for the whole visit. */
let pressOnly = false;
const watching = new Set<() => void>();
const watch = (f: () => void) => { watching.add(f); return () => { watching.delete(f); }; };
export const usePressOnly = () => useSyncExternalStore(watch, () => pressOnly);
const setPressOnly = (on: boolean) => { pressOnly = on; watching.forEach((f) => f()); };

/** Put the keyboard on a panel's first button as it opens. It lives out here so that drawing the panel again doesn't do it twice. */
export const enter = (panel: HTMLElement | null) => panel?.querySelector("button")?.focus({ preventScroll: true });
/** For the button the keyboard comes back to: a key still down from the game doesn't press it. */
export const noRepeat = (e: KeyboardEvent) => { if (e.repeat) e.preventDefault(); };

/** The setting for that, beside the button. */
export function PressOnly({ first }: { first?: () => void }) {
  const only = usePressOnly();
  return <button type="button" className="chip fm-only" role="switch" aria-checked={only} onClick={() => { first?.(); setPressOnly(!only); }}><span>Press instead of hold<b aria-hidden="true">{only ? "On" : "Off"}</b></span></button>;
}

/**
 * The one button a minigame needs. A finger, a mouse button, Space and Enter all hold it down. Someone who can't hold, or whose
 * screen reader can only click, gets one press to hold and one to let go: `onSwitch` is told about each of those.
 */
export default function Hold({ label, on, onDown, onUp, onSwitch }: { label: string; on: boolean; onDown: () => void; onUp: () => void; onSwitch: () => void }) {
  const only = usePressOnly(), held = useRef(false);
  const down = () => { if (only) onSwitch(); else if (!held.current) { held.current = true; onDown(); } };
  const up = () => { if (held.current) { held.current = false; onUp(); } };
  const key = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";
  return (
    <>
      <button type="button" className={on ? "chip fm-go on" : "chip fm-go"}
        onPointerDown={(e: PointerEvent<HTMLButtonElement>) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); down(); }}
        onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} onBlur={up} onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if (!key(e)) return; e.preventDefault(); if (!e.repeat) down(); }} onKeyUp={(e) => { if (!key(e)) return; e.preventDefault(); up(); }}
        onClick={(e: MouseEvent) => { if (!e.detail) { setPressOnly(true); onSwitch(); } }}>{label}</button>
      <PressOnly first={up} />
    </>
  );
}
