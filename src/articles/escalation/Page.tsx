import { Article, Section, Wide, Fn, Footnotes } from "../../components/Article";
import { fmt } from "../../lib/format";
import { Climb, Hit, Hydra, Rests, Warning } from "./Figures";
import { DAMAGE } from "./hit";
import data from "./data.json";

const ext = { target: "_blank", rel: "noopener" };
const r = data.rungs;

export default function Escalation() {
  return (
    <Article slug="escalation">
      <p><a href="https://squad.stevenstills.com" {...ext}>SQUAD</a>, the game I've been building since May, came from the puzzle battle games my wife and I used to play. It's little shapes that line up in threes and throw themselves at the other side, so Nintendo has nothing to worry about. The hard part is getting someone from the first fight to the last, because the same fight twice is dull and too big a jump is where people put the controller down.</p>
      <p>That climb is called escalation, from a one-on-one duel to a super boss, an enemy so big it takes two of you. SQUAD is my example because it's the one I can take the back off. Some people never get to start: in a 2020 survey for the charity Scope, two in five disabled gamers had bought a game in the past year that poor accessibility stopped them playing.<Fn n={1} /></p>

      <Section title="Each fight adds one new idea" />
      <p>The first of SQUAD's nine fights teaches one mechanic, or rule: three of a kind in a row make an attack. Walls arrive in the third and the first boss in the sixth, never two ideas at once. Nintendo does the same with more money: Koichi Hayashida, who directed Super Mario 3D Land, describes a level as a trick you learn, use somewhere harder, see turned on its head and then show off.<Fn n={2} /></p>
      <p>The computer you fight wakes up as you climb: {r[0].random}% of its moves are random in the first duel and {r[4].random ? `${r[4].random}%` : "none"} in the fifth.</p>
      <p>Borrowing tricks like these for things that aren't games is called gamification, and the best one is the row of steps below, which shows how far you've come and what's coming. Each step's height is the share of fights a careful computer player lost there, so trust the shape more than the numbers.<Fn n={3} /></p>
      <Wide><Climb /></Wide>

      <Section title="The threat shows itself before it lands" />
      <p>The first boss can hurl a boulder worth {data.boulder} points of damage, and in that fight {data.health} points would finish you. Out of nowhere that's a rotten way to lose, so it counts down in the open for {data.warning} turns, giving you up to {data.warning * data.moves} moves to block it. The wait is where the tension comes from, so a longer warning is scarier and fairer at once.</p>
      <p>That only works if you can read it, and about 8% of men of European descent have trouble telling red from green.<Fn n={4} /> Microsoft's Xbox guidelines say no cue should depend on colour alone,<Fn n={5} /> so take the colour out of these three warnings and see which still work.</p>
      <Wide><Warning /></Wide>
      <p>The spikes and the number survive, but only the number tells you how long you've got.</p>

      <Section title="The big effects wait for the big hits" />
      <Wide><Hit /></Wide>
      <p>All three buttons do the same {DAMAGE} points of damage, and "Number only" is how a spreadsheet would tell you about it. Press "Movement" and the small square leans back before it jumps, which is your warning, and the shove gives it weight. Press "Everything" for the payoff: the game stops for 0.08 seconds, then the screen shakes and up goes a splash of drops, which is all a particle effect is. I defy you to press it only once.</p>
      <p>Game designers call this juice, or "maximum output for minimum input" as Martin Jonasson put it in 2012.<Fn n={6} /> It's cheap enough to pour over everything, but a first duel that shakes at every tap leaves the last boss nowhere to go. In SQUAD the smallest hit throws {data.drops.least} drops and breaking a boss throws {data.drops.most}. The movement climbs too: a small attack leans back for 0.17 seconds before it goes and a boss for 0.3 seconds, so you can feel the size of it coming.</p>
      <p>Shake makes some people feel sick, so it needs an off switch.<Fn n={5} k="b" /> Try it: the lean, the shove and the number still tell you what happened.</p>

      <Section title="The rests get shorter and a second player joins" />
      <p>Valve's zombie game Left 4 Dead estimates how rattled each player is and, soon after they peak, leaves them mostly alone for 30 to 45 seconds, because constant fighting wears people out.<Fn n={7} /> The rests have to stay, but they can shrink: my first boss has no attack on the way for {r[5].quiet}% of your turns, and the last for {r[8].quiet}%.</p>
      <Wide><Rests /></Wide>
      <p>The Hydra is the super boss, and cutting off its head gets you two smaller ones, then four, then eight. Each set has about the same health as the last but twice the countdowns, which is soon more than one person can follow.</p>
      <Wide><Hydra /></Wide>
      <p>So near the top the game turns co-op: a second player gets half the grid and moves of their own. Spare moves can be passed across, so you don't have to be equally good. A duel puts two people on opposite sides of a board. The Hydra puts them on the same side of the screen, which is where my wife and I were all along.</p>
      <p>If there's a new game under the tree tomorrow, photograph its busiest moment in black and white and look for what's about to hit you. Switch off the shake and see if you can still tell when it does. Then count the new ideas since the last fight, and if there's more than one you can blame the game.</p>

      <Footnotes notes={[
        <>Scope, <a href="https://www.scope.org.uk/campaigns/research-policy/accessibility-in-gaming" {...ext}>Accessibility in gaming</a>: a Censuswide survey of 812 disabled and 514 non-disabled gamers, December 2020.</>,
        <>Game Developer, <a href="https://www.gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director" {...ext}>The Structure of Fun: Learning from Super Mario 3D Land's Director</a>, 13 April 2012.</>,
        <>My own simulation with SQUAD's rules: {fmt(data.fights)} fights at each step with the computer on both sides, the player's side making 5% of its moves at random.</>,
        <>Jennifer Birch, <a href="https://doi.org/10.1364/josaa.29.000313" {...ext}>Worldwide prevalence of red-green color deficiency</a>, Journal of the Optical Society of America A, March 2012. The same paper gives about 0.4% for women of European descent and 4 to 6.5% for Chinese and Japanese men.</>,
        <>Microsoft, Xbox Accessibility Guidelines <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues" {...ext}>103 on additional cues</a> and <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-117-visual-distractions-motion" {...ext}>117 on motion</a>, updated 7 December 2026.</>,
        <>Martin Jonasson and Petri Purho, <a href="https://www.gdcvault.com/play/1016487/Juice-It-or-Lose" {...ext}>Juice It or Lose It</a>, GDC Europe 2012, quoted by <a href="https://www.gamedeveloper.com/design/video-is-your-game-juicy-enough-" {...ext}>Game Developer</a>.</>,
        <>Michael Booth, Valve, <a href="https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf" {...ext}>The AI Systems of Left 4 Dead</a>, 2009. The rest ends sooner if the players have moved on far enough.</>,
      ]} />
    </Article>
  );
}
