const WIDE = 22, HIGH = 12;   // a square is row * WIDE + column

const around = (square) => [
  square - WIDE,
  square + WIDE,
  square % WIDE ? square - 1 : -1,
  (square + 1) % WIDE ? square + 1 : -1,
].filter((next) => next >= 0 && next < WIDE * HIGH);

// Count outwards from the try line, going round the walls.
export function countSteps(walls, tryLine) {
  const steps = new Map(tryLine.map((square) => [square, 0]));
  // squares added on the way get their turn too
  for (const [square, n] of steps)
    for (const next of around(square))
      if (!walls.has(next) && !steps.has(next))
        steps.set(next, n + 1);
  return steps;   // no number means no way through
}
