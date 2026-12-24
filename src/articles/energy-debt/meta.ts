import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "energy-debt",
  section: "Industry Insights",
  title: "Energy debt with no name on it",
  date: "2025-11-06",
  line: "Ofgem wants to cancel up to £500m of energy crisis debt for people on benefits, out of a record £4.4bn owed to suppliers. For much of the rest, nobody can say who owes it.",
  short: true,
  replyTo: { title: "Thousands on benefits could have energy debt cancelled by Ofgem", outlet: "BBC News", date: "2025-10-30", url: "https://www.bbc.co.uk/news/articles/c4gpzynky88o" },
  page: lazy(() => import("./Page")),
};
