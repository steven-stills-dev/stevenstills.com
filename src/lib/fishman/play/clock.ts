// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
export type Ease = (t: number) => number;
export const linear: Ease = (t) => t;
/** Slow start, fast end: a body speeding up into contact. */
export const into: Ease = (t) => t * t * t;
export const out: Ease = (t) => 1 - (1 - t) ** 3;
export const inOut: Ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
/** Runs past the end and settles back. */
export const back: Ease = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

interface Job { from: number; ms: number; run: (t: number) => void; done: () => void }

/** Game time. Every animation waits on it, so a freeze or a pause holds the whole board at once. */
export class Clock {
  now = 0;
  /** 1 is normal; tests run faster. */
  speed = 1;
  /** Slow motion on the last blow. */
  rate = 1;
  paused = false;
  private frozen = 0;
  private jobs: Job[] = [];

  tween(ms: number, run: (t: number) => void, ease: Ease = out): Promise<void> {
    return new Promise((done) => {
      if (ms <= 0) { run(1); done(); return; }
      run(ease(0));
      this.jobs.push({ from: this.now, ms, run: (t) => run(ease(t)), done });
    });
  }

  wait(ms: number): Promise<void> {
    return this.tween(ms, () => {}, linear);
  }

  /** Hit-stop: hold game time for real milliseconds. */
  freeze(ms: number): void {
    this.frozen = Math.max(this.frozen, ms / this.speed);
  }

  /** Move on by real milliseconds and return how much game time passed. */
  step(real: number): number {
    if (this.paused) return 0;
    const held = Math.min(this.frozen, real);
    this.frozen -= held;
    const dt = (real - held) * this.speed * this.rate;
    this.now += dt;
    for (const j of [...this.jobs]) {
      const t = Math.min(1, (this.now - j.from) / j.ms);
      j.run(t);
      if (t >= 1) { this.jobs.splice(this.jobs.indexOf(j), 1); j.done(); }
    }
    return dt;
  }
}

/** A value that chases its target and overshoots, for squash, slosh and pops. */
export class Spring {
  x: number;
  v = 0;
  to: number;
  private k: number;
  private c: number;

  constructor(at = 0, stiff = 320, damp = 16) {
    this.x = this.to = at;
    this.k = stiff;
    this.c = damp;
  }

  step(ms: number): void {
    // small steps keep a stiff spring stable on slow frames
    for (let left = ms / 1000; left > 0; left -= 0.008) {
      const dt = Math.min(left, 0.008);
      this.v += (this.k * (this.to - this.x) - this.c * this.v) * dt;
      this.x += this.v * dt;
    }
  }

  kick(v: number): void {
    this.v += v;
  }
}
