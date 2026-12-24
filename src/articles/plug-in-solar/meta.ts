import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "plug-in-solar",
  section: "Industry Insights",
  title: "What plug-in solar looks like to your supplier",
  date: "2026-03-31",
  line: "The BBC reports that solar panels you plug into a socket will be in supermarkets within months. The electricity meter won't see most of what one makes.",
  short: true,
  replyTo: {
    title: "Heat pumps for all new homes and plug-in solar in green tech drive",
    outlet: "BBC News",
    date: "2026-03-24",
    url: "https://www.bbc.co.uk/news/articles/czjw7klkjm2o",
  },
  page: lazy(() => import("./Page")),
};
