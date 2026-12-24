import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import Stacks from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="electricity-gas-ratio">
      <p>I divided the price of a unit of electricity by the price of a unit of gas in each of the last six price caps, the limits Ofgem sets on standard variable tariffs. In January this year one unit of electricity cost the same as 4.67 units of gas (a unit of either is a kilowatt hour), and from next month it will cost the same as 2.98 units.<Fn n={1} /></p>
      <Wide><Stacks /></Wide>
      <p>The government puts a heat pump at around three times as efficient as a gas boiler,<Fn n={2} /> so at a ratio of three the two cost about the same to run, and below it the heat pump costs less. January's figure of 2.98 units comes from gas going up 85% over the year against 18% for electricity, which has had no VAT on it since October.<Fn n={1} k="b" /> With VAT back on electricity, which is due after June,<Fn n={3} /> January's prices would put the ratio at 3.13, just above three again.</p>
      <p>If you have a gas boiler, divide what you pay for a unit of electricity by what you pay for one of gas, any VAT included, and ask an installer how many times as efficient as your boiler a heat pump would be in your home. If your ratio is the lower of the two numbers, the heat pump would cost less to run. Coming off gas altogether also ends the gas standing charge, about £108 a year for as long as <a href="/gas-standing-charge">there is one</a>.<Fn n={1} k="c" /> The price of the pump is a separate sum, and a fall in gas prices would push the ratio back up: a unit of gas cost 5.93p this January, when a unit of electricity cost 4.67 times as much, and will cost 10.96p next month.</p>
      <Footnotes notes={[
        <>Ofgem price cap announcements, the average across Great Britain for a customer paying by direct debit: from <a href="https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2026" {...ext}>January 2026</a>, 27.69p a unit for electricity and 5.93p for gas, with VAT (published 21 November 2025); from <a href="https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027" {...ext}>January 2027</a>, 32.69p and 10.96p, with VAT on the gas only, and a gas standing charge of 29.65p a day (published 25 November 2026). The figure also uses the caps from October 2025 and April, July and October 2026.</>,
        <>Department for Energy Security and Net Zero, <a href="https://www.gov.uk/government/publications/warm-homes-plan/warm-homes-plan-html" {...ext}>Warm Homes Plan</a>, January 2026.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges" {...ext}>Energy price cap unit rates and standing charges</a>. There is no VAT on electricity from 1 October 2026 to 30 June 2027.</>,
      ]} />
    </Article>
  );
}
