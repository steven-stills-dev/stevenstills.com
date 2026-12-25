import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { Against, Rounds, SixDays } from "./Figures";
import "./gradient-boosting.css";

export default function Page() {
  return (
    <Article slug="gradient-boosting">
      <p>Today I forecast with gradient boosting, which sounds like a button on a treadmill and is really a grand name for correcting yourself over and over. If you pay for your energy by direct debit you've probably had something like it done to you: the supplier sets a flat amount, sees how far out it was, changes it, and looks again some months later.</p>
      <p>I ran it on the year of demand I've already put through <a href="/linear-regression">a straight line</a> and <a href="/trees-and-forests">a decision tree</a>. The flat amount here is 29.6 gigawatts (GW), the average of all 366 days, and to begin with every day gets it. Then the model grows a very small tree, no more than two yes or no questions about each day, and the tree's whole job is to forecast the misses.<Fn n={1} /></p>
      <Wide><SixDays /></Wide>

      <Section title="What each small tree corrects" />
      <p>On 17 January 2024 it averaged −1.4 °C and the country used 38.8 GW, so the flat amount left that day 9.2 GW short. The first tree put it in with the other days below 5.6 °C, which were 5.0 GW short on average, and I let the model keep a tenth of that, so its forecast went up by 0.5 GW. The second tree was grown on whatever was still missing, and so on, and after 60 of them 17 January was 0.7 GW short. The last day of that January is still 2.5 GW short, because nothing the model was told about it (how cold it was, and that it was a working day) explains the rest.</p>
      <p>The gradient in the name is the direction that shrinks the misses fastest, which here is simply towards what each day really used, so every tree is grown on the misses. Boosting is building something strong out of a lot of weak pieces.<Fn n={2} /> A random forest uses lots of trees as well, but that's 500 people answering at once, and this is one person correcting the same answer 60 times.</p>

      <Section title="How much to learn from each tree, and when to stop" />
      <p>Keeping a tenth of each tree feels timid, so I also tried keeping all of it. That was as good as it was going to get after seven trees, where the small steps needed 60, and it ended up slightly worse, missing the following year by 4.1% of demand on average against 4.0%. Small steps give the later trees a chance to mend what the early ones got wrong, and they stop one odd day from dragging the forecast off after it.</p>
      <Wide><Rounds /></Wide>
      <p>Knowing when to stop is harder, because on the year it learns from, every extra tree makes the misses smaller, all the way down to 1.7% after 2,000 of them. On the year after, they stopped shrinking at about 60 trees and had crept back up to 4.4% by the end, since the later trees were only learning the accidents of one particular year. You can find that point without waiting for next year to happen: hide a slice of the days you've got, and stop when the misses on the hidden slice stop falling. I hid two months at a time, and that said about 60 trees as well.</p>

      <Section title="How boosting compares with a simple regression" />
      <p>Given only the temperature and the type of day, boosting loses. A regression line with one bend in it, sloping while it's cold and flat once it's mild, missed the following year by 3.8% of demand and boosting by 4.0%, which is roughly what you'd get by copying the same day last week, so those 60 trees bought me nothing.</p>
      <p>Boosting needs more to work with, so I gave both of them three years of days and five more facts about each: yesterday's temperature, the day of the week, the hours of daylight, whether it was the Christmas break, and demand a week earlier. The regression missed by 2.2% and boosting by 1.9%. I scored them 4,000 times on weeks picked at random from that year, and 19 times in 20 boosting won by between 0.07 and 0.51 of a percentage point, so it's a real win and a modest one. (Both scores lean on knowing the day's real temperature, so a live forecast would do worse.)</p>
      <Wide><Against /></Wide>
      <p>I'd still run the regression first, because that's the score boosting has to beat, and only then start adding trees. Stopping is more forgiving than I've made it sound: with two facts and small steps, anything from 40 trees to 400 would have missed the following year by the same 4.0%. So it is a bit like a treadmill after all: any time before you fall off will do.</p>

      <Footnotes notes={[
        <>NESO, <a href="https://www.neso.energy/data-portal/historic-demand-data" target="_blank" rel="noopener">Historic Demand Data</a>: national demand plus NESO's estimate of what smaller wind farms and solar panels supplied, averaged over each day. Temperature is the daily average across London, Birmingham, Manchester, Leeds, Glasgow and Bristol from <a href="https://open-meteo.com/en/docs/historical-weather-api" target="_blank" rel="noopener">Open-Meteo</a>. Bank holidays from <a href="https://www.gov.uk/bank-holidays" target="_blank" rel="noopener">GOV.UK</a>. The models are mine: they learned from days up to 30 September 2024 and were marked on the twelve months after.</>,
        <>Jerome Friedman, <a href="https://doi.org/10.1214/aos/1013203451" target="_blank" rel="noopener">Greedy function approximation: a gradient boosting machine</a>, The Annals of Statistics, October 2001.</>,
      ]} />
    </Article>
  );
}
