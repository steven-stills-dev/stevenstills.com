import type { CSSProperties } from "react";

/**
 * A listing on the reading measure. `src` is a file that runs, read as text, so what is printed is what runs. It's printed
 * without `export`, which only works in a file of its own. A listing that opens with a # is GDScript, so its notes start with
 * a # and its tabs stay tabs when it's copied. On a phone, a line may also break after a long name's dot or bracket.
 */
export default function Code({ src, label }: { src: string; label: string }) {
  const mark = src.startsWith("#") ? "#" : "//";
  return (
    <pre className="code" tabIndex={0} role="region" aria-label={label}>
      <code>
        {src.trim().replace(/^export /gm, "").split("\n").map((line, i) => {
          const note = line.includes(mark) ? line.indexOf(mark) : line.length;
          return <span key={i} style={{ "--in": line.match(/^\s*/)![0].replace(/\t/g, "  ").length } as CSSProperties}>{line.slice(0, note).split(/(?<=[\w.]{10,}[.(])(?!\))/).map((part, j) => [j > 0 && <wbr key={j} />, part])}{note < line.length && <i>{line.slice(note)}</i>}{"\n"}</span>;
        })}
      </code>
    </pre>
  );
}
