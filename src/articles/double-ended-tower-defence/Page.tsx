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
      <p>I had a tower defence called SCRUM with no rugby in it, so I wrote down an idea that took the name at its word: "how about a two way team vs tower defence game based on rugby, towers that tackle, towers that punt, towers that kick". You'll notice I'd got to two kinds of kicking without mentioning a ball.</p>
      <p>I wanted to see what happens when you put together two things that have no business being together. It's been a lesson in adapting things you know into new things entirely. In a tower defence, enemies walk towards your base and you build towers to stop them. In <a href="https://scrum.stevenstills.com" {...ext}>SCRUM</a> there's a try line at each end, so two teams build and run at once, for three minutes. I've written it up in the order I built it.</p>

      <Section title="Finding tower defence equivalents in a sports game" />
      <p>My idea already had towers that tackle, punt and kick, so I paired up whatever else does the same job in both games.</p>
      <Wide><Pairs /></Wide>
      <p>On their own the pairs make a tower defence in rugby shirts. The new ideas came from the two things left over: a ball you can't pass forwards<Fn n={1} /> and a maze.</p>

      <Section title="Laying out the pitch" />
      <p>The pitch came next, because everything else stands on it. My first one was 22 squares by 12. Once I'd played on it I cut it down to 16 by 6 and took out a lot of what else was going on, so this is about the game that was left. Later I had the computer play on wider ones to see which was the most fun. Two more lanes took a match from about {fmt(data.lanes.six, 0)} tries to {tries(data.usual)}, so now it's 16 by 8.<Fn n={2} /> Each team builds in the six squares in front of its own try line, then scores by getting the ball over the other team's.</p>
      <Wide><Ground /></Wide>

      <Section title="Finding a route to the try line" />
      <p>A defender fills the square it stands on and runners have to get round it, so I gave every square a number: how many steps it is from the try line they're running at. The game counts outwards from that line, going round the other team's defenders, which programmers call a breadth-first search.<Fn n={3} /> Tap a square below to put a tackler in the way.</p>
      <Wide><Steps /></Wide>
      <p>That count only needs doing once for the whole team, until someone builds or deletes something. It takes a few lines of code.</p>
      <Code src={countSteps} label="Code that counts the steps from every square to the try line" />

      <Section title="Giving each team its own route" />
      <p>An ordinary tower defence only needs one of those counts, because only one side runs. I had two sides running, so each team gets its own with only the other team's defenders on it, or your own defenders would send your own runners the long way round.</p>
      <Wide><Maps /></Wide>

      <Section title="Refusing a wall with no way through" />
      <p>Left to it, anyone would build a wall right across the pitch and go and put the kettle on, so every new defender goes up as a trial and the count runs again. If it can't reach the other team's runners, the defender comes straight back down.</p>
      <Wide><Sealed /></Wide>

      <Section title="Defence units" />
      <p>Now the three towers from my first idea could go in. The money is called cheers, since it's the crowd that pays: {shown(RULES.cheers)} to start with and {shown(RULES.income)} more every five seconds. That gave me the fourth defender, a cheerleader who gets the crowd to pay you a bit extra. I used to stop each team at three of them, then I took that limit off, because stacking them up early is a key tactic. Every one you add is a tackler or a pod you haven't paid for yet.</p>
      <Wide><Defence /></Wide>

      <Section title="Attack units" />
      <p>Where a tower defence sends waves, SCRUM sends runners in threes, called pods. I set the four kinds apart by price, speed and stamina, which is their health. A tackler can only hold on to someone for so long. One grab uses up all the stamina an ordinary runner has, but a winger takes two, a forward three and a breaker six, because breakers get away in half the time.</p>
      <Wide><Attack /></Wide>

      <Section title="Passing the ball backwards" />
      <p>The ball was one of those leftovers, so there was no tower defence rule to copy. The front runner carries it until a tackler grabs them. Then it goes to the nearest free team-mate within two squares who's no closer to the try line, because you can't pass forwards. The rest run on. With nobody there to take it, the attack is over.</p>
      <Wide><Ball /></Wide>
      <p>Putting the ball at the front leaves two team-mates behind it to pass to. That makes about {fmt(ball[0].passes, 1)} passes and {fmt(ball[0].tries / 10, 2)} tries a pod. With the back runner carrying it there would be {fmt(ball[2].passes, 1)} passes and {fmt(ball[2].tries / 10, 2)} tries.</p>

      <Section title="Writing a computer coach" />
      <p>By now there was a game to play and nobody to play it against, so I wrote a computer coach that makes the same moves you can. Before it attacks, it counts how many of your defenders could reach a runner starting in each of the pitch's eight rows. It picks at random from the rows with the fewest or one more, so nobody can guess, then gives the game away by lining its runners up a second and a half early. Tap a square below to move your tacklers, then let it attack.</p>
      <Wide><Coach /></Wide>
      <Code src={quietRow} label="Code that picks one of the quietest rows" />
      <p>Sunday League, the easy coach, runs the same code but starts with 150 cheers instead of 250. It also thinks every 2 seconds instead of every 0.7, makes half its choices at random and settles for three cheerleaders and seven other defenders.</p>

      <Section title="Showing attack and defence on one screen" />
      <p>In most tower defences whatever's moving is an enemy, but here both teams do both jobs, so with {data.crowd.middle} players on the pitch at a typical moment you have to tell at a glance whose side someone is on and how tired they are. I put white stripes on the away team for anyone who can't tell the colours apart, then made runners out of glass with their stamina as the liquid inside.</p>
      <Wide><Moment /></Wide>

      <Section title="Rolling dice when two attacks meet" />
      <p>With two teams running at once, their attacks run into each other, which never happens in a tower defence with one side attacking. In my first version the two pods pushed and the one with less stamina gave way. I swapped that for dice. When pods meet they stop for a second and each side rolls a dice for every runner it has in that lane. The highest goes against the other side's highest, then the next two. The lower one is out and a tie takes both.</p>
      <Wide><Meet /></Wide>
      <p>Runners go in single file, so all three of them roll. When three meet three, each side loses {fmt(dice.three, 1)} of them on average. Wingers run side by side across three lanes, so only one of them rolls. Against three dice it's knocked out {fmt(100 * dice.one, 0)}% of the time, but the other two carry on.</p>

      <Section title="Adding a kick after a try" />
      <p>A try is worth five points, as it is in rugby. Then there's a kick at the posts for two more. Rugby makes you kick from in line with where you scored, so it's easier from the middle.<Fn n={4} /> I gave the kick a {fmt(100 * chance(3), 0)}% chance from the middle four rows, falling to {fmt(100 * chance(0), 0)}% from the two on the outside. Between two computer coaches, {kicks}% go over.</p>

      <Section title="Making both ends fair" />
      <p>Mirroring the two halves wasn't enough to make them equal, because a runner can have two equally low numbers to choose from. If every runner checks up, right, down and left in that order, the team running right tries forwards before down while the other tries down before forwards. Give them the same wall and one of them can run past tacklers, outlined below, that the other never meets.</p>
      <Wide><Ends /></Wide>
      <p>Now when two squares tie, SCRUM's runners go forwards. If it's between up and down, they lean towards the middle. The teams also take turns at moving first, 30 times a second.</p>
      <Code src={nextStep} label="Code that picks a runner's next square" />
      <p>To test it, I had the computer play itself {matches} times, then replay every match with the ends swapped and the same dice.<Fn n={5} /> With one order for both teams, only {swap.sameOrder} of the replays matched the original to the second. With forwards first, all {matches} did.</p>

      <Section title="Rewarding attack over defence" />
      <p>Tacklers and runners are paid for out of the same cheers, so every tackler you build is a pod you can't send. A tower defence pays you for stopping enemies, which here would have both teams sat behind their tacklers waiting for the other to try something. I wanted going forward to be the better plan.</p>
      <p>In my first version, stopping an attack won you the ball and three free runners to take it back the other way, so a team could win without ever paying for an attack of its own. I took that out. Stopping an attack now only stops it and the one way to score is to send runners.</p>
      <p>That still left the problem of a wall, because with enough tacklers in the way hardly anyone gets through. For a while I limited each team to eight defenders, so that no maze could stop every attack, then I dropped the limit. To see what that does, I had the computer play a team that only ever defends against one that attacks, {sits.matches} times for each limit and for none.<Fn n={6} /></p>
      <Wide><Limit /></Wide>
      <p>With eight defenders, a team that never attacks gives up about {limit(8)} tries a match. With no limit it gives up about {limit(0)}, so building more does work, but it still never wins because it has no way to score. Tacklers also wear out and leave after 15 tackles, so even a good wall needs paying for again.</p>
      <p>The crowd joins in too, because cheers, tackles and kicks over the posts all fill up your stand. When it's full your next runner is a superstar, who is free, runs twice as fast and can't be stopped. Each team gets one or two a match.</p>

      <Section title="Balancing the number of tries" />
      <p>I balanced the numbers last, by having the computer play itself. A match takes my laptop a small part of a second when there's nothing to draw, so I can change one price, play {matches} matches and count the tries.</p>
      <Wide><Price /></Wide>
      <p>For a while a tackler cost 150 cheers, which gives about {tries(150)} tries a match. I brought the price down to {data.usual} so that more attacks were stopped. That gives about {tries(data.usual)}, or nine for each team.</p>

      <Section title="Deciding what SCRUM could become" />
      <p>The ball and the maze were what was left over from each side. Putting both games on one pitch gave me something neither had, two attacks that can run into each other. Ultimately, I can't think of ways to really escalate this into a full playable game, but I could pare it down to become a thematically appropriate mini game in a larger context.</p>
      <p>You can play it as it is at <a href="https://scrum.stevenstills.com" {...ext}>scrum.stevenstills.com</a>. I'd start with Sunday League, the easiest of the three coaches.</p>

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
