const FLOW = 0.45; // glasses a second, in a glass 1 wide
const LINE = 0.7;  // height of the middle of the line

// a new glass is { level: 0, width: 1, line: 0.08 }
// glass.line is how thick the line is
export function pour(glass, held, seconds) {
  if (held) {
    glass.level += (FLOW / glass.width) * seconds;
  } else if (glass.level > 0) {
    glass.miss = glass.level - LINE;
    glass.hit = Math.abs(glass.miss) <= glass.line / 2;
    glass.done = true;
  }
}
