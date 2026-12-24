import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "battery-spread",
  section: "Quick Hits",
  title: "How far does the price of power swing in a day?",
  date: "2026-02-03",
  line: "A battery can earn its keep by filling up when electricity is cheap and emptying when it is dear. I measured how far apart those two prices were on each day from 2021 to 2025.",
  short: true,
  page: lazy(() => import("./Page")),
};
