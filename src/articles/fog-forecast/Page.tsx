import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import FoggyDay from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="fog-forecast">
      <p>I'm very quick to notice an anomaly in the slide deck, and the one in France's figures for Monday 7 December is the demand line. RTE, which runs the French grid, publishes what it expected the day before next to what happened.<Fn n={1} /> It expected too much solar, by 3.9 GW (gigawatts) at worst, between 12:30 and 13:30 French time. It also expected too little demand, by 7.2 GW at 14:00 and again at 16:00, which is close to a tenth of everything France was using.</p>
      <Wide><FoggyDay /></Wide>
      <p>The solar gap closed as the sun went down, and at 18:00 the demand gap was still 5.4 GW. On the other days since the start of November, the demand forecast was out by 0.9 GW on average.<Fn n={1} k="b" /> RTE says such gaps come mostly from temperature and daylight,<Fn n={2} /> though its figures don't tell the two apart, and the Monday was colder than expected as well as foggy.<Fn n={3} /></p>
      <p>A 7.2 GW miss matters on this side of the Channel because traders book space on the cables to France the day before,<Fn n={4} /> when a forecast is all anyone has. At 16:00 RTE's trading schedule had 0.9 GW coming to Britain, and the meters on the cables show 0.2 GW going to France instead.<Fn n={5} /> Analysts at Modo Energy put the difference down to Britain's grid operator, which sent France up to about 1 GW more than the market had scheduled.<Fn n={3} k="b" /> Next time fog is in the news, open RTE's demand page, where the day-ahead line and the real one share a chart,<Fn n={2} k="b" /> and look at demand before you look at the solar.</p>
      <Footnotes notes={[
        <>RTE, <a href="https://odre.opendatasoft.com/explore/dataset/eco2mix-national-tr/" {...ext}>éCO2mix national data</a>, still provisional: demand, the forecast made the day before and solar output for 7 December 2026. The solar forecast made the day before is in <a href="https://www.services-rte.com/en/view-data-published-by-rte/generation-forecast.html" {...ext}>Generation forecast</a>. The average is the size of the demand miss at each half hour from 1 November to 19 December, without 7 December, whichever way it went. The most solar RTE forecast at any point that day was 10.1 GW, so the gap of almost 11 GW in Bloomberg's story, from the weather firm Meteomatics, is measured some other way.</>,
        <>RTE, <a href="https://www.rte-france.com/en/data-publications/eco2mix/electricity-consumption-france" {...ext}>Electricity consumption in France</a>.</>,
        <>Modo Energy, <a href="https://modoenergy.com/research/en/europe-fog-forecast-errors-power-price-spikes-december-2026" {...ext}>Fog and forecast errors drove north-west Europe's power price spikes</a>, 9 December 2026.</>,
        <>JAO, <a href="https://www.jao.eu/sites/default/files/2026-04/1776419606765eleclink-day-ahead-allocation-rules---may-2026.pdf" {...ext}>ElecLink Day Ahead Allocation Rules</a>, May 2026, article 26. ElecLink is one of the three cables between France and Britain. Space is also sold for longer periods, and again on the day.</>,
        <>The schedule is in the éCO2mix data in note 1. The meter readings are from Elexon, <a href="https://bmrs.elexon.co.uk/generation-by-fuel-type" {...ext}>Generation by fuel type</a>, for IFA, IFA2 and ElecLink together, in the half hour from 15:00 UK time. The gap between the two was about 1 GW from 15:00 to 18:00 French time.</>,
      ]} />
    </Article>
  );
}
