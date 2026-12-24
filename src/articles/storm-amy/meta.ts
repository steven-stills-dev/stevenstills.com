import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "storm-amy",
  section: "Industry Insights",
  title: "What Storm Amy's negative prices were worth to a household",
  date: "2025-10-10",
  line: "The price of power in Great Britain went below zero as Storm Amy came through, and most household bills carried on as they were. There was very little to pass on.",
  short: true,
  replyTo: { title: "Storm Amy brings negative electricity prices to UK", outlet: "Financial Times", date: "2025-10-03", url: "https://www.ft.com/content/3bbee47a-a1c0-4a51-bfc2-5ad931521c03" },
  page: lazy(() => import("./Page")),
};
