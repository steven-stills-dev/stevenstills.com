import { useMemo, useState, type CSSProperties } from "react";
import Box from "../../components/Box";
import { draw, INKS, svg } from "./rig";
import baby from "./sketches/baby.jpg";
import centiger from "./sketches/centiger.jpg";
import medium from "./sketches/medium.jpg";
import { TIGERS, type Tiger } from "./tigers";

const STEPS = ["Pen", "Pieces", "Outline", "Colour"] as const, PAPER = "#FAFBFA";
/** Each photo with its size, and the part of the ground its tiger stands on. */
const PHOTOS = [{ src: baby, w: 1000, h: 918, view: "-84 -114 154 122" }, { src: medium, w: 1000, h: 846, view: "-82 -158 164 166" }, { src: centiger, w: 1000, h: 842, view: "-80 -158 186 166" }];
/** The pieces of body, with a line for each limb and one along the tail. */
const pieces = (t: Tiger) => {
  const sticks = `M${t.tail.join("L")}` + t.legs.map((l) => `M${l.hip}L${l.foot}`).join("") + (t.arm ? `M${t.arm.near.join("L")}M${t.arm.far.join("L")}` : "");
  return `<g stroke="#D2491C" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${t.segments.map(({ at, ring }) => `<path fill="#FE7039" fill-opacity=".22" d="M${ring.map(([x, y]) => `${(at[0] + x).toFixed(1)} ${(at[1] + y).toFixed(1)}`).join("L")}Z"/>`).join("")}<path fill="none" d="${sticks}"/></g>`;
};
/** The finished drawing with every colour but the ink taken out. */
const bare = (html: string) => Object.values(INKS).reduce((s, c) => (c === INKS.ink ? s : s.split(`fill="${c}"`).join(`fill="${PAPER}"`)), html);

/** A pen drawing and the steps to its rebuild. */
export default function Trace() {
  const [who, setWho] = useState(0), [step, setStep] = useState(0), t = TIGERS[who], { src, w, h, view } = PHOTOS[who];
  const layers = useMemo(() => { const k = svg(draw(t), `tk${who}`); return [pieces(t), bare(k.split(`tk${who}`).join(`tl${who}`)), k]; }, [t, who]);
  const pick = (name: string, on: boolean, go: () => void) => <button key={name} type="button" className={on ? "chip tg-one on" : "chip tg-one"} aria-pressed={on} onClick={go}>{name}</button>;
  return (
    <Box title="Turning a pen drawing into pieces" alt={`${t.name}. ${["The pen drawing on its sheet of paper.", `The body as ${["one rounded piece", "two overlapping pieces, a rump and a head", "three overlapping pieces, a rump, a middle and a head"][who]}, with a line for each limb and one along the tail.`, "The pieces share one thick black outline.", "The outline is filled in: orange fur, a white oval face, a white belly, blue stripes and peach legs."][step]}`}>
      <div className="sq-acts tg-pick" style={{ "--n": 3 } as CSSProperties} role="group" aria-label="Tiger">{TIGERS.map((x, i) => pick(x.name, who === i, () => setWho(i)))}</div>
      <div className="tg-trace sq-press" onClick={() => setStep((step + 1) % STEPS.length)} aria-hidden="true">
        <img src={src} width={w} height={h} alt="" style={{ opacity: step ? 0 : 1 }} />
        {layers.map((html, i) => <svg key={i} className={step === i + 1 ? "on" : ""} viewBox={view} dangerouslySetInnerHTML={{ __html: html }} />)}
      </div>
      <div className="sq-acts tg-moves" style={{ "--n": 4 } as CSSProperties} role="group" aria-label="Step">{STEPS.map((x, i) => pick(x, step === i, () => setStep(i)))}</div>
    </Box>
  );
}
