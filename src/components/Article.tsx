import { type MouseEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ARTICLES, longDate, sectionId } from "../articles";
import { usePageMeta } from "../lib/meta";
import Cards, { unbroken } from "./Cards";
import { Pour, Stage } from "./Liquid";

/**
 * An article page: its title and picture, the text, and more from the same section.
 * Direct children sit on the reading measure; wrap a figure in <Wide> to break it out.
 */
export function Article({ slug, children }: { slug: string; children: ReactNode }) {
  const a = ARTICLES.find((x) => x.slug === slug)!;
  usePageMeta(a.title, a.line);
  const navigate = useNavigate();
  // a plain link to another page of the site moves there without a reload
  const follow = (e: MouseEvent) => {
    const link = (e.target as Element).closest("a"), to = link?.getAttribute("href");
    if (!to?.startsWith("/") || link!.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };
  const same = ARTICLES.filter((x) => x.section === a.section), k = same.indexOf(a);
  // the next one written, then earlier ones; a section with too few borrows from the rest of the site
  const more = [...same.slice(0, k).reverse(), ...same.slice(k + 1), ...ARTICLES.filter((x) => x.section !== a.section)].slice(0, 3);
  return (
    <Stage key={slug} className="page article">
      <header className="panel ar-head" data-pour>
        <p className="ar-meta"><Link to={`/articles#${sectionId(a.section)}`}>{a.section}</Link><time dateTime={a.date}>{longDate(a.date)}</time>{a.updated && <span>Updated {longDate(a.updated)}</span>}</p>
        <h1 className="h1">{unbroken(a.title)}</h1>
        <p className="lede">{a.line}</p>
        {a.replyTo && (
          <p className="ar-reply well"><span>In reply to</span><a href={a.replyTo.url} target="_blank" rel="noopener">{a.replyTo.title}</a><span>{a.replyTo.outlet}, {longDate(a.replyTo.date)}</span></p>
        )}
        {a.live && <div className="acts"><Pour href={a.live.url} ext primary>{a.live.label}</Pour></div>}
      </header>
      <div className="panel dark ar-pic live" data-pour>{a.Art && <a.Art />}</div>
      <article className={`panel ar-body${a.short ? " short" : ""}`} data-pour onClick={follow}>{children}</article>
      {more.length > 0 && (
        <section className="ar-more" aria-labelledby="more-h">
          <div className="sec-h"><h2 id="more-h">{more.every((x) => x.section === a.section) ? `More from ${a.section}` : "More articles"}</h2><Pour to="/articles">All articles</Pour></div>
          <Cards items={more} spans={more.map(() => 4)} />
        </section>
      )}
    </Stage>
  );
}

/** Reading-measure block of prose. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className="prose">{children}</div>;
}

/** Breakout block for figures, maps and stat rows. */
export function Wide({ children }: { children: ReactNode }) {
  return <div className="wide">{children}</div>;
}

/** Section heading on the reading measure. */
export function Section({ title }: { title: string }) {
  return <h2>{title}</h2>;
}

/** Footnote reference in running text. `k` suffixes the id when the same note is cited more than once, so ids stay unique, and the note's way back leads to the mark that was followed. */
export function Fn({ n, k = "" }: { n: number; k?: string }) {
  const back = () => document.querySelector(`#fn-${n} > a[aria-label]`)?.setAttribute("href", `#ref-${n}${k}`);
  return <sup className="fn"><a href={`#fn-${n}`} id={`ref-${n}${k}`} aria-label={`Note ${n}`} onClick={back}>{n}</a></sup>;
}

/** Numbered notes and sources list. Each note carries its own back-link. */
export function Footnotes({ notes }: { notes: ReactNode[] }) {
  return (
    <section className="footnotes" aria-label="Notes and sources">
      <h2>Notes and sources</h2>
      <ol>
        {notes.map((note, i) => <li key={i} id={`fn-${i + 1}`}>{note} <a href={`#ref-${i + 1}`} aria-label="Back to text">↩</a></li>)}
      </ol>
    </section>
  );
}

/** Big-number stat callouts in a row. */
export function StatRow({ stats }: { stats: { num: string; label: string }[] }) {
  return <div className="stat-row">{stats.map((s) => <div className="well stat" key={s.label}><p className="stat-num">{s.num}</p><p className="stat-label">{s.label}</p></div>)}</div>;
}
