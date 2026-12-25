import type { CSSProperties } from "react";

/**
 * A listing on the reading measure. `src` is a file the pictures run on, read as text, so what is printed is what runs. It's
 * printed without `export`, which only works in a file of its own.
 */
export default function Code({ src, label }: { src: string; label: string }) {
  return (
    <pre className="code" tabIndex={0} role="region" aria-label={label}>
      <code>
        {src.trim().replace(/^export /gm, "").split("\n").map((line, i) => {
          const note = line.includes("//") ? line.indexOf("//") : line.length;
          return <span key={i} style={{ "--in": line.search(/\S|$/) } as CSSProperties}>{line.slice(0, note)}<i>{line.slice(note)}</i>{"\n"}</span>;
        })}
      </code>
    </pre>
  );
}
