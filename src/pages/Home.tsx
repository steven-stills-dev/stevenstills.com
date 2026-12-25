import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { ARTICLES } from "../articles";
import Cards from "../components/Cards";
import { Pour, Stage } from "../components/Liquid";
import { Fight, Pages, Timeline, Watch } from "../components/TileArt";
import { LINKEDIN, MAIL } from "../components/Nav";
import { usePageMeta } from "../lib/meta";

// the newest article about energy, maths or people takes the big card; one about an app or a game follows it
const lead = ARTICLES.find((a) => a.section !== "Apps and Programmes")!;
const LATEST = [lead, ...ARTICLES.filter((a) => a !== lead)].slice(0, 7);

/** The first screen is who Steven is, their record and the way into the articles and games; the latest articles follow. */
export default function Home() {
  usePageMeta("Steven Stills", "I use my unique experience in front and back end development, in an AI-accelerated world, to bring design and engineering expertise together and build simple, digestible insights.");
  return (
    <Stage className="page">
      <div className="home">
      <section className="panel hero" data-pour aria-labelledby="hero-h">
        <h1 id="hero-h" className="h1">Finding the right insights to build confidence in your data</h1>
        <p className="lede">I use my unique experience in front and back end development, in an <span className="nb">AI-accelerated</span> world, to bring design and engineering expertise together and build simple, digestible insights. I am a talented people leader capable of motivation, empathy and moving the project forward.</p>
        <div className="acts">
          <Pour href={MAIL} primary>Get in touch</Pour>
          <Pour to="/articles">Read the articles</Pour>
        </div>
      </section>

      <figure className="panel photo" data-pour>
        <div className="photo-well"><img src="/img/me_lisbon.jpeg" alt="Steven Stills" width="935" height="1169" /></div>
        <figcaption>
          <b>Steven Stills</b>
          <a className="ic" href={LINKEDIN} target="_blank" rel="noopener" aria-label="Steven on LinkedIn"><ArrowUpRight aria-hidden="true" /></a>
        </figcaption>
      </figure>

      <Link to="/articles#personal-reflections" className="panel tile t-lead" data-pour>
        <span className="tile-t">Leading technical teams</span>
        <Timeline />
        <span className="tile-go quiet" aria-hidden="true"><ArrowUpRight /></span>
        <span><span className="tile-s">since</span><br /><span className="tile-n">2017</span></span>
      </Link>

      <Link to="/about" className="panel tile t-data" data-pour>
        <span className="tile-t">Data and design</span>
        <Watch n={15} unit="years" />
        <span className="tile-go quiet" aria-hidden="true"><ArrowUpRight /></span>
        <span className="tile-s">full-time and contract</span>
      </Link>

      <Link to="/articles" className="panel tile dark t-ex" data-pour>
        <span className="tile-t">Articles</span>
        <span className="tile-go" aria-hidden="true"><ArrowUpRight /></span>
        <Pages />
        <span className="tile-s">Energy, leadership and maths</span>
      </Link>

      <Link to="/games" className="panel tile t-games" data-pour>
        <span className="tile-t">My games</span>
        <Fight />
        <span className="tile-go quiet" aria-hidden="true"><ArrowUpRight /></span>
        <span className="tile-s">SQUAD, FISH MAN and SCRUM</span>
      </Link>
      </div>

      <section className="shelf" aria-labelledby="latest-h">
        <div className="sec-h"><h2 id="latest-h">Latest articles</h2><Pour to="/articles">All articles</Pour></div>
        <Cards items={LATEST} />
      </section>
    </Stage>
  );
}
