import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import Code from "../../components/Code";
import { chance, RULES, shown } from "../../components/scrum/game.js";
import { fmt } from "../../lib/format";
import { Coach } from "./Coach";
import countSteps from "./countSteps.js?raw";
import data from "./data.json";
import { Limit } from "./Limit";
import { Moment } from "./Moment";
import nextStep from "./nextStep.js?raw";
import { Pairs } from "./Pairs";
import { Price } from "./Price";
import quietRow from "./quietRow.js?raw";
import { Ends, Ground, Maps, Sealed, Steps } from "./Routes";
import { Ball, Meet } from "./Runs";
import { Attack, Defence } from "./Units";

const ext = { target: "_blank", rel: "noopener" };
const { matches, swap, ball, dice, kicks, sits, price } = data, tries = (cheers: number) => fmt(price.find((p) => p.cheers === cheers)!.tries, 0), limit = (most: number) => fmt(sits.limits.find((l) => l.most === most)!.tries, 0);

export default function DoubleEnded() {
  return (
    <Article slug="double-ended-tower-defence">
      <p>SCRUM started as a tower defence that had nothing to do with rugby. Then I wrote down this idea: "how about a two way team vs tower defence game based on rugby, towers that tackle, towers that punt, towers that kick". A tower defence is a game where enemies walk towards your base and you build towers along the way to stop them.</p>
      <p>In <a href="https://scrum.stevenstills.com" {...ext}>SCRUM</a> there's a try line at each end, so both teams build defenders and send runners at the same time, for three minutes. It's been a lesson in adapting things you know into new things entirely. I've written it up in the order I built it.</p>

      <Section title="Finding tower defence equivalents in a sports game" />
      <p>My idea already had towers that tackle, punt and kick, so I paired up whatever else does the same job in both games.</p>
      <Wide><Pairs /></Wide>
      <p>That left two things without a match in the other game. Rugby has a ball you can't pass forwards<Fn n={1} /> and a tower defence has a maze, the winding path you make enemies take by building in their way. Most of the new ideas came from working out what to do with those.</p>

      <Section title="Laying out the pitch" />
      <p>I did the pitch next, because every other rule depends on it. It's a grid and my first one was 22 squares by 12. Once I'd played on it I cut it down to 16 by 6 and took out a lot of what else was going on, so the rest of this is about the smaller version. Later I had the computer play on wider ones and counted the tries. Two more rows took a match from about {fmt(data.lanes.six, 0)} tries to {tries(data.usual)}, so now it's 16 by 8.<Fn n={2} /> Each team builds in the six squares in front of its own try line, then scores by getting the ball over the other team's.</p>
      <Wide><Ground /></Wide>

      <Section title="Finding a route to the try line" />
      <p>A defender fills the square it stands on and runners have to find a way round. Working out that way is called pathfinding. I gave every square a number for how many steps it is from the try line they're running at. To work the numbers out, the game starts at that line and counts outwards, going round the other team's defenders. That's a breadth-first search<Fn n={3} /> and it's how a lot of tower defences do it. Tap a square below to put a tackler in the way.</p>
      <Wide><Steps /></Wide>
      <p>One search covers the whole team until a defender goes up or comes down.</p>
      <Code src={countSteps} label="Code that counts the steps from every square to the try line" />

      <Section title="Giving each team its own route" />
      <p>Both teams have runners, so each team gets its own search with only the other team's defenders on it. If they shared one, your own defenders would send your own runners the long way round.</p>
      <Wide><Maps /></Wide>

      <Section title="Refusing a wall with no way through" />
      <p>Without a rule against it you could build a wall right across the pitch and nobody would ever score. So every new defender goes up as a trial and the search runs again. If the search can't reach the other team's runners, the defender comes straight back down.</p>
      <Wide><Sealed /></Wide>

      <Section title="Defence units" />
      <p>Now I could put in the three towers from my first idea. The money is called cheers, since it's the crowd that pays. You get {shown(RULES.cheers)} to start with and {shown(RULES.income)} more every five seconds. The fourth defender is a cheerleader, who gets the crowd to pay you a bit extra. I used to stop each team at three of them, then I took that limit off, because stacking them up early is a key tactic. The risk is that you've spent cheers on income while the other team spends theirs on runners.</p>
      <Wide><Defence /></Wide>

      <Section title="Attack units" />
      <p>Runners go out in groups of three called pods, in place of the waves of enemies you get in a tower defence. There are four kinds, set apart by price, speed and stamina, which works like health. A tackler can only hold on to someone for so long. One grab uses up all the stamina an ordinary runner has, but a winger takes two, a forward three and a breaker six, because breakers get away in half the time.</p>
      <Wide><Attack /></Wide>

      <Section title="Passing the ball backwards" />
      <p>The ball starts from rugby's rule that you can't pass it forwards. The front runner carries it until a tackler grabs them. Then it goes to the nearest free team-mate within two squares who's no closer to the try line. The rest of the pod keeps running. If there's nobody there to take the pass, the attack is over.</p>
      <Wide><Ball /></Wide>
      <p>I had the computer try the ball in different places. With the front runner carrying it there are two team-mates behind to pass to, which makes about {fmt(ball[0].passes, 1)} passes and {fmt(ball[0].tries / 10, 2)} tries a pod. With the back runner carrying it there would be {fmt(ball[2].passes, 1)} passes and {fmt(ball[2].tries / 10, 2)} tries.</p>

      <Section title="Writing a computer coach" />
      <p>Next I needed someone to play against, so I wrote an AI opponent. AI in games usually means a set of rules. Mine is a coach that can only make the moves you can. Before it attacks, it counts how many of your defenders could reach a runner starting in each of the pitch's eight rows. It picks at random from the rows with the fewest or one more, so you can't be sure where it's coming. It also telegraphs each attack, lining its runners up a second and a half early to warn you. Tap a square below to move your tacklers, then let it attack.</p>
      <Wide><Coach /></Wide>
      <Code src={quietRow} label="Code that picks one of the quietest rows" />
      <p>Sunday League, the easy coach, runs the same code with some handicaps. It starts with 150 cheers instead of 250, thinks every 2 seconds where the hardest coach thinks every 0.7, makes half its choices at random and settles for three cheerleaders and seven other defenders.</p>

      <Section title="Showing attack and defence on one screen" />
      <p>Both teams attack and defend at once and there are {data.crowd.middle} players on the pitch at a typical moment, so you need to see quickly whose side someone is on and how tired they are. I put white stripes on the away team for anyone who can't tell the colours apart, then made runners out of glass with their stamina as the liquid inside.</p>
      <Wide><Moment /></Wide>

      <Section title="Rolling dice when two attacks meet" />
      <p>With two teams attacking at once, their pods run into each other, so I needed a rule for that too. In my first version the two pods pushed and the one with less stamina gave way, then I swapped that for dice. When pods meet they stop for a second and each side rolls a dice for every runner it has in that row. The highest dice on each side are compared, then the second highest and so on. The runner with the lower dice is knocked out and if they tie, both are.</p>
      <Wide><Meet /></Wide>
      <p>Most pods go in single file, so all three runners roll. When three meet three, each side loses {fmt(dice.three, 1)} of them on average. Wingers run side by side across three rows, so only one of them rolls. Against three dice it's knocked out {fmt(100 * dice.one, 0)}% of the time, but the other two carry on.</p>

      <Section title="Adding a kick after a try" />
      <p>A try is worth five points, as it is in rugby. Then there's a kick at the posts for two more, called a conversion. Rugby makes you kick from in line with where you scored, so it's easier from the middle.<Fn n={4} /> I gave the kick a {fmt(100 * chance(3), 0)}% chance from the middle four rows, falling to {fmt(100 * chance(0), 0)}% from the two on the outside. When two computer coaches play each other, {kicks}% go over.</p>

      <Section title="Making both ends fair" />
      <p>Mirroring the two halves of the pitch didn't make them equal, because a runner can have two equally low numbers to choose from. If every runner checks up, right, down and left in that order, the team running right tries forwards before down while the other tries down before forwards. Give them the same wall and one of them can run past tacklers, outlined below, that the other never meets.</p>
      <Wide><Ends /></Wide>
      <p>Now when two squares tie, SCRUM's runners go forwards. If it's between up and down, they lean towards the middle. The teams also take turns at moving first, 30 times a second.</p>
      <Code src={nextStep} label="Code that picks a runner's next square" />
      <p>To test it, I had the computer play itself {matches} times, then replay every match with the ends swapped and the same dice.<Fn n={5} /> With one order for both teams, only {swap.sameOrder} of the replays matched the original to the second. When runners try forwards first, all {matches} replays match.</p>

      <Section title="Rewarding attack over defence" />
      <p>Tacklers and runners are paid for out of the same cheers, so building tacklers leaves you less to spend on runners. An ordinary tower defence pays you for stopping enemies. If I'd done the same, both teams would have sat behind their tacklers waiting for the other to try something. I wanted attacking to be the better plan.</p>
      <p>In my first version, stopping an attack won you the ball and three free runners to take it back the other way, so a team could win without ever paying for an attack of its own. I took that out and now you can only score by sending runners.</p>
      <p>Walls were still a problem, because hardly anyone gets through enough tacklers. For a while I limited each team to eight defenders, so that no maze could stop every attack, then I dropped the limit. To see what that does, I had the computer play a team that only ever defends against one that attacks, {sits.matches} times for each limit and for none.<Fn n={6} /></p>
      <Wide><Limit /></Wide>
      <p>With eight defenders, a team that never attacks gives up about {limit(8)} tries a match. With no limit it gives up about {limit(0)}, so building more does work, but the team still never wins because it has no way to score. Tacklers also wear out and leave after 15 tackles, so you have to keep paying for a wall.</p>
      <p>Each team also has a stand for its fans, which fills up with every cheer you earn, tackle you make and kick you get over the posts. When it's full your next runner is a superstar. Superstars are free, they run twice as fast as an ordinary runner and tacklers can't stop them. Each team gets one or two a match.</p>

      <Section title="Balancing the number of tries" />
      <p>I left the balancing until last, changing prices and other numbers until matches played the way I wanted. I had the computer play itself to test each one. A match takes my laptop a small part of a second when there's nothing to draw, so I can change one price, play {matches} matches and count the tries.</p>
      <Wide><Price /></Wide>
      <p>For a while a tackler cost 150 cheers, which gives about {tries(150)} tries a match. I brought the price down to {data.usual} so that more attacks were stopped. That gives about {tries(data.usual)}, or nine for each team.</p>

      <Section title="Deciding what SCRUM could become" />
      <p>Putting rugby and a tower defence on one pitch gave me something neither has, two attacks that can run into each other. Ultimately, I can't think of ways to really escalate this into a full playable game, but I could pare it down to become a thematically appropriate mini game in a larger context.</p>
      <p>You can play it at <a href="https://scrum.stevenstills.com" {...ext}>scrum.stevenstills.com</a>. I'd start with Sunday League, the easiest of the three coaches.</p>

      <Footnotes notes={[
        <>"A player must not intentionally throw or pass the ball forward." World Rugby, <a href="https://passport.world.rugby/laws-of-the-game/laws-by-number/11-knock-forward-or-throw-forward/" {...ext}>Law&nbsp;11.7</a>.</>,
        <>The 14 columns between the try lines stand for 100 metres, the most that World Rugby's <a href="https://passport.world.rugby/laws-of-the-game/laws-by-number/1-the-ground/" {...ext}>Law 1, The ground</a>, allows. The 22-metre and ten-metre lines are drawn to that scale. The eight rows make about 57 metres, narrower than the 68 the law asks for.</>,
        <>The map of numbers is called a distance field. The directions runners read off it are a flow field. Red Blob Games teaches the search and both fields, with pictures to play with, in <a href="https://www.redblobgames.com/pathfinding/tower-defense/" {...ext}>Flow Field Pathfinding for Tower Defense</a>.</>,
        <>World Rugby, <a href="https://passport.world.rugby/laws-of-the-game/laws-by-number/8-scoring/" {...ext}>Law 8, Scoring</a>.</>,
        <>My own simulation with SCRUM's rules. Three computer coaches make six pairings, counting each against itself. Every pairing plays {data.pair} matches. Each change is tested on the same {matches} matches. When the ends swap, each coach takes its own random numbers along, or a fair game would fail the test.</>,
        <>The Boot and The Pack, the two harder coaches, each play both, {data.pair} matches a pairing. The team that only defends builds whenever it can pay and has room, never sends a pod and swaps ends every match.</>,
      ]} />
    </Article>
  );
}
