import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "tempanddemand",
  section: "Industry Insights",
  title: "Seasonal normal weather in gas demand allocation",
  date: "2026-08-28",
  updated: "2026-11-16",
  line: "Britain's gas industry allocates and forecasts demand against a seasonal normal that is reset once every five years. I compare it with the weather since 2022, and work out what the difference was worth in gas.",
  page: lazy(() => import("./Page")),
};
