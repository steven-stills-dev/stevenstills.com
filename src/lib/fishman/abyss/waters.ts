// Copied from FISH MAN ABYSS by scripts/scaling-a-game/build.ts. Change it there, not here.
import type { Theme } from "../draw/theme.ts";

/** One stretch of the way down, with colours of its own. */
export interface Water extends Theme {
  /** Metres under the surface where it starts and ends. Each goes four times as deep as the one over it. */
  from: number; to: number;
  /** Scenery further off, between the land and the water. */
  far: string;
  /** The fins and the far side of what lives in it. */
  fin: string;
  /** What lives in it, while it is far from the hook. */
  faint: string;
  /** What lives in it, in the log, until he has caught it. */
  unmet: string;
  /** The edge of the liquid you control, where the water is too dark for the usual line to show. */
  rim?: string;
}
/** The liquid you control is the same orange all the way down. */
const YOURS: Theme["yours"] = ["#FFA471", "#FE7039", "#EC5325"], ON = "#0D2433", COAT = { body: "#62AFCB", hat: "#14506C" };

/** The way down. Every colour is measured from a photograph of the real place, then kept clear enough to read and to play in. */
export const WATERS: Water[] = [
  { // a seal under the sea ice in McMurdo Sound
    id: "shallows", name: "Shallows", from: 0, to: 120, ...COAT,
    page: "#E1E5E2", text: "#0B2F3A", mute: "#3F6069", line: "#0B2F3A", water: "#5BBDBB", land: "#DDF1F2", far: "#8AD2D0", fish: "#FFFFFF", fin: "#BFE4E6", faint: "#D1ECEC", unmet: "#266066", dark: "#0B2F3A", light: "#F2FBFB", yours: YOURS, on: ON,
  },
  { // the foot of the ice, also in McMurdo Sound
    id: "glacier", name: "Glacier bottom", from: 120, to: 480, ...COAT,
    page: "#2F69B0", text: "#F1F8FF", mute: "#E0EEFC", line: "#071A38", water: "#2F69B0", land: "#A8CEF0", far: "#4A84C9", fish: "#FFD0DA", fin: "#EEACBD", faint: "#8191C1", unmet: "#AEC7E4", dark: "#071A38", light: "#F1F8FF", yours: YOURS, on: ON,
  },
  { // the sea over Brothers volcano, 1,850 m down
    id: "deep", name: "Deep water", from: 480, to: 1920, ...COAT,
    page: "#2A3878", text: "#F0EEFF", mute: "#C9C8EE", line: "#0A0E28", water: "#2A3878", land: "#6673B5", far: "#3A4A92", fish: "#D9CBFF", fin: "#AE9BEC", faint: "#575E9B", unmet: "#8389B4", dark: "#0A0E28", light: "#F0EEFF", yours: YOURS, on: ON,
  },
  { // a black smoker in the headlights of a submersible
    id: "abyss", name: "Sinking abyss", from: 1920, to: 7680, ...COAT,
    page: "#111727", text: "#EAF6F0", mute: "#B7C7C4", line: "#04070D", water: "#111727", land: "#5A6072", far: "#262E42", fish: "#A9F0CB", fin: "#6BCBA6", faint: "#33465E", unmet: "#5F6A7C", rim: "#5F6A7C", dark: "#04070D", light: "#EAF6F0", yours: YOURS, on: ON,
  },
];
