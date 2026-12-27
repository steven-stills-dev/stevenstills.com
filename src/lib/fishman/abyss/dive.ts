// Copied from FISH MAN ABYSS by scripts/scaling-a-game/build.ts. Change it there, not here.
import { EASIER, NORMAL, Reel, Session, type Entry, type Ev, type Rarity, type Tuning } from "../rules/fishing.ts";
import type { Rng } from "../rules/rng.ts";
import { BAITS, GEAR, eaten, known, type Bait, type Kit } from "./kit.ts";
import { WATERS } from "./waters.ts";
import { CREATURES, class4, down, type Creature } from "./pool.ts";

export interface Deep extends Tuning {
  /** Seconds he winds up for. There's no meter: the cast always lands in the same place, and how deep to go is the choice. */
  windUp: number;
  /** Seconds the hook takes to sink through one water. */
  sink: number;
  /** How many times as fast it falls past waters with nothing new in them, on its way to the last two it can reach. */
  rush: number;
  /** Creatures in each water. */
  crowd: number;
  /** How much longer the fight takes for each water it starts under the surface. */
  haul: number;
  /** How much of the catch window each water squeezes away. */
  press: number;
}
export const DEEP: Deep = { ...NORMAL, resultHold: 1.25, waitMin: 0.8, waitMax: 1.9, nibblesMax: 2, windUp: 0.35, sink: 1.7, rush: 3, crowd: 3, haul: 0.06, press: 0.055 };
export const GENTLE: Deep = { ...EASIER, drainRate: 0.1, resultHold: 1.25, waitMin: 0.8, waitMax: 1.9, nibblesMax: 2, windUp: 0.35, sink: 3.4, rush: 3, crowd: 3, haul: 0.06, press: 0.055 };

/** Seconds from a catch until its card is up. */
export const card = (c: Creature): number => c.takes?.[0] ?? 0.8;

/** A creature that is down there on this cast: how deep, in waters, and which side of the line. */
export interface Shadow { kind: Creature; v: number; side: 1 | -1 }

/** How hard a creature fights. It starts from how rare it is, gains four tenths of a step for each water further down, and a step and a quarter for each size it is too long for the rod. */
export const strain = (c: Creature, rod: number): number => c.hard + c.water * 0.4 + class4(c.long / GEAR.rod[rod].does) * 1.25;

/** FISH MAN's session, with a sink between the cast and the bite. It never ends, because the kit carries on. */
export class Dive extends Session {
  declare kind: Creature | null;
  declare t: Deep;
  kit: Kit;
  shadows: Shadow[] = [];
  /** The one that is after the bait. */
  prey: Shadow | null = null;
  sinking = false;
  /** The bait that went in with the hook. He can choose another on the way down, but that is for the next cast. */
  hung: Bait = "krill";
  /** How many times a press has come too soon for the one that is after the bait. */
  private frights = 0;
  /** How deep the hook was when it stopped sinking, or is now while it sinks, in waters. */
  v = 0;
  /** How fast it is falling, in waters a second. */
  fall = 0;

  constructor(t: Deep, rng: Rng, kit: Kit) {
    super(t, rng, CREATURES);
    this.kit = kit;
  }

  override get castsLeft(): number { return 1; }
  /** The points he has to spend, not the ones won on this visit. */
  override get total(): number { return this.kit.points; }
  /** Has a press already asked for the next cast, with something still on its way home? */
  get eager(): boolean { return this.state === "home" && this.keen < Infinity; }
  /** How deep the line goes, in waters. */
  get reach(): number { return down(GEAR.line[this.kit.line].does); }
  /** How deep the hook is now. The fight hauls it up, so a creature that is nearly landed is nearly at the top, and one that is winning takes it further down. */
  get depth(): number {
    if (this.state !== "reel") return this.v;
    const { progress: p } = this.reel!, s = this.t.startProgress;
    return p >= s ? (this.v * (1 - p)) / (1 - s) : Math.min(this.reach, this.v + s - p);
  }
  /** Which water the hook is in, of the ones he knows. A line that ends on the border of two is still in the upper one. */
  get water(): number { return Math.min(known(this.kit), this.reach, Math.floor(this.depth + 0.02) + 1) - 1; }
  /** What a press would bring to the hook now: the nearest creature the line can reach, in a water he knows about. */
  get near(): Shadow | null {
    return this.shadows.reduce<Shadow | null>((best, s) => (s.v <= this.reach + 0.001 && s.kind.water < known(this.kit) && (!best || Math.abs(s.v - this.v) < Math.abs(best.v - this.v)) ? s : best), null);
  }

  /** The numbers for this fight: the reel makes the liquid taller, the sea over it squeezes some of that away, and a haul from further down takes longer. Until he has caught something it's as easy as it gets. */
  private fight(): Deep {
    const { kit } = this, t = kit.line || Object.keys(kit.caught).length ? this.t : { ...GENTLE, drainRate: EASIER.drainRate }, slow = 1 + t.haul * this.v;
    return { ...t, zoneSize: t.zoneSize * (1 + GEAR.reel[kit.reel].does / 100 - t.press * this.kind!.water), fillRate: t.fillRate / slow, drainRate: t.drainRate / slow };
  }

  override tune(t: Tuning): void {
    super.tune(t);
    if (this.state !== "reel") return;
    this.reel!.t = this.fight();
    this.reel!.kind.hard = strain(this.kind!, this.kit.rod) as Creature["hard"];
  }

  override step(dt: number, held: boolean): Ev[] {
    const { state, t } = this;
    if (!(state === "caught" ? this.clock < card(this.kind!) : ["home", "lost", "charge", "wait", "bite"].includes(state))) return super.step(dt, held);
    // a blocked button counts as up until it is let go
    if (this.blocked) { this.blocked = held; held = false; }
    const pressed = held && !this.was;
    this.was = held;
    this.clock += dt;
    // there is nothing to accept yet, so a press left over from the fight doesn't count
    if (state === "caught") return [];
    if (state === "home") {
      // a tap while it flies casts as soon as it has landed
      if (pressed && this.clock > 0.35) this.keen = 0;
      return this.clock >= (this.kind!.takes?.[1] ?? t.homeTime) ? this.go("ready") : [];
    }
    if (state === "lost") {
      // the empty hook comes back up by itself, and a press on its way casts again as soon as it has. One left over from the fight doesn't count
      if (pressed && this.clock > (t.hookWindow < Infinity ? 0.5 : NORMAL.resultHold)) this.keen = 0;
      if (this.clock > 0.6) this.v = Math.max(0, this.v - dt * 3);
      if (this.v || this.clock < NORMAL.resultHold) return [];
      this.rest = 0;
      return this.go("ready");
    }
    if (state === "charge") {
      this.power = Math.min(1, this.clock / t.windUp);
      return this.power < 1 ? [] : this.go("fly", "cast");
    }
    if (state === "bite") {
      if (!pressed) return this.clock >= t.hookWindow ? this.end("missed") : [];
      this.reel = new Reel({ ...this.kind!, hard: strain(this.kind!, this.kit.rod) as Creature["hard"] }, this.fight(), this.rng);
      return this.go("reel", "hooked");
    }
    if (this.sinking) {
      const { v, reach, kit } = this, slow = v > reach - 2 || this.shadows.some((s) => !kit.caught[s.kind.id] && s.v <= reach && s.v - v > -0.15 && s.v - v < 0.45);
      this.fall += ((slow ? 1 : t.rush) / t.sink - this.fall) * Math.min(1, dt * 7);
      this.v = Math.min(reach, v + dt * this.fall);
      // each line stops right over the next water, so this is the first time a longer one goes through
      if (this.v > known(kit) + 0.01) kit.deep = known(kit) + 1;
      return pressed || this.v >= this.reach ? this.settle() : [];
    }
    // pulling too soon frightens it back, and the third time it's off with the bait. On the easier setting it always comes back, and only the first one keeps it waiting. A second tap straight after the stop doesn't count
    if (pressed && this.clock > 0.3) {
      const easy = t.hookWindow === Infinity;
      if (++this.frights > 2 && !easy) return this.end("missed");
      if (this.frights === 1 || !easy) this.biteAt = Math.max(this.biteAt, this.clock + 0.9);
      return ["early"];
    }
    if (this.clock >= this.biteAt) return this.go("bite");
    const before = this.nibbles.length;
    this.nibbles = this.nibbles.filter((at) => at > this.clock);
    return this.nibbles.length < before ? ["nibble"] : [];
  }

  /** Fill every water as the hook goes in, even the ones it can't reach, so there is always something to want. */
  protected override land(): Ev[] {
    const { rng, t } = this, draws = BAITS[(this.hung = this.kit.bait)].draws;
    this.shadows = [];
    this.kind = this.prey = null;
    this.v = 0;
    this.fall = 1 / t.sink;
    this.sinking = true;
    for (let water = 0; water < WATERS.length; water++) {
      const here = CREATURES.filter((c) => c.water === water);
      for (let n = 0; n < t.crowd; n++) {
        const side = (water * t.crowd + n) % 2 ? 1 : -1, beside = this.shadows.filter((o) => o.side === side);
        let one!: Shadow, room = -1;
        // the ones on the same side of the line keep out of each other's way, as far as there is room
        for (let i = 0; i < 40 && room < 0.3; i++) {
          let roll = rng.next() * 100;
          const kind = here.find((c) => (roll -= draws[c.rarity as Rarity]) < 0) ?? here[0], [lo, hi] = kind.lives.map(down), v = lo + rng.next() * (hi - lo), clear = Math.min(...beside.map((o) => Math.abs(o.v - v)));
          if (clear > room) { one = { kind, v, side }; room = clear; }
        }
        this.shadows.push(one);
      }
    }
    return this.go("wait", "land");
  }

  /** The hook stops, and the nearest creature comes to see what it is. */
  private settle(): Ev[] {
    const { rng, t } = this;
    this.sinking = false;
    this.clock = this.frights = 0;
    this.prey = this.near;
    this.kind = this.prey!.kind;
    this.biteAt = t.waitMin + rng.next() * (t.waitMax - t.waitMin) + Math.abs(this.prey!.v - this.v);
    this.nibbles = Array.from({ length: rng.int(t.nibblesMax + 1) }, () => this.biteAt * (0.5 + rng.next() * 0.35)).sort((a, b) => a - b);
    return ["stop"];
  }

  protected override end(why: Entry["why"]): Ev[] {
    // a creature that gets away has dragged the hook down with it
    if (why === "lost") this.v = this.depth;
    const evs = super.end(why), { kit } = this;
    kit.casts++;
    eaten(kit, this.hung);
    if (why === "caught") {
      kit.points += this.last!.points;
      kit.caught[this.kind!.id] = (kit.caught[this.kind!.id] ?? 0) + 1;
      this.v = 0;
    }
    return evs;
  }
}
