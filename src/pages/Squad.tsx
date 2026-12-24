import { Link } from "react-router-dom";
import { Section, Wide } from "../components/Article";
import { Pour, Stage } from "../components/Liquid";
import Foes from "../components/squad/Foes";
import { Paints } from "../components/squad/Parts";
import Practice from "../components/squad/Practice";
import { ARMY, HEALTH } from "../components/squad/rules";
import Sizes from "../components/squad/Sizes";
import { Fight } from "../components/TileArt";
import { usePageMeta } from "../lib/meta";

const DEMO = "https://squad.stevenstills.com";

/** SQUAD, Steven's grid battler: what it is, how a turn goes, the units and the fights. */
export default function Squad() {
  usePageMeta("SQUAD", "A two-player grid battler I'm building in Godot, inspired by classic puzzle battle games I used to play with my wife.");
  return (
    <Stage className="page squad">
      <Paints />
      <section className="panel squad-hero" data-pour>
        <div>
          <p className="small">My games</p>
          <h1 className="h1">SQUAD</h1>
          <p className="lede">A two-player grid battler I'm building in Godot, inspired by classic puzzle battle games I used to play with my wife.</p>
          <div className="acts">
            <Pour href={DEMO} ext primary>Play SQUAD</Pour>
            <Pour to="/game-mechanics">How I built it</Pour>
          </div>
        </div>
      </section>

      <div className="panel dark sq-pic" data-pour><Fight /></div>

      <article className="panel ar-body" data-pour>
        <Section title="What SQUAD is" />
        <p>SQUAD is a battle game where you take turns, and the name is short for Squares Queue Up And Destroy. In a normal duel each side has {HEALTH} points of health and an army of circles, squares and triangles, which the game calls units, and you win by getting the other side's health down to nothing first. You can play against the computer or with someone else on the same screen.</p>

        <Section title="How to take a turn" />
        <p>You get up to three moves a turn, and a move is picking up the unit at the back of one row, the end away from the enemy, and putting it down at the back of another. Three of the same shape one behind the other start an attack, which counts down for two or three turns, getting stronger each turn, and then fires. Three next to each other, one in each row, build a wall to block what's coming. Attacks of the same shape that fire on the same turn link up and hit harder.</p>
        <p>Try an attack, a wall, a link and an elite (a bigger unit, two spaces long) on this small board.</p>
        <Wide><Practice /></Wide>

        <Section title="How the three sizes of unit compare" />
        <p>Units come in three sizes: a basic takes up one space, an elite two and a mega four. An elite won't attack until it has two basics of its own shape behind it, and a mega needs four. Three basic circles do {ARMY.basic[0][1]} points of damage after two turns, and one mega does {ARMY.mega[0][1]} after five, enough to finish a duel twice over. Move the slider to watch each size fill up and fire.</p>
        <Wide><Sizes /></Wide>

        <Section title="Who you fight" />
        <p>There are seven fights: a tutorial, a duel, four bosses (one big enemy each) and the Demon King's army. You fight the Giant and Mother Shipton with one army, the Colossus and the Hydra with two and the Demon King with four. A friend can play one of the extra armies and the computer plays the rest. Pick any fight below to see who's in it.</p>
        <Wide><Foes /></Wide>

        <Section title="How I made it" />
        <p>Since May I've built this game several times over, and at the start of November I pared it back to squares so I could get the fights right before any art went in. The circles and triangles came later, and I've kept all the shapes simple because a well animated simple shape beats a poorly animated complex shape.</p>
        <p>I build SQUAD in Godot, a free tool for making games, and in December I rebuilt it for the browser as well, so it opens on a phone or a laptop with nothing to install. I've also written about <Link to="/game-mechanics">building game mechanics that scale well</Link>, using SQUAD as the example.</p>
      </article>
    </Stage>
  );
}
