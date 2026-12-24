import Art from "../../components/Art";

/** A hill with a full lake on top, and a pipe down through it to a turbine and the lake below. */
export default function LongStorage() {
  return (
    <Art>
      <path className="a-fill" d="M18 268L80 80H104L119 130H197L213 80L278 196H296L306 230H372L382 198H394V268Z" />
      <path className="a-mid" d="M300.700 212H377.600L372 230H306Z" />
      <path className="a-liq-v" d="M108.500 95H208.200L197 130H119Z" />
      <path className="a-stroke" strokeWidth="11" d="M158 128V214Q158 224 168 224H308" />
      <circle className="a-fill" cx="236" cy="224" r="21" />
      <path className="a-line" d="M236 224V209M236 224L249 231.5M236 224L223 231.5" />
    </Art>
  );
}
