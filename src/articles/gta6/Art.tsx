import Art from "../../components/Art";
import "./gta6.css";

const PAD = "M132 78C84 78 66 112 56 160C46 208 50 238 78 240C104 242 112 206 140 196H260C288 206 296 242 322 240C350 238 354 208 344 160C334 112 316 78 268 78Z";

/** A game controller with only a little liquid in the bottom of it. */
export default function Gta6() {
  return (
    <Art>
      <clipPath id="g6-pad"><path d={PAD} /></clipPath>
      <path className="a-fill" d={PAD} />
      <g clipPath="url(#g6-pad)"><path className="a-liq-v g6-slosh" d="M-40 206Q0 196 40 206T120 206T200 206T280 206T360 206T440 206V260H-40Z" /></g>
      <path className="a-line" d={PAD} />
      <path className="a-solid" d="M126 112h16v16h16v16h-16v16h-16v-16h-16v-16h16z" />
      <circle className="a-mid" cx="266" cy="112" r="9" /><circle className="a-mid" cx="266" cy="156" r="9" /><circle className="a-mid" cx="244" cy="134" r="9" /><circle className="a-mid" cx="288" cy="134" r="9" />
    </Art>
  );
}
