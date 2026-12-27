import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "sketch-to-animations",
  section: "Apps and Programmes",
  title: "From sketch to animations",
  date: "2026-12-26",
  line: "How I turned three pen drawings of tigers into game characters that run, jump, taunt and attack.",
  page: lazy(() => import("./Page")),
};
