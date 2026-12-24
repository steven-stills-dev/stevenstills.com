/** Floating read-out on a chart, over the anchor point x, y in the chart's relative wrapper, one line per series. It slides
 *  from left-aligned at one end of the chart to right-aligned at the other, so it never leaves it. */
export function ChartTip({ x, y, cw, title, rows }: { x: number; y: number; cw: number; title: string; rows: { name: string; value: string; color: string }[] }) {
  return (
    <div className="charttip" style={{ left: x, top: y, transform: `translate(${(-100 * x) / cw}%, calc(-100% - 12px))` }}>
      <span className="ct-t">{title}</span>
      {rows.map((r, i) => (
        <span key={i} className="ct-r">
          <i style={{ background: r.color }} />
          <span>{r.name}</span>
          <b>{r.value}</b>
        </span>
      ))}
    </div>
  );
}
