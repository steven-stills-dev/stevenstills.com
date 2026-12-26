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
      <p>In case you haven't played it: three of the same shape one behind the other start an attack and three side by side build a wall. You lose when your health runs out.</p>

      <Section title="How to communicate complex mechanics" />
      <p>SQUAD had too much text on the screen, too much info not needed. This is a game, not a book. As a programmer I see every unit's health, damage and turns to fire, nearly 200 numbers in a duel and nearly 900 in the last fight. I only give the player numbers on an attack: how strong it is so far and how many turns are left. That leaves about 40 of them in a typical turn of the last fight. Press Start below, then pick the column that will hit you first.</p>
      <Wide><Find /></Wide>

      <Section title="How to scale threat" />
      <p>By threat I mean how likely a fight is to beat you. An early version of the last fight reused the numbers from two-army fights, so a computer playing your side lost all 40 tests. Now I have a hard and fast rule: each of your armies has {data.health} points of health while a boss has 100 for every army it faces, because I wanted boss fights to last twice as long as duels. I ran each fight {fmt(data.fights)} times<Fn n={1} /> to check that every one is harder than the last. You can play any of them by pressing its picture.</p>
      <Wide><Fights /></Wide>
      <p>I gave the Giant, the first boss, a five-turn countdown before a boulder that would knock you out twice over. With only one turn of warning your side would lose {data.warnings[0]}% of those fights instead of {lands}%, because boulders would land more than twice as often.</p>
      <Wide><Notice /></Wide>

      <Section title="How to create AI behaviour" />
      <p>I only had to build one AI, a computer player that plays your opponent, the armies beside you and the demons. It scores every move it can make, then plays the highest. I gave the demons nothing for building a wall, so they come straight at you. Try your own scores to see which move it picks.</p>
      <Wide><Scores /></Wide>
      <p>I also had to make it worse, because at its best it beat your side in {data.random[0]}% of duels. Picking one move in ten at random brings that down to {data.random[data.usual.random]}%.</p>
      <Wide><Mistakes /></Wide>

      <Section title="How to script a boss fight" />
      <p>Bosses break the normal rules of the board, so I kept them fair another way: never more than four moves each, with every strike shown to you before it lands. The Giant picks each move at random, though it only goes for your walls when one stands in front of it.</p>
      <Wide><Giant /></Wide>
      <p>I built the Hydra for two armies, with its own version of all four moves. Each of the two heads that grow back has just over half the health of the one you cut off, so every cut leaves you more to get through, until there are eight. Press a head below to cut it off and watch its health run into the next two.</p>
      <Wide><Hydra /></Wide>

      <Section title="How to animate a hit" />
      <p>When an attack crosses to the other board, it's important to give the animation weight for the game to feel grounded. Mine gets all of its weight from one number, the damage, which sets how long it freezes, how hard it shoves and how much it shakes and splashes. Small hits barely shake the screen, because the last fight has about eight a turn and shaking can make people feel sick.<Fn n={2} /> Change the damage below, add each effect in order and press the scene to play it again.</p>
      <Wide><Hit /></Wide>

      <Section title="How to choose colours" />
      <p>For a while everything but the orange attacks was grey. I didn't want the orange to lose its impact, but the rest of the game looked bland, so everything else went blue, opposite orange on the colour wheel. Then I took my reference for four more themes from Chants of Sennaar,<Fn n={3} /> a game that balances colour perfectly for impact. Each theme keeps its strongest colour for your attacks and health, so it only covers 3% to 4% of a laptop screen, in a duel or in the last fight.</p>
      <Wide><Themes /></Wide>

      <Section title="How to cater for colour blindness" />
      <p>In my first version only colour told the units apart, so the blue and indigo ones looked nearly the same to someone with red-green colour blindness, which about 8% of men of European descent have.<Fn n={4} /> I moved the colours further apart and gave each a small mark. On a phone in the last fight that mark would be about 5 pixels wide, while the shape each kind has now gets the full 16.</p>
      <Wide><Since /></Wide>
      <p>Microsoft's Xbox guidelines say not to rely on colour alone,<Fn n={5} /> so in SQUAD an attack changes shape as well as colour.<Fn n={6} /> Press any column below to move the attack there.</p>
      <Wide><Warning /></Wide>
      <p>To check any game, take a screenshot of its busiest moment, turn it grey and see if you can still tell what's about to hit you.</p>

      <Footnotes notes={[
        <>My own simulation with SQUAD's rules: {fmt(data.fights)} fights with each enemy, the computer in every seat and your side making 5% of its moves at random, without looking at what's about to hit it. The 1 v boss step is the Giant and the 2 v boss step is the Colossus. The tutorial's enemy plays from a script and only the right move counts, so nobody can lose it. The counts of numbers and small hits come from the same rules. The 40 tests were of the Godot version, with a computer playing all four armies.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-117-visual-distractions-motion" {...ext}>117 on motion</a>.</>,
        <>Rundisc, <a href="https://store.steampowered.com/app/1931770/Chants_of_Sennaar/" {...ext}>Chants of Sennaar</a>, 2023. Its art director, Julien Moya, <a href="https://www.gamedeveloper.com/design/deep-dive-the-visual-tapestry-of-i-chants-of-sennaar-i-" {...ext}>describes the look</a> as plain models in bright, bold colours. The 3% to 4% is my own measurement, from 464 pictures of simulated fights in all five themes.</>,
        <>Jennifer Birch, <a href="https://doi.org/10.1364/josaa.29.000313" {...ext}>Worldwide prevalence of red-green color deficiency</a>, Journal of the Optical Society of America A, March 2012. The same paper gives about 0.4% for women of European descent and 4 to 6.5% for Chinese and Japanese men.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues" {...ext}>103 on additional cues</a>.</>,
        <>The colour-blind versions come from Gustavo Machado, Manuel Oliveira and Leandro Fernandes, <a href="https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html" {...ext}>A Physiologically-based Model for Simulation of Color Vision Deficiency</a>, 2009, at its strongest setting for eyes without green cones. Milder colour blindness mixes colours up less. The red and the green here are ones I picked because they merge completely.</>,
      ]} />
    </Article>
  );
}
