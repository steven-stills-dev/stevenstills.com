// Copied from FISH MAN ABYSS by scripts/scaling-a-game/build.ts. Change it there, not here.
import type { Rarity } from "../rules/fishing.ts";
import { SCALE, TOP } from "./pool.ts";

export type Slot = "line" | "rod" | "reel";
export type Bait = "krill" | "squid" | "worms" | "star";
export interface Piece { name: string; price: number; does: number }

/** How many times as long each piece takes to earn as the one before it: at first there's something new nearly every cast, and the last ones take a while. */
export const PACE = 1.5;
/** A price in two figures. */
const tidy = (n: number): number => { const k = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / k) * k; };
/** What he catches is worth `SCALE` times as much in each water, and the price of the next piece grows by `PACE` more than that. The first comes free. */
const pieces = (names: string[], price: number, does: (i: number) => number): Piece[] => names.map((name, i) => ({ name, price: i && tidy(price * (SCALE * PACE) ** (i - 1)), does: does(i) }));
export const GEAR: Record<Slot, Piece[]> = {
  /** Metres it reaches: the bottom of one more water each time. */
  line: pieces(["Cotton line", "Steel wire", "Anchor chain", "Ocean cable", "Beam of light"], 40, (i) => TOP * SCALE ** i),
  /** Longest creature it is made for, in metres. A longer one pulls harder. */
  rod: pieces(["Bamboo rod", "Steel rod", "Ship's mast", "Harbour crane", "Lightning rod"], 20, (i) => SCALE ** i),
  /** How much taller it makes the catch window, in %. */
  reel: pieces(["Hand reel", "Brass reel", "Motor winch", "Steam engine", "Pocket moon"], 10, (i) => i * 12),
};

/** Waters he knows about before he starts. */
export const OPEN = 4;
/** What the creatures make of each bait: how often each rarity turns up, out of 100. Krill is free and never runs out. */
export const BAITS: Record<Bait, { name: string; price: number; draws: Record<Rarity, number> }> = {
  krill: { name: "Krill", price: 0, draws: { common: 45, uncommon: 30, rare: 17, legendary: 8 } },
  squid: { name: "Squid strips", price: 60, draws: { common: 34, uncommon: 31, rare: 22, legendary: 13 } },
  worms: { name: "Glow worms", price: 60 * SCALE ** 2, draws: { common: 25, uncommon: 30, rare: 27, legendary: 18 } },
  star: { name: "Fallen star", price: 60 * SCALE ** 4, draws: { common: 17, uncommon: 28, rare: 32, legendary: 23 } },
};
export const BAIT = Object.keys(BAITS) as Bait[];

/** Everything he owns, and what he has caught. This is what the browser keeps. */
export interface Kit {
  points: number;
  line: number; rod: number; reel: number;
  bait: Bait;
  /** Pieces left of each bait. */
  left: Record<Bait, number>;
  /** How many of each creature. */
  caught: Record<string, number>;
  casts: number;
  /** How many waters his hook has been in, once it is more than he knew about to begin with. */
  deep: number;
}
export const fresh = (): Kit => ({ points: 0, line: 0, rod: 0, reel: 0, bait: "krill", left: Object.fromEntries(BAIT.map((b) => [b, 0])) as Record<Bait, number>, caught: {}, casts: 0, deep: OPEN });
/** How many waters he knows about. Everyone can see that there is one more, but until his hook has been there nothing may name it, draw it or colour it. */
export const known = (k: Kit): number => k.deep;

/** Put a bait he has on the hook. */
export function use(k: Kit, bait: Bait): boolean {
  if (bait !== "krill" && !k.left[bait]) return false;
  k.bait = bait;
  return true;
}
/** One piece of what went in has been eaten. An empty bag means krill again. */
export function eaten(k: Kit, bait: Bait): void {
  if (bait === "krill") return;
  k.left[bait]--;
  if (k.bait === bait) use(k, k.left[bait] ? bait : "krill");
}

