import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { Cords, FiveVessels } from "./Figures";
import "./values.css";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="values">
      <p>I'd spent about ten years in commercial supply, which means providing energy to businesses, when I left to work in start-ups trying to improve the energy bills of people in social housing. I was chasing personal values over career growth, and I'd call that noble if it hadn't taken me ten years to get round to it.</p>
      <p>Luckily I'm in good company, because a psychologist called Tasha Eurich and her team ran ten studies of self-awareness with nearly 5,000 people, and estimated that only 10% to 15% of them had it.<Fn n={1} /> Knowing your own values is part of her definition and so is knowing your own strengths, and those are the two things I mean by value awareness: what a person cares about, and what a person brings.</p>

      <Section title="Two answers to what matters to me" />
      <p>The start-ups were about other people's bills, and my resolution for 2026 was closer to home: to keep going, and to say yes to anything that's going to help that inside voice be proud of what I'm becoming. (I also promised to capture and measure my achievements, which is what you get when you let a forecaster write a resolution.) Those are two quite different things to care about, and I don't think either of them is wrong.</p>
      <p>My mentor, <a href="https://www.optability.co.uk/" {...ext}>Ali Archbold</a>, wrote in March about what she'd learned from three years of running her own company, and one of the lessons was to <a href="https://www.linkedin.com/posts/ali-archbold_optability-is-3-and-a-bit-honestly-share-7443310562962358272-PxZ-" {...ext}>work in line with your values</a> and to leave alone anything where you can't be yourself. I'd go along with that, and I'd only add that it's worth asking yourself now and then what those values are, since I seem to have two answers already.</p>

      <Section title="Why I'd ask, however well I know someone" />
      <p>I'd guess everyone I've managed has an inside voice as well, and that most of those voices want something different from mine. I'm a zero waste nut at home, and nobody who works with me has to care about that. Some people want the hardest problem in the building and some want to be home in time for tea, and those are both good reasons to do a job well.</p>
      <p>A crowd is easy enough to guess, because when two researchers compared people in dozens of countries, most of the groups put much the same things near the top, including looking after the people close to them, and put power near the bottom.<Fn n={2} /> One person is another matter, and one of those researchers wrote later that individuals differ a lot even where the averages agree.<Fn n={3} /> I forecast energy demand for a living, so that's a familiar problem: a city is far easier to predict than one kitchen, and with a kitchen you have to <a href="/empathy">ask</a>.</p>

      <Section title="What people bring comes in different shapes" />
      <p>Noticing what people bring is harder, because some people's work shows and some people's doesn't. All five of these vessels hold exactly a litre.</p>
      <Wide><FiveVessels /></Wide>
      <p>The tall one looks fullest and the dish looks as though someone has already finished with it, so the tall one gets the attention. In my trade it's easy to thank whoever presents the forecast and to overlook whoever spotted that a day had dropped out of the data, unless someone says so. That someone is meant to be the manager. I'll have missed a few of those people over the years, and I'd like to miss fewer.</p>

      <Section title="What five minutes did for seventeen callers" />
      <p>Sometimes the person doing the work can't see what it's worth either, which is what I take from a small experiment that Adam Grant and his colleagues published in 2007.<Fn n={4} /> They worked with 39 people whose job was to ring former students and ask for donations to a university. Some of the money went on scholarships, and the callers never got to meet anyone who'd had one. So seventeen of them read a letter from one of those students and then spent about five minutes with him, twelve only had the letter, and ten carried on as usual.</p>
      <Wide><Cords /></Wide>
      <p>A month later the ones who'd met him were each averaging 4 hours 21 minutes a week on the phone, up from 1 hour 48, and the letter by itself had done next to nothing. It's only 39 people in one organisation, and the ten who carried on as usual went up by an hour too, so I wouldn't hold anyone to the exact figures. I do like how little it took, though. Their calls had been helping to put someone through university all along, and five minutes in a break room was enough to show them.</p>
      <p>So ask one person who works with you what they've done lately that they were proud of and nobody noticed. What they choose will tell you what they care about, and the fact that you'd missed it will tell you where to look next time. They may not have an answer on the spot, in which case leave it with them. Mine took ten years.</p>

      <Footnotes notes={[
        <>Tasha Eurich, <a href="https://hbr.org/2018/01/what-self-awareness-really-is-and-how-to-cultivate-it" {...ext}>What self-awareness really is (and how to cultivate it)</a>, Harvard Business Review, 4 January 2018. The estimate is a share of the people studied.</>,
        <>Shalom Schwartz and Anat Bardi, <a href="https://doi.org/10.1177/0022022101032003002" {...ext}>Value hierarchies across cultures</a>, Journal of Cross-Cultural Psychology, May 2001: representative or nearly representative samples from 13 countries, school teachers from 56 and students from 54. About 83% of the samples closely matched one shared order.</>,
        <>Shalom Schwartz, <a href="https://scholarworks.gvsu.edu/orpc/vol2/iss1/11/" {...ext}>An overview of the Schwartz theory of basic values</a>, Online Readings in Psychology and Culture, December 2012, with evidence from 82 countries.</>,
        <>Adam Grant and others, <a href="https://faculty.wharton.upenn.edu/wp-content/uploads/2012/05/GrantCampbellChenCottoneLapedisLee_ImpactAndArt.pdf" {...ext}>Impact and the art of motivation maintenance</a>, Organizational Behavior and Human Decision Processes, 2007, experiment 1, with the groups randomised by work schedule. Minutes on the phone were logged for one week, two weeks before and one month after. The changes in the two groups who didn't meet the student were not statistically significant.</>,
      ]} />
    </Article>
  );
}
