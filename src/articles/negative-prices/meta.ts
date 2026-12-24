import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "negative-prices",
  section: "Quick Hits",
  title: "What time of day does power trade below zero?",
  date: "2026-01-06",
  line: "When electricity trades below zero, someone is being paid to use it. I went through five years of half hours in Great Britain to see when in the day that happens.",
  short: true,
  page: lazy(() => import("./Page")),
};
