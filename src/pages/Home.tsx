import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Blobs, Pour, Ring, Stage, Tank } from "../components/Liquid";
import { LINKEDIN, MAIL } from "../components/Nav";
import { usePageMeta } from "../lib/meta";

/** One screen: who Steven is, his photo, his record, and the way into the examples and the games. */
export default function Home() {
  usePageMeta("Steven Stills", "I use my unique experience in front and back end development, in an AI-accelerated world, to bring design and engineering expertise together and build simple, digestible insights.");
  return (
    <Stage className="page home">
      <section className="panel hero" data-pour aria-labelledby="hero-h">
        <ul className="tags" aria-label="Fields">
          <li className="tag">Energy forecasting</li><li className="tag">Automation</li><li className="tag">Trading</li>
        </ul>
        <h1 id="hero-h" className="h1">Finding the right insights to build confidence in your data</h1>
        <p className="lede">I use my unique experience in front and back end development, in an AI-accelerated world, to bring design and engineering expertise together and build simple, digestible insights. I am a talented people leader capable of motivation, empathy and moving the project forward.</p>
        <div className="acts">
          <Pour href={MAIL} primary>Get in touch</Pour>
          <Pour to="/examples">See the examples</Pour>
        </div>
      </section>

      <figure className="panel photo" data-pour>
        <div className="photo-well"><img src="/img/me_lisbon.jpeg" alt="Steven Stills" width="935" height="1169" /></div>
        <figcaption>
          <b>Steven Stills</b>
          <a className="ic" href={LINKEDIN} target="_blank" rel="noopener" aria-label="Steven on LinkedIn"><ArrowUpRight aria-hidden="true" /></a>
        </figcaption>
      </figure>

      <Link to="/about" className="panel tile t-lead" data-pour>
        <Tank level={9 / 15} />   {/* years leading teams, of fifteen in the work */}
        <span className="tile-t">Leading technical teams</span>
        <span><span className="tile-s">since</span><br /><span className="tile-n">2017</span></span>
      </Link>

      <Link to="/about" className="panel tile t-data" data-pour>
        <span className="tile-t">Data and design</span>
        <Ring share={1}><b>15</b><span>years</span></Ring>
        <span className="tile-s">full-time and contract</span>
      </Link>

      <Link to="/examples" className="panel tile dark t-ex" data-pour>
        <Blobs />
        <span className="tile-go" aria-hidden="true"><ArrowUpRight /></span>
        <span className="tile-cap"><span className="tile-t">Examples</span><br /><span className="tile-s">Batteries, flexibility, forecasting</span></span>
      </Link>

      <Link to="/squad" className="panel tile t-games" data-pour>
        <span className="squares" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} className={i === 2 ? "on" : ""} style={{ ["--i" as string]: i }} />)}</span>
        <span><span className="tile-t">My games</span><br /><span className="tile-s">SQUAD, a grid battler</span></span>
      </Link>
    </Stage>
  );
}
