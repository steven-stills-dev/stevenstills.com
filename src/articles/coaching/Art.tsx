import Art from "../../components/Art";

const jar = (x: number, y: number) => `M${x} ${y}V${y + 82}a14 14 0 0 0 14 14h68a14 14 0 0 0 14 -14V${y}`;
const fill = (x: number, y: number, top: number) => `M${x + 7} ${top}h82V${y + 80}a9 9 0 0 1 -9 9h-64a9 9 0 0 1 -9 -9Z`;
/** A tube 14 wide, up from one jar at x, over the edge at top, and down into the next. */
const tube = (x: number, top: number) => `M${x - 7} ${top + 104}V${top + 18}a25 25 0 0 1 25 -25h52a25 25 0 0 1 25 25V${top + 150}h-14V${top + 18}a11 11 0 0 0 -11 -11h-52a11 11 0 0 0 -11 11V${top + 104}Z`;

const JARS = [[20, 56, 104], [152, 108, 146], [284, 160, 188]];

/** Three jars on their way down, each one running into the next. */
export default function Coaching() {
  return (
    <Art>
      {JARS.map(([x, y, top]) => <g key={x}><path className="a-fill" d={jar(x, y)} /><path className="a-liq-v" d={fill(x, y, top)} /></g>)}
      {JARS.slice(0, 2).map(([x, y]) => <g key={x}><path className="a-liq" d={tube(x + 66, y - 26)} /><path className="a-line" d={tube(x + 66, y - 26)} /></g>)}
    </Art>
  );
}
