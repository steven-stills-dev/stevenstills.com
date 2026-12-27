import { type KeyboardEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { still } from "../squad/Parts";
import { cell, COLS, type DefenderId, drawBall, drawCarried, drawDefender, drawDice, drawFan, drawRunner, type Ev, HZ, type Layout, make, type Match, newMatch, ROWS, type RunnerId, Scene, step, type Team, ZONE } from "./game.js";
import "./scrum.css";

/** The squares a figure shows, how many pixels one is, whether the pitch stands on its end with home at the bottom, and any pixels round the outside. */
export interface Frame { cols: [from: number, to: number]; rows: [from: number, to: number]; c: number; up?: boolean; pad?: number }
const STEP = 1000 / HZ;
/** The game measures squares in half pixels. */
export const half = (c: number) => Math.floor(c * 2) / 2;

/** A match under way, late enough for every player and with more cheers than a figure can spend. It counts on from the last one, so nobody new is taken for somebody old. */
export function open(last?: Match, keep = false, seed = 1): Match {
  const m = newMatch({ seed });
  m.phase = "play";
  m.clock = 3750;
  for (const s of m.sides) s.cheers = 1e6;
  if (!last) return m;
  m.ids = last.ids;
  if (keep) Object.assign(m, { walls: last.walls, steps: last.steps, defenders: last.defenders.map((d) => ({ ...d, cool: 0, holds: 0, held: 0, tackles: 0, quiet: 0, hopped: [] })) });
  return m;
}

/** A match on the page: the game's own rules, drawn by the game's own hand. */
export class Show {
  m: Match;
  scene: Scene | null = null;
  /** The rules are running. */
  live = false;
  /** Called after each step, with what happened in it. */
  heard: (ev: Ev[], m: Match) => void = () => {};
  /** Painted over everything, in pixels. */
  over: ((ctx: CanvasRenderingContext2D, L: Layout) => void) | null = null;
  private dress: (s: Scene) => void;
  private wet: boolean;
  private canvas: HTMLCanvasElement | null = null;
  private size: [number, number] = [0, 0];
  private box = { x: 0, y: 0, w: 0, h: 0 };
  private near = false;
  private raf = 0;
  private last = 0;
  private debt = 0;
  private until = 0;

  /** `wet` figures have the game's splashes, unless the reader has asked for less motion. `dress` sets a scene up before it is first drawn. */
  constructor(m: Match, wet = false, dress: (s: Scene) => void = () => {}) {
    this.m = m;
    this.wet = wet;
    this.dress = dress;
  }

  /** Nothing is made until the reader is near, and nothing is drawn while they are away. */
  mount(canvas: HTMLCanvasElement): () => void {
    this.canvas = canvas;
    const io = new IntersectionObserver(([e]) => {
      this.near = e.isIntersecting;
      if (!this.near) return;
      if (!this.scene) {
        this.scene = new Scene(canvas, { shake: false, flash: true, calm: still() }, !this.wet || still());
        // a board across a cropped pitch would be cut off
        this.scene.stamp = () => {};
        this.dress(this.scene);
        this.scene.sync(this.m);
        this.settle();
        void document.fonts.ready.then(() => this.draw());
      }
      this.wake();
    }, { rootMargin: "300px 0px" });
    io.observe(canvas);
    return () => { io.disconnect(); cancelAnimationFrame(this.raf); this.raf = 0; this.near = false; };
  }

  fit({ cols: [a, b], rows: [r0, r1], c, up, pad = 0 }: Frame): void {
    // the scene puts the pitch in the middle of its box, so the box goes where that puts the right square in the corner
    const long = (COLS + 1.8) * c + 0.5, short = ROWS * c + 0.5, along = (long - COLS * c) / 2, across = (short - ROWS * c) / 2;
    this.size = [(up ? r1 - r0 : b - a) * c + pad * 2, (up ? b - a : r1 - r0) * c + pad * 2];
    this.box = up ? { x: pad - r0 * c - across, y: pad + (b - COLS) * c - along, w: short, h: long } : { x: pad - a * c - along, y: pad - r0 * c - across, w: long, h: short };
    this.draw(true);
  }

  draw(fresh = false): void {
    const s = this.scene;
    if (!s || !this.size[0]) return;
    if (fresh) s.resize(...this.size, this.box);
    s.draw(this.m, 1);
    this.over?.(this.canvas!.getContext("2d")!, s.layout);
  }

  /** Straight to where everything ends up. */
  settle(): void {
    if (!this.scene) return;
    this.scene.step(1500);
    this.draw(true);
  }

  /** Another match, or this one after a move. */
  now(m: Match, ev: Ev[] = []): void {
    this.m = m;
    this.live = false;
    this.debt = 0;
    this.scene?.sync(m);
    for (const e of ev) this.scene?.tell(e, m);
    this.wake();
  }

  /** Run the rules until `live` is put out. With less motion that happens at once, and only the end is drawn. */
  run(): void {
    this.live = true;
    if (!still()) { this.wake(); return; }
    for (let n = 0; this.live && n < 3000; n++) this.tick();
    this.live = false;
    this.settle();
  }

  private tick(): void {
    const ev = step(this.m);
    this.scene?.sync(this.m);
    for (const e of ev) this.scene?.tell(e, this.m);
    this.heard(ev, this.m);
  }

  /** Draw for a while. The game's small movements stop a few seconds after the last thing that happened. */
  wake(ms = 4500): void {
    this.until = performance.now() + ms;
    if (this.raf || !this.near || !this.scene) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (t: number): void => {
    const s = this.scene!, passed = s.step(Math.max(0, Math.min(50, t - this.last)));
    this.last = t;
    // whatever a run ends on gets drawn to its own end
    if (this.live) this.until = Math.max(this.until, t + 3000);
    if (this.live) for (this.debt += passed; this.live && this.debt >= STEP; this.debt -= STEP) this.tick();
    s.draw(this.m, this.live ? Math.min(1, this.debt / STEP) : 1);
    this.over?.(this.canvas!.getContext("2d")!, s.layout);
    this.raf = this.near && (this.live || t < this.until) ? requestAnimationFrame(this.frame) : 0;
  };
}

/** Orange along the path just laid, over a white rim that keeps it clear of the darker bands. */
export function outline(ctx: CanvasRenderingContext2D, width: number): void {
  for (const [ink, w] of [["#FFFFFF", width + 3], ["#D2491C", width]] as const) { ctx.strokeStyle = ink; ctx.lineWidth = w; ctx.stroke(); }
}

/** Run a match on, unseen, until something is true. */
export function skip(m: Match, when: (m: Match) => boolean): Match {
  for (let n = 0; n < 3000 && !when(m); n++) step(m);
  return m;
}
export const build = (m: Match, t: Team, kind: DefenderId, ...at: [x: number, y: number][]): Match => { for (const [x, y] of at) make(m, t, { do: "build", cell: cell(x, y), kind }); return m; };

/** Part of the pitch in a frame. Whatever is put inside lies over it, square for square. */
export function Pitch({ show, frame, whole, children }: { show: Show; frame: Frame; whole?: boolean; children?: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null), { cols: [a, b], rows: [r0, r1], c, up, pad = 0 } = frame, long = (b - a) * c + pad * 2, short = (r1 - r0) * c + pad * 2;
  useLayoutEffect(() => show.fit(frame), [show, a, b, r0, r1, c, up, pad]);
  useEffect(() => show.mount(canvas.current!), [show]);
  const size = up ? { width: short, height: long } : { width: long, height: short };
  // the pitch's own round corners, where a frame takes them in
  const r = a === 0 && !up && !whole ? Math.min(13, c * 0.3) : undefined;
  return <div className={whole ? "sc-pitch whole" : "sc-pitch"} style={{ ...size, borderTopLeftRadius: r, borderBottomLeftRadius: r }}><canvas ref={canvas} style={size} aria-hidden="true" />{children}</div>;
}

const WAYS: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
/** The squares home can build on, as buttons over a pitch that lies down. One of them takes the Tab key and the arrow keys move between them. */
export function Ground({ c, wide = ZONE, high = ROWS, what, taken, pick }: { c: number; wide?: number; high?: number; what: string; taken: (at: number) => boolean; pick: (at: number) => void }) {
  const [at, setAt] = useState<[x: number, y: number]>([3, Math.floor(high / 2) - 1]), box = useRef<HTMLDivElement>(null);
  const key = (e: KeyboardEvent) => {
    const way = WAYS[e.key];
    if (!way || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const x = Math.max(1, Math.min(wide, at[0] + way[0])), y = Math.max(0, Math.min(high - 1, at[1] + way[1]));
    setAt([x, y]);
    box.current!.querySelectorAll("button")[y * wide + x - 1].focus();
  };
  return (
    <div ref={box} className="sc-ground" role="group" aria-label={`Red's half, ${high} rows by ${wide} columns. Each square is a button that puts ${what} up or takes it down. Arrow keys move between squares.`} onKeyDown={key} style={{ left: c, width: wide * c, height: high * c, gridTemplateColumns: `repeat(${wide}, minmax(0, 1fr))` }}>
      {Array.from({ length: wide * high }, (_, i) => {
        const x = (i % wide) + 1, y = Math.floor(i / wide);
        return <button key={i} type="button" tabIndex={at[0] === x && at[1] === y ? 0 : -1} aria-pressed={taken(cell(x, y))} aria-label={`Row ${y + 1}, column ${x}`} onClick={() => { setAt([x, y]); pick(cell(x, y)); }} />;
      })}
    </div>
  );
}

/** One of the game's own drawings, standing by itself. */
export function Piece({ kind, team = 0, size, ball, level = 1 }: { kind: DefenderId | RunnerId | "fan" | "ball"; team?: Team; size: number; ball?: boolean; level?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext("2d")!, k = Math.min(2, window.devicePixelRatio || 1), c = size / 1.16, mid = size / 2, ahead = { x: team ? -1 : 1, y: 0 };
    canvas.width = canvas.height = Math.round(size * k);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.lineJoin = ctx.lineCap = "round";
    if (kind === "ball") drawBall(ctx, mid, mid, c, -0.5, 1.9);
    else if (kind === "fan") drawFan(ctx, team, mid, mid, c * 1.25, ahead);
    else if (kind === "tackler" || kind === "punter" || kind === "kicker") drawDefender(ctx, kind, team, mid + c * 0.04 * ahead.x, mid, c, {});
    // her pom-poms stick out further than an arm
    else if (kind === "cheerleader") drawDefender(ctx, kind, team, mid, mid, c * 0.84, {});
    else { drawRunner(ctx, kind, team, mid, mid, c, { ahead, level }); if (ball) drawCarried(ctx, kind, mid, mid, c, ahead); }
  }, [kind, team, size, ball, level]);
  return <canvas ref={ref} className="sc-piece" style={{ width: size, height: size }} aria-hidden="true" />;
}

/** Dice in a team's colour, highest first, with the ones that lost faded. */
export function Dice({ team, faces, lost, size = 34 }: { team: Team; faces: number[]; lost: boolean[]; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null), gap = 8, w = faces.length * (size + gap) - gap + 4, h = size + 4;
  useLayoutEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext("2d")!, k = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(h * k);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    faces.forEach((face, i) => { ctx.globalAlpha = lost[i] ? 0.3 : 1; drawDice(ctx, team, face, 2 + size / 2 + i * (size + gap), h / 2, size); });
  });
  return <canvas ref={ref} style={{ width: w, height: h }} aria-hidden="true" />;
}
