import { Link } from "react-router-dom";
import { longDate, type ArticleEntry } from "../articles";

// rows of cards on a 12-column grid, chosen so the last row is always full
const A = [6, 3, 3], B = [4, 4, 4], C = [3, 3, 3, 3], D = [6, 6];
const ROWS: Record<number, number[][]> = { 1: [[12]], 2: [D], 3: [B], 4: [D, D], 5: [D, B], 6: [A, B], 7: [A, C], 8: [D, B, B], 9: [A, B, B], 10: [A, B, C], 11: [A, C, C], 12: [A, B, B, B] };

/** A title that never breaks at a hyphen, so "double-ended" stays in one piece. */
export const unbroken = (title: string) => title.split(/(\S+-\S+)/).map((w, i) => (i % 2 ? <span key={i} style={{ whiteSpace: "nowrap" }}>{w}</span> : w));

/** Articles as cards: a picture, the title and the date. The first card of a wide row is the charcoal one. */
export default function Cards({ items, spans }: { items: ArticleEntry[]; spans?: number[] }) {
  const at = spans ?? ROWS[items.length]?.flat() ?? items.map(() => 4);
  return (
    <div className="cards">
      {items.map((a, i) => (
        <Link key={a.slug} to={`/${a.slug}`} className={`panel tile card s${at[i]}${i === 0 && at[0] === 6 ? " dark" : ""}`} data-pour>
          <span className="card-pic">{a.Art && <a.Art />}</span>
          <span className="card-text"><span className="card-t">{unbroken(a.title)}</span><time className="card-d" dateTime={a.date}>{longDate(a.date)}</time></span>
        </Link>
      ))}
    </div>
  );
}
