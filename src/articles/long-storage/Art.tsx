import Art from "../../components/Art";

/** A hill with a full lake on top, and a pipe down through it to a turbine and the lake below. */
export default function LongStorage() {
  return (
    <Art>
      <path className="a-fill" d="M18 268L74 96Q80 80 94 80H104L118 122Q121 130 130 130H186Q195 130 198 122L210 84Q216 78 224 90L272 184Q278 196 288 196H296L304 222Q307 230 316 230H362Q371 230 374 222L378 206Q381 198 390 198H394V268Z" />
      <path className="a-mid" d="M301 212H377L374 222Q371 230 362 230H316Q307 230 304 222Z" />
      <path className="a-liq-v" d="M109 95H206L198 122Q195 130 186 130H130Q121 130 118 122Z" />
      <path className="a-stroke" strokeWidth="11" d="M158 128V198Q158 224 184 224H308" />
      <circle className="a-fill" cx="236" cy="224" r="21" />
      <path className="a-line" d="M236 224V209M236 224L249 231.5M236 224L223 231.5" />
    </Art>
  );
}
