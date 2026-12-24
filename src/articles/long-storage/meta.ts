import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "long-storage",
  section: "Industry Insights",
  title: "How many hours Britain's new energy storage would last",
  date: "2026-07-03",
  line: "Energy-Storage.news reports that Ofgem has provisionally picked sixteen projects, 7.6\u00a0GW of them, for its first round of support for long-duration storage. I went looking for the hours.",
  short: true,
  replyTo: {
    title: "UK's Ofgem goes big on LDES cap-and-floor window 1; 18-hour lithium-ion among winners",
    outlet: "Energy-Storage.news",
    date: "2026-06-26",
    url: "https://www.energy-storage.news/uks-ofgem-goes-big-on-ldes-cap-and-floor-window-1-18-hour-lithium-ion-among-winners/",
  },
  page: lazy(() => import("./Page")),
};
