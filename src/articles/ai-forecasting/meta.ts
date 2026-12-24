import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "ai-forecasting",
  section: "The Maths",
  title: "What AI has changed about forecasting",
  date: "2026-12-09",
  line: "I went through this year's published tests, on the weather and on electricity demand, to see where AI beats the older methods, where it loses to them and what I'd check before trusting it.",
  page: lazy(() => import("./Page")),
};
