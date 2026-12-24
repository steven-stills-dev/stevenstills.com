import Art from "../../components/Art";

/** The old bell curve in outline and today's, filled, sitting to the warm side of it. */
export default function TempAndDemand() {
  return (
    <Art>
      <path className="a-liq-v" d="M110 236C186 236 196 72 246 72C296 72 306 236 372 236Z" />
      <path className="a-line" d="M28 236C104 236 114 72 164 72C214 72 224 236 300 236" />
      <path className="a-line" d="M28 236H372" />
      <path className="a-line" d="M164 72V236" strokeDasharray="5 8" />
    </Art>
  );
}
