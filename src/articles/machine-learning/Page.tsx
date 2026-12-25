import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { HeatingRule, MoreDays, TwoYears } from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="machine-learning">
      <p>My degree is in advertising, which surprises people who had assumed it was something in maths. You'd expect machine learning to need the other kind, and some of the sums inside it do, but you can get the idea from one house and about ten days of weather.</p>
      <p>Most software follows rules that someone wrote: take the bill, add the VAT. Machine learning is for the jobs where nobody can write the rule but there are plenty of examples of it at work. Ask someone how cold it has to be outside before their heating comes on and you'll probably get a shrug, yet every day that goes by is an example. At 8 °C it was on, and at 19 °C it was off.</p>
      <Wide><HeatingRule /></Wide>
      <p>This house is imaginary and it does have a rule, which I've kept to myself. After five days, all anyone can say is that the heating comes on somewhere between 8 and 19 °C. Choose another day and add it: one at 24 °C tells you nothing new, while one at 13 °C rules out nearly half of that range.</p>
      <p>Training means exactly that: you show the machine examples, it finds a rule that fits them, and each new example either agrees with the rule or moves it. What comes out is called a model. A real one weighs up several clues at once, which is where the hard sums come in, and because nobody typed the rule in, there may be nobody who can tell you what it turned out to be.</p>

      <Section title="Which days of history improve the forecast" />
      <p>I swapped the house for the whole country and gave a model three clues about each day: the average temperature, whether it was a working day, and how long the daylight lasted. Its job was to work out how much electricity Great Britain used.<Fn n={1} /> Then I marked it on the 365 days from 1 October 2024, none of which it had seen. (That's easier than a real forecast, because I gave it the temperature that turned up on each day. The day before, all anyone has is the weather forecast.)</p>
      <p>With the second half of September 2024 to learn from, it was out by 8.2% of demand on an average day. With everything back to the start of May it was out by 8.0%, so another four months had taught it next to nothing.</p>
      <Wide><MoreDays /></Wide>
      <p>The dark dots show why: those months were all mild, so every day it had seen sits at the warm end. When January came the model could only guess: it expected an average of 28.5 gigawatts (GW), and the country used 35.9 GW. Slide in the spring and then the winter before it, and by 270 days its average error is down to 3.3%. Three full years of history only got it to 3.2%.</p>
      <p>I kept a cheap rival alongside it, a rule you could write on a Post-it: today will be like the same day last week. That was out by 3.9% over the same year, and the model needed about eight months of examples before it did any better.</p>

      <Section title="Why a model is tested on days it hasn't seen" />
      <p>The quickest way to full marks is to remember the answers. I wrote a program that does nothing else: it finds the most similar day in its memory and repeats that day's demand. On the year it had memorised its average error was 0.0% of demand, which would look wonderful in a presentation, and on the following year it was 3.9%.</p>
      <p>My model does a milder version of the same thing: on the days it learned from it was out by 1.6%, and on the days it hadn't seen by 3.3%, so its real mistakes are twice the size of the ones it makes when it marks its own homework.</p>
      <Wide><TwoYears /></Wide>
      <p>The orange dot is Friday 27 December 2024, when it expected 34.8 GW and the country used 29.4 GW. The calendar calls that a working day, so the model did too. It had only the temperature, the type of day and the daylight to go on, and none of those says Christmas.</p>

      <Section title="What to ask when you're shown a model" />
      <p>I do have the right degree for writing "our model is 97% accurate". It would even be true, because that's the 3.3% turned round, and so would 96% for repeating last week. When you're given a number like that, ask whether the model had already seen the days it was marked on, and ask what sort of day it has never met. Put the second question to my model when it had five months behind it, and the honest answer would have been January.</p>

      <Footnotes notes={[
        <>NESO, <a href="https://www.neso.energy/data-portal/historic-demand-data" {...ext}>Historic Demand Data</a>: national demand plus NESO's estimate of what smaller wind farms and solar panels supplied, averaged over each day from 1 October 2021 to 30 September 2025. Temperature is the daily average across London, Birmingham, Manchester, Leeds, Glasgow and Bristol from <a href="https://open-meteo.com/en/docs/historical-weather-api" {...ext}>Open-Meteo</a>. Bank holidays from <a href="https://www.gov.uk/bank-holidays" {...ext}>GOV.UK</a>. The model is the average of 500 decision trees, and the fits are mine.</>,
      ]} />
    </Article>
  );
}
