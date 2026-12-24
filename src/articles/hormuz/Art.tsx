import Art from "../../components/Art";

/** Two coasts pinching a channel of oil, with ships waiting either side. */
export default function Hormuz() {
  return (
    <Art>
      <clipPath id="hz-frame"><rect x="20" y="24" width="360" height="252" rx="22" /></clipPath>
      <g clipPath="url(#hz-frame)">
      <path className="a-liq" d="M20 70C90 74 140 104 186 140C196 148 206 148 216 140C262 104 310 84 380 80V214C310 212 262 196 216 160C206 152 196 152 186 160C140 196 90 226 20 230Z" />
      <path className="a-fill" d="M20 24H380V80C310 84 262 104 216 140C206 148 196 148 186 140C140 104 90 74 20 70Z" />
      <path className="a-fill" d="M20 276H380V214C310 212 262 196 216 160C206 152 196 152 186 160C140 196 90 226 20 230Z" />
      <g className="a-solid">
        <rect x="44" y="118" width="44" height="13" rx="6.5" /><rect x="62" y="160" width="44" height="13" rx="6.5" /><rect x="110" y="136" width="36" height="11" rx="5.5" />
        <rect x="292" y="126" width="44" height="13" rx="6.5" /><rect x="312" y="166" width="44" height="13" rx="6.5" />
      </g>
      </g>
      <rect className="a-line" x="20" y="24" width="360" height="252" rx="22" />
    </Art>
  );
}
