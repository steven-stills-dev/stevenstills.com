import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "gradient-boosting",
  section: "The Maths",
  title: "How gradient boosting works",
  date: "2026-05-26",
  line: "Gradient boosting starts with one rough guess, then adds small trees one at a time, each trained on what the forecast still gets wrong. On British electricity demand it loses to a simple regression until you give it more to go on.",
  page: lazy(() => import("./Page")),
};
