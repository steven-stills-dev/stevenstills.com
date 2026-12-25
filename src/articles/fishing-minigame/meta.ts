import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "fishing-minigame",
  section: "Apps and Programmes",
  title: "How to build a fishing minigame",
  date: "2026-12-26",
  line: "This is how to make a one-button fishing minigame, from pausing the world to saving the fish, and you can play with every picture.",
  live: { label: "Play FISH MAN", url: "https://fishman.stevenstills.com" },
  page: lazy(() => import("./Page")),
};
