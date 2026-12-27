import { Bot } from "../../lib/fishman/rules/bot.ts";
import { Reel, type Fish, type Tuning } from "../../lib/fishman/rules/fishing.ts";
import { Rng } from "../../lib/fishman/rules/rng.ts";

/** Play out so many fights with one fish and say what share of them a computer player lands. It acts on what it saw `late` seconds ago and makes its own mistakes in every fight. */
export function odds(fish: Fish, t: Tuning, late: number, fights: number): number {
  let landed = 0;
  for (let seed = 1; seed <= fights; seed++) {
    const reel = new Reel(fish, t, new Rng(seed)), bot = new Bot(late, seed);
    let how = "";
    // a fight nobody wins in a minute counts as lost
    for (let i = 0; !how && i < 3600; i++) how = reel.step(1 / 60, bot.reel(reel));
    landed += Number(how === "caught");
  }
  return landed / fights;
}
