import { useDeferredValue, useMemo, useRef, useState } from "react";
import Box from "../../components/Box";
import Slider from "../../components/charts/Slider";
import Fish from "../../components/fishman/Fish";
import Lake, { begin, kind, type LakeHandle } from "../../components/fishman/Lake";
import { odds } from "../../components/fishman/odds";
import { NORMAL, type Tuning } from "../../lib/fishman/rules/fishing";
import { LATE } from "./facts";

const PICK = ["perch", "eel", "swordfish", "whale"], FIGHTS = 200;

/** The fight on its own, with the three numbers that decide how the liquid feels, and how often a computer player wins with them. */
export default function Fight() {
  const [id, setId] = useState("perch"), [lift, setLift] = useState(NORMAL.lift), [gravity, setGravity] = useState(NORMAL.gravity), [zoneSize, setZone] = useState(NORMAL.zoneSize);
  const lake = useRef<LakeHandle>(null), t: Tuning = { ...NORMAL, lift, gravity, zoneSize, hookWindow: Infinity };
  const now = useDeferredValue(`${id} ${lift} ${gravity} ${zoneSize}`);
  const won = useMemo(() => Math.round(odds(kind(id), t, LATE, FIGHTS) * 100), [now]);
  const live = (part: Partial<Tuning>) => { const s = lake.current!.session; s.t = { ...s.t, ...part }; if (s.reel) Object.assign(s.reel, { t: s.t }); };
  // a harder fish gets less liquid, so the slider shows what this fish really has
  const less = NORMAL.zoneShrink * (kind(id).hard - 1), own = lift === NORMAL.lift && gravity === NORMAL.gravity && Math.abs(zoneSize - NORMAL.zoneSize) < 1e-6;
  return (
    <Box title="The fight, and how often a computer player wins it" alt="A hooked fish swims up and down, in and out of a block of liquid. Holding the button lifts the liquid and letting go drops it. The fish comes nearer the jetty while it is inside. A taller liquid makes the fight easier.">
      <div className="fm-side">
        <div>
          <Lake handle={lake} make={() => begin("bite", { t, fish: id })} tall={(w) => (w > 480 ? 380 : w < 280 ? 330 : 240)} words={{ caught: "Fight again", lost: "Fight again" }} on={(ev) => { if (ev === "ready") lake.current!.again(); }} />
        </div>
        <div>
          <div className="sq-acts fm-pick">{PICK.map((f) => <button type="button" key={f} className={f === id ? "chip on" : "chip"} aria-pressed={f === id} aria-label={kind(f).name} onClick={() => { setId(f); queueMicrotask(() => lake.current!.again()); }}><Fish id={f} w={52} /></button>)}</div>
          <p className="fm-name"><b>{kind(id).name}</b> Difficulty {kind(id).hard} of 5</p>
          <Slider label="Lift while you hold" min={1} max={6} step={0.2} digits={1} unit="depths/s²" value={lift} onChange={(v) => { setLift(v); live({ lift: v }); }} />
          <Slider label="Fall when you let go" min={1} max={6} step={0.2} digits={1} unit="depths/s²" value={gravity} onChange={(v) => { setGravity(v); live({ gravity: v }); }} />
          <Slider label="Height of the liquid" min={12} max={60} step={2} unit="% of the depth" value={Math.round((zoneSize - less) * 100)} onChange={(v) => { setZone(v / 100 + less); live({ zoneSize: v / 100 + less }); }} />
          <p className="fm-key">1 depth is the height of the water, from the bed to the surface.</p>
          <p className="fm-out" aria-live="polite"><b>{`${won}%`}</b> of {FIGHTS} fights won by a computer player that sees the fish {LATE} seconds late</p>
          <button type="button" className="chip" aria-disabled={own} onClick={() => { setLift(NORMAL.lift); setGravity(NORMAL.gravity); setZone(NORMAL.zoneSize); live({ lift: NORMAL.lift, gravity: NORMAL.gravity, zoneSize: NORMAL.zoneSize }); }}>Reset to FISH MAN's settings</button>
        </div>
      </div>
    </Box>
  );
}
