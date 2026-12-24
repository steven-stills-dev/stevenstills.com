import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "gta6",
  section: "Quick Hits",
  title: "What will GTA6 do to the power grid",
  date: "2026-11-16",
  line: "Grand Theft Auto VI comes out on Thursday and 2.8 million people in the UK say they will play it that day. What does that mean for domestic and national demand?",
  page: lazy(() => import("./Page")),
};
