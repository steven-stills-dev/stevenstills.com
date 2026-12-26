import { Link } from "react-router-dom";
import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { Bend, Bowl, Misses, TwoLines } from "./Figures";
import "./linear-regression.css";

export default function Page() {
  return (
    <Article slug="linear-regression">
      <p>I taught myself Python so I could move pricing and trading models out of Excel, which makes it slightly awkward to admit that the model in this article needs neither of them. You could do a linear regression with a ruler and some patience.</p>
      <p>Take the 366 dots below, one for each day between 1 October 2023 and 30 September 2024, placed by how warm it was in Great Britain (left to right) and how much electricity the country was using on average through that day (bottom to top).<Fn n={1} /> The cold days sit high on the left and the mild ones low on the right. A linear regression is the straight line that runs through the middle of them.</p>
      <Wide><TwoLines /></Wide>
      <p>There are two lines because a good part of the country switches off at weekends and on bank holidays, so those days get the same slope from a lower start. The whole model fits in a sentence: start at 36.9 gigawatts (GW), take off 0.59 GW for every degree above zero and take off another 3.47 GW if it's a day off. Give it a temperature and a day of the week and it gives you the demand.</p>

      <Section title="How a regression chooses its line" />
      <p>Any straight line you draw will miss most of the dots. The gap between a dot and the line is called a residual, which is a polite word for a miss. All the regression does is look for the line with the smallest misses. It squares each one before adding them up, so being 2 GW out on one day hurts four times as much as being 1 GW out. Squaring also stops a miss above the line from cancelling one below it.</p>
      <Wide><Misses /></Wide>
      <p>I find the search easier to see than to describe, so here it is with a slider. Tilt the line, score it by the average of its squared misses, then watch the score roll round a bowl. A bowl has one lowest point, which is why two people with the same days and the same recipe always end up with the same line.</p>
      <Wide><Bowl /></Wide>

      <Section title="What the slope tells you" />
      <p>The bottom of that bowl is at a slope of −0.59 GW a degree. Unlike most of what comes out of a bigger model, that number means something on its own. One degree colder adds 0.59 GW to the average day, which I make about what 1.9 million typical homes draw between them.<Fn n={2} /> When someone asks why tomorrow's forecast has gone up, you can answer them in one breath. (Some of the 0.59 GW belongs to the short days that tend to come with the cold. Tell the model about <Link to="/statistical-models">daylight</Link> and it comes down to 0.41 GW a degree.)</p>
      <p>The same days will also tell you how sure to be of that 0.59 GW. I refitted the line 4,000 times on weeks picked at random from the same year. Nineteen times in 20, the slope came out between 0.53 and 0.65 GW a degree, so I'd say "about 0.6 GW" out loud and not lose any sleep over the second decimal place.</p>

      <Section title="How a straight line and a bent line fit warm days" />
      <p>Past about 14.5 °C the dots stop falling, because by then most of the heating is off and a warmer day has little left to turn down, but the line carries on regardless. On 1 August 2024 it came in 2.3 GW too low. Ask it about a day at 63 °C and it will tell you, with a straight face, that demand has gone below zero.</p>
      <Wide><Bend /></Wide>
      <p>The cure is to give the line a hinge, so that it falls as far as 14.5 °C and runs flat from there. I tried both on the following year, which neither of them had seen. The average error went from 5.1% of demand with the straight line to 3.8% with the bent one. Both were handed each day's real temperature, so with only a weather forecast to go on I'd expect both to do worse.</p>
      <p>I'd want to know what that bent line says before trusting anything cleverer, because it explains itself and it takes an afternoon. A big model that can't beat it has some questions to answer. You can try it at home with a year of daily readings from a smart meter and the temperature for each day: make a scatter chart, add a trendline and tick the box that shows the equation. The number in front of the x is what one degree does to your house. Excel will do the lot in a few clicks, which I try not to think about.</p>

      <Footnotes notes={[
        <>NESO, <a href="https://www.neso.energy/data-portal/historic-demand-data" target="_blank" rel="noopener">Historic Demand Data</a>: national demand plus NESO's estimate of what smaller wind farms and solar panels supplied, averaged over each day. Temperature is the daily average across London, Birmingham, Manchester, Leeds, Glasgow and Bristol from <a href="https://open-meteo.com/en/docs/historical-weather-api" target="_blank" rel="noopener">Open-Meteo</a>. Bank holidays from <a href="https://www.gov.uk/bank-holidays" target="_blank" rel="noopener">GOV.UK</a>. The fits are mine.</>,
        <>Ofgem's typical household uses 2,700 kilowatt hours of electricity a year, about 308 watts averaged over every hour: <a href="https://www.ofgem.gov.uk/sites/default/files/2023-05/TDCV%202023%20Decision%20Letter.pdf" target="_blank" rel="noopener">Decision on revised Typical Domestic Consumption Values</a>, 25 May 2023.</>,
      ]} />
    </Article>
  );
}
