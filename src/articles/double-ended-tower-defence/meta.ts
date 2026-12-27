import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "double-ended-tower-defence",
  section: "Apps and Programmes",
  title: "Building a double-ended tower defence",
  date: "2026-10-06",
  line: "How I turned rugby into a tower defence where both teams attack at once, in the order I built it.",
  live: { label: "Play SCRUM", url: "https://scrum.stevenstills.com" },
  page: lazy(() => import("./Page")),
};
