import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "first-minigame",
  section: "Apps and Programmes",
  title: "Creating your first minigame",
  date: "2026-06-23",
  updated: "2026-12-26",
  line: "A minigame is a small game inside a bigger one. This is how I made one with a single button, from the first pour to paying the player.",
  page: lazy(() => import("./Page")),
};
