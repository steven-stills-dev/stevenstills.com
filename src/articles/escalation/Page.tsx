import { Article, Section, Wide, Fn, Footnotes } from "../../components/Article";
import { fmt } from "../../lib/format";
import { Fights, Hit, Hydra, Warning } from "./Figures";
import { DAMAGE } from "./hit";
import data from "./data.json";

const ext = { target: "_blank", rel: "noopener" };

export default function Escalation() {
  return (
    <Article slug="escalation">
      <p><a href="https://squad.stevenstills.com" {...ext}>SQUAD</a>, the game I've been building since May, came from the puzzle battle games my wife and I used to play. It's little shapes that line up in threes and throw themselves at the other side, so Nintendo has nothing to worry about. The hard part is getting someone from the first fight to the last, because the same fight twice is dull and too big a jump is where people put the controller down.</p>
      <p>That climb is called escalation, and in SQUAD it runs from a tutorial nobody can lose to a demon army that takes four of you. Some people never get to start: in a 2020 survey for the charity Scope, two in five disabled gamers had bought a game in the past year that poor accessibility stopped them playing.<Fn n={1} /></p>

      <Section title="Each step changes who's in the fight" />
      <p>The tutorial teaches you your units: three in a row attack, three side by side make a wall, and the big ones need a crowd behind them. After that your rules stay put and what changes is who turns up: an army your own size, a giant who throws boulders and herds sheep, a boss that takes two of you and then the demon army.</p>
      <p>Nintendo does the same with more money: Super Mario 3D Land's director, Koichi Hayashida, describes a level as a trick you learn, use somewhere harder, see turned on its head and show off.<Fn n={2} /></p>
      <p>Borrowing these tricks for things that aren't games is called gamification, and the best one is the ladder, because you can see how far you've come and what's coming. Here's SQUAD's, with your side below in orange and how often a careful computer player lost.<Fn n={3} /></p>
      <Wide><Fights /></Wide>

      <Section title="The threat shows itself before it lands" />
      <p>The giant's boulder does {data.boulder} points of damage, when {data.health} would finish you. Out of nowhere that's a rotten way to lose, so it counts down in the open for {data.warning} turns, time for up to {data.warning * data.moves} moves to block it. The wait is where the tension comes from, so a longer warning is scarier and fairer at once.</p>
      <p>That only works if you can read the warning, and about 8% of men of European descent have trouble telling red from green.<Fn n={4} /> Microsoft's Xbox guidelines say no cue should depend on colour alone,<Fn n={5} /> so here's one enemy board drawn both ways, through two pairs of eyes.<Fn n={6} /> In the top pair, red is about to hit you. The bottom pair is how SQUAD draws it.</p>
      <Wide><Warning /></Wide>
      <p>The red column is still there in the top right, but you'd only find out when it hit you. In SQUAD each kind of unit has its own shape and shade, and three about to attack join into one long dark tube with a cross face. The 1 is the turns you've got left and the 18 is how hard it'll hit, which is more than the red told anyone.</p>

      <Section title="The big effects wait for the big hits" />
      <Wide><Hit /></Wide>
      <p>All three buttons do the same {DAMAGE} points of damage, and "Number only" is how a spreadsheet would put it. Press "Movement" and the small square leans back before it jumps, which is your warning, and the shove gives it weight. "Everything" is the payoff: the game stops for 0.08 seconds, the screen shakes and up goes a splash of drops, which is all a particle effect is. I defy you to press it only once.</p>
      <p>Game designers call this juice, "maximum output for minimum input" in Martin Jonasson's words.<Fn n={7} /> It's cheap enough to pour over everything, but a duel that shakes at every tap leaves the demon army nowhere to go. In SQUAD the smallest hit throws {data.drops.least} drops and breaking a boss throws {data.drops.most}.</p>
      <p>Shake makes some people feel sick,<Fn n={5} k="b" /> so switch it off and see how much the lean, the shove and the number can do without it.</p>

      <Section title="The last fights take more than one player" />
      <p>Valve's zombie game Left 4 Dead leaves players mostly alone for 30 to 45 seconds once they're rattled, because constant fighting wears people out.<Fn n={8} /> The rests can shrink: the giant gives you {data.quiet.giant}% of your turns in peace and the Hydra {data.quiet.hydra}%.</p>
      <p>Cutting off the Hydra's head gets you two smaller ones, then four, then eight. Each set has about the same health as the last but twice the countdowns, soon too many for one person.</p>
      <Wide><Hydra /></Wide>
      <p>That's when a second player pulls up a chair, with half the grid and their own moves. Spare moves can be passed across, so you don't have to be equally good.</p>
      <p>The demon army takes four of you, with the computer in any empty chairs. The army lines up in threes just as you do, but every hit that gets through fills a meter until two generals drop in, flatten your walls and give you one turn before they strike.</p>
      <p>A duel puts two people on opposite sides, and by the last fight you're all on the same side of the screen, which is where my wife and I were all along.</p>
      <p>If there's a new game under the tree tomorrow, photograph its busiest moment in black and white and look for what's about to hit you. Then ask what changed since the last fight, and if the answer's everything you can blame the game.</p>

      <Footnotes notes={[
        <>Scope, <a href="https://www.scope.org.uk/campaigns/research-policy/accessibility-in-gaming" {...ext}>Accessibility in gaming</a>: a Censuswide survey of 812 disabled and 514 non-disabled gamers, December 2020.</>,
        <>Game Developer, <a href="https://www.gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director" {...ext}>The Structure of Fun: Learning from Super Mario 3D Land's Director</a>, 13 April 2012.</>,
        <>My own simulation with SQUAD's rules: {fmt(data.fights)} fights with each enemy and the computer in every seat, your side making 5% of its moves at random. The 1 v boss and 2 v boss steps each average two bosses. The tutorial's enemy plays from a script and only the right move counts, so nobody can lose it.</>,
        <>Jennifer Birch, <a href="https://doi.org/10.1364/josaa.29.000313" {...ext}>Worldwide prevalence of red-green color deficiency</a>, Journal of the Optical Society of America A, March 2012. The same paper gives about 0.4% for women of European descent and 4 to 6.5% for Chinese and Japanese men.</>,
        <>Microsoft, Xbox Accessibility Guidelines <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues" {...ext}>103 on additional cues</a> and <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-117-visual-distractions-motion" {...ext}>117 on motion</a>, updated 7 December 2026.</>,
        <>The right-hand colours come from Gustavo Machado, Manuel Oliveira and Leandro Fernandes, <a href="https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html" {...ext}>A Physiologically-based Model for Simulation of Color Vision Deficiency</a>, 2009, at its strongest setting for eyes without green cones. I picked a red and a green that merge completely, and milder colour blindness mixes them up less.</>,
        <>Martin Jonasson and Petri Purho, <a href="https://www.gdcvault.com/play/1016487/Juice-It-or-Lose" {...ext}>Juice It or Lose It</a>, GDC Europe 2012, quoted by <a href="https://www.gamedeveloper.com/design/video-is-your-game-juicy-enough-" {...ext}>Game Developer</a>.</>,
        <>Michael Booth, Valve, <a href="https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf" {...ext}>The AI Systems of Left 4 Dead</a>, 2009. The rest ends sooner if the players have moved on far enough.</>,
      ]} />
    </Article>
  );
}
