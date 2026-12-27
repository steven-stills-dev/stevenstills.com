import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "coaching",
  section: "Personal Reflections",
  title: "Coaching the\u00a0best out of a\u00a0team",
  date: "2026-12-16",
  updated: "2026-12-27",
  line: "What I've learned from a classroom that ran without me and from a year of being coached myself.",
  page: lazy(() => import("./Page")),
};
