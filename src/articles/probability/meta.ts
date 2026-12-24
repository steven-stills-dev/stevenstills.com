import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "probability",
  section: "The Maths",
  title: "What 80% likely means in a forecast",
  date: "2026-04-21",
  line: "A forecast range comes with a promise about how often it will be right. I check one model's promise against a year of British electricity demand, then do the same for one that was too sure of itself.",
  page: lazy(() => import("./Page")),
};
