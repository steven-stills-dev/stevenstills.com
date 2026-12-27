import { Article, Section, Wide } from "../../components/Article";
import { FiveVessels } from "./Figures";
import "./values.css";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="values">
      <p>I'd spent about ten years in commercial supply, which means providing energy to businesses, when I left to work in start-ups trying to improve the energy bills of people in social housing. I was chasing personal values over career growth and I'd call that noble if it hadn't taken me ten years to get round to it.</p>
      <p>When I say value awareness I mean two things: what a person cares about and what a person brings.</p>

      <Section title="What my own values are" />
      <p>The start-ups were about other people's bills, while my resolution for 2026 was closer to home: to keep going and to say yes to anything that's going to help that inside voice be proud of what I'm becoming. (I also promised to capture and measure my achievements, which is what you get when you let a forecaster write a resolution.) Other people's bills and being proud of myself are two quite different things to care about and I don't think either of them is wrong.</p>
      <p>My mentor, <a href="https://www.optability.co.uk/" {...ext}>Ali Archbold</a>, wrote in March about what she'd learned from three years of running her own company. One of the lessons was to <a href="https://www.linkedin.com/posts/ali-archbold_optability-is-3-and-a-bit-honestly-share-7443310562962358272-PxZ-" {...ext}>work in line with your values</a> and to leave alone anything where you can't be yourself. I'd go along with that, even if I seem to have two sets of them already.</p>

      <Section title="How values differ from person to person" />
      <p>I'd guess everyone I've managed has an inside voice as well and that most of those voices want something different from mine. I'm a zero waste nut at home and nobody who works with me has to care about that. Some people want the hardest problem in the building and some want to be home in time for tea. It isn't for me to say which is better.</p>
      <p>I forecast energy demand for a living and a city is far easier to predict than one kitchen. I can't guess what one person cares about any better than I can predict one kitchen, so I have to ask.</p>

      <Section title="How some people's work gets overlooked" />
      <p>Noticing what people bring is harder, because some people's work shows and some people's doesn't. All five of these vessels hold exactly a litre.</p>
      <Wide><FiveVessels /></Wide>
      <p>The tall one looks fullest and the dish looks nearly empty, so the tall one gets the attention. In my trade it's easy to thank whoever presents the forecast and to overlook whoever spotted that a day had dropped out of the data, unless someone says so. That's my job when I'm the manager. I'll have missed a few of those people over the years and I'd like to miss fewer.</p>
    </Article>
  );
}
