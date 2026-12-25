import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import Box from "../../components/Box";
import { enter, noRepeat, PressOnly } from "../../components/fishman/Hold";
import Lake, { begin } from "../../components/fishman/Lake";
import { useLoop } from "../../components/fishman/useLoop";
import { still } from "../../components/squad/Parts";
import { ANGLER, SHAPES } from "../../lib/fishman/draw/shapes";
import { THEMES } from "../../lib/fishman/draw/theme";
import { Clock } from "../../lib/fishman/play/clock";
import { EASIER, type Fish } from "../../lib/fishman/rules/fishing";
import { times } from "./facts";
import { goFishing, type World } from "./goFishing.js";

/** Height of the world that stays in view, and of the fishing that opens under it, in pixels. */
const STRIP = 156, LAKE = 300, TALL = STRIP + LAKE;
const INK = "#1D2421", PAGE = "#E1E5E2", GREY = "#C3CCC7", PALE = "#F3F5F3", WATER = "#A9BCC2", DEEP = "#8DA4AB", YOU = THEMES[0];
/** Minutes of the day that pass in a second, and how many seconds the walker takes to reach you. */
const FAST = 10, WALK = 7;

/** A bank, a lake and someone out for a walk: the bigger game, in as few shapes as will do. */
class Shore {
  /** The world's time. Pausing it holds everything but your own jump, which only listens to the button. */
  clock = new Clock();
  world: World<Fish> & { saved: number } = { paused: false, controls: true, bag: [], saved: -9, save() { this.saved = 0; } };
  /** How far the walker has come, from 0 to 1, and whether they are on their way. */
  near = 0;
  visit = false;
  jumps = 0;
  /** 0 when the world has the picture to itself, 1 when it has moved up to make room for the fishing. */
  private lift = 0;
  private up = 0;
  private v = 0;
  private drift = 0;
  private w = 0;
  constructor(private c: CanvasRenderingContext2D, private calm: boolean) {}

  get minutes() { return 580 + Math.floor((this.clock.now / 1000) * FAST); }
  get time() { const m = this.minutes % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }
  jump(): void { this.jumps++; if (!this.up) this.v = 300; }

  resize(w: number): void { const dpr = Math.min(2, devicePixelRatio || 1); this.w = w; Object.assign(this.c.canvas, { width: w * dpr, height: TALL * dpr }); this.c.setTransform(dpr, 0, 0, dpr, 0, 0); }

  step(ms: number, pause: boolean, pace: number): void {
    const room = Number(this.world.paused);
    this.lift = this.calm ? room : this.lift + (room - this.lift) * Math.min(1, ms / 70);
    this.clock.paused = this.world.paused && pause;
    if (!this.clock.paused && !this.calm) this.drift += ms * pace;
    const s = this.clock.step(this.visit || this.near ? ms : ms * pace) / 1000;
    this.near = Math.max(0, Math.min(1, this.near + (this.visit ? s : -s) / WALK));
    this.world.saved += this.world.saved < 0 ? 0 : ms;
    this.v -= (1100 * ms) / 1000;
    this.up = Math.max(0, this.up + (this.v * ms) / 1000);
    if (!this.up) this.v = 0;
  }

  draw(): void {
    const { c, w, clock } = this, ground = 262 + (STRIP - 30 - 262) * this.lift, edge = Math.max(148, Math.min(w * 0.56, w - 130)), you = edge - 34;
    const shape = (fill: string, draw: () => void) => { c.beginPath(); draw(); c.fillStyle = fill; c.fill(); c.stroke(); };
    const words = (text: string, x: number, y: number, size = 16, align: CanvasTextAlign = "left") => { c.font = `600 ${size}px Geist, system-ui, sans-serif`; c.textAlign = align; c.fillText(text, x, y); };
    c.lineWidth = 1.75; c.strokeStyle = INK; c.lineJoin = "round";
    c.fillStyle = PAGE; c.fillRect(0, 0, w, TALL);
    const x = ((this.drift * 0.012 + w * 0.62) % (w + 160)) - 80;
    shape(PALE, () => { c.arc(x - 24, 36, 17, 2.4, 5.2); c.arc(x + 4, 26, 23, 3.6, 5.9); c.arc(x + 30, 37, 16, 4.6, 0.716); c.closePath(); });
    shape(WATER, () => c.rect(edge, ground + 12, w, TALL));
    // the fish are down there whether you are fishing or not
    c.fillStyle = DEEP;
    ["whale", "eel", "swordfish", "puffer"].forEach((id, i) => {
      const k = [0.62, 0.42, 0.52, 0.36][i], span = w - edge - 60, at = edge + 40 + ((i * 0.31 + this.drift * 0.00002 * (i + 2)) % 1) * span;
      c.save(); c.translate(at, ground + [156, 76, 118, 40][i]); c.scale(-k, k); for (const d of [SHAPES[id].tail, SHAPES[id].body]) if (d) c.fill(new Path2D(d)); c.restore();
    });
    shape(GREY, () => c.rect(-4, ground, edge + 4, TALL));
    // someone out for a walk
    const px = -24 + (you - 72 + 24) * this.near, hop = this.near > 0 && this.near < 1 ? Math.abs(Math.sin(this.near * 34)) * 6 : 0;
    shape(PALE, () => c.rect(px - 16, ground - 32 - hop, 32, 32));
    c.fillStyle = INK;
    for (const e of [2, 10]) { c.beginPath(); c.arc(px + e, ground - 20 - hop, 2.4, 0, 7); c.fill(); }
    if (this.near === 1 && this.visit) {
      const wide = 76, left = Math.max(6, Math.min(px - wide / 2, you - 32 - wide));
      shape("#fff", () => { c.rect(left, ground - 78, wide, 26); });
      c.beginPath(); c.moveTo(px - 5, ground - 52); c.lineTo(px, ground - 43); c.lineTo(px + 5, ground - 52); c.fillStyle = "#fff"; c.fill(); c.stroke(); c.fillRect(px - 5, ground - 54, 10, 3);
      c.fillStyle = INK; words("Any luck?", left + wide / 2, ground - 60, 13, "center");
    }
    // you: the game's own angler
    const at = new DOMMatrix().translate(you, ground - this.up).scale(0.44), { body, hat, line } = YOU;
    c.strokeStyle = line;
    for (const [d, fill] of [[ANGLER.tail, body], [ANGLER.body, body], [ANGLER.moustache, hat], [ANGLER.hat, hat], [ANGLER.brim, hat]] as const) { const p = new Path2D(); p.addPath(new Path2D(d), at); c.fillStyle = fill; c.fill(p); c.stroke(p); }
    c.fillStyle = line;
    for (const e of [2, 32]) { const p = at.transformPoint({ x: e + 6, y: -72 }); c.beginPath(); c.arc(p.x, p.y, 2.6, 0, 7); c.fill(); }
    c.strokeStyle = INK;
    if (clock.paused) { c.fillStyle = "rgba(29, 36, 33, .5)"; c.fillRect(0, 0, w, STRIP); }
    // the time and the bag, each on a plate of its own
    c.font = "600 14px Geist, system-ui, sans-serif";
    const plate = (text: string, y: number, right = 0, more = 0) => { const wide = Math.ceil(c.measureText(text).width) + 18 + more, x = right ? w - 10 - wide : 10; shape("#fff", () => c.rect(x, y, wide, 26)); c.fillStyle = INK; words(text, x + 9, y + 18, 14); };
    const kept = this.world.bag.slice(-3);
    plate(clock.paused ? `${this.time} Paused` : this.time, 10);
    plate(kept.length ? "Bag" : "Bag: empty", 10, 1, kept.length * 36);
    kept.forEach((f, i) => { c.save(); c.translate(w - 32 - i * 36, 23); c.scale(0.15, 0.15); c.lineWidth = 11; for (const d of [SHAPES[f.id].tail, SHAPES[f.id].body]) if (d) { const p = new Path2D(d); c.fillStyle = "#fff"; c.fill(p); c.stroke(p); } c.restore(); });
    if (this.world.saved >= 0 && this.world.saved < 1800) plate("Saved", 42, 1);
  }
}

/** A small world with a lake in it. Leave the world running, or the button shared, and see what goes on while you fish. */
export default function Pause() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), shore = useRef<Shore>(null as unknown as Shore), go = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false), [pause, setPause] = useState(true), [hand, setHand] = useState(true), [said, setSaid] = useState("Go fishing once with both switches on, then turn one off and go again.");
  const now = useRef({ pause, hand }), done = useRef<(fish: Fish | null) => void>(() => {}), stopped = useRef(false);
  now.current = { pause, hand };
  useLoop(box, () => {
    const s = (shore.current = new Shore(canvas.current!.getContext("2d")!, still()));
    return { fit: (w) => { s.resize(w); s.draw(); }, frame: (ms, pace) => { s.step(ms, now.current.pause, pace); s.draw(); } };
  });
  const press = () => { const s = shore.current; if (s.world.controls || !now.current.hand) s.jump(); };
  const openLake = () => {
    setOpen(true);
    stopped.current = false;
    return {
      result: new Promise<Fish | null>((then) => { done.current = then; }),
      close: () => new Promise<void>((then) => { setTimeout(() => { flushSync(() => setOpen(false)); then(); }, stopped.current ? 0 : 1300); }),
    };
  };
  const start = async () => {
    const s = shore.current, from = s.time, had = s.world.bag.length;
    [s.jumps, s.visit] = [0, true];
    setSaid("");
    await goFishing(s.world, openLake);
    const met = s.near === 1, fish = s.world.bag.length > had ? `The ${s.world.bag[had].name} is in the bag. ` : "";
    s.visit = false;
    setSaid(`${fish}${s.time === from ? `The clock stopped at ${from} while you fished.` : `The clock went from ${from} to ${s.time}.${met ? " Someone gave up on you." : ""}`}${s.jumps ? ` You jumped ${times(s.jumps)}.` : ""}`);
    go.current?.focus({ preventScroll: true });
  };
  const switches: [string, boolean, (on: boolean) => void][] = [["Pause the world", pause, setPause], ["Hand over the button", hand, setHand]];
  return (
    <Box title="The world around the lake, paused or running" alt="An angler beside a lake, under a clock and a bag. The fishing opens below them. If the world is left running, the clock goes on and someone walks up to ask whether you have caught anything.">
      <div className="sq-acts fm-ways">{switches.map(([name, on, set]) => <button type="button" key={name} className={on ? "chip on" : "chip"} role="switch" aria-checked={on} onClick={() => { set(!on); setSaid("Now go fishing and see what changes."); }}>{name}<b aria-hidden="true">{on ? "On" : "Off"}</b></button>)}</div>
      <div className="fp-world">
        <div ref={box} className="fm-lake" style={{ height: TALL }}><canvas ref={canvas} aria-hidden="true" /></div>
        <div className={open ? "sq-acts mid fp-under" : "sq-acts mid"}><button ref={go} type="button" className="chip fm-go" onKeyDown={noRepeat} onClick={start}>Go fishing</button><PressOnly /><button type="button" className="chip" onClick={press}>Jump</button></div>
        {open && <div className="fp-in under" style={{ top: STRIP }} ref={enter}>
          <Lake make={() => begin("ready", { fish: "perch", t: EASIER })} tall={() => LAKE} pressed={press} words={{ caught: "Caught", lost: "Got away" }}
            on={(ev, s) => { if (ev === "caught" || ev === "lost" || ev === "missed") done.current(ev === "caught" ? s.kind : null); }}>
            <button type="button" className="chip" onClick={() => { stopped.current = true; done.current(null); }}>Stop</button>
          </Lake>
        </div>}
      </div>
      <p className="sq-say" aria-live="polite">{said}</p>
    </Box>
  );
}
