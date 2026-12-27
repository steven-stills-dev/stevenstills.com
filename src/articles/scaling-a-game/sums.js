// the shallows are level 0 and each level below grows by this
const SCALE = 4;

// how deep the hook is after so many seconds, in metres
export const depth = (seconds) => {
  const levels = seconds / 1.7;
  return levels < 1 ? 120 * levels : 120 * SCALE ** (levels - 1);
};

// points for a catch, where rarity runs from 0 to 3
export const points = (level, rarity) =>
  [10, 25, 60, 150][rarity] * SCALE ** level;

// what the line that opens a level costs, in points, from level 1
// down. The rod to match costs half as much and the reel a quarter
export const price = (level) => 40 * (SCALE * 1.5) ** (level - 1);

// the longest creature each level's rod is made for, in metres
export const rod = (level) => SCALE ** level;

// how many times as tall a level's own reel makes the catch window,
// after the weight of the sea has squeezed some of that away
export const reel = (level) => 1 + 0.12 * level - 0.055 * level;

// how big to draw a creature so many metres long, beside a man
// 149 tall. Under a metre it shrinks a little less, because the
// smallest would be all outline
export const size = (metres) =>
  115 * metres ** (metres < 1 ? 0.4 : 0.5);

// how hard a creature fights, harder for each rod you're short
export const strength = (level, rarity, rodsShort) =>
  rarity + 1 + level * 0.4 + rodsShort * 1.25;
