import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "hormuz",
  section: "Apps and Programmes",
  title: "Tracking ships in the Strait of Hormuz",
  date: "2026-06-08",
  updated: "2026-11-16",
  line: "I built a live map of the ships around the strait, the attacks on them and the routes that avoid it, and I compare the tanker counts with the UK gas price.",
  live: { label: "View live tracker", url: "https://hormuz.stevenstills.com" },
  page: lazy(() => import("./Page")),
};
