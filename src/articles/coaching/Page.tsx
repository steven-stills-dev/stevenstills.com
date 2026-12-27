import { Article, Section, Wide } from "../../components/Article";
import { Siphon } from "./Figures";

export default function Page() {
  return (
    <Article slug="coaching">
      <p>I thought I was a leader with nothing to learn and, having led technical teams since 2017, I'd had plenty of time to get comfortable with the idea. Then came a year of coaching with my mentor, <a href="https://www.optability.co.uk/" target="_blank" rel="noopener">Ali Archbold</a>, which has improved the way I look at everything. Both me and my team benefit from that.</p>

      <Section title="The classroom that ran without me" />
      <p>At one company I opened a Python classroom to everyone who worked there, Python being the programming language that a lot of analysis gets done in. It ran every week with 15 to 20 people. I taught it at first and then stepped back, so that people taught each other and ran their own classes.</p>
      <p>The classroom behaved like a siphon, which is the bent tube you'd use to empty a fish tank. Someone has to start it, then the water climbs over the edge and runs down the other side by itself.</p>
      <Wide><Siphon /></Wide>

      <Section title="Hiring people to be better than me" />
      <p>The comparison lets me down in one place and I'm glad it does. A siphon stops once the two tanks are level, but people can go further than whoever got them started. My <a href="/about">About page</a> says I hire people to be better than me and someone I hired went on to do my job.</p>
      <p>I've coached senior analysts into management as well and guided them through their first year of leading people.</p>

      <Section title="Why I have a mentor" />
      <p>It took a push from a friend to get me into mentorship in the first place. The other week someone said to me, "But you seem so confident, surely you don't need a mentor." I told them it's a year with Ali that has turned me right around.</p>
    </Article>
  );
}
