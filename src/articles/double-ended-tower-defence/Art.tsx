import Art from "../../components/Art";
import "../../components/scrum/scrum.css";

const RED = "M42 262H172L200 132H70Z", NAVY = "M358 262H228L200 132H330Z";

/** Two squares leaning on each other with the ball between their feet, and a set of posts behind each. */
export default function DoubleEndedArt() {
  return (
    <Art>
      <clipPath id="sc-red"><path d={RED} /></clipPath>
      <clipPath id="sc-navy"><path d={NAVY} /></clipPath>
      <path className="a-line" d="M20 262V34M84 262V34M20 104H84M316 262V34M380 262V34M316 104H380" />
      <g className="sc-m-push">
        <path className="a-fill" d={RED} />
        <path className="a-liq" clipPath="url(#sc-red)" d="M30 192Q55 184 80 192T130 192T180 192T230 192V262H30Z" />
        <path className="a-line" d={RED} />
        <path className="a-fill" d={NAVY} />
        <path className="a-solid" d={NAVY} />
        <path clipPath="url(#sc-navy)" d="M200 200H360V214H200ZM200 230H360V244H200Z" style={{ fill: "var(--a-bg)" }} />
        {[150, 176].map((x) => <circle key={x} className="a-solid" cx={x} cy={164} r={6} />)}
        {[224, 250].map((x) => <circle key={x} cx={x} cy={164} r={6} style={{ fill: "var(--a-bg)" }} />)}
      </g>
      <g className="sc-m-rock"><ellipse className="a-fill" cx={200} cy={247} rx={23} ry={14.5} /><path className="a-line" d="M190 247H210M196 243V251M204 243V251" /></g>
      <path className="a-line" d="M4 262H396" />
    </Art>
  );
}
