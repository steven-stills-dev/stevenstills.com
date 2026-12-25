import { useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import Hold, { usePressOnly } from "../../components/fishman/Hold";
import { useLoop } from "../../components/fishman/useLoop";
import { still } from "../../components/squad/Parts";
import { pour, type Glass } from "./pour.js";
import { Bar, FLOW, fresh, LINE, THICK, verdict, type Look } from "./scene";

const STEP = 1 / 60;
/** A number near nought, the way one person's presses scatter: most within one spread of the middle. */
const wobble = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
export interface PourHandle { bar: Bar; again: () => void; watch: () => void }

/** The pouring game: hold to pour, let go at the line. `widths` is one glass for each round, in order. */
export default function Pour({ look, widths = [1], line = THICK, tall = 290, notes, robot, once, onDone, onStart, children, handle }: {
  look: Look; widths?: number[]; line?: number; tall?: number; notes?: Bar["notes"];
  /** The computer pours when the picture first comes into view (all at once with reduced motion), and this is how far its presses spread, in milliseconds. */
  robot?: number;
  /** Pour the row once and stop, because something outside is waiting for the result. */
  once?: boolean;
  onDone?: (glass: Glass, i: number, robot: boolean) => void; onStart?: (robot: boolean) => void; children?: ReactNode; handle?: Ref<PourHandle>;
}) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), bar = useRef<Bar>(null as unknown as Bar);
  const [said, setSaid] = useState(""), [on, setOn] = useState(false), [ended, setEnded] = useState(false), only = usePressOnly();
  // the computer's turn: where it means to let go, and how long it waits before the next glass
  const auto = useRef<{ stop: number; wait: number } | null>(null), since = useRef(0), aim = () => LINE + (wobble() * (robot ?? 0) * (FLOW / bar.current.glasses[bar.current.at].width)) / 1000;
  const held = useRef(false), now = useRef({ onDone, onStart, widths, line }); now.current = { onDone, onStart, widths, line };
  const again = () => { const b = bar.current; b.at = 0; b.glasses = now.current.widths.map((w) => fresh(w, now.current.line)); held.current = false; auto.current = null; setEnded(false); };
  const watch = () => { again(); auto.current = { stop: aim(), wait: 0.5 }; now.current.onStart?.(true); };
  useImperativeHandle(handle, () => ({ get bar() { return bar.current; }, again, watch }));
  /** One step of the rules. */
  const tick = () => {
    const b = bar.current, a = auto.current;
    // the result stays for a moment, then the tap moves along by itself
    if (b.glasses[b.at].done && b.at < b.glasses.length - 1 && (since.current += STEP) > 0.45) { b.at++; if (a) Object.assign(a, { stop: aim(), wait: 0.35 }); }
    const glass = b.glasses[b.at];
    if (glass.done) { if (b.at === b.glasses.length - 1) auto.current = null; return; }
    if (a && (a.wait -= STEP) > 0) return;
    const down = a ? glass.level < a.stop : held.current;
    pour(glass, down, STEP);
    b.pouring = down;
    if (!glass.done) return;
    since.current = 0;
    b.land(glass);
    if (!a) setSaid(`${b.glasses.length > 1 ? `Glass ${b.at + 1}: ` : ""}${verdict(glass, look)}.`);
    if (b.at === b.glasses.length - 1) setEnded(!a);
    now.current.onDone?.(glass, b.at, !!a);
  };

  useLoop(box, () => {
    const calm = still(), b = (bar.current = new Bar(canvas.current!, { look, calm }));
    b.notes = notes ?? [];
    again();
    let left = 0;
    if (robot !== undefined) {
      // a whole row takes nine seconds, too long to play unasked beside the text, so it is found finished
      if (calm || widths.length > 1) { watch(); while (auto.current) tick(); }
      else { const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); if (!b.glasses[0].level) watch(); }, { threshold: 0.6 }); io.observe(box.current!); }
    }
    return {
      fit: (w) => { b.resize(w, tall); b.draw(); },
      frame: (ms) => {
        // the rules move in even steps, however fast the screen is drawn
        for (left += b.step(ms) / 1000; left >= STEP; left -= STEP) tick();
        b.draw();
      },
    };
  });

  const down = () => {
    if (once && ended) return;
    const b = bar.current;
    // a finished glass makes way for the next one, or the row starts again; the computer's go gives way at once
    if (auto.current) again();
    else if (b.glasses[b.at].done) { if (b.at < b.glasses.length - 1) b.at++; else again(); }
    if (!b.at && !b.glasses[0].level) now.current.onStart?.(false);
    held.current = true;
    setOn(true);
  };
  const up = () => { held.current = false; setOn(false); };
  // the press that starts a new row already pours, so its label says to hold
  const start = ended && widths.length > 1 ? "Hold to pour again" : "Hold to pour";
  const label = once && ended ? "Done" : on ? `${only ? "Press" : "Let go"} at ${look === "number" ? `${LINE * 100}%` : "the line"}` : only ? start.replace("Hold", "Press") : start;
  return (
    <>
      <div ref={box} className="fm-lake play" style={{ height: tall }}
        onPointerDown={(e) => { if (e.pointerType !== "mouse" || e.button) return; e.preventDefault(); if (only) { (held.current ? up : down)(); return; } down(); addEventListener("pointerup", up, { once: true }); }}>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="sq-acts mid"><Hold label={label} on={on} onDown={down} onUp={up} onSwitch={() => (held.current ? up : down)()} />{children}</div>
      <p className="sr-only" aria-live="polite">{said}</p>
    </>
  );
}
