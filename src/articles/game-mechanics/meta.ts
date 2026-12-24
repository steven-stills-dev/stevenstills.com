import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "game-mechanics",
  section: "Apps and Programmes",
  title: "Building game mechanics that scale well",
  date: "2026-12-24",
  line: "SQUAD, the game I've been building since May, goes from one army against another to four against the Demon King's. This is how I made each part work at both sizes, and you can play with most of the pictures.",
  live: { label: "Play SQUAD", url: "https://squad.stevenstills.com" },
  page: lazy(() => import("./Page")),
};
