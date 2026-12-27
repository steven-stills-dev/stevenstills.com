import { useMemo, useState, type CSSProperties } from "react";
import Box from "../../components/Box";
import { TIGERS, type Tiger } from "./drawn";
import { skeleton, still } from "./rig";
import baby from "./sketches/baby.jpg";
import centiger from "./sketches/centiger.jpg";
import medium from "./sketches/medium.jpg";

const STEPS = ["Pen", "Outline", "Colour", "Stripes", "Shadow", "Skeleton"] as const;
/** Each photo with its size, and the part of the ground its tiger stands on. */
const PHOTOS = [{ src: baby, w: 1000, h: 918, view: "-84 -114 154 122" }, { src: medium, w: 1000, h: 846, view: "-82 -158 164 166" }, { src: centiger, w: 1000, h: 842, view: "-76 -156 180 164" }];
/** The finished tiger, faded, with its bones and joints over it. */
const bones = (t: Tiger, id: string) => { const { lines, joints } = skeleton(t); return `<g opacity=".32">${still(t, id)}</g><path d="${lines.map((l) => `M${l.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L")}`).join("")}" fill="none" stroke="#D2491C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${joints.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.1" fill="#D2491C"/>`).join("")}`; };

/** A pen drawing and the steps to its rebuild. */
export default function Trace() {
  const [who, setWho] = useState(0), [step, setStep] = useState(0), t = TIGERS[who], { src, w, h, view } = PHOTOS[who];
  const layers = useMemo(() => [...([0, 1, 2, 3] as const).map((stage) => still(t, `tk${who}${stage}`, { stage })), bones(t, `tk${who}4`)], [t, who]);
  const pick = (name: string, on: boolean, go: () => void) => <button key={name} type="button" className={on ? "chip tg-one on" : "chip tg-one"} aria-pressed={on} onClick={go}>{name}</button>;
  return (
    <Box title="Rebuilding a pen drawing" alt={`${t.name}. ${["The pen drawing on its sheet of paper.", "The outline redrawn as smooth curves with a thick black line.", "Flat colours: orange fur, a white oval face, white fur below and peach legs.", "Blue stripes, each cut off where the outline ends.", "A darker shade of each colour down the left and underneath.", `The bones and joints over the finished drawing: a spine, a tail${who === 2 ? ", four legs and two arms" : who ? " and four legs" : " and two legs"}.`][step]}`}>
      <div className="sq-acts tg-pick" style={{ "--n": 3 } as CSSProperties} role="group" aria-label="Tiger">{TIGERS.map((x, i) => pick(x.name, who === i, () => setWho(i)))}</div>
      <div className="tg-trace sq-press" onClick={() => setStep((step + 1) % STEPS.length)} aria-hidden="true">
        <img src={src} width={w} height={h} alt="" style={{ opacity: step ? 0 : 1 }} />
        {layers.map((html, i) => <svg key={i} className={step === i + 1 ? "on" : ""} viewBox={view} dangerouslySetInnerHTML={{ __html: html }} />)}
      </div>
      <div className="sq-acts tg-moves" style={{ "--n": 3 } as CSSProperties} role="group" aria-label="Step">{STEPS.map((x, i) => pick(x, step === i, () => setStep(i)))}</div>
    </Box>
  );
}
