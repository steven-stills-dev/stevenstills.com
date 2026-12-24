import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "machine-learning",
  section: "The Maths",
  title: "How machine learning works",
  date: "2025-10-21",
  line: "Machine learning gets its rules from examples instead of from a person. One imaginary house and four years of British electricity demand are enough to show how that works, and how to tell whether it has.",
  page: lazy(() => import("./Page")),
};
