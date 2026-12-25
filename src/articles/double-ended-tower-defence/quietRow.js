// routes: for each row, the squares its runner would cross
// defenders: each has a set of the squares it can reach
export function quietRow(routes, defenders, random = Math.random) {
  const risk = routes.map((route) =>
    defenders.filter((d) =>
      route.some((square) => d.reach.has(square))).length);
  const quiet = risk.flatMap((n, row) =>
    n <= Math.min(...risk) + 1 ? [row] : []);
  // at random, so nobody can guess it
  return quiet[Math.floor(random() * quiet.length)];
}
