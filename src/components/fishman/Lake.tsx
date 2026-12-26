import { useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import { still } from "../squad/Parts";
import { Scene } from "../../lib/fishman/draw/scene";
import { Bot } from "../../lib/fishman/rules/bot";
import { FISH, NORMAL, Session, SIZES, type Ev, type State, type Tuning } from "../../lib/fishman/rules/fishing";
import { Rng } from "../../lib/fishman/rules/rng";
import Hold, { usePressOnly } from "./Hold";
import { useLoop } from "./useLoop";
import "./fishman.css";

/** The rules move in steps of a sixtieth of a second, as in the game. */
export const STEP = 1 / 60;
export const kind = (id: string) => FISH.find((f) => f.id === id)!;
const dice = () => new Rng(Math.floor(Math.random() * 1e9));
/** One step of the rules. The game's page shows a card of the catch and takes a press to put it away. These pictures have no card, so that press throws the fish back. */
const move = (s: Session, held: boolean): Ev[] => s.step(STEP, held).flatMap((ev) => (ev === "kept" ? [...s.step(1, false), ...s.step(0, true)] : ev));

/** A trip that has already got as far as a state, for a picture that starts there. The cast goes far enough for the fish it's meant to catch. */
export function begin(at: State = "ready", { t = NORMAL, fish }: { t?: Tuning; fish?: string } = {}): Session {
  const far = Math.max(0.45, fish ? t.sizeDepth[kind(fish).size] : 0);
  const s = new Session({ ...t, casts: 1e6 }, dice(), fish ? [kind(fish)] : FISH), bot = new Bot(0);
  for (let i = 0; s.state !== at && i < 6000; i++) s.step(STEP, s.state === "ready" ? i % 2 === 1 : bot.hold(s, far));
  return s;
}

export interface LakeHandle { session: Session; scene: Scene; again: () => void }
interface LakeProps {
  /** The trip this picture opens with, and has again whenever it is asked to start over. */
  make: () => Session;
  /** The computer's hand on the button. Without one the reader plays. */
  hand?: (s: Session) => boolean;
  on?: (ev: Ev, s: Session) => void;
  /** The button has just gone down, whatever that meant to the game. */
  pressed?: () => void;
  /** Change the scene before it is first drawn. */
  dress?: (scene: Scene) => void;
  /** Height for a width. */
  tall?: (w: number) => number;
  /** Words for the button in a state, in place of the game's. */
  words?: Partial<Record<State, string>>;
  /** More buttons beside the first. */
  children?: ReactNode;
  handle?: Ref<LakeHandle>;
  frozen?: boolean;
}

/** The game's own words, which only say how to press. */
const WORDS: Record<State, [hold: string, press: string]> = {
  ready: ["Hold to cast", "Press to cast"], charge: ["Hold to cast", "Press to cast"], fly: ["Hook", "Hook"], wait: ["Hook", "Hook"], bite: ["Hook", "Hook"],
  reel: ["Hold to reel", "Press to reel"], caught: ["Rehome", "Rehome"], kept: ["Rehome", "Rehome"], home: ["Hold to cast", "Press to cast"], lost: ["Hold to cast", "Next cast"], over: ["", ""],
};

/** FISH MAN's own lake, angler and liquid, playing its own rules for as long as it is on the screen. */
export default function Lake({ make, hand, on, pressed, dress, tall = (w) => (w > 560 ? 380 : 330), words, children, handle, frozen }: LakeProps) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<State>("ready"), [down, setDown] = useState(false), [said, setSaid] = useState("");
  const only = usePressOnly();
  // what the loop reads, so a new prop never restarts it
  const now = useRef({ hand, on, pressed, make, frozen, only }); now.current = { hand, on, pressed, make, frozen, only };
  const play = useRef<{ s: Session; from: State; scene: Scene; held: boolean; latched: boolean; tap: boolean } | null>(null);

  useLoop(box, () => {
    const calm = still(), scene = new Scene(canvas.current!, { calm, shake: !calm });
    dress?.(scene);
    const s = now.current.make(), p = (play.current = { s, from: s.state, scene, held: false, latched: false, tap: false });
    setState(p.s.state);
    let left = 0, was = false, cue = "", cued = 0;
    // which way the liquid should go, in words, for someone playing by ear: the game's own rule
    const guide = () => {
      const r = p.s.reel;
      if (now.current.hand || p.s.state !== "reel" || !r) { cue = ""; return; }
      const gap = r.fish - r.zone - r.span / 2, to = gap > 0.05 ? "Up" : gap < -0.05 ? "Down" : cue;
      if (to === cue || scene.clock.now - cued < 350) return;
      [cue, cued] = [to, scene.clock.now];
      if (!now.current.only || (to === "Up") !== p.latched) setSaid((last) => (last === to ? `${to}\u00a0` : to));
    };
    return {
      fit: (w) => { const h = tall(w); box.current!.style.height = `${h}px`; scene.resize(w, h, { x: 0, y: 0, w, h }); if (calm && p.s.state === "bite") for (let i = 0; i < 60; i++) scene.step(STEP * 1000, p.s); scene.draw(p.s); },
      frame: (ms, pace) => {
        if (now.current.frozen) return;
        // before a press the water comes to rest when it is left alone, and with reduced motion it doesn't start
        if (!now.current.hand && p.s.state === p.from && !p.held && !p.latched && !p.tap) { if (calm || !pace) return; ms *= pace; }
        const dt = scene.step(ms, p.s) / 1000;
        // the rules wait while a hooked fish dives, as in the game
        if (dt && !(p.s.state === "reel" && scene.dive < 1)) for (left += dt; left >= STEP; left -= STEP) {
          scene.keep(p.s);
          const h = now.current.hand, held = h ? h(p.s) : p.tap || p.held || p.latched;
          p.tap = false;
          scene.down = held;
          for (const ev of move(p.s, held)) {
            scene.on(ev, p.s);
            if (ev !== "charge" && ev !== "nibble" && ev !== "land") p.latched = false;
            setState(p.s.state);
            now.current.on?.(ev, p.s);
            tell(ev, p.s);
          }
          if (held !== was) { setDown((was = held)); if (held) now.current.pressed?.(); }
          if (p.s.state === "reel" && scene.dive < 1) { left = 0; break; }
        }
        guide();
        scene.draw(p.s, left / STEP);
      },
      stop: () => { play.current = null; },
    };
  });

  const tell = (ev: Ev, s: Session) => {
    if (now.current.hand) return;
    const e = s.log[s.log.length - 1];
    const line: Partial<Record<Ev, string>> = {
      land: "The float is out. Wait for a bite.", early: "Too soon.", bite: "Bite! Press now.", hooked: s.state === "reel" ? `Hooked. ${now.current.only ? "Press each time you hear up or down" : "Hold when you hear up, let go when you hear down"}.` : "", missed: "Missed. It took the bait.", lost: "It got away.",
      caught: e?.fish ? `Caught a ${e.fish.name}, ${SIZES[e.fish.size].toLowerCase()}, ${e.points} points.` : "",
      home: s.state === "home" ? "And away!" : "",
    };
    if (line[ev]) setSaid(line[ev]!);
  };
  const again = () => { const p = play.current!; p.s = now.current.make(); p.held = p.latched = p.tap = false; setState(p.s.state); };
  useImperativeHandle(handle, () => ({ get session() { return play.current!.s; }, get scene() { return play.current!.scene; }, again }));

  // the same as the game's: a hold where the state wants one, a tap everywhere else
  const onSwitch = () => {
    const p = play.current!;
    if (p.s.state === "home" || (p.s.state === "reel" && p.scene.dive < 0.55)) return;
    if (p.s.state === "ready") p.latched = true;
    else if (p.s.state === "charge" || p.s.state === "reel") p.latched = !p.latched;
    else p.tap = true;
  };
  return (
    <>
      <div ref={box} className={hand ? "fm-lake" : "fm-lake play"}
        onPointerDown={(e) => { if (hand || e.pointerType !== "mouse" || e.button) return; e.preventDefault(); if (only) { onSwitch(); return; } play.current!.held = play.current!.tap = true; addEventListener("pointerup", () => { if (play.current) play.current.held = false; }, { once: true }); }}>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      {(!hand || children) && (
        <div className="sq-acts mid">
          {!hand && <Hold label={words?.[state] ?? WORDS[state][only ? 1 : 0]} on={down} onDown={() => { play.current!.held = play.current!.tap = true; }} onUp={() => { if (play.current) play.current.held = false; }} onSwitch={onSwitch} />}
          {children}
        </div>
      )}
      {!hand && <p className="sr-only" aria-live="assertive">{said}</p>}
    </>
  );
}
