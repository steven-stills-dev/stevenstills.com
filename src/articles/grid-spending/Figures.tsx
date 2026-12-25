import Box from "../../components/Box";
import Quant from "../../components/charts/Quant";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import { pylon } from "./pylon";
import "./grid-spending.css";

const WIRES = 10.3, PIPES = 17.8;   // £bn approved
/* Gas used by homes in Great Britain, weather taken out, 2005 to 2023, as a share of 2005. */
const GAS = [100, 97.2, 95.3, 91.9, 84.6, 83.8, 79, 78.7, 76.9, 75.9, 75.2, 75.5, 78, 77.9, 79, 80.6, 76.8, 67, 68.6];
const FIRST = 2005, YEARS = GAS.length - 1, NOW = GAS[YEARS], pc = (v: number) => `${fmt(v, 1)}%`;
const FALLS = GAS.slice(1).map((v, i) => GAS[i] - v), WORST = FALLS.indexOf(Math.max(...FALLS)), LOW = GAS.indexOf(Math.min(...GAS));

/** What £28bn buys above the ground and below it on one scale of money: a pylon as tall as its share, over a pipe as deep, which holds a plot of the gas homes use. */
export function AboveAndBelow() {
  const [ref, { w }] = useSize<HTMLDivElement>();
  const u = w < 480 ? 12 : 16, sky = 8 + WIRES * u;   // pixels for £1bn, the same above the ground and below it
  return (
    <Box title="Approved Energy Network Spending and Household Gas Use" alt={`A slice through the ground. Above it, a pylon and an upright bar stand for £${WIRES}bn of high-voltage electricity wires. Below it, a longer bar on the same scale stands for £${PIPES}bn of gas networks.`}>
      <div className="gs-fig" ref={ref}>
        <div className="gs-sky" aria-hidden="true" style={{ height: sky }}>
          {w > 0 && <svg width={w} height={sky}><path d={pylon(Math.max(w * 0.66, Math.min(w - 40, 215)), sky, WIRES * u, 0, w)} /></svg>}
          <i style={{ height: WIRES * u }} /><p><b>£{WIRES}bn</b> over five years<br />High-voltage wires</p>
        </div>
        <div className="gs-soil">
          <p aria-hidden="true"><b>£{PIPES}bn</b> over five years<br />Gas pipes</p>
          <div>
            <i style={{ height: PIPES * u }} />
            <Quant h={PIPES * u + 52} legend={false} tip={String}
              x={{ min: FIRST, max: FIRST + YEARS, step: 5, minor: 5, ticks: [2005, 2010, 2015, 2020, 2023].map((y) => [y, String(y)]), title: "Year" }}
              alt={`The gas homes in Great Britain used each year with the weather taken out, as a share of 2005: ${pc(GAS[10])} in 2015, ${pc(GAS[15])} in 2020, ${pc(GAS[LOW])} in ${FIRST + LOW} and ${pc(NOW)} in ${FIRST + YEARS}.`}
              foot="Gas used by homes in Great Britain with the weather taken out, from the Department for Energy Security and Net Zero. The upright bars on the left show the two sums on one scale."
              panels={[{
                y: { min: 0, max: 100, step: 20, minor: 4, title: "Home gas use, % of 2005", unit: "%", digits: 1 },
                bands: [{ pts: GAS.map((v, i) => [FIRST + i, 0, v]) }],
                series: [{ name: "Home gas use", tone: "mark", r: 2.8, pts: GAS.map((v, i) => [FIRST + i, v]), tag: "%" }],
                notes: [{ x: 2020, y: GAS[15], text: `2020: ${pc(GAS[15])}`, dx: 0, dy: -12 }, { x: FIRST + LOW, y: GAS[LOW], text: `${FIRST + LOW}: ${pc(GAS[LOW])}`, dx: -20, dy: 20 }],
                table: { at: "bl", rows: [
                  [`Change since ${FIRST}`, `−${fmt(100 - NOW, 1)}%`], ["Average fall a year", `${fmt((100 - NOW) / YEARS, 1)} percentage points`], [`Largest fall, ${FIRST + WORST + 1}`, `${fmt(FALLS[WORST], 1)} percentage points`], ["Years gas use rose", `${FALLS.filter((v) => v < 0).length} of ${YEARS}`],
                ] },
              }]} />
          </div>
        </div>
      </div>
    </Box>
  );
}
