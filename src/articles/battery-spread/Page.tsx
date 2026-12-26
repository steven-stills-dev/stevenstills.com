import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import Tide from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="battery-spread">
      <p>The GB imbalance price is what a company pays, or is paid, for the gap between the electricity it traded and what it went on to use or make.<Fn n={1} /> In 2025 the swing between that price's highest and lowest half hour of the day averaged £127.90 a megawatt hour (MWh), or nearly 13p a kilowatt hour, the unit on a home bill. In 2022 it was £307.00 a MWh.<Fn n={2} /></p>
      <p>Treat that £127.90 a MWh as a ceiling on one fill and one empty a day, because you only learn which half hour was the lowest once the day is over. And on about one day in four the high came before the low. The average 2025 day was cheapest in the hour from 03:00 and dearest in the hour from 18:00, the same two hours as in 2024. A battery on a plain timer, filling at the first and emptying at the second every day, would have caught £47.70 a MWh of the swing.</p>
      <p>Most of the other £80.20 a MWh is there for whoever picks the right half hours, though neither figure allows for the electricity a battery loses along the way. Any business case that counts on some of that £80 a MWh should say how much of it the software doing the picking caught last year.</p>
      <Wide><Tide /></Wide>
      <Footnotes notes={[
        <>Elexon, <a href="https://www.elexon.co.uk/bsc/settlement/imbalance-pricing/" {...ext}>Imbalance Pricing</a>. Surpluses and shortfalls are settled at the same price in each half hour.</>,
        <>Elexon Insights, <a href="https://bmrs.elexon.co.uk/system-prices" {...ext}>settlement system prices</a>, 1 January 2021 to 31 December 2025, in UK time. The averages for the five years are £241.80, £307.00, £162.00, £115.90 and £127.90 a megawatt hour.</>,
      ]} />
    </Article>
  );
}
