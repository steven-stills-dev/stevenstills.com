import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "scaling-a-game",
  section: "Apps and Programmes",
  title: "Scaling a game up",
  date: "2026-12-24",
  line: "How I built the sequel to FISH MAN and what I had to change to make the depth, the fish and the prices work.",
  live: { label: "Play FISH MAN ABYSS", url: "https://fishman.stevenstills.com/abyss/" },
  page: lazy(() => import("./Page")),
};
