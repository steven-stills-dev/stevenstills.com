import { useState } from "react";
import Box from "../../components/Box";
import Quant from "../../components/charts/Quant";
import { Range } from "../../components/charts/Slider";
import { RULES, RUNNERS } from "../../components/scrum/game.js";
import { Piece } from "../../components/scrum/Pitch";
import { fmt } from "../../lib/format";
import data from "./data.json";

/** Payments in a match, and pods sent by the time of each one when they go as often as the rules allow. */
const ALL = (RULES.half * 2) / RULES.payday, sent = (n: number) => Math.min(RULES.stand, Math.floor((n * RULES.payday) / RULES.sendGap) + 1);
/** Cheers each team has had left for defenders after every payment: one never attacks, the other sends ten pods of wingers first. */
const sat = Array.from({ length: ALL + 1 }, (_, n) => RULES.cheers + n * RULES.income), went = sat.map((had, n) => {
  let fans = 0;
  for (let k = 1; k <= n; k++) fans += sent(k) * RULES.perPod;
  return had + fans - sent(n) * RUNNERS.winger.cost;
});
/** Seconds of play until the attackers have had more. */
export const LEVEL = went.findIndex((c, n) => c > sat[n]) * RULES.payday;
const clock = (s: number) => [Math.floor(s / 60) && `${Math.floor(s / 60)} min`, s % 60 && `${s % 60} s`].filter(Boolean).join(" ") || "0 s";

/** What two teams can spend on defenders, one of which attacked first. */
export function Pay() {
  const [n, set] = useState(ALL), at = clock(n * RULES.payday), teams = [["Never attacks", "tackler", sat], ["Sends ten pods first", "winger", went]] as const;
  return (
    <Box title="Paying for defence by attacking first" sub="Cheers for defenders">
      <label className="slider"><span>Time played</span><Range max={ALL} value={n} onChange={set} aria-valuetext={at} /><b>{at}</b></label>
      <div className="sc-pay" aria-hidden="true">
        {teams.map(([name, kind, left]) => <div key={name}><p><Piece kind={kind} size={36} />{name}<b>{fmt(left[n], 0)}</b></p><i className={kind === "winger" ? "gain" : undefined} style={{ width: `${(100 * left[n]) / went[ALL]}%` }} /></div>)}
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">After {at} of play, the team that never attacks has had {sat[n]} cheers to spend on defenders. The team that sent ten pods first has had {went[n]}.</p>
    </Box>
  );
}

const { fans, matches, usual } = data.sits, share = (won: number) => (100 * won) / matches;

/** How often a team that never attacks wins, for each amount a fan could pay. */
export const Fans = () => (
  <Box title="Balancing what a fan pays" sub={`${matches} matches a bar`}>
    <Quant h={320} legend={false} tip={(x) => `${x} ${x === 1 ? "cheer" : "cheers"} a fan`}
      alt={`Matches won by a team that never attacks. ${fans.map((f) => `With fans adding ${f.cheers} cheers to each payment it won ${fmt(share(f.won), 0)}%`).join(". ")}. The game's fans add ${usual}.`}
      x={{ min: -0.6, max: 4.6, step: 1, ticks: fans.map((f): [number, string] => [f.cheers, String(f.cheers)]), title: "Cheers a fan adds to each payment", unit: "cheers" }}
      panels={[{
        y: { min: 0, max: 50, step: 10, minor: 2, title: "Won by never attacking, %", unit: "%", digits: 0 },
        bars: [{ name: "Won by never attacking", pts: fans.map((f): [number, number] => [f.cheers, share(f.won)]), w: 0.6, tone: "mid", hot: (i) => fans[i].cheers === usual }],
        draw: (X, Y) => fans.map((f) => <text key={f.cheers} x={X(f.cheers)} y={Y(share(f.won)) - 8} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--ink)" stroke="#F3F5F3" strokeWidth={4} paintOrder="stroke">{fmt(share(f.won), 0)}%</text>),
      }]} />
  </Box>
);
