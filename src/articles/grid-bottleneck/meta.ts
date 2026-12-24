import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "grid-bottleneck",
  section: "Industry Insights",
  title: "Who gets paid when the grid is full",
  date: "2026-09-18",
  line: "The Guardian reports the National Audit Office's warning that bills will rise unless the grid is upgraded faster. I looked up who is being paid in the meantime.",
  short: true,
  replyTo: {
    title: "Speed up electricity grid upgrade or else face higher bills, warns UK watchdog",
    outlet: "The Guardian",
    date: "2026-09-11",
    url: "https://www.theguardian.com/business/2026/sep/11/speed-up-electricity-grid-upgrade-or-else-face-higher-bills-warns-uk-watchdog",
  },
  page: lazy(() => import("./Page")),
};
