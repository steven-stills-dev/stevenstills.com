import { useState } from "react";
import Box from "../../components/Box";
import { Range } from "../../components/charts/Slider";
import { RULES, RUNNERS, type RunnerId } from "../../components/scrum/game.js";

/** Payments in a half, and in a match. */
const HALF = RULES.half / RULES.payday, ALL = HALF * 2;
const PODS: [RunnerId, string][] = [["winger", "Wingers"], ["forward", "Forwards"], ["number8", "Number 8s"]];
const clock = (s: number) => [Math.floor(s / 60) && `${Math.floor(s / 60)} min`, s % 60 && `${s % 60} s`].filter(Boolean).join(" ") || "0 s";

const cheers = (n: number) => `${n} cheer${n === 1 ? "" : "s"}`;

/** Every time the crowd pays in a match, and which of those pay for one pod. */
export function Pay() {
  const [sent, setSent] = useState(6), [kind, setKind] = useState<RunnerId>("winger");
  const { cost } = RUNNERS[kind], left = ALL - sent, back = Math.ceil(cost / RULES.perPod), profit = left * RULES.perPod - cost, name = PODS.find(([k]) => k === kind)![1].replace("W", "w").replace("F", "f");
  const what = (i: number) => (i < sent ? "" : i < sent + back ? "back" : "gain"), at = sent * RULES.payday;
  return (
    <Box title="Time a pod of runners takes to pay for itself" sub={`${RULES.perPod} cheers every ${RULES.payday} s`}>
      <div className="sq-acts mid top" role="group" aria-label="Pod sent">{PODS.map(([k, n]) => <button key={k} type="button" className={kind === k ? "chip on" : "chip"} aria-pressed={kind === k} onClick={() => setKind(k)}>{n}</button>)}</div>
      <label className="slider"><span>Pod sent after</span><Range max={ALL - 1} value={sent} onChange={setSent} aria-valuetext={`${clock(at)} of play`} /><b>{clock(at)}</b></label>
      <p className="sq-say sc-sent" aria-live="polite" aria-atomic="true">Sent {at ? `${clock(at)} into the match` : "at kick-off"}, a pod of {name} costs {cost} cheers and {profit < 0 ? `is still ${cheers(-profit)} short at full time.` : `has paid for itself ${clock(back * RULES.payday)} later. By full time it has ${profit ? `made a profit of ${cheers(profit)}` : "broken even"}.`}</p>
      <div className="sc-pay" aria-hidden="true">
        {[0, 1].map((h) => (
          <div key={h}>
            <p>{h ? "Second half" : "First half"}</p>
            <div className="sc-paid">{Array.from({ length: HALF }, (_, i) => <i key={i} className={what(i + h * HALF) || undefined} />)}</div>
          </div>
        ))}
      </div>
      <p className="sq-key sc-paykey"><span>Each square is one payment of {RULES.perPod} cheers</span><span><i />Before the pod was sent</span><span><i className="back" />Pays the pod back</span><span><i className="gain" />Profit</span></p>
    </Box>
  );
}
