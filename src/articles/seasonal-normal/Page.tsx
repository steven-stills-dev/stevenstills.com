import { Link } from "react-router-dom";
import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import Decades from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="seasonal-normal">
      <p>The UK's normal temperature for the middle of January was 2.8 °C across the 1940s and 6.0 °C across the 2000s,<Fn n={1} /> and the 2020s so far sit at 4.6 °C, so a seasonal normal depends heavily on which years it was built from. The UK's normal temperature for the middle of July was 15.5 °C across the 1960s and 18.3 °C across the 2020s so far, and every decade since the 1960s has been warmer than the one before it except the 2000s.</p>
      <p>A gas forecast starts from what a normal day would use, then adds or takes off heating for how far the real day is from normal.<Fn n={2} /> Beyond the reach of a weather forecast the normal is all it has, so an out-of-date one is an error that's there before anyone looks at the weather.</p>
      <p>A normal averaged over 1990 to 2019 runs 0.8 °C warmer than the 2020s so far in the middle of January, and 1.3 °C cooler in the middle of July. The July gap barely touches a gas forecast, with the heating off. Whole winters matter more than a fortnight, and the seven this decade have averaged 6.1 °C, 0.8 °C above the 1990 to 2019 winter average of 5.3 °C, so anyone still buying gas against it has bought for cold that never came. I've priced that kind of gap for one year in <Link to="/tempanddemand">a longer piece on gas demand</Link>, where about four fifths of it came in the spring. Find out which years your normal was built from, and when someone last changed them.</p>
      <Wide><Decades /></Wide>
      <Footnotes notes={[
        <>My calculation from hourly ERA5 temperatures in Open-Meteo's <a href="https://open-meteo.com/en/docs/historical-weather-api" {...ext}>Historical Weather API</a>: 8 to 22 January and 8 to 22 July, 1940 to 2026, in one town or city for each English region and for Scotland, Wales and Northern Ireland, weighted by the ONS population of each in mid-2024. Winters are December to February in the same places, ending 1990 to 2019 and 2020 to 2026. Seven Januaries and seven Julys are a small sample, so part of either gap could be luck.</>,
        <>National Gas, <a href="https://www.nationalgas.com/sites/default/files/documents/Gas%20Demand%20Forecasting%20Methodology%202020_v1.pdf" {...ext}>Gas Demand Forecasting Methodology</a>, July 2020.</>,
      ]} />
    </Article>
  );
}
