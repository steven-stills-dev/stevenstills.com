import { useEffect, useRef } from "react";

/** Twang tunables, from the game's title, retimed and scaled for a header. Sizes are shares of the word size. */
const T = {
  hold: 0.45, wind: 0.16, pinch: 0.05, pullTime: 0.5, pull: 0.35, thin: 0.3, lean: 0.22, tense: 0.28, tremble: 0.02,
  fire: 0.07, lag: 0.012, settle: 0.6, ring: 9, overshoot: 0.06, squash: 0.3, rock: 0.25, pop: 0.12, shake: 0.05, shakeTime: 0.3,
  // the word rests upright and unstroked, set like the headline; track is its letter-spacing in em
  phrase: 0.56, thick: 0, gap: 0, italic: 0, overlap: 0, tilt: 0, drop: 0, track: -0.02, loose: 1,
};
const release = T.hold + T.wind + T.pullTime + T.tense;
const impact = release + T.fire;
const KEY = "twanged";

type L = { x: number; size: number; alpha: number; sx: number; sy: number; rot: number; dy: number; skew: number; weight: number };

// fixed per-letter spread from -0.5 to 0.5
const jitter = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v) - 0.5; };
// slow out, fast through, slow in
const inOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const smooth = (k: number) => k * k * (3 - 2 * k);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Every letter at time t. Each letter flies home and rings, then rests set like the headline. */
export function frame(t: number, text: string, word: number, measure: (c: string, size: number) => number): L[] {
  const ps = word * T.phrase, n = text.length;
  const px: number[] = [], wx: number[] = [];
  let x = 0, w = 0;
  for (const c of text) { px.push(x); x += measure(c, ps); wx.push(w); w += measure(c, word) * (1 - T.overlap) + T.track * word; }
  const width = Math.max(1, x);
  return [...text].map((_, i) => {
    const h = jitter(i), u = t - T.hold;
    const l: L = { x: px[i], size: ps, alpha: 1, sx: 1, sy: 1, rot: 0, dy: 0, skew: 0, weight: 0 };
    if (t >= release) {
      // fly home fastest at the end, like a released band, then ring and settle askew
      const from = px[i] * (1 + T.pull), d = T.fire + T.lag * i, r = (t - release) / d;
      if (r < 1) {
        const p = r * r;
        return { ...l, x: from + (wx[i] - from) * p, size: ps + (word * (1 + T.pop) - ps) * p, sx: 1 + 0.5 * T.pull * (1 - p) + 0.4 * Math.sin(Math.PI * p),
          sy: 1 - T.thin + (0.8 - (1 - T.thin)) * p, rot: (-T.lean + (T.lean * 0.6 + T.lean) * p) * (0.5 + T.loose * (h + 0.5)), skew: T.italic * p, weight: p };
      }
      const q = Math.min(t - release - d, T.settle), fade = 1 - q / T.settle;
      const v = Math.exp((-5 * q) / T.settle) * Math.sin(2 * Math.PI * T.ring * q + i) * fade;
      return { ...l, x: wx[i] - T.overshoot * (from - wx[i]) * v, size: word * (1 + T.pop * fade ** 3), sx: 1 - T.squash * v, sy: 1 + T.squash * v,
        rot: 2 * T.tilt * h + T.rock * v * (1 + T.loose * h), dy: 2 * T.drop * word * jitter(i + 7) - 0.1 * word * Math.abs(v) * T.loose * (0.5 + h), skew: T.italic, weight: 1 };
    }
    if (u <= 0) return l;
    // pinch in, then stretch: far letters lead the pull, near ones lag
    let f = 1 + T.pull;
    if (u < T.wind) f = 1 - T.pinch * smooth(u / T.wind);
    else if (u < T.wind + T.pullTime) {
      const k = clamp(((u - T.wind) / T.pullTime) * (1 + 0.4 * T.loose * (px[i] / width - 0.5)));
      f = 1 - T.pinch + (T.pull + T.pinch) * inOut(k);
    }
    // stretch thins the letters and leans them back against the pull
    const s = (f - 1) / T.pull;
    l.x = px[i] * f;
    l.sx = 1 + 0.5 * T.pull * s * (1 + T.loose * h);
    l.sy = 1 - T.thin * s * (1 - 0.5 * T.loose * h);
    l.rot = -T.lean * s * (0.5 + T.loose * (h + 0.5));
    l.dy = -0.12 * ps * s * T.loose * h;
    const hang = u - T.wind - T.pullTime;
    if (hang > 0) {
      // tremble grows while it hangs at full stretch
      const k = Math.min(1, hang / T.tense) * T.tremble * word;
      l.x += Math.sin(hang * 130 + i * 1.7) * k;
      l.dy += Math.sin(hang * 110 + i * 2.3) * k;
      l.rot += Math.sin(hang * 90 + i) * 0.02 * (k / 4);
    }
    return l;
  });
}

/** Seconds until the last letter rests. */
export const length = (n: number) => release + T.fire + T.lag * (n - 1) + T.settle;

/** Steven's name as the game's title: it stretches like elastic and twangs home, once per visit. */
export default function Twang({ text }: { text: string }) {
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const spans = [...el.children] as HTMLElement[];
    const ctx = document.createElement("canvas").getContext("2d")!;
    let raf = 0, t = 0, last = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || sessionStorage.getItem(KEY) === "1";
    const end = length(text.length);

    const draw = () => {
      const cs = getComputedStyle(el);
      const word = parseFloat(cs.fontSize);
      const measure = (c: string, size: number) => { ctx.font = `900 ${size}px ${cs.fontFamily}`; return ctx.measureText(c).width; };
      frame(t, text, word, measure).forEach((l, i) => {
        const st = spans[i].style, k = l.size / word;
        st.opacity = String(l.alpha);
        st.transform = `translate(${l.x}px, ${l.dy}px) rotate(${l.rot}rad) skewX(${-l.skew}rad) scale(${l.sx * k}, ${l.sy * k})`;
        // a wide ink ring thickens the word; a paper ring parts the jammed letters
        const ink = T.thick * word * l.weight, ring = ink + T.gap * word * l.weight;
        st.webkitTextStroke = ink > 0.1 ? `${ink * 2}px var(--b-ink)` : "";
        st.textShadow = ring > 0.1 ? [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `${(Math.cos((a * Math.PI) / 180) * ring).toFixed(1)}px ${(Math.sin((a * Math.PI) / 180) * ring).toFixed(1)}px 0 var(--b-paper)`).join(", ") : "";
      });
      // the title shakes as the first letter lands
      const q = t - impact;
      if (q >= 0 && q < T.shakeTime) {
        const k = (1 - q / T.shakeTime) ** 2 * T.shake * word;
        el.style.translate = `${Math.sin(q * 97) * k}px ${Math.sin(q * 71 + 1.3) * k}px`;
      } else el.style.translate = "";
    };

    const tick = (now: number) => {
      // a slow frame or a hidden tab slows the twang, never skips it
      const step = last ? Math.min((now - last) / 1000, 1 / 30) : 0;
      last = now;
      if (t < impact && t + step >= impact) window.dispatchEvent(new Event("twang-land"));
      t += step;
      draw();
      if (t < end) raf = requestAnimationFrame(tick);
      else sessionStorage.setItem(KEY, "1");
    };

    if (still) { t = end; draw(); }
    else { window.dispatchEvent(new Event("twang-start")); raf = requestAnimationFrame(tick); }
    // redraw the resting word when the fonts arrive or the size changes
    const settle = () => { if (t >= end) draw(); };
    document.fonts?.ready.then(settle);
    const ro = new ResizeObserver(settle);
    ro.observe(el);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [text]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={box} className="tw" aria-hidden="true">
        {[...text].map((c, i) => <span key={i}>{c}</span>)}
      </span>
    </>
  );
}
