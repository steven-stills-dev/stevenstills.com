import { useState } from "react";
import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { useSize } from "../../lib/useSize";
import "./coaching.css";

// The first tank holds 2.5 times what the second does for the same height, so it falls 1 px for every 2.5 px the second rises. Both are measured inside the walls, which take 6 px a side.
const SHARE = 2.5, HIGH = 62, BASE = 212, LOW = 126, FLOOR = 316, FULL = HIGH + 14, EMPTY = FLOOR - 6, LEVEL = (SHARE * FULL + EMPTY) / (SHARE + 1);
const TOP = 26, BEND = 10, INLET = BASE - 10, OUTLET = FLOOR - 12;

/** A siphon to start by hand: nothing moves until it is started, then it runs until the tanks are level. */
export function Siphon() {
  const [on, setOn] = useState(false);
  const [ref, { w }] = useSize<HTMLDivElement>();
  const wide = Math.min(w, 760) - 2, first = wide * 0.47, second = (first - 12) / SHARE + 12, left = (w - wide) / 2, right = left + wide - second;
  const a = left + first * 0.74, b = right + second / 2;
  const path = `M${a} ${INLET}V${TOP + BEND}a${BEND} ${BEND} 0 0 1 ${BEND} ${-BEND}H${b - BEND}a${BEND} ${BEND} 0 0 1 ${BEND} ${BEND}V${OUTLET}`;
  const long = INLET + OUTLET - 2 * (TOP + BEND) + b - a - 2 * BEND + Math.PI * BEND;
  const shell = (x: number, wd: number, rim: number, base: number) => `M${x} ${rim}V${base - 3}a3 3 0 0 0 3 3H${x + wd - 3}a3 3 0 0 0 3 -3V${rim}`;
  return (
    <Box title="Siphon Between Two Tanks">
      <div ref={ref} className={on ? "co-siphon on" : "co-siphon"} style={{ ["--fall" as string]: `${LEVEL - FULL}px`, ["--rise" as string]: `${EMPTY - LEVEL}px` }}>
        {w > 0 && (
          <svg width={w} height={FLOOR + 2} aria-hidden="true">
            <clipPath id="co-first"><rect x={left + 6} y={HIGH} width={first - 12} height={BASE - HIGH - 6} /></clipPath>
            <clipPath id="co-second"><rect x={right + 6} y={LOW} width={second - 12} height={FLOOR - LOW - 6} /></clipPath>
            <rect className="co-stand" x={left + first * 0.08} y={BASE} width={first * 0.84} height={FLOOR - BASE} />
            <g clipPath="url(#co-first)"><rect className="co-first" x={left} y={FULL} width={first} height={BASE - FULL} /></g>
            <g clipPath="url(#co-second)"><rect className="co-second" x={right} y={LEVEL} width={second} height={FLOOR - LEVEL} /></g>
            <path className="co-line" d={shell(left, first, HIGH, BASE)} /><path className="co-line" d={shell(right, second, LOW, FLOOR)} />
            <path className="co-tube" d={path} /><path className="co-hollow" d={path} />
            <path className="co-in" d={path} strokeDasharray={long} style={{ strokeDashoffset: on ? 0 : long - (INLET - FULL) }} />
            <path className="co-run" d={path} />
            <path className="co-even" d={`M${left} ${LEVEL}H${left + wide}`} />
          </svg>
        )}
        <button type="button" className="chip co-start" aria-label={on ? "Reset the siphon" : "Start the siphon"} style={{ left: Math.max((left + first + right) / 2, left + first + 46) }} onClick={() => setOn(!on)}>{on ? "Reset" : "Start"}</button>
      </div>
      <p className="sr-only">A wide, full tank stands higher than a narrow, empty one, with a bent tube over the edge from the first into the second. Until someone starts it, nothing moves. Once started, the liquid climbs the tube and runs down by itself, with nobody touching it, until the two tanks are level.</p>
    </Box>
  );
}

const DROP = "M12 0C16 8 22 14 22 21A10 10 0 0 1 2 21C2 14 8 8 12 0Z";   // 24 by 31
// A part-drop is filled to the height that holds that share of the drop's area (wip/coaching/drop.py).
const UNITS = [{ name: "Lowest of 8 units", rate: 2.3, part: 22.82 }, { name: "Highest of 8 units", rate: 23.7, part: 14.37 }];

/** Drug errors detected in the lowest and highest of eight hospital units, one drop to an error. */
export function Errors() {
  const seen = useSeen<HTMLDivElement>();
  return (
    <Box title="Hospital Drug Errors Detected" sub="per 1,000 patient days">
      <div ref={seen} className="co-units" aria-hidden="true">
        {UNITS.map((u, i) => (
          <div key={u.name} className={i ? "co-unit most" : "co-unit"}>
            <p><b>{u.rate}</b>{u.name}</p>
            <div>
              {Array.from({ length: Math.ceil(u.rate) }, (_, k) => (
                <svg key={k} viewBox="0 0 24 32" style={{ transitionDelay: `${k * 45}ms` }}>
                  {k < Math.floor(u.rate) ? <path className="co-drop" d={DROP} /> : (
                    <><clipPath id={`co-part-${i}`}><rect y={u.part} width="24" height="32" /></clipPath><path className="co-drop" clipPath={`url(#co-part-${i})`} d={DROP} /><path className="co-line" d={DROP} /></>
                  )}
                </svg>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="sr-only">One drop for each error. The lowest of the eight hospital units had 2.3 drug errors detected for every 1,000 patient days, and the highest had 23.7.</p>
    </Box>
  );
}
