import Art from "../../components/Art";

const CABLE = "M336 156H300C262 156 235 138 235 112C234 105 235 84 230 72C225 60 216 46 207 37C197 28 184 21 174 18C163 15 151 16 143 20C135 23 129 31 127 39C125 47 127 58 133 67C138 75 149 85 160 90C171 95 187 99 200 99C213 99 229 95 240 90C251 85 262 75 267 67C273 58 275 47 273 39C271 31 265 23 257 20C249 16 237 15 226 18C216 21 203 28 193 37C184 46 175 60 170 72C165 84 166 105 165 112C165 138 138 156 100 156H64";
const OVER = "M235 112Q236.5 92 230 72M144 79Q162 95 190 99M221 20Q198 28 182 51";   // where the cable passes over itself
const PYLON = "M-7 120L-26 288M7 120L26 288M-7 120H7M-34 156L-9 136H9L34 156ZM-12 164L20 232L-26 288M12 164L-20 232L26 288";

/** A power line between two pylons with a knot in it. */
export default function GridBottleneck() {
  return (
    <Art>
      <mask id="gb-knot" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="300">
        <path d="M0 0H400V300H0Z" fill="#fff" /><path d={OVER} fill="none" stroke="#000" strokeWidth="25" />
      </mask>
      <path className="a-line" transform="translate(64 0)" d={PYLON} /><path className="a-line" transform="translate(336 0)" d={PYLON} />
      <g mask="url(#gb-knot)"><path className="a-stroke" strokeWidth="13" d={CABLE} /></g>
      <path className="a-stroke" strokeWidth="13" strokeLinecap="square" d={OVER} />
    </Art>
  );
}
