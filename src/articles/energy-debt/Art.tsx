import Art from "../../components/Art";

const PILE = [[158, 262, -6], [236, 260, 9], [196, 246, 4], [252, 240, -14], [168, 232, 12]];
const Letter = ({ x, y, r, cls }: { x: number; y: number; r: number; cls: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}><rect className={cls} x="-34" y="-22" width="68" height="44" rx="4" /><rect className="a-line" x="-34" y="-22" width="68" height="44" rx="4" /><path className="a-line" d="M-34 -18L0 6L34 -18" /></g>
);

/** Letters piling up on the mat behind a door nobody has put a name to. */
export default function EnergyDebt() {
  return (
    <Art>
      <rect className="a-fill" x="122" y="18" width="156" height="258" rx="8" />
      <rect className="a-line" x="144" y="40" width="112" height="70" rx="5" />
      <rect className="a-solid" x="166" y="134" width="68" height="13" rx="6.5" />
      <circle className="a-solid" cx="256" cy="166" r="6" />
      <path className="a-line" d="M56 284H344" />
      {PILE.map(([x, y, r]) => <Letter key={`${x}-${y}`} x={x} y={y} r={r} cls="a-liq" />)}
      <Letter x={200} y={176} r={-16} cls="a-fill" />
    </Art>
  );
}
