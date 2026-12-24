import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "equity",
  section: "Personal Reflections",
  title: "Treating people with equity rather than equality",
  date: "2026-09-08",
  line: "The same rule for everyone is easy to defend, and it usually suits some people better than others. This is how I'd find out who, and what I'd change.",
  page: lazy(() => import("./Page")),
};
