import { Pour, Stage } from "../components/Liquid";
import { LINKEDIN, MAIL } from "../components/Nav";
import { usePageMeta } from "../lib/meta";

/** Steven's own account of their work and how to reach them. */
export default function About() {
  usePageMeta("About", "I give you clean insights into your data, helping you understand your domain, de-risk your margin and open up new revenue options.");
  return (
    <Stage className="page about">
      <section className="panel" data-pour aria-labelledby="about-h">
        <h1 id="about-h" className="h1">About</h1>
        <p className="lede">I give you clean insights into your data, helping you understand your domain, de-risk your margin and open up new revenue options.</p>
        <p>I learned the dark art of front-end design first, in 2012. Then I had to pick up engineering and data literacy after that to hit my own goals, so I've always been highly self-driven and laser-focused on the end result.</p>
        <p>I have led technical teams since 2017. I have managed managers, specialists and new starters. I hire and empower people to be better than me and give them the solid foundation to achieve what they are capable of.</p>
        <p>Whether you're a senior leader in an organisation who's lost track of your data stack, or a fresh start-up looking to set up your data pipeline on best principles, I've done this for companies of all sizes over the last 15 years, in full-time and contract employment. Send me a message if you'd like to talk about how I can help, or about your specific business bottlenecks.</p>
        <div className="acts">
          <Pour href={MAIL} primary>Get in touch</Pour>
          <Pour to="/articles">Read the articles</Pour>
          <Pour href={LINKEDIN} ext>LinkedIn</Pour>
        </div>
      </section>
      <figure className="panel photo" data-pour>
        <div className="photo-well"><img src="/img/me_lisbon.jpeg" alt="Steven Stills" width="935" height="1169" /></div>
      </figure>
    </Stage>
  );
}
