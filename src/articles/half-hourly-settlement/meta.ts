import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "half-hourly-settlement",
  section: "Industry Insights",
  title: "How long it takes to settle a day's electricity",
  date: "2026-05-18",
  line: "Ofgem has decided that suppliers who miss the May 2027 deadline for half-\u2060hourly settlement can't take on new customers until they catch up, unless they're granted an exemption. Behind the deadline is a billing calendar, and a plan to take ten months off it.",
  short: true,
  replyTo: {
    title: "Decision to approve Balancing and Settlement Code (BSC) P487: ‘Incentive on BSC Supplier Parties to meet the M15 MHHS Milestone’",
    outlet: "Ofgem",
    date: "2026-05-11",
    url: "https://www.ofgem.gov.uk/code-modification/p487-balancing-and-settlement-code-bsc-proposed-changes",
  },
  page: lazy(() => import("./Page")),
};
