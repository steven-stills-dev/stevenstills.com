import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "values",
  section: "Personal Reflections",
  title: "What value awareness means to me",
  date: "2026-06-16",
  updated: "2026-12-27",
  line: "What people care about and what they bring are both easy to miss, in myself as much as in anyone I've led.",
  page: lazy(() => import("./Page")),
};
