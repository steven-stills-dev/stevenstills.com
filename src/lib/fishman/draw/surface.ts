// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
/** Columns of water, each pulled by its neighbours and back to rest, so a knock runs along the top as a wave. */
export class Surface {
  /** Where the top of each column is drawn, in pixels from rest, down being positive as on the screen. */
  top = new Float32Array(2);
  private h = new Float32Array(2);
  private v = new Float32Array(2);
  private left = 0;
  private time = 0;
  /** Height of the slow swell that never stops, in pixels. */
  swell = 2.5;
  /** Pixels between columns. */
  gap = 7;

  resize(width: number): void {
    const n = Math.max(2, Math.ceil(width / this.gap) + 1);
    if (n === this.h.length) return;
    this.top = new Float32Array(n);
    this.h = new Float32Array(n);
    this.v = new Float32Array(n);
  }

  step(ms: number): void {
    const { h, v, top } = this, dt = 1 / 120;
    this.time += ms / 1000;
    for (this.left = Math.min(0.1, this.left + ms / 1000); this.left >= dt; this.left -= dt) {
      for (let i = 0; i < h.length; i++) {
        const l = h[i - 1] ?? h[i], r = h[i + 1] ?? h[i];
        v[i] += (1500 * (l + r - 2 * h[i]) - 14 * h[i] - 1.7 * v[i]) * dt;
      }
      for (let i = 0; i < h.length; i++) h[i] += v[i] * dt;
    }
    for (let i = 0; i < h.length; i++) top[i] = h[i] + (Math.sin(i * this.gap * 0.018 + this.time * 1.3) + Math.sin(i * this.gap * 0.041 - this.time * 1.9) * 0.5) * this.swell;
  }

  /** Push the water at x down, or up with a negative speed, over so many pixels each side. */
  poke(x: number, speed: number, wide = 18): void {
    for (let i = Math.max(0, Math.floor((x - wide) / this.gap)); i <= Math.min(this.v.length - 1, (x + wide) / this.gap); i++) {
      const d = (i * this.gap - x) / wide;
      if (Math.abs(d) < 1) this.v[i] += speed * (1 - d * d);
    }
  }

  at(x: number): number {
    const i = Math.min(this.top.length - 1.001, Math.max(0, x / this.gap)), k = Math.floor(i);
    return this.top[k] + (this.top[k + 1] - this.top[k]) * (i - k);
  }
}
