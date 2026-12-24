import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "electricity-gas-ratio",
  section: "Industry Insights",
  title: "The price of electricity, counted in units of gas",
  date: "2026-12-02",
  line: "The price cap on energy bills goes up 26% in January because gas has got dearer. The same rise brings a heat pump about level with a gas boiler on what it costs to run, which is a painful way to get there.",
  short: true,
  replyTo: { title: "Energy bills to rise by 26% from January after gas prices surge", outlet: "BBC News", date: "2026-11-25", url: "https://www.bbc.co.uk/news/articles/cm20qnq33e90o" },
  page: lazy(() => import("./Page")),
};
