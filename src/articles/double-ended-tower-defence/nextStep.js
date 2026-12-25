// The first way round that is one step nearer the try line.
export const nextStep = (steps, square, order) =>
  order.map((way) => square + way)
    .find((next) => steps.get(next) === steps.get(square) - 1);

// up, right, down, left
export const forEveryone = [-22, 1, 22, -1];

// forwards is 1 for red and -1 for blue
// middle is 22 in the top half and -22 in the bottom half
export const forTeam = (forwards, middle) =>
  [forwards, -forwards, middle, -middle];
