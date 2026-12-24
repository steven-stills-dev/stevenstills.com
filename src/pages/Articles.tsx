import { ARTICLES, SECTIONS, sectionId } from "../articles";
import Cards from "../components/Cards";
import { Stage } from "../components/Liquid";
import { usePageMeta } from "../lib/meta";

/** Every article, in its section. */
export default function Articles() {
  usePageMeta("Articles", "Articles on energy markets, forecasting and the maths behind it, leading technical people, and games, by Steven Stills.");
  const shelves = SECTIONS.map((s) => ({ s, items: ARTICLES.filter((a) => a.section === s) })).filter((x) => x.items.length);
  return (
    <Stage className="page articles">
      <section className="panel intro" data-pour>
        <h1 className="h1">Articles</h1>
        <nav className="jump" aria-label="Sections">{shelves.map(({ s }) => <a key={s} href={`#${sectionId(s)}`}>{s}</a>)}</nav>
      </section>
      {shelves.map(({ s, items }) => (
        <section key={s} id={sectionId(s)} className="shelf" aria-labelledby={`${sectionId(s)}-h`}>
          <div className="sec-h"><h2 id={`${sectionId(s)}-h`}>{s}</h2></div>
          <Cards items={items} />
        </section>
      ))}
    </Stage>
  );
}
