import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import { SunnyDay } from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="plug-in-solar">
      <p>I've built automated solar forecasts from weather data, so working out what a plug-in kit would make is familiar ground. I picked 8 July 2025, the best day for solar that year, and gave the average gas-heated home an 800-watt kit, which is the limit the government has in mind.<Fn n={1} /> The kit would have made 4.8 kilowatt hours (kWh), and the home would have used 3.4 of them on the spot, about half of what it got through that day.<Fn n={2} /></p>
      <p>What the story doesn't mention is that none of those 3.4&nbsp;kWh go through the electricity meter.<Fn n={3} /> The home just buys less, so its supplier would have seen a house switched off from nine to five, fridge and all. (Real homes use power in bursts, and 800 watts won't cover a kettle, so the meter would twitch and the kit would save about a quarter less than that 3.4&nbsp;kWh.)</p>
      <p>One house like that is a rounding error, but Germany registered 426,269 kits last year alone,<Fn n={1} k="b" /> and the amount missing from the meter moves with the clouds. On 18 August, the dullest day of the same summer, the same kit would have covered about a fifth of what the home used that day.<Fn n={2} k="b" /> A supplier buys electricity ahead on a forecast of what its customers will use, and every new panel makes that a harder guess without announcing itself. The local network operator already has to be told about a small generator within 28 days of it being commissioned,<Fn n={4} /> and the rules for plug-in kits are still being written, so I'd add a line to them: tell the supplier too.</p>
      <Wide><SunnyDay /></Wide>
      <Footnotes notes={[
        <>Department for Energy Security and Net Zero, <a href="https://www.gov.uk/government/news/government-to-make-plug-in-solar-available-within-months" {...ext}>Government to make "plug-in solar" available within months</a>, 24 March 2026.</>,
        <>My estimate. The home is the average of about 7,080 without solar panels, on days between 15 and 20 °C in 2023: University College London, <a href="https://doi.org/10.5522/04/25472560.v1" {...ext}>Aggregated statistics of energy use in GB domestic buildings 2022 and 2023</a>, March 2024. The kit is what Britain's solar panels made that day for their size, scaled to 800 watts: Sheffield Solar, <a href="https://www.solar.sheffield.ac.uk/pvlive/" {...ext}>PV_Live</a>. One hung upright on a balcony would make less. The quarter comes from half-hourly readings of 273 real homes in summer 2013: UK Power Networks, <a href="https://data.london.gov.uk/dataset/smartmeter-energy-consumption-data-in-london-households-vqm0d" {...ext}>London household smart meter data</a>.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/sites/default/files/2026-03/Review%20of%20typical%20domestic%20consumption%20values%20consultation.pdf" {...ext}>Review of typical domestic consumption values</a>, 25 March 2026, paragraph 3.4.</>,
        <>National Grid Electricity Distribution, <a href="https://connections.nationalgrid.co.uk/get-connected/solar-and-wind/micro-generation-single-g98" {...ext}>Micro generation (G98)</a>.</>,
      ]} />
    </Article>
  );
}
