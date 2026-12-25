import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { Errors, Siphon } from "./Figures";

export default function Page() {
  return (
    <Article slug="coaching">
      <p>I thought I was a leader with nothing to learn, and having led technical teams since 2017 I'd had plenty of time to get comfortable with the idea. Then came a year of coaching with my mentor, <a href="https://www.optability.co.uk/" target="_blank" rel="noopener">Ali Archbold</a>, which has improved the way I look at everything. So I'm in no position to lecture, but I have now been on both ends of coaching, and this is what I'd pass on.</p>

      <Section title="How to start a class that runs without you" />
      <p>At one company I opened a Python classroom to everyone who worked there, Python being the programming language that a lot of analysis gets done in. It ran every week with 15 to 20 people. I taught it at first and then stepped back, so that people taught each other and ran their own classes.</p>
      <p>The classroom behaved like a siphon, which is the bent tube you'd use to empty a fish tank. Left alone, the tube does nothing at all. Someone has to get it started, and from then on the water climbs over the edge and runs down the other side by itself, and you can put your hands in your pockets.</p>
      <Wide><Siphon /></Wide>
      <p>The comparison lets me down in one place, and I'm glad it does. A siphon stops once the two tanks are level, so the second can never end up higher than the first, and people can. My <a href="/about">About page</a> says I hire people to be better than me. I can report that it works, because someone I hired and developed ended up with my job.</p>

      <Section title="How to give new managers time to practise" />
      <p>Stepping back only helps when people have room to practise, which is what the gaps are for in Ali's coaching. It's typically six one-to-one sessions, with time in between to <a href="https://www.optability.co.uk/for-you" target="_blank" rel="noopener">try things in real life</a>. When I've trained senior analysts to manage, I've given them small projects to practise on before they had a team of their own.</p>
      <p>The stretch between the two jobs can be uncomfortable, and Ali has a name for the reason, <a href="https://www.optability.co.uk/the-identity-gap" target="_blank" rel="noopener">The Identity Gap</a>: the job moves first, and the way you see yourself takes longer to catch up. She says new managers who struggle <a href="https://www.linkedin.com/feed/update/urn:li:activity:7538233903770320898/" target="_blank" rel="noopener">aren't usually short of skill</a>, and that five minutes with them before a hard conversation is worth more than a debrief after it. I'd add patience to that, long before I added a training course.</p>

      <Section title="What reported mistakes say about a team" />
      <p>None of this will do much for a team that's frightened of getting things wrong. As a graduate student, Amy Edmondson expected to find that better hospital teams make fewer mistakes with drugs. Over six months, the eight units she studied had between 2.3 and 23.7 errors detected for every 1,000 patient days (a patient day is one person in a bed for a day).<Fn n={1} /></p>
      <Wide><Errors /></Wide>
      <p>Most people would ask for a bed on the left. Her numbers came out the wrong way round, with more errors against the better teams. She describes a sinking feeling, and then a second thought, which was that the better teams might only be owning up to more of their mistakes. So she had a research assistant, who'd been shown none of the figures, rank the units by how openly people talked about getting things wrong, and that ranking very nearly matched the error counts.<Fn n={2} /></p>
      <p>Nobody can say from those numbers which unit was safest, because many of the mistakes people kept to themselves were never counted. I read tables all day, and I'd have sent the unit on the left a cake.</p>
      <p>So when someone brings you a mistake, the first thing it tells you is that they felt able to. Google's engineers write up their failures in that spirit: they assume everyone meant well and did the right thing with what they knew at the time, and then they look for what let it happen.<Fn n={3} /> That's a forgiving thing to find in an engineering manual.</p>
      <p>You do still have to say something about the mistake, and the most practical advice I've read on how is in Ali's posts. With feedback, <a href="https://www.linkedin.com/feed/update/urn:li:activity:7498265500049727488/" target="_blank" rel="noopener">say what happened and ask what was going on for the person</a>. With bad news, <a href="https://www.linkedin.com/feed/update/urn:li:activity:7536084742362828801/" target="_blank" rel="noopener">say it in the first minute</a>, let them be disappointed without rushing to fix it, and go back to see them a few days later. Before a review, one thing she asks herself is whether anything she's about to say <a href="https://www.linkedin.com/feed/update/urn:li:activity:7534190986021781504/" target="_blank" rel="noopener">would surprise the person</a>, and if it would, she says that's on her.</p>

      <Section title="Which task to hand to your team first" />
      <p>There's usually one thing that everyone brings to you, so teach it to one of them, ask them to show the others, and sit at the back with a notebook. It'll take longer than doing it yourself, the first time anyway. I've tried having nothing to learn, and the notebook is better.</p>

      <Footnotes notes={[
        <>Amy Edmondson, Learning from Mistakes Is Easier Said Than Done, Journal of Applied Behavioral Science, 1996. I've worked from a <a href="https://explore.psychsafety.com/n/edmondson-1996/" target="_blank" rel="noopener">detailed summary</a> of the paper.</>,
        <>Edmondson's own account, in the opening pages of <a href="https://cdn.penguin.co.uk/dam-assets/books/9781847943781/9781847943781-sample.pdf" target="_blank" rel="noopener">Right Kind of Wrong</a>, 2023. The 1996 paper says one unit was noticeably out of place in the ranking.</>,
        <>John Lunney and Sue Lueder, <a href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">Postmortem Culture: Learning from Failure</a>, in Google's Site Reliability Engineering, 2017 edition online.</>,
      ]} />
    </Article>
  );
}
