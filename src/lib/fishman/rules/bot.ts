// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
import type { Reel, Session } from "./fishing.ts";
import { Rng } from "./rng.ts";

/** Steps from one decision to the next, and the furthest wrong it can be about where the fish is, as a share of the water. */
const BEAT = 12, BLUR = 0.12;

/** A player who sees the lake late, misjudges it a little and changes their mind five times a second, as people do: one that never slips says a hard game is easy. It plays the demo and measures the difficulty. */
export class Bot {
  /** How far over the middle of where the zone was heading the fish was, at every step of this fight. */
  private seen: number[] = [];
  private lag: number;
  private eye: Rng;
  private held = false;

  /** `late` is in seconds, at 60 steps a second. `seed` picks its mistakes. */
  constructor(late = 0.15, seed = 1) { this.lag = Math.round(late * 60); this.eye = new Rng(seed); }

  reel(r: Reel): boolean {
    const { seen } = this;
    if (seen.push(r.fish - r.zone - r.span / 2 - r.zoneV * 0.22) % BEAT === 1) this.held = seen[Math.max(0, seen.length - 1 - this.lag)] + (this.eye.next() * 2 - 1) * BLUR > 0;
    return this.held;
  }

  /** Is the button down for a whole trip, casting `far` out of 1? */
  hold(s: Session, far: number): boolean {
    if (s.state === "reel") return this.reel(s.reel!);
    this.seen.length = 0;
    if (s.state === "charge") return s.power < far;
    if (s.state === "bite") return s.clock > this.lag / 60;
    return s.state === "ready" || s.state === "kept" ? s.clock > 0.5 : (s.state === "caught" || s.state === "lost") && s.clock > s.t.resultHold + 0.6;
  }
}
