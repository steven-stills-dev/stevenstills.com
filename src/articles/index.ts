import type { ComponentType, LazyExoticComponent } from "react";

export const SECTIONS = ["Quick Hits", "Apps and Programmes", "Personal Reflections", "Industry Insights", "The Maths"] as const;
export type SectionName = (typeof SECTIONS)[number];

/** One article. It lives in src/articles/<slug>/ as meta.ts, Page.tsx (the text and figures) and Art.tsx (its picture). */
export interface ArticleMeta {
  slug: string;          // URL path, "hormuz" -> /hormuz
  section: SectionName;
  title: string;
  date: string;          // ISO, "2026-04-13"
  updated?: string;      // ISO, when the text or figures last changed
  line: string;          // one or two sentences: the lede on the page and the link preview
  short?: boolean;       // one to three paragraphs beside a single figure
  replyTo?: { title: string; outlet: string; date: string; url: string };   // the news story a counter article answers
  live?: { label: string; url: string };                                    // a running app to open
  page: LazyExoticComponent<ComponentType>;
}
export type ArticleEntry = ArticleMeta & { Art?: ComponentType };

const metas = import.meta.glob<{ meta: ArticleMeta }>("./*/meta.ts", { eager: true });
const arts = import.meta.glob<{ default: ComponentType }>("./*/Art.tsx", { eager: true });

/** Every article, newest first. */
export const ARTICLES: ArticleEntry[] = Object.entries(metas)
  .map(([path, m]) => ({ ...m.meta, Art: arts[path.replace("meta.ts", "Art.tsx")]?.default }))
  .sort((a, b) => b.date.localeCompare(a.date));

export const sectionId = (s: SectionName) => s.toLowerCase().replace(/ /g, "-");
export const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
