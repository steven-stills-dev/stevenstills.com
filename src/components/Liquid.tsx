import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { Link, useNavigationType } from "react-router-dom";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Define the goo filters once per document: embossed or outlined for poured panels. */
export function GooDefs() {
  return (
    <svg className="goo-defs" aria-hidden="true" focusable="false">
      <defs>
        {/* the orange liquid, for any drawing on the page: fill="url(#liq)", or liq-v for a standing column */}
        <linearGradient id="liq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFA471" /><stop offset=".6" stopColor="#FE7039" /><stop offset="1" stopColor="#EC5325" /></linearGradient>
        <linearGradient id="liq-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFA471" /><stop offset=".55" stopColor="#FE7039" /><stop offset="1" stopColor="#EC5325" /></linearGradient>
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
        <filter id="goo-s" x="-20%" y="-60%" width="140%" height="220%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="b" />
          <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
        </filter>
      </defs>
    </svg>
  );
}

type Box = { x: number; y: number; w: number; h: number; r: number };
const LOADED = performance.now();
/* drops are placed by transform, which the browser never counts as the page's layout shifting; `k` scales them about their middle */
const px = (b: Box, k = 1) => ({ transform: `translate(${b.x}px, ${b.y}px) scale(${k})`, width: `${b.w}px`, height: `${b.h}px`, borderRadius: `${b.r}px` });
const dot = (x: number, y: number, s: number, k = 1) => ({ ...px({ x: x - s / 2, y: y - s / 2, w: s, h: s, r: 0 }, k), borderRadius: "50%" });

/**
 * Pour the [data-pour] panels that are on screen when a page opens: a drop falls from the panel poured before it, swells,
 * throws off droplets and spreads into the panel's shape through a goo filter, then the real panel takes its place and
 * its contents blur in. Panels off that screen are simply there, so a fast scroll never meets a blank box, and so is a page
 * the reader comes back to.
 */
export function Stage({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const back = useRef(useNavigationType() === "POP" && performance.now() - LOADED > 2500);   // a first visit counts as a POP too

  useLayoutEffect(() => {
    const root = ref.current!, inner = layer.current!;
    const panels = [...root.querySelectorAll<HTMLElement>("[data-pour]")];
    if (still() || back.current) { root.classList.add("open", "still"); panels.forEach((p) => p.classList.add("poured")); return; }
    // the full pour plays once in a browser, on the first page it opens; every page after that pours quicker
    let full = performance.now() - LOADED < 2500;
    try { full &&= !localStorage.getItem("ste-poured"); localStorage.setItem("ste-poured", "1"); } catch { /* storage blocked: each visit counts as the first */ }
    const [dur, link, beat, wait] = full ? [650, 0.25, 60, 600] : [280, 0.1, 25, 90];   // a child drop leaves once its parent has spread by `link`
    const BLOB = "58% 42% 50% 50% / 46% 58% 42% 54%";
    const done: { box: Box; at: number }[] = [];   // panels already poured or pouring, with when each started
    const timers: number[] = [];
    const sync = () => { inner.style.transform = `translate3d(${-scrollX}px, ${-scrollY}px, 0)`; };
    sync();
    addEventListener("scroll", sync, { passive: true });
    const ghost = (dark: boolean) => { const g = document.createElement("div"); g.className = "ghost"; if (dark) g.style.background = "var(--char-2)"; inner.appendChild(g); return g; };
    const gone = (a: Animation, g: HTMLElement) => a.finished.then(() => g.remove(), () => g.remove());

    const pour = (el: HTMLElement) => {
      const now = performance.now(), dark = el.classList.contains("dark");
      el.classList.toggle("quick", !full);
      const r = el.getBoundingClientRect();
      const R = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 28;
      const to: Box = { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: Math.min(r.height, Math.max(200, innerHeight - r.top + 60)), r: R };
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
      const startAt = Math.min(now + wait, Math.max(now + 40, p ? parent!.at + link * dur : 0, lastAt + beat));
      const delay = startAt - now;
      done.push({ box: to, at: startAt });

      // the panel itself: a pinpoint swells into a lopsided drop, spreads into the panel and squashes inward to settle
      const inset = (b: Box, n: number): Box => ({ x: b.x + n, y: b.y + n, w: b.w - n * 2, h: b.h - n * 2, r: Math.max(0, b.r - n) });
      const end = inset(to, 1.5);   // just inside, so ghosts of neighbouring panels never bridge and its outline never doubles
      const squX = Math.min(4, end.w * 0.012), squY = Math.min(3, end.h * 0.006);   // a hair of give, never enough to touch a neighbour
      const squash: Box = { x: end.x + squX, y: end.y - squY, w: end.w - squX * 2, h: end.h + squY * 2, r: end.r };
      const g = ghost(dark);
      g.animate([
        { ...dot(sx, sy, 6), borderRadius: BLOB, offset: 0, easing: "cubic-bezier(.2,.7,.3,1)" },
        { ...px({ x: wx - d * 0.62, y: wy - d * 0.55, w: d * 1.24, h: d * 1.1, r: 0 }), borderRadius: BLOB, offset: 0.3, easing: "cubic-bezier(.3,.6,.2,1)" },
        { ...px(end), offset: 0.72, easing: "ease-in-out" },
        { ...px(squash), offset: 0.86, easing: "ease-in-out" },
        { ...px(end), offset: 1 },
      ], { duration: dur, delay, fill: "both" });

      // a neck of liquid trails the drop out of its parent, then thins and breaks
      if (p) for (const [k, s] of [[0, d * 0.62], [1, d * 0.42]] as const) {
        const n = ghost(dark);
        gone(n.animate([
          dot(sx, sy, s, 0),
          { ...dot((sx + wx) / 2, (sy + wy) / 2, s), offset: 0.45 },
          dot(wx, wy, s, 0.2),
        ], { duration: dur * 0.42, delay: delay + k * 50, easing: "cubic-bezier(.4,0,.3,1)", fill: "both" }), n);
      }

      // droplets run off the swelling drop to the panel's lower edge and are drawn back in, inside the panel
      const drops = to.w > 220 ? 3 : 2;
      for (let k = 0; k < drops; k++) {
        const s = d * (0.34 + 0.1 * (k % 2));
        const dx = to.x + to.w * ((k + 1) / (drops + 1));
        const dr = ghost(dark);
        gone(dr.animate([
          dot(wx, wy, s, 0),
          { ...dot(dx, to.y + to.h - s * 1.15, s), offset: 0.55 },
          dot(dx, to.y + to.h - s * 1.6, s, 0.2),
        ], { duration: dur * 0.85, delay: delay + dur * 0.17 + k * 70, easing: "cubic-bezier(.45,0,.2,1)", fill: "both" }), dr);
      }

      timers.push(window.setTimeout(() => {
        root.classList.add("open");   // section headings arrive with the first panel, never alone on an empty page
        el.classList.add("poured");
        // fade the ghost under the panel, so the goo pinches it away instead of popping
        timers.push(window.setTimeout(() => gone(g.animate({ opacity: [1, 0] }, { duration: 300, fill: "forwards" }), g), 380));
      }, delay + dur * 0.72));
    };

    let left = false;
    const start = () => {
      if (left) return;
      const on: { p: HTMLElement; r: DOMRect }[] = [];
      for (const p of panels) {
        const r = p.getBoundingClientRect();
        if (r.top < innerHeight - 24 && r.bottom > 0) on.push({ p, r }); else p.classList.add("poured", "quick");
      }
      if (!on.length) root.classList.add("open");
      on.sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left).forEach(({ p }) => pour(p));
    };
    // the drops are aimed once the typeface has set the panels' final sizes, or after 400 ms without it
    const raf = requestAnimationFrame(() => Promise.race([document.fonts.load("1em Geist").catch(() => {}), new Promise((r) => setTimeout(r, 400))]).then(start));
    return () => {
      left = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout);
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

/** Mark an element `seen` the first time it scrolls into view, once the panel around it has poured. */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const go = () => el.classList.add("seen");
    if (still()) { go(); return; }
    let mo: MutationObserver | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const panel = el.closest("[data-pour]:not(.poured)");
      if (!panel) { go(); return; }
      mo = new MutationObserver(() => { if (panel.classList.contains("poured")) { mo!.disconnect(); go(); } });
      mo.observe(panel, { attributes: true, attributeFilter: ["class"] });
    }, { rootMargin: "0px 0px -30% 0px" });   // a share of the window, because a tall chart on a short one never shows a share of itself
    io.observe(el); window.addEventListener("beforeprint", go);
    return () => { io.disconnect(); mo?.disconnect(); window.removeEventListener("beforeprint", go); };
  }, []);
  return ref;
}
