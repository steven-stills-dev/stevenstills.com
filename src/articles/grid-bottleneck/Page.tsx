import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import { Payments } from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="grid-bottleneck">
      <p>Paying wind farms to switch off makes the better headline, so I went into the National Audit Office's report for the other half. On a windy day Scotland can make more electricity than the lines south can carry, so the grid operator pays twice: wind farms north of the bottleneck to turn down, then power stations south of it, mostly gas, to make up the difference. Across Britain, in the year to March 2025, the wind cost £369m and the gas £916m, about two and a half times as much.<Fn n={1} /></p>
      <p>Most of the wind money is support the farms would have been paid for generating anyway, so the report doesn't treat it as an extra cost to customers. The gas is extra: it's bought at short notice for around 30% more than that day's wholesale price. What it costs moves with the gas market.<Fn n={1} k="b" /> Suppliers pay for both through a balancing charge, about £40 a year for a typical household.<Fn n={2} /> Until the new lines are built, the bottleneck is mostly a gas bill.</p>
      <p>A battery north of the bottleneck can soak up wind that would have been switched off, but cutting into the £916m takes a battery to the south of it, or customers there who can wait a few hours. By my sum, about four-fifths of the energy in the <a href="/long-storage">sixteen storage projects</a> Ofgem provisionally picked in June would sit in the north of Scotland.<Fn n={3} /> Before cheering any project that promises to help the grid, I'd find it on a map and see which side of the bottleneck it's on.</p>
      <Wide><Payments /></Wide>
      <Footnotes notes={[
        <>National Audit Office, <a href="https://www.nao.org.uk/wp-content/uploads/2026/09/Upgrading-the-electricity-transmission-network.pdf" {...ext}>Upgrading the electricity transmission network</a>, 11 September 2026, Figure 5 and paragraphs 1.9 to 1.11. The amounts cover every bottleneck in Britain, with another £56m going to other generators. The £1.9bn the report gives for 2025-26 is a later year, a wider measure and in 2024 prices, so these amounts don't add up to it.</>,
        <>The same report, paragraph 1.6. The charge covers the whole cost of balancing the grid, at the price cap set in April 2026.</>,
        <>Ofgem, <a href="https://consult.ofgem.gov.uk/energy-generation/ldes-window-1-minded-to-decision/supporting_documents/window-1-minded-to-decisions-long-duration-electricity-storage-consultationpdf" {...ext}>Window 1 minded-to decisions</a>, 26 June 2026, Table 1: megawatts times hours for each project.</>,
      ]} />
    </Article>
  );
}
