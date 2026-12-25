import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "double-ended-tower-defence",
  section: "Apps and Programmes",
  title: "Building a double-ended tower defence",
  date: "2026-12-24",
  line: "SCRUM is rugby turned into a tower defence, with two teams attacking and defending at once. This is how I built each part, and you can play with most of the pictures.",
  live: { label: "Play SCRUM", url: "https://scrum.stevenstills.com" },
  page: lazy(() => import("./Page")),
};
