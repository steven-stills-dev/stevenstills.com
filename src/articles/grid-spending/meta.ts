import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "grid-spending",
  section: "Industry Insights",
  title: "How much of the grid upgrade goes on gas pipes",
  date: "2025-12-11",
  line: "Ofgem has approved £28bn over five years for Great Britain's gas and electricity networks, with energy bills carrying the cost. The less gas people use, the more of the gas share lands on each unit.",
  short: true,
  replyTo: { title: "Households face higher energy bills as £28bn grid upgrade gets go-ahead", outlet: "The Guardian", date: "2025-12-04", url: "https://www.theguardian.com/money/2025/dec/04/fears-of-higher-energy-bills-as-28bn-grid-upgrade-gets-go-ahead" },
  page: lazy(() => import("./Page")),
};
