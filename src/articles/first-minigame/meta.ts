import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "first-minigame",
  section: "Apps and Programmes",
  title: "Creating your first minigame",
  date: "2026-12-25",
  line: "A minigame is a small game inside a bigger one. I build one here with a single button, and you can play it at every step.",
  page: lazy(() => import("./Page")),
};
