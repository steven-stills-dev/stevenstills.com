import type { ReactNode } from "react";

/**
 * The drawing board for an article's wordless picture: 400 by 300, on a light well or a charcoal panel.
 * Draw with the a-* classes in ui.css (a-line, a-fill, a-solid, a-soft, a-liq) so it works on both.
 */
export default function Art({ children }: { children: ReactNode }) {
  return <svg className="art" viewBox="0 0 400 300" aria-hidden="true">{children}</svg>;
}
