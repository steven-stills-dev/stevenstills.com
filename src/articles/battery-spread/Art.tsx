import Art from "../../components/Art";

/** A battery with a swell running through it, low at one end and high at the other. */
export default function BatterySpread() {
  return (
    <Art>
      <clipPath id="bs-art"><rect x="50" y="70" width="280" height="160" rx="26" /></clipPath>
      <rect className="a-fill" x="50" y="70" width="280" height="160" rx="26" />
      <path className="a-liq-v" clipPath="url(#bs-art)" d="M50 178C100 214 130 210 176 168S262 88 330 104V230H50Z" />
      <rect className="a-line" x="50" y="70" width="280" height="160" rx="26" />
      <path className="a-fill" d="M330 124h12a12 12 0 0 1 12 12v28a12 12 0 0 1 -12 12h-12Z" />
    </Art>
  );
}
