import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "linear-regression",
  section: "The Maths",
  title: "How a linear regression works",
  date: "2025-12-04",
  line: "A linear regression draws a straight line through a cloud of dots. Here the dots are a year of British electricity demand, and the line is a good guide until the weather warms up.",
  page: lazy(() => import("./Page")),
};
