import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "fog-forecast",
  section: "Industry Insights",
  title: "Where France's power forecast went wrong on 7 December",
  date: "2026-12-20",
  line: "Bloomberg's story of a wild week in Europe's power markets has fog over France cutting solar power on the Monday, just as the cold pushed up demand. I went back to the French grid's own forecast for that day to see which of the two was further out.",
  short: true,
  replyTo: { title: "Europe's Turbulent Week in Power Markets Is a Warning for Winter", outlet: "Bloomberg", date: "2026-12-13", url: "https://energyconnects.com/news/utilities/2026/december/europe-s-turbulent-week-in-power-markets-is-a-warning-for-winter" },
  page: lazy(() => import("./Page")),
};
