import { lazy } from "react";
import type { ArticleMeta } from "..";

export const meta: ArticleMeta = {
  slug: "trees-and-forests",
  section: "The Maths",
  title: "How a decision tree and a random forest work",
  date: "2026-02-17",
  line: "A decision tree asks yes or no questions about a day until it can guess how much electricity the country will use. A random forest grows hundreds of trees and takes the average.",
  page: lazy(() => import("./Page")),
};
