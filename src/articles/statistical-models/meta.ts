import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "statistical-models",
  section: "The Maths",
  title: "What a statistical model is",
  date: "2025-11-18",
  line: "A statistical model says how something works in a few numbers, and then owns up to how much it has left out. I take a year of British electricity demand apart to show both halves.",
  page: lazy(() => import("./Page")),
};
