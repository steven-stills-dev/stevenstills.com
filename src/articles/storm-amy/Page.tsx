import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import { RateAndPrice } from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="storm-amy">
      <p>If a typical home had been paid every below-zero price that weekend, it would have made less than 2p. I added that up from the day-ahead auction, where power is sold for each hour of the following day. The price there spent 35 hours below zero.<Fn n={1} /></p>
      <p>The headline is right, but a headline has no room for how far below zero. The lowest hour, midday on the Saturday, was minus £3.78 a megawatt hour (MWh), which is 0.4p off a kilowatt hour (kWh) that costs 26.35p on Ofgem's price cap.<Fn n={2} /> That 26.35p was set back in August. A bit under half of it is the energy, priced mostly from what power for the year ahead cost over the summer, and the rest is wires, government schemes and running the supplier,<Fn n={3} /> none of which get any cheaper when it's windy.</p>
      <Wide><RateAndPrice /></Wide>
      <p>A weekend like that is worth more to someone with a big job that can wait, like charging an electric car. At auction prices, the 40 kWh a car could take through the middle of the Saturday cost about £2.80 less than the same charge at September's average,<Fn n={4} /> and how much of that reaches the driver depends on the tariff. Only 10p of the £2.80 comes from the minus sign and the rest is the price falling to nothing first, so I'd set the car for the cheapest hours of any day, when the grid has power to spare, and not wait to be paid for it.</p>
      <Footnotes notes={[
        <>National Energy System Operator, <a href="https://www.neso.energy/data-portal/day-ahead-power-exchange-prices-nordpool" {...ext}>Day-Ahead Power Exchange prices (Nord Pool)</a>, hourly prices from 1 September to 5 October 2025, in UK time. The 35 hours fall between 23:00 on Friday 3 October and 16:00 on Sunday 5 October. A typical home uses 2,700 kWh a year, which I spread evenly over the hours.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-october-and-31-december-2025" {...ext}>Changes to energy price cap between 1 October and 31 December 2025</a>, 27 August 2025. The rate is the average across Great Britain for a customer paying by direct debit, with VAT, which the auction prices leave out.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/sites/default/files/2025-08/energy-price-cap-levels-pre-levelised-rates-model.xlsx" {...ext}>Energy price cap levels model</a>, 27 August 2025. My split of the 26.35p a kWh: energy 12.70p, networks 4.60p, policy 5.31p and the supplier's costs and margin 3.74p. The energy includes 2.1p for two government schemes, contracts for difference and the capacity market, and nearly all of the other 10.6p comes from <a href="https://www.ofgem.gov.uk/sites/default/files/2025-08/wholesale-cost-allowance-methodology-annex-2.xlsx" {...ext}>forward prices between 19 May and 18 August 2025</a>.</>,
        <>My estimate from the prices in note 1: 40 kWh taken between 10:00 and 16:00 on Saturday 4 October, when the average price was minus £2.49 a megawatt hour, against an average of £67.01 a megawatt hour for September 2025.</>,
      ]} />
    </Article>
  );
}
