import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { Runs, Switches, Training } from "./Figures";
import "./neural-networks.css";

export default function Page() {
  return (
    <Article slug="neural-networks">
      <p>Lockdown is supposed to be when everyone learned to bake bread. I spent it building neural networks, which use a lot less flour. Each of the neurons in one does about as much thinking as the thermostat in your hallway.</p>
      <p>A thermostat has a setting, and on the warm side of it nothing happens while on the cold side the heating comes on. A neuron does the same, except that it gives more the further past its setting you go, and it can be wired to take away as well as to add. The network below has three, drawn as switches so you can watch them work, and it learned from the year of British electricity demand I've already put through <a href="/linear-regression">a straight line</a>, <a href="/trees-and-forests">some trees</a> and <a href="/gradient-boosting">boosting</a>. It's told the temperature and whether it's a day off.<Fn n={1} /></p>
      <Wide><Switches /></Wide>
      <p>Every forecast starts from 27.5 gigawatts (GW), about what a mild working day uses. On a working day the first switch comes on below 14.2 °C and adds just under 0.80 GW for each degree, and the second comes on below 8.0 °C and takes back 0.17 GW for each. The third sits out the working week and takes away 2.9 GW on a day off. So a working day at 5 °C is 27.5&nbsp;+&nbsp;7.3&nbsp;−&nbsp;0.5, which makes 34.3 GW, and that sum is the entire model.</p>
      <p>A bigger network has more switches, with one row of them feeding the next. The National Energy System Operator, which keeps Britain's electricity in balance, said in May 2025 that it forecasts demand with a far bigger relative of this one, trained on about five years of it.<Fn n={2} /></p>

      <Section title="How training sets the network's numbers" />
      <p>Behind those three switches are 13 numbers: four to a switch (how much notice it takes of the temperature, how much of the type of day, where it comes on and how strong it is) and one for the start. I didn't choose any of them. Training sets all 13 at random, forecasts every day of the year, sees how far out it was, and turns each number a little in whichever direction makes the misses smaller. Then it does the same again.</p>
      <Wide><Training /></Wide>
      <p>On the year it learned from, this one began with an average error of 24% of demand, was down to 3.5% after a dozen adjustments and stopped after 76, when there was no turn left that helped. On the way it worked out for itself that demand stops falling at around 14.2 °C. The regression with a bend in it had put the bend at 14.5 °C, and that one only had a bend because I'd told it to look for one. On the following year they finished level, both missing by 3.8% of demand on average. They both had the real temperature, and a live forecast would have to guess that as well. (Given three years of days and seven facts about each, ten runs of a bigger one, averaged, missed by 1.9%, level with boosting.)</p>

      <Section title="How random starting points change the forecast" />
      <p>The catch is that random beginning, because a network's misses don't make a tidy bowl with one lowest point the way a straight line's do. They make something closer to an egg box, and the hollow you end up in depends on where you were dropped. So I trained the same three switches on the same days 150 times, from 150 random starts, and lined the results up from best to worst.</p>
      <Wide><Runs /></Wide>
      <p>In 97 of them the average error on the following year came out between 3.7% and 3.9% of demand, and I'd have been happy with any of those. Another 28 never found the bend, drew more or less a straight line, and missed by anything from 4.6% to 5.1%. Nearly all the rest landed in between, and the worst was out by 5.3%. Same recipe, different loaf. The one I've been showing you came 88th, and I picked it because its switches are easy to read.</p>

      <Section title="What the networks forecast for days colder than their data" />
      <p>The coldest day of that year averaged −2.4 °C, so everything to the left of that is the networks talking about weather they've never met. Where there are days to learn from, the runs mostly agree, but ask them about −8 °C and even the 97 good ones say anything from 38.4 to 47.4 GW. The one above says 42.5 GW, because its switches carry on at the same rate for ever. The black staircase is the nine-question tree, the best one I grew in <a href="/trees-and-forests">the article on trees</a>, and it says 37.9 GW, because that's the average of the coldest working days it was shown. There was no day at −8 °C in the year they learned from, so all of those are guesses, however many decimal places they come with.</p>
      <p>The bad loaves are at least easy to spot, because the runs that did badly on the following year had nearly all done badly on the year they learned from. So if someone offers you a forecast from a neural network, ask how many times they trained it, how they picked the run they kept, and whether you can see the worst one.</p>

      <Footnotes notes={[
        <>NESO, <a href="https://www.neso.energy/data-portal/historic-demand-data" target="_blank" rel="noopener">Historic Demand Data</a>: national demand plus NESO's estimate of what smaller wind farms and solar panels supplied, averaged over each day. Temperature is the daily average across London, Birmingham, Manchester, Leeds, Glasgow and Bristol from <a href="https://open-meteo.com/en/docs/historical-weather-api" target="_blank" rel="noopener">Open-Meteo</a>. Bank holidays from <a href="https://www.gov.uk/bank-holidays" target="_blank" rel="noopener">GOV.UK</a>. The networks are mine: they learned from 1 October 2023 to 30 September 2024 and were marked on the twelve months after.</>,
        <>NESO, <a href="https://www.neso.energy/document/361611/download" target="_blank" rel="noopener">Forecasting Stakeholder Focus Group</a>, 21 May 2025. The network it describes is a transformer, updated every half an hour.</>,
      ]} />
    </Article>
  );
}
