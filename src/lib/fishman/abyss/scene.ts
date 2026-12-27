// Copied from FISH MAN ABYSS by scripts/scaling-a-game/build.ts. Change it there, not here.
import { HEAVE } from "../draw/angler.ts";
import type { Ball, Slab } from "../draw/liquid.ts";
import { PEAK, Scene, type Fight, type Look, type Word } from "../draw/scene.ts";
import { SHAPES } from "../draw/shapes.ts";
import { mix as tint, theme, use } from "../draw/theme.ts";
import { Spring, back, inOut, into, out } from "../play/clock.ts";
import type { Ev, Fish, Session } from "../rules/fishing.ts";
import { LOOKS, lips, look } from "./creatures.ts";
import type { Dive, Shadow } from "./dive.ts";
import * as gear from "./gear.ts";
import { BAIT, known, type Bait, type Kit } from "./kit.ts";
import { Keeper } from "./man.ts";
import { type Pool, between, glacier, ice, scenery } from "./places.ts";
import { CREATURES, metres, type Creature } from "./pool.ts";
import { paint } from "./solid.ts";
import { WATERS, type Water } from "./waters.ts";

Object.assign(SHAPES, LOOKS);

type At = { x: number; y: number };
/** A creature in the sea: how far it is from the line in pixels, how deep in waters, how much the hook has brought it out, and how strong its shape is until then. While it is only a shape it keeps its last picture, and `age` counts the frames since. */
interface Swim { x: number; v: number; turn: Spring; phase: number; stroke: number; shine: number; show: number; tone: number; sheet: HTMLCanvasElement | null; age: number }

/** What turns a creature round. The bigger it is, the longer that takes. */
const turner = ({ side, kind }: Shadow) => { const slow = 1 + kind.size * 0.35; return new Spring(side, 60 / slow ** 2, 12.8 / slow); };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** 0 up to `a`, 1 from `b`, and an even curve between them. */
const ramp = (v: number, a: number, b: number) => inOut(clamp((v - a) / (b - a), 0, 1));

/** Each water is this many times as tall as the room the picture has. */
const TALL = 1.15;
/** How much of a water the still pictures move by when he asks for less motion, and how far past the middle of one the hook may go. */
const PAGE = 2 / 3, EDGE = 0.37;
/** The height of the picture on a laptop, in pixels. On a bigger one the creatures don't get any taller. */
const BIG = 700;
/** The smallest that anything in the sea is drawn, in pixels. What is a little bigger grows by less, so they still come in order of size. */
const SMALL = 48;
/** No creature is taller than this share of the water it fights in, or one that has slipped out of the liquid would still cover it. */
const MOST = 0.3;
/** How long "Missed" stays, in milliseconds. It has gone by the time the hook starts back up. */
const SAID = 620;
/** Specks that hang in the sea, so the picture still shows how fast the hook falls where there is nothing else to pass. */
const SNOW = Array.from({ length: 40 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * i * 0.377) % 1, r: 0.9 + ((i * 7) % 5) * 0.3, far: 0.5 + ((i * 3) % 4) * 0.16 }));

/** A shape in the distance is drawn again every this many frames. Nobody can tell, and a cheap phone couldn't draw them all afresh every time. */
const STALE = 3;

/** The colours at a depth. One water runs into the next over about a third of it. The last of the `n` he knows shows only as much of its own as is `lit`. */
function colours(v: number, n = WATERS.length, lit = 1): Water {
  const i = clamp(Math.floor(v + 0.14), 0, n - 1), t = i ? Math.min(clamp((v + 0.14 - i) / 0.3, 0, 1), i === n - 1 ? lit : 1) : 1, b = WATERS[i];
  if (t >= 1) return b;
  // halfway from words that are dark to words that are light, nobody could read them
  const a = WATERS[i - 1], { page, text, mute } = t < 0.5 ? a : b, some = { ...b, page, text, mute, rim: tint(a.rim ?? a.line, b.rim ?? b.line, t) };
  for (const k of ["line", "water", "land", "far", "fish", "faint", "dark", "light"] as const) some[k] = tint(a[k], b[k], t);
  return some;
}

/** The pool beside the glacier and everything under it. Heights are the pool's own, and the picture moves up by `cam` to follow the hook down. */
export class Sea extends Scene {
  declare place: Pool;
  override man = new Keeper();
  private kit: Kit;
  /** How deep the picture is looking, in waters. It follows the hook a little late. */
  eye = 0;
  /** How far down that is, in pixels. */
  private cam = 0;
  /** Pixels the picture stays under the water for a creature that needs the room to fight in. */
  private hold = 0;
  protected box = { x: 0, y: 0, w: 1, h: 1 };
  /** The pool with nothing big in it, and the one it is coming back from. */
  protected still!: Pool;
  protected from: { place: Pool; t: number } | null = null;
  /** The height of one water, and the angler's width at the scale of each: the bigger its creatures, the smaller he would be beside them. */
  private tall = 1;
  private units: number[] = [];
  private swims = new Map<Shadow, Swim>();
  /** The one being drawn, or else the one on the hook. */
  private now: Swim | null = null;
  private hop = new Spring(0, 210, 13);
  /** Any further and the zone's own soft edge would show as a second line inside the bulge. */
  protected override swell = 8.5;
  /** How much the one after the bait has just been frightened. */
  private shy = 0;
  private wet = false;
  /** How many waters he knew about in the last picture, and how much of the newest shows: none of it until the hook has been there. */
  private seen: number;
  private lit = 1;
  /** How tight the line is: 0 hangs straight down from where it goes in, 1 runs straight from the rod. */
  private taut = 0;
  /** How far the others have faded, so that a fight has the sea to itself. */
  private quiet = 0;
  /** How far the hook still is from where it hangs, after a creature has let go of it. */
  private slip: At = { x: 0, y: 0 };
  /** The last picture, which fades out over the next one when he asks for less motion. */
  private ghost = document.createElement("canvas");
  private fade = 0;

  constructor(canvas: HTMLCanvasElement, look: Look, kit: Kit) {
    super(canvas, look, CREATURES);
    this.kit = this.man.kit = kit;
    this.seen = known(kit);
  }

  // ── places ─────────────────────────────────────────────────

  override resize(w: number, h: number, box: { x: number; y: number; w: number; h: number }): void {
    super.resize(w, h, box);
    this.box = box;
    this.set(this.still = { ...this.place, cliff: glacier(this.place) });
    // the picture stays where it was in the sea, or it would jump for a frame
    const was = this.tall;
    this.tall = box.h * TALL;
    this.cam += this.eye * (this.tall - was);
    // on a very big window the liquid covers so much of what you see that it fills and drains more slowly, or a creature going in and out of it would flash more than three times a second
    const { x, to } = this.fill, slow = clamp((box.h / BIG) ** 1.4, 1, 2.2);
    (this.fill = new Spring(x, 200 / slow ** 2, 26 / slow)).to = to;
    // no creature is wider than the room beside the line or taller than its share of the water it fights in
    const room = Math.sqrt(Math.min(box.w * 0.55, (w - this.reach() - 12 - this.still.u * 0.3) / 1.06) ** 2 - SMALL ** 2);
    this.units = WATERS.map((_, i) => Math.min(this.still.u, ...CREATURES.filter((c) => c.water === i).map(({ id }) => { const s = SHAPES[id]; return Math.min(room / (s.wide[1] - s.wide[0]), ((Math.min(box.h, BIG) - 26) * MOST) / s.tall) * (100 / s.scale); })));
    for (const w of this.swims.values()) this.spare(w);
    const guest = this.prize?.kind ?? this.guest;
    if (guest) this.set(this.stage(guest as Creature));
  }
  /** What the pool has made room for, while it is still on the hook. */
  protected guest: Creature | null = null;
  private set(p: Pool): void { this.place = p; this.man.stand(p); }

  /** The pool for one creature. When it's too big to hold up here, everything else gets smaller, and the glacier draws back until there's room to throw it in. */
  protected stage(kind: Creature): Pool {
    const { still: P, box } = this, s = SHAPES[kind.id], wide = ((s.wide[1] - s.wide[0]) * s.scale) / 100, high = (s.tall * s.scale) / 100, slim = box.h > box.w * 1.1;
    // from the water to the top of it, in his widths, when it's over his head
    const up = 2.15 + (s.grip ? (s.grip[1] * s.scale) / 100 : high * 0.42) + high / 2 + wide * 0.14, low = box.y + box.h * (slim ? 0.56 : 0.82);
    const u = Math.min(P.u, (box.w * (slim ? 0.8 : 0.36)) / wide, (low - P.lid - 8) / up);
    const level = Math.max(P.level, P.lid + 8 + up * u), jetty = Math.max(P.jetty, (wide * u) / 2 + 10 + u * 0.68);
    const cliff = Math.max(P.cliff!, jetty + this.wake(wide * u, high * u) + u * 0.3);
    return u === P.u && level === P.level && jetty === P.jetty && cliff === P.cliff ? P : this.pool(u, level, jetty, cliff);
  }

  /** The pool at another size, with everything on the ledge in its place. */
  protected pool(u: number, level: number, jetty: number, cliff: number): Pool { return { ...this.still, u, level, cliff, deck: level - u * 0.55, jetty, shore: jetty - u * 1.6, angler: jetty - u * 0.68, near: jetty + u, net: jetty + u * 0.72 }; }

  /** How much of the pool a creature needs to dive into. */
  private wake(wide: number, high: number): number { return Math.max(wide, high) * 0.85; }
  /** Where the water in the picture ends. */
  private edge({ cliff, w }: Pool): number { return Math.min(cliff!, w); }

  /** The middle of the pool, where every cast lands. Further down it is the same place whatever is on the hook. */
  override reach(): number {
    const middle = (p: Pool) => (p.jetty + Math.min(glacier(p), p.w)) / 2, { place, still = place } = this;
    return place === still ? middle(place) : mix(middle(place), middle(still), ramp(this.eye, 0.1, 0.6));
  }
  /** The height of a depth in the picture. */
  private at(v: number): number { return this.place.level + v * this.tall; }
  /** The top and the bottom of the water a creature fights in: as much of the sea as is in the picture. */
  private get column(): [number, number] { return [Math.max(this.place.level + 4, this.cam + this.box.y + 10), this.cam + this.box.y + this.box.h - 16]; }

  /** His width at the scale of a depth. */
  private unit(v: number): number { const i = clamp(Math.floor(v + 0.14), 0, WATERS.length - 1); return i ? mix(this.units[i - 1], this.units[i], clamp((v + 0.14 - i) / 0.3, 0, 1)) : this.units[0]; }
  /** A creature is as big as its own water makes it, until it leaves that and has him to stand beside. One that is wider than the pool gets smaller as it flies off. */
  override size(kind: Fish): { k: number; w: number; h: number } {
    const c = kind as Creature, s = SHAPES[c.id], p = this.prize, wide = ((s.wide[1] - s.wide[0]) * s.scale) / 100, high = (s.tall * s.scale) / 100, there = Math.hypot(this.units[c.water], SMALL / wide);
    let u = there;
    if (p && !this.now && p.kind.id === c.id) {
      const { place: P } = this, fit = Math.min(1, (this.edge(P) - P.jetty) / this.wake(wide * P.u, high * P.u));
      u = p.home ? P.u * mix(1, fit, clamp(p.t / 0.8, 0, 1)) : mix(there, P.u, out(clamp(p.t / 0.45, 0, 1)));
    }
    return { k: (u * s.scale) / 100, w: wide * u, h: high * u };
  }
  protected override deep(v: number, high: number): number { const [a, b] = this.column; return b - high / 2 - v * (b - a - high); }
  /** It fights under the rod, and comes over to the ledge for the last of the way. Out of the liquid, it pulls away to its own side. */
  protected override out(progress: number, half: number): number {
    const x = this.reach(), { net, jetty } = this.place, side = this.side;
    return mix(x + side * (1 - clamp(this.fill.x, 0, 1)) * this.still.u * 0.7, Math.min(x, Math.max(net, jetty + half + this.still.u * 0.45)), ramp(progress, 0.72, 1));
  }
  private side: 1 | -1 = 1;

  protected override stroke(): number { return this.look.calm ? 0 : (this.now ?? this.mine)?.stroke ?? 0; }
  private mine: Swim | null = null;

  // ── time ───────────────────────────────────────────────────

  protected override pose(s: Session): void {
    const { turned } = this, was = turned.to;
    super.pose(s);
    if (s.state !== "reel") return;
    // it finishes a turn before it starts another, or one at the edge of the liquid would only twitch. With less motion the liquid says enough
    if (this.look.calm) turned.to = 1;
    else if (turned.v * was > 0 && Math.abs(turned.x) < 0.8) turned.to = was;
    // the line holds its head up
    this.tilt.to += 0.26 * ramp(this.eye, 0, 0.5);
  }

  protected override swim(dt: number, s: Session): void {
    const d = s as Dive, { calm } = this.look, { state } = d;
    this.hop.step(dt * 1000);
    this.shy *= Math.exp(-dt * 2.6);
    if (this.seen !== known(this.kit)) { this.seen = known(this.kit); this.lit = 0; }
    this.lit = Math.min(1, this.lit + dt / 0.9);
    this.follow(dt, d);
    this.taut += (Number(state === "reel" || state === "bite") - this.taut) * (1 - Math.exp(-dt * 7.7));
    this.quiet += (Number(state === "reel") - this.quiet) * Math.min(1, dt * 8);
    for (const k of ["x", "y"] as const) this.slip[k] *= Math.exp(-dt * 12);
    for (const sh of d.shadows) if (!this.swims.has(sh)) { const seed = (sh.v * 97.3) % 1; this.swims.set(sh, { x: this.berth(sh), v: sh.v, tone: 1, turn: turner(sh), phase: seed * 9, stroke: seed * 20, shine: 0, show: 0, sheet: null, age: Math.floor(seed * STALE) }); }
    const near = d.sinking ? d.near : state === "wait" || state === "bite" ? d.prey : null, unit = this.unit(this.eye);
    for (const [sh, w] of this.swims) {
      const here = d.shadows.includes(sh), mine = sh === d.prey, busy = mine && ["reel", "caught", "kept", "home"].includes(state);
      w.show += (Number(here) - w.show) * Math.min(1, dt * 5);
      if (!here && w.show < 0.02) { this.spare(w); this.swims.delete(sh); continue; }
      w.shine += (Number(sh === near) - w.shine) * Math.min(1, dt * 11);
      w.phase += dt * (0.55 + 0.2 * sh.side);
      w.stroke += dt * (9 - sh.kind.size * 1.6) * (busy ? 1.9 : 1) * (sh === near ? 1.3 : 1);
      if (busy) continue;
      let facing: number;
      if (mine && (state === "wait" || state === "bite")) {
        // it eases in, hangs back, darts at the bait on each nibble and backs away from a pull
        const left = Math.max(0.05, d.biteAt - d.clock), [mx, my] = this.lips(sh.kind), gap = unit * (0.16 + 0.5 * Math.min(1, left) + 0.9 * this.shy) * (1 - Math.max(0, this.dip.x)), by = Math.min(1, dt * (state === "bite" ? 14 : 2.6 / Math.max(0.3, left) + 16 * this.shy));
        w.x += (sh.side * (mx + gap) - w.x) * by;
        w.v += ((this.float.y + this.lift - my - this.place.level) / this.tall - w.v) * by;
        facing = sh.side;
      } else {
        w.x += (this.berth(sh) + Math.sin(w.phase) * unit * (calm ? 0.1 : 0.42) - w.x) * Math.min(1, dt * 1.8);
        w.v += (sh.v + Math.sin(w.phase * 0.7) * 0.016 - w.v) * Math.min(1, dt * 1.8);
        facing = calm ? sh.side : Math.cos(w.phase) > 0 ? -1 : 1;
      }
      w.turn.to = facing;
      w.turn.step(dt * 1000);
    }
    this.mine = (d.prey && this.swims.get(d.prey)) ?? null;
  }
  /** Something big takes longer to get out of the water, and longer to turn round. */
  protected override climb(kind: Fish): number { return 0.6 + kind.size * 0.07; }
  protected override way(p: NonNullable<Scene["prize"]>): number { const t = this.round(p), k = t * t * (3 - 2 * t); return p.home ? mix(1, -1, k) : mix(this.fought.k, 1, k); }
  /** How far through a turn it is: in his hands for as long as he winds up, or on its way over to him. */
  private round(p: NonNullable<Scene["prize"]>): number { return clamp(p.home ? (this.man.since / HEAVE) * (1.5 - p.kind.size * 0.16) : p.t * 1.6, 0, 1); }
  /** How hard the creature being drawn is turning, and which way. */
  private get bent(): number {
    const p = this.prize, t = p && this.round(p);
    return this.look.calm ? 0 : p && !this.now ? 3.2 * t! * (1 - t!) * (p.home ? 1 : (this.fought.k - 1) / 2) : Math.tanh(-(this.now?.turn ?? this.turned).v / 4);
  }
  /** From the middle of a creature to its mouth: how far along, and how far down. */
  private lips(kind: Creature): [number, number] { const { wide: [a, b], mouth: [x, y] } = SHAPES[kind.id], { k } = this.size(kind); return [((a + b) / 2 - x) * k, y * k]; }
  /** How far down from the float the bait is. */
  private get lift(): number { return this.hookSize * 0.3; }
  /** The hook gets smaller beside bigger creatures, but never too small to see. */
  private get hookSize(): number { return Math.max(this.unit(this.eye), this.still.u * 0.85); }

  /** The water at a height on the screen, from 0, up to the one he hasn't found. It stays what it was until that is `past` its edge, or a fight that hovers there would flicker. */
  water(y: number, was: number, past: number): number { const v = (this.cam + y - this.place.level) / this.tall; return v > was - past && v < was + 1 + past ? was : clamp(Math.floor(v), 0, Math.min(known(this.kit), WATERS.length - 1)); }
  /** The colour of words that lie on a water. They are pale on one he hasn't found, and on a new one until its light is up. */
  words(i: number): string { const n = this.seen - 1; return i > n || (i === n && this.lit < 0.5) ? WATERS[0].light : WATERS[i].text; }
  /** The colour of the open sea in one water. Past the last he knows it is dark. */
  private open(i: number): string { const n = this.seen - 1; return i < n ? WATERS[i].water : i > n ? WATERS[n].line : tint(WATERS[n - 1].line, WATERS[n].water, inOut(this.lit)); }
  /** The colour of the open sea at a height in the picture. */
  shade(y: number): string { const v = (this.cam + y - this.place.level) / this.tall + 0.14, i = clamp(Math.floor(v), 0, WATERS.length - 1); return `color-mix(in srgb, ${this.open(i)} ${i ? Math.round(clamp((v - i) / 0.3, 0, 1) * 100) : 100}%, ${WATERS[Math.max(0, i - 1)].water})`; }

  /** How far from the line a creature keeps, clear of the line and inside the picture and the ice. */
  private berth({ kind, v, side }: Shadow): number {
    const half = this.size(kind).w / 2, x = this.reach(), [a, b] = between(this.place, this.tall, this.at(v)), room = Math.min(this.still.u * 4.6, side > 0 ? b - x : x - a), near = half + this.still.u * 0.3, far = Math.max(near, room - half - 10);
    return side * mix(near, far, (v * 41.7) % 1);
  }

  /** The pool that `from` is on its way to. */
  protected get goal(): Pool { return this.still; }
  /** Move the picture after the hook, and the pool back to its own size once something big has gone home. */
  private follow(dt: number, d: Dive): void {
    const { calm } = this.look, { box, still, goal } = this, was = this.eye;
    if (this.from) {
      const t = calm ? 1 : Math.min(1, this.from.t + dt / 0.75), k = inOut(Math.max(0, t)), a = this.from.place;
      this.from.t = t;
      this.set(t < 1 ? (Object.fromEntries(Object.entries(goal).map(([key, v]) => [key, mix(a[key as keyof Pool]!, v, k)])) as unknown as Pool) : goal);
      if (t >= 1) this.from = null;
      // a cast in the meantime still lands in the pool
      if (this.flight && d.state === "fly") this.flight.to = { x: this.reach(), y: this.place.level };
    }
    if (calm) {
      if (Math.abs(d.depth - this.eye) > (d.state === "reel" ? 1.5 : EDGE) || (d.depth < 0.02 && this.eye)) this.eye = Math.round(d.depth / PAGE) * PAGE;
      if (Math.abs(was - this.eye) > 0.3) this.snap();
    // in a fight the hook goes up and down over and over. The picture goes after it slowly, or the whole sea would swing about behind the creature, and catches up near the top
    } else this.eye += (d.depth - this.eye) * (1 - Math.exp(-dt * (d.state === "lost" ? 14 : d.state === "reel" ? mix(7, 2, ramp(d.depth, 0.4, 2)) : d.sinking ? 7 : 5)));
    if (this.eye < 0.0005) this.eye = 0;
    const room = d.state === "reel" ? this.place.level + 4 + this.size(d.kind!).h / MOST - (box.y + box.h - 16) : 0;
    this.hold += (Math.max(0, room) - this.hold) * (1 - Math.exp(-dt * 6));
    const { level } = this.place, rest = still.level + box.h * 0.05;
    const down = level + this.eye * this.tall - mix(level + box.h * 0.05, rest, ramp(this.eye, 0, 0.6));
    this.cam = Math.max(0, down, this.hold - 0.5);
    this.fade = Math.max(0, this.fade - dt / 0.3);
  }
  /** Keep the picture as it is, to fade it into the next one. */
  private snap(): void {
    this.ghost.width = this.canvas.width;
    this.ghost.height = this.canvas.height;
    this.ghost.getContext("2d")!.drawImage(this.canvas, 0, 0);
    this.fade = 1;
  }

  /** Metres under the surface, for the number at the top. */
  metres(d: Dive): number { return Math.round(metres(d.depth)); }

  // ── events ─────────────────────────────────────────────────

  override on(ev: Ev, s: Session): void {
    const d = s as Dive, { calm } = this.look;
    if (ev === "early") { this.man.on(ev, s, calm); this.hop.kick(calm ? 0 : -4.5); this.shy = calm ? 0.5 : 1; return; }
    if (ev === "stop") { this.hop.kick(calm ? 0 : 5); return; }
    if (ev === "lost") {
      // it goes back to where it lives, and the hook comes up without it
      const mine = this.mine, { x, y, k } = this.fought, mouth = this.mouth(d.kind!, x, y, k, this.tilt.x, 1);
      this.slip = { x: mouth.x - this.reach(), y: mouth.y - this.at(d.v) };
      if (mine) { Object.assign(mine, { x: x - this.reach(), v: (y - this.place.level) / this.tall, shine: 1 }); Object.assign(mine.turn, { x: k, v: this.turned.v }); }
      this.man.on(ev, s, calm);
      this.word = { text: "Missed", x, age: 0, stay: SAID };
      return;
    }
    const mine = this.mine, half = mine && { x: this.reach() + mine.x, y: this.at(mine.v) }, loose = this.flight;
    if (ev === "hooked") {
      const to = this.stage(d.kind!), was = this.place.level;
      if (this.cam > this.still.level + this.still.u * 2) { this.set(to); this.guest = d.kind; }
      // the top of the sea may have moved, and the picture moves with it
      this.cam += this.place.level - was;
      this.side = d.prey!.side;
    }
    super.on(ev, s);
    // an empty hook still on its way to him gets there while he winds up
    if (ev === "charge") this.flight = loose;
    if (ev === "missed") this.word!.stay = SAID;
    // with less motion the picture fades straight to him holding it up
    if (ev === "caught" && calm) {
      this.snap();
      Object.assign(this.prize!, { t: 1, wet: false });
      this.eye = this.hold = this.cam = 0;
      for (let i = 0; i < 45; i++) this.man.step(16, s, false, true);
    }
    // and nothing is thrown: it fades to him with his hands free again
    if (ev === "home" && calm) {
      this.snap();
      this.prize = this.from = null;
      this.set(this.still);
      this.word = { text: "And away!", x: this.reach(), age: 0, stay: 1500 };
      for (let i = 0; i < 140; i++) this.man.step(16, s, false, true);
    }
    if (ev === "hooked" && half) {
      this.hooked = { x: half.x, y: half.y + this.place.level - this.still.level };
      // something big turns round slowly
      const slow = 1 + d.kind!.size * 0.4;
      this.turned = Object.assign(new Spring(mine!.turn.x, 210 / slow ** 2, 24 / slow), { v: mine!.turn.v });
      this.trail = [];
    }
    if (ev === "ready") this.guest = null;
    if (ev === "ready" && this.place !== this.still) { this.from = { place: this.place, t: 0 }; if (calm) this.snap(); }
  }
  /** Where the creature on the hook was last drawn, and which way it faced. */
  private fought = { x: 0, y: 0, k: 1 };

  /** Splashes are as big as the creature, however small he looks beside it, and come up on both sides of one that hides them as it dives. */
  protected override splash(x: number, heft: number): void {
    const half = this.prize?.home ? this.size(this.prize.kind).h * 0.45 : 0;
    this.large(() => { super.splash(x, heft); if (half > this.still.u / 2) for (const side of [-half, half]) super.splash(x + side, heft * 0.7); });
  }
  /** What hangs below the ledge while he holds it is in front of the ice. It goes behind the water only on its way down. */
  protected override flying(lw: number): void {
    const p = this.prize;
    if (!p || (p.home && p.t > PEAK)) { super.flying(lw); return; }
    const { x, y } = this.held(p);
    this.fish(p.kind, x, y, this.way(p), p.home ? this.nose(p) : Math.sin(clamp(p.t, 0, 1) * Math.PI) * 0.9, 1, lw);
  }
  protected override burst(size: number): void { this.large(() => super.burst(size)); }
  /** On a narrow screen a big one stays inside the picture on its way over to him and back, however it is tipped. */
  protected override held(p: NonNullable<Scene["prize"]>): At {
    const at = super.held(p), { w, h } = this.size(p.kind), a = p.home ? this.nose(p) : Math.sin(clamp(p.t, 0, 1) * Math.PI) * 0.9;
    return { ...at, x: Math.min(at.x, this.place.w - (w * Math.cos(a) + h * Math.abs(Math.sin(a))) / 2 - 8) };
  }
  protected override high(p: NonNullable<Scene["prize"]>): number { return super.held(p).y; }
  /** Its nose comes up as it leaves his hands, and not all at once. */
  protected override nose(p: NonNullable<Scene["prize"]>): number { return super.nose(p) * clamp(p.t * 7, 7 / 12, 1); }
  /** The hook lets go as a head passes the rod, or the line would lie across its face. */
  protected override end(s: Session, tip: At, hook: At | null | undefined): At {
    const at = super.end(s, tip, hook), k = this.landing ? clamp((tip.x - at.x) / this.place.u, 0, 1) : 0;
    return { x: mix(at.x, tip.x, k), y: mix(at.y, tip.y, k) };
  }
  /** Something for him to look at instead of what he has caught. */
  protected get gaze(): At | null { return null; }
  private large(run: () => void): void { const P = this.place; this.place = { ...P, u: this.still.u }; run(); this.place = P; }

  // ── the picture ────────────────────────────────────────────

  override draw(s: Session, part = 1): void {
    const d = s as Dive, { ctx: c, place: P, scale, look: { calm } } = this, lw = 2, fine = Math.max(1.2, lw * Math.min(1, P.u / 44));
    const looking = Math.max(0, (this.cam + this.still.level + this.box.h * 0.05 - P.level) / this.tall), was = use(colours(looking, this.seen, inOut(this.lit))), time = calm ? 2 : this.time;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, P.w, P.h);
    const shake = this.trauma ** 2 * this.still.u * 0.16, drop = this.rise();
    c.translate(shake * Math.sin(this.time * 71), shake * Math.sin(this.time * 53 + 1) * 0.7 + drop - this.cam);
    c.lineJoin = c.lineCap = "round";
    const top = this.cam - drop - 24, foot = this.cam + P.h + 24, afloat = P.level > top;

    const { tip } = this.man.rod(), fight = this.fight(d, part);
    this.bob(d, tip, part);
    const balls: Ball[] = this.drops.filter((b) => !b.water).map((b) => ({ x: b.x, y: b.y, r: b.r, water: false })), slabs: Slab[] = [];
    const caught = fight && this.zone(fight, slabs, balls, tip);
    if (caught) this.fought = { ...caught, k: this.turned.x };
    if (afloat) this.liquid.paint(c, this.drops.filter((b) => b.water), [], this.surface, P.level, 1e6, lw);

    // the sea, in one piece from the top to the bottom
    const all = WATERS.slice(0, this.seen), sea = c.createLinearGradient(0, P.level, 0, this.at(all.length)), under = (y: number) => clamp(y / (this.tall * all.length), 0, 1);
    sea.addColorStop(under(4), `${WATERS[0].water}00`);
    all.forEach((t, i) => { sea.addColorStop(under((i + (i ? 0.16 : 0)) * this.tall + (i ? 0 : 30)), t.water); sea.addColorStop(under((i + 0.86) * this.tall), t.water); });
    c.save();
    this.below(foot);
    c.fillStyle = sea;
    c.fillRect(-24, top, P.w + 48, foot - top);
    const stands = (i: number) => { const y = this.at(i); if (y - this.tall * 0.2 < foot && y + this.tall * 1.2 > top) scenery(c, i, WATERS[i], { x: 0, y, w: P.w, h: this.tall, u: this.still.u }, lw, time); };
    // under the last one he knows it is dark with a question in it, until the hook has been through
    const secret = (i: number, much: number) => {
      const from = this.at(i - 0.14), { water, line, land } = WATERS[i - 1];
      if (!much || i > WATERS.length || from > foot) return;
      const dark = c.createLinearGradient(0, from, 0, this.at(i + 0.2));
      dark.addColorStop(0, water);
      dark.addColorStop(1, line);
      c.globalAlpha = much;
      c.fillStyle = dark;
      c.fillRect(-24, from, P.w + 48, foot - from);
      c.globalAlpha *= 1 - this.quiet;
      c.fillStyle = land;
      c.font = `600 ${this.box.h * 0.24}px Geist, system-ui, sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("?", this.reach(), this.at(i + 0.21));
      c.globalAlpha = 1;
    };
    const newest = this.seen - 1;
    secret(newest + 1, 1);
    stands(newest);
    secret(newest, 1 - inOut(this.lit));
    // the floor of each is in front of what is under it
    for (let i = newest - 1; i >= 0; i--) stands(i);
    this.snow(top, foot, time);
    c.restore();
    if (!caught && !this.landing) gear.halo(c, this.baited(d), this.float.x, this.float.y, this.float.y > P.level + 6 ? this.hookSize : P.u, time);
    this.creatures(d, foot);
    if (this.at(1.75) > top) {
      ice(c, P, this.tall, fine);
      // the rod stands in this while his hands are full
      c.beginPath();
      c.rect(P.jetty - P.u * 0.17, P.deck - P.u * 0.24, P.u * 0.12, P.u * 0.24);
      c.fillStyle = WATERS[0].land;
      c.fill();
      c.lineWidth = fine;
      c.stroke();
    }
    // your liquid, on a sheet of its own that stays with the picture
    if (balls.length || slabs.length) {
      c.save();
      c.translate(0, this.cam);
      const here = <T extends { y: number }>(b: T): T => ({ ...b, y: b.y - this.cam });
      const line = use({ ...theme, line: (theme as Water).rim ?? theme.line });
      this.liquid.paint(c, balls.map(here), slabs.map(here), this.surface, P.h + 400, 1e6, lw);
      use(line);
      c.restore();
    }

    // a creature is in front of the rod, and his hands are in front of the creature until it leaves them
    const prize = this.prize, away = prize?.home && prize.t > 0.05, behind = this.man.parked && !!prize && !this.landing, about = P.deck + P.u > top;
    if (about && this.man.parked) this.man.pole(c, fine);
    if (behind) this.tackle(d, tip, caught, lw);
    if (!away) this.flying(lw);
    if (prize && !away) { const [along, , wide] = this.grip(prize.kind); this.span = [wide * (prize.home ? Math.max(0.35, Math.abs(this.way(prize))) : 1), clamp(this.above(prize.kind, this.way(prize)).x + along * this.way(prize) - this.man.palms().x, 0, P.u * (prize.home ? Math.min(0.75, 0.25 + this.man.since * 2.5) : 0.25))]; }
    const look = this.gaze ?? (s.state === "caught" || s.state === "kept" ? { x: this.man.palms().x + 9, y: P.top - P.u } : prize?.home ? this.held(prize) : caught ?? this.float);
    if (about) this.man.draw(c, s, look, fine, ...this.span);
    // the line is in front, so you see it go into the mouth however the creature is turned
    if (caught) this.fish(fight.kind, caught.x, caught.y, this.turned.x, this.tilt.x, 1, lw);
    if (!behind) this.tackle(d, tip, caught, lw);
    if (away) this.flying(lw);
    // the biggest would hide the word, so here it goes in front of them
    if (this.word?.text === "And away!") this.large(() => this.say(this.word!, lw));
    this.signs(d, lw);
    if (this.fade > 0) {
      // one gets fainter as the other gets stronger. Laid on top, the old one would let the new one through wherever it has sky
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = "#000";
      for (const [how, a] of [["destination-in", 1 - this.fade], ["lighter", this.fade]] as const) {
        c.globalCompositeOperation = how;
        c.globalAlpha = a;
        if (how === "lighter") c.drawImage(this.ghost, 0, 0); else c.fillRect(0, 0, this.canvas.width, this.canvas.height);
      }
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 1;
    }
    use(was);
  }

  /** Draw only under the surface from here on. */
  private below(foot: number): void {
    const { ctx: c } = this;
    c.beginPath();
    c.translate(0, 3);
    this.shoreline(foot);
    c.translate(0, -3);
    c.clip();
  }

  private snow(top: number, foot: number, time: number): void {
    const { ctx: c, place: { w } } = this, tall = foot - top;
    c.fillStyle = tint(theme.water, theme.light, 0.3);
    c.beginPath();
    for (const f of SNOW) {
      const y = top + ((((f.y * tall - this.cam * f.far) % tall) + tall) % tall), x = f.x * w + Math.sin(time * 0.4 + f.x * 40) * 7;
      c.moveTo(x + f.r, y);
      c.arc(x, y, f.r, 0, 7);
    }
    c.fill();
  }

  /** Every creature in the picture. Each is only a faint shape until the hook comes near, and the nearest is drawn in full: that is the one a press would bring. */
  protected creatures(d: Dive, foot: number): void {
    const { ctx: c, place: P } = this, x = this.reach();
    c.save();
    this.below(foot);
    for (const [sh, w] of this.swims) {
      if ((sh === d.prey && ["reel", "caught", "kept", "home"].includes(d.state)) || sh.kind.water >= this.seen) continue;
      this.now = w;
      const { h } = this.size(sh.kind), y = this.at(w.v);
      if (y + h > this.cam - 30 && y - h < foot) {
        w.tone = (sh.v > d.reach + 0.001 ? 0.47 : 1) * (sh === d.prey ? 1 : 1 - 0.5 * this.quiet);
        c.globalAlpha = (w.show > 0.99 ? 1 : w.show) * (sh.kind.water < this.seen - 1 ? 1 : inOut(this.lit));
        this.fish(sh.kind, x + w.x, Math.max(y, P.level + h * 0.5 + 8), w.turn.x, 0, 1 + w.shine * 0.06, 2);
      } else this.spare(w);
      this.now = null;
    }
    c.restore();
  }
  /** It keeps the colour of its own water all the way up. A small one has a thinner outline, or its legs would be nothing else. */
  protected override fish(kind: Fish, x: number, y: number, way: number, lean: number, k: number, lw: number): void {
    const { ctx: c, scale, now } = this, { id, water } = kind as Creature, { k: z, w, h } = this.size(kind), pen = lw * clamp(w / 60, 0.5, 1);
    // its colours, its eyes and its line all come out of the same faint shape together
    const { fish, fin: other } = WATERS[water], here = now && colours(now.v), far = here && tint(here.water, here.faint, now.tone), [skin, fin, line] = [fish, other, WATERS[water].trace ?? theme.line].map((v) => (far ? tint(far, v, now.shine) : v)), ink = { skin, fin, line };
    const shape = !!now && now.shine < 0.01, half = Math.hypot(w, h) * k * 0.6 + 8, side = Math.ceil(half * 2 * scale), lay = (from: HTMLCanvasElement) => c.drawImage(from, 0, 0, side, side, x - half, y - half, side / scale, side / scale);
    if (shape && now.sheet && ++now.age < STALE) { lay(now.sheet); return; }
    const layers = look(id, way, this.stroke(), this.bent, lean, clamp(Math.round((w * k) / 6), 14, 44), w < 130 ? 2 : 1);
    if (!shape && c.globalAlpha === 1) { paint(c, layers, x, y, z * k, ink, pen); return; }
    // one that is fading is drawn on a sheet of its own first, or what is behind each part of it would show through
    if (shape) { now.age = 0; now.sheet ??= this.spares.pop() ?? document.createElement("canvas"); }
    const sheet = shape ? now.sheet! : this.sheet, g = sheet.getContext("2d")!;
    if (sheet.height < side) sheet.width = sheet.height = side;
    g.setTransform(1, 0, 0, 1, 0, 0);
    // all of it, or the edge of a bigger one is left beside this one
    g.clearRect(0, 0, sheet.width, sheet.height);
    g.scale(scale, scale);
    g.lineJoin = g.lineCap = "round";
    paint(g, layers, half, half, z * k, ink, pen);
    lay(sheet);
  }
  private sheet = document.createElement("canvas");
  /** Sheets that nothing is using. */
  private spares: HTMLCanvasElement[] = [];
  private spare(w: Swim): void { if (w.sheet) this.spares.push(w.sheet); w.sheet = null; }
  /** The end of the line, however the creature is turned. */
  protected override mouth(kind: Fish, x: number, y: number, way: number, lean: number, k: number): At {
    const { id } = kind as Creature, p = this.prize, z = this.size(kind).k * k, [u, v] = lips(id, p && !p.home ? this.way(p) : way, this.stroke(), this.bent, lean);
    return { x: x + u * z, y: y + v * z };
  }

  /** The zone, in the part of the sea that shows. */
  protected override zone(f: Fight, slabs: Slab[], balls: Ball[], tip: At): At {
    const P = this.place, [level, bed] = this.column;
    this.place = { ...P, level, bed, u: this.still.u };
    // drops of it run up the line, as far as the top of the picture
    const at = super.zone(f, slabs, balls, tip.y > this.cam ? tip : { x: this.reach(), y: this.cam - 20 });
    this.place = P;
    return at;
  }

  // ── the tackle ─────────────────────────────────────────────

  protected override bob(s: Session, tip: At, part: number): void {
    const d = s as Dive, { state } = d, wet = state === "wait" || state === "bite" || (state === "lost" && d.v > 0);
    if (wet) {
      const v = d.sinking ? Math.max(0, d.v + ((part - 1) / 60) * d.fall) : d.v;
      this.float = { x: this.reach() + this.slip.x, y: this.slip.y + this.at(v) + (v < 0.02 ? this.surface.at(this.reach()) : 0) + (this.hop.x + this.dip.x * 0.42) * this.hookSize };
    } else {
      // the empty hook comes out of the water and swings back to him
      if (this.wet && (state === "lost" || state === "ready" || state === "charge")) { this.flight = { from: { ...this.float }, to: { x: 0, y: 0 }, t: 0, off: 0 }; this.splash(this.float.x, 0.2); }
      super.bob(state === "lost" ? Object.create(s, { state: { value: "ready" } }) as Session : s, tip, part);
    }
    this.wet = wet;
  }

  protected override tackle(s: Session, tip: At, hook: At | null | undefined, lw: number): void {
    const d = s as Dive, { ctx: c, place: { u, level } } = this, end = this.end(s, tip, hook), deep = end.y > level + 6 && !this.landing;
    const size = deep ? this.hookSize : u;
    let path: At[];
    if (deep) {
      // it goes in where it landed and hangs straight down from there, until something pulls it tight
      const t = (level - tip.y) / (end.y - tip.y), knee = { x: mix(this.reach(), tip.x + (end.x - tip.x) * t, this.taut), y: level };
      path = [...gear.bow(tip, { x: (tip.x + knee.x) / 2, y: (tip.y + knee.y) / 2 + this.still.u * 0.7 * (1 - this.taut) }, knee, 10), end];
    } else path = gear.bow(tip, { x: (tip.x + end.x) / 2, y: (tip.y + end.y) / 2 + this.sag(s, tip, end) * 2 }, end, 10);
    gear.line(c, this.kit.line, path, level, size, this.cam - 40, this.look.calm ? 2 : this.time);
    if (hook || this.landing) return;
    // each bait is the colour of what lives in one of the waters, so it is pale while it is in that one
    const bait = this.baited(d), v = (this.float.y - level) / this.tall, i = BAIT.indexOf(bait!) + 1;
    gear.lure(c, bait, this.float.x, this.float.y, size, lw * Math.min(1, size / 40), this.look.calm ? 2 : this.time, ramp(v, i - 0.14, i + 0.16) - ramp(v, i + 0.86, i + 1.16));
  }
  /** What is on the hook. What bit it has the bait. */
  private baited(d: Dive): Bait | null { const { state } = d; return ["lost", "caught", "kept", "home"].includes(state) ? null : state === "wait" || state === "bite" ? d.hung : d.kit.bait; }

  /** How far under the surface the bite's mark is. It stays there while it pops, wherever the hook goes. */
  protected bitten = 0;
  /** The bite's mark is over the hook, wherever that is, and clear of whatever has hold of it. */
  protected override signs(s: Session, lw: number): void {
    const P = this.place, { u } = this.still, { kind } = s as Dive;
    if (s.state === "bite") this.bitten = Math.min(this.float.y, this.at(this.mine!.v) - this.size(kind!).h / 2 + u * 0.45) - P.level;
    this.place = { ...P, level: P.level + this.bitten, u };
    // once it has gone, its spring comes back a little, which would show as a dot
    const pop = this.mark.x;
    if (s.state !== "bite" && pop < 0.1) this.mark.x = 0;
    super.signs(s, lw);
    this.mark.x = pop;
    this.place = P;
  }

  /** In the sea there is no surface for a word to leap out of, so it swells up over the hook and shrinks away. */
  protected override say(word: Word, lw: number): void {
    const { box, place: { u } } = this;
    // on a phone on its side the depth and the points lie over the top of the picture
    if (word.text === "And away!") super.say(word, lw); else this.pop(word, this.cam + Math.max(box.y + Math.max(box.h * 0.2, u * 1.1), 62 + u * 0.9), lw);
  }
  /** One word swelling up and shrinking away, standing on `y`. */
  protected pop(word: Word, y: number, lw: number): void {
    const { ctx: c, place: { u, w }, look: { calm } } = this, { text, x, age, stay } = word, won = text !== "Missed", t = age / 1000;
    const size = calm ? 1 : Math.max(0, back(clamp(t / 0.28, 0, 1)) - into(clamp((age - stay) / 200 + 1, 0, 1))), full = calm ? Number(won) : won ? out(clamp((t - 0.08) / 0.4, 0, 1)) : 1 - inOut(clamp((t - 0.15) / 0.45, 0, 1));
    if (size < 0.02) return;
    c.save();
    c.font = `600 ${u}px Geist, system-ui, sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    const long = c.measureText(text).width / 2, fit = Math.min(1, (w - 24) / (long * 2));
    c.translate(clamp(x, long * fit + 12, w - long * fit - 12), y);
    c.scale(fit * size, fit * size);
    if (!won) c.rotate((1 - full) * -0.05);
    this.letters(text, long, full, lw);
    c.restore();
  }
}
