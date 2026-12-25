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
      <p>My own is called <a href="https://fishman.stevenstills.com" {...ext}>FISH MAN</a>, and the version you can play in a browser has ten fish, one button and an angler who is a square. The pictures here run on its real rules.<Fn n={2} /> If you've never made a minigame, <a href="/first-minigame">pouring a drink</a> is a gentler start.</p>

      <Section title="How to decide what the fishing is for" />
      <p>Fishing is a second game inside your first, so decide what it gives the first one. Corey Willis, who worked on the fishing in Destiny 2, says a fishing minigame has to serve the game around it.<Fn n={3} /> Fishing can also be a rest: Kazuaki Morita made it for The Legend of Zelda: Ocarina of Time as a breather from building a boss.<Fn n={4} /> Write down what your player has afterwards that they didn't have before, even if it's only five minutes when nothing tried to kill them.</p>

      <Section title="How to open the fishing and pause the world" />
      <p>Stop the world when the fishing opens, and give the button to the fishing until it closes. Switch off either one below to see what goes wrong.</p>
      <Wide><Pause /></Wide>
      <p>In the code below, <code>openLake</code> is yours to write. It shows the lake for one fish and returns <code>close</code>, which hides the lake, and <code>result</code>, a <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises" {...ext}>promise</a>, which is how JavaScript hands over something it doesn't have yet. The lines after <code>await</code> don't run until you resolve the promise, with the fish or with <code>null</code> if it got away.</p>
      <Code src={goFishing} label="The code that opens the fishing" />
      <p>Try it first with a stand-in lake that hands back a fish after a second, before you draw any water. When the real lake is ready, ignore the button until it has been let go once, or the press that opens the fishing casts the rod.</p>

      <Section title="How to make one button do everything" />
      <p>Give the game one word for what it's doing now, and let that word decide what a press means. In "ready" a press swings the rod, in "wait" it pulls the float in too soon, and in "bite" the same press hooks the fish. Programmers call the word a state, and a cast in FISH MAN has eight: ready, charge, fly, wait, bite, reel, then caught or lost. Remember each press until your loop next checks the button, because a quick tap can start and end between one check and the next.</p>
      <Wide><States /></Wide>
      <p>Put the best fish furthest out, which makes a cast worth getting right. In "charge" the cast grows while you hold the button and then shrinks again, so there's a right moment to let go. When the float lands, pick a fish from those the cast can reach.</p>

      <Section title="How to time the bite" />
      <p>Make every wait a different length, or players will learn when to press. FISH MAN's float waits between {NORMAL.waitMin} and {NORMAL.waitMax} seconds, picked at random, with up to three nibbles to fool you. Then the float goes under and you have {NORMAL.hookWindow * 1000} milliseconds, three quarters of a second, to press. Adults in a lab took 231 milliseconds on average to press a button when a target flashed up,<Fn n={5} /> and they had no nibbles to ignore.</p>
      <Wide><Bite /></Wide>
      <p>The states "fly", "wait" and "bite" end by themselves, so give each one a timer, and take off the seconds that have passed every time the screen is drawn. A timer that counts drawings instead runs twice as fast on a screen that draws 120 a second as on one that draws 60.<Fn n={6} /></p>

      <Section title="How to run the fight" />
      <p>In "reel", hold the button to lift a block of liquid, let go to drop it, and keep the fish inside. The fish starts in the middle of the liquid, {NORMAL.startProgress * 100}% caught, gains {NORMAL.fillRate * 100}% a second inside it and loses {NORMAL.drainRate * 100}% a second outside. At 100% it's landed and at 0% it's gone. The fish comes nearer the jetty as you win, so you don't need a progress bar.</p>
      <Code src={fight} label="The code that runs the fight" />
      <p><code>DRAG</code> keeps slowing the liquid down, or it would sail past the fish at every correction. Change how the liquid moves below, where a depth is the height of the water, and see how often a computer player, which sees the fish {LATE} seconds late, lands it. On FISH MAN's own settings it lands every Moss Perch and {data.whale}% of Star Whales.</p>
      <Wide><Fight /></Wide>
      <p>When a fish gets away, say why, and have <code>close</code> ignore the button for a second before it hides the lake, because the player's thumb is still busy.</p>

      <Section title="How to give each fish its own way of swimming" />
      <p>Every fish in FISH MAN picks a height near its own, swims to it and changes its mind. The easiest fish pick a height at most 27% of the depth away, and a harder fish goes further, swims faster, changes its mind more often and gives you less liquid to keep it in. The height it picks next sets each kind apart: smooth fish drift, darts jump further, floaters make for the top, sinkers for the bottom, and the whale, the only mixed one, drifts until it jumps.</p>
      <Wide><Swim /></Wide>
      <p>Watch for a fish that settles on the bottom, because the liquid rests there and catches it by itself. Mine dash upwards from there once nobody has pressed for two seconds. Without the dash, a player who hooks a Moss Perch and never presses again lands three in four.<Fn n={2} k="b" /></p>

      <Section title="How to save each fish and hand it over" />
      <p>Save each fish the moment it's landed, because someone will land the whale and then shut the laptop. If your fishing uses bait, save that when the line goes out, or closing the game gets the bait back. Pull the plug below at any moment to compare saving as you go with saving at the end.</p>
      <Wide><Saving /></Wide>
      <p>Hand your game the fish and nothing else, and let it decide whether that means dinner or money.</p>

      <Section title="How to draw fishing with simple shapes" />
      <p>Use shapes people can tell apart without colour, and let movement do the rest. The browser version of FISH MAN has no artwork: code draws a square, ten outlines and a row of water columns that pull on their neighbours, so a splash travels as a wave. The line sags while you wait and pulls tight on a bite, which bends the rod. A fish leaving the water throws up drops, more of them for a bigger fish, and the angler leans back against its weight.</p>
      <Wide><Layers /></Wide>
      <p>As a fish comes out the screen also shakes and the game stops, for 50 milliseconds if it's small and 140 if it's the whale.</p>

      <Section title="How to let everyone play" />
      <p>Give people a way round anything that needs quick hands: on FISH MAN's Easier setting the bite waits for ever, the liquid is taller and the fish is slower. Once a Star Whale is hooked, a computer player that sees it a second late wins {late("normal")}% of fights on the normal setting and {late("easier")}% on Easier.</p>
      <Wide><Everyone /></Wide>
      <p>FISH MAN also lets you press once to lift the liquid and again to drop it,<Fn n={7} /> switch off the screen shake,<Fn n={8} /> or play the Easier setting by ear, as a screen reader calls "up" and "down" through the fight.<Fn n={9} /></p>

      <Section title="How to put fishing into Halo" />
      <p>Halo has no fishing so far, but the fish are already there, and in Halo: Reach you can kill them and they float to the surface.<Fn n={10} /> All that's missing is a rod and somewhere to put them. If the job falls to you, pause the aliens before the first cast.</p>

      <Footnotes notes={[
        <>Where each game's fishing is described. Stardew Valley: <a href="https://www.pcgamer.com/games/life-sim/a-lot-of-people-hate-it-but-i-think-its-fun-eric-barone-backs-stardew-valleys-fishing-minigame-but-does-admit-that-it-starts-too-hard" {...ext}>PC Gamer</a>, 30 April 2025. Final Fantasy XV: <a href="https://www.rpgsite.net/feature/5109-final-fantasy-xv-guide-how-to-fish-properly-to-raise-your-fishing-level-and-earn-ap-quickly" {...ext}>RPG Site</a>, 29 November 2016. Hollow Knight: Silksong, which gained fishing in its free Sea of Sorrow expansion: <a href="https://www.nintendolife.com/guides/hollow-knight-silksong-sea-of-sorrow-all-fish-locations" {...ext}>Nintendo Life</a>, 18 December 2026, and <a href="https://www.teamcherry.com.au/blog/sos-release" {...ext}>Team Cherry</a>, 11 December 2026. Cult of the Lamb: <a href="https://digitaltrends.com/gaming/cult-of-the-lamb-fishing-guide" {...ext}>Digital Trends</a>, 16 August 2022. Sea of Stars: <a href="https://www.gamerguides.com/sea-of-stars/guide/minigames/fishing/how-to-fish-in-sea-of-stars" {...ext}>Gamer Guides</a>, updated 3 November 2023.</>,
        <>FISH MAN's own rules, from the game's code, December 2026. They run in steps of a sixtieth of a second. The computer player's results come from simulated fights: 200 each time you change a setting, and 1,000 for each point on the chart of how late the computer reacts. The player who never presses had 1,000 fights as well.</>,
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
