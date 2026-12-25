import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { useSize } from "../../lib/useSize";
import "./empathy.css";

const WEEK = 0.8;                                  // illustrative levels, as shares of a person
const READINGS = [
  { name: "From their past", from: "Last spring", to: "Now", other: 0.38, read: 0.38 },
  { name: "From your week", from: "You", to: "Them", other: 0.2, read: 0.2 },
  { name: "By asking them", from: "You", to: "Them", other: 0.2, read: WEEK },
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

/** One person's week read three ways: from their past, from your own week, and from asking them. */
export function Readings() {
  const seen = useSeen<HTMLDivElement>();
  return (
    <Box title="Three Ways to Judge How Heavy Someone's Week Is">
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
      <div className="legend" aria-hidden="true"><span><i style={{ background: "var(--orange)" }} />Their week</span><span><svg className="em-mark" width="26" height="10"><path className="em-line" d="M5 5H26" /><circle className="em-dot" cx="5" cy="5" r="4.5" /></svg>Your judgement</span></div>
      <p className="sr-only">Three pairs of people drawn as vessels. In each, the one on the right is someone whose week is four fifths full. From their past: your judgement is taken from their last spring, which was lower, so it misses. From your week: your judgement is taken from your own week, which is lower again, so it misses by more. By asking them: your judgement is taken from them, so it matches, and your own level stays where it was.</p>
    </Box>
  );
}

const WINS = 57;                                   // pairs in 100, from 0.5 + asin(0.21) / pi
const pair = (x: number, y: number, t: number, left: number, right: number) => [`M${x - t * 0.66} ${y}v${-left}`, `M${x + t * 0.66} ${y}v${-right}`];

/** A hundred pairs of working relationships: how often the better listening came with the better work. */
export function Pairs() {
  const seen = useSeen<HTMLDivElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const per = w > 640 ? 25 : 10, col = w / per, t = col * 0.25, tall = col * 0.95, low = tall * 0.45;
  const row = tall + col * 0.38, gap = 40, half = (50 / per) * row, height = (100 / per) * row + gap;
  return (
    <Box title="Listening and Performance in Working Relationships" sub="pairs in 100">
      <div ref={seen} className="em-pairs" aria-hidden="true">
        <div ref={ref}>
          {w > 0 && (
            <svg width={w} height={height}>
              {Array.from({ length: 100 / per }, (_, r) => (
                <g key={r} className="em-row" style={{ transitionDelay: `${(r * 900 * per) / 100}ms` }}>
                  {Array.from({ length: per }, (_, c) => {
                    const better = r * per + c < WINS, y = r * row + tall + (r * per >= 50 ? gap : 0);
                    const [a, b] = pair((c + 0.5) * col, y, t, better ? tall : low, better ? low : tall);
                    return <g key={c} strokeWidth={t}><path className={better ? "em-better" : "em-less"} d={a} /><path className={better ? "em-less" : "em-worse"} d={b} /></g>;
                  })}
                </g>
              ))}
              <text x={0} y={half + gap / 2 - col * 0.18 + 4}>50 by chance</text>
              <path className="em-coin" d={`M90 ${half + gap / 2 - col * 0.18}H${w}`} />
            </svg>
          )}
        </div>
      </div>
      <div className="em-tally" aria-hidden="true">
        <span><svg width="20" height="26"><g strokeWidth="7"><path className="em-better" d="M4 26V1" /><path className="em-less" d="M15 26V14" /></g></svg>Better listening, better work<b>{WINS}</b></span>
        <span><svg width="20" height="26"><g strokeWidth="7"><path className="em-less" d="M4 26V14" /><path className="em-worse" d="M15 26V1" /></g></svg>Better listening, worse work<b>{100 - WINS}</b></span>
      </div>
      <p className="sr-only">A hundred pairs of working relationships. In {WINS} the one with the better listening also had the better work, and in {100 - WINS} it had the worse work. Chance alone would give 50 of each.</p>
    </Box>
  );
}
