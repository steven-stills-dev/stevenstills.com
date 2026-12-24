import Art from "../../components/Art";

/** A target with a drop that has landed just off the middle. */
export default function DayAheadAccuracy() {
  return (
    <Art>
      <circle className="a-fill" cx="200" cy="150" r="124" />
      <circle className="a-line" cx="200" cy="150" r="82" /><circle className="a-soft" cx="200" cy="150" r="82" />
      <circle className="a-fill" cx="200" cy="150" r="40" />
      <path className="a-line" d="M200 8V44M200 256V292M58 150H94M306 150H342" />
      <circle className="a-liq" cx="246" cy="112" r="34" />
      <circle className="a-shine" cx="236" cy="101" r="7" />
    </Art>
  );
}
