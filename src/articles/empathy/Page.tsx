import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { Readings } from "./Figures";

export default function Page() {
  return (
    <Article slug="empathy">
      <p>"Work on your resilience" was the advice my old boss gave me as we parted ways. He had stuck with me through some big personal trials and I don't know if he knows I thought about it the whole drive home.</p>
      <p>Resilience looks so simple when worn by people who already have it. The lack of it has been my greatest weakness and a shadow on my mental health for 15 years. This year has been more stressful than any before it, yet I'm doing better than I ever have and I think I've finally cracked it.</p>

      <Section title="What I mean by basic empathy" />
      <p>It's as corny as Christmas, but what I cracked is basic empathy and for me that is where the resilience came from. There were days this year when I wasn't my best self and could have conducted myself better. What has hit home is that we're all people and we're all on the same team. I can genuinely see the other point of view now. I ask what I would do if I were running a complex operation end to end, on top of the lives we all lead behind the faces we wear to work each day. I'm in awe of how many people carry all of that and still get the job done.</p>
      <p>I had help getting there, from a year of coaching with my mentor, <a href="https://www.optability.co.uk/" target="_blank" rel="noopener">Ali Archbold</a>.</p>

      <Section title="What the phones taught me about asking" />
      <p>My first job in energy was on the phones at a household supplier, taking 40 to 60 calls a shift. People don't tend to ring their energy supplier to say how well it's all going. There is always a story behind the face and on the phones you don't even get the face.</p>
      <p>One thing I was trained to sort out was a bill with the wrong meter reading on it. Some readings are estimates, where nobody has looked at the meter and the supplier works it out from what the home used before.<Fn n={1} /> Others come from crossed meters, so the reading is right but it belongs to the house next door.<Fn n={2} /> I can get people wrong in the same two ways, by going on how they were last time or by assuming their week feels like mine.</p>
      <Wide><Readings /></Wide>
      <p>On the phones I couldn't see the meter, so I had to ask the caller. I think the same is true of how someone's week is going.</p>
      <p>That empathy is what I'll be taking into 2027, after a year working with some of the most talented people I've been fortunate to meet.</p>

      <Footnotes notes={[
        <>Citizens Advice, <a href="https://www.citizensadvice.org.uk/consumer/energy/energy-supply/problems-with-your-energy-bill/energy-bill-too-high/" target="_blank" rel="noopener">If you think you've been charged too much for your energy</a>, last reviewed 19 January 2024.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/sites/default/files/docs/2011/05/cp10-190-d_0.pdf" target="_blank" rel="noopener">Process for the resolution of crossed meters</a>, 19 May 2011. It describes gas meters.</>,
      ]} />
    </Article>
  );
}
