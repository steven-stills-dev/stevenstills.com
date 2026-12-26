import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "fishing-minigame",
  section: "Apps and Programmes",
  title: "How to build a fishing minigame",
  date: "2026-08-18",
  updated: "2026-12-26",
  line: "How I made a fishing minigame that runs on one button, from pausing the world to handing over the fish.",
  live: { label: "Play FISH MAN", url: "https://fishman.stevenstills.com" },
  page: lazy(() => import("./Page")),
};
