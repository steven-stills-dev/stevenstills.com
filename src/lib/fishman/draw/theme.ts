// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
import type { Rarity } from "../rules/fishing.ts";

/** Every colour in the game, for one look. Shapes, sizes and movement stay the same in all of them. */
export interface Theme {
  id: string;
  name: string;
  /** The page, which is also the sky, then the words and outlines on it. */
  page: string;
  text: string;
  mute: string;
  /** Outlines in the picture. */
  line: string;
  water: string;
  /** The jetty and the bed of the lake. */
  land: string;
  /** The angler, and the hat. */
  body: string;
  hat: string;
  fish: string;
  /** The line round a fish, where that isn't the same as every other line. */
  trace?: string;
  /** Words on the pale colours, and on the dark ones. */
  dark: string;
  light: string;
  /** The liquid you control, light to deep: the most vivid thing on the screen. Then the words on it. */
  yours: [string, string, string];
  on: string;
}

/** The same five as SQUAD, so the games look like one family. They follow the scenes of Chants of Sennaar: calm fields and one vivid colour. */
export const THEMES: Theme[] = [
  {
    id: "harbour", name: "Harbour",
    page: "#E1E5E2", text: "#0D2433", mute: "#46596A", line: "#0D2433",
    water: "#62AFCB", land: "#B9D3DD", body: "#62AFCB", hat: "#14506C", fish: "#F2FBFE", dark: "#0D2433", light: "#F1F8FA",
    yours: ["#FFA471", "#FE7039", "#EC5325"], on: "#0D2433",
  },
  {
    id: "garden", name: "Garden",
    page: "#FCE4DC", text: "#46183A", mute: "#744560", line: "#46183A",
    water: "#79D1BE", land: "#F6C3BC", body: "#79D1BE", hat: "#56284F", fish: "#FCF284", dark: "#2E0517", light: "#FFF4F1",
    yours: ["#FA58A2", "#F2188B", "#CB0068"], on: "#2B0414",
  },
  {
    id: "desert", name: "Desert",
    page: "#FFCB78", text: "#4A1A2C", mute: "#6E3B3A", line: "#4A1A2C",
    water: "#7ED3C0", land: "#FBE3DD", body: "#F7B3C1", hat: "#175F75", fish: "#FFFDF6", dark: "#4A1A2C", light: "#FFF6E9",
    yours: ["#FD9156", "#FC5B2D", "#E2381C"], on: "#3B0F1F",
  },
  {
    id: "abbey", name: "Abbey",
    page: "#A3EEBB", text: "#4A0F22", mute: "#6A3A3C", line: "#4A0F22",
    water: "#4AA591", land: "#F6DF6C", body: "#F4BC58", hat: "#4C0F21", fish: "#FFFDF0", dark: "#3D0A1B", light: "#FFFBE3",
    yours: ["#DC1F4E", "#CD0247", "#9F0034"], on: "#FFFDF0",
  },
  {
    id: "tower", name: "Tower",
    page: "#005044", text: "#F6F0C4", mute: "#B4D3BC", line: "#300F35",
    water: "#2EB69C", land: "#F0E2B6", body: "#A28ACD", hat: "#3E1541", fish: "#E9DC80", dark: "#300F35", light: "#FBF4D6",
    yours: ["#FD9156", "#FC5B2D", "#E2381C"], on: "#300F35",
  },
];

/** The one in use. The canvas and the liquid read it on every frame. */
export let theme = THEMES[0];

/** Draw with these colours from now on, and hand back the ones they replace. */
export function use(t: Theme): Theme {
  const was = theme;
  theme = t;
  return was;
}

/** Change the colours of the whole page at once. A name nobody knows gets the first theme. */
export function wear(id?: string): void {
  use(THEMES.find((t) => t.id === id) ?? THEMES[0]);
  document.documentElement.dataset.theme = theme.id;
  document.querySelector('meta[name="theme-color"]')!.setAttribute("content", theme.page);
}

const parts = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** A colour part of the way to another. */
export const mix = (a: string, b: string, t: number): string => `#${parts(a).map((v, i) => Math.round(v + (parts(b)[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
/** The colour of a card, by how rare the fish on it is: the Godot game's four, with a paler grey. They're the same in every theme, so nobody learns them twice. */
export const CARD: Record<Rarity, string> = { common: "#A9B4AE", uncommon: "#3F8FE0", rare: "#E0662A", legendary: "#EBAE2A" };
/** The water from its lit edge to its deepest part. */
export const depths = (t: Theme): [string, string, string] => [mix(t.water, t.light, 0.55), t.water, mix(t.water, t.hat, 0.3)];

/** The page's own variables for every theme. The build writes them into index.html, so the first paint has them. */
export const css = (themes = THEMES, key = "theme"): string => themes.map((t, i) => {
  const vars = { bg: t.page, ink: t.text, mute: t.mute, line: t.line, dark: t.dark, light: t.light, on: t.on, water: t.water, land: t.land, body: t.body, hat: t.hat, fish: t.fish, trace: t.trace ?? t.line, "or-1": t.yours[0], "or-2": t.yours[1], "or-3": t.yours[2], ...(i ? {} : CARD) };
  return `${i ? `[data-${key}="${t.id}"]` : ":root"}{${Object.entries(vars).map(([k, v]) => `--${k}:${v}`).join(";")}}`;
}).join("\n");
