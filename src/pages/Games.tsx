import FishingArt from "../articles/fishing-minigame/Art";
import { Pour, Stage } from "../components/Liquid";
import { Fight } from "../components/TileArt";
import { usePageMeta } from "../lib/meta";

/** Both of Steven's games: what each one is, a way to play it and a way to read about it. */
export default function Games() {
  usePageMeta("Games", "Two games I've built, SQUAD and FISH MAN. Both games open in the browser on a phone or a laptop, with nothing to install.");
  return (
    <Stage className="page squad games">
      <section className="panel intro" data-pour>
        <h1 className="h1">Games</h1>
        <p className="lede">Both games open in the browser on a phone or a laptop, with nothing to install.</p>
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
    </Stage>
  );
}
