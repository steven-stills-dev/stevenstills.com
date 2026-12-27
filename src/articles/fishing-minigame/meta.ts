import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "fishing-minigame",
  section: "Apps and Programmes",
  title: "How to build a fishing minigame",
  date: "2026-08-18",
  updated: "2026-12-27",
  line: "How I made my own fishing minigame, the decisions I changed my mind about and the code to build one in Godot.",
  live: { label: "Play FISH MAN", url: "https://fishman.stevenstills.com" },
  page: lazy(() => import("./Page")),
};
