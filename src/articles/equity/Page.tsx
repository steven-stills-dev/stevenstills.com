import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { Leavers, SharedWater } from "./Figures";
import "./equity.css";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="equity">
      <p>At a supplier I worked for, as at plenty of companies, the only way up for a technical person was to manage other people. The rule was the same for everyone, so on paper it was fair, and it suited someone like me, since managing people is the way I went. It was no use to a very good analyst who wanted to carry on being a very good analyst. So I worked with HR to set up a second path beside the management one, where you could be promoted for the analysis itself.</p>

      <Section title="What I mean by equity" />
      <p>Equality, the way I'm using it, means giving everyone the same thing. Equity means working out what each person needs to have the same chance, which mostly comes down to <a href="/values">asking them</a>, and being comfortable when the answers come out different.<Fn n={1} /> Plenty of things should still be identical for everyone, starting with manners, but the way to get promoted turned out not to be one of them.</p>
      <p>You may have seen the picture of three children of different heights trying to watch a baseball game over a fence. In one half they stand on a crate each and the smallest still can't see, and in the other the tallest has given theirs up so that all three can. A business professor called Craig Froehle put the original together in about half an hour in 2012, to make a point in an argument, and other people added the word equity later.<Fn n={2} /> One complaint he got was that the children should have been drawn alike and whatever they stood on drawn uneven. I agree with that one, because there was nothing wrong with the analysts.</p>
      <Wide><SharedWater /></Wide>
      <p>Both halves of my version hold three litres of water. Poured out evenly it reaches three different heights, because the glasses are standing on uneven ground. Shared out by where each glass stands, it comes level, and nobody had to go and find a fourth litre.</p>

      <Section title="How working from home affected who quit" />
      <p>Working from home makes a good test of this, because it's a single offer made to people with very different lives. In 2021 a Chinese travel company called Trip.com split 1,612 of its office staff by whether their birthday was an odd or an even date.<Fn n={3} /> For six months one half could work from home on Wednesdays and Fridays, and the other half came in all week.</p>
      <Wide><Leavers /></Wide>
      <p>Overall, about seven in every hundred quit when they were in the office all week, and about five did with two days at home. Among women it was nine against four, and there was a clear gap as well among people who didn't manage anyone. Managers barely quit either way, at about three in a hundred, and they're usually the ones who decide whether an offer like that gets made. Going by themselves, they'd have said it made no difference to who stays.</p>
      <p>The trial ended well, too, because the managers had gone in expecting two days at home to be slightly bad for productivity, and they came out thinking the opposite. Reviews and promotions were about the same in both halves.</p>

      <Section title="How to make adjustments before anyone asks" />
      <p>My mentor, <a href="https://www.optability.co.uk/" {...ext}>Ali Archbold</a>, has written that good relationships at work come from <a href="https://www.linkedin.com/posts/ali-archbold_strong-relationships-start-with-attention-activity-7439279334634356736-Lugx" {...ext}>paying attention</a> to how someone likes to communicate and what matters to them. One of her examples is a person who'd rather have a quick five-minute chat than an hour-long meeting, and who needs time to mull things over before they answer. Sending the questions round the day before a meeting would give them that time. What I like is that nobody has to explain themselves to get it, and it costs the rest of the room nothing.</p>
      <p>For disabled people in Britain the law already expects something like this. Employers have to make reasonable adjustments, meaning changes that remove or reduce a disadvantage, and Acas, which advises on work rules, says that giving everyone identical conditions isn't enough.<Fn n={4} /> Baroness Hale described the law this way in the House of Lords in 2004: "It does not expect each to be treated in the same way."<Fn n={5} /> The duty stops at disability, but I can't think of a good reason why the habit should.</p>

      <Section title="How to explain an arrangement, and which rule to change first" />
      <p>Sooner or later you have to explain why someone has an arrangement that the others don't. I'd explain the rule and the work and leave the person out of it, because their reasons are theirs to share. I'd also want the same thing to be open to anyone else who needed it, and I'd make sure they all knew that.</p>
      <p>I'd start with a rule that suits me, the way the promotion rule did, because that's the kind I'm least likely to have noticed. The time of the team meeting would do. Then I'd ask the person it suits least what they'd change, try it, and ask again in a month. My three glasses took two goes to come level, and they're only a drawing.</p>

      <Footnotes notes={[
        <>Researchers use the word more narrowly. Morton Deutsch, <a href="https://doi.org/10.1111/j.1540-4560.1975.tb01000.x" {...ext}>Equity, equality, and need</a>, Journal of Social Issues, July 1975, treats the three as separate ideas of fairness, and what I describe here is closest to need.</>,
        <>Craig Froehle, <a href="https://medium.com/@CRA1G/the-evolution-of-an-accidental-meme-ddc4e139e0e4" {...ext}>The evolution of an accidental meme</a>, Medium, 14 April 2016. The complaint is in an update from that June, and he disagreed with it: the heights were meant to stand for any kind of difference.</>,
        <>Nicholas Bloom, Ruobing Han and James Liang, <a href="https://www.nature.com/articles/s41586-024-07500-2" {...ext}>Hybrid working from home improves retention without damaging performance</a>, Nature, 12 June 2024. The trial ran from August 2021 to January 2022, and one of the authors, James Liang, is Trip.com's chairman. The changes among men and among managers were not statistically significant.</>,
        <>Acas, <a href="https://www.acas.org.uk/reasonable-adjustments" {...ext}>What reasonable adjustments are</a>, updated 30 January 2025.</>,
        <>House of Lords, <a href="https://www.globalhealthrights.org/wp-content/uploads/2013/03/HL-2004-Archibald-v.-Fife-Council.pdf" {...ext}>Archibald v Fife Council</a>, 1 July 2004, paragraph 47. The law then was the Disability Discrimination Act 1995; the duty now sits in the Equality Act 2010.</>,
      ]} />
    </Article>
  );
}
