import Art from "../../components/Art";
import { ANGLER, SHAPES } from "../../lib/fishman/draw/shapes";
import "../../components/fishman/fishman.css";

const { perch, whale } = SHAPES;

/** FISH MAN leaning back on the rod, as the game draws him in a fight, with a perch held in the orange liquid and something bigger underneath. */
export default function FishingMinigameArt() {
  return (
    <Art>
      <path className="a-soft" d="M96 158Q120 150 144 158T192 158T240 158T288 158T336 158T384 158L400 155V300H96Z" />
      <path className="a-line" d="M96 158Q120 150 144 158T192 158T240 158T288 158T336 158T384 158L400 155" />
      <path className="a-mid" transform="translate(188 262) scale(-.78 .78)" d={whale.body} />
      <path className="a-line" d="M66 144V300M96 144V300" />
      <path className="a-fill" d="M-4 132H112V144H-4Z" />
      <path className="a-fill" transform="translate(33.7 111.1) scale(.468)" d="M-4.4 -13.6C-15.5 -1.6 -18.1 10.3 -21.7 18.1C-31.4 23.2 -43.3 25.6 -54.1 30.7C-42.8 32.7 -36.2 35.2 -30.2 38.6C-25.2 41.4 -20.6 41.4 -14.1 41.4C-15.1 41.4 -17.6 34.8 -15.8 23.5C-9.4 18.6 1.3 15.6 13.2 5.5Z" />
      <path className="a-fill" d="M67.3 115.4Q73.6 113.7 70.8 119.5L78.8 123.5Q90.2 100.1 65.1 106.6M46 120.1Q44.3 120.4 45.7 119.4L51.1 126.6Q80.7 104.6 44.4 111.3" />
      <path className="a-solid" transform="translate(78.6 129.7) rotate(-20.6) scale(.6)" d={ANGLER.boot} /><path className="a-solid" transform="translate(49 132) scale(.6)" d={ANGLER.boot} />
      <path className="a-fill" d="M68.5 101Q99.7 127.1 89.9 87.7L82.3 89.5Q86.3 105.7 73.5 95" />
      <g transform="translate(56.2 117.6) rotate(-12.6) scale(.468)">
        <path className="a-fill" d={ANGLER.body} /><path className="a-solid" d={ANGLER.hat} /><path className="a-solid" d={ANGLER.brim} /><path className="a-solid" d={ANGLER.moustache} />
        <circle className="a-solid" cx="8" cy="-68" r="6.6" /><circle className="a-solid" cx="38" cy="-68" r="6.6" />
      </g>
      <path className="a-line" d="M95.8 95.6L86.1 88.6M74 105L86.1 88.6Q126.9 32.6 188.8 20.7" />
      <circle className="a-solid" cx="95.8" cy="95.6" r="5.7" /><circle className="a-fill" cx="86.1" cy="88.6" r="5.1" />
      <path className="a-fill" d="M47.6 111.5Q70.4 109.5 93.3 107.5L92.7 99.7Q69.8 101.7 47 103.7" /><circle className="a-fill" cx="93" cy="103.6" r="5.1" />
      <g className="fm-bob">
        <rect className="a-liq" x="256" y="182" width="112" height="70" rx="4" /><rect className="a-line" x="256" y="182" width="112" height="70" rx="4" />
        <g transform="translate(314 216) scale(.8)"><path className="a-fill" d={perch.body} /><path className="a-line" d={perch.marks} /><circle className="a-solid" cx={perch.eyes[0][0]} cy={perch.eyes[0][1]} r="5" /></g>
      </g>
      <path className="a-line fm-taut" d="M188.8 20.7L274 221.2" />
    </Art>
  );
}
