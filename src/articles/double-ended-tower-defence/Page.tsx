import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import Code from "../../components/Code";
import { fmt } from "../../lib/format";
import { Coach } from "./Coach";
import countSteps from "./countSteps.js?raw";
import data from "./data.json";
import { Moment } from "./Moment";
import nextStep from "./nextStep.js?raw";
import { Pairs } from "./Pairs";
import { Pay } from "./Pay";
import { Price } from "./Price";
import quietRow from "./quietRow.js?raw";
import { Ends, Ground, Maps, Sealed, Steps } from "./Routes";
import { Ball, Meet } from "./Runs";
import { Attack, Defence } from "./Units";

const ext = { target: "_blank", rel: "noopener" };
const { matches, ball, sends, price } = data, tries = (cheers: number) => fmt(price.find((p) => p.cheers === cheers)!.tries, 0);

export default function DoubleEnded() {
  return (
    <Article slug="double-ended-tower-defence">
      <p>On 30 November I had a tower defence called SCRUM with no rugby in it, so I wrote down an idea that took the name at its word: "how about a two way team vs tower defence game based on rugby, towers that tackle, towers that punt, towers that kick". You'll notice I'd got to two kinds of kicking without mentioning a ball.</p>
      <p>I wanted to see what happens when you put together two things that have no business being together, and it's been a lesson in adapting things you know into new things entirely. In a tower defence, enemies walk towards your base and you build towers to stop them. In <a href="https://scrum.stevenstills.com" {...ext}>SCRUM</a> there's a try line at each end, so two teams build and run at once, for two halves of three minutes. This is how it went together, from the first list to the last bit of balancing.</p>

      <Section title="Finding tower defence equivalents in a sports game" />
      <p>I'd start with two lists, one for the sport and one for tower defences, and pair up anything that does the same job. A player who tackles is a tower, a tired player is an enemy low on health, and a cheering crowd is where the money comes from.</p>
      <Wide><Pairs /></Wide>
      <p>The pairs give you a game that works, but on their own they make a tower defence in rugby shirts. Whatever's left over is where the new ideas are: rugby has a ball you can't pass forwards,<Fn n={1} /> and tower defences have mazes.</p>

      <Section title="Laying out the pitch" />
      <p>The pitch came next, because everything else stands on it. It's 22 squares by 12, the same at both ends, and every square is five metres, which puts the 22-metre and ten-metre lines where rugby's laws have them.<Fn n={2} /> Each team builds in the eight squares in front of its own try line, and scores by getting the ball over the other team's.</p>
      <Wide><Ground /></Wide>

      <Section title="Finding a route to the try line" />
      <p>The simplest thing to build is a tackle bag, which just fills a square. Runners have to get round whatever's been built, so every square holds a number: how many steps it is from the try line they're running at. The game counts outwards from that line, going round the other team's defenders, in what's called a breadth-first search.<Fn n={3} /></p>
      <Wide><Steps /></Wide>
      <p>One count does for the whole team until someone builds or sells, and it only takes a few lines.</p>
      <Code src={countSteps} label="Code that counts the steps from every square to the try line" />

      <Section title="Giving each team its own route" />
      <p>An ordinary tower defence needs one of those counts, because only one side is running. With two sides running, one shared count would send your own runners round your own tackle bags, so each team gets a count with only the other team's defenders on it.</p>
      <Wide><Maps /></Wide>

      <Section title="Refusing a wall with no way through" />
      <p>Left to it, anyone would build a wall right across the pitch and go and put the kettle on, so every new defender goes up as a trial and the count runs again. If the count can't reach the other team's runners, the defender comes straight back down and the gap flashes.</p>
      <Wide><Sealed /></Wide>

      <Section title="Defence units" />
      <p>With somewhere to stand, the towers from my first idea could go in: one that tackles, one that punts and one that kicks. The fourth is the tackle bag, which never touches anyone but is cheap enough to build a maze from. Prices are in cheers, the game's money.</p>
      <Wide><Defence /></Wide>

      <Section title="Attack units" />
      <p>Tower defences send enemies in waves, and SCRUM sends runners in threes, called pods. The four kinds are named after rugby players, and differ in price, speed and stamina, which is their health. A tackler holds on to a runner until its stamina has gone, though fly-halves sidestep each tackler once and Number 8s can break free.</p>
      <Wide><Attack /></Wide>

      <Section title="Passing the ball backwards" />
      <p>The ball is the first thing here that no tower defence has. One runner in each pod carries it, and when that one is brought down, it goes to the nearest free team-mate within two squares who's no closer to the try line. With nobody there the other team gets the ball, and often three free wingers to run it back at you.</p>
      <Wide><Ball /></Wide>
      <p>I tried giving the ball to the front runner, which makes for about {fmt(ball[0].passes, 1)} passes a pod, and settled on the middle one, which makes for about {fmt(ball[1].passes, 1)}, so a tackle can go either way.</p>

      <Section title="Paying for attack and defence" />
      <p>A tower defence pays you for stopping enemies, but a crowd turns up to see its team attack, so that's what I made the money follow. The crowd gives each team 10 cheers every five seconds, and each of your first ten pods brings a fan who adds two more to every payment after that, so attacking early pays for defending later.</p>
      <Wide><Pay /></Wide>

      <Section title="Writing a computer coach" />
      <p>By now there was a game to play and nobody to play it against. The computer coach makes the same moves you can, and before it attacks it counts how many of your defenders could reach a runner starting in each of the pitch's 12 rows. It picks at random from the rows with the fewest, or one more than the fewest, and shows you the route two seconds early.</p>
      <Wide><Coach /></Wide>
      <Code src={quietRow} label="Code that picks one of the quietest rows" />
      <p>Sunday League, the easy coach, runs the same code on 55% of the cheers, thinks every 2.6 seconds instead of every 0.6, and makes 60% of its choices at random. Two coaches playing each other send about {sends.paid} pods a match between them, and when I stopped the fans paying, that fell to {sends.unpaid}.</p>

      <Section title="Showing attack and defence on one screen" />
      <p>In most tower defences whatever's moving is an enemy, but here both teams do both jobs, with {data.crowd.middle} players on the pitch at a typical moment. Home is red, and away is navy with white stripes for anyone who can't tell the colours apart. Defenders are solid, runners are glass with their stamina as the liquid inside, and anything white and oval is a ball.</p>
      <Wide><Moment /></Wide>

      <Section title="Adding a scrum in midfield" />
      <p>Once whole matches could be played, the four columns in the middle turned out to be dead ground, where nobody could build and nothing happened. Rugby's answer is a scrum, where two packs push against each other, and a tower defence with one attack could never have one. When two pods meet in midfield they push for a second, and whichever has less stamina left loses a fifth of it and is held up for another.</p>
      <Wide><Meet /></Wide>

      <Section title="Making both ends fair" />
      <p>Mirroring the two halves isn't enough to make them equal, because a runner can have two equally low numbers to choose from. If every runner checks up, right, down and left in that order, the team running right tries forwards before down and the other tries down before forwards. Give them the same wall and one of them can run past tacklers the other never meets.</p>
      <Wide><Ends /></Wide>
      <p>Given the choice, SCRUM's runners go forwards, and between up and down they lean towards the middle. The teams also take turns at moving first, 30 times a second.</p>
      <Code src={nextStep} label="Code that picks a runner's next square" />
      <p>To test it, I had the computer play itself {matches} times, then replay every match with the ends swapped.<Fn n={4} /> With one order for both teams, none of the replays matched the original to the second, and with forwards first, all {matches} did.</p>

      <Section title="Balancing the number of tries" />
      <p>The last job was the numbers, because with the first set two computer coaches scored between 18 and 48 tries a match, depending on who was playing, so I made tacklers hold on for longer and gave every runner less stamina. A match takes my laptop about a tenth of a second with nothing to draw, so I can change one price, play {matches} matches and count the tries.</p>
      <Wide><Price /></Wide>
      <p>With tacklers at 25 cheers each there are about {tries(25)} tries a match, and at 65 there are about {tries(65)}. I've left them at {data.usual}, which gives {tries(data.usual)}, about one every half a minute.</p>

      <Section title="Deciding what SCRUM could become" />
      <p>The ball and the maze were what was left over from each side, and putting both games on one pitch gave me something neither had, two attacks that can run into each other. Ultimately, I can't think of ways to really escalate this into a full playable game, but I could pare it down to become a thematically appropriate mini game in a larger context.</p>
      <p>You can play it as it is at <a href="https://scrum.stevenstills.com" {...ext}>scrum.stevenstills.com</a>. I'd start with Sunday League, because The Pack, the hardest coach, has beaten it {data.pair} times out of {data.pair}.</p>

      <Footnotes notes={[
        <>"A player must not intentionally throw or pass the ball forward." World Rugby, <a href="https://passport.world.rugby/laws-of-the-game/laws-by-number/11-knock-forward-or-throw-forward/" {...ext}>Law&nbsp;11.7</a>.</>,
        <>World Rugby, <a href="https://passport.world.rugby/laws-of-the-game/laws-by-number/1-the-ground/" {...ext}>Law 1, The ground</a>. The 20 columns between the try lines make 100 metres, the most the law allows. The 12 rows make 60, narrower than the 68 the law asks for.</>,
        <>The map of numbers is called a distance field, and the directions runners read off it are a flow field. Red Blob Games teaches the search and both fields, with pictures to play with, in <a href="https://www.redblobgames.com/pathfinding/tower-defense/" {...ext}>Flow Field Pathfinding for Tower Defense</a>.</>,
        <>My own simulation with SCRUM's rules. Three computer coaches make six pairings, counting each against itself, and every pairing plays {data.pair} matches. Each change is tested on the same {matches} matches. When the ends swap, each coach takes its own random numbers along, or a fair game would fail the test.</>,
      ]} />
    </Article>
  );
}
