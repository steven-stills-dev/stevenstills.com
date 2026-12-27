// Copied from FISH MAN ABYSS by scripts/scaling-a-game/build.ts. Change it there, not here.
import type { Fish, Rarity, Swim } from "../rules/fishing.ts";

/** The one number this game is about. Each water goes this many times as deep as the one over it, and points and the reach of the gear grow by as much. Prices grow by a little more. */
export const SCALE = 4;
/** Metres to the bottom of the first water. */
export const TOP = 120;
export const RARITIES: Rarity[] = ["common", "uncommon", "rare", "legendary"];

/** How far down a depth in metres is, in waters: 0 at the top, 1 at the bottom of the first. */
export const down = (metres: number): number => (metres <= TOP ? metres / TOP : 1 + Math.log(metres / TOP) / Math.log(SCALE));
/** And back again. */
export const metres = (v: number): number => (v <= 1 ? v * TOP : TOP * SCALE ** (v - 1));

export interface Creature extends Fish {
  /** Which of the waters it is in, from 0. */
  water: number;
  /** Its greatest length in metres. */
  long: number;
  /** The depths it keeps to, in metres. */
  lives: [number, number];
  /** Seconds until its card is up and until the next cast, where those aren't the usual ones. */
  takes?: [card: number, home: number];
}

const creature = (id: string, name: string, water: number, tier: 0 | 1 | 2 | 3, long: number, lives: [number, number], swim: Swim): Creature => ({
  id, name, water, long, lives, swim, rarity: RARITIES[tier], points: [10, 25, 60, 150][tier] * SCALE ** water,
  hard: (tier + 1) as Fish["hard"], size: Math.min(3, class4(long)) as Fish["size"],
});
/** How many times a metre has to grow by the scale to be as long as this: 0 up to 1 m, 1 up to 4 m, 2 up to 16 m. */
export const class4 = (long: number): number => Math.max(0, Math.ceil(Math.log(long) / Math.log(SCALE) - 1e-9));

/** Four in each water, one of each rarity. The first twelve are real Antarctic animals at their greatest length and at depths they live at. */
export const CREATURES: Creature[] = [
  creature("notothen", "Bald notothen", 0, 0, 0.28, [8, 30], "smooth"),
  creature("rockcod", "Emerald rockcod", 0, 1, 0.395, [10, 120], "dart"),
  creature("icefish", "Blackfin icefish", 0, 2, 0.72, [10, 120], "smooth"),
  creature("spider", "Giant sea spider", 0, 3, 0.51, [60, 120], "mixed"),
  creature("plunderfish", "Plunderfish", 1, 0, 0.31, [120, 480], "sinker"),
  creature("sunstar", "Sun starfish", 1, 1, 0.6, [120, 480], "floater"),
  creature("skate", "Skate", 1, 2, 1.2, [120, 480], "smooth"),
  creature("toothfish", "Antarctic toothfish", 1, 3, 2.62, [120, 480], "mixed"),
  creature("grenadier", "Grenadier", 2, 0, 0.84, [480, 1920], "smooth"),
  creature("sleeper", "Sleeper shark", 2, 1, 4.8, [480, 1440], "smooth"),
  creature("jelly", "Giant phantom jelly", 2, 2, 10, [480, 1920], "smooth"),
  creature("squid", "Colossal squid", 2, 3, 5.4, [480, 1920], "mixed"),
  creature("seapig", "Sea pig", 3, 0, 6, [1920, 4700], "sinker"),
  creature("yeti", "Yeti crab", 3, 1, 20, [2395, 2611], "dart"),
  creature("dumbo", "Dumbo octopus", 3, 2, 30, [2319, 4709], "mixed"),
  creature("seadevil", "Sea devil", 3, 3, 45, [1920, 2900], "mixed"),
];
