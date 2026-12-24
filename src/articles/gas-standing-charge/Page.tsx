import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import Radiators from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="gas-standing-charge">
      <p>An average home pays £108 a year in gas standing charges,<Fn n={1} /> and spread over the 9,500&nbsp;kilowatt hours (kWh) Ofgem calls a typical year's gas, that would add about 1.1p to each one. A home using 6,000 kWh would save about £40 and one using 14,000 kWh would pay about £51 more,<Fn n={2} /> which is the trade the government has chosen, though Ofgem hasn't published its design yet and the numbers could move.</p>
      <Wide><Radiators /></Wide>
      <p>Most of that £108 pays for running the account (customer service, billing, the meter),<Fn n={3} /> which costs no less in a mild year. Gas use goes up and down with the weather, and so would a charge paid by the unit. Set for a normal year, the new charge would have collected £126 from an average home in a cold year like 2010, and £98 in a mild one like 2024.<Fn n={4} /></p>
      <p>Ofgem sets its price cap in advance, so the supplier would carry that difference.<Fn n={2} k="b" /> It already does for the pipes, which come to about £198 of a typical year's gas bill. Homes pay for them by the unit, while most of what the supplier pays is set by how much gas its customers would need on a very cold day.<Fn n={5} /> What counts as a normal year is a choice, too. By the 1991 to 2020 average, which the government's own figures use, the new charge would have come up short in every one of the last four years. When Ofgem publishes its design, I'd look for which years it calls normal, and who makes up the gap in a year that isn't.</p>
      <Footnotes notes={[
        <>Ofgem, <a href="https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-october-and-31-december-2026" {...ext}>Changes to energy price cap between 1 October and 31 December 2026</a>, 26 August 2026: 29.68p a day, the average across Great Britain by direct debit, with VAT. The change is in the government's <a href="https://www.gov.uk/government/news/chancellor-abolishes-standing-charges-on-gas-bills-to-make-payments-fairer" {...ext}>announcement</a> of 28 October 2026.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/sites/default/files/2026-05/Review%20of%20typical%20domestic%20consumption%20values%20decision.pdf" {...ext}>Review of typical domestic consumption values, decision</a>, 27 May 2026. My estimates, with the whole charge moved onto the unit rate. Paragraph 2.22 says the cap is set in advance, and that letting suppliers recover an earlier shortfall is exceptional.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/sites/default/files/2026-08/Default-tariff-cap-level-v1.31.xlsx" {...ext}>Default tariff cap level</a>, August 2026. Of £99 a year, before VAT and a small sum that evens out charges between ways of paying, £76 is core operating costs, which Ofgem <a href="https://www.ofgem.gov.uk/sites/default/files/2025-05/Appendix-1-Decision-Core-operating-cost.pdf" {...ext}>defines</a> as a supplier's own costs of selling energy, such as customer contact, billing and metering.</>,
        <>Department for Energy Security and Net Zero, <a href="https://www.gov.uk/government/statistics/energy-consumption-in-the-uk-2026" {...ext}>Energy consumption in the UK 2026</a>, Table C9, 24 September 2026. My estimates: £108 multiplied by the gas an average home used each year, divided by what it would have used in normal weather, which the department takes as the <a href="https://www.gov.uk/government/publications/energy-trends-march-2022-special-feature-article-long-term-mean-temperatures-1991-2020" {...ext}>1991 to 2020 average</a>.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/sites/default/files/2023-11/Standing%20Charges%20-%20Call%20for%20Input.pdf" {...ext}>Standing charges: call for input</a>, November 2023, says gas network costs go through the unit rate. The £198 is from the workbook in note 3, with VAT. The peak day sets about 97% of the pipe charges, on my estimate from Ofgem's <a href="https://www.ofgem.gov.uk/sites/default/files/2026-08/Annex-3-network-cost-allowance-methodology-gas-v1.21.xlsx" {...ext}>gas network cost workbook</a>, August 2026.</>,
      ]} />
    </Article>
  );
}
