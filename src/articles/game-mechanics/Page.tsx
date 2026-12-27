import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { Paints } from "../../components/squad/Parts";
import { fmt } from "../../lib/format";
import { Mistakes, Notice, Scores } from "./Computer";
import { Fights, Hit, Hydra, Since, Warning } from "./Figures";
import Find from "./Find";
import Giant from "./Giant";
import Themes from "./Themes";
import data from "./data.json";

const ext = { target: "_blank", rel: "noopener" };
const lands = data.warnings[data.warning - 1];

export default function GameMechanics() {
  return (
    <Article slug="game-mechanics">
      <Paints />
      <p>I wanted the bigger fights in <a href="/squad">SQUAD</a> to be like playing on a normal grid but with another player on top, so every army brings its own rows, health and moves. By the last fight that's four of yours against the Demon King's.</p>
      <p>In case you haven't played it, SQUAD is a grid battler, a turn-based game where you line units up on a board. Three of the same shape one behind the other start an attack and three side by side build a wall. You lose when your health runs out.</p>

      <Section title="How to communicate complex mechanics" />
      <p>SQUAD had too much text on the screen, too much info not needed. This is a game, not a book. As a programmer I see every unit's health, damage and turns to fire, which is nearly 200 numbers in a duel and nearly 900 in the last fight. The player only gets numbers on an attack, for how strong it is so far and how many turns are left. That's about 40 of them in a typical turn of the last fight. Press Start below, then pick the column that will hit you first.</p>
      <Wide><Find /></Wide>

      <Section title="How to scale threat" />
      <p>Threat here means how likely you are to lose the fight. An early version of the last fight reused the numbers from two-army fights and a bot (a computer player) lost all 40 tests on your side of the board. Now each of your armies has {data.health} points of health and a boss has twice that, 100, for every army it faces, because I wanted boss fights to last twice as long as duels. I ran each fight {fmt(data.fights)} times<Fn n={1} /> to check that every one is harder than the last. You can play any of them by pressing its picture.</p>
      <Wide><Fights /></Wide>
      <p>The Giant is the first boss and one hit from its boulder is more than enough to beat you. I telegraph it with a five-turn countdown, so you can see the attack coming and do something about it. With only one turn of warning your side would lose {data.warnings[0]}% of those fights instead of {lands}%, because boulders would land more than twice as often.</p>
      <Wide><Notice /></Wide>

      <Section title="How to create AI behaviour" />
      <p>I only had to build one AI, which plays your opponent, the armies beside you and the demons. It scores every move it can make, then plays the highest. That's called utility AI. I gave the demons nothing for building a wall, so they come straight at you. Try your own scores to see which move it picks.</p>
      <Wide><Scores /></Wide>
      <p>At its best the AI beats your side in {data.random[0]}% of duels. I have it pick one move in ten at random, which brings that down to {data.random[data.usual.random]}%.</p>
      <Wide><Mistakes /></Wide>

      <Section title="How to script a boss fight" />
      <p>Bosses don't follow the normal rules of the board. To keep them fair, I gave them four moves at most and telegraphed every strike. The Giant picks each move at random, though it only goes for your walls when one stands in front of it.</p>
      <Wide><Giant /></Wide>
      <p>I built the Hydra for two armies, with its own version of all four of the Giant's moves. When you cut off a head, two grow back with just over half its health each, until there are eight. That means every cut leaves you more health to get through. Press a head below to cut it off and watch its health run into the next two.</p>
      <Wide><Hydra /></Wide>

      <Section title="How to animate a hit" />
      <p>When an attack crosses to the other board, it's important to give the animation weight for the game to feel grounded. I set all of it from the damage. A bigger hit freezes the game for longer (that's hit stop), shoves harder and shakes and splashes more. Small hits barely shake the screen, because the last fight has about eight a turn and shaking can make people feel sick.<Fn n={2} /> Change the damage below, add each effect in order and press the scene to play it again.</p>
      <Wide><Hit /></Wide>

      <Section title="How to choose colours" />
      <p>For a while everything but the orange attacks was grey. I didn't want the orange to lose its impact, but the rest of the game looked bland. Blue sits opposite orange on the colour wheel, which makes the two complementary colours, so everything else went blue. Then I took my reference for four more themes from Chants of Sennaar,<Fn n={3} /> a game that balances colour perfectly for impact. In each theme I keep the strongest colour for your attacks and health, so it only covers 3% to 4% of a laptop screen, in a duel or in the last fight.</p>
      <Wide><Themes /></Wide>

      <Section title="How to cater for colour blindness" />
      <p>In my first version you could only tell the units apart by colour. The blue and indigo ones looked nearly the same to someone with red-green colour blindness, which about 8% of men of European descent have.<Fn n={4} /> I moved the colours further apart and gave each a small mark, but on a phone in the last fight that mark would be about 5 pixels wide. So I gave each kind its own shape, which is about 16 pixels wide on the same phone.</p>
      <Wide><Since /></Wide>
      <p>Microsoft's Xbox guidelines say not to rely on colour alone,<Fn n={5} /> so in SQUAD an attack changes shape as well as colour.<Fn n={6} /> Press any column below to move the attack there.</p>
      <Wide><Warning /></Wide>
      <p>To check any game, take a screenshot of its busiest moment, turn it grey and see if you can still tell what's about to hit you.</p>

      <Footnotes notes={[
        <>My own simulation with SQUAD's rules: {fmt(data.fights)} fights with each enemy, the AI in every seat and your side making 5% of its moves at random, without looking at what's about to hit it. The 1 v boss step is the Giant and the 2 v boss step is the Colossus. The tutorial's enemy plays from a script and only the right move counts, so nobody can lose it. The counts of numbers and small hits come from the same rules. The 40 tests were of the Godot version, with a bot playing all four armies.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-117-visual-distractions-motion" {...ext}>117 on motion</a>.</>,
        <>Rundisc, <a href="https://store.steampowered.com/app/1931770/Chants_of_Sennaar/" {...ext}>Chants of Sennaar</a>, 2023. Its art director, Julien Moya, <a href="https://www.gamedeveloper.com/design/deep-dive-the-visual-tapestry-of-i-chants-of-sennaar-i-" {...ext}>describes the look</a> as plain models in bright, bold colours. The 3% to 4% is my own measurement, from 464 pictures of simulated fights in all five themes.</>,
        <>Jennifer Birch, <a href="https://doi.org/10.1364/josaa.29.000313" {...ext}>Worldwide prevalence of red-green color deficiency</a>, Journal of the Optical Society of America A, March 2012. The same paper gives about 0.4% for women of European descent and 4 to 6.5% for Chinese and Japanese men.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues" {...ext}>103 on additional cues</a>.</>,
        <>The colour-blind versions come from Gustavo Machado, Manuel Oliveira and Leandro Fernandes, <a href="https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html" {...ext}>A Physiologically-based Model for Simulation of Color Vision Deficiency</a>, 2009, at its strongest setting for eyes without green cones. Milder colour blindness mixes colours up less. The red and the green here are ones I picked because they merge completely.</>,
      ]} />
    </Article>
  );
}
