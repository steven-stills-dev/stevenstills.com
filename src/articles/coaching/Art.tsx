import Art from "../../components/Art";

const jar = (x: number, y: number) => `M${x} ${y}V${y + 92}a4 4 0 0 0 4 4h88a4 4 0 0 0 4 -4V${y}`;
const fill = (x: number, y: number, top: number) => `M${x + 7} ${top}h82V${y + 89}h-82Z`;
/** A tube 14 wide, up from one jar at x, over the edge at top, and down into the next. */
const tube = (x: number, top: number) => `M${x - 7} ${top + 104}V${top + 9}a16 16 0 0 1 16 -16h70a16 16 0 0 1 16 16V${top + 150}h-14V${top + 9}a2 2 0 0 0 -2 -2h-70a2 2 0 0 0 -2 2V${top + 104}Z`;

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
