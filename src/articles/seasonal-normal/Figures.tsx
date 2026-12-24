import Box from "../../components/Box";
import { useSeen } from "../../components/Liquid";
import { fmt } from "../../lib/format";
import { useSize } from "../../lib/useSize";
import data from "./data.json";
import "./seasonal-normal.css";

const D = data.decades, LAST = D.length - 1;
const JUL = [0, 2, LAST], JAN = [0, 6, LAST];   // the decades whose values the text uses

/** Each decade as a tube of liquid from its mid-January normal up to its mid-July one. */
export default function Decades() {
  const seen = useSeen<HTMLDivElement>();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const wide = w > 440, H = wide ? 470 : 380, foot = H - 40, col = w / D.length, tube = col * (wide ? 0.5 : 0.56);
  const Y = (t: number) => foot - (t / 19) * (foot - 34), X = (i: number) => (i + 0.5) * col;
  return (
    <Box title="Normal Temperature by Decade" sub="°C">
      <div ref={seen} className="sn">
        <div ref={ref}>
          {w > 0 && (
            <svg width={w} height={H} aria-hidden="true">
              <path className="sn-line" d={`M0 ${foot}H${w}`} />
              {D.map((d, i) => (
                <g key={d.decade} className={i === LAST ? "sn-now" : undefined} textAnchor="middle">
                  <rect className="sn-tube" x={X(i) - tube / 2} y={Y(d.jul)} width={tube} height={Y(d.jan) - Y(d.jul)} rx={tube / 2} style={{ transitionDelay: `${i * 90}ms` }} />
                  {JUL.includes(i) && <text className="sn-v" x={X(i)} y={Y(d.jul) - 9}>{fmt(d.jul, 1)}</text>}
                  {JAN.includes(i) && <text className="sn-v" x={X(i)} y={Y(d.jan) + 18}>{fmt(d.jan, 1)}</text>}
                  {(wide || i % 2 === 0) && <text className="sn-x" x={X(i)} y={H - 16}>{d.decade}s</text>}
                </g>
              ))}
              <g textAnchor="middle"><text x={X(0)} y={Y(D[0].jul) - 26}>July</text><text x={Math.max(X(0), 24)} y={Y(D[0].jan) + 35}>January</text></g>
              {[data.normal.jul, data.normal.jan].map((t) => <path key={t} className="sn-old" d={`M${X(LAST) - col / 2} ${Y(t)}H${w}`} />)}
            </svg>
          )}
        </div>
      </div>
      <div className="legend"><span><i className="sn-key" />1990 to 2019 normal</span></div>
      <p className="sr-only">Average temperature in the middle of January and the middle of July, by decade. {D.map((d) => `${d.decade}s: ${fmt(d.jan, 1)} and ${fmt(d.jul, 1)} °C.`).join(" ")} A normal averaged over 1990 to 2019 is {fmt(data.normal.jan, 1)} °C in January and {fmt(data.normal.jul, 1)} °C in July.</p>
    </Box>
  );
}
