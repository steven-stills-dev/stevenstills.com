import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "day-ahead-accuracy",
  section: "Quick Hits",
  title: "How far out is the national electricity demand forecast?",
  date: "2026-12-22",
  line: "Around midday each day the National Energy System Operator (NESO) says how much electricity Great Britain will need from the grid in every half hour of tomorrow. I compared those forecasts with what happened.",
  short: true,
  page: lazy(() => import("./Page")),
};
