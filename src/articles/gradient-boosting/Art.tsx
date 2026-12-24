import Art from "../../components/Art";

/** A tube topped up to its mark, each pour smaller than the last. */
export default function GradientBoosting() {
  return (
    <Art>
      <clipPath id="gb-art"><rect x="142" y="24" width="116" height="256" rx="50" /></clipPath>
      <rect className="a-fill" x="134" y="16" width="132" height="272" rx="58" />
      <g clipPath="url(#gb-art)">
        <path className="a-mid" d="M130 172H270V290H130ZM130 116H270V166H130Z" /><path className="a-mid" d="M130 84H270V110H130Z" />
        <rect className="a-liq" x="130" y="60" width="140" height="18" />
      </g>
      <path className="a-solid" d="M100 49h200a3 3 0 0 1 0 6H100a3 3 0 0 1 0 -6Z" />
    </Art>
  );
}
