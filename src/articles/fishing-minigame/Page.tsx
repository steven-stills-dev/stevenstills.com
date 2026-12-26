import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import Code from "../../components/Code";
import { NORMAL } from "../../lib/fishman/rules/fishing";
import Bite from "./Bite";
import Everyone from "./Everyone";
import Fight from "./Fight";
import Layers from "./Layers";
import Pause from "./Pause";
import Saving from "./Saving";
import States from "./States";
import Swim from "./Swim";
import data from "./data.json";
import { LATE } from "./facts";
import fight from "./fightStep.js?raw";
import goFishing from "./goFishing.js?raw";
import "../../components/squad/squad.css";

const ext = { target: "_blank", rel: "noopener" };
/** The computer's chance with a Star Whale when it sees the fish a second late. */
const late = (on: "normal" | "easier") => Math.round(data.everyone[on].find((f) => f.id === "whale")!.pts.find((p) => p[0] === 1)![1]);

export default function FishingMinigame() {
  return (
    <Article slug="fishing-minigame">
      <p>The fishing minigame is the staple minigame now, from Stardew Valley to Final Fantasy 15, Hollow Knight: Silksong, Cult of the Lamb, Sea of Stars.<Fn n={1} /> The way the trend is going, we'll probably see a fishing minigame in the next instalment of Halo. So, let's learn the fundamentals of how and why to put a fishing minigame into any game you want to.</p>
      <p>I've whipped up some examples of game mechanics in this write-up with interactive images to understand decisions I made along the way. They all come from <a href="https://fishman.stevenstills.com" {...ext}>FISH MAN</a>,<Fn n={2} /> my own fishing game. If you've never built a minigame before, I'd start with <a href="/first-minigame">pouring a drink</a>.</p>

      <Section title="How to decide what the fishing is for" />
      <p>FISH MAN has no bigger game around it, so I made it one and done: eight casts to score as many points as you can. Inside another game it has a job to do. Corey Willis, who worked on the fishing in Destiny 2, says it has to serve the game around it.<Fn n={3} /> Sometimes the job is a rest, even for the maker: Kazuaki Morita built the fishing in The Legend of Zelda: Ocarina of Time as a breather from building a boss.<Fn n={4} /> So write down what your player walks away with, even if it's only five minutes when nothing tried to kill them.</p>

      <Section title="How to open the fishing and pause the world" />
      <p>When the lake opens I stop the world and hand the lake the button until it closes. Switch either one off below to see why.</p>
      <Wide><Pause /></Wide>
      <p>I've left <code>openLake</code> for you to write, because it changes from game to game. It shows the lake for one fish and gives you back <code>close</code> to hide it and <code>result</code> to wait for. That <code>result</code> is a <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises" {...ext}>promise</a>, JavaScript's way of handing over something it doesn't have yet. The code after <code>await</code> waits until you resolve that promise, with the fish or with <code>null</code> if it got away.</p>
      <Code src={goFishing} label="The code that opens the fishing" />
      <p>I'd test it with a stand-in lake that hands back a fish after a second, before drawing any water. The real one should ignore the button until it's been let go once, or the press that opens the fishing casts the rod too.</p>

      <Section title="How to make one button do everything" />
      <p>I wanted the controls to be as intuitive as the fishing in farming sims, so everything runs on one button. The game keeps one word for what it's doing now, which programmers call a state. That word decides what a press means: in "ready" it swings the rod, in "wait" it pulls the float in too soon and in "bite" it hooks the fish. The game also remembers each press until its loop next checks the button, because a quick tap can start and end in between.</p>
      <Wide><States /></Wide>
      <p>My first version of the button had seven labels, one of which just said "Wait", as if a player needed telling. Now it only says how to press. Rehome, which throws the fish back, got a press of its own once I'd played the game through, because it used to run straight into the next cast.</p>
      <p>I put the best fish furthest out, which makes a cast worth getting right. When the float lands, the game picks from the fish that cast could reach. I used to write their sizes along the lake bed too, until I took them off, because the deeper depths speak for themselves.</p>

      <Section title="How to time the bite" />
      <p>If every wait were the same length you'd soon learn when to press, so mine is picked at random, between {NORMAL.waitMin} and {NORMAL.waitMax} seconds, with up to three nibbles to fool you. Then you get {NORMAL.hookWindow * 1000} milliseconds to press. Adults in a lab took 231 milliseconds on average to press a button when a target flashed up,<Fn n={5} /> without any nibbles to ignore.</p>
      <Wide><Bite /></Wide>
      <p>I count each timer in seconds, because one that counts screen redraws runs twice as fast on a screen that draws 120 times a second as on one that draws 60.<Fn n={6} /></p>

      <Section title="How to run the fight" />
      <p>The fight runs on the same button: hold it to lift a block of liquid and let go to drop it. I start the fish {NORMAL.startProgress * 100}% caught, then add {NORMAL.fillRate * 100}% for every second you keep it inside the liquid and take off {NORMAL.drainRate * 100}% for every second it's outside, so keeping it in half the time still loses it. I left out a progress bar, because the fish comes nearer the jetty as you win.</p>
      <Code src={fight} label="The code that runs the fight" />
      <p><code>DRAG</code> keeps slowing the liquid down, or it would sail past the fish at every correction. To check the difficulty I had a computer play, seeing the fish {LATE} seconds late. On FISH MAN's settings it lands every Moss Perch and {data.whale}% of Star Whales. Change how the liquid moves below, where a depth is the height of the water, to see what it makes of yours.</p>
      <Wide><Fight /></Wide>
      <p>Every result used to come with a line of advice, until I decided to stop explaining. Now it's one word: Hooked or Missed.</p>

      <Section title="How to give each fish its own way of swimming" />
      <p>All ten fish swim by one rule: pick a height, swim to it, change your mind. The harder ones go further, swim faster, change their minds more often and leave you less liquid to keep them in.</p>
      <Wide><Swim /></Wide>
      <p>Then I found that anyone who hooked a Moss Perch and never pressed again landed it three times in four,<Fn n={2} k="b" /> because the liquid rests on the bottom and catches whatever settles there. Now a fish in liquid that's lying on the bottom dashes upwards if nobody has pressed for two seconds, which brings that down to about one in nine.</p>

      <Section title="How to save each fish and hand it over" />
      <p>I'd save each fish the moment it's landed, because someone will land the whale and then shut the laptop. Bait I'd save when the line goes out, or anyone could close the game and get theirs back. Pull the plug below at any moment to see what each way loses.</p>
      <Wide><Saving /></Wide>
      <p>The fish is the only thing I hand back, because whether it means dinner or money is up to the bigger game.</p>

      <Section title="How to draw fishing with simple shapes" />
      <p>FISH MAN in the browser has no artwork, so every fish has to be known by its outline. My first ten were stock shapes, one of them just a moon, so I redrew them all from the silhouettes of real animals. The angler's tail used to wag on a timer, which looked like amateur animation, so now the whole body casts, leans and reels with the line. The water is a row of columns that pull on their neighbours, which is how a splash travels as a wave.</p>
      <Wide><Layers /></Wide>
      <p>When a fish comes out the game stops, for 50 milliseconds if it's small and 140 if it's the whale, so you can feel the difference. The colour of the card says how rare it is, so there's no need for a word.</p>

      <Section title="How to let everyone play" />
      <p>A game about quick reactions shuts out anyone without them, so FISH MAN has an Easier setting where the bite waits for ever, the liquid is taller and the fish is slower. A computer player that sees a hooked Star Whale a second late wins {late("normal")}% of fights on the normal setting and {late("easier")}% on Easier.</p>
      <Wide><Everyone /></Wide>
      <p>You can also press once to lift the liquid and again to drop it,<Fn n={7} /> switch off the screen shake,<Fn n={8} /> or play Easier by ear, with a screen reader calling "up" and "down" through the fight.<Fn n={9} /></p>

      <Section title="How to put fishing into Halo" />
      <p>Halo has no fishing so far, though the fish are already there: in Halo: Reach you can kill them and they float to the surface.<Fn n={10} /> All that's missing is a rod. If the job falls to you, pause the aliens before the first cast.</p>

      <Footnotes notes={[
        <>Where each game's fishing is described. Stardew Valley: <a href="https://www.pcgamer.com/games/life-sim/a-lot-of-people-hate-it-but-i-think-its-fun-eric-barone-backs-stardew-valleys-fishing-minigame-but-does-admit-that-it-starts-too-hard" {...ext}>PC Gamer</a>, 30 April 2025. Final Fantasy XV: <a href="https://www.rpgsite.net/feature/5109-final-fantasy-xv-guide-how-to-fish-properly-to-raise-your-fishing-level-and-earn-ap-quickly" {...ext}>RPG Site</a>, 29 November 2016. Hollow Knight: Silksong, which gained fishing in its free Sea of Sorrow expansion: <a href="https://www.nintendolife.com/guides/hollow-knight-silksong-sea-of-sorrow-all-fish-locations" {...ext}>Nintendo Life</a>, 18 December 2026; <a href="https://www.teamcherry.com.au/blog/sos-release" {...ext}>Team Cherry</a>, 11 December 2026. Cult of the Lamb: <a href="https://digitaltrends.com/gaming/cult-of-the-lamb-fishing-guide" {...ext}>Digital Trends</a>, 16 August 2022. Sea of Stars: <a href="https://www.gamerguides.com/sea-of-stars/guide/minigames/fishing/how-to-fish-in-sea-of-stars" {...ext}>Gamer Guides</a>, updated 3 November 2023.</>,
        <>FISH MAN's own rules, from the game's code, December 2026. They run in steps of a sixtieth of a second. The computer player's results come from simulated fights: 200 each time you change a setting, 1,000 for each point on the chart of how late the computer reacts. The player who never presses had 1,000 fights as well.</>,
        <>Rebekah Valentine, <a href="https://kotaku.com/stardew-valley-destiny-2-fishing-minigames-2000723185" {...ext}>From Stardew Valley To Destiny 2, Here's Why We All Love Fishing Minigames</a>, Kotaku, 11 August 2026.</>,
        <>Nintendo, Iwata Asks: The Legend of Zelda: Ocarina of Time 3D, <a href="https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-The-Legend-of-Zelda-Ocarina-of-Time-3D/Vol-3-Original-Development-Staff-Part-2/4-Making-the-Fishing-Game/4-Making-the-Fishing-Game-216424.html" {...ext}>Making the Fishing Game</a>.</>,
        <>Woods and others, <a href="https://www.frontiersin.org/articles/10.3389/fnhum.2015.00131/full" {...ext}>Factors influencing the latency of simple reaction time</a>, Frontiers in Human Neuroscience, 26 March 2015, from 1,469 people aged 18 to 65. The target was a bull's-eye flashed on a screen.</>,
        <>MDN Web Docs on <a href="https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame" {...ext}>requestAnimationFrame</a>, which gives 60 times a second as the most common speed and 120 as widely used. Most browsers pause it in a tab nobody is looking at, so count no more than a tenth of a second at a time, or the first count back covers the whole time away. Glenn Fiedler's <a href="https://gafferongames.com/post/fix_your_timestep/" {...ext}>Fix Your Timestep!</a>, 10 June 2004, explains how to keep a game's physics in even steps whatever the screen does.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-107-input" {...ext}>107 on input</a>, which says to avoid long holds or to offer another way.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-117-visual-distractions-motion" {...ext}>117 on motion</a>.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues" {...ext}>103 on additional cues</a>, which says that anything critical that's seen should also be heard or felt.</>,
        <>Halopedia, <a href="https://www.halopedia.org/Fish" {...ext}>Fish</a>, read on 25 December 2026. No fishing turned up in any Halo game released or announced by that date.</>,
      ]} />
    </Article>
  );
}
