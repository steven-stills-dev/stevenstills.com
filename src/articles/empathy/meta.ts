import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "empathy",
  section: "Personal Reflections",
  title: "Empathy when you lead technical people",
  date: "2026-03-19",
  line: "How to tell whether you've read someone right, and what good listening is worth to the work.",
  page: lazy(() => import("./Page")),
};
