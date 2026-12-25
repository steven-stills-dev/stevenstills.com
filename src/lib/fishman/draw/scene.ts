// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
import { Clock, Spring, back, inOut, into, out } from "../play/clock.ts";
import { FISH, SIZES, type Ev, type Fish, type Session } from "../rules/fishing.ts";
import { Liquid, type Ball, type Slab } from "./liquid.ts";
import { ANGLER, SHAPES } from "./shapes.ts";
import { Surface } from "./surface.ts";
import { theme } from "./theme.ts";

export interface Look { shake: boolean; calm: boolean }
type At = { x: number; y: number };

/** Where everything goes, in pixels. The further a cast flies the deeper the bed, and the fish swim between `level` and `bed`. */
export interface Place {
  w: number; h: number;
  /** Width of the angler. Every other size follows it. */
  u: number;
  top: number; deck: number; level: number; bed: number; step: number;
  shore: number; jetty: number; angler: number;
  /** The nearest and furthest cast, and where a fish is close enough to lift out. */
  near: number; far: number; net: number;
}

export function lay(w: number, h: number, box: { x: number; y: number; w: number; h: number }): Place {
  const tall = box.h > box.w * 1.1, end = box.y + box.h;
  const u = Math.max(34, Math.min(108, box.w * (tall ? 0.138 : 0.125), box.h * 0.142));
  const level = box.y + Math.max(box.h * (tall ? 0.36 : 0.42), u * 3);
  const step = Math.max(7, Math.min(22, (end - level) * 0.055));
  const jetty = box.x + Math.max(box.w * 0.2, u * 1.78);
  return {
    w, h, u, top: box.y, level, step, jetty, deck: level - u * 0.55, bed: end - 24 - step * 3,
    shore: jetty - u * 1.6, angler: jetty - u * 0.68, near: jetty + u * (tall ? 0.95 : 1.25), far: w - u * 0.72, net: jetty + u * 0.72,
  };
}

interface Drop { x: number; y: number; vx: number; vy: number; r: number; water: boolean }
/** One of the shapes that swim in the lake until they are hooked. Height is 0 at the bed and 1 at the top. */
interface Swimmer { kind: Fish; x: number; v: number; /** The height it keeps to. */ lane: number; dir: number; turn: number; speed: number; phase: number }
interface Stamp { text: string; sub: string; x: number; y: number; age: number; life: number; size: number }

/** What the picture needs of the reel, part of the way between two steps of the rules. */
interface Fight { zone: number; fish: number; progress: number; span: number; inside: boolean; speed: number; kind: Fish }

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const cache = new Map<string, Path2D>();
const path = (d: string) => { let p = cache.get(d); if (!p) cache.set(d, (p = new Path2D(d))); return p; };
/** Pull of the earth on a drop of water, in pixels a second each second. */
const FALL = 1500;

/** The lake, the angler and the liquid. It reads the session on every frame and answers its events; it never changes it. */
export class Scene {
  clock = new Clock();
  place!: Place;
  look: Look;
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private liquid = new Liquid();
  private surface = new Surface();
  private scale = 1;
  private time = 0;
  private drops: Drop[] = [];
  private beads: number[] = [];
  private stamps: Stamp[] = [];
  private swimmers: Swimmer[];
  private trauma = 0;

  // the angler
  private lean = new Spring(0, 190, 15);
  private squash = new Spring(1, 340, 15);
  private hop = new Spring(0, 260, 17);
  private rod = new Spring(0.95, 150, 14);
  private bend = new Spring(0, 260, 13);
  private hat = new Spring(0, 300, 11);
  private swing = new Spring(0, 60, 3.2);
  private blink = 2;
  private gaze: At = { x: 1, y: 0 };

  // the float, the fish on the hook and the liquid round it
  private float: At = { x: 0, y: 0 };
  private flight: { from: At; to: At; t: number; /** When the float left the rod, in seconds. */ off: number } | null = null;
  private dip = new Spring(0, 420, 15);
  private mark = new Spring(0, 420, 17);
  private fill = new Spring(1, 200, 26);
  private pour = new Spring(0, 170, 17);
  private turned = new Spring(1, 210, 22);
  private tilt = new Spring(0, 90, 13);
  /** Height of the bulge in the zone's sides. It lags behind the zone and swings past it, so the zone moves like liquid. */
  private jelly = new Spring(0, 130, 9);
  private trail: { x: number; y: number; r: number }[] = [];
  /** The dive from the float to the bed: 0 on the float, 1 where the reel begins. */
  dive = 1;
  private hooked: At = { x: 0, y: 0 };
  /** A fish out of the water, on its way up to the angler or back to the lake. */
  private prize: { kind: Fish; from: At; t: number; home: boolean; /** Is it still in the water? */ wet: boolean } | null = null;
  /** The zone as it was last drawn, so it can burst where it stood. */
  private last: Slab | null = null;
  private before: Fight | null = null;
  private dripped = 0;

  constructor(canvas: HTMLCanvasElement, look: Look) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.look = look;
    // each keeps to a height of its own, so their shapes stay apart
    const lanes = [0.06, 0.38, 0.66, 0.94, 0.14, 0.46, 0.8, 0.28, 0.93, 0.63];
    this.swimmers = FISH.map((kind, i) => ({ kind, x: -1, v: lanes[i], lane: lanes[i], dir: i % 2 ? 1 : -1, turn: 1, speed: 0.14 + (i % 3) * 0.06, phase: i * 1.7 }));
  }

  resize(w: number, h: number, box: { x: number; y: number; w: number; h: number }): void {
    this.scale = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * this.scale);
    this.canvas.height = Math.round(h * this.scale);
    this.place = lay(w, h, box);
    this.liquid.resize(w, h, this.scale);
    this.surface.resize(w);
    for (const s of this.swimmers) { const [a, b] = this.range(s.kind.size); s.x = s.x < 0 ? mix(a, b, (s.phase * 0.61) % 1) : clamp(s.x, a, b); }
    this.jelly.x = this.jelly.to = this.place.bed;
  }

  // ── places ─────────────────────────────────────────────────

  /** Where a cast of this power lands. */
  reach(power: number): number { return mix(this.place.near, this.place.far, power); }

  /** The stretch of water a size of fish calls home. */
  private range(size: number): [number, number] {
    const [a, b] = [[-0.08, 0.32], [0.3, 0.6], [0.6, 0.86], [0.84, 0.97]][size];
    return [this.reach(a), this.reach(b)];
  }

  /** Width and height a fish is drawn at, kept small enough to move inside the water. */
  size(kind: Fish): { k: number; w: number; h: number } {
    const s = SHAPES[kind.id], { u, bed, level } = this.place;
    const k = (u * s.scale * Math.min(1, ((bed - level) * 0.3) / (u * s.scale * s.tall / 100))) / 100;
    return { k, w: (s.wide[1] - s.wide[0]) * k, h: s.tall * k };
  }

  /** The height of a fish's middle. Its whole body stays between the bed and the top of the water. */
  private deep(v: number, tall: number): number { const { bed, level } = this.place; return bed - tall / 2 - v * (bed - level - tall); }

  /** How far out a fish on the hook is: its tail still showing at the edge at 0, at the net at 1. A quarter of the way in is where it took the bait, or as near to that as leaves it room to run. */
  private out(progress: number, half: number): number {
    const { w, jetty, u } = this.place, net = Math.max(this.place.net, jetty + half + 4), gone = w + half - u * 0.55;
    const start = Math.min(w * 0.87, w - half - 8, Math.max(this.hooked.x, net + (w - net) * 0.5));
    return progress >= 0.25 ? mix(start, net, (progress - 0.25) / 0.75) : mix(gone, start, progress / 0.25);
  }

  // ── time ───────────────────────────────────────────────────

  /** Move the picture on and say how much game time passed, in milliseconds. */
  step(real: number, s: Session): number {
    const ms = this.clock.step(real);
    if (!ms) return 0;
    const dt = ms / 1000, { u } = this.place, { calm } = this.look;
    this.time += dt;
    this.trauma = Math.max(0, this.trauma - dt * 1.9);
    this.pose(s);
    for (const p of [this.lean, this.squash, this.hop, this.rod, this.bend, this.hat, this.swing, this.dip, this.mark, this.fill, this.pour, this.turned, this.tilt, this.jelly]) p.step(ms);
    for (const b of this.trail) b.r -= dt * u * 0.13;
    this.trail = this.trail.filter((b) => b.r > 0.8);
    this.surface.swell = calm ? 0 : u * 0.026;
    this.surface.step(ms);
    this.blink = this.blink < -0.12 ? 2 + ((this.time * 7.3) % 3) : this.blink - dt;
    for (const st of this.stamps) st.age += ms;
    this.stamps = this.stamps.filter((st) => st.age < st.life);
    for (const d of this.drops) {
      d.vy += FALL * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.vy > 0 && d.y > this.place.level + this.surface.at(d.x)) { this.surface.poke(d.x, Math.min(260, d.vy * 0.28) * Math.min(1, d.r / 5), d.r * 2.2); d.r = 0; }
    }
    this.drops = this.drops.filter((d) => d.r > 0 && d.y < this.place.h);
    this.beads = this.beads.map((t) => t + dt * 1.9).filter((t) => t < 1);
    if (this.flight) this.flight.t += dt;
    if (this.prize) {
      const p = this.prize, over = p.home ? p.t >= 1 : this.held(p).y > this.place.level;
      p.t += dt / 0.6;
      // the bigger the fish, the harder it comes down on the hat
      if (!p.home && !calm && p.t >= 1 && p.t - dt / 0.6 < 1) { const m = p.kind.size / 3; this.squash.kick(-3 - m * 5); this.hat.kick(-2 - m * 5); this.shake(0.12 + m * 0.35); }
      // it breaks the surface on the way out, and again on the way home
      if (!p.home && p.wet && !over) { p.wet = false; this.splash(this.held(p).x, 0.5 + (p.kind.size / 3) * 0.4); }
      if (over && p.home) { this.splash(this.held(p).x, 0.45); this.prize = null; }
    }
    this.dive = Math.min(1, this.dive + dt / 0.45);
    this.swim(dt, s);
    return ms;
  }

  /** Where each spring heads in each state. The angler's body tells you what is going on before any words do. */
  private pose(s: Session): void {
    const { lean, squash, rod, bend, hop, hat } = this, r = s.reel;
    [lean.to, squash.to, rod.to, bend.to, hop.to, hat.to] = [0, 1, 0.95, 0, 0, 0];
    this.pour.to = 0;
    if (s.state === "charge") [lean.to, squash.to, rod.to, bend.to] = [-0.06 - s.power * 0.16, 1 - s.power * 0.17, 1.1 + s.power * 0.6, -0.1 - s.power * 0.35];
    if (s.state === "fly") [lean.to, rod.to] = [0.1, 0.6];
    if (s.state === "wait") [rod.to, bend.to] = [0.8, 0.05];
    if (s.state === "bite") [rod.to, bend.to, lean.to] = [0.72, 0.55, 0.07];
    if (s.state === "reel" && r) {
      const pull = this.down ? 1 : 0;
      [lean.to, rod.to, squash.to] = [-0.06 - pull * 0.17, r.inside ? 0.85 + pull * 0.42 : 0.72 + pull * 0.24, 1 - pull * 0.05];
      bend.to = r.inside ? 0.32 + r.kind.size * 0.14 + pull * 0.3 : 0.16;
      this.pour.to = this.dive > 0.35 ? 1 : 0;
      this.fill.to = r.inside ? 1 : 0.08;
      this.turned.to = r.inside ? 1 : -1;
      // it noses the way it is going, which is the one hint of where it will be
      this.tilt.to = clamp(r.fishV * 0.5, -0.24, 0.24) / (1 + r.kind.size * 0.3);
    }
    if (s.state === "caught") [rod.to, hat.to, squash.to] = [1.35, 0.08, this.prize && this.prize.t >= 1 ? 1 - this.prize.kind.size * 0.047 : 1];
    if (s.state === "lost") [squash.to, rod.to, hat.to, lean.to] = [0.84, 0.55, -0.1, 0.05];
    this.dip.to = s.state === "bite" ? 1 : 0;
    this.mark.to = s.state === "bite" ? 1 : 0;
  }
  /** Is the button down? The game says so on each step. */
  down = false;

  /** The other fish go about their day, and the one that is coming swims over in time for its bite. */
  private swim(dt: number, s: Session): void {
    for (const f of this.swimmers) {
      f.phase += dt * 2;
      const [a, b] = this.range(f.kind.size), mine = f.kind === s.kind;
      if (mine && (s.state === "wait" || s.state === "bite")) {
        // it eases in, hangs back, and darts at the float on each nibble
        const left = Math.max(0.05, s.biteAt - s.clock), tall = this.size(f.kind).h, { bed, level, u } = this.place;
        const gap = u * (0.55 + 0.35 * Math.min(1, left)) * (1 - Math.max(0, this.dip.x)), to = this.float.x + gap;
        const near = Math.min(1, dt * (s.state === "bite" ? 14 : 2.4 / Math.max(0.3, left)));
        f.dir = to - f.x > u * 0.15 ? 1 : -1;
        f.x += (to - f.x) * near;
        f.v += (clamp((bed - tall / 2 - (level + u * 0.75)) / (bed - level - tall), 0, 1) - f.v) * near;
      } else {
        f.x += f.dir * f.speed * this.place.u * dt * (this.look.calm ? 0.4 : 1);
        if (f.x < a) f.dir = 1;
        if (f.x > b) f.dir = -1;
        f.v += (f.lane + Math.sin(f.phase * 0.3) * 0.05 - f.v) * Math.min(1, dt * 0.8);
      }
      f.turn += (f.dir - f.turn) * Math.min(1, dt * 7);
    }
  }

  // ── events ─────────────────────────────────────────────────

  /** Answer something the rules just said. The louder the moment, the bigger the answer. */
  on(ev: Ev, s: Session): void {
    const { u, level } = this.place, { calm } = this.look, x = this.float.x;
    if (ev === "ready" && this.prize) this.prize = { kind: this.prize.kind, from: this.above(this.prize.kind), t: 0, home: true, wet: false };
    if (ev === "ready" || ev === "early") this.flight = { from: { ...this.float }, to: { x: 0, y: 0 }, t: 0, off: 0 };
    if (ev === "early") { this.splash(x, 0.12); this.bend.kick(4); }
    if (ev === "charge") this.flight = null;
    if (ev === "cast") {
      this.flight = { from: { ...this.float }, to: { x: this.reach(s.power), y: level }, t: 0, off: 0 };
      this.lean.kick(calm ? 0 : 3 + s.power * 3);
      this.squash.kick(calm ? 0 : 3 + s.power * 3);
      this.bend.kick(-6);
      this.hat.kick(calm ? 0 : -3 * s.power);
    }
    if (ev === "land") { this.flight = null; this.splash(this.reach(s.power), 0.22 + s.power * 0.16); }
    if (ev === "nibble") { this.dip.kick(9); this.bend.kick(2.2); this.surface.poke(x, 70, u * 0.3); }
    if (ev === "bite") { this.splash(x, 0.3); this.squash.kick(calm ? 0 : 4); this.hat.kick(calm ? 0 : 4); }
    if (ev === "hooked") {
      this.hooked = { x, y: level + u * 0.5 };
      this.dive = 0;
      this.before = null;
      this.fill.x = this.fill.to = 1;
      this.turned.x = -1;
      this.splash(x, 0.5);
      this.shake(0.4);
      this.clock.freeze(calm ? 0 : 70);
    }
    if (ev === "missed") { this.stamp("Missed", "It took the bait", x, level - u * 1.1); this.splash(x, 0.2); }
    if (ev === "lost") { this.stamp("Got away", "It slipped out of the liquid", this.place.w - u * 1.9, level - u * 1.1); this.bend.kick(-7); this.splash(this.place.w - u * 0.7, 0.35); }
    if (ev === "caught") {
      const f = s.kind!, weight = f.size / 3;
      this.prize = { kind: f, from: { x: this.out(1, this.size(f).w / 2 + u * 0.24), y: this.deep(s.reel!.fish, this.size(f).h) }, t: 0, home: false, wet: true };
      if (!calm) this.burst(f.size);
      this.shake(0.35 + weight * 0.5);
      this.clock.freeze(calm ? 0 : 50 + weight * 90);
      if (!calm) { this.hop.kick(5 + weight * 2); this.squash.kick(4); }
      this.beads = [];
    }
  }

  stamp(text: string, sub: string, x: number, y: number, size = 30, life = 1500): void {
    this.stamps.push({ text, sub, x, y, age: 0, life, size: size * Math.max(0.72, this.place.u / 98) });
  }

  private shake(t: number): void {
    if (this.look.shake && !this.look.calm) this.trauma = Math.min(1, this.trauma + t);
  }

  /** Throw water up from the surface. Heft runs from 0, a float landing, to 1, a whale leaving. */
  private splash(x: number, heft: number): void {
    const { u, level } = this.place, { calm } = this.look, size = u / 98;
    this.surface.poke(x, (calm ? 60 : 160 + heft * 620) * size, u * (0.16 + heft * 0.5));
    if (calm) return;
    for (let i = 0, n = Math.round(5 + heft * 26); i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * (1.1 + heft * 0.7), v = (230 + Math.random() * (180 + heft * 620)) * Math.sqrt(size);
      this.drops.push({ x: x + (Math.random() - 0.5) * u * heft, y: level - 3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (2.4 + Math.random() * (3 + heft * 6)) * Math.max(0.7, size), water: true });
    }
  }

  /** The zone breaks into drops that leap out of the lake with the fish. */
  private burst(size: number): void {
    const z = this.last, { u } = this.place;
    if (!z) return;
    for (let i = 0; i < 12 + size * 5; i++) {
      const a = Math.random() * 2 - 1, b = Math.random() * 2 - 1;
      this.drops.push({ x: z.x + a * z.w * 0.8, y: z.y + b * z.h * 0.8, vx: a * u * 2.2 - u * 0.4, vy: -Math.sqrt(2 * FALL * (z.y - this.place.level + u * (0.3 + Math.random() * 1.5))), r: u * (0.05 + Math.random() * 0.13), water: false });
    }
  }

  // ── the picture ────────────────────────────────────────────

  /** `part` is how far time has run past the last step of the rules, from 0 to 1. */
  draw(s: Session, part = 1): void {
    const { ctx: c, place: P, scale } = this, lw = 2;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, P.w, P.h);
    const shake = this.trauma ** 2 * P.u * 0.16;
    c.translate(shake * Math.sin(this.time * 71), shake * Math.sin(this.time * 53 + 1) * 0.7);
    c.lineJoin = c.lineCap = "round";

    const body = this.stance(), hand = body.transformPoint({ x: 48, y: -20 });
    const rod = this.bow(hand), fight = this.fight(s, part);
    this.bob(s, rod.tip, part);
    const balls: Ball[] = this.drops.map((d) => ({ x: d.x, y: d.y, r: d.r, water: d.water })), slabs: Slab[] = [];
    if (s.state === "charge") this.meter(s, balls);
    const caught = fight && this.zone(fight, slabs, balls, rod.tip);
    this.liquid.paint(c, balls, slabs, this.surface, P.level, P.bed + P.step * 3, lw);
    // a shake must not show the sky past the ends of the lake
    if (shake) { c.fillStyle = theme.water; c.fillRect(-20, P.level + 4, 21, P.h); c.fillRect(P.w - 1, P.level + 4, 21, P.h); }

    this.shadows(s, slabs[0]);
    this.land(s, lw);
    this.angler(body, s, lw);
    this.tackle(s, rod, hand, caught, lw);
    if (caught) this.fish(fight.kind, caught.x, caught.y, this.turned.x, this.tilt.x, 1, lw);
    this.flying(lw);
    this.signs(s, lw);
  }

  private put(d: string, m: DOMMatrix, fill: string, lw: number, line = theme.line): void {
    const p = new Path2D(), { ctx: c } = this;
    p.addPath(path(d), m);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (!lw) return;
    c.strokeStyle = line;
    c.lineWidth = lw;
    c.stroke(p);
  }

  /** Draw one fish. `way` runs from 1, facing the rod, to -1, facing away. */
  private fish(kind: Fish, x: number, y: number, way: number, tilt: number, k: number, lw: number, fill = theme.fish): void {
    const s = SHAPES[kind.id], z = this.size(kind).k * k, beat = this.beat(kind), m = this.pin(kind, x, y, way, tilt, k), t = m.translate(s.hinge, 0).scale(1 + beat * 0.12, 1 - beat * 0.08).translate(-s.hinge, 0);
    // a shadow is one shape, so its tail and body don't darken each other
    if (!lw) { const p = new Path2D(); if (s.tail) p.addPath(path(s.tail), t); p.addPath(path(s.body), m); this.ctx.fillStyle = fill; this.ctx.fill(p); return; }
    if (s.tail) this.put(s.tail, t, fill, lw);
    this.put(s.body, m, fill, lw);
    if (s.marks) this.put(s.marks, m, "", lw);
    const e = m.transformPoint({ x: s.eye[0], y: s.eye[1] });
    this.dot(e.x, e.y, Math.max(1.8, 4.6 * z), theme.line);
  }

  private beat(kind: Fish): number { return this.look.calm ? 0 : Math.sin(this.time * (9 - kind.size * 1.6) + kind.hard); }
  /** Where a fish's outline goes when its middle is at x and y. */
  private pin(kind: Fish, x: number, y: number, way: number, tilt: number, k: number): DOMMatrix {
    const { wide } = SHAPES[kind.id], z = this.size(kind).k * k;
    return new DOMMatrix().translate(x, y).scale(Math.sign(way || 1) * Math.max(0.12, Math.abs(way)) * z, z).rotate((tilt * 180) / Math.PI + this.beat(kind) * 1.5).translate(-(wide[0] + wide[1]) / 2, 0);
  }
  /** The end of the line, however the fish is turned. */
  private mouth(kind: Fish, x: number, y: number, way: number, tilt: number, k: number): At { const [mx, my] = SHAPES[kind.id].mouth, p = this.pin(kind, x, y, way, tilt, k).transformPoint({ x: mx, y: my }); return { x: p.x, y: p.y }; }

  private dot(x: number, y: number, r: number, fill: string): void {
    const { ctx: c } = this;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fillStyle = fill;
    c.fill();
  }

  /** The reel, eased between the last two steps so it glides on a fast screen. */
  private fight(s: Session, part: number): Fight | null {
    if (s.state !== "reel" || !s.reel) { this.before = null; return null; }
    const r = s.reel, a = this.before ?? r, now = { zone: r.zone, fish: r.fish, progress: r.progress };
    return { zone: mix(a.zone, now.zone, part), fish: mix(a.fish, now.fish, part), progress: mix(a.progress, now.progress, part), span: r.span, inside: r.inside, speed: r.zoneV, kind: r.kind };
  }
  /** Remember the reel as it was before the next step of the rules. */
  keep(s: Session): void {
    const r = s.reel;
    this.before = s.state === "reel" && r ? { zone: r.zone, fish: r.fish, progress: r.progress, span: r.span, inside: r.inside, speed: r.zoneV, kind: r.kind } : null;
  }

  /** The catch zone round the fish: a slab of your liquid whose edges are exactly the rules', so the whole fish inside it means it is coming in. */
  private zone(f: Fight, slabs: Slab[], balls: Ball[], tip: At): At {
    const { u, bed, level } = this.place, { w, h } = this.size(f.kind), range = bed - level - h;
    const half = w / 2 + u * 0.24, t = inOut(Math.min(1, this.dive * (this.look.calm ? 2.25 : 1)));
    const x = mix(this.hooked.x, this.out(f.progress, half), t), y = mix(this.hooked.y, this.deep(f.fish, h), t);
    const top = bed - h - (f.zone + f.span) * range, end = bed - f.zone * range, grow = Math.max(0, this.pour.x);
    // moving fast it draws in at the sides, as a falling drop does
    const thin = 1 - Math.min(0.16, Math.abs(f.speed) * 0.07) * (this.look.calm ? 0 : 1);
    const wide = half * grow * thin, middle = (top + end) / 2, solid = clamp(this.fill.x, 0, 1);
    this.last = { x, y: middle, w: wide, h: ((end - top) / 2) * Math.min(1, grow), fill: solid };
    if (grow > 0.02) slabs.push(this.last);
    this.jelly.to = middle;
    if (!this.look.calm && grow > 0.6) {
      // the bulge is one size and slides in and out of the sides, so it never appears from nowhere
      const wet = top + (end - top) * Math.max(0, 1 - 1.05 * solid), behind = this.jelly.x - middle, r = Math.min((end - wet) * 0.3, wide * 0.5), out = Math.min(1, Math.abs(behind) / (u * 0.16)) * clamp((solid - 0.3) / 0.5, 0, 1), at = clamp(middle + behind * 2.2, wet + r * 0.9, end - r * 0.9);
      if (out > 0.02) for (const side of [-1, 1]) balls.push({ x: x + side * (wide - r * (1.9 - 1.25 * out)), y: at, r, water: false });
      // moving fast it leaves drops behind, as anything pulled through water does
      if (solid > 0.5 && Math.abs(f.speed) > 0.45 && this.time - this.dripped > 0.05) {
        this.dripped = this.time;
        this.trail.push({ x: x + (Math.random() * 2 - 1) * wide * 0.8, y: f.speed > 0 ? end - 2 : top + 2, r: u * (0.05 + Math.random() * 0.04) });
      }
    }
    for (const b of this.trail) balls.push({ ...b, water: false });
    if (f.inside && this.dive === 1 && !this.look.calm) {
      if (!this.beads.length || this.beads[this.beads.length - 1] > 0.24) this.beads.push(0);
      const from = { x: x - w * 0.42, y: Math.max(top, y - h * 0.3) };
      for (const b of this.beads) balls.push({ x: mix(from.x, tip.x, b), y: mix(from.y, tip.y, b), r: u * 0.075 * (1 - b * 0.55), water: false });
    } else this.beads = [];
    return { x, y };
  }

  /** The power meter is a stream of your liquid along the top of the lake, out to where the float would land. */
  private meter(s: Session, balls: Ball[]): void {
    const { u, jetty, level } = this.place, x = this.reach(s.power), r = Math.max(5, u * 0.075);
    for (let at = jetty + u * 0.35; at < x; at += r * 0.9) balls.push({ x: at, y: level + this.surface.at(at), r, water: false });
    balls.push({ x, y: level - u * 0.07 + this.surface.at(x), r: u * 0.17, water: false });
  }

  /** Shapes in the water, darker than it, so a player can see where each size lives and what is coming. */
  private shadows(s: Session, zone?: Slab): void {
    const { ctx: c, place: P, surface } = this, busy = s.state === "reel" || this.drops.some((d) => !d.water), due = s.state === "wait" || s.state === "bite";
    c.save();
    // nothing of them shows above the water
    c.beginPath();
    c.moveTo(-9, P.h + 9);
    surface.top.forEach((y, i) => c.lineTo(i * surface.gap, P.level + y));
    c.lineTo(P.w + 9, P.h + 9);
    c.clip();
    // nothing but the fish on the hook shows inside the zone
    if (zone) { c.beginPath(); c.rect(-9, -9, P.w + 18, P.h + 18); c.roundRect(zone.x - zone.w, zone.y - zone.h, zone.w * 2, zone.h * 2, 12); c.clip("evenodd"); }
    for (const f of this.swimmers) {
      const mine = f.kind === s.kind;
      if ((mine && s.state === "reel") || this.prize?.kind === f.kind) continue;
      const { h } = this.size(f.kind);
      c.globalAlpha = busy ? 0.12 : due ? (mine ? 0.6 : 0.16) : 0.3;
      this.fish(f.kind, f.x, Math.max(this.deep(f.v, h) + Math.sin(f.phase) * 3, P.level + surface.at(f.x) + h * 0.43 + 4), -f.turn, 0, 0.86, 0, theme.hat);
    }
    c.restore();
  }

  /** The bank, the jetty and four steps down, each as deep as the fish that live over it are big. */
  private land(s: Session, lw: number): void {
    const { ctx: c, place: { w, h, u, deck, bed, step, shore, jetty } } = this;
    const edge = [0.3, 0.6, 0.88].map((p) => this.reach(p)), plank = u * 0.17;
    c.strokeStyle = theme.line;
    c.lineWidth = lw;
    c.fillStyle = theme.land;
    for (const x of [shore + u * 0.55, jetty - u * 0.24]) { c.beginPath(); c.rect(x - u * 0.06, deck + plank, u * 0.12, bed - deck - plank + 4); c.fill(); c.stroke(); }
    c.beginPath();
    c.moveTo(-9, h + 9);
    c.lineTo(-9, deck + plank);
    c.lineTo(shore, deck + plank);
    c.lineTo(shore, bed);
    edge.forEach((x, i) => { c.lineTo(x, bed + i * step); c.lineTo(x, bed + (i + 1) * step); });
    c.lineTo(w + 9, bed + 3 * step);
    c.lineTo(w + 9, h + 9);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.rect(-9, deck, jetty + 9, plank);
    c.fill();
    c.stroke();
    // the size of fish that starts to bite at each step
    const now = s.state === "charge" ? edge.filter((x) => this.reach(s.power) >= x).length : -1;
    const from = [jetty + u * 0.2, ...edge], to = [...edge, w - 6], size = Math.max(12, Math.min(15, u * 0.17));
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.fillStyle = theme.dark;
    SIZES.forEach((name, i) => {
      const px = i === now ? size * 1.16 : size;
      c.font = `600 ${px}px Geist, system-ui, sans-serif`;
      // every size that can bite from here stays lit
      c.globalAlpha = now >= 0 && i > now ? 0.7 : 1;
      // a word wider than its step runs back under the one before
      c.fillText(name, Math.min((from[i] + to[i]) / 2, to[i] - 5 - c.measureText(name).width / 2), bed + i * step + size + 4);
    });
    c.globalAlpha = 1;
  }

  // ── the angler ─────────────────────────────────────────────

  private stance(): DOMMatrix {
    const { angler, deck, u } = this.place, q = clamp(this.squash.x, 0.6, 1.4), rest = this.look.calm ? 0 : Math.sin(this.time * 2.1) * 0.008;
    return new DOMMatrix().translate(angler, deck - Math.max(0, this.hop.x) * u).rotate((this.lean.x * 180) / Math.PI).scale((u / 100) * (1 / Math.sqrt(q)), (u / 100) * (q + rest));
  }

  private angler(m: DOMMatrix, s: Session, lw: number): void {
    const { u } = this.place, look = { x: this.float.x, y: this.float.y }, head = m.transformPoint({ x: 14, y: -70 });
    if (s.state === "caught" && this.prize) look.y = head.y - u * 2;
    const d = Math.hypot(look.x - head.x, look.y - head.y) || 1;
    this.gaze.x += ((look.x - head.x) / d - this.gaze.x) * 0.16;
    this.gaze.y += ((look.y - head.y) / d - this.gaze.y) * 0.16;
    const wag = this.look.calm ? 0 : Math.sin(this.time * (s.state === "reel" ? 11 : 3)) * (s.state === "reel" ? 13 : 6);
    this.put(ANGLER.tail, m.translate(-46, -26).rotate(wag).translate(46, 26), theme.body, lw);
    this.put(ANGLER.body, m, theme.body, lw);
    const shut = this.blink < 0 || (s.state === "lost" && s.clock < 1.2);
    for (const x of [2, 32]) {
      const e = m.transformPoint({ x: x + this.gaze.x * 7, y: -72 + this.gaze.y * 7 });
      if (shut) { const { ctx: c } = this; c.beginPath(); c.moveTo(e.x - u * 0.06, e.y); c.lineTo(e.x + u * 0.06, e.y); c.strokeStyle = theme.line; c.lineWidth = lw * 1.3; c.stroke(); } else this.dot(e.x, e.y, u * 0.062, theme.line);
    }
    this.put(ANGLER.moustache, m.translate(20, -42).rotate(this.hat.x * 30).translate(-20, 42), theme.hat, 0);
    const cap = m.translate(0, -100 - Math.max(0, -this.squash.v * 1.2)).rotate(-this.hat.x * 57).translate(0, 100);
    this.put(ANGLER.hat, cap, theme.hat, lw);
    this.put(ANGLER.brim, cap, theme.hat, lw);
  }

  /** The rod is one curve. The harder something pulls, the more its tip follows. */
  private bow(hand: At): { mid: At; tip: At } {
    const len = this.place.u * 2.1, a = this.rod.x - this.lean.x, b = a - this.bend.x * 1.25;
    const mid = { x: hand.x + Math.cos(a) * len * 0.55, y: hand.y - Math.sin(a) * len * 0.55 };
    return { mid, tip: { x: mid.x + Math.cos(b) * len * 0.5, y: mid.y - Math.sin(b) * len * 0.5 } };
  }

  /** Move the float: hanging from the rod, through the air, or on the water. */
  private bob(s: Session, tip: At, part: number): void {
    const { u, level } = this.place, hang = { x: tip.x + Math.sin(this.swing.x) * u * 0.6, y: tip.y + Math.cos(this.swing.x) * u * 0.6 };
    this.swing.to = 0;
    const f = this.flight;
    if (s.state === "fly" && f) {
      const now = s.clock + (part - 1) / 60;
      // it hangs from the rod until the rod has come far enough round to throw it
      if (!f.off && this.rod.x > Math.PI / 4 && now < 0.2) { this.float = { x: tip.x - u * 0.12, y: tip.y + u * 0.3 }; f.from = { ...this.float }; return; }
      f.off ||= Math.max(0.001, now);
      const t = clamp((now - f.off) / (s.t.flyTime - f.off), 0, 1), lift = Math.max(u * 0.25, Math.min((f.to.x - f.from.x) * 0.3, f.from.y - this.place.top - u * 0.1));
      this.float = { x: mix(f.from.x, f.to.x, t), y: mix(f.from.y, f.to.y, t * t) - Math.sin(t * Math.PI) * lift };
    } else if (s.state === "wait" || s.state === "bite" || (s.state === "lost" && s.last!.why === "missed")) {
      this.float = { x: this.reach(s.power), y: 0 };
      this.float.y = level + this.surface.at(this.float.x) + this.dip.x * u * 0.42;
    } else if (f) {
      // reeled back in with nothing on it
      const t = out(clamp(f.t / 0.4, 0, 1));
      this.float = { x: mix(f.from.x, hang.x, t), y: mix(f.from.y, hang.y, t) - Math.sin(t * Math.PI) * u * 0.5 };
      if (t >= 1) this.flight = null;
    } else this.float = hang;
  }

  private tackle(s: Session, rod: { mid: At; tip: At }, hand: At, hook: At | null | undefined, lw: number): void {
    const { ctx: c, place: { u, level } } = this, { tip, mid } = rod;
    // pale against a dark sky, dark against the water
    const string = c.createLinearGradient(0, level - 1, 0, level + 1);
    string.addColorStop(0, theme.text);
    string.addColorStop(1, theme.line);
    c.strokeStyle = theme.text;
    c.beginPath();
    c.moveTo(hand.x - (mid.x - hand.x) * 0.16, hand.y - (mid.y - hand.y) * 0.16);
    c.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y);
    c.lineWidth = Math.max(3.5, u * 0.055);
    c.stroke();
    this.dot(hand.x, hand.y, u * 0.09, theme.body);
    c.beginPath();
    c.arc(hand.x, hand.y, u * 0.09, 0, 7);
    c.lineWidth = lw;
    c.strokeStyle = theme.line;
    c.stroke();
    let end: At = this.float;
    if (hook && s.reel) end = this.mouth(s.reel.kind, hook.x, hook.y, this.turned.x, this.tilt.x, 1);
    else if (s.state === "caught" && this.prize && this.prize.t < 1) { const p = this.prize, at = this.held(p); end = this.mouth(p.kind, at.x, at.y, 1, Math.sin(p.t * Math.PI) * 0.9, mix(1, this.fit(p.kind), p.t)); }
    else if (s.state === "caught" || (s.state === "lost" && s.last!.why === "lost")) return;
    c.beginPath();
    c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + end.x) / 2, (tip.y + end.y) / 2 + this.sag(s, tip, end) * 2, end.x, end.y);
    c.lineWidth = 1.5;
    c.strokeStyle = string;
    c.stroke();
    if (hook || s.state === "caught") return;
    c.strokeStyle = theme.line;
    // the float: half pale, half vivid, so which way up it is shows
    const r = u * 0.13, { x, y } = this.float;
    this.dot(x, y, r, theme.fish);
    c.beginPath();
    c.arc(x, y, r, Math.PI, 0);
    c.closePath();
    c.fillStyle = theme.yours[1];
    c.fill();
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.moveTo(x - r, y);
    c.lineTo(x + r, y);
    c.lineWidth = lw;
    c.stroke();
  }

  /** How far the line hangs: loose on the way out, while it waits and when the fish slips the liquid, and tight the rest of the time. */
  private sag(s: Session, tip: At, end: At): number {
    const { u } = this.place;
    if (s.state === "reel") return u * 0.75 * (1 - this.fill.x);
    return s.state === "wait" || s.state === "fly" ? Math.min(u * 0.55, Math.hypot(end.x - tip.x, end.y - tip.y) * 0.16) : 0;
  }

  /** How far a caught fish shrinks to fit between the edge of the screen and its card. */
  private fit(kind: Fish): number { const { net, u } = this.place; return Math.min(1, (net + u * 0.4 - 24) / this.size(kind).w); }
  /** Where a caught fish is held up. */
  private above(kind: Fish): At {
    const { angler, deck, u } = this.place, k = this.fit(kind), w = this.size(kind).w * k, h = this.size(kind).h * k;
    return { x: Math.max(angler, w / 2 + 8), y: Math.max(h / 2 + 6, deck - u * 1.52 * Math.min(1, this.squash.x) - Math.max(0, this.hop.x) * u - h / 2) };
  }

  /** Where the caught fish is on its way: straight up out of the water and over to the hat, or in an arc back to the lake. */
  private held(p: NonNullable<Scene["prize"]>): At {
    const { u, level, near } = this.place, t = Math.min(1, p.t), up = this.above(p.kind);
    if (p.home) return { x: mix(p.from.x, near + u * 0.4, t), y: mix(p.from.y, level, into(t) * 0.5 + t * 0.5) - Math.sin(t * Math.PI) * u * 0.7 };
    return { x: mix(p.from.x, up.x, inOut(clamp((t - 0.3) / 0.7, 0, 1))), y: mix(p.from.y, up.y, out(t)) - Math.sin(t * Math.PI) * u * 0.35 };
  }

  private flying(lw: number): void {
    const p = this.prize;
    if (!p) return;
    const { x, y } = this.held(p), t = Math.min(1, p.t);
    this.fish(p.kind, x, y, p.home ? -1 : 1, p.home ? 0.9 * t : Math.sin(t * Math.PI) * 0.9, mix(1, this.fit(p.kind), p.home ? 1 - t : t), lw);
  }

  /** The bite's mark, and words that pop up over the lake. */
  private signs(s: Session, lw: number): void {
    const { ctx: c, place: { u, level, w } } = this, pop = this.mark.x;
    if (pop > 0.03) {
      const x = this.reach(s.power), y = level - u * 0.95, r = u * 0.36 * pop;
      this.dot(x, y, r, theme.yours[1]);
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.strokeStyle = theme.line;
      c.lineWidth = lw;
      c.stroke();
      // the time left runs round it
      if (s.state === "bite" && s.t.hookWindow < 60) { c.beginPath(); c.arc(x, y, r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, 1 - s.clock / s.t.hookWindow)); c.lineWidth = 4; c.strokeStyle = theme.text; c.stroke(); }
      this.words("!", x, y + r * 0.02, r * 1.35, theme.on, "");
    }
    for (const st of this.stamps) {
      const inn = Math.min(1, st.age / 260), gone = clamp((st.life - st.age) / 260, 0, 1), size = st.size * (this.look.calm ? 1 : back(inn));
      c.globalAlpha = gone;
      // whichever line is longer keeps both on the screen
      const small = Math.max(14, st.size * 0.5), wide = (text: string, px: number) => { c.font = `600 ${px}px Geist, system-ui, sans-serif`; return c.measureText(text).width / 2 + 10; };
      const half = Math.max(wide(st.text, st.size), wide(st.sub, small)), x = clamp(st.x, half, w - half);
      this.words(st.text, x, st.y - (1 - gone) * 8, size, theme.text, theme.page);
      if (st.sub) this.words(st.sub, x, st.y + st.size * 0.95, small, theme.text, theme.page);
      c.globalAlpha = 1;
    }
  }

  private words(text: string, x: number, y: number, size: number, fill: string, halo: string): void {
    const { ctx: c } = this;
    c.font = `600 ${size}px Geist, system-ui, sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (halo) { c.strokeStyle = halo; c.lineWidth = 7; c.strokeText(text, x, y); }
    c.fillStyle = fill;
    c.fillText(text, x, y);
  }
}
