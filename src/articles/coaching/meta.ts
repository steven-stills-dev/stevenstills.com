import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "coaching",
  section: "Personal Reflections",
  title: "Coaching the\u00a0best out of a\u00a0team",
  date: "2026-12-16",
  line: "How to start something your team can run without you, and why their mistakes are worth hearing about.",
  page: lazy(() => import("./Page")),
};
