import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { Forest, Questions, Staircase } from "./Figures";
import "./trees-and-forests.css";

export default function Page() {
  return (
    <Article slug="trees-and-forests">
      <p>I've got a bit obsessed with climbing, and a surprising amount of it is done standing still. You look up at the wall and ask it yes or no questions (can I reach that hold, will my foot stay on that one), and each answer decides which question comes next. You might make an MVP of an attempt, the smallest version that could possibly work, before you throw your full efforts in.</p>
      <p>A decision tree gets up a year of electricity demand the same way. I gave one the 366 days I <a href="/linear-regression">drew a straight line through</a> in December, told it the temperature and whether each was a working day, and let it ask five questions.<Fn n={1} /> Any one day meets two or three of them on the way down. Set the weather, pour a day in at the top and see which tube it lands in.</p>
      <Wide><Questions /></Wide>
      <p>Nobody told it to start at 11 °C: it got there by trying every way of cutting the days in two, by temperature or by type of day, giving each half its own average as a forecast, and keeping the cut that left the smallest misses (squared, so that one bad miss hurts more than a few small ones). Then it went into the halves and did the same again, always making the cut that helped most, until its five questions were used up. So a working day below 5.6 °C is forecast at 35.8 gigawatts (GW), a mild day off at 24.9 GW, and there are only four other answers it can give.</p>

      <Section title="How the number of questions changes the forecast" />
      <p>Put those answers over a chart of the working days, one dot each, and you get steps, because every day in a tube is given the same number. A working day at 5.5 °C is forecast at 35.8 GW and one at 5.7 °C at 32.0 GW, which is a lot to hang on a fifth of a degree.</p>
      <Wide><Staircase /></Wide>
      <p>More questions make finer steps, so it's tempting to keep going. Slide the number of questions up to 365 and every day has a tube to itself, which means the tree is never wrong about the year it learned from, and on the year after it misses by 5.0% of demand on average, about what the straight line managed. It has learned the quirks of each day by heart, which is called overfitting. The best of the ones I grew stopped at nine questions and missed by 4.2%, and I'd have picked the same one by hiding some of the days and testing each tree on those.</p>

      <Section title="How a random forest averages hundreds of trees" />
      <p>The other trouble with a single tree is that it's jumpy: hide a third of the days from it and the first question can land anywhere from 8 to 12 °C, with everything underneath changing to match. A random forest makes a method out of that: it grows hundreds of trees, hides a different random third or so of the days from each, and averages what they say.<Fn n={2} /> It's like asking 500 neighbours what last winter was like, when each of them was away for a different part of it.</p>
      <Wide><Forest /></Wide>
      <p>Asked one at a time, my 500 trees missed the following year by between 3.9% and 4.8% of demand. Averaged, they missed by 4.0%, and only six of them did better alone, which I only know because the year is over.</p>

      <Section title="When to use a forest, a single tree or a regression" />
      <p>With two things to ask about, I'd have been better off with a line. A regression with one bend in it learned from the same days and missed by 3.8% of demand. The forest catches up when there's more to ask. Given three years of days and seven facts about each, such as yesterday's temperature and the hours of daylight, a single tree missed by 3.1% and a forest by 2.2%, level with a regression given the same seven. They were all told the temperature that actually happened, so anyone working from a weather forecast would do worse.</p>
      <p>What no tree can picture, nor a forest of them, is a day colder than any it has seen. The coldest in my year averaged −2.4 °C, and at −8 °C the forest still says 37.8 GW, the same as it said for −2.4 °C, so check what yours says before a cold snap.</p>
      <p>So I'd use the two of them in the order you'd climb in. The small tree is the MVP: print it out, hand it to someone who knows the business and let them argue with the questions, because "why would you start at 11 degrees?" is something anyone can ask. The forest is the full effort, for when the argument is over.</p>

      <Footnotes notes={[
        <>NESO, <a href="https://www.neso.energy/data-portal/historic-demand-data" target="_blank" rel="noopener">Historic Demand Data</a>: national demand plus NESO's estimate of what smaller wind farms and solar panels supplied, averaged over each day. Temperature is the daily average across London, Birmingham, Manchester, Leeds, Glasgow and Bristol from <a href="https://open-meteo.com/en/docs/historical-weather-api" target="_blank" rel="noopener">Open-Meteo</a>. Bank holidays from <a href="https://www.gov.uk/bank-holidays" target="_blank" rel="noopener">GOV.UK</a>. The trees are mine: they learned from 1 October 2023 to 30 September 2024 and were marked on the twelve months after. Demand in those twelve months ran about 0.5 GW above what they forecast on average, so part of the gap between the two years is higher demand and not overfitting.</>,
        <>Leo Breiman, <a href="https://link.springer.com/article/10.1023/A:1010933404324" target="_blank" rel="noopener">Random Forests</a>, Machine Learning, October 2001. Each tree gets 366 days drawn from the year with repeats allowed, so about a third never come up and some count twice or more. With a longer list of facts, each tree is usually also offered a random few of them at every question. With two there was no need. Every tube in my forest holds at least five days.</>,
      ]} />
    </Article>
  );
}
