import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { BoxesAndArrows, Heap, LeftOver } from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="statistical-models">
      <p>Years of my working life have gone on statistical modelling, and on tonnes of charts and diagrams with boxes and arrows to explain what's going on. The diagram can look like the polite bit before the maths starts, but it's most of the model, because the boxes are the things I think matter and the sums only put a number on each arrow.</p>
      <Wide><BoxesAndArrows /></Wide>
      <p>This one is for the electricity Great Britain uses in a day, and three of the boxes are things I could name: how warm it is, whether it's a working day, and how many hours of daylight there are. The orange one is for everything I couldn't, and it's the easiest one to leave off.</p>
      <p>A statistical model with that last box in it tells you two things at once. One is how I think a day's demand is put together, and the other is how much of it I can't account for.</p>

      <Section title="How much of the change in demand each factor explains" />
      <p>I put numbers on the arrows with the 366 days from 1 October 2023 to 30 September 2024.<Fn n={1} /> Temperature on its own explains 61% of the ups and downs in daily demand. Add the working week and you're at 82%, and daylight takes it to 88%.</p>
      <Wide><LeftOver /></Wide>
      <p>Each dark dot is a day, placed by how much more or less the country used than the model said. The pale ones behind are the same days against the year's average, with the hump in winter. Switch the boxes off one at a time and the dark dots go back to join them.</p>
      <p>Keep an eye on the number under "How warm it is" while you do that. On its own, it says each extra degree takes 0.58 gigawatts (GW) off demand, and with all three boxes on it says 0.41 GW. Cold days tend to be short ones, so temperature had been taking the credit for both, and it would have gone on doing it for as long as I forgot to draw the other box.</p>

      <Section title="What the model leaves unexplained" />
      <p>With all three boxes on, five dots still hang below the rest. They are 25 to 29 December, when the country used 3 to 5 GW less than the model expected, and only two of the five were bank holidays. The <a href="/machine-learning">machine learning model</a> I trained on the same days had its worst miss, as a share of demand, in that same week a year later. Give those days a box of their own and they come back into line.</p>
      <p>The rest of the leftovers tell you how far to trust the answer. Stack them up by size and most of them sit near the middle: on 19 days in 20 the model was within 2.5 GW of what the country used.</p>
      <Wide><Heap /></Wide>
      <p>But those were the days it had been fitted to, and on the following year, when demand ran a bit higher than it expected, it managed 17 days in 20. That's the figure I'd quote, and even that is flattering, because the temperature box was filled in with the real thing and tomorrow's would have to come from a forecast. The leftovers come in runs, too: 77% of the time, a day lands on the same side of the model as the day before it, when luck alone would manage about half. The next box I'd draw is yesterday.</p>

      <Section title="How a statistical model differs from machine learning" />
      <p>Last month I asked a machine learning model one question, which was how close it could get on days it hadn't seen. I ask a statistical model that as well, and then I ask what each thing does and how sure it is. For temperature the answer is 0.41 GW a degree, give or take 0.08 GW, 19 times in 20. Half of that 0.08 GW is there because the leftovers come in runs, and a week of misses on the same side is nearer to one piece of evidence than to seven. The same sums can often do either job, but drawing the boxes first gets you an answer you can argue with.</p>
      <p>On anyone's diagram, the box I'd look for is the one marked "everything else", and I'd worry about a diagram that hasn't got one. Mine holds 12% of the ups and downs in the year I fitted it to, and a seventh of that is five days at Christmas.</p>

      <Footnotes notes={[
        <>NESO, <a href="https://www.neso.energy/data-portal/historic-demand-data" {...ext}>Historic Demand Data</a>: national demand plus NESO's estimate of what smaller wind farms and solar panels supplied, averaged over each day. Temperature is the daily average across London, Birmingham, Manchester, Leeds, Glasgow and Bristol from <a href="https://open-meteo.com/en/docs/historical-weather-api" {...ext}>Open-Meteo</a>. Bank holidays from <a href="https://www.gov.uk/bank-holidays" {...ext}>GOV.UK</a>. Daylight is worked out from the date for 53° north. The fits are mine, and "explains" is the share of the variation between days that the model accounts for (R²). The "give or take" comes from refitting the model 4,000 times on fortnights picked at random from the same year.</>,
      ]} />
    </Article>
  );
}
