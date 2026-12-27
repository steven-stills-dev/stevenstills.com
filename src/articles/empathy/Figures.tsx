import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import "./empathy.css";

const WEEK = 0.8;                                  // illustrative levels, as shares of a person
const READINGS = [
  { name: "From their past", from: "Last spring", to: "Now", other: 0.38, read: 0.38 },
  { name: "From my week", from: "Me", to: "Them", other: 0.2, read: 0.2 },
  { name: "By asking them", from: "Me", to: "Them", other: 0.2, read: WEEK },
];
const top = (level: number) => 146 - level * 110;  // where a level sits in the drawing

function Person({ x, level, id, them }: { x: number; level: number; id: string; them?: boolean }) {
  return (
    <>
      <clipPath id={id}><rect x={x - 13} y={36} width={26} height={110} /></clipPath>
      <g clipPath={`url(#${id})`}><rect className={them ? "em-level them" : "em-level"} x={x - 13} y={top(level)} width={26} height={level * 110} /></g>
      <circle className="em-body" cx={x} cy={14} r={11} />
      <rect className="em-body" x={x - 17} y={32} width={34} height={118} rx={2} />
    </>
  );
}

/** One person's week read three ways: from their past, from my own week, and from asking them. */
export function Readings() {
  const seen = useSeen<HTMLDivElement>();
  return (
    <Box title="Three Ways to Read How Heavy Someone's Week Is">
      <div ref={seen} className="em-rd" aria-hidden="true">
        {READINGS.map((r, i) => {
          const own = r.read === WEEK, dot = own ? 90 : 30;   // the reading is taken where the dot is
          return (
            <div key={r.name}>
              <b>{r.name}</b>
              <svg viewBox="0 0 120 154">
                <Person id={`em-${i}a`} x={30} level={r.other} />
                <Person id={`em-${i}b`} x={90} level={WEEK} them />
                <path className="em-line" style={{ transformOrigin: `${dot}px` }} d={`M${dot} ${top(r.read)}H${own ? 5 : 115}`} />
                <circle className="em-dot" cx={dot} cy={top(r.read)} r={4.5} />
              </svg>
              <span>{r.from}</span><span>{r.to}</span>
            </div>
          );
        })}
      </div>
      <div className="legend" aria-hidden="true"><span><i style={{ background: "var(--orange)" }} />Their week</span><span><svg className="em-mark" width="26" height="10"><path className="em-line" d="M5 5H26" /><circle className="em-dot" cx="5" cy="5" r="4.5" /></svg>My reading</span></div>
      <p className="sr-only">Three pairs of people drawn as vessels. In each, the one on the right is someone whose week is four fifths full. From their past: my reading is taken from their last spring, which was lower, so it misses. From my week: my reading is taken from my own week, which is lower again, so it misses by more. By asking them: my reading is taken from them, so it matches. My own level stays where it was.</p>
    </Box>
  );
}
