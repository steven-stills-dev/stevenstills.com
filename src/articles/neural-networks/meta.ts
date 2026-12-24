import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "neural-networks",
  section: "The Maths",
  title: "How a neural network works",
  date: "2026-07-14",
  line: "A neural network is a set of switches, and its forecast is whatever they add up to. I built one small enough to show every number inside it, then trained the same recipe 150 times to see how often it came out the same.",
  page: lazy(() => import("./Page")),
};
