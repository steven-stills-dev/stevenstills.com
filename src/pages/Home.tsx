import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { INSIGHTS, type Insight } from "../insights";
import Figure from "../components/Figure";
import Picture, { hasPicture } from "../components/Picture";
import Turbine from "../components/Turbine";
import Menu from "../components/Menu";
import Twang from "../components/Twang";
import { Cells, Unit } from "../components/SquadExplainer";
import { usePageMeta } from "../lib/meta";
import "./dash.css";

const MAIL = "mailto:stevenprusinskistills@proton.me";
const LINKEDIN = "https://www.linkedin.com/in/steven-stills";
// production shows an under-construction panel in place of the insights and the archive; add ?soon to see it locally
const SOON = import.meta.env.PROD || new URLSearchParams(window.location.search).has("soon");
const SECTIONS = [
  { id: "top", label: "Home" },
  { id: "insights", label: "Insights" },
  { id: "archive", label: "Archive" },
  { id: "about", label: "About" },
].filter((s) => !SOON || s.id === "top" || s.id === "about");
const N = INSIGHTS.length;
// a strip of the SQUAD board: warm units on the left facing cool ones; [col, row, colour, w, h]
const BOARD: [number, number, string, number, number][] = [
  [6, 0, "--sq-red", 1, 1], [5, 1, "--sq-orange", 2, 1], [5, 2, "--sq-amber", 2, 2], [6, 4, "--sq-red", 1, 1], [4, 4, "--sq-red", 1, 1], [5, 4, "--sq-red", 1, 1],
  [7, 0, "--sq-blue", 1, 1], [7, 1, "--sq-teal", 2, 2], [7, 3, "--sq-indigo", 1, 1], [8, 3, "--sq-blue", 1, 1], [7, 4, "--sq-teal", 1, 1],
];
const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** The whole site on one page: who Steven is, the insights as a grid of panels, the archive and how to reach him. */
export default function Home() {
  usePageMeta("Steven Stills", "I use my unique experience in front and back end development, in an AI-accelerated world, to bring design and engineering expertise together and build simple, digestible insights.");
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const open = SOON ? -1 : INSIGHTS.findIndex((it) => it.slug === params.get("i"));
  const [at, setAt] = useState(0);
  // the insight in the big panel: the newest, or whichever small panel the pointer or focus is on
  const [show, setShow] = useState(0);
  const sheet = useRef<HTMLDialogElement>(null);
  const from = useRef<{ x: number; y: number } | null>(null);
  const it = open >= 0 ? INSIGHTS[open] : null;

  useEffect(() => { document.documentElement.classList.add("dash-on"); return () => document.documentElement.classList.remove("dash-on"); }, []);

  // the rail marks whichever section is crossing the middle of the window
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setAt(SECTIONS.findIndex((s) => s.id === e.target.id));
    }, { rootMargin: "-45% 0px -50% 0px" });
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  /** Open an insight, or close the sheet with null. The hash is kept so the page does not jump. */
  const go = (slug: string | null) => navigate({ search: slug ? `?i=${slug}` : "", hash }, { replace: open >= 0 && slug !== null, preventScrollReset: true });
  const pick = (e: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let the browser open a new tab
    e.preventDefault();
    // the sheet grows from the panel that was clicked
    const r = e.currentTarget.getBoundingClientRect();
    from.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    go(slug);
  };

  useEffect(() => {
    const d = sheet.current;
    if (!d) return;
    if (open >= 0 && !d.open) {
      d.showModal();
      const r = d.getBoundingClientRect(), p = from.current;
      d.style.transformOrigin = p ? `${p.x - r.left}px ${p.y - r.top}px` : "";
    }
    if (open < 0 && d.open) d.close();
  }, [open]);

  const turn = (d: number) => go(INSIGHTS[(open + d + N) % N].slug);
  const tile = (x: Insight, i: number, feat = false) => (
    <a key={feat ? "feat" : x.slug} className={`panel tile${feat ? " feat" : ""}`} href={`?i=${x.slug}`} onClick={(e) => pick(e, x.slug)}
      onPointerEnter={feat ? undefined : (e) => { if (e.pointerType === "mouse") setShow(i); }} onFocus={feat ? undefined : () => setShow(i)} style={{ ["--i" as string]: Math.min(2 + i, 8) }}>
      {/* keyed by insight, so the big panel's figure and title change with a fade instead of a jump */}
      <span className="fig" key={`${x.slug}-fig`}>{hasPicture(x) ? <Picture x={x} /> : <Figure fig={x.figure} bare />}</span>
      <span className="tile-t" key={`${x.slug}-t`}>{x.title}</span>
    </a>
  );

  return (
    <div className="dash">
      {!SOON && <a className="skip" href="#insights">Skip to the insights</a>}

      <Menu label="Sections" at={at} items={[...SECTIONS.map((x) => ({ href: `#${x.id}`, label: x.label })), { href: "/squad", label: "Games" }]}
        out={[{ href: MAIL, label: "Email", aria: "Email Steven" }, { href: LINKEDIN, label: "LinkedIn", ext: true, aria: "Steven on LinkedIn" }]} />

      <main className="grid">
        <section id="top" className="panel hero" style={{ ["--i" as string]: 0 }}>
          <p className="name" translate="no"><Twang text="Steven Stills" /></p>
          <h1 className="d-h">Finding the right insights to build confidence in your data</h1>
          <p className="d-lede">I use my unique experience in front and back end development, in an AI-accelerated world, to bring design and engineering expertise together and build simple, digestible insights. I am a talented people leader capable of motivation, empathy and moving the project forward.</p>
          <div className="actions">
            <a className="d-btn" href={MAIL}>Get in touch</a>
            <a className="d-btn ghost" href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a>
          </div>
        </section>
        <div className="panel portrait" style={{ ["--i" as string]: 1 }}>
          <img src="/img/me_lisbon.jpeg" alt="Steven Stills" width="935" height="1169" />
        </div>

        {SOON ? (
          <section className="panel soon">
            <Turbine />
            <p>Sorry my articles are down whilst I move from longform content to short digestible insights. I'll be up and running within the week. Thanks for stopping by and hope to see you soon.</p>
          </section>
        ) : (<>
        <section id="insights" className="insights" aria-labelledby="insights-h" onPointerLeave={() => setShow(0)}>
          <h2 id="insights-h" className="sr-only">Insights</h2>
          {tile(INSIGHTS[show], 0, true)}
          {INSIGHTS.slice(1).map((x, i) => tile(x, i + 1))}
        </section>

        <section id="archive" className="panel archive" aria-labelledby="archive-h">
          <h2 id="archive-h" className="panel-h">Archive</h2>
          <ul>
            {[...INSIGHTS].sort((a, b) => b.date.localeCompare(a.date)).map((x) => (
              <li key={x.slug}>
                <a href={`?i=${x.slug}`} onClick={(e) => pick(e, x.slug)}>
                  <time dateTime={x.date}>{shortDate.format(new Date(x.date))}</time>
                  <span>{x.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        </>)}

        <section id="about" className="panel about" aria-labelledby="about-h">
          <h2 id="about-h" className="panel-h">About</h2>
          <p className="d-lede">I give you clean insights into your data, helping you understand your domain, de-risk your margin and open up new revenue options.</p>
          <p>I learned the dark art of front-end design first, in 2012. Then I had to pick up engineering and data literacy after that to hit my own goals, so I've always been highly self-driven and laser-focused on the end result.</p>
          <p>I have led technical teams since 2017. I have managed managers, specialists and new starters. I hire and empower people to be better than me and give them the solid foundation to achieve what they are capable of.</p>
          <p>Whether you're a senior leader in an organisation who's lost track of your data stack, or a fresh start-up looking to set up your data pipeline on best principles, I've done this for companies of all sizes over the last 15 years, in full-time and contract employment. Send me a message if you'd like to talk about how I can help, or about your specific business bottlenecks.</p>
          <div className="actions">
            <a className="d-btn" href={MAIL}>Get in touch</a>
            <a className="d-btn ghost" href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a>
          </div>
        </section>

        <a className="panel games" href="/squad" style={{ ["--i" as string]: 3 }}>
          <h2 className="panel-h">My games</h2>
          <svg viewBox="0 0 284 104" aria-hidden="true">
            <Cells x={0} y={0} cols={14} rows={5} s={20} />
            {BOARD.map(([x, y, c, w, h], i) => <g key={i} className="hop" style={{ ["--i" as string]: i }}><Unit x={x * 20 + 2} y={y * 20 + 2} w={w * 20 - 4} h={h * 20 - 4} fill={c} /></g>)}
          </svg>
          <span className="games-t">SQUAD <span aria-hidden="true">→</span></span>
        </a>

        <footer className="tb">
          <span>© 2026 Steven Stills</span>
          <a href={MAIL} className="tb-mail">stevenprusinskistills@proton.me</a>
          <a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a>
        </footer>
      </main>

      <dialog ref={sheet} className="sheet" aria-labelledby="sheet-h" onClose={() => { if (open >= 0) go(null); }}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") turn(1); else if (e.key === "ArrowLeft") turn(-1); }}>
        {it && (
          <article className="sheet-in" key={it.slug}>
            <header className="sheet-top">
              <h2 id="sheet-h" className="sheet-h" tabIndex={-1} autoFocus>{it.title}</h2>
              <button type="button" className="d-icon" aria-label="Close" onClick={() => sheet.current?.close()}><X aria-hidden="true" /></button>
            </header>
            <div className="fig" role="img" aria-label={it.alt}><Figure fig={it.figure} /></div>
            <p className="sheet-line">{it.line}</p>
            <footer className="sheet-foot">
              <p className="sheet-src"><time dateTime={it.date}>{longDate.format(new Date(it.date))}</time> · <a href={it.source.url} target="_blank" rel="noopener">{it.source.label}</a></p>
              <div className="sheet-turn">
                <button type="button" className="d-icon" aria-label="Previous insight" onClick={() => turn(-1)}><ChevronLeft aria-hidden="true" /></button>
                <button type="button" className="d-icon" aria-label="Next insight" onClick={() => turn(1)}><ChevronRight aria-hidden="true" /></button>
              </div>
            </footer>
          </article>
        )}
      </dialog>
    </div>
  );
}
