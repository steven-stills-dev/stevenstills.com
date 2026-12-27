import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "empathy",
  section: "Personal Reflections",
  title: "How empathy helped my resilience",
  date: "2026-12-27",
  line: "What a stressful year taught me about seeing the other point of view.",
  page: lazy(() => import("./Page")),
};
