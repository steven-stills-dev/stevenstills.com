import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import { Buzzers } from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="energy-debt">
      <p>The part of this story I'd put at the top is near the bottom. When someone moves into a new home, the energy account there switches to a customer called "occupier", and the bills build up until they get in touch with the supplier. Suppliers think between £1.1bn and £1.7bn of the £4.4bn is on accounts like that.<Fn n={1} /></p>
      <Wide><Buzzers /></Wide>
      <p>A cheaper bill does nothing for an old one, so debt can keep climbing while prices fall. A typical bill on the price cap is about a quarter lower than the one the government was holding down at the start of 2023,<Fn n={2} /> yet by June this year household energy debt had more than doubled since then, with no repayment plan for three quarters of it.<Fn n={3} /> You can't offer a plan to an occupier, or find out whether they're on benefits and could have the debt cancelled, so a supplier has to fix its data before it can do much about that debt. The first job is a name and a date for every home where someone has moved.</p>
      <p>In many other European countries you open an account before you get any supply, and Ofgem wants to trial changes to how moving in works here.<Fn n={1} k="b" /> Until then, take a photo of the meters on the day you get the keys and send it in with your name and the date. And if you're behind on a bill, tell your supplier, because they have to help if you ask.<Fn n={2} k="b" /></p>
      <Footnotes notes={[
        <>Ofgem, <a href="https://www.ofgem.gov.uk/press-release/ofgem-set-out-plan-reset-and-reform-growing-energy-debt" {...ext}>Ofgem to set out plan to 'reset and reform' growing energy debt</a>, 30 October 2025. The £500m is for debts of more than £100 built up between April 2022 and March 2024. Ofgem's <a href="https://www.ofgem.gov.uk/policy/debt-strategy-update-supporting-reduction-energy-debt" {...ext}>debt strategy update</a> of 6 November puts the debt on those accounts wider, at 20% to 40% of the total, which would be £0.9bn to £1.8bn.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-october-and-31-december-2025" {...ext}>Changes to energy price cap between 1 October and 31 December 2025</a>, 27 August 2025. A typical bill of £1,755 a year is £625 below the start of 2023, when <a href="https://www.ofgem.gov.uk/press-release/energy-price-cap-will-rise-2-percent-october" {...ext}>the Energy Price Guarantee</a> set the limit. The first page also says suppliers must help customers who ask.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/data/debt-and-arrears-indicators" {...ext}>Debt and arrears indicators</a>, April to June 2025. Households in Great Britain owed £4.43bn at the end of June 2025, against £2.04bn at the end of 2022. Of that £4.43bn, £3.32bn had gone unpaid for more than 91 days with no arrangement to repay.</>,
      ]} />
    </Article>
  );
}
