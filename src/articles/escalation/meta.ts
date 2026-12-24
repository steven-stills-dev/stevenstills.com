import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "escalation",
  section: "Apps and Programmes",
  title: "How games escalate, from\u00a0a\u00a0duel to a\u00a0demon\u00a0army",
  date: "2026-12-24",
  line: "A game has to keep asking for more of you, and each time it asks it can leave someone behind. I look at how to raise the stakes fight by fight so that everyone playing can still see what's coming.",
  live: { label: "Play SQUAD", url: "https://squad.stevenstills.com" },
  page: lazy(() => import("./Page")),
};
