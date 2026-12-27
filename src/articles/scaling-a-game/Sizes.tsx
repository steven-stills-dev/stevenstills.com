import { useState, type CSSProperties } from "react";
import Box from "../../components/Box";
import { HAT } from "../../lib/fishman/abyss/gear";
import { LOOKS } from "../../lib/fishman/abyss/creatures";
import { ANGLER } from "../../lib/fishman/draw/shapes";
import { useSize } from "../../lib/useSize";
import Creature, { creature, paints } from "./Creature";

const GIANT = "seadevil", ROW = ["notothen", "", "toothfish", "squid", GIANT];
/** How wide the game draws each of them, when his body is 78 wide. */
const wide = (id: string) => { const { wide: [a, b], scale } = LOOKS[id]; return (b - a + 8) * scale; };
/** He's drawn 149 tall and taken to be 1.75 metres in his hat and boots. */
const TALL = 149, HIM = 1.75;
/** What a drawing is multiplied by to be its true size beside the giant, which stays as it is. */
const real = (metres: number, drawn: number) => (metres / creature(GIANT).long) * (wide(GIANT) / drawn);
const size = (m: number) => (m < 1 ? `${Math.round(m * 100)}\u00a0cm` : `${Number(m.toFixed(2))}\u00a0m`);

/** FISH MAN as the game draws him, with nothing in his hands. */
function Man() {
  return (
    <svg className="sg-creature sg-man" viewBox="-78 -152 140 154" aria-hidden="true">
      <path className="ink" d="M-17 -44V-14M19 -44V-14" style={{ strokeWidth: 9 }} />
      <g transform="translate(-34 -52) rotate(-29) scale(.78)"><path className="skin" d={ANGLER.tail} /></g>
      <path className="skin" d="M-24 -46H-10V-12H-24ZM12 -46H26V-12H12Z" />
      <path className="hat" d={ANGLER.boot} transform="translate(-19 0)" /><path className="hat" d={ANGLER.boot} transform="translate(17 0)" />
      <g transform="translate(0 -33) scale(.78)">
        <path className="skin" d={ANGLER.body} /><path className="dark" d={ANGLER.moustache} /><circle className="dark" cx="8" cy="-72" r="6.6" /><circle className="dark" cx="38" cy="-72" r="6.6" />
        <path className="hat" d={HAT.crown} /><path className="fur" d={HAT.far} transform="translate(57 -92)" /><path className="fur" d={HAT.flap} transform="translate(-31 -92)" /><path className="fur" d={HAT.band} />
      </g>
    </svg>
  );
}

/** The smallest fish and the biggest in one row, to scale or by the square root of their lengths. */
export default function Sizes() {
  const [scaled, set] = useState(false), [row, { w }] = useSize<HTMLDivElement>(), k = matchMedia("(max-width: 47.5em)").matches ? Math.min(w / 830, .75) : w / 1600;
  return (
    <Box title="Fitting a 45-metre fish on the screen" alt={`A bald notothen 28 centimetres long, FISH MAN at 1.75 metres tall, an Antarctic toothfish 2.62 metres long, a colossal squid 5.4 metres long and a sea devil 45 metres long. ${scaled ? "Drawn to scale, the notothen is a speck and the squid is about an eighth as long as the sea devil." : "Drawn by roughly the square root of their lengths, all five can be seen."}`}>
      <div ref={row} className={scaled ? "sg-row sq-press scaled" : "sg-row sq-press"} onClick={() => set(!scaled)} aria-hidden="true">
        {ROW.map((id) => {
          const c = id ? creature(id) : undefined, drawn = id ? wide(id) : 140, metres = c?.long ?? HIM;
          return (
            <div key={id} className={id === GIANT ? "big" : ""} style={{ "--true": real(metres, id ? drawn : TALL), ...(c && paints(c.water)) } as CSSProperties}>
              <span style={{ width: drawn * k }}>{id ? <Creature id={id} fine={id === GIANT || undefined} /> : <Man />}</span>
              <p>{c?.name ?? "FISH MAN"}<b>{size(metres)}</b></p>
            </div>
          );
        })}
      </div>
      <div className="sq-acts mid" role="group" aria-label="Size">
        {[true, false].map((on) => <button key={String(on)} type="button" className={scaled === on ? "chip on" : "chip"} aria-pressed={scaled === on} onClick={() => set(on)}>{on ? "To scale" : "Square root"}</button>)}
      </div>
    </Box>
  );
}
