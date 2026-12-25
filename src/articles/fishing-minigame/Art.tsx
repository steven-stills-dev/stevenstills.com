import Art from "../../components/Art";
import { ANGLER, SHAPES } from "../../lib/fishman/draw/shapes";
import "../../components/fishman/fishman.css";

const { perch, whale } = SHAPES;

/** FISH MAN on the jetty with a perch on the line, held in the game's orange liquid, and something bigger underneath. */
export default function FishingMinigameArt() {
  return (
    <Art>
      <path className="a-soft" d="M96 152Q120 144 144 152T192 152T240 152T288 152T336 152T384 152L400 149V300H96Z" />
      <path className="a-line" d="M96 152Q120 144 144 152T192 152T240 152T288 152T336 152T384 152L400 149" />
      <g className="a-mid" transform="translate(196 258) scale(-.86 .86)">{whale.tail && <path d={whale.tail} />}<path d={whale.body} /></g>
      <path className="a-line" d="M66 138V300M96 138V300" />
      <path className="a-fill" d="M-4 126H112V138H-4Z" />
      <g transform="translate(64 126) rotate(-7) scale(.74)">
        <path className="a-fill" d={ANGLER.tail} /><path className="a-fill" d={ANGLER.body} /><path className="a-solid" d={ANGLER.hat} /><path className="a-solid" d={ANGLER.brim} /><path className="a-solid" d={ANGLER.moustache} />
        <circle className="a-solid" cx="9" cy="-70" r="6.5" /><circle className="a-solid" cx="39" cy="-70" r="6.5" />
      </g>
      <path className="a-line" d="M97 108Q142 46 206 42" />
      <circle className="a-fill" cx="98" cy="107" r="6" />
      <path className="a-line" d="M206 42L270 209" />
      <g className="fm-bob">
        <rect className="a-liq" x="256" y="176" width="112" height="70" rx="4" /><rect className="a-line" x="256" y="176" width="112" height="70" rx="4" />
        <g transform="translate(312 211) scale(.8)"><path className="a-fill" d={perch.tail} /><path className="a-fill" d={perch.body} /><path className="a-line" d={perch.marks} /><circle className="a-solid" cx={perch.eye[0]} cy={perch.eye[1]} r="5" /></g>
      </g>
    </Art>
  );
}
