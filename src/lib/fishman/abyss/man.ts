// Copied from FISH MAN ABYSS by scripts/scaling-a-game/build.ts. Change it there, not here.
import { Angler, type Put } from "../draw/angler.ts";
import { theme } from "../draw/theme.ts";
import { Spring } from "../play/clock.ts";
import type { Session } from "../rules/fishing.ts";
import * as gear from "./gear.ts";
import { fresh, type Kit } from "./kit.ts";

/** FISH MAN, dressed for the ice and holding whatever he has bought. */
export class Keeper extends Angler {
  kit: Pick<Kit, "rod" | "reel"> = fresh();
  /** Is he winding, for an engine to work at? */
  private busy = false;
  /** The flaps swing behind his head. */
  private flap = new Spring(0, 90, 7);
  private was = { x: 0, y: 0 };

  override step(ms: number, s: Session, held: boolean, calm: boolean): void {
    super.step(ms, s, held, calm);
    this.busy = s.state === "reel" && !calm;
    const { lean, sway } = this.at, x = sway.x / 100 + Math.sin(lean.x) * 0.9;
    if (!calm) this.flap.kick((this.was.x - x) * 26);
    this.was.x = x;
    this.flap.to = -lean.x * 0.7 + Math.min(0.5, Math.max(0, this.lid.x) * 0.02);
    this.flap.step(ms);
  }

  override pole(c: CanvasRenderingContext2D, lw: number): void {
    const rod = this.rod(), { hub, knob } = this.reel(), { u } = this.place;
    gear.reel(c, this.kit.reel, hub, knob, rod.hand, u, lw, this.time, this.busy);
    // a light would cross what he is holding up
    gear.rod(c, this.kit.rod, rod, u, lw, this.time, !this.parked);
  }

  protected override hat(at: DOMMatrix, put: Put): void {
    const hang = (x: number, y: number, by: number) => at.translate(x, y).rotate((by * 180) / Math.PI);
    put(gear.HAT.crown, at, theme.hat);
    put(gear.HAT.seam, at, "transparent");
    put(gear.HAT.far, hang(57, -92, this.flap.x * 0.7), theme.light);
    const near = hang(-31, -92, this.flap.x);
    put(gear.HAT.tie, near, "transparent");
    put(gear.HAT.flap, near, theme.light);
    put(gear.HAT.band, at, theme.light);
  }
}
