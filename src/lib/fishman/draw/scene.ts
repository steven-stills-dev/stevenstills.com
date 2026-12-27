// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
import { Clock, Spring, back, inOut, into, out } from "../play/clock.ts";
import { FISH, type Ev, type Fish, type Session } from "../rules/fishing.ts";
import { Angler, HEAVE } from "./angler.ts";
import { Liquid, type Ball, type Slab } from "./liquid.ts";
import { corner, SHAPES, view, type Turn } from "./shapes.ts";
import { Surface } from "./surface.ts";
import { mix as tint, theme } from "./theme.ts";

export interface Look { shake: boolean; calm: boolean }
type At = { x: number; y: number };

/** Where everything goes, in pixels. The further a cast flies the deeper the bed, and the fish swim between `level` and `bed`. */
export interface Place {
  w: number; h: number;
  /** Width of the angler. Every other size follows it. */
  u: number;
  top: number; deck: number; level: number; bed: number; step: number;
  /** Nothing he holds or throws goes above this. */
  lid: number;
  shore: number; jetty: number; angler: number;
  /** The nearest and furthest cast, and where a fish is close enough to lift out. */
  near: number; far: number; net: number;
}

/** From the water to the tip of his rod at the top of a swing, in his own size. */
const SWING = 4.2;
export function lay(w: number, h: number, box: { x: number; y: number; w: number; h: number }): Place {
  const tall = box.h > box.w * 1.1, end = box.y + box.h;
  // the rod never leaves the screen, and it keeps clear of the site's header or, on a phone, of the casts over his head
  const lid = Math.max(0, box.y - (tall && w <= 760 ? 14 : 70)), sky = box.y + box.h * (tall ? 0.38 : 0.47) - lid;
  const u = Math.max(34, Math.min(108, box.w * (tall ? 0.138 : 0.125), box.h * 0.142, sky / SWING));
  const level = Math.max(box.y + box.h * (tall ? 0.36 : 0.42), box.y + u * 3, lid + u * SWING);
  const step = Math.max(7, Math.min(22, (end - level) * 0.055));
  const jetty = box.x + Math.max(box.w * 0.2, u * 1.78);
  return {
    w, h, u, top: box.y, lid, level, step, jetty, deck: level - u * 0.55, bed: end - 24 - step * 3,
    shore: jetty - u * 1.6, angler: jetty - u * 0.68, near: jetty + u * (tall ? 0.95 : 1.25), far: w - u * 0.72, net: jetty + u * 0.72,
  };
}

interface Drop { x: number; y: number; vx: number; vy: number; r: number; water: boolean }
/** One of the shapes that swim in the lake until they are hooked. Height is 0 at the bed and 1 at the top. */
export interface Swimmer {
  kind: Fish; x: number; v: number; /** The height it keeps to. */ lane: number; dir: number; speed: number; phase: number;
  /** Which way it looks, from 1 for left to -1 for right. */
  turn: Spring;
  /** How each piece behind the first is turned: as the one in front of it was a moment ago. */
  trail: Turn[];
  /** How far it is through a stroke of its tail, and how hard it is swimming, from 0 to 1. */
  stroke: number; effort: number;
  /** How much taller it is than at rest, and where it was a moment ago. */
  stretch: Spring; at: At;
}
/** What turns a fish round. The bigger it is, the longer that takes. */
const turner = (way: number, { size }: Fish) => { const slow = 1 + size * 0.35; return new Spring(way, 60 / slow ** 2, 12.8 / slow); };
/** A fish that faces one way, from 1 for left to -1 for right. The angle moves as evenly as that does, so a turn starts and stops gently. */
const facing = (way: number, up = 0): Turn => ({ round: ((1 - clamp(way, -1, 1)) * Math.PI) / 2, up });
/** The one word the lake says, over the place it is about. */
export interface Word { text: "Hooked" | "Missed" | "And away!"; x: number; age: number; /** How long it stays, in milliseconds. */ stay: number }
const SAID = 1100;

/** What the picture needs of the reel, part of the way between two steps of the rules. */
export interface Fight { zone: number; fish: number; progress: number; span: number; give: number; inside: boolean; speed: number; kind: Fish }

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** How far through its flight home a fish is at the top, and how far the picture can drop to let it go higher. */
export const PEAK = 0.44, RISE = 1.2;
/** Pull of the earth on a drop of water, in pixels a second each second. */
const FALL = 1500;

/** The lake, the angler and the liquid. It reads the session on every frame and answers its events; it never changes it. */
export class Scene {
  clock = new Clock();
  place!: Place;
  look: Look;
  protected ctx: CanvasRenderingContext2D;
  protected canvas: HTMLCanvasElement;
  protected liquid = new Liquid();
  protected surface = new Surface();
  protected scale = 1;
  protected time = 0;
  protected drops: Drop[] = [];
  protected beads: number[] = [];
  protected word: Word | null = null;
  protected swimmers: Swimmer[];
  protected trauma = 0;

  /** The fisherman. A fish that is flat underneath stays on top of his hat. */
  man: Angler = Object.assign(new Angler(), { over: 1.8, further: 0 });
  protected swing = new Spring(0, 60, 3.2);

  // the float, the fish on the hook and the liquid round it
  protected float: At = { x: 0, y: 0 };
  protected flight: { from: At; to: At; t: number; /** When the float left the rod, in seconds. */ off: number } | null = null;
  protected dip = new Spring(0, 420, 15);
  protected mark = new Spring(0, 420, 17);
  protected fill = new Spring(1, 200, 26);
  protected pour = new Spring(0, 170, 17);
  protected turned = new Spring(1, 210, 22);
  protected tilt = new Spring(0, 90, 13);
  /** Height of the bulge in the zone's sides. It lags behind the zone and swings past it, so the zone moves like liquid. */
  protected jelly = new Spring(0, 130, 9);
  protected trail: { x: number; y: number; r: number }[] = [];
  /** The dive from the float to the bed: 0 on the float, 1 where the reel begins. */
  dive = 1;
  protected hooked: At = { x: 0, y: 0 };
  /** A fish out of the water, on its way up to the angler or back to the lake. */
  protected prize: { kind: Fish; from: At; /** 0 as it leaves the water or his hands, 1 at the end. */ t: number; home: boolean; /** Is it still in the water? */ wet: boolean } | null = null;
  /** The furthest the bulge stands out from the zone, in pixels. */
  protected swell = Infinity;
  /** The zone as it was last drawn, so it can burst where it stood. */
  protected last: Slab | null = null;
  protected before: Fight | null = null;
  protected dripped = 0;
  /** How far apart his hands are on a fish, and how far he has to reach over for it. They stay that way when he lets go. */
  protected span: [number, number] = [0, 0];
  /** Where the tip of the rod was when the float last hung from it. */
  protected hung = 0;

  constructor(canvas: HTMLCanvasElement, look: Look, pool = FISH) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.look = look;
    // each keeps to a height of its own, so their shapes stay apart
    const lanes = [0.26, 0.94, 0.8, 0.58, 0.7, 0.06, 0.42, 0.94, 0.22, 0.54];
    this.swimmers = pool.map((kind, i) => ({ kind, x: -1, v: lanes[i], lane: lanes[i], dir: i % 2 ? 1 : -1, speed: 0.14 + (i % 3) * 0.06, phase: i * 1.7, turn: turner(i % 2 ? -1 : 1, kind), trail: [], stroke: i, effort: 0, stretch: new Spring(0, 260, 13), at: { x: 0, y: 0 } }));
  }

  resize(w: number, h: number, box: { x: number; y: number; w: number; h: number }): void {
    this.scale = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * this.scale);
    this.canvas.height = Math.round(h * this.scale);
    this.place = lay(w, h, box);
    this.man.stand(this.place);
    this.liquid.resize(w, h, this.scale);
    this.surface.resize(w);
    for (const s of this.swimmers) { const [a, b] = this.range(s.kind.size); s.x = s.x < 0 ? mix(a, b, (s.phase * 0.61) % 1) : clamp(s.x, a, b); }
    this.jelly.x = this.jelly.to = this.place.bed;
  }

  // ── places ─────────────────────────────────────────────────

  /** Where a cast of this power lands. */
  reach(power: number): number { return mix(this.place.near, this.place.far, power); }

  /** The stretch of water a size of fish calls home. */
  protected range(size: number): [number, number] {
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
  protected deep(v: number, tall: number): number { const { bed, level } = this.place; return bed - tall / 2 - v * (bed - level - tall); }

  /** How far out a fish on the hook is: its tail still showing at the edge at 0, at the net at 1. A quarter of the way in is where it took the bait, or as near to that as leaves it room to run. */
  protected out(progress: number, half: number): number {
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
    this.man.step(ms, s, this.down, calm);
    for (const p of [this.swing, this.dip, this.mark, this.fill, this.pour, this.turned, this.tilt, this.jelly]) p.step(ms);
    for (const b of this.trail) b.r -= dt * u * 0.13;
    this.trail = this.trail.filter((b) => b.r > 0.8);
    this.surface.swell = calm ? 0 : u * 0.026;
    this.surface.step(ms);
    if (this.word && (this.word.age += ms) > this.word.stay) this.word = null;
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
      const p = this.prize, air = s.t.homeTime - HEAVE, on = dt / (p.home ? air : this.climb(p.kind)), m = p.kind.size / 3;
      // on its way home its nose goes in first
      const under = this.held(p).y - (p.home ? Math.sin(this.nose(p)) * this.size(p.kind).w * 0.45 : 0) > this.place.level;
      p.t += on;
      // it stays in his hands until they have swung it round
      if (p.home && p.t < 0) p.from = this.above(p.kind, this.way(p));
      // the word waits for the fish to come down on it
      if (p.home && p.t >= 0 && p.t - on < 0) this.word = { text: "And away!", x: this.home(p.kind), age: 0, stay: air * 1000 + 350 };
      // the bigger the fish, the harder it comes down
      if (!p.home && !calm && p.t >= 1 && p.t - on < 1) { this.man.catch(m); this.shake(0.12 + m * 0.35); }
      // it breaks the surface on the way out, and again on the way home
      if (p.wet !== under) { p.wet = under; this.splash(this.held(p).x, under ? 0.4 + m * 0.5 : 0.5 + m * 0.4); if (under) this.shake(m * 0.4); }
      // and there it is again, a shadow on its way home
      if (p.home && p.t >= 1) { Object.assign(this.one(p.kind), { x: this.home(p.kind), v: 1, dir: 1, turn: turner(-1, p.kind), trail: [] }); this.prize = null; }
    }
    this.dive = Math.min(1, this.dive + dt / 0.45);
    this.swim(dt, s);
    return ms;
  }

  /** Seconds a catch takes from the water to his hands. */
  protected climb(_: Fish): number { return 0.6; }

  /** Where each spring heads in each state. */
  protected pose(s: Session): void {
    const r = s.reel;
    this.pour.to = 0;
    if (s.state === "reel" && r) {
      this.pour.to = this.dive > 0.35 ? 1 : 0;
      this.fill.to = r.inside ? 1 : 0.08;
      this.turned.to = r.inside ? 1 : -1;
      // it noses the way it is going, which is the one hint of where it will be
      this.tilt.to = clamp(r.fishV * 0.5, -0.24, 0.24) / (1 + r.kind.size * 0.3);
    }
    this.dip.to = this.mark.to = s.state === "bite" ? 1 : 0;
  }
  /** Is the button down? The game says so on each step. */
  down = false;

  /** The other fish go about their day, and the one that is coming swims over in time for its bite. */
  protected swim(dt: number, s: Session): void {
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
      f.turn.to = -f.dir;
      f.turn.step(dt * 1000);
      this.drag(f, dt, s);
    }
  }

  /** The front of a fish goes first and each piece behind it follows a little late. It beats its tail as hard as it works, and stretches the way it goes. */
  private drag(f: Swimmer, dt: number, s: Session): void {
    const { kind, trail, stretch } = f, { calm } = this.look, p = this.prize?.kind === kind ? this.prize : null, r = !p && kind === s.kind && s.state === "reel" ? s.reel : null;
    let last = p ? facing(this.way(p), this.leant(p)) : r ? facing(this.turned.x, this.tilt.x) : facing(f.turn.x);
    for (let i = 0; i < SHAPES[kind.id].parts.length - 1; i++) {
      const t = (trail[i] ??= { ...last }), near = calm ? 1 : 1 - Math.exp((-dt * 22) / (1 + kind.size * 0.4));
      t.round += (last.round - t.round) * near;
      t.up += (last.up - t.up) * near;
      last = t;
    }
    const at = p ? this.held(p) : { x: f.x, y: this.deep(r ? r.fish : f.v, this.size(kind).h) }, [across, up] = [at.x - f.at.x, at.y - f.at.y].map((d) => Math.abs(d) / (dt * this.place.u));
    f.at = at;
    // it kicks to turn round, swims for its life once it is out of the liquid, and tires in his hands
    const hard = p ? (p.home ? 0.8 : clamp(1.3 - p.t * 0.5, 0, 1)) : r ? (r.inside ? clamp(up * 0.3, 0.35, 1) : 1) : clamp((across + up) * 0.3 + Math.abs(f.turn.v) * 0.12, 0, 1);
    f.effort += (hard - f.effort) * Math.min(1, dt * 6);
    // the bigger it is, the slower it swims
    f.stroke += dt * (9 - kind.size * 1.6) * (0.4 + f.effort * 1.6);
    stretch.to = calm ? 0 : clamp((up - across) * 0.02, -0.07, 0.07);
    stretch.step(dt * 1000);
  }
  protected one(kind: Fish): Swimmer { return this.swimmers.find((f) => f.kind.id === kind.id)!; }

  // ── events ─────────────────────────────────────────────────

  /** Answer something the rules just said. The louder the moment, the bigger the answer. */
  on(ev: Ev, s: Session): void {
    const { u, level } = this.place, { calm } = this.look, x = this.float.x;
    this.man.on(ev, s, calm);
    if (ev === "hooked" || ev === "missed" || ev === "early" || ev === "lost") this.word = { text: ev === "hooked" ? "Hooked" : "Missed", x: ev === "lost" ? this.place.w : x, age: 0, stay: SAID };
    // the next swing clears it away
    if (ev === "charge" && this.word) this.word.age = Math.max(this.word.age, this.word.stay - 160);
    if (ev === "home") {
      const kind = s.kind!;
      this.man.room = clamp((this.man.palms().x + this.grip(kind)[0] - this.size(kind).w / 2 - 8) / (u * 0.5), 0, 1);
      this.prize = { kind, from: this.above(kind), t: -HEAVE / (s.t.homeTime - HEAVE), home: true, wet: false };
    }
    if (ev === "early" || (ev === "ready" && s.last?.why === "missed")) this.flight = { from: { ...this.float }, to: { x: 0, y: 0 }, t: 0, off: 0 };
    if (ev === "early") this.splash(x, 0.12);
    if (ev === "charge") this.flight = null;
    if (ev === "cast") this.flight = { from: { ...this.float }, to: { x: this.reach(s.power), y: level }, t: 0, off: 0 };
    if (ev === "land") { this.flight = null; this.splash(this.reach(s.power), 0.22 + s.power * 0.16); }
    if (ev === "nibble") { this.dip.kick(9); this.surface.poke(x, 70, u * 0.3); }
    if (ev === "bite") this.splash(x, 0.3);
    if (ev === "hooked") {
      this.hooked = { x, y: level + u * 0.5 };
      this.dive = 0;
      this.before = null;
      this.fill.x = this.fill.to = 1;
      // it flinches, and pulls away from the way it faced in the water. A big one takes longer to turn
      const slow = 1 + s.kind!.size * 0.25;
      this.turned = new Spring(this.one(s.kind!).turn.x, 210 / slow ** 2, 22 / slow);
      if (!calm) this.turned.kick(-12);
      this.splash(x, 0.5);
      this.shake(0.4);
      this.clock.freeze(calm ? 0 : 70);
    }
    if (ev === "missed") this.splash(x, 0.2);
    if (ev === "lost") {
      this.splash(this.place.w - u * 0.7, 0.35);
      // it left by the edge, so that is where it comes back from
      Object.assign(this.one(s.kind!), { x: this.place.w + this.size(s.kind!).w, v: s.reel!.fish, dir: 1, turn: turner(-1, s.kind!) });
    }
    if (ev === "caught") {
      const f = s.kind!, weight = f.size / 3;
      this.prize = { kind: f, from: { x: this.out(1, this.size(f).w / 2 + u * 0.24), y: this.deep(s.reel!.fish, this.size(f).h) }, t: 0, home: false, wet: true };
      if (!calm) this.burst(f.size);
      this.shake(0.35 + weight * 0.5);
      this.clock.freeze(calm ? 0 : 50 + weight * 90);
      this.beads = [];
    }
  }

  protected shake(t: number): void {
    if (this.look.shake && !this.look.calm) this.trauma = Math.min(1, this.trauma + t);
  }

  /** Throw water up from the surface. Heft runs from 0, a float landing, to 1, a whale leaving. */
  protected splash(x: number, heft: number): void {
    const { u, level } = this.place, { calm } = this.look, size = u / 98;
    this.surface.poke(x, (calm ? 60 : 160 + heft * 620) * size, u * (0.16 + heft * 0.5));
    if (calm) return;
    for (let i = 0, n = Math.round(5 + heft * 26); i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * (1.1 + heft * 0.7), v = (230 + Math.random() * (180 + heft * 620)) * Math.sqrt(size);
      this.drops.push({ x: x + (Math.random() - 0.5) * u * heft, y: level - 3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (2.4 + Math.random() * (3 + heft * 6)) * Math.max(0.7, size), water: true });
    }
  }

  /** The zone breaks into drops that leap out of the lake with the fish. */
  protected burst(size: number): void {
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
    c.translate(shake * Math.sin(this.time * 71), shake * Math.sin(this.time * 53 + 1) * 0.7 + this.rise());
    c.lineJoin = c.lineCap = "round";

    const { tip } = this.man.rod(), fight = this.fight(s, part);
    this.bob(s, tip, part);
    const balls: Ball[] = this.drops.map((d) => ({ x: d.x, y: d.y, r: d.r, water: d.water })), slabs: Slab[] = [];
    if (s.state === "charge") this.meter(s, balls);
    const caught = fight && this.zone(fight, slabs, balls, tip);
    this.liquid.paint(c, balls, slabs, this.surface, P.level, P.bed + P.step * 3, lw);
    // a shake must not show the sky past the ends of the lake
    if (shake) { c.fillStyle = theme.water; c.fillRect(-20, P.level + 4, 21, P.h); c.fillRect(P.w - 1, P.level + 4, 21, P.h); }

    this.shadows(s, slabs[0]);
    this.land(lw);
    // a fish is in front of the rod, and his hands are in front of the fish until it leaves them
    const prize = this.prize, away = prize?.home && prize.t > 0, behind = this.man.parked && !!prize && !this.landing;
    if (this.man.parked) this.man.pole(c, lw);
    if (behind) this.tackle(s, tip, caught, lw);
    if (!away) this.flying(lw);
    if (this.word?.text === "And away!") this.say(this.word, lw);
    const look = s.state === "caught" || s.state === "kept" ? { x: this.man.palms().x + 9, y: P.top - P.u } : prize?.home ? this.held(prize) : caught ?? this.float;
    // a big fish near the edge of a small screen is held to one side
    if (prize && !away) { const [along, , wide] = this.grip(prize.kind); this.span = [wide * (prize.home ? Math.max(0.35, Math.abs(this.way(prize))) : 1), clamp(this.above(prize.kind, this.way(prize)).x + along * this.way(prize) - this.man.palms().x, 0, P.u * (prize.home ? Math.min(0.75, 0.25 + this.man.since * 2.5) : 0.25))]; }
    this.man.draw(c, s, look, lw, ...this.span);
    if (!behind) this.tackle(s, tip, caught, lw);
    if (away) this.flying(lw);
    if (caught) this.fish(fight.kind, caught.x, caught.y, this.turned.x, this.tilt.x, 1, lw);
    this.signs(s, lw);
  }

  /** Draw one fish. `way` runs from 1, facing the rod, to -1, facing away. Without a line it is one flat shadow. */
  protected fish(kind: Fish, x: number, y: number, way: number, tilt: number, k: number, lw: number, fill = theme.fish): void {
    const { ctx: c } = this, z = this.size(kind).k * k, { boxes, eye } = this.blocks(kind, way, tilt);
    c.fillStyle = fill;
    c.strokeStyle = theme.line;
    c.beginPath();
    for (const b of boxes) {
      const [left, split, right, top, high] = [b.left, b.split, b.right, b.top, b.high].map((v) => v * z), wide = right - left, r = corner(wide, high), end = b.first === "end" ? split - left : right - split;
      c.save();
      c.translate(x + b.x * z, y + b.y * z);
      c.rotate(b.lean);
      if (lw) c.beginPath();
      c.roundRect(left, top, wide, high, r);
      if (lw) {
        c.fill();
        c.lineWidth = lw;
        c.stroke();
        if (end > 0.5) {
          // its end is darker than its side, so you see it turn
          c.save();
          c.clip();
          c.fillStyle = tint(fill, theme.hat, 0.24);
          c.fillRect(b.first === "end" ? left : split, top, end, high);
          c.restore();
          const thin = Math.min(lw, end / 2, (wide - end) / 2);
          if (thin > 0.1) {
            c.beginPath();
            c.moveTo(split, top);
            c.lineTo(split, top + high);
            c.lineWidth = thin;
            c.stroke();
          }
          c.beginPath();
          c.roundRect(left, top, wide, high, r);
          c.lineWidth = lw;
          c.stroke();
        }
      }
      c.restore();
    }
    if (!lw) { c.fill(); return; }
    const r = Math.max(1.5, SHAPES[kind.id].eyes[0][2] * z);
    c.save();
    c.translate(x + eye.x * z, y + eye.y * z);
    c.rotate(eye.lean);
    c.fillStyle = theme.line;
    c.fillRect(-r * eye.thin, -r, 2 * r * eye.thin, 2 * r);
    c.restore();
  }

  protected stroke(kind: Fish): number { return this.look.calm ? 0 : this.one(kind).stroke; }
  /** Every box of a fish as the picture shows it. The front is as it is told, and the pieces behind it are where they have got to, swinging as it swims. */
  private blocks(kind: Fish, way: number, tilt: number): ReturnType<typeof view> {
    const shape = SHAPES[kind.id], { trail, effort, stretch } = this.one(kind), front = facing(way, tilt), at = this.stroke(kind);
    return view(shape, [front, ...shape.parts.slice(1).map((_, i) => {
      const { round, up } = trail[i] ?? front, swing = this.look.calm ? 0 : shape.swing * (0.35 + 0.85 * effort) * Math.sin(at - i * 1.2);
      return shape.flaps ? { round, up: up + swing } : { round: round + swing, up };
    })], 1 + stretch.x);
  }
  /** The end of the line, however the fish is turned. */
  protected mouth(kind: Fish, x: number, y: number, way: number, tilt: number, k: number): At { const { mouth } = this.blocks(kind, way, tilt), z = this.size(kind).k * k; return { x: x + mouth.x * z, y: y + mouth.y * z }; }

  protected dot(x: number, y: number, r: number, fill: string): void {
    const { ctx: c } = this;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fillStyle = fill;
    c.fill();
  }

  /** The reel, eased between the last two steps so it glides on a fast screen. */
  protected fight(s: Session, part: number): Fight | null {
    if (s.state !== "reel" || !s.reel) { this.before = null; return null; }
    const r = s.reel, a = this.before ?? r, now = { zone: r.zone, fish: r.fish, progress: r.progress };
    return { zone: mix(a.zone, now.zone, part), fish: mix(a.fish, now.fish, part), progress: mix(a.progress, now.progress, part), span: r.span, give: r.t.give, inside: r.inside, speed: r.zoneV, kind: r.kind };
  }
  /** Remember the reel as it was before the next step of the rules. */
  keep(s: Session): void {
    const r = s.reel;
    this.before = s.state === "reel" && r ? { zone: r.zone, fish: r.fish, progress: r.progress, span: r.span, give: r.t.give, inside: r.inside, speed: r.zoneV, kind: r.kind } : null;
  }

  /** The catch zone: a slab of your liquid, taller by the whole fish while it has hold of one. It stretches to keep all of a held fish inside and draws in as it lets go, so a fish that looks held is always coming in. */
  protected zone(f: Fight, slabs: Slab[], balls: Ball[], tip: At): At {
    const { u, bed, level } = this.place, { w, h } = this.size(f.kind), range = bed - level - h;
    const half = w / 2 + u * 0.24, t = inOut(Math.min(1, this.dive * (this.look.calm ? 2.25 : 1)));
    const x = mix(this.hooked.x, this.out(f.progress, half), t), y = mix(this.hooked.y, this.deep(f.fish, h), t);
    const solid = clamp(this.fill.x, 0, 1), out = clamp(f.fish - clamp(f.fish, f.zone, f.zone + f.span), -f.give, f.give) * solid, slack = (h / 2) * (1 - solid);
    const top = bed - h - (f.zone + f.span + Math.max(0, out)) * range + slack, end = bed - (f.zone + Math.min(0, out)) * range - slack, grow = Math.max(0, this.pour.x);
    // moving fast it draws in at the sides, as a falling drop does
    const thin = 1 - Math.min(0.16, Math.abs(f.speed) * 0.07) * (this.look.calm ? 0 : 1);
    const wide = half * grow * thin, middle = (top + end) / 2;
    this.last = { x, y: middle, w: wide, h: ((end - top) / 2) * Math.min(1, grow), fill: solid };
    if (grow > 0.02) slabs.push(this.last);
    this.jelly.to = middle;
    if (!this.look.calm && grow > 0.6) {
      // the bulge is one size and slides in and out of the sides, so it never appears from nowhere
      const wet = top + (end - top) * Math.max(0, 1 - 1.05 * solid), behind = this.jelly.x - middle, r = Math.min((end - wet) * 0.3, wide * 0.5), out = Math.min(1, Math.abs(behind) / (u * 0.16)) * clamp((solid - 0.3) / 0.5, 0, 1), at = clamp(middle + behind * 2.2, wet + r * 0.9, end - r * 0.9);
      if (out > 0.02) for (const side of [-1, 1]) balls.push({ x: x + side * (wide - Math.max(r * (1.9 - 1.25 * out), r - this.swell)), y: at, r, water: false });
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
  protected meter(s: Session, balls: Ball[]): void {
    const { u, jetty, level } = this.place, x = this.reach(s.power), r = Math.max(5, u * 0.075);
    for (let at = jetty + u * 0.35; at < x; at += r * 0.9) balls.push({ x: at, y: level + this.surface.at(at), r, water: false });
    balls.push({ x, y: level - u * 0.07 + this.surface.at(x), r: u * 0.17, water: false });
  }

  /** Trace the top of the water and close it off at a height, above it or below. */
  protected shoreline(y: number): void {
    const { ctx: c, place: { w, level }, surface } = this;
    c.moveTo(-9, y);
    surface.top.forEach((h, i) => c.lineTo(i * surface.gap, level + h));
    c.lineTo(w + 9, y);
  }

  /** Shapes in the water, darker than it, so a player can see where each size lives and what is coming. */
  protected shadows(s: Session, zone?: Slab): void {
    const { ctx: c, place: P, surface } = this, busy = s.state === "reel" || this.drops.some((d) => !d.water), due = s.state === "wait" || s.state === "bite";
    c.save();
    // nothing of them shows above the water
    c.beginPath();
    this.shoreline(P.h + 9);
    c.clip();
    // nothing but the fish on the hook shows inside the zone
    if (zone) { c.beginPath(); c.rect(-9, -9, P.w + 18, P.h + 18); c.roundRect(zone.x - zone.w, zone.y - zone.h, zone.w * 2, zone.h * 2, 12); c.clip("evenodd"); }
    for (const f of this.swimmers) {
      const mine = f.kind === s.kind;
      if ((mine && s.state === "reel") || this.prize?.kind === f.kind) continue;
      const { h } = this.size(f.kind);
      c.globalAlpha = busy ? 0.12 : due ? (mine ? 0.6 : 0.16) : 0.3;
      this.fish(f.kind, f.x, Math.max(this.deep(f.v, h) + Math.sin(f.phase) * 3, P.level + surface.at(f.x) + h * 0.43 + 4), f.turn.x, 0, 0.86, 0, theme.hat);
    }
    c.restore();
  }

  /** The bank, the jetty and four steps down, each as deep as the fish that live over it are big. */
  protected land(lw: number): void {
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
    // the rod stands in this while his hands are full
    c.beginPath();
    c.rect(jetty - u * 0.13, deck - u * 0.24, u * 0.09, u * 0.24);
    c.fill();
    c.stroke();
    c.beginPath();
    c.rect(-9, deck, jetty + 9, plank);
    c.fill();
    c.stroke();
  }

  // ── the tackle ─────────────────────────────────────────────

  /** Move the float: hanging from the rod, through the air, or on the water. */
  protected bob(s: Session, tip: At, part: number): void {
    const { u, level } = this.place, hang = { x: tip.x + Math.sin(this.swing.x) * u * 0.6, y: tip.y + Math.cos(this.swing.x) * u * 0.6 };
    // it swings behind the rod
    this.swing.kick(clamp((this.hung - tip.x) / u, -0.3, 0.3) * 9);
    this.hung = tip.x;
    const f = this.flight;
    if (s.state === "fly" && f) {
      const now = s.clock + (part - 1) / 60;
      // it hangs from the rod until the rod has come far enough round to throw it
      if (!f.off && this.man.at.rod.x > 0.85 && now < 0.24) { this.float = { x: tip.x - u * 0.12, y: tip.y + u * 0.3 }; f.from = { ...this.float }; return; }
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

  /** Where the line ends: in a mouth, or at the float. */
  protected end(s: Session, tip: At, hook: At | null | undefined): At {
    if (hook && s.reel) return this.mouth(s.reel.kind, hook.x, hook.y, this.turned.x, this.tilt.x, 1);
    if (!this.landing) return this.float;
    // when he takes the fish, the hook springs back to the rod
    const p = this.prize!, at = this.held(p), m = this.mouth(p.kind, at.x, at.y, this.way(p), this.leant(p), 1), r = this.brisk(p.kind), k = clamp((p.t - 0.45 * r) / (0.12 * r), 0, 1);
    return { x: m.x + (tip.x - m.x) * k, y: m.y + (tip.y - m.y) * k };
  }

  protected tackle(s: Session, tip: At, hook: At | null | undefined, lw: number): void {
    const { ctx: c, place: { u, level } } = this;
    // pale against a dark sky, dark against the water
    const string = c.createLinearGradient(0, level - 1, 0, level + 1);
    string.addColorStop(0, theme.text);
    string.addColorStop(1, theme.line);
    if (!hook && !this.landing && s.state === "lost" && s.last!.why === "lost") return;
    const end = this.end(s, tip, hook);
    c.beginPath();
    c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + end.x) / 2, (tip.y + end.y) / 2 + this.sag(s, tip, end) * 2, end.x, end.y);
    c.lineWidth = 1.5;
    c.strokeStyle = string;
    c.stroke();
    if (hook || this.landing) return;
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
  protected sag(s: Session, tip: At, end: At): number {
    const { u } = this.place;
    if (s.state === "reel") return u * 0.75 * (1 - this.fill.x);
    return s.state === "wait" || s.state === "fly" ? Math.min(u * 0.55, Math.hypot(end.x - tip.x, end.y - tip.y) * 0.16) : 0;
  }

  /** Is the hook still in the fish on its way up to him? */
  protected get landing(): boolean { const p = this.prize; return !!p && !p.home && p.t < 0.57 * this.brisk(p.kind); }
  /** How fast a fish comes up, next to a small one. The hook leaves them all after the same time. */
  private brisk(kind: Fish): number { return 0.6 / this.climb(kind); }

  /** Where his hands meet a fish, from its middle: how far along, how far down and how far each is to the side. */
  protected grip(kind: Fish): [number, number, number] {
    const { wide: [a, b], grip } = SHAPES[kind.id], { k, w, h } = this.size(kind), { u } = this.place;
    return grip ? [(grip[0] - (a + b) / 2) * k, grip[1] * k, grip[2] * k] : [0, h * 0.42, clamp(w * 0.3, u * 0.17, u * 0.46)];
  }

  /** Where a caught fish is held up, facing one way or the other. */
  protected above(kind: Fish, way = 1): At {
    const { w, h } = this.size(kind), { x, y } = this.man.palms(), [along, down] = this.grip(kind);
    return { x: Math.max(x - along * way, w / 2 + 8), y: Math.max(h / 2 + 6, y - down) };
  }

  /** He turns a fish to face the lake before he lets it go. A big one takes longer. */
  protected way(p: NonNullable<Scene["prize"]>): number { const t = p.home ? clamp((this.man.since / HEAVE) * (2 - p.kind.size * 0.25), 0, 1) : 0; return mix(1, -1, t * t * (3 - 2 * t)); }

  /** Where a fish lands when he throws it back. A small one flies further. */
  protected home(kind: Fish): number { return this.reach(0.42 - kind.size * 0.09); }

  /** The highest the middle of a fish can be with all of it in the picture and some room to tip. */
  protected brim(kind: Fish): number { const { w, h } = this.size(kind); return this.place.lid + 8 + h / 2 + w * 0.14; }

  /** How far the picture has dropped to keep a fish that goes up past the top of it in sight. It starts and stops gently. */
  protected rise(): number {
    const p = this.prize, soft = this.place.u * 0.22;
    return p && !this.look.calm ? soft * Math.log(1 + Math.exp((this.brim(p.kind) - this.high(p)) / soft)) : 0;
  }

  /** Where the caught fish is on its way: straight up out of the water and over to the hat, or up into the air and back to the lake. */
  protected held(p: NonNullable<Scene["prize"]>): At {
    const { u, level } = this.place, t = clamp(p.t, 0, 1), up = this.above(p.kind);
    if (p.home) {
      // a real throw would turn at the top in a moment. This one slows until it hangs there, then dives
      const top = Math.max(this.brim(p.kind) - (this.look.calm ? 0 : u * RISE), p.from.y - u * ((p.kind.size < 2 ? 3.05 : 2.4) - p.kind.size * 0.2)), up = t < PEAK, off = up ? 1 - t / PEAK : (t - PEAK) / (1 - PEAK);
      return { x: mix(p.from.x, this.home(p.kind), 1 - (1 - t) ** 1.7), y: mix(top, up ? p.from.y : level + this.size(p.kind).w / 2, off ** 2.7) };
    }
    return { x: mix(p.from.x, up.x, inOut(clamp((t - 0.3) / 0.7, 0, 1))), y: mix(p.from.y, up.y, out(t)) - Math.sin(t * Math.PI) * u * 0.35 };
  }

  protected high(p: NonNullable<Scene["prize"]>): number { return this.held(p).y; }

  /** The angle of a fish on its way home: nose up as it leaves his hands, over while it hangs there, then straight down. Near the top of the picture a long one has less room to tip. */
  protected nose(p: NonNullable<Scene["prize"]>): number {
    const { w, h } = this.size(p.kind), t = clamp(p.t, 0, 1), most = Math.asin(clamp((this.high(p) + this.rise() - this.place.lid - 8 - h / 2) / (w / 2), 0, 1));
    return clamp((0.6 - 2.1 * t ** 1.8) * clamp(t * 12, 0, 1), -most, most);
  }

  /** How far up a fish out of the water points. */
  private leant(p: NonNullable<Scene["prize"]>): number { return p.home ? this.nose(p) : Math.sin(clamp(p.t, 0, 1) * Math.PI) * 0.9; }

  protected flying(lw: number): void {
    const p = this.prize;
    if (!p) return;
    const { x, y } = this.held(p), { ctx: c } = this;
    if (!p.home) { this.fish(p.kind, x, y, this.way(p), this.leant(p), 1, lw); return; }
    c.save();
    c.beginPath();
    this.shoreline(-this.place.h);
    c.clip();
    this.fish(p.kind, x, y, this.way(p), this.nose(p), 1, lw);
    c.restore();
  }

  /** The bite's mark, and the word that follows it. */
  protected signs(s: Session, lw: number): void {
    const { ctx: c, place: { u, level } } = this, pop = this.mark.x;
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
      c.font = `600 ${r * 1.35}px Geist, system-ui, sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = theme.on;
      c.fillText("!", x, y + r * 0.02);
    }
    if (this.word && this.word.text !== "And away!") this.say(this.word, lw);
  }

  /** It leaps out of the lake and sinks back in. Your liquid floods it when a fish is hooked or goes home, and runs out of it when one is missed. */
  protected say({ text, x, age, stay }: Word, lw: number): void {
    const { ctx: c, place: { u, level, jetty, w }, look: { calm } } = this, won = text !== "Missed", t = age / 1000;
    const up = calm ? 1 : back(clamp(t / 0.28, 0, 1)) - into(clamp((age - stay) / 200 + 1, 0, 1)), full = calm ? Number(won) : won ? out(clamp((t - 0.08) / 0.4, 0, 1)) : 1 - inOut(clamp((t - 0.15) / 0.45, 0, 1));
    c.save();
    c.beginPath();
    this.shoreline(-9);
    c.clip();
    c.font = `600 ${u}px Geist, system-ui, sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    const long = c.measureText(text).width / 2, fit = Math.min(1, (w - jetty - 16) / (long * 2)), half = long * fit;
    c.translate(clamp(x, jetty + half + 6, w - half - 10), level - u * (0.62 - (1 - up) * 1.6));
    c.scale(fit, fit);
    // an empty word sags
    if (!won) c.rotate((1 - full) * -0.05);
    this.letters(text, long, full, lw);
    c.restore();
  }

  /** A word with your liquid in it. `long` is half its length, and `full` how full it is. */
  protected letters(text: string, long: number, full: number, lw: number): void {
    const { ctx: c, place: { u } } = this;
    for (const [colour, wide] of [[theme.page, 14], [theme.text, lw * 2.4]] as const) { c.strokeStyle = colour; c.lineWidth = wide; c.strokeText(text, 0, 0); }
    c.fillStyle = theme.page;
    c.fillText(text, 0, 0);
    // the liquid in it has a surface of its own
    const wet = u * (0.12 - full * 0.98), rough = this.look.calm ? 0 : u * 0.05 * Math.sin(full * Math.PI), end = long + 9;
    c.beginPath();
    c.moveTo(-end, u * 0.3);
    for (let i = -1; i <= 1; i += 0.1) c.lineTo(i * end, wet + Math.sin((i * end * 5) / u + this.time * 14) * rough);
    c.lineTo(end, u * 0.3);
    c.clip();
    const pour = c.createLinearGradient(0, -u * 0.8, 0, u * 0.1);
    pour.addColorStop(0, theme.yours[0]);
    pour.addColorStop(1, theme.yours[1]);
    c.fillStyle = pour;
    c.fillText(text, 0, 0);
  }
}
