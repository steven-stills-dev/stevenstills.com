// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
import { Spring, inOut } from "../play/clock.ts";
import type { Ev, Session } from "../rules/fishing.ts";
import type { Place } from "./scene.ts";
import { ANGLER, bend } from "./shapes.ts";
import { theme } from "./theme.ts";

type At = { x: number; y: number };
/** Fill a path and draw its outline, which is as thick as the picture's own if it isn't told. */
export type Put = (d: string, at: DOMMatrix, fill: string, w?: number) => void;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** How he stands. Lengths are in hundredths of the angler's place on the jetty, angles in radians. */
export interface Pose {
  /** Where his weight is: over the back foot below 0, over the front foot above it. */
  sway: number;
  /** How far his knees bend. */
  knees: number;
  /** Away from the water below 0, out over it above. */
  lean: number;
  /** His hands: how high round the shoulder they are, and how far from it. */
  arm: number;
  reach: number;
  rod: number;
  /** How far the rod gives to whatever pulls on it. Below 0 the tip trails behind a swing. */
  flex: number;
  /** The back heel and the front toe, off the deck. */
  heel: number;
  toe: number;
  /** Up above 0, down on the deck below it. */
  tail: number;
  hat: number;
}
export const STAND: Pose = { sway: 0, knees: 3, lean: 0, arm: -0.16, reach: 49, rod: 0.95, flex: 0, heel: 0, toe: 0, tail: -0.5, hat: 0 };
/** How stiff each part is, and how soon it settles. The body is firm, the rod whips, and the hat and the tail come last. */
const GIVE: Record<keyof Pose, [number, number]> = {
  sway: [240, 23], knees: [330, 21], lean: [240, 21], arm: [480, 33], reach: [440, 33], rod: [400, 28], flex: [260, 12], heel: [420, 30], toe: [420, 30], tail: [130, 18], hat: [300, 11],
};
/** How much of the whole he is above his legs, how long those are, and where his feet go. */
const BODY = 0.78, LEG = 36, FEET = [-25, 25];
/** The angle the rod stands at in its holder, at the end of the jetty. */
const PARKED = 1.16;
/** The angle of his arms with a fish held over his hat. */
const OVER = 1.65;
/** Seconds a fish stays in his hands once he starts to throw it back. */
export const HEAVE = 0.66;

/** The fisherman. In each state his whole body does one job: the feet push, the hips and back follow, then the arms, and the rod, the hat and the tail come last. */
export class Angler {
  /** With a heavy fish over his head: how far back his arms go, and how much further he reaches where there is no room to lean. */
  over = 2.15;
  further = 0.34;
  at = Object.fromEntries((Object.keys(STAND) as (keyof Pose)[]).map((k) => [k, new Spring(STAND[k], ...GIVE[k])])) as Record<keyof Pose, Spring>;
  squash = new Spring(1, 340, 15);
  hop = new Spring(0, 260, 17);
  /** How high his hat is off his head. */
  protected lid = new Spring(0, 260, 15);
  /** The end of the tail, which follows the rest of it. */
  private fin = new Spring(-0.5, 90, 15);
  /** Sitting on the deck, 0 to 1. */
  private sit = new Spring(0, 300, 25);
  /** Hands off the rod and on a fish, and the angle of the arms that hold it: 0 is straight out in front. */
  protected lift = new Spring(0, 330, 30);
  private arms = new Spring(OVER, 420, 33);
  /** How far he has bent them to bring it down to his head. */
  private tuck = new Spring(0, 420, 33);
  /** Two hands to swing the rod at 0. At 1 the near one has moved to the reel's handle, and the far one up to the grip. */
  private wind = new Spring(1, 420, 36);
  protected crank = 2.4;
  /** Seconds since something last happened, and what it was. */
  private t = 9;
  private did: Ev | "" = "";
  protected time = 0;
  private strain = 0;
  private blink = 2;
  private gaze: At = { x: 1, y: 0 };
  protected place!: Place;
  /** The arms and the rod at full power: as far back as they go with the rod's tip still in the picture. */
  private back = { arm: 2.3, rod: 2.35 };
  /** Room to lean back with a big fish over his head, from 0 to 1. */
  room = 1;

  stand(place: Place): void {
    this.place = place;
    // with little room behind him he holds his hands over his head instead
    const { angler, u } = place, arm = clamp(1.97 + (angler / u - 1.1) * 0.37, 1.97, 2.3), hand = angler - u * 0.14 + Math.cos(arm + 0.2) * u * 0.84;
    let rod = 2.35;
    while (rod > 1.3 && hand + (Math.cos(rod + 0.2) * 1.155 + Math.cos(rod + 0.5) * 1.05) * u < 6) rod -= 0.02;
    this.back = { arm, rod };
  }

  /** What each part of him is trying to do. */
  protected pose(s: Session, held: boolean): Partial<Pose> {
    const { t, did } = this, p = s.power, r = s.reel;
    switch (s.state) {
      // the further the cast, the more of his weight goes on to the back foot
      case "charge": return { sway: mix(5, -16, p), knees: mix(3, 12, p), lean: mix(0.03, -0.2, p), arm: mix(0.7, this.back.arm, p), reach: mix(64, 84, p), rod: mix(1.25, this.back.rod, p), flex: -0.08 - p * 0.16, toe: p * 0.4, tail: mix(-0.4, -0.95, p), hat: p * 0.06 };
      case "fly": {
        // the hips go first while the rod still trails, the arms whip it over, it stops, and he follows the float out
        if (t < 0.05) return { sway: 8, knees: 7, lean: 0, arm: this.back.arm - 0.1, reach: 84, rod: this.back.rod, flex: -0.75, tail: -0.9 };
        if (t < 0.15) return { sway: 17, knees: 4, lean: 0.17, arm: 0.5, reach: 84, rod: 0.8, flex: -0.5, heel: 0.35, tail: 0.1 };
        return { sway: 19, knees: 6, lean: 0.21, arm: 0, reach: 82, rod: 0.42, flex: 0, heel: 0.62, tail: 0.4 };
      }
      case "wait": {
        const keen = did === "nibble" ? Math.max(0, 1 - t / 0.7) : 0;
        return { sway: -4 + Math.sin(this.time * 0.8) * 2 + keen * 9, knees: 4 + keen * 4, lean: -0.03 + keen * 0.1, arm: -0.18, reach: 48 + keen * 10, rod: 0.52, flex: 0.05, tail: -0.55 + keen * 0.2, hat: 0 };
      }
      // something has the hook and pulls him to the edge
      case "bite": return { sway: 14, knees: 9, lean: 0.18, arm: -0.3, reach: 76, rod: 0.3, flex: 0.85, heel: 0.3, tail: 0.3 };
      case "reel": {
        const w = r!.kind.size / 3, last = Math.max(0, 1 - r!.progress / 0.25);
        // the strike: up and back, all at once
        if (did === "hooked" && t < 0.24) return { sway: -20, knees: 13, lean: -0.32, arm: 0.95, reach: 50, rod: 1.6, flex: 1, toe: 0.55, tail: -1 };
        // the fish has slipped the liquid: nothing holds him back, so he tips after it and winds in the slack
        if (!r!.inside) return { sway: 11 + last * 6, knees: 8, lean: 0.12 + last * 0.07, arm: -0.16, reach: 66, rod: held ? 0.72 : 0.55, flex: 0.12, heel: 0.35 + last * 0.2, tail: 0.15 };
        // holding, he sits back against its weight and hauls. Letting go, he gives and winds on the way down
        return held
          ? { sway: -16 - w * 5, knees: 10 + w * 7, lean: -0.2 - w * 0.13, arm: 0.45, reach: 46, rod: 1.24, flex: 0.52 + w * 0.42, toe: 0.32 + w * 0.2, tail: -1 }
          : { sway: -7 - w * 5, knees: 8 + w * 5, lean: -0.06 - w * 0.1, arm: 0.04, reach: 56, rod: 0.84, flex: 0.38 + w * 0.36, toe: 0.08, tail: -0.8 };
      }
      case "caught": case "kept": {
        const w = s.kind!.size / 3;
        // the card is gone, so he shows off what is left
        if (s.state === "kept") { if (t < 0.18) return { sway: 0, knees: -5, lean: -0.05, heel: 0.45, tail: 0.3, rod: PARKED }; }
        // one last heave, then he lets go of the rod, stretches up and takes the weight
        else if (t < 0.28) return { sway: -13, knees: 2, lean: -0.27, arm: 1.2, reach: 60, rod: 1.75, flex: 0.7, toe: 0.4, tail: -0.9 };
        else if (t < 0.6) return { sway: 0, knees: -5, lean: -0.05, heel: 0.45, tail: -0.2, rod: PARKED };
        return { sway: Math.sin(this.time * 2.2) * (1.5 + w * 4), knees: 1 + w * 15, lean: Math.sin(this.time * 2.2 + 0.7) * 0.02 * (1 + w) - 0.02, tail: w > 0.5 ? -1 : 0.1, hat: 0, rod: PARKED };
      }
      case "home": {
        // a throw starts by going the other way: down to his knees with a light fish, back under the weight of a heavy one, or straight down where there is no room for that. Then his legs do the work
        const w = s.kind!.size / 3, light = w < 0.5, room = light ? 0 : this.room, fall = clamp((t - s.t.homeTime + 0.6) / 0.45, 0, 1);
        if (t < HEAVE - 0.1) return { sway: mix(3, -13, room), knees: 20 + w * 8, lean: mix(light ? 0.16 : 0.04, -0.2, room), toe: room * 0.35, tail: -0.95, rod: PARKED };
        if (t < HEAVE + 0.45) return { sway: 13, knees: -7, lean: light ? -0.1 : 0.15, heel: 0.72, tail: 0.5, rod: PARKED };
        // he holds his breath while it hangs there, then leans out after it
        return { sway: mix(7, 17, fall), knees: mix(0, 8, fall), lean: mix(-0.07, 0.2, fall), heel: mix(0.35, 0.6, fall), tail: mix(0.1, 0.5, fall), rod: PARKED };
      }
      case "lost":
        // the line goes slack while he is pulling on it, and he sits down
        if (did === "lost") return t < 0.3 ? { sway: -24, lean: -0.42, arm: 1.5, reach: 74, rod: Math.min(1.75, this.back.rod), tail: 0.5 } : { sway: -20, lean: -0.1, arm: 0.45, reach: 62, rod: 0.74, tail: -0.1, hat: 0.16 };
        return t < 0.22 ? { knees: 0, lean: -0.1, arm: 0.1, reach: 54, rod: 0.9, tail: 0.2 } : { sway: 3, knees: 10, lean: 0.11, arm: -0.28, reach: 48, rod: 0.62, tail: -0.7, hat: 0.15 };
      default:
        // pulled too soon, there is nothing on the end to stop him
        return did === "early" && t < 0.22 ? { sway: -15, knees: 8, lean: -0.24, arm: 0.8, reach: 52, rod: 1.55, toe: 0.45, tail: -0.9 } : {};
    }
  }

  step(ms: number, s: Session, held: boolean, calm: boolean): void {
    const dt = ms / 1000, { did } = this, r = s.reel, was = this.t;
    this.t += dt;
    this.time += dt;
    const want = { ...STAND, ...this.pose(s, held) };
    for (const k of Object.keys(want) as (keyof Pose)[]) { this.at[k].to = want[k]; this.at[k].step(ms); }
    this.sit.to = s.state === "lost" && did === "lost" ? 1 : 0;
    this.lift.to = (s.state === "caught" && this.t > 0.26) || s.state === "kept" || s.state === "home" ? 1 : 0;
    if (s.state === "home") {
      // they swing at the last moment, so the fish leaves them at their fastest
      const light = s.kind!.size < 2, { t } = this, back = t < HEAVE - 0.05;
      this.arms.to = back ? mix(OVER, light ? -0.3 : mix(1.5, this.over, this.room), inOut(Math.min(1, t / 0.36))) : 1.5;
      this.tuck.to = back && !light ? this.further * (1 - this.room) : 0;
      // his feet leave the deck with it, and his hat leaves him
      if (!calm && was < HEAVE && t >= HEAVE) { this.hop.kick(light ? 3.4 : 1.8); this.lid.kick(170); this.squash.kick(3); }
    } else if (this.lift.x < 0.02) { this.arms.x = this.arms.to = OVER; this.arms.v = 0; }
    this.wind.to = s.state === "charge" || (s.state === "fly" && this.t < 0.3) ? 0 : 1;
    this.fin.to = this.at.tail.x * 1.15;
    for (const p of [this.squash, this.hop, this.lid, this.fin, this.sit, this.lift, this.arms, this.tuck, this.wind]) p.step(ms);
    // slack is wound in fast, and a loaded reel turns slowly
    const speed = s.state === "reel" && r ? (!r.inside ? 19 : held ? 13 : 8) : did === "early" && this.t < 0.5 ? 24 : 0;
    // between fights the handle comes to rest under his other hand
    this.crank += speed ? speed * dt : (Math.round((this.crank - 2.4) / (Math.PI * 2)) * Math.PI * 2 + 2.4 - this.crank) * Math.min(1, dt * 8);
    this.strain += ((s.state === "reel" && r!.inside ? this.at.flex.x : s.state === "charge" ? s.power * 0.5 : s.state === "caught" ? s.kind!.size * 0.3 : 0) - this.strain) * Math.min(1, dt * 9);
    if (calm) this.strain = 0;
    this.blink = this.blink < -0.12 ? 2 + ((this.time * 7.3) % 3) : this.blink - dt;
  }

  /** What a moment does to him before he can do anything about it. */
  on(ev: Ev, s: Session, calm: boolean): void {
    if (ev !== "land") { this.t = 0; this.did = ev; }
    const { flex, lean, sway, knees } = this.at;
    if (ev === "early") flex.kick(5);
    if (ev === "nibble") flex.kick(3);
    if (ev === "lost") flex.kick(-12);
    if (calm) return;
    if (ev === "cast") { this.squash.kick(3); lean.kick(1.5 + s.power * 2); this.lid.kick(20 * s.power); }
    if (ev === "nibble") { lean.kick(0.5); this.lid.kick(12); }
    if (ev === "bite") { lean.kick(2); sway.kick(120); this.squash.kick(3); this.lid.kick(70); }
    if (ev === "hooked") { lean.kick(-3.5); sway.kick(-160); this.lid.kick(45); }
    if (ev === "caught") this.hop.kick(2.5);
    // the splash reaches the jetty
    if (ev === "ready" && s.last?.fish) { this.lid.kick(70); knees.kick(110); }
    if (ev === "lost") { lean.kick(-3); this.lid.kick(190); this.hop.kick(2.2); }
    if (ev === "missed") { this.lid.kick(45); knees.kick(-60); }
  }

  /** The fish comes down on his hands. `heft` runs from 0 to 1. */
  catch(heft: number): void {
    this.squash.kick(-2 - heft * 4);
    this.at.knees.kick(140 + heft * 420);
    this.lid.kick(-20 - heft * 30);
    this.at.hat.kick(-1 - heft * 2);
  }

  // ── where things are, in pixels ────────────────────────────

  private spot(x: number, y: number): At { const { angler, deck, u } = this.place; return { x: angler + (x * u) / 100, y: deck + (y * u) / 100 }; }
  /** Everything above his legs. */
  private torso(): DOMMatrix {
    const { sway, knees, lean } = this.at, q = clamp(this.squash.x, 0.7, 1.3), k = this.place.u / 100, shiver = Math.sin(this.time * 41) * this.strain * 0.008;
    const sit = clamp(this.sit.x, 0, 1.04), p = this.spot(sway.x, -mix(LEG - Math.min(knees.x, LEG - 8), Math.abs(Math.sin(lean.x)) * 50 * BODY, sit) - Math.max(0, this.hop.x) * 100);
    return new DOMMatrix().translate(p.x, p.y).rotate(((lean.x + shiver) * 180) / Math.PI).scale((k * BODY) / Math.sqrt(q), k * BODY * q);
  }
  private chest(): At { return this.torso().transformPoint({ x: 10, y: -36 }); }
  /** Where his hands meet when they are off the rod: over his hat, or wherever a throw has taken them. */
  palms(): At {
    const c = this.chest(), a = this.arms.x - this.at.lean.x, r = this.place.u * (0.96 - this.tuck.x);
    return { x: c.x + Math.cos(a) * r, y: c.y - Math.sin(a) * r };
  }
  /** The rod is one curve from its butt to its tip. The harder something pulls, the more its tip follows. */
  rod(): { butt: At; hand: At; mid: At; tip: At; angle: number } {
    const { arm, reach, rod, lean, flex } = this.at, { u } = this.place, c = this.chest(), away = clamp(this.lift.x, 0, 1), h = { x: this.place.jetty + u * 0.05, y: this.place.deck - u * 0.44 };
    const shiver = Math.sin(this.time * 47) * this.strain * 0.012, a = arm.x - lean.x + shiver, angle = mix(rod.x - lean.x + shiver, PARKED, away), tip = angle - flex.x * 1.25, len = u * 2.1;
    const hand = { x: mix(c.x + (Math.cos(a) * reach.x * u) / 100, h.x, away), y: mix(c.y - (Math.sin(a) * reach.x * u) / 100, h.y, away) };
    const mid = { x: hand.x + Math.cos(angle) * len * 0.55, y: hand.y - Math.sin(angle) * len * 0.55 };
    return { butt: { x: hand.x - Math.cos(angle) * u * 0.34, y: hand.y + Math.sin(angle) * u * 0.34 }, hand, mid, tip: { x: mid.x + Math.cos(tip) * len * 0.5, y: mid.y - Math.sin(tip) * len * 0.5 }, angle };
  }

  // ── the picture ────────────────────────────────────────────

  protected dot(c: CanvasRenderingContext2D, p: At, r: number, fill: string, lw: number): void {
    c.beginPath();
    c.arc(p.x, p.y, r, 0, 7);
    c.fillStyle = fill;
    c.fill();
    if (!lw) return;
    c.strokeStyle = theme.line;
    c.lineWidth = lw;
    c.stroke();
  }

  /** The reel hangs under his grip, and its handle goes round. */
  protected reel(): { hub: At; knob: At } {
    const { hand, angle } = this.rod(), { u } = this.place, hub = { x: hand.x + Math.sin(angle) * u * 0.2, y: hand.y + Math.cos(angle) * u * 0.2 };
    return { hub, knob: { x: hub.x + Math.cos(this.crank) * u * 0.14, y: hub.y + Math.sin(this.crank) * u * 0.14 } };
  }

  /** Seconds since something last happened to him. */
  get since(): number { return this.t; }
  /** Has he put the rod down? Then it is behind whatever is in his hands. */
  get parked(): boolean { return this.lift.x > 0.6; }
  pole(c: CanvasRenderingContext2D, lw: number): void {
    const { butt, hand, mid, tip } = this.rod(), { hub, knob } = this.reel(), { u } = this.place;
    c.strokeStyle = theme.text;
    c.lineWidth = Math.max(3.5, u * 0.05);
    c.beginPath();
    c.moveTo(hub.x, hub.y);
    c.lineTo(hand.x, hand.y);
    c.moveTo(butt.x, butt.y);
    c.lineTo(hand.x, hand.y);
    c.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y);
    c.stroke();
    c.beginPath();
    c.moveTo(hub.x, hub.y);
    c.lineTo(knob.x, knob.y);
    c.lineWidth = lw * 1.4;
    c.stroke();
    this.dot(c, hub, u * 0.095, theme.hat, lw);
    this.dot(c, knob, u * 0.038, theme.fish, lw);
  }

  /** What he has on his head. */
  protected hat(at: DOMMatrix, put: Put): void { put(ANGLER.hat, at, theme.hat); put(ANGLER.brim, at, theme.hat); }

  /** `look` is what he has his eye on. `wide` is how far to each side his hands hold a fish, and `off` how far he has to reach over for it. */
  draw(c: CanvasRenderingContext2D, s: Session, look: At, lw: number, wide = 0, off = 0): void {
    const { u } = this.place, k = u / 100, m = this.torso(), rod = this.rod(), up = clamp((this.lift.x - 0.45) / 0.55, 0, 1), sit = clamp(this.sit.x, 0, 1), { heel, toe } = this.at;
    const put: Put = (d, at, fill, w = lw) => { const p = new Path2D(); p.addPath(new Path2D(d), at); c.fillStyle = fill; c.fill(p); if (w) { c.strokeStyle = theme.line; c.lineWidth = w; c.stroke(p); } };
    /** A limb is a hose. It bends at the elbow or the knee by as much as it is longer than the gap it crosses. */
    const limb = (a: At, b: At, long: number, side: number, thick: number, floor = Infinity) => {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, out = (side * 0.8 * Math.sqrt(Math.max(0, (long * k) ** 2 - d * d))) / d;
      const p = new Path2D();
      p.moveTo(a.x, a.y);
      p.quadraticCurveTo((a.x + b.x) / 2 - dy * out, Math.min(floor, (a.y + b.y) / 2 + dx * out), b.x, b.y);
      for (const [colour, w] of [[theme.line, thick * k + lw * 2], [theme.body, thick * k]] as const) { c.strokeStyle = colour; c.lineWidth = w; c.stroke(p); }
    };

    // the tail props him up when he hauls and holds him level when he leans out
    const root = m.transformPoint({ x: -44, y: -24 }), down = -Math.asin(clamp((this.place.deck - root.y - 5 * k) / (u * 0.44), 0.05, 0.98));
    const base = Math.max(this.at.tail.x, down), end = Math.max(this.fin.x, down * 1.25);
    const floor = (this.place.deck - lw - root.y) / (k * BODY);
    put(bend(ANGLER.tail, (x, y) => { const a = mix(base, end, clamp(-x / 56, 0, 1)), [cos, sin] = [Math.cos(a), Math.sin(a)]; return [x * cos - y * sin, Math.min(floor, x * sin + y * cos)]; }), new DOMMatrix().translate(root.x, root.y).scale(k * BODY), theme.body);

    const air = -Math.max(0, this.hop.x) * 100, soles = [
      { x: mix(FEET[1], 52, sit), turn: -mix(toe.x, 1.15, sit), about: -11, hip: 24 },
      { x: mix(FEET[0], 36, sit), turn: mix(heel.x, -1.05, sit), about: sit > 0.5 ? -11 : 20, hip: -22 },
    ].map(({ x, turn, about, hip }) => {
      const p = this.spot(x, air), at = new DOMMatrix().translate(p.x, p.y).scale(k).translate(about, 0).rotate((turn * 180) / Math.PI).translate(-about, 0);
      return { at, ankle: at.transformPoint({ x: -1, y: -15 }), hip: m.transformPoint({ x: hip, y: -9 }) };
    });
    // in a deep squat a knee stops at the deck
    for (const f of soles) { limb(f.hip, f.ankle, 38, -1, 15, this.place.deck - 8 * k); put(ANGLER.boot, f.at, theme.hat); }

    // both hands swing the rod, then one winds while the other holds, and a fish takes both again
    const palms = this.palms(), over = (side: number) => ({ x: palms.x + off + side * wide, y: palms.y });
    const to = (a: At, b: At, t: number) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
    const wind = clamp(this.wind.x, 0, 1), far = to(to(rod.butt, rod.hand, wind), over(1), up), near = to(to(rod.hand, this.reel().knob, wind), over(-1), up), grip = u * 0.085;
    const holding = () => { if (!this.parked) this.pole(c, lw); this.dot(c, far, grip, theme.fish, lw); };
    limb(m.transformPoint({ x: 40, y: -34 }), far, 64, 1, 13);
    // on the way back the rod goes behind his head, so his face stays in sight
    if (wind < 0.5) holding();

    put(ANGLER.body, m, theme.body);
    const face = m.transformPoint({ x: 14, y: -70 }), d = Math.hypot(look.x - face.x, look.y - face.y) || 1;
    this.gaze.x += ((look.x - face.x) / d - this.gaze.x) * 0.16;
    this.gaze.y += ((look.y - face.y) / d - this.gaze.y) * 0.16;
    const shut = (this.blink < 0 && this.t > 1 && (s.state === "ready" || s.state === "wait")) || (s.state === "lost" && this.t > 0.3 && this.t < 1.3), squint = clamp(this.strain * 0.55, 0, 0.6);
    for (const x of [2, 32]) {
      const e = m.transformPoint({ x: x + this.gaze.x * 7, y: -72 + this.gaze.y * 7 }), r = u * 0.052;
      c.beginPath();
      if (shut) { c.moveTo(e.x - r, e.y); c.lineTo(e.x + r, e.y); c.strokeStyle = theme.line; c.lineWidth = lw * 1.3; c.stroke(); } else { c.ellipse(e.x, e.y, r, r * (1 - squint), this.at.lean.x, 0, 7); c.fillStyle = theme.line; c.fill(); }
    }
    put(ANGLER.moustache, m.translate(20, -42).rotate(this.at.hat.x * 30).translate(-20, 42), theme.hat, 0);
    const cap = m.translate(0, -100 - Math.max(0, this.lid.x)).rotate(this.at.hat.x * 57 - Math.max(0, this.lid.x) * 0.4).translate(0, 100);
    this.hat(cap, put);

    if (wind >= 0.5) holding();
    const shoulder = m.transformPoint({ x: -14, y: -25 });
    limb(shoulder, near, 68, mix(-1, 1, wind), 13);
    // the arm grows out of him, so there is no line where it starts
    this.dot(c, shoulder, 6.5 * k + lw + 0.7, theme.body, 0);
    this.dot(c, near, grip, theme.fish, lw);
  }
}
