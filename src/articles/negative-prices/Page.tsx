import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import BelowZero from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="negative-prices">
      <p>In 2021 British power traded below zero for 65 half hours, and all but two of them fell between 23:00 and 07:00, when most of the country is asleep.<Fn n={1} /> For 2025 it's 488 half hours, which is about ten days' worth, and more than half of them came between 10:00 and 16:00. The yearly total has stayed in the 400s since 2023 while the hours have moved. Between 2023 and 2025 the night count halved, from 271 half hours to 133, and the one for 10:00 to 16:00 tripled, from 94 half hours to 280.</p>
      <p>A price forecast that never goes below zero misses all of these half hours, and they're the cheapest a battery or an electric car will see all year. A night rate now misses most of them too: one that runs from 23:00 to 07:00 would have caught 97% of them in 2021 and 27% in 2025. For a car that sits at home in the daytime, look for a tariff that's cheap around midday as well as overnight.</p>
      <Wide><BelowZero /></Wide>
      <Footnotes notes={[
        <>Elexon Insights, <a href="https://bmrs.elexon.co.uk/market-index-prices" {...ext}>market index data</a> (APX), 1 January 2021 to 31 December 2025, in UK time. The market index price is the average paid in short-term trades for each half hour, weighted by volume: Elexon, <a href="https://elexon.co.uk/article/market-index-definition-statement-review-2023" {...ext}>Market Index Definition Statement review 2023</a>. There is no price for 745 half hours of 2021, about 15 and a half days.</>,
      ]} />
    </Article>
  );
}
