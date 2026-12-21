import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export type MenuItem = { href: string; label: string; ext?: boolean; aria?: string };

// slant of the slab, the game's 18px over a 120px row
const SKEW = "skewX(-16.7deg)";
// the squares, coloured warm, cool, warm, cool like the title screen
const SQUARES = ["--sq-red", "--sq-teal", "--sq-orange", "--sq-blue"];
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The game's menu: bare words, one orange slab on the focus, four squares that watch it.
 *  `at` is the section in view; hover and focus take the slab while they last. */
export default function Menu({ items, out, at, label }: { items: MenuItem[]; out: MenuItem[]; at: number; label: string }) {
  const nav = useRef<HTMLElement>(null);
  const slab = useRef<HTMLSpanElement>(null);
  const sqs = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState<number | null>(null);
  const on = hot ?? at;
  // true while a clicked word holds the slab through its scroll
  const hold = useRef(false);

  // point every square's eyes at a spot; they rest near centre and stare only while the title loads
  const look = useCallback((tx: number, ty: number, far = 1.5) => {
    sqs.current?.querySelectorAll<HTMLElement>(".sq").forEach((sq) => {
      const r = sq.getBoundingClientRect();
      const dx = tx - (r.left + r.width / 2), dy = ty - (r.top + r.height * 0.36), d = Math.hypot(dx, dy) || 1;
      sq.style.setProperty("--lx", `${(dx / d) * far}px`);
      sq.style.setProperty("--ly", `${(dy / d) * far}px`);
    });
  }, []);

  // hop the squares in turn, or together when the title lands
  const hop = useCallback((stagger: number) => {
    if (still()) return;
    sqs.current?.querySelectorAll<HTMLElement>(".sq").forEach((sq, i) => {
      sq.animate([
        { transform: "translateY(0)", easing: "cubic-bezier(.3,.7,.6,1)" },
        { transform: "translateY(-14px)", offset: 0.42, easing: "cubic-bezier(.4,0,.7,.3)" },
        { transform: "translateY(0)", offset: 0.83 },
        { transform: "scale(1.14, .86)", offset: 0.86 },
        { transform: "none" },
      ], { duration: 360, delay: i * stagger * 1000 });
      // a blink as it lands
      sq.querySelectorAll("b").forEach((b) => b.animate([{ scale: "1 .3" }, { scale: "1 .3" }], { duration: 120, delay: i * stagger * 1000 + 300 }));
    });
  }, []);

  // slide the slab under the word that has the focus; squash it once it lands
  const place = useCallback(() => {
    const n = nav.current, s = slab.current;
    const w = n?.querySelectorAll<HTMLElement>(".menu-w")[on];
    if (!n || !s) return;
    if (!w) { s.classList.remove("on"); return; }
    const cs = getComputedStyle(n);
    const slide = parseFloat(cs.getPropertyValue("--slide")) || 0, pad = parseFloat(cs.getPropertyValue("--pad")) || 12;
    // offsets ignore the word's idle scale, so this is its focused box
    let ox = 0, oy = 0;
    for (let e: HTMLElement | null = w; e && e !== n; e = e.offsetParent as HTMLElement | null) { ox += e.offsetLeft; oy += e.offsetTop; }
    const h = w.offsetHeight * 1.7;
    const x = ox + slide - pad, y = oy + w.offsetHeight / 2 - h / 2;
    s.style.width = `${w.offsetWidth + pad * 2}px`;
    s.style.height = `${h}px`;
    s.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    s.classList.add("on");
    const r = n.getBoundingClientRect();
    look(r.left + x + w.offsetWidth / 2, r.top + y + h / 2);
  }, [on, look]);

  useLayoutEffect(place, [place]);
  // the slab follows layout changes, such as the fonts arriving or a resize
  useEffect(() => {
    const ro = new ResizeObserver(() => place());
    if (nav.current) ro.observe(nav.current);
    document.fonts?.ready.then(() => place());
    return () => ro.disconnect();
  }, [place]);

  // the squares hop when a person moves the focus, never when scrolling moves the section in view
  useEffect(() => { if (hot != null) hop(0.06); }, [hot, hop]);

  // the slab squashes once it has landed
  useEffect(() => {
    const s = slab.current;
    const land = (e: TransitionEvent) => {
      if (e.propertyName === "transform" && !still()) s?.firstElementChild?.animate([{ transform: `${SKEW} scale(1, 1)` }, { transform: `${SKEW} scale(1.16, .84)` }, { transform: `${SKEW} scale(1, 1)` }], { duration: 160, easing: "ease-out" });
    };
    s?.addEventListener("transitionend", land);
    return () => s?.removeEventListener("transitionend", land);
  }, []);

  // the squares watch the name while it twangs, then hop together when it lands
  useEffect(() => {
    const watch = () => { const el = document.querySelector(".name"); if (el) { const r = el.getBoundingClientRect(); look(r.left + r.width / 3, r.top + r.height / 2, 4); } };
    const land = () => { hop(0); setTimeout(place, 400); };
    window.addEventListener("twang-start", watch);
    window.addEventListener("twang-land", land);
    return () => { window.removeEventListener("twang-start", watch); window.removeEventListener("twang-land", land); };
  }, [hop, look, place]);

  // arrow keys step through every link on the page and wrap round, as in the game; the first press starts from the word in view
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      const step = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
      // an open sheet keeps its own arrow keys, and modified arrows stay with the browser
      if (!step || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || document.querySelector("dialog[open]") || (e.target as Element).closest?.("input, textarea, select, [contenteditable]")) return;
      const links = [...document.querySelectorAll<HTMLElement>(".dash a[href]:not(.skip), .dash button")].filter((x) => x.getClientRects().length);
      let i = links.indexOf(document.activeElement as HTMLElement);
      if (i < 0) i = links.indexOf(nav.current?.querySelectorAll<HTMLElement>(".menu-a")[at] as HTMLElement);
      if (!links.length) return;
      e.preventDefault();
      links[(i + step + links.length) % links.length].focus();
    };
    document.addEventListener("keydown", keys);
    return () => document.removeEventListener("keydown", keys);
  }, [at]);

  // choosing a word flashes it and squashes the slab, without holding up the link
  const choose = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // a pointer click drops the focus ring but keeps the slab on the word until the scroll ends
    if (e.detail > 0) {
      const i = Number(e.currentTarget.dataset.n);
      e.currentTarget.blur();
      setHot(i);
      hold.current = true;
      const free = () => { hold.current = false; setHot(null); };
      // scrollend is missing in some browsers, so a timer also frees it
      const t = setTimeout(free, 1500);
      window.addEventListener("scrollend", () => { clearTimeout(t); free(); }, { once: true });
    }
    if (still()) return;
    const w = e.currentTarget.querySelector(".menu-w");
    w?.animate([{ color: "var(--b-paper)" }, { color: "var(--b-ink)" }, { color: "var(--b-paper)" }, { color: "var(--b-ink)" }], { duration: 240, easing: "steps(4, jump-none)" });
    slab.current?.firstElementChild?.animate([{ transform: `${SKEW} scale(1, 1)` }, { transform: `${SKEW} scale(1.2, .8)` }, { transform: `${SKEW} scale(1, 1)` }], { duration: 160, easing: "ease-out" });
  };

  const word = (x: MenuItem, i: number) => (
    <li key={x.href}>
      <a href={x.href} className="menu-a" data-n={i} style={{ ["--i" as string]: i }} data-on={i === on ? "" : undefined}
        aria-current={i === at && i < items.length ? "true" : undefined} aria-label={x.aria}
        target={x.ext ? "_blank" : undefined} rel={x.ext ? "noopener" : undefined}
        onPointerEnter={(e) => { if (e.pointerType === "mouse" && !nav.current?.contains(document.activeElement)) setHot(i); }} onFocus={() => setHot(i)} onClick={choose}>
        <span className="menu-w">{x.label}</span>
      </a>
    </li>
  );

  return (
    <nav ref={nav} className="menu" aria-label={label}
      onPointerLeave={() => { if (!hold.current && !nav.current?.contains(document.activeElement)) setHot(null); }}
      onBlur={(e) => { if (!hold.current && !nav.current?.contains(e.relatedTarget as Node)) setHot(null); }}>
      <span ref={slab} className="slab" aria-hidden="true"><i /></span>
      <ul>{items.map((x, i) => word(x, i))}</ul>
      {out.length > 0 && <ul className="menu-out">{out.map((x, i) => word(x, items.length + i))}</ul>}
      <div ref={sqs} className="squares" aria-hidden="true">
        {SQUARES.map((c, i) => <span key={c} className="sq" style={{ ["--c" as string]: `var(${c})`, ["--i" as string]: i }}><b /><b /></span>)}
      </div>
    </nav>
  );
}
