import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import Code from "../../components/Code";
import { RULES } from "../../components/scrum/game.js";
import { fmt } from "../../lib/format";
import { Coach } from "./Coach";
import countSteps from "./countSteps.js?raw";
import data from "./data.json";
import { Moment } from "./Moment";
import nextStep from "./nextStep.js?raw";
import { Pairs } from "./Pairs";
import { Fans, LEVEL, Pay } from "./Pay";
import { Price } from "./Price";
import quietRow from "./quietRow.js?raw";
import { Ends, Ground, Maps, Sealed, Steps } from "./Routes";
import { Ball, Meet } from "./Runs";
import { Attack, Defence } from "./Units";

const ext = { target: "_blank", rel: "noopener" };
const { matches, ball, sends, sits, price } = data, won = (cheers: number) => fmt((100 * sits.fans[cheers].won) / sits.matches, 0), tries = (cheers: number) => fmt(price.find((p) => p.cheers === cheers)!.tries, 0);

export default function DoubleEnded() {
  return (
    <Article slug="double-ended-tower-defence">
      <p>I had a tower defence called SCRUM with no rugby in it, so I wrote down an idea that took the name at its word: "how about a two way team vs tower defence game based on rugby, towers that tackle, towers that punt, towers that kick". You'll notice I'd got to two kinds of kicking without mentioning a ball.</p>
      <p>I wanted to see what happens when you put together two things that have no business being together. It's been a lesson in adapting things you know into new things entirely. In a tower defence, enemies walk towards your base and you build towers to stop them. In <a href="https://scrum.stevenstills.com" {...ext}>SCRUM</a> there's a try line at each end, so two teams build and run at once, for two halves of three minutes. I've written it up in the order I built it.</p>

      <Section title="Finding tower defence equivalents in a sports game" />
      <p>My idea already had towers that tackle, punt and kick, so I paired up whatever else does the same job in both games.</p>
      <Wide><Pairs /></Wide>
      <p>On their own the pairs make a tower defence in rugby shirts. The new ideas came from the two things left over: a ball you can't pass forwards<Fn n={1} /> and a maze.</p>

      <Section title="Laying out the pitch" />
      <p>The pitch came next, because everything else stands on it. I made every square five metres, so the pitch is 22 squares by 12 and the 22-metre and ten-metre lines sit where rugby's laws have them.<Fn n={2} /> Each team builds in the eight squares in front of its own try line, then scores by getting the ball over the other team's.</p>
      <Wide><Ground /></Wide>

      <Section title="Finding a route to the try line" />
      <p>The simplest thing to build is a tackle bag, which only fills a square. Runners have to get round whatever's been built, so I gave every square a number: how many steps it is from the try line they're running at. The game counts outwards from that line, going round the other team's defenders, which programmers call a breadth-first search.<Fn n={3} /> Tap a square below to put a bag in the way.</p>
      <Wide><Steps /></Wide>
      <p>That count only needs doing once for the whole team, until someone builds or sells something. It takes a few lines of code.</p>
      <Code src={countSteps} label="Code that counts the steps from every square to the try line" />

      <Section title="Giving each team its own route" />
      <p>An ordinary tower defence only needs one of those counts, because only one side runs. I had two sides running, so each team gets its own with only the other team's defenders on it, or your own bags would send your own runners the long way round.</p>
      <Wide><Maps /></Wide>

      <Section title="Refusing a wall with no way through" />
      <p>Left to it, anyone would build a wall right across the pitch and go and put the kettle on, so every new defender goes up as a trial and the count runs again. If it can't reach the other team's runners, the defender comes straight back down.</p>
      <Wide><Sealed /></Wide>

      <Section title="Defence units" />
      <p>Now the three towers from my first idea could go in. I kept the tackle bag as a fourth, because it's cheap enough to build a maze from. The money is called cheers, since it's the crowd that pays.</p>
      <Wide><Defence /></Wide>

      <Section title="Attack units" />
      <p>Where a tower defence sends waves, SCRUM sends runners in threes, called pods. I set the four kinds apart by price, speed and stamina, which is their health. A tackler holds on to a runner until its stamina has gone, though a dodger sidesteps each tackler once and a breaker can break free.</p>
      <Wide><Attack /></Wide>

      <Section title="Passing the ball backwards" />
      <p>The ball was one of those leftovers, so there was no tower defence rule to copy. One runner in each pod carries it until they're brought down. Then it goes to the nearest free team-mate within two squares who's no closer to the try line, because you can't pass forwards. With nobody there, the other team gets the ball and often three free wingers to run it back at you.</p>
      <Wide><Ball /></Wide>
      <p>For a while the front runner carried it, which makes about {fmt(ball[0].passes, 1)} passes a pod. With the back runner carrying there's one pass every ten pods. I settled on the middle one, at about {fmt(ball[1].passes, 1)}, so a tackle can go either way.</p>

      <Section title="Writing a computer coach" />
      <p>By now there was a game to play and nobody to play it against, so I wrote a computer coach that makes the same moves you can. Before it attacks, it counts how many of your defenders could reach a runner starting in each of the pitch's 12 rows. It picks at random from the rows with the fewest or one more, so nobody can guess, then gives the game away by showing you the route two seconds early. Tap a square below to move your tacklers, then let it attack.</p>
      <Wide><Coach /></Wide>
      <Code src={quietRow} label="Code that picks one of the quietest rows" />
      <p>Sunday League, the easy coach, runs the same code on 55% of the cheers, thinking every 2.6 seconds instead of every 0.6 and making 60% of its choices at random.</p>

      <Section title="Showing attack and defence on one screen" />
      <p>In most tower defences whatever's moving is an enemy, but here both teams do both jobs, so with {data.crowd.middle} players on the pitch at a typical moment you have to tell at a glance whose side someone is on and how tired they are. I put white stripes on the away team for anyone who can't tell the colours apart, then made runners out of glass with their stamina as the liquid inside.</p>
      <Wide><Moment /></Wide>

      <Section title="Adding a scrum in midfield" />
      <p>Once whole matches could be played, the four columns in the middle turned out to be dead ground, where nobody could build and nothing happened. Rugby's answer is a scrum, which a tower defence with one attack could never have. When two pods meet in midfield they push for a second. Whichever has less stamina left loses a fifth of it and is held up for another.</p>
      <Wide><Meet /></Wide>

      <Section title="Making both ends fair" />
      <p>Mirroring the two halves wasn't enough to make them equal, because a runner can have two equally low numbers to choose from. If every runner checks up, right, down and left in that order, the team running right tries forwards before down while the other tries down before forwards. Give them the same wall and one of them can run past tacklers, outlined below, that the other never meets.</p>
      <Wide><Ends /></Wide>
      <p>Now when two squares tie, SCRUM's runners go forwards. If it's between up and down, they lean towards the middle. The teams also take turns at moving first, 30 times a second.</p>
      <Code src={nextStep} label="Code that picks a runner's next square" />
      <p>To test it, I had the computer play itself {matches} times, then replay every match with the ends swapped.<Fn n={4} /> With one order for both teams, none of the replays matched the original to the second. With forwards first, all {matches} did.</p>

      <Section title="Rewarding attack over defence" />
      <p>Tacklers and runners are paid for out of the same cheers, so every tackler you build is a pod you can't send. A tower defence pays you for stopping enemies, which here would have both teams sat behind their tacklers waiting for the other to try something. I wanted going forward to be the better plan, so I made the money follow the attack, the way a crowd gets behind a team that's having a go.</p>
      <p>Each team starts with {RULES.cheers} cheers and the crowd gives it {RULES.income} more every five seconds. Each of your first ten pods also brings a fan, who adds two cheers to every payment for the rest of the match. In the picture below, one team spends everything it starts with on ten pods of wingers while the other never attacks. For the first {LEVEL} seconds the attackers have less to spend on defenders than the team they're running at. After that they have more. By full time it's over twice as much.</p>
      <Wide><Pay /></Wide>
      <p>That left how much a fan should pay, because too little gives you no reason to leave your own half and too much gives you no reason to defend it. I had the computer play a team that never attacks against one that does, {sits.matches} times for each amount.<Fn n={5} /> Sitting back can still win, because a team that takes the ball off its opponents often gets three free wingers to run it back.</p>
      <Wide><Fans /></Wide>
      <p>When fans paid nothing, the team that sat back won {won(0)}% of its matches, so there wasn't much wrong with never attacking. At four cheers a fan it won {won(4)}%. I've left it at two, where it wins {won(2)}%: attacking is clearly the better plan, though a stubborn defence can still steal one. It gets the crowd a livelier match too, with about {sends.paid} pods between two computer coaches instead of {sends.unpaid}.</p>

      <Section title="Balancing the number of tries" />
      <p>I balanced the numbers last, starting from a set that had two computer coaches scoring between 18 and 48 tries a match, depending on who was playing. I made tacklers hold on for longer and gave every runner less stamina. With nothing to draw, a match takes my laptop about a tenth of a second, so I can change one price, play {matches} matches and count the tries.</p>
      <Wide><Price /></Wide>
      <p>With tacklers at 25 cheers each there are about {tries(25)} tries a match. At 65 there are about {tries(65)}. I've left them at {data.usual}, which gives {tries(data.usual)}, about one every half a minute.</p>

      <Section title="Deciding what SCRUM could become" />
      <p>The ball and the maze were what was left over from each side. Putting both games on one pitch gave me something neither had, two attacks that can run into each other. Ultimately, I can't think of ways to really escalate this into a full playable game, but I could pare it down to become a thematically appropriate mini game in a larger context.</p>
      <p>You can play it as it is at <a href="https://scrum.stevenstills.com" {...ext}>scrum.stevenstills.com</a>. I'd start with Sunday League, because The Pack, the hardest coach, has beaten it {data.pair} times out of {data.pair}.</p>

      <Footnotes notes={[
        <>"A player must not intentionally throw or pass the ball forward." World Rugby, <a href="https://passport.world.rugby/laws-of-the-game/laws-by-number/11-knock-forward-or-throw-forward/" {...ext}>Law&nbsp;11.7</a>.</>,
        <>World Rugby, <a href="https://passport.world.rugby/laws-of-the-game/laws-by-number/1-the-ground/" {...ext}>Law 1, The ground</a>. The 20 columns between the try lines make 100 metres, the most the law allows. The 12 rows make 60, narrower than the 68 the law asks for.</>,
        <>The map of numbers is called a distance field. The directions runners read off it are a flow field. Red Blob Games teaches the search and both fields, with pictures to play with, in <a href="https://www.redblobgames.com/pathfinding/tower-defense/" {...ext}>Flow Field Pathfinding for Tower Defense</a>.</>,
        <>My own simulation with SCRUM's rules. Three computer coaches make six pairings, counting each against itself. Every pairing plays {data.pair} matches. Each change is tested on the same {matches} matches. When the ends swap, each coach takes its own random numbers along, or a fair game would fail the test.</>,
        <>The Boot and The Pack, the two coaches paid in full, each play both, {data.pair} matches a pairing. The team that never attacks builds as usual, never pays for a pod and swaps ends every match.</>,
      ]} />
    </Article>
  );
}
