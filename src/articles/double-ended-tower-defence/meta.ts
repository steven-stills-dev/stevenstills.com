import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "double-ended-tower-defence",
  section: "Apps and Programmes",
  title: "Building a double-ended tower defence",
  date: "2026-12-24",
  line: "How I put a sport and a tower defence together to make SCRUM, in the order I built it, from pairing up the two games to balancing the tries.",
  live: { label: "Play SCRUM", url: "https://scrum.stevenstills.com" },
  page: lazy(() => import("./Page")),
};
