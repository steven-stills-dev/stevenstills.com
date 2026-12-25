import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { FourWeeks, HowMuch, HundredDays, TwoModels } from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="probability">
      <p>I firmly believe that you could be the most intelligent person in the world, but if you couldn't communicate your point, you'd also be the least intelligent person in the world.</p>
      <p>Forecasters have a version of that problem with doubt. "Demand on Monday 4 November 2024 will average 31.0 gigawatts (GW)" sounds like an expert talking, and it will be wrong nearly every time. "There's an 80% chance of it landing between 30.2 and 32.2 GW" sounds like someone covering themselves, but it tells you a good deal more. (It was 31.3 GW.)</p>

      <Section title="What an 80% forecast range means" />
      <p>The 80% is a promise about a lot of days at once. Give a hundred of them an 80% range each, and about eighty should land inside and about twenty outside. A forecaster whose 80% ranges never miss is drawing them too wide.</p>
      <Wide><HundredDays /></Wide>
      <p>Each bar is one day's range and each marker is how that day turned out. Simulate another hundred and you won't get twenty misses every time. Anything from 12 to 28 is ordinary luck, so give a forecaster more than one bad week before you fall out with them.</p>

      <Section title="How to check a forecast range against what happened" />
      <p>Checking takes no maths beyond counting, so I trained a regression on three years of British demand, asked it for a range for each of the next 365 days, and counted the days that landed inside.<Fn n={1} /> It promised 50% and delivered 49%, promised 80% and delivered 76%, and promised 90% and delivered 87%. That's a touch under each time, and two in three of the 80% misses were on the high side, because the country used a bit more than the three years before had implied.</p>
      <Wide><FourWeeks /></Wide>
      <p>The slider shows what a promise costs: at 50%, the ranges in these four weeks average 1.1 GW from top to bottom and miss 13 of the 28 days, and at 95% they average 3.7 GW and miss one. The statisticians' rule is to make the range as narrow as you can while it still keeps its promise.<Fn n={2} /></p>
      <p>Then I did the same with a much cleverer model, gradient boosting, which had learned its three years almost by heart and was only out by 0.6% of demand on them. On the year that followed, its single best guess was as good as the first one's, out by 2.2% of demand on average, so anyone comparing the two on that alone would have called it a draw. Its ranges were less than a third as wide, which looks like skill until you count. It promised 80% and delivered 27%.</p>
      <Wide><TwoModels /></Wide>
      <p>The cleverer model had worked out how sure to be from <a href="/machine-learning">the days it already knew</a>, and on those it was hardly ever far out. Both models had the real temperature to go on, too, so a forecast made the day before would need wider ranges to keep the same promises.</p>

      <Section title="How a supplier uses a range to decide how much to buy" />
      <p>A supplier has to buy electricity before its customers use it, and whatever it gets wrong is settled afterwards, half hour by half hour, at a price it doesn't get to choose.<Fn n={3} /> The right amount to buy depends on which mistake would hurt more. When running short and having some left over cost the same, it's the single best guess. When running short costs four times as much, you keep buying until there's only a one in five chance of needing more.<Fn n={4} /></p>
      <Wide><HowMuch /></Wide>
      <p>Each ball is one chance in twenty for 4 November, with the whole country standing in for one supplier's customers. At four times the cost you'd buy 31.9 GW instead of 31.0 GW, and only the range can tell you so. NESO, which keeps the grid in balance, made the same case in March. Using forecasts with ranges to decide how much spare power to keep ready could cut that reserve by 400 megawatts on average, it reckons, and save about £2.5 million a month.<Fn n={5} /></p>

      <Section title="What to do with the next range you're given" />
      <p>Look for the percentage first, because a range without one hasn't promised you anything. Then keep a tally, and sixteen out of every twenty 80% calls ought to come good. The most intelligent model in this article knew three years of demand almost by heart, and its 80% was worth 27%.</p>

      <Footnotes notes={[
        <>NESO, <a href="https://www.neso.energy/data-portal/historic-demand-data" {...ext}>Historic Demand Data</a>: national demand plus NESO's estimate of what smaller wind farms and solar panels supplied, averaged over each day. Both models learned from 1 October 2021 to 30 September 2024 and were marked on the 365 days that followed. They were given each day's temperature and the day before's, the day of the week, bank holidays, hours of daylight, whether it was Christmas week, and demand a week earlier. The regression is a quantile regression, and the gradient boosting was left to run for 3,000 rounds. Temperature is the daily average across London, Birmingham, Manchester, Leeds, Glasgow and Bristol from <a href="https://open-meteo.com/en/docs/historical-weather-api" {...ext}>Open-Meteo</a>. Bank holidays from <a href="https://www.gov.uk/bank-holidays" {...ext}>GOV.UK</a>. The fits and the counts are mine.</>,
        <>Tilmann Gneiting, Fadoua Balabdaoui and Adrian Raftery, <a href="https://ideas.repec.org/a/bla/jorssb/v69y2007i2p243-268.html" {...ext}>Probabilistic forecasts, calibration and sharpness</a>, Journal of the Royal Statistical Society Series B, April 2007.</>,
        <>Elexon, <a href="https://www.elexon.co.uk/bsc/settlement/imbalance-pricing/" {...ext}>Imbalance pricing</a>. The same price applies whether a supplier is short or long in a given half hour, so the "four times" here is an example of my own.</>,
        <>Steve Graves, <a href="https://ocw.mit.edu/courses/15-772j-d-lab-supply-chains-fall-2014/6952be57b43aa185119c6f114908bcc5_MIT15_772JF14_Newsboy.pdf" {...ext}>Newsvendor Inventory Problem</a>, MIT, autumn 2014. The example there is a newspaper seller deciding each morning how many papers to buy.</>,
        <>NESO, <a href="https://www.neso.energy/document/373066/download" {...ext}>Energy Forecasting Strategy and Delivery Plan</a>, March 2026, page 13. Both figures are NESO's own estimates of what the method could do.</>,
      ]} />
    </Article>
  );
}
