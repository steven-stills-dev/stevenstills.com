import Art from "../../components/Art";

/** A solar panel with a lead and a three-pin plug. */
export default function PlugInSolar() {
  return (
    <Art>
      <path className="a-stroke" strokeWidth="13" d="M262 170V190C262 246 206 238 148 238" />
      <g transform="rotate(-9 238 104)">
        <rect className="a-fill" x="128" y="30" width="220" height="146" rx="14" />
        <path className="a-line" d="M201 30V176M275 30V176M128 103H348" />
      </g>
      <path className="a-solid" d="M50 206h34v13h-34zM38 231.5h46v13h-46zM50 257h34v13h-34z" />
      <path className="a-fill" d="M82 192h32c22 0 38 18 38 46s-16 46 -38 46h-32z" />
    </Art>
  );
}
