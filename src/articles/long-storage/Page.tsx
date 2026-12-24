import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import { Tanks } from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="long-storage">
      <p>Ofgem's 7.6&nbsp;gigawatts (GW) is how fast the sixteen projects could run, and it says nothing about how long they'd last. That's in another column of Ofgem's table, at between 8 and 32 hours,<Fn n={1} /> and multiplying the two gives about 137&nbsp;gigawatt hours (GWh) in all, provided every one gets built. Three pumped hydro schemes, which store electricity by pumping water up a hill and letting it back down through a turbine, are half of the power and nearly two thirds of the energy. Coire Glas, in the north of Scotland, is a third of the energy on its own.</p>
      <p>All sixteen are in line for a cap and floor, which means customers top a project up when it earns too little and get money back when it earns too much,<Fn n={2} /> so I wanted to know what that buys. The grid's highest demand last winter was 47.3&nbsp;GW, on the evening of 5 January,<Fn n={3} /> and 137&nbsp;GWh would cover that for just under three hours. But it can't come out that quickly: flat out, the sixteen would meet about 16% of that peak through the evening and into the night, and a day later only Coire Glas and a small scheme on Teesside would have anything left.</p>
      <p>So it would help on several cold evenings, and it's nowhere near enough for a windless week, which has 168 hours in it. Ofgem's consultation is open until 7&nbsp;August, and my answer would fit on one line: add a column for GWh. Until there is one, multiply the two numbers yourself before you compare one storage project with another.</p>
      <Wide><Tanks /></Wide>
      <Footnotes notes={[
        <>Ofgem, <a href="https://consult.ofgem.gov.uk/energy-generation/ldes-window-1-minded-to-decision/supporting_documents/window-1-minded-to-decisions-long-duration-electricity-storage-consultationpdf" {...ext}>Window 1 minded-to decisions</a>, 26 June 2026, Table 1. The sums are mine. The 8 to 22 hours in Energy-Storage.news leaves out Coire Glas and the Teesside scheme.</>,
        <>Ofgem, <a href="https://consult.ofgem.gov.uk/energy-generation/ldes-window-1-minded-to-decision/supporting_documents/assessment-of-ldes-impactspdf" {...ext}>Assessment of LDES impacts</a>, 26 June 2026, paragraph 4.4.</>,
        <>Elexon, <a href="https://bmrs.elexon.co.uk/demand-outturn" {...ext}>initial demand outturn</a>, 17:00 to 17:30, the highest half hour between 1 November 2025 and 31 March 2026. With exports, pumping and power stations' own use added, it was 50.0&nbsp;GW.</>,
      ]} />
    </Article>
  );
}
