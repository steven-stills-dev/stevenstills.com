import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "equity",
  section: "Personal Reflections",
  title: "Treating people with equity rather than equality",
  date: "2026-09-08",
  updated: "2026-12-27",
  line: "A promotion rule that was the same for everyone, the people it didn't suit and what we set up beside it.",
  page: lazy(() => import("./Page")),
};
