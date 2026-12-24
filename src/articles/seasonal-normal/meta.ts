import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "seasonal-normal",
  section: "Quick Hits",
  title: "Why your seasonal normal weather forecast models are way out of date",
  date: "2026-11-23",
  line: "A seasonal normal is the weather you would expect on a given date, averaged over years that someone chose. I looked at how much the answer changes when they choose different ones.",
  short: true,
  page: lazy(() => import("./Page")),
};
