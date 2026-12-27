const LIFT = 3.2, FALL = 2.6, DRAG = 2, GIVE = 0.1;

// heights run from 0, the bottom of the water, to 1, the top
// fish.caught runs from 0, gone, to 1, landed
// a new liquid is { low: 0, speed: 0, tall: 0.26 }
// a new fish is { height: 0.13, caught: 0.25 }
// the next section says how the fish changes its height
export function fight(liquid, fish, held, seconds) {
  liquid.speed += (held ? LIFT : -FALL) * seconds;
  liquid.speed *= 1 - DRAG * seconds;
  liquid.low += liquid.speed * seconds;

  const top = 1 - liquid.tall;
  if (liquid.low < 0) {
    liquid.low = 0;
    liquid.speed *= -0.35; // a bounce off the bottom
  } else if (liquid.low > top) {
    liquid.low = top;
    liquid.speed *= -0.15;
  }

  // the liquid stretches to keep hold of a fish on the move
  const inside = fish.height >= liquid.low - GIVE
    && fish.height <= liquid.low + liquid.tall + GIVE;
  fish.caught += (inside ? 0.2 : -0.16) * seconds;
}
