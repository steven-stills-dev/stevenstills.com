import Art from "../../components/Art";
import { pylon } from "./pylon";

/** A pylon standing over the open end of a very large gas pipe, a third of it empty. */
export default function GridSpending() {
  return (
    <Art>
      <path className="a-line" d={pylon(200, 118, 106, 24, 376)} />
      <path className="a-line" d="M24 118H376" />
      <circle className="a-fill" cx="200" cy="211" r="80" />
      <clipPath id="gs-bore"><circle cx="200" cy="211" r="68" /></clipPath>
      <g clipPath="url(#gs-bore)"><path className="a-liq-v" d="M120 188Q160 178 200 188T280 188V290H120Z" /></g>
      <circle className="a-line" cx="200" cy="211" r="68" />
    </Art>
  );
}
