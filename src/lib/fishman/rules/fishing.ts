// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
import { Rng } from "./rng.ts";

/** Every number that decides how the fishing feels. All but `restless`, `homeTime` and `drainRate` are the Godot game's, from scripts/fishing/fishing_tuning.gd. */
export interface Tuning {
  // ── the cast ──
  /** Times a second the meter runs out and back. */
  meterSpeed: number;
  /** Share of a sweep the meter rests at the far end, so a long cast can be timed. */
  meterRest: number;
  flyTime: number;
  // ── the bite ──
  waitMin: number;
  waitMax: number;
  nibblesMax: number;
  /** Seconds to answer a bite. */
  hookWindow: number;
  rarityWeight: Record<Rarity, number>;
  /** How far out, from 0 to 1, each size of fish starts to live. */
  sizeDepth: [number, number, number, number];
  // ── the reel: the water is 1 tall, times are in seconds ──
  zoneSize: number;
  /** Height the catch zone loses for each step of difficulty. */
  zoneShrink: number;
  /** How far past either edge of the zone a fish is still held, so one on the move isn't lost the moment a fin pokes out. */
  give: number;
  lift: number;
  gravity: number;
  floorBounce: number;
  topBounce: number;
  /** Share of the zone's speed lost each second, so a late correction does not overshoot. */
  zoneDrag: number;
  /** Share of the way in gained each second with the fish in the zone, and lost with it outside. */
  fillRate: number;
  drainRate: number;
  startProgress: number;
  fishSpeed: number;
  fishSpeedStep: number;
  /** Changes of mind a second. */
  fishTurns: number;
  fishTurnsStep: number;
  /** Seconds the zone can lie at the bottom or the top before a fish in it makes a dash, so nobody lands one without looking. */
  restless: number;
  // ── the trip ──
  /** Seconds a catch or a loss stays up before a press moves on. */
  resultHold: number;
  /** Seconds from the press that throws a fish back to its splash. */
  homeTime: number;
  casts: number;
  /** Seconds at the start of a reel when a slip does not cost the perfect bonus. */
  perfectGrace: number;
  perfectBonus: number;
}

export const NORMAL: Tuning = {
  meterSpeed: 0.8, meterRest: 0.3, flyTime: 0.55,
  waitMin: 1.6, waitMax: 4.2, nibblesMax: 3, hookWindow: 0.75,
  rarityWeight: { common: 60, uncommon: 26, rare: 10, legendary: 4 }, sizeDepth: [0, 0.3, 0.6, 0.88],
  zoneSize: 0.26, zoneShrink: 0.02, give: 0.1, lift: 3.2, gravity: 2.6, floorBounce: 0.35, topBounce: 0.15, zoneDrag: 2,
  fillRate: 0.2, drainRate: 0.16, startProgress: 0.25,
  fishSpeed: 0.32, fishSpeedStep: 0.22, fishTurns: 0.7, fishTurnsStep: 0.45, restless: 2,
  resultHold: 1, homeTime: 2.4, casts: 8, perfectGrace: 0.4, perfectBonus: 1.5,
};

/** The same game for slower hands: the meter takes its time, a bite waits, the zone is taller, and the fish swims slower and leaves slower. */
export const EASIER: Tuning = {
  ...NORMAL, meterSpeed: 0.4, hookWindow: Infinity, zoneSize: 0.36, lift: 2, gravity: 1.8, drainRate: 0.08,
  fishSpeed: 0.24, fishSpeedStep: 0.14, fishTurns: 0.6, fishTurnsStep: 0.3,
};

export type Rarity = "common" | "uncommon" | "rare" | "legendary";
export type Swim = "smooth" | "dart" | "sinker" | "floater" | "mixed";
export interface Fish { id: string; name: string; size: 0 | 1 | 2 | 3; hard: 1 | 2 | 3 | 4 | 5; swim: Swim; rarity: Rarity; points: number }

export const SIZES = ["Small", "Medium", "Large", "Huge"];
/** Points for difficulty 1 to 5, times the number for the fish's size. */
export const worth = (hard: number, size: number): number => Math.round([10, 20, 40, 70, 110][hard - 1] * [1, 1.5, 2, 3][size]);

const fish = (id: string, name: string, size: Fish["size"], hard: Fish["hard"], swim: Swim, rarity: Rarity): Fish => ({ id, name, size, hard, swim, rarity, points: worth(hard, size) });
/** Ten of the Godot game's fifty fish, with every way of swimming among them. The id is the Godot fish; here each one is called what it looks like. */
export const FISH: Fish[] = [
  fish("perch", "Basic Square", 0, 1, "smooth", "common"),
  fish("molly", "Polite Rectangle", 0, 1, "smooth", "common"),
  fish("bleak", "Skinny Rectangle", 0, 1, "smooth", "common"),
  fish("guppy", "Daft Square", 0, 2, "dart", "common"),
  fish("puffer", "Chubb-esque Rectangle", 1, 2, "floater", "common"),
  fish("eel", "Moody Square", 1, 3, "sinker", "uncommon"),
  fish("angelfish", "Lofty Rectangle", 1, 3, "smooth", "uncommon"),
  fish("ray", "Flimsy Square", 2, 4, "floater", "rare"),
  fish("swordfish", "Nosy Rectangle", 2, 4, "dart", "rare"),
  fish("whale", "Bossy Rectangle", 3, 5, "mixed", "legendary"),
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** How far a cast goes, 0 to 1, after holding for so many seconds. It runs out, rests at the far end and comes back. */
export function power(seconds: number, t: Tuning): number {
  const top = 1 + t.meterRest, at = (seconds * t.meterSpeed * 2 * top) % (2 * top);
  return Math.min(1, top - Math.abs(at - top));
}

/** Choose what bites: a rarity first, then a fish of that rarity, so a rare fish stays as rare in a crowded lake. */
export function pick(pool: Fish[], far: number, t: Tuning, rng: Rng): Fish {
  const here = pool.filter((f) => far + 0.001 >= t.sizeDepth[f.size]);
  const tiers = [...new Set(here.map((f) => f.rarity))];
  let roll = rng.next() * tiers.reduce((sum, r) => sum + t.rarityWeight[r], 0);
  const tier = tiers.find((r) => (roll -= t.rarityWeight[r]) < 0) ?? tiers[0];
  const same = here.filter((f) => f.rarity === tier);
  return same[rng.int(same.length)];
}

/** The fight with one fish. Heights run from 0 at the bottom of the water to 1 at the top. */
export class Reel {
  /** Bottom edge of the catch zone, and its speed. */
  zone = 0;
  zoneV = 0;
  fish: number;
  fishV = 0;
  target: number;
  /** 0 is gone, 1 is caught. */
  progress: number;
  /** Still true if the zone has never let go of the fish. */
  perfect = true;
  time = 0;
  readonly kind: Fish;
  t: Tuning;
  protected rng: Rng;
  /** Seconds the zone has lain at the bottom or the top. */
  private still = 0;

  constructor(kind: Fish, t: Tuning, rng: Rng) {
    this.kind = kind;
    this.t = t;
    this.rng = rng;
    this.progress = t.startProgress;
    // the fish starts in the middle of the zone
    this.fish = this.target = this.span / 2;
  }

  /** Height of the catch zone. A harder fish gets a smaller one. */
  get span(): number { return Math.max(0.12, this.t.zoneSize - this.t.zoneShrink * (this.kind.hard - 1)); }
  /** How far the fish is past an edge of the zone: above it, or below it when this is negative. */
  get out(): number { return this.fish - clamp(this.fish, this.zone, this.zone + this.span); }
  /** Is it held? The liquid stretches as far as the give to keep hold of it. */
  get inside(): boolean { return Math.abs(this.out) <= this.t.give; }
  get topSpeed(): number { return this.t.fishSpeed + this.t.fishSpeedStep * (this.kind.hard - 1); }

  step(dt: number, held: boolean): "caught" | "lost" | "" {
    const { t } = this;
    this.time += dt;
    this.moveZone(dt, held);
    this.moveFish(dt);
    const low = this.zone < 0.05, high = this.zone + this.span > 0.95;
    this.still = low || high ? this.still + dt : 0;
    if (this.still > t.restless && this.inside) { const by = 0.3 + this.rng.next() * 0.2; this.target = low ? Math.min(0.9, this.fish + by) : Math.max(0.1, this.fish - by); }
    this.progress = clamp(this.progress + (this.inside ? t.fillRate : -t.drainRate) * dt, 0, 1);
    this.perfect &&= this.inside || this.time < t.perfectGrace;
    return this.progress >= 1 ? "caught" : this.progress <= 0 ? "lost" : "";
  }

  /** Holding lifts the zone, letting go drops it, and it bounces off the bottom and the top. */
  private moveZone(dt: number, held: boolean): void {
    const { t } = this, top = 1 - this.span;
    this.zoneV += (held ? t.lift : -t.gravity) * dt;
    this.zoneV *= Math.max(0, 1 - t.zoneDrag * dt);
    this.zone += this.zoneV * dt;
    if (this.zone < 0) { this.zone = 0; this.zoneV *= -t.floorBounce; }
    else if (this.zone > top) { this.zone = top; this.zoneV *= -t.topBounce; }
  }

  private moveFish(dt: number): void {
    const { t, topSpeed } = this;
    if (this.rng.next() < (t.fishTurns + t.fishTurnsStep * (this.kind.hard - 1)) * dt) this.target = this.nextTarget();
    const want = clamp((this.target - this.fish) * 4, -topSpeed, topSpeed);
    this.fishV += (want - this.fishV) * Math.min(1, dt * 6);
    this.fish = clamp(this.fish + this.fishV * dt, 0, 1);
  }

  /** Where the fish heads next, which is what makes each kind feel different. */
  private nextTarget(): number {
    const reach = 0.15 + 0.12 * this.kind.hard, { rng, fish } = this;
    const by = (lo: number, hi: number) => fish + lo + rng.next() * (hi - lo);
    switch (this.kind.swim) {
      case "dart": return clamp(by(-reach * 1.6, reach * 1.6), 0, 1);
      case "sinker": return clamp(by(-reach, reach / 2), 0.12, 0.7);
      case "floater": return clamp(by(-reach / 2, reach), 0.3, 0.9);
      case "mixed": { const jump = rng.next() < 0.4 ? 1.6 : 1; return clamp(by(-reach * jump, reach * jump), 0, 1); }
      default: return clamp(by(-reach, reach), 0, 1);
    }
  }
}

/** After a catch he has the fish over his head: "caught" while its card is up, "kept" once a press has put that away, and "home" while the fish flies back. */
export type State = "ready" | "charge" | "fly" | "wait" | "bite" | "reel" | "caught" | "kept" | "home" | "lost" | "over";
export type Ev = "charge" | "cast" | "land" | "stop" | "nibble" | "bite" | "early" | "hooked" | "missed" | "caught" | "kept" | "home" | "lost" | "ready" | "over";
/** What one cast came to. */
export interface Entry { fish: Fish | null; points: number; perfect: boolean; why: "caught" | "missed" | "lost" }

/** One trip from the first cast to the last, played with a single button. It knows nothing about pictures or time of day. */
export class Session {
  state: State = "ready";
  /** Seconds in this state. */
  clock = 0;
  /** How far out the cast goes, 0 to 1. */
  power = 0;
  /** What is on its way to the hook, or on it. */
  kind: Fish | null = null;
  reel: Reel | null = null;
  log: Entry[] = [];
  t: Tuning;
  protected rng: Rng;
  protected pool: Fish[];
  protected was = false;
  protected blocked = false;
  /** Seconds into a result when a press asked to move on, or never. It moves on as soon as it may, and starts the next swing if it is still down. */
  protected keen = Infinity;
  /** Seconds before a press counts in "ready", while he gets up after a miss. */
  protected rest = 0;
  /** Seconds after landing when the fish bites, and when it only nibbles. */
  biteAt = 0;
  nibbles: number[] = [];

  constructor(t: Tuning, rng: Rng, pool = FISH) {
    this.t = t;
    this.rng = rng;
    this.pool = pool;
  }

  get total(): number { return this.log.reduce((sum, e) => sum + e.points, 0); }
  get last(): Entry | undefined { return this.log[this.log.length - 1]; }
  get castsLeft(): number { return this.t.casts - this.log.length; }
  get best(): Entry | null { return this.log.reduce<Entry | null>((b, e) => (e.fish && e.points > (b?.points ?? 0) ? e : b), null); }

  /** Play by other numbers from the next step on, even with a fish on the hook. */
  tune(t: Tuning): void {
    this.t = t;
    if (this.reel) this.reel.t = t;
    // a bite that was waiting for ever gets its time from now
    if (this.state === "bite") this.clock = 0;
  }

  /** Move on by dt seconds with the button up or down, and say what happened. */
  step(dt: number, held: boolean): Ev[] {
    // a blocked button counts as up until it is let go
    if (this.blocked) { this.blocked = held; held = false; }
    const pressed = held && !this.was, released = this.was && !held;
    this.was = held;
    this.clock += dt;
    const { t } = this;
    switch (this.state) {
      case "ready":
        if (pressed) this.keen = this.clock;
        if (released) this.keen = Infinity;
        if (this.keen === Infinity || this.clock < this.rest) return [];
        this.keen = Infinity;
        // the last fish has gone home as well
        if (!this.castsLeft) return this.go("over");
        this.power = this.rest = 0;
        return this.go("charge");
      case "charge":
        this.power = power(this.clock, t);
        return released ? this.go("fly", "cast") : [];
      case "fly":
        return this.clock >= t.flyTime ? this.land() : [];
      case "wait": {
        // pulling too soon costs nothing but time
        if (pressed) return this.go("ready", "early");
        if (this.clock >= this.biteAt) return this.go("bite");
        const before = this.nibbles.length;
        this.nibbles = this.nibbles.filter((at) => at > this.clock);
        return this.nibbles.length < before ? ["nibble"] : [];
      }
      case "bite":
        if (pressed) { this.reel = new Reel(this.kind!, t, this.rng); return this.go("reel", "hooked"); }
        return this.clock >= t.hookWindow ? this.end("missed") : [];
      case "reel": {
        const how = this.reel!.step(dt, held);
        return how ? this.end(how) : [];
      }
      case "caught":
      case "lost":
        if (pressed) this.keen = this.clock;
        // a tap left over from the fight is not a wish to skip what it won, and on the easier setting no tap counts until the time is up
        if (released && this.keen < (t.hookWindow < Infinity ? 0.5 : t.resultHold)) this.keen = Infinity;
        if (this.keen === Infinity || this.clock < t.resultHold) return [];
        if (this.state === "lost") return this.go(this.castsLeft > 0 ? "ready" : "over");
        // this press puts the card away and stops there: throwing the fish back takes another
        this.keen = Infinity;
        return this.go("kept");
      case "kept":
        if (pressed) this.keen = this.clock;
        // the card has to be out of the way first, so a press in a hurry waits for it
        if (this.keen === Infinity || this.clock < 0.35) return [];
        this.keen = Infinity;
        return this.go("home");
      case "home":
        // a press held down since it left his hands casts as soon as it has landed
        if (pressed) this.keen = this.clock;
        if (released) this.keen = Infinity;
        return this.clock >= t.homeTime ? this.go("ready") : [];
      default:
        return [];
    }
  }

  /** After a pause: neither the press that closed the menu nor its release counts. A cast it cut off starts again. */
  block(): void {
    this.blocked = true;
    this.was = false;
    this.keen = Infinity;
    if (this.state === "charge") { this.go("ready"); this.power = 0; }
  }

  protected go(state: State, ev: Ev = state as Ev): Ev[] {
    this.state = state;
    this.clock = 0;
    return [ev];
  }

  /** Choose the fish and its bite as the float lands, so the picture can swim it over in time. */
  protected land(): Ev[] {
    const { t, rng } = this;
    this.kind = pick(this.pool, this.power, t, rng);
    this.biteAt = t.waitMin + rng.next() * (t.waitMax - t.waitMin);
    const last = Math.max(0.5, this.biteAt - 0.35);
    this.nibbles = Array.from({ length: rng.int(t.nibblesMax + 1) }, () => 0.4 + rng.next() * (last - 0.4)).sort((a, b) => a - b);
    return this.go("wait", "land");
  }

  protected end(why: Entry["why"]): Ev[] {
    const got = why === "caught", perfect = got && this.reel!.perfect;
    this.keen = Infinity;
    this.rest = got ? 0 : 0.2;
    this.log.push({ fish: got ? this.kind : null, points: got ? Math.round(this.kind!.points * (perfect ? this.t.perfectBonus : 1)) : 0, perfect, why });
    return this.go(got ? "caught" : "lost", why);
  }
}
