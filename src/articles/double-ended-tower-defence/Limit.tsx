import Box from "../../components/Box";
import Quant from "../../components/charts/Quant";
import { fmt } from "../../lib/format";
import data from "./data.json";

const { matches } = data.sits, NONE = 14, limits = data.sits.limits.map((l) => ({ ...l, x: l.most || NONE, name: l.most ? `up to ${l.most}` : "any number of" }));

/** Tries a team gives up when it only ever defends, for each limit on its defenders. */
export const Limit = () => (
  <Box title="Limiting how many defenders a team can have" sub={`${matches} matches a bar`}>
    <Quant h={320} legend={false} tip={(x) => (x === NONE ? "No limit" : `Up to ${x} defenders`)}
      alt={`Tries given up in a match by a team that only defends. ${limits.map((l) => `With ${l.name} defenders it gave up ${fmt(l.tries, 1)}`).join(". ")}. The game has no limit.`}
      x={{ min: 2.8, max: 15.2, step: 2, ticks: limits.map((l): [number, string] => [l.x, l.most ? String(l.most) : "Any"]), title: "Most defenders a team can have", unit: "defenders" }}
      panels={[{
        y: { min: 0, max: 30, step: 10, title: "Tries given up a match", unit: "tries", digits: 0 },
        bars: [{ name: "Tries given up", pts: limits.map((l): [number, number] => [l.x, l.tries]), w: 1.2, tone: "mid", hot: (i) => !limits[i].most }],
        draw: (X, Y) => limits.map((l) => <text key={l.x} x={X(l.x)} y={Y(l.tries) - 8} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--ink)" stroke="#F3F5F3" strokeWidth={4} paintOrder="stroke">{fmt(l.tries, 1)}</text>),
      }]} />
  </Box>
);
