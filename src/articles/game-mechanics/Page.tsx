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
const duel = data.steps[1].lost, demons = data.steps[4].lost, lands = data.warnings[data.warning - 1];

export default function GameMechanics() {
  return (
    <Article slug="game-mechanics">
      <Paints />
      <p><a href="/squad">SQUAD</a> is two armies of circles, squares and triangles, called units, on facing boards. Three of the same shape one behind the other start an attack, three side by side build a wall, and you lose when your health runs out.</p>
      <p>A duel is one army against one, and I wanted bigger fights to be like playing on a normal grid but with another player on top, so each army brings its own rows, health and moves. The last fight has four of them against the Demon King's.</p>

      <Section title="How to communicate complex mechanics" />
      <p>SQUAD had too much text on the screen, too much info not needed, and this is a game, not a book. Written out, every unit's health, damage and turns to fire would come to nearly 200 numbers in a duel and nearly 900 in the last fight. Now only an attack has numbers, for its power so far and its turns left, on a tube that fills until it fires, leaving about 40 in a typical turn of the last fight.</p>
      <p>See how quickly you can find the next attack both ways, with one army and with four.</p>
      <Wide><Find /></Wide>

      <Section title="How to scale threat" />
      <p>By threat I mean how likely a fight is to beat you. An early version of the last fight reused the numbers from two-army fights, and a computer playing your side lost all 40 tests. My hard and fast rule is that each of your armies has {data.health} points of health and a boss, a single big enemy, has 100 for each army it faces. Demons hit about a quarter as hard as your units. In {fmt(data.fights)} simulated tries at each fight,<Fn n={1} /> your side loses {duel}% of its duels and {demons}% of its fights with the demons.</p>
      <Wide><Fights /></Wide>
      <p>Threat also depends on how often big hits land, and the first boss, the Giant, counts down five turns before a boulder that would knock you out twice over. Your side loses {lands}% of those fights. With a one-turn countdown it would lose {data.warnings[0]}%, because boulders would land more than twice as often.</p>
      <Wide><Notice /></Wide>

      <Section title="How to create AI behaviour" />
      <p>The AI in SQUAD is the computer player, and I only had to build one. It plays as your opponent, the armies beside you and the demons, scoring every move it can make and playing the highest. Starting an attack scores {data.scores.attack} points and building a wall {data.scores.wall}, though the demons get nothing for a wall and come straight at you. Try your own scores and see which move it picks.</p>
      <Wide><Scores /></Wide>
      <p>I also had to make it worse, because at its best it beat your side in {data.random[0]}% of duels. Picking one move in ten at random brings that down to {data.random[data.usual.random]}%.</p>
      <Wide><Mistakes /></Wide>

      <Section title="How to script a boss fight" />
      <p>A boss has its own short list of moves, never more than four at a time, and every strike is shown to you before it lands, so the fights stay fair. The Giant picks at random between walking, throwing its boulder, calling sheep to shield it and breaking your walls, if one stands in front of it.</p>
      <Wide><Giant /></Wide>
      <p>The Hydra, a boss for two armies, has its own version of all four, and every head you cut off grows back as two, each with just over half its health, until there are eight.</p>
      <Wide><Hydra /></Wide>

      <Section title="How to animate a hit" />
      <p>An attack crosses to the other board, and it's important to give these animations weight for the game to feel grounded. A unit leans back before it jumps, then freezes as it lands and shoves whatever it hits. The freeze, shove, shake and splash all come from the damage, so every attack can use them. Small hits barely shake the screen, because the last fight has about eight a turn and shaking can make people feel sick.<Fn n={2} /> Change the damage and try the same hit three ways.</p>
      <Wide><Hit /></Wide>

      <Section title="How to choose colours" />
      <p>For a while everything but the orange attacks was grey, which looked bland, so the rest is now blue, opposite orange on the colour wheel. I took reference for four more themes from a game that balances colour perfectly for impact, Chants of Sennaar.<Fn n={3} /> Each keeps its strongest colour for your attacks and health, and it covers 3% to 4% of a laptop screen in a duel and in the last fight.</p>
      <Wide><Themes /></Wide>

      <Section title="How to cater for colour blindness" />
      <p>In November the units were all squares, and the blue and indigo ones looked nearly the same to someone who is red-green colour blind, as about 8% of men of European descent are.<Fn n={4} /> I moved the colours further apart and gave each a small mark, and later each kind got its own shape and shade. On a phone in the last fight a unit is 16 pixels wide, and that mark would be about 5.</p>
      <Wide><Since /></Wide>
      <p>Microsoft's Xbox guidelines say not to rely on colour alone,<Fn n={5} /> and in SQUAD you can spot an attack by its tube and angry face.<Fn n={6} /></p>
      <Wide><Warning /></Wide>
      <p>To check any game, take a screenshot of its busiest moment, turn it grey and see if you can still tell what's about to hit you.</p>

      <Footnotes notes={[
        <>My own simulation with SQUAD's rules: {fmt(data.fights)} fights with each enemy, the computer in every seat and your side making 5% of its moves at random, without looking at what's about to hit it. The 1 v boss step is the Giant and the 2 v boss step is the Colossus. The tutorial's enemy plays from a script and only the right move counts, so nobody can lose it. The counts of numbers and small hits come from the same rules. The 40 tests were of the Godot version, on 5 December 2026, with a computer playing all four armies.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-117-visual-distractions-motion" {...ext}>117 on motion</a>, updated 7 December 2026.</>,
        <>Rundisc, <a href="https://store.steampowered.com/app/1931770/Chants_of_Sennaar/" {...ext}>Chants of Sennaar</a>, 2023. Its art director, Julien Moya, <a href="https://www.gamedeveloper.com/design/deep-dive-the-visual-tapestry-of-i-chants-of-sennaar-i-" {...ext}>describes the look</a> as plain models in bright, bold colours. The 3% to 4% is my own measurement, from 464 pictures of simulated fights in all five themes.</>,
        <>Jennifer Birch, <a href="https://doi.org/10.1364/josaa.29.000313" {...ext}>Worldwide prevalence of red-green color deficiency</a>, Journal of the Optical Society of America A, March 2012. The same paper gives about 0.4% for women of European descent and 4 to 6.5% for Chinese and Japanese men.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues" {...ext}>103 on additional cues</a>, updated 7 December 2026.</>,
        <>The colour-blind versions come from Gustavo Machado, Manuel Oliveira and Leandro Fernandes, <a href="https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html" {...ext}>A Physiologically-based Model for Simulation of Color Vision Deficiency</a>, 2009, at its strongest setting for eyes without green cones. Milder colour blindness mixes colours up less. The red and the green here are ones I picked because they merge completely.</>,
      ]} />
    </Article>
  );
}
