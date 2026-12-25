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
import { Ends, Maps, Sealed } from "./Routes";
import { Ball, Meet } from "./Runs";

const ext = { target: "_blank", rel: "noopener" };
const { matches, ball, sends, luck, price } = data, tries = (cheers: number) => fmt(price.find((p) => p.cheers === cheers)!.tries, 0);

export default function DoubleEnded() {
  return (
    <Article slug="double-ended-tower-defence">
      <p>On 30 November I wrote down an idea for a game: "how about a two way team vs tower defence game based on rugby, towers that tackle, towers that punt, towers that kick". You'll notice I'd got to two kinds of kicking without mentioning a ball.</p>
      <p>Turning that into <a href="https://scrum.stevenstills.com" {...ext}>SCRUM</a> has been a lesson in adapting things you know into new things entirely. In a tower defence, one side walks towards your base and you build towers to stop it. SCRUM has a try line at each end, so both teams build and run at once, for two halves of three minutes. Runners go out in threes, called pods, and there are four kinds, named after rugby positions from winger to Number 8, which differ in price, speed and stamina. A pod scores a try by getting its ball over the other team's line.</p>

      <Section title="How to merge a sport with a tower defence" />
      <p>I'd start with two lists, one for the sport and one for tower defences, and pair up anything that does the same job: tacklers and towers, a player's stamina and an enemy's health, a try line and a base, a crowd's cheers and money. Those pairs hardly need explaining, but on their own they make a tower defence in rugby shirts.</p>
      <Wide><Pairs /></Wide>
      <p>The new mechanics come from whatever's left over on each side. Rugby has a ball you can't pass forwards,<Fn n={1} /> so a tackled runner passes back and the attack carries on. Tower defences have mazes, so even a tackle bag can send a whole pod the long way round by blocking one square.</p>
      <p>A scrum, where two packs push against each other, needed both lists, because an ordinary tower defence has one attack, which never meets anything but towers. Two try lines mean two attacks, so pods can meet in midfield, where they push for a second and whichever has less stamina left is held up for another.</p>
      <Wide><Meet /></Wide>

      <Section title="How to give each team its own route map" />
      <p>Runners have to get round whatever you've built, so every square holds a number: how many steps it is from the try line they're running at. The game counts outwards from that line, with your defenders as walls, in what's called a breadth-first search.<Fn n={2} /> Runners step onto a lower number each time, so one count does for the whole team until someone builds or sells.</p>
      <Code src={countSteps} label="Code that counts the steps from every square to the try line" />
      <p>The teams run at opposite try lines, so each needs its own map of numbers, with only the other team's defenders on it, or your tackle bags would slow your own runners too. Try it both ways.</p>
      <Wide><Maps /></Wide>

      <Section title="How to refuse builds that seal the route" />
      <p>Left to it, anyone would build a wall right across the pitch and go and put the kettle on, so every new defender goes up as a trial and the count runs again. If it can't reach the end the runners start from, or a runner already on the pitch, the defender comes straight back down and the gap flashes.</p>
      <Wide><Sealed /></Wide>

      <Section title="How to make both ends fair" />
      <p>Each team builds in the eight columns in front of its own try line, and nobody builds in the four between them. Mirroring the two halves isn't enough, though, because a runner can have two equally low numbers to choose from. If every runner checks up, right, down and left in that order, the team running right tries forwards before down and the other tries down before forwards. Give them the same wall and one of them can run past tacklers the other never meets.</p>
      <Wide><Ends /></Wide>
      <p>Given the choice, SCRUM's runners go forwards, and between up and down they lean towards the middle. The teams also take turns at moving first, 30 times a second.</p>
      <Code src={nextStep} label="Code that picks a runner's next square" />
      <p>To test it, I had the computer play itself {matches} times, then replay every match with the ends swapped.<Fn n={3} /> With one order for both teams, none of the replays matched the original to the second, and with forwards first, all {matches} did.</p>

      <Section title="How to make a match feel like rugby" />
      <p>I'm not going to pretend a red square looks like a rugby player, so the rugby has to come from the ball. The middle runner in each pod carries it, and when that one is brought down, the ball goes to the nearest free team-mate within two squares who's no closer to the try line. With nobody there, the other team can run it straight back at you.</p>
      <Wide><Ball /></Wide>
      <p>With the ball at the front a pod makes about {fmt(ball[0].passes, 1)} passes, and at the back about {fmt(ball[2].passes, 1)}, because there's hardly ever anyone behind. I've kept it in the middle, where a pod makes about {fmt(ball[1].passes, 1)} and a tackle can go either way.</p>
      <p>Every square is five metres, which puts the 22-metre and ten-metre lines where rugby's laws have them.<Fn n={4} /></p>

      <Section title="How to show attack and defence on one screen" />
      <p>In most tower defences whatever's moving is an enemy, but here both teams do both jobs, with {data.crowd.middle} players on the pitch at a typical moment. Home is red, and away is navy with white stripes for anyone who can't tell the colours apart. Defenders are solid, runners are glass with their stamina as the liquid inside, and anything white and oval is a ball.</p>
      <Wide><Moment /></Wide>

      <Section title="How to pay for attack and defence" />
      <p>The crowd pays each team 10 cheers every five seconds, and each of your first ten pods brings a fan who adds two more to every payment after that. A pod of wingers, the cheapest runners, has paid back its 25 cheers in 65 seconds, while a pod of Number 8s, the dearest, costs 70 and needs nearly a whole half.</p>
      <Wide><Pay /></Wide>
      <p>When I stopped the fans paying, two computer coaches sent {sends.unpaid} pods a match between them, down from {sends.paid}.</p>

      <Section title="How to write a computer coach" />
      <p>The computer coach makes the same moves you can, and before it attacks it counts how many of your defenders could reach a runner starting in each of the pitch's 12 rows. It picks one of the quietest at random and shows you the route two seconds early. To defend, it builds where it can reach most of the routes your runners have been using.</p>
      <Wide><Coach /></Wide>
      <Code src={quietRow} label="Code that picks one of the quietest rows" />
      <p>Sunday League, the easy coach, runs the same code on 55% of the cheers, thinks every 2.6 seconds instead of every 0.6, and makes 60% of its choices at random. The Pack, the hardest, leans towards the middle rows.</p>

      <Section title="How to balance the game with a simulator" />
      <p>The rules move a thirtieth of a second at a time and never touch the drawing, and each coach's random numbers come from a seed, so a match between two coaches can be replayed exactly. With nothing to draw, it takes my laptop about a tenth of a second, so I can change one number, play {matches} matches and count the tries.</p>
      <Wide><Price /></Wide>
      <p>With tacklers at 25 cheers each there are about {tries(25)} tries a match, and at 65 there are about {tries(65)}. I've left them at {data.usual}, which gives {tries(data.usual)}, about one every half a minute. A small gap can be luck, though: in {luck.matches} matches with the same coach at both ends, home won {luck.home}, away won {luck.away} and {luck.matches - luck.home - luck.away} were drawn.</p>

      <Section title="How to adapt something you know" />
      <p>That idea with no ball in it has turned into a game with one for every three runners. If there's a sport or a board game you know well, write your own two lists and start building from whatever won't pair up.</p>
      <p>SCRUM is at <a href="https://scrum.stevenstills.com" {...ext}>scrum.stevenstills.com</a>, and I'd start with Sunday League, because The Pack has beaten it {data.pair} times out of {data.pair}.</p>

      <Footnotes notes={[
        <>"A player must not intentionally throw or pass the ball forward." World Rugby, <a href="https://passport.world.rugby/laws-of-the-game/laws-by-number/11-knock-forward-or-throw-forward/" {...ext}>Law&nbsp;11.7</a>.</>,
        <>The map of numbers is called a distance field, and the directions runners read off it are a flow field. Red Blob Games teaches the search and both fields, with pictures to play with, in <a href="https://www.redblobgames.com/pathfinding/tower-defense/" {...ext}>Flow Field Pathfinding for Tower Defense</a>.</>,
        <>My own simulation with SCRUM's rules. Three computer coaches make six pairings, counting each against itself, and every pairing plays {data.pair} matches. Each change is tested on the same {matches} matches. When the ends swap, each coach takes its own random numbers along, or a fair game would fail the test.</>,
        <>World Rugby, <a href="https://passport.world.rugby/laws-of-the-game/laws-by-number/1-the-ground/" {...ext}>Law 1, The ground</a>. The 20 columns between the try lines make 100 metres, the most the law allows. The 12 rows make 60, narrower than its 68.</>,
      ]} />
    </Article>
  );
}
