import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "scaling-a-game",
  section: "Apps and Programmes",
  title: "Scaling a game up",
  date: "2026-12-24",
  line: "How I made a small fishing game go deeper than any real ocean, starting from a single number.",
  live: { label: "Play FISH MAN ABYSS", url: "https://fishman.stevenstills.com/abyss/" },
  page: lazy(() => import("./Page")),
};
