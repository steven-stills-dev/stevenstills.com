import { Link, Navigate, useParams } from "react-router-dom";
import { EXAMPLES, type Example, type Visual } from "../examples";
import { Blobs, Dial, Pour, Stage, Tank } from "../components/Liquid";
import LiquidChart, { type Chart } from "../components/LiquidChart";
import BatteryAnim from "../components/BatteryAnim";
import TreeGrowth from "../components/TreeGrowth";
import data from "../data/examples.json";
import { usePageMeta } from "../lib/meta";

const N = EXAMPLES.length;
const num = (i: number) => String(i + 1).padStart(2, "0");

/** A thumbnail of an example's chart for its card. */
function Spark({ chart }: { chart: Chart }) {
  if (chart.kind === "bars") {
    const top = Math.max(...chart.items.map((i) => i.value));
    return <span className="spark" aria-hidden="true">{chart.items.map((it, i) => <i key={it.label} className={i === chart.mark ? "on" : ""} style={{ ["--v" as string]: it.value / top }} />)}</span>;
  }
  const top = Math.max(...chart.series.flatMap((s) => s.values));
  const tone = { mark: "var(--orange)", ink: "var(--ink)", mute: "#A3ADA7" };
  return (
    <svg className="spark-line" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      {chart.series.map((s) => <path key={s.name} stroke={tone[s.tone]} vectorEffect="non-scaling-stroke"
        d={s.values.map((v, i) => `${i ? "L" : "M"}${(i / (s.values.length - 1)) * 100},${40 - (v / top) * 38}`).join("")} />)}
    </svg>
  );
}

/** The five examples as cards; the first is the charcoal one. */
export function ExampleIndex() {
  usePageMeta("Examples", "Five questions an energy forecasting, automation and trading expert would ask, each answered with public data.");
  return (
    <Stage className="page ex-index">
      <section className="panel intro" data-pour>
        <h1 className="h1">Examples</h1>
        <ul className="tags" aria-label="Topics"><li className="tag">Batteries</li><li className="tag">Flexibility</li><li className="tag">Forecasting</li></ul>
      </section>
      {EXAMPLES.map((x, i) => (
        <Link key={x.slug} to={`/examples/${x.slug}`} className={`panel tile ex-card${i === 0 ? " dark" : ""}`} data-pour>
          <span className="ex-num">{num(i)}</span>
          <span className="ex-q">{x.question}</span>
          <span className="well"><Spark chart={x.chart} /></span>
        </Link>
      ))}
    </Stage>
  );
}

/** The picture beside an example. */
function Vis({ v, x }: { v: Visual; x: Example }) {
  switch (v) {
    case "tide": return (
      <div className="tide-wrap" role="img" aria-label="Orange liquid rising and falling through a dashed line marking zero">
        <Tank level={0.6} tide /><span className="tide-zero"><span>£0</span></span>
      </div>
    );
    case "gather": return <Blobs variant="gather" label="Small drops of orange liquid running together into one" />;
    case "dial": return <Dial label="A dial whose hand sweeps a full day" />;
    case "battery": return (
      <div className="well"><h2 className="h2">Average Price by Hour</h2><BatteryAnim prices={data.spread.by_hour} label={`A battery charging through the cheap hours and discharging into the dear evening hours of an average 2025 day; ${x.chartTitle.toLowerCase()} is charted below.`} /></div>
    );
    case "tree": return <div className="well"><h2 className="h2">How Trees Grow</h2><TreeGrowth /></div>;
  }
}

/** One example: the question, the answer, a picture, the chart and the way to the next. */
export function ExamplePage() {
  const { slug } = useParams();
  const i = EXAMPLES.findIndex((x) => x.slug === slug);
  const x = EXAMPLES[i];
  usePageMeta(x?.question ?? "Examples", x?.body.split(". ")[0]);
  if (!x) return <Navigate to="/examples" replace />;
  const prev = EXAMPLES[(i - 1 + N) % N], next = EXAMPLES[(i + 1) % N];
  const light = x.visual === "battery" || x.visual === "tree";
  return (
    <Stage key={x.slug} className="page ex">
      <header className="panel ex-head" data-pour>
        <span className="tags"><span className="tag">{num(i)} of {num(N - 1)}</span></span>
        <h1 className="h1">{x.question}</h1>
        <p className="ex-body">{x.body}</p>
        <p className="ex-src">Source: <a href={x.source.url} target="_blank" rel="noopener">{x.source.label}</a></p>
      </header>
      <div className={`panel ex-vis ${light ? "light" : "dark"}`} data-pour><Vis v={x.visual} x={x} /></div>
      <section className="panel ex-chart" data-pour aria-labelledby="chart-h">
        <h2 id="chart-h" className="h2">{x.chartTitle}</h2>
        <LiquidChart chart={x.chart} alt={x.alt} />
      </section>
      <nav className="ex-turn" aria-label="More examples">
        <Pour to={`/examples/${prev.slug}`} back>Previous</Pour>
        <Pour to="/examples">All examples</Pour>
        <Pour to={`/examples/${next.slug}`} primary>Next question</Pour>
      </nav>
    </Stage>
  );
}
