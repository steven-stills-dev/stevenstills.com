import Art from "../../components/Art";

const LINES = "M-34 -136H34M-34 -112H34M-34 -88H8";

/** Five bills fanned like a hand of cards. The middle one is live and the last two are fading out. */
export default function HalfHourlySettlement() {
  return (
    <Art>
      <g transform="translate(200 268)">
        {[34, 17].map((a) => <g key={a} transform={`rotate(${a})`}><rect className="a-soft" x="-56" y="-222" width="112" height="158" rx="12" /></g>)}
        {[-34, -17].map((a) => <g key={a} transform={`rotate(${a})`}><rect className="a-fill" x="-56" y="-222" width="112" height="158" rx="12" /><path className="a-line" transform="translate(0 -58)" d={LINES} /></g>)}
        <rect className="a-liq-v" x="-56" y="-222" width="112" height="158" rx="12" /><path className="a-line" transform="translate(0 -58)" d={LINES} />
      </g>
    </Art>
  );
}
