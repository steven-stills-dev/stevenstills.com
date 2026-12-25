import { useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Linkedin, Mail } from "lucide-react";
import { ARTICLES } from "../articles";

export const MAIL = "mailto:stevenprusinskistills@proton.me";
export const LINKEDIN = "https://www.linkedin.com/in/steven-stills";
const LINKS = [
  { to: "/", label: "Home" },
  { to: "/articles", label: "Articles" },
  { to: "/games", label: "Games" },
  { to: "/about", label: "About" },
];

/** The floating pill at the top of every page; a raised knob slides like a drop to the page in view. */
export default function Nav() {
  const { pathname } = useLocation();
  const path = ARTICLES.some((a) => `/${a.slug}` === pathname) ? "/articles" : pathname === "/squad" ? "/games" : pathname;   // an article sits under Articles, and a game under Games
  const at = LINKS.findIndex((l) => (l.to === "/" ? path === "/" : path.startsWith(l.to)));
  const bar = useRef<HTMLDivElement>(null);
  const well = useRef<HTMLElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const [knob, setKnob] = useState<{ l: number; r: number; t: number; b: number; dir: number } | null>(null);

  useLayoutEffect(() => {
    const place = () => {
      const a = links.current[at], w = well.current, [name, ...rest] = [...bar.current!.children] as HTMLElement[];
      document.documentElement.toggleAttribute("data-nav-tall", rest.some((e) => e.offsetTop > name.offsetTop + name.offsetHeight / 2));
      if (!a || !w || !a.offsetWidth) { setKnob(null); return; }
      const l = a.offsetLeft, r = w.clientWidth - l - a.offsetWidth, t = a.offsetTop, b = w.clientHeight - t - a.offsetHeight;
      setKnob((k) => ({ l, r, t, b, dir: k ? Math.sign(l - k.l) || k.dir : 1 }));
    };
    place();
    const seen = new ResizeObserver(place);   // the window, the fonts arriving and the reader's text size all move the links
    for (const e of [bar.current, ...links.current]) if (e) seen.observe(e);
    return () => seen.disconnect();
  }, [at]);

  return (
    <header className="nav">
      <div ref={bar} className="nav-in">
        <Link to="/" className="nav-name">Steven Stills</Link>
        <nav ref={well} className="nav-well" aria-label="Pages">
          {knob && <span className="nav-knob" data-dir={knob.dir} style={{ left: knob.l, right: knob.r, top: knob.t, bottom: knob.b }} aria-hidden="true" />}
          {LINKS.map((l, i) => (
            <Link key={l.to} ref={(e) => { links.current[i] = e; }} to={l.to} aria-current={i === at ? "page" : undefined}>{l.label}</Link>
          ))}
        </nav>
        <div className="nav-out">
          <a className="ic" href={MAIL} aria-label="Email Steven"><Mail aria-hidden="true" /></a>
          <a className="ic" href={LINKEDIN} target="_blank" rel="noopener" aria-label="Steven on LinkedIn"><Linkedin aria-hidden="true" /></a>
        </div>
      </div>
    </header>
  );
}

/** The inset strip that closes every page. */
export function Foot() {
  return (
    <footer className="foot">
      <div className="foot-in">
        <span>© 2026 Steven Stills</span>
        <nav aria-label="Contact">
          <a href={MAIL}>stevenprusinskistills@proton.me</a>
          <a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a>
        </nav>
      </div>
    </footer>
  );
}
