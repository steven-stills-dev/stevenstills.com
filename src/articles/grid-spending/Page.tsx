import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import { AboveAndBelow } from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="grid-spending">
      <p>You'd picture pylons for £28bn, but over the five years £17.8bn of it is for looking after the gas networks and £10.3bn is for high-voltage electricity.<Fn n={1} /> Electricity comes out ahead once you count the big projects that get approved one at a time, which bring its total to at least £44bn already committed up to 2031.<Fn n={2} /></p>
      <Wide><AboveAndBelow /></Wide>
      <p>Homes in Great Britain used 31% less gas in 2023 than in 2005 once the weather is taken out.<Fn n={3} /> A pipe costs much the same to look after however much goes through it,<Fn n={4} /> so the same pipe bill works out about 46% dearer on every unit that's left. Ofgem has planned for some of this: of the £108 a year it expects to add to a typical home's network charges by 2031, £10 a year is there to pay off new gas pipes faster, while there are still plenty of homes to share them. The £108 assumes nobody gives up gas,<Fn n={2} k="b" /> but every home that swaps its boiler for a heat pump leaves its share of the pipes to the rest.</p>
      <p>In October's price cap the gas itself got £15 a year cheaper for a typical home and the gas bill still went up, partly because the cost of the pipes was shared over fewer units.<Fn n={4} k="b" /> The Networks line in Ofgem's summary of each price cap won't show you that, because its £397 a year, out of a typical bill of £1,758 a year from January, adds gas and electricity together.<Fn n={5} /> The spreadsheet Ofgem publishes beside it keeps them apart, so that's the one to open.</p>
      <Footnotes notes={[
        <>Ofgem, <a href="https://www.ofgem.gov.uk/press-release/ofgem-unlocks-ps28-billion-investment-maintain-safe-secure-and-resilient-energy-grid-and-upgrade-and-expand-capacity-meet-growing-demands" {...ext}>Press release on the £28bn network decision</a>, 4 December 2025. The money covers the five years from April 2026. Local electricity wires come under <a href="https://www.ofgem.gov.uk/decision/riio-ed2-final-determinations" {...ext}>a decision from 2022</a> that runs to March 2028.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/decision/riio-3-final-determinations-electricity-transmission-gas-distribution-and-gas-transmission-sectors" {...ext}>RIIO-3 Final Determinations, overview and impact assessment</a>, as first published on 4 December 2025. The £108 is for the price cap's typical home and assumes around £70bn of high-voltage work goes ahead, before about £80 a year that Ofgem expects that work to save.</>,
        <>Department for Energy Security and Net Zero, <a href="https://assets.publishing.service.gov.uk/media/68dfcbdcdadf7616351e4dea/Subnational-electricity-and-gas-consumption-summary-report-2023.pdf" {...ext}>Subnational electricity and gas consumption statistics 2023</a>, 19 December 2024. The 2023 figures run from May 2023 to May 2024. My 46% comes from sharing one bill between 31.4% fewer units.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/press-release/energy-price-cap-will-rise-2-percent-october" {...ext}>Energy price cap will rise by 2% from October</a>, 27 August 2025, which calls gas network costs fixed and puts October's rise in them mainly down to lower use. The £15 is my sum from Ofgem's <a href="https://www.ofgem.gov.uk/sites/default/files/2025-08/energy-price-cap-levels-pre-levelised-rates-model.xlsx" {...ext}>price cap model</a> of the same day. Against that, gas networks rose by £9 a year, government schemes by £9 and the supplier's costs by £5, before VAT.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/sites/default/files/2025-11/Summary-of-changes-to-energy-price-cap-1-January-to-31-March-2026.pdf" {...ext}>Summary of changes to the energy price cap, 1 January to 31 March 2026</a>, 21 November 2025, for a customer paying by direct debit.</>,
      ]} />
    </Article>
  );
}
