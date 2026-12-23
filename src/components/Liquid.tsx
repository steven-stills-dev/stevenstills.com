import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Define the goo filters once per document: embossed or outlined for poured panels, flat for blobs inside tiles. */
export function GooDefs() {
  return (
    <svg className="goo-defs" aria-hidden="true" focusable="false">
      <defs>
        <filter id="goo-emboss" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="b" />
          <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -12" result="goo" />
          <feGaussianBlur in="goo" stdDeviation="11" result="soft" />
          <feOffset in="soft" dx="10" dy="10" result="so" />
          <feFlood floodColor="#A7B2AB" floodOpacity="0.8" />
          <feComposite in2="so" operator="in" result="dark" />
          <feOffset in="soft" dx="-10" dy="-10" result="lo" />
          <feFlood floodColor="#FFFFFF" floodOpacity="0.95" />
          <feComposite in2="lo" operator="in" result="light" />
          <feMerge><feMergeNode in="dark" /><feMergeNode in="light" /><feMergeNode in="goo" /></feMerge>
        </filter>
        <filter id="goo-line" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="b" />
          <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -12" result="goo" />
          <feMorphology in="goo" operator="dilate" radius="1.5" result="fat" />
          <feComposite in="fat" in2="goo" operator="out" result="ring" />
          <feFlood floodColor="#1D2421" />
          <feComposite in2="ring" operator="in" result="line" />
          <feMerge><feMergeNode in="goo" /><feMergeNode in="line" /></feMerge>
        </filter>
        <filter id="goo" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" />
          <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
        </filter>
      </defs>
    </svg>
  );
}

type Box = { x: number; y: number; w: number; h: number; r: number };
const LOADED = performance.now();
const px = (b: Box) => ({ left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px`, borderRadius: `${b.r}px` });

/**
 * Pour every [data-pour] element inside the stage as it first scrolls into view: a drop falls from the panel poured
 * before it, swells, throws off droplets and spreads into the panel's shape through a goo filter, then the real panel
 * takes its place and its contents blur in.
 */
export function Stage({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current!, inner = layer.current!;
    const panels = [...root.querySelectorAll<HTMLElement>("[data-pour]")];
    if (still()) { panels.forEach((p) => p.classList.add("poured")); return; }
    // the first page of a visit gets the full pour; pages reached from the nav pour quicker
    const first = performance.now() - LOADED < 2500;
    const dur = first ? 1150 : 720;
    const link = first ? 0.34 : 0.2;   // a child drop leaves once its parent has spread this far
    const BLOB = "58% 42% 50% 50% / 46% 58% 42% 54%";
    const done: { box: Box; at: number }[] = [];   // panels already poured or pouring, with when each started
    const timers: number[] = [];
    const sync = () => { inner.style.transform = `translate3d(${-scrollX}px, ${-scrollY}px, 0)`; };
    sync();
    addEventListener("scroll", sync, { passive: true });
    const ghost = () => { const g = document.createElement("div"); g.className = "ghost"; inner.appendChild(g); return g; };
    const gone = (a: Animation, g: HTMLElement) => a.finished.then(() => g.remove(), () => g.remove());
    const dot = (x: number, y: number, s: number, extra: Keyframe = {}) => ({ left: `${x - s / 2}px`, top: `${y - s / 2}px`, width: `${s}px`, height: `${s}px`, borderRadius: "50%", ...extra });

    const pour = (el: HTMLElement) => {
      const now = performance.now();
      const r = el.getBoundingClientRect();
      const R = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 28;
      const to: Box = { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, r: R };
      const d = Math.max(36, Math.min(84, to.w * 0.28, to.h * 0.6));
      const tx = to.x + to.w / 2, ty = to.y + Math.min(to.h / 2, 70);
      const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), Math.max(a, b));
      // every drop leaves from the nearest panel above or to its left, so the page grows from one origin
      const gap = (b: Box) => to.y >= b.y + b.h - 8 && to.x < b.x + b.w && to.x + to.w > b.x ? to.y - (b.y + b.h)
        : to.x >= b.x + b.w - 8 && to.y < b.y + b.h && to.y + to.h > b.y ? to.x - (b.x + b.w) : Infinity;
      const parent = done.reduce<{ box: Box; at: number } | null>((best, c) => (gap(c.box) <= (best ? gap(best.box) : Infinity) ? c : best), null);
      const p = parent && gap(parent.box) < 200 ? parent.box : undefined;
      let sx = tx, sy = ty, wx = tx, wy = ty;
      if (p && to.y >= p.y + p.h - 8) {          // below: drip from its bottom edge
        sx = clamp(tx, p.x + p.r + d / 2, p.x + p.w - p.r - d / 2); sy = p.y + p.h;
        wx = sx; wy = (sy + to.y) / 2 + d * 0.45;
      } else if (p && to.x >= p.x + p.w - 8) {   // beside: bud from its right edge
        sx = p.x + p.w; sy = clamp(ty, p.y + p.r + d / 2, p.y + p.h - p.r - d / 2);
        wx = (sx + to.x) / 2 + d * 0.45; wy = sy;
      }
      const lastAt = done.length ? Math.max(...done.map((c) => c.at)) : 0;
      const startAt = Math.max(now + 40, p ? parent!.at + link * dur : now + 60, lastAt + 90);
      const delay = startAt - now;
      done.push({ box: to, at: startAt });

      // the panel itself: a pinpoint swells into a lopsided drop, spreads into the panel and squashes inward to settle
      const inset = (b: Box, n: number): Box => ({ x: b.x + n, y: b.y + n, w: b.w - n * 2, h: b.h - n * 2, r: Math.max(0, b.r - n) });
      const end = inset(to, 6);   // a hair inside, so ghosts of neighbouring panels never bridge
      const squash: Box = { x: end.x + end.w * 0.012, y: end.y - end.h * 0.006, w: end.w * 0.976, h: end.h * 1.012, r: end.r };
      const g = ghost();
      g.animate([
        { ...dot(sx, sy, 6), borderRadius: BLOB, offset: 0, easing: "cubic-bezier(.2,.7,.3,1)" },
        { ...px({ x: wx - d * 0.62, y: wy - d * 0.55, w: d * 1.24, h: d * 1.1, r: 0 }), borderRadius: BLOB, offset: 0.3, easing: "cubic-bezier(.3,.6,.2,1)" },
        { ...px(end), offset: 0.72, easing: "ease-in-out" },
        { ...px(squash), offset: 0.86, easing: "ease-in-out" },
        { ...px(end), offset: 1 },
      ], { duration: dur, delay, fill: "both" });

      // a neck of liquid trails the drop out of its parent, then thins and breaks
      if (p) for (const [k, s] of [[0, d * 0.62], [1, d * 0.42]] as const) {
        const n = ghost();
        gone(n.animate([
          dot(sx, sy, s, { transform: "scale(0)" }),
          dot((sx + wx) / 2, (sy + wy) / 2, s, { transform: "scale(1)", offset: 0.45 }),
          dot(wx, wy, s, { transform: "scale(.2)" }),
        ], { duration: dur * 0.42, delay: delay + k * 50, easing: "cubic-bezier(.4,0,.3,1)", fill: "both" }), n);
      }

      // droplets run off the swelling drop to the panel's lower edge and are drawn back in, inside the panel
      const drops = to.w > 220 ? 3 : 2;
      for (let k = 0; k < drops; k++) {
        const s = d * (0.34 + 0.1 * (k % 2));
        const dx = to.x + to.w * ((k + 1) / (drops + 1));
        const dr = ghost();
        gone(dr.animate([
          dot(wx, wy, s, { transform: "scale(0)" }),
          dot(dx, to.y + to.h - s * 1.15, s, { transform: "scale(1)", offset: 0.55 }),
          dot(dx, to.y + to.h - s * 1.6, s, { transform: "scale(.2)" }),
        ], { duration: dur * 0.85, delay: delay + dur * 0.17 + k * 70, easing: "cubic-bezier(.45,0,.2,1)", fill: "both" }), dr);
      }

      timers.push(window.setTimeout(() => {
        el.classList.add("poured");
        // fade the ghost under the panel, so the goo pinches it away instead of popping
        timers.push(window.setTimeout(() => gone(g.animate({ opacity: [1, 0] }, { duration: 300, fill: "forwards" }), g), 380));
      }, delay + dur * 0.8));
    };

    const io = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting)
        .map((e) => e.target as HTMLElement)
        .sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return ra.top - rb.top || ra.left - rb.left; })
        .forEach((el) => { io.unobserve(el); pour(el); });
    }, { threshold: 0.12 });
    // wait a frame so web fonts and images have laid the panels out
    const raf = requestAnimationFrame(() => panels.forEach((p) => io.observe(p)));
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); timers.forEach(clearTimeout);
      removeEventListener("scroll", sync); inner.replaceChildren();
    };
  }, []);

  return (
    <div ref={ref} className={`stage ${className}`}>
      <div className="goo-layer" aria-hidden="true"><div ref={layer} className="goo-inner" /></div>
      {children}
    </div>
  );
}

/** A charcoal tile of orange liquid blobs that drift, merge and part through the goo filter. */
export function Blobs({ variant = "orbit", label }: { variant?: "orbit" | "gather"; label?: string }) {
  const drops = variant === "gather"
    ? Array.from({ length: 9 }, (_, i) => ({ r: 9 + (i % 3) * 3, a: (i / 9) * 360, i }))
    : [];
  return (
    <svg className={`blobs blobs-${variant}`} viewBox="0 0 200 200" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <radialGradient id={`bl-${variant}`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#FFB088" /><stop offset=".55" stopColor="#FF7A45" /><stop offset="1" stopColor="#F2582A" />
        </radialGradient>
      </defs>
      <g filter="url(#goo)" fill={`url(#bl-${variant})`}>
        {variant === "orbit" && (<>
          <circle className="b b1" cx="112" cy="92" r="44" />
          <circle className="b b2" cx="78" cy="120" r="30" />
          <circle className="b b3" cx="132" cy="128" r="24" />
        </>)}
        {variant === "gather" && (<>
          <circle className="b core" cx="100" cy="100" r="26" />
          {drops.map((d) => <circle key={d.i} className="b drop" cx="100" cy="100" r={d.r}
            style={{ ["--a" as string]: `${d.a}deg`, ["--i" as string]: d.i }} />)}
        </>)}
      </g>
      {variant === "orbit" && <circle className="peach" cx="74" cy="132" r="16" />}
    </svg>
  );
}

/** A tall inset tube of orange liquid whose surface sloshes; level is 0 to 1. */
export function Tank({ level, tide }: { level: number; tide?: boolean }) {
  return (
    <div className={`tank${tide ? " tide" : ""}`} style={{ ["--lv" as string]: level }} aria-hidden="true">
      <div className="tank-liq">
        <svg className="wave" viewBox="0 0 200 20" preserveAspectRatio="none">
          <path d="M0 10 Q25 0 50 10 T100 10 T150 10 T200 10 V20 H0Z" />
        </svg>
      </div>
      <i className="tank-shine" />
    </div>
  );
}

/** An inset ring whose orange arc pours round to the share given, 0 to 1. */
export function Ring({ share, children }: { share: number; children?: ReactNode }) {
  const C = 2 * Math.PI * 42;
  return (
    <div className="ring" style={{ ["--off" as string]: C * (1 - share), ["--c" as string]: C }}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <linearGradient id="ring-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFA06F" /><stop offset="1" stopColor="#F2582A" /></linearGradient>
        </defs>
        <circle className="ring-track" cx="50" cy="50" r="42" />
        <circle className="ring-arc" cx="50" cy="50" r="42" stroke="url(#ring-g)" />
      </svg>
      <div className="ring-in">{children}</div>
    </div>
  );
}

/** A pill button that floods with orange liquid from its drop when hovered, focused or pressed; `to` routes inside the site. */
export function Pour({ href, to, children, ext, back, primary }: { href?: string; to?: string; children: ReactNode; ext?: boolean; back?: boolean; primary?: boolean }) {
  const inner = (<>
    <span className="pour-well" aria-hidden="true">
      <span className="pour-fill"><svg className="pour-edge" viewBox="0 0 24 120" preserveAspectRatio="none"><path d="M0 0 H8 C20 10 2 20 10 30 C20 40 2 50 10 60 C20 70 2 80 10 90 C20 100 2 110 10 120 H0Z" /></svg></span>
    </span>
    <span className="pour-t">{children}</span>
  </>);
  const cls = `pour${back ? " back" : ""}${primary ? " primary" : ""}`;
  return to ? <Link className={cls} to={to}>{inner}</Link>
    : <a className={cls} href={href} {...(ext ? { target: "_blank", rel: "noopener" } : {})}>{inner}</a>;
}

/** A dark dial whose hand sweeps a day and pours an orange arc behind it. */
export function Dial({ label }: { label: string }) {
  return (
    <div className="dial" role="img" aria-label={label}>
      <svg viewBox="0 0 200 200">
        <defs><linearGradient id="dial-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFA471" /><stop offset="1" stopColor="#EC5325" /></linearGradient></defs>
        <circle className="dial-face" cx="100" cy="100" r="70" />
        {[0, 90, 180, 270].map((a) => <line key={a} className="dial-tick" x1="100" y1="22" x2="100" y2="34" transform={`rotate(${a} 100 100)`} />)}
        <circle className="dial-arc" cx="100" cy="100" r="82" pathLength={1} stroke="url(#dial-g)" transform="rotate(-90 100 100)" />
        <line className="dial-hand" x1="100" y1="100" x2="100" y2="40" />
        <circle className="dial-tip" cx="100" cy="18" r="6" />
        <circle className="dial-hub" cx="100" cy="100" r="6" />
      </svg>
    </div>
  );
}

/** Track whether an element has scrolled into view, once. */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (still()) { el.classList.add("seen"); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("seen"); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}
