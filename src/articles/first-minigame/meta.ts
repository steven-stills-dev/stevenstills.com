import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "first-minigame",
  section: "Apps and Programmes",
  title: "Creating your first minigame",
  date: "2026-06-23",
  updated: "2026-12-27",
  line: "A minigame is a small game inside a bigger one. I made one about pouring drinks and this is how I built it, with the code.",
  page: lazy(() => import("./Page")),
};
