import Art from "../../components/Art";

const FILL = ["a-mid", "a-fill", "a-solid"];

/** A pattern with its last piece worked out from the others: bigger to the right, a new fill on each row. */
export default function MachineLearning() {
  return (
    <Art>
      {[0, 1, 2].map((row) => [0, 1, 2].map((col) => {
        const x = 98 + col * 102, y = 48 + row * 102, last = row + col === 4;
        return (
          <g key={`${row}${col}`}>
            <rect className="a-line" x={x - 45} y={y - 45} width="90" height="90" rx="16" strokeDasharray={last ? "7 8" : undefined} />
            <circle className={last ? "a-liq mac-m-last" : FILL[row]} cx={x} cy={y} r={12 + col * 10} />
          </g>
        );
      }))}
    </Art>
  );
}
