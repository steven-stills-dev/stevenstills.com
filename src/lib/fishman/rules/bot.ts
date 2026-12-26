// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
import type { Reel, Session } from "./fishing.ts";

/** A player who sees the fish a moment late but knows what their own hand is doing, as people do. It plays the demo and measures the difficulty. */
export class Bot {
  private seen: number[] = [];
  private lag: number;

  /** `late` is in seconds, at 60 steps a second. */
  constructor(late = 0.15) { this.lag = Math.round(late * 60); }

  reel(r: Reel): boolean {
    this.seen.push(r.fish);
    // where the zone will be in a moment, against where the fish was
    return r.zone + r.span / 2 + r.zoneV * 0.22 < this.seen[Math.max(0, this.seen.length - 1 - this.lag)];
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
