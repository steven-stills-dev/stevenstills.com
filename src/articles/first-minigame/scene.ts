import { Liquid, type Ball } from "../../lib/fishman/draw/liquid";
import { Surface } from "../../lib/fishman/draw/surface";
import { THEMES, use, type Theme } from "../../lib/fishman/draw/theme";
import { Clock, Spring } from "../../lib/fishman/play/clock";
import type { Glass } from "./pour.js";

/** The numbers in pour.js, for the pictures and the words. */
export const FLOW = 0.45, LINE = 0.7, THICK = 0.08;
export const fresh = (width = 1, line = THICK): Glass => ({ width, line, level: 0, miss: 0, hit: false, done: false });
/** How long the drink is on the line, in milliseconds: the time there is to let go. */
export const allowed = (g: { width: number; line: number }) => (g.line / (FLOW / g.width)) * 1000;
/** How early (below nought) or late someone let go, in milliseconds from the middle of the line. */
export const off = (g: Glass) => (g.miss / (FLOW / g.width)) * 1000;
/** How a pour went, in words. With only a number to look at there is no line, so a hit says which numbers count. */
export const verdict = (g: Glass, look?: Look) => {
  if (g.hit) return look === "number" ? `Hit: ${Math.round((LINE - g.line / 2) * 100)}% to ${Math.round((LINE + g.line / 2) * 100)}% counts` : "On the line";
  return g.level > 1 ? "Too full" : `${Math.max(1, Math.round(Math.abs(g.miss) * 100))}% too ${g.miss > 0 ? "high" : "low"}`;
};

export type Look = "number" | "plain" | "full";
const INK = "#1D2421", MUTE = "#545E59", PAGE = "#E1E5E2", GREY = "#C3CCC7", ORANGE = "#FE7039";
/** The game's liquid with the drink in place of the lake. */
const DRINK: Theme = { ...THEMES[0], line: INK, water: ORANGE, light: "#FFD9BF", hat: "#C9381A" };
const COUNTER = 46, NOTES = 148;

/** Glasses in a row on a counter with a tap over one of them, drawn flat or with the liquid, drops and a freeze. */
export class Bar {
  clock = new Clock();
  glasses: Glass[] = [fresh()];
  at = 0;
  pouring = false;
  look: Look;
  /** Words under each glass, for a row of them. */
  notes: [heading: string, each: string[]][] = [];
  private calm: boolean;
  private g: CanvasRenderingContext2D;
  private liquid?: Liquid;
  private lake = new Surface();
  private waves: Surface[] = [];
  private drops: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
  private w = 0;
  private h = 0;
  private tap = 0;
  private stream = { head: 0, tail: 0 };
  private squash = new Spring(1, 420, 15);
  private pop = new Spring(1, 380, 15);

  constructor(private canvas: HTMLCanvasElement, { look, calm }: { look: Look; calm: boolean }) {
    this.look = look;
    this.calm = calm;
    this.g = canvas.getContext("2d")!;
    this.lake.gap = 3;
  }

  resize(w: number, h: number): void {
    const dpr = Math.min(2, devicePixelRatio || 1);
    [this.w, this.h] = [w, h];
    [this.canvas.width, this.canvas.height] = [w * dpr, h * dpr];
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.look === "full") this.liquid ??= new Liquid();
    this.liquid?.resize(w, h, dpr);
    this.lake.resize(w);
    this.tap = this.box(this.at).mid;
    this.waves = this.glasses.map(() => { const s = new Surface(); s.swell = this.calm ? 0 : 0.8; s.resize(220); return s; });
  }

  /** The feet of the glasses, and how tall they are. */
  private get floor() { return this.h - (this.notes.length ? NOTES : COUNTER); }
  private get tall() { return this.floor - 78; }
  /** Where one glass stands. */
  private box(i: number): { x: number; w: number; mid: number } {
    const all = this.glasses.reduce((a, g) => a + g.width, 0), n = this.glasses.length;
    const gap = n > 1 ? Math.max(20, this.w * 0.06) : 0, unit = n > 1 ? Math.min(170, (this.w - 24 - gap * (n - 1)) / all) : Math.min(190, this.w * 0.4);
    let x = (this.w - unit * all - gap * (n - 1)) / 2 - (n > 1 || this.w > 420 ? 0 : 32);
    for (let k = 0; k < i; k++) x += this.glasses[k].width * unit + gap;
    const w = (this.glasses[i] ?? this.glasses[n - 1]).width * unit;
    return { x, w, mid: x + w / 2 };
  }
  private top(level: number, i = -1) { return this.floor - Math.min(1, level) * this.tall * (i === this.at ? this.squash.x : 1); }

  /** Move the picture on by real milliseconds and say how much game time that was. */
  step(ms: number): number {
    const dt = this.clock.step(ms), s = dt / 1000, b = this.box(this.at), level = this.glasses[this.at].level;
    this.tap += (b.mid - this.tap) * Math.min(1, s * 14);
    this.squash.step(dt);
    this.pop.step(dt);
    const top = this.top(level), fall = 1500 * s;
    if (this.pouring) { this.stream.tail = 0; this.stream.head = Math.min(top, this.stream.head + fall); }
    else if (this.stream.tail < this.stream.head) { this.stream.tail += fall; this.stream.head = Math.min(top, this.stream.head + fall); }
    else this.stream = { head: 0, tail: 0 };
    if (this.look !== "full") return dt;
    if (this.pouring && this.stream.head >= top && !this.calm) {
      this.waves[this.at].poke(b.w / 2, 26 + Math.sin(this.clock.now * 0.05) * 60, 14);
      if (level >= 1) for (const side of [-1, 1]) this.drops.push({ x: b.mid + side * (b.w / 2 + 3), y: this.floor - this.tall, vx: side * (20 + Math.random() * 30), vy: -20, r: 4 + Math.random() * 3 });
    }
    for (const wave of this.waves) wave.step(dt);
    this.drops = this.drops.filter((d) => {
      d.vy += 1300 * s;
      d.x += d.vx * s;
      d.y += d.vy * s;
      const i = this.glasses.findIndex((_, k) => { const at = this.box(k); return d.x > at.x && d.x < at.x + at.w; });
      if (i < 0) return d.y < this.floor + 20;
      if (d.vy < 0 || d.y < this.top(this.glasses[i].level)) return true;
      this.waves[i].poke(d.x - this.box(i).x, d.vy * 0.12, 10);
      return false;
    });
    return dt;
  }

  /** The glass has just been let go: everything that says how it went. */
  land(glass: Glass): void {
    this.pouring = false;
    if (this.look !== "full" || this.calm) return;
    const b = this.box(this.at), top = this.top(glass.level);
    this.pop.x = 0.4;
    this.waves[this.at].poke(b.w / 2, glass.hit ? 260 : 120, b.w * 0.3);
    if (glass.hit) this.clock.freeze(90);
    this.squash.kick(glass.hit ? -3.4 : -1.4);
    for (let i = 0; i < (glass.hit ? 14 : 4); i++) this.drops.push({ x: b.mid + (Math.random() - 0.5) * b.w * 0.5, y: top - 4, vx: (Math.random() - 0.5) * b.w * 1.1, vy: -180 - Math.random() * (glass.hit ? 300 : 90), r: 3 + Math.random() * 4 });
  }

  private words(text: string, x: number, y: number, { size = 13, weight = 500, align = "center" as CanvasTextAlign, colour = INK } = {}): void {
    this.g.font = `${weight} ${size}px Geist, system-ui, sans-serif`;
    this.g.textAlign = align;
    this.g.fillStyle = colour;
    this.g.fillText(text, x, y);
  }

  draw(): void {
    const { g, w, h } = this, now = this.glasses[this.at];
    g.fillStyle = PAGE;
    g.fillRect(0, 0, w, h);
    if (this.look === "number") {
      this.words(`${Math.min(100, Math.round(now.level * 100))}%`, w / 2, h / 2 + 18, { size: 72, weight: 600 });
      this.words(now.done ? verdict(now, "number") : `Let go at ${LINE * 100}%`, w / 2, h / 2 + 56, { size: 16, colour: now.done ? INK : MUTE });
      return;
    }
    const full = this.look === "full", balls: Ball[] = [], { head, tail } = this.stream, nozzle = 48;
    // the tap, and what is falling from it
    if (head > tail) {
      if (full) for (let y = Math.max(nozzle - 6, tail); y < head + 5; y += 6) balls.push({ x: this.tap + (this.calm ? 0 : Math.sin(y * 0.045 - this.clock.now * 0.02) * 1.3), y, r: 6.5, water: true });
      else { g.fillStyle = ORANGE; g.fillRect(this.tap - 6, Math.max(nozzle, tail), 12, Math.max(0, head - Math.max(nozzle, tail))); }
    }
    if (full) {
      for (const d of this.drops) balls.push({ ...d, water: true });
      // every column of the canvas gets a level: its glass's, or far below the floor
      const rest = this.floor - this.tall;
      this.lake.top.fill(4000);
      this.glasses.forEach((glass, i) => {
        const b = this.box(i), wave = this.waves[i], top = this.top(glass.level, i) - rest;
        if (glass.level > 0.004) for (let k = Math.ceil((b.x - 1) / 3); k * 3 <= b.x + b.w + 1; k++) this.lake.top[k] = top + Math.max(-9, Math.min(9, wave.at(k * 3 - b.x)));
      });
      const was = use(DRINK);
      this.liquid!.paint(g, balls, [], this.lake, rest, this.floor, 1.75);
      use(was);
    } else this.glasses.forEach((glass, i) => { const b = this.box(i); g.fillStyle = ORANGE; g.fillRect(b.x, this.top(glass.level), b.w, this.floor - this.top(glass.level)); if (glass.level) { g.fillStyle = INK; g.fillRect(b.x, this.top(glass.level), b.w, 1.75); } });
    // the counter hides what is under the glasses
    g.lineWidth = 1.75;
    g.strokeStyle = INK;
    g.fillStyle = PAGE;
    g.fillRect(0, this.floor, w, h);
    g.beginPath();
    g.moveTo(0, this.floor);
    g.lineTo(w, this.floor);
    g.stroke();
    g.fillStyle = GREY;
    g.beginPath();
    g.rect(this.tap - 9, -4, 18, 34);
    g.rect(this.tap - 13, 30, 26, 18);
    g.fill();
    g.stroke();
    this.glasses.forEach((glass, i) => this.glass(glass, i));
    this.notes.forEach(([heading, each], k) => {
      const y = this.floor + 60 + k * 46;   // under the tick or cross
      this.words(heading, this.box(0).x, y, { align: "left", colour: MUTE });
      each.forEach((v, i) => this.words(v, this.box(i).mid, y + 20, { size: 14, weight: 600 }));
    });
  }

  private glass(glass: Glass, i: number): void {
    const { g } = this, b = this.box(i), here = i === this.at, sq = here ? this.squash.x : 1, tall = this.tall * sq, y = this.floor - tall;
    const wide = b.w, x = b.x, at = this.floor - LINE * tall, thick = Math.max(2, glass.line * tall), many = this.glasses.length > 1;
    g.strokeStyle = INK;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, this.floor);
    g.lineTo(x + wide, this.floor);
    g.lineTo(x + wide, y);
    g.stroke();
    // the line to stop at runs a little past the glass on both sides
    const past = many ? 5 : 14;
    g.fillStyle = "rgba(255, 255, 255, .62)";
    g.fillRect(x - past, at - thick / 2, wide + past * 2, thick);
    g.lineWidth = 1.5;
    g.beginPath();
    for (const side of [-1, 1]) { g.moveTo(x - past, at + (side * thick) / 2); g.lineTo(x + wide + past, at + (side * thick) / 2); }
    g.stroke();
    if (!glass.done) return;
    // a hit and a miss have shapes of their own
    const s = 6 * (here ? this.pop.x : 1), mx = many ? b.mid : x + wide + 30, my = many ? this.floor + 22 : at;
    g.lineWidth = 2.5;
    g.beginPath();
    if (glass.hit) { g.moveTo(mx - s, my); g.lineTo(mx - s * 0.2, my + s * 0.8); g.lineTo(mx + s * 1.1, my - s * 0.9); }
    else { g.moveTo(mx - s * 0.8, my - s * 0.8); g.lineTo(mx + s * 0.8, my + s * 0.8); g.moveTo(mx + s * 0.8, my - s * 0.8); g.lineTo(mx - s * 0.8, my + s * 0.8); }
    g.stroke();
    if (!many) { const words = verdict(glass), split = this.w < 420 ? words.split(/ (?=too|line)/) : [words]; split.forEach((t, k) => this.words(t, mx + 14, my + 5 + (k - (split.length - 1) / 2) * 18, { size: 14, weight: 600, align: "left" })); }
  }
}
