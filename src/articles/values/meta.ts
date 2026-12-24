import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "values",
  section: "Personal Reflections",
  title: "What value awareness means when you lead people",
  date: "2026-06-16",
  line: "What someone cares about and what they're good at are both easy to miss. Some thoughts on noticing them, in yourself as well as in the people you lead.",
  page: lazy(() => import("./Page")),
};
