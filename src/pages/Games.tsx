import ScrumArt from "../articles/double-ended-tower-defence/Art";
import FishingArt from "../articles/fishing-minigame/Art";
import AbyssArt from "../components/fishman/AbyssArt";
import { Pour, Stage } from "../components/Liquid";
import { Fight } from "../components/TileArt";
import TowerArt from "../components/TowerArt";
import { usePageMeta } from "../lib/meta";

/** Steven's games: what each one is, a way to play it and a way to read about it. */
export default function Games() {
  usePageMeta("Games", "Five games I've built, SQUAD, FISH MAN, FISH MAN ABYSS, SCRUM and a JRPG demo. All five open in the browser on a phone or a laptop, with nothing to install.");
  return (
    <Stage className="page squad games">
      <section className="panel intro" data-pour>
        <h1 className="h1">Games</h1>
        <p className="lede">All five open in the browser on a phone or a laptop, with nothing to install.</p>
      </section>
      <section className="panel squad-hero" data-pour>
        <div>
          <h2 className="h1">SQUAD</h2>
          <p className="lede">A two-player grid battler I'm building in Godot, inspired by classic puzzle battle games I used to play with my wife.</p>
          <div className="acts"><Pour href="https://squad.stevenstills.com" ext primary>Play SQUAD</Pour><Pour to="/squad">How it works</Pour></div>
        </div>
      </section>
      <div className="panel dark sq-pic" data-pour><Fight /></div>
      <section className="panel squad-hero" data-pour>
        <div>
          <h2 className="h1">FISH MAN</h2>
          <p className="lede">A fishing game with one button, eight casts a trip and ten fish to catch.</p>
          <div className="acts"><Pour href="https://fishman.stevenstills.com" ext primary>Play FISH MAN</Pour><Pour to="/fishing-minigame">How to build one</Pour></div>
        </div>
      </section>
      <div className="panel dark sq-pic" data-pour><FishingArt /></div>
      <section className="panel squad-hero" data-pour>
        <div>
          <h2 className="h1">FISH MAN ABYSS</h2>
          <p className="lede">The sequel, with thirty kilometres of line and twenty creatures to catch.</p>
          <div className="acts"><Pour href="https://fishman.stevenstills.com/abyss/" ext primary>Play FISH MAN ABYSS</Pour><Pour to="/scaling-a-game">How to scale one up</Pour></div>
        </div>
      </section>
      <div className="panel dark sq-pic" data-pour><AbyssArt /></div>
      <section className="panel squad-hero" data-pour>
        <div>
          <h2 className="h1">SCRUM</h2>
          <p className="lede">Rugby as a tower defence, played from both ends. Build in your half while your runners go for their try line.</p>
          <div className="acts"><Pour href="https://scrum.stevenstills.com" ext primary>Play SCRUM</Pour><Pour to="/double-ended-tower-defence">How to build one</Pour></div>
        </div>
      </section>
      <div className="panel dark sq-pic" data-pour><ScrumArt /></div>
      <section className="panel squad-hero" data-pour>
        <div>
          <h2 className="h1">JRPG demo</h2>
          <p className="lede">Four heroes climb a turning tower through three turn-based fights. Watch each enemy wind up, then dodge or parry.</p>
          <div className="acts"><Pour href="/jrpg/" ext primary>Play the demo</Pour></div>
        </div>
      </section>
      <div className="panel dark sq-pic" data-pour><TowerArt /></div>
    </Stage>
  );
}
