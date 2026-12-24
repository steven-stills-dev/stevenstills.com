import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "gas-standing-charge",
  section: "Industry Insights",
  title: "What the weather does to a gas bill with no standing charge",
  date: "2026-11-04",
  line: "Standing charges on gas bills are to go, and their cost will be added to each unit of gas instead. I worked out what that would have collected in every year since 2008, because the cost stays the same and the weather doesn't.",
  short: true,
  replyTo: { title: "John Healey to end standing charges on gas bills for 23m homes", outlet: "The Guardian", date: "2026-10-28", url: "https://www.theguardian.com/money/2026/oct/28/john-healey-to-end-standing-charges-on-gas-bills-ofgem-budget" },
  page: lazy(() => import("./Page")),
};
