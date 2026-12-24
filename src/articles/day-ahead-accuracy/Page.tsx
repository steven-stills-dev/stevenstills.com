import { Link } from "react-router-dom";
import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import MissClock from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="day-ahead-accuracy">
      <p>This year's day-ahead forecast of national demand, up to 18 December, missed by 2.84% of demand on average, against 2.25% over the same days of 2022.<Fn n={1} /> On average, evenings have hardly changed, and most of the extra is in the daytime. In the hour from 13:00 the forecast is out by 1.05 gigawatts (GW) on average, high or low, where in 2022 it was 0.83 GW, and 1.05 GW is about what 3.7 million homes use.<Fn n={2} /></p>
      <p>I can't say why from these numbers, so my first check would be to put each day's midday miss beside how sunny it turned out, since the output of rooftop panels reaches NESO's figures as lower demand.<Fn n={3} /> On a trading desk I'd drop the single error figure for the whole day and keep a margin for each half hour, measured again every month, because the miss in the hour from 13:00 was three times the one from 20:00 in March and only 1.3 times it in October.</p>
      <Wide><MissClock /></Wide>
      <Footnotes notes={[
        <>Elexon Insights, <a href="https://bmrs.elexon.co.uk/demand-forecast" {...ext}>national demand forecast</a> as it stood at 12:00 GMT the day before, against the <a href="https://bmrs.elexon.co.uk/api-documentation/endpoint/demand/outturn" {...ext}>initial national demand outturn</a>, in UK time. Both years run from 1 January to 18 December, leaving out about 3% of half hours with no national forecast in that history, and each half hour's miss is taken as a percentage of that half hour's demand. The full years come to 2.27% in 2022, 2.24% in 2023, 2.37% in 2024 and 2.60% in 2025. Weighted by demand, 2024 and 2025 together come to 2.42%, the figure in <Link to="/gta6">my GTA6 article</Link>.</>,
        <>A typical household uses 2,500 kWh of electricity a year, an average of 285 W: Energy UK, <a href="https://www.energy-uk.org.uk/publications/energy-uk-explains-typical-domestic-consumption-values-2/" {...ext}>Typical Domestic Consumption Values</a>, 1 July 2026.</>,
        <>NESO, <a href="https://www.neso.energy/document/351666/download" {...ext}>Initial National Demand Outturn</a>, slide 16, 22 January 2025: the outturn leaves out demand met by unmetered local generation, which takes in almost all solar.</>,
      ]} />
    </Article>
  );
}
