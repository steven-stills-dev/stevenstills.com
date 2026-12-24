import Art from "../../components/Art";
import "./empathy.css";

const PHONE = "M36 66H146a4 4 0 0 1 4 4V111a4 4 0 0 1 -4 4H141C150 134 172 142 200 142S250 134 259 115H254a4 4 0 0 1 -4 -4V70a4 4 0 0 1 4 -4H364a4 4 0 0 1 4 4V112a4 4 0 0 1 -4 4H356C340 162 280 188 200 188S60 162 44 116H36a4 4 0 0 1 -4 -4V70a4 4 0 0 1 4 -4Z";
const TILT = "translate(0 14) rotate(-9 200 134)";

/** A telephone handset lying at an angle, with the liquid at one level in the ear and the mouth. */
export default function Empathy() {
  return (
    <Art>
      <clipPath id="em-phone"><path d={PHONE} transform={TILT} /></clipPath>
      <path className="a-line" d="M74 160V180q18 8 0 16t0 16t0 16t0 16t0 16C64 268 48 272 24 272" />
      <path className="a-fill" d={PHONE} transform={TILT} />
      <g clipPath="url(#em-phone)"><rect className="a-liq-v em-m-slosh" x="-60" y="108" width="520" height="140" /></g>
      <path className="a-line" d={PHONE} transform={TILT} />
    </Art>
  );
}
