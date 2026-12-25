import { Component, Suspense, useLayoutEffect, useRef, type ReactNode } from "react";
import { Routes, Route, useLocation, useNavigationType, Navigate, useParams } from "react-router-dom";
import { usePageMeta } from "./lib/meta";
import { ARTICLES } from "./articles";
import Home from "./pages/Home";
import About from "./pages/About";
import Articles from "./pages/Articles";
import Games from "./pages/Games";
import Squad from "./pages/Squad";
import Nav, { Foot } from "./components/Nav";
import { GooDefs, Pour, Stage } from "./components/Liquid";
import DesignTray from "./components/DesignTray";

/** Where a page should have been: what happened, and the way on. */
function Notice({ title, line, children }: { title: string; line: string; children: ReactNode }) {
  usePageMeta(title, line);
  return (
    <Stage className="page">
      <section className="panel hero" data-pour>
        <h1 className="h1">{title}</h1>
        <p className="lede">{line}</p>
        <div className="acts">{children}</div>
      </section>
    </Stage>
  );
}

/** An address that leads nowhere: an old link or a typo. */
const NotFound = () => (
  <Notice title="There's no page here" line="The address may have changed, or it was one of the older articles I've taken down.">
    <Pour to="/articles" primary>All articles</Pour>
  </Notice>
);

/** A page whose file can't be fetched says so under the header, where React would clear the whole screen. */
class Catch extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render() {
    return !this.state.failed ? this.props.children : (
      <>
        <Notice title="This page didn't load" line="The connection may have dropped, or I may have just updated the site.">
          <Pour href={window.location.pathname} primary>Try again</Pour>
        </Notice>
        <Arrive />
      </>
    );
  }
}

/** While a page's file is on its way. */
function Loading() {
  useLayoutEffect(() => { if (window.scrollY) window.scrollTo(0, 0); }, []);
  return <p className="page loading" role="status">Loading</p>;
}

const places = new Map<string, number>(), followed = new Map<string, [string, number]>();
// a reload, which is also how a phone wakes a sleeping tab, keeps the reader's place
try {
  const store = sessionStorage;
  for (const [k, y] of JSON.parse(store.getItem("ste-places") ?? "[]")) places.set(k, y);
  document.addEventListener("visibilitychange", () => store.setItem("ste-places", JSON.stringify([...places])));
} catch { /* storage blocked: a reload starts at the top */ }

/** Arrives with each page, once its file is here: a new page opens at its top, or at the section asked for, with focus on it; back and forward return to where the reader was, on the link they followed. */
function Arrive() {
  const { pathname, hash, key } = useLocation(), type = useNavigationType(), arriving = useRef(true);
  useLayoutEffect(() => {
    // the first page and every note mark come without a key of their own, so give them one that stays with that step of the history
    if (key === "default" && !window.history.state?.key) window.history.replaceState({ ...window.history.state, key: Math.random().toString(36).slice(2) }, "");
    const here: string = key === "default" ? window.history.state.key : key, main = document.getElementById("main")!, at = arriving.current ? places.get(here) : undefined;
    const same = (href: string) => [...document.querySelectorAll<HTMLElement>(`a[href="${href}"]`)];
    const keep = () => { if (window.location.pathname === pathname) places.set(here, window.scrollY); };
    const note = (e: Event) => { const a = (e.target as Element).closest("a"), href = a?.getAttribute("href"); if (href && !a!.target) followed.set(here, [href, same(href).indexOf(a!)]); };
    if (arriving.current) main.setAttribute("aria-label", main.querySelector("h1")?.textContent ?? "");
    arriving.current = false;
    if (type === "POP" && at !== undefined) requestAnimationFrame(() => {   // once the figures have measured themselves
      window.scrollTo(0, at);
      const [href, n] = followed.get(here) ?? [];
      if (href) same(href)[n!]?.focus({ preventScroll: true });
    });
    else {
      const to = hash ? document.getElementById(hash.slice(1)) : main;
      if (hash) to?.scrollIntoView();
      else if (type !== "POP") window.scrollTo(0, 0);
      if (type !== "POP" && to) { to.tabIndex = -1; to.focus({ preventScroll: true }); }
      keep();
    }
    window.addEventListener("scroll", keep, { passive: true });
    document.addEventListener("click", note, true);   // before the router acts on it
    return () => { window.removeEventListener("scroll", keep); document.removeEventListener("click", note, true); };
  }, [pathname, hash, key, type]);
  return null;
}

/** An article by its slug, or the page for addresses that lead nowhere. */
function ArticleRoute() {
  const { slug } = useParams();
  const a = ARTICLES.find((x) => x.slug === slug);
  return a ? <a.page /> : <NotFound />;
}
/** The five examples became Quick Hits and The Maths; one without an article of its own goes to the list. */
function OldExample() {
  const { slug } = useParams();
  const now = slug === "boosting-vs-regression" ? "gradient-boosting" : slug;
  return <Navigate to={ARTICLES.some((a) => a.slug === now) ? `/${now}` : "/articles"} replace />;
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <GooDefs />
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Catch key={pathname}>{/* a page of its own for each address, so a tap answers at once and one failure doesn't follow the reader around */}
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/articles" element={<Articles />} />
              <Route path="/about" element={<About />} />
              <Route path="/games" element={<Games />} />
              <Route path="/squad" element={<Squad />} />
              <Route path="/examples" element={<Navigate to="/articles" replace />} />
              <Route path="/examples/:slug" element={<OldExample />} />
              <Route path="/escalation" element={<Navigate to="/game-mechanics" replace />} />
              <Route path="/:slug" element={<ArticleRoute />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Arrive />
          </Suspense>
        </Catch>
      </main>
      <Foot />
      <DesignTray />
    </>
  );
}
