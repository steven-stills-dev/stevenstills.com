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
import Turning from "./Turning";
import data from "./data.json";
import { LATE } from "./facts";
import fight from "./fightStep.js?raw";
import goFishing from "./goFishing.js?raw";
import "../../components/squad/squad.css";

const ext = { target: "_blank", rel: "noopener" };
/** The Godot blocks in the order they're printed. Those that name the same file, joined in that order, are that file. */
const godot: Record<string, string> = import.meta.glob("./godot/*.gd", { query: "?raw", import: "default", eager: true });
const gd = (name: string) => godot[`./godot/${name}.gd`];
const SCENES = `# lake.tscn
Lake      CanvasLayer  lake.gd
  Water   Node2D       water.gd
  Float   Polygon2D
  Liquid  ColorRect
  Card    ColorRect
  Fish    Polygon2D
  Word    Label

# world.tscn
World     Node2D       world.gd`;
/** The computer's chance with a Bossy Rectangle when it sees the fish a second late. */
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
      <p>My first version of the button had seven labels, one of which just said "Wait", as if a player needed telling. Now it only says how to press. Rehome, which throws the fish back, got a press of its own once I'd played the game through, because it used to run straight into the next cast. In the full game the card that shows off your catch takes a press too, because putting it away used to throw the fish back as well.</p>
      <p>I put the best fish furthest out, which makes a cast worth getting right. When the float lands, the game picks from the fish that cast could reach. I used to write their sizes along the lake bed too, until I took them off, because the deeper depths speak for themselves.</p>

      <Section title="How to time the bite" />
      <p>If every wait were the same length you'd soon learn when to press, so mine is picked at random, between {NORMAL.waitMin} and {NORMAL.waitMax} seconds, with up to three nibbles to fool you. Then you get {NORMAL.hookWindow * 1000} milliseconds to press. Adults in a lab took 231 milliseconds on average to press a button when a target flashed up,<Fn n={5} /> without any nibbles to ignore.</p>
      <Wide><Bite /></Wide>
      <p>I count each timer in seconds, because one that counts screen redraws runs twice as fast on a screen that draws 120 times a second as on one that draws 60.<Fn n={6} /></p>

      <Section title="How to run the fight" />
      <p>The fight runs on the same button: hold it to lift a block of liquid and let go to drop it. I start the fish {NORMAL.startProgress * 100}% caught, then add {NORMAL.fillRate * 100}% for every second the liquid holds it and take off {NORMAL.drainRate * 100}% for every second it doesn't, so holding it half the time is only just enough. I left out a progress bar, because the fish comes nearer the jetty as you win.</p>
      <Code src={fight} label="The code that runs the fight" />
      <p><code>DRAG</code> keeps slowing the liquid down, or it would sail past the fish at every correction. <code>GIVE</code> is there because the fight felt broken when I played it: a fish on the move kept getting away while it still looked safe in the liquid. Now the liquid stretches by up to a tenth of the depth to keep hold of it.</p>
      <p>I check the difficulty by having a computer play, but it never warned me about any of that, because it played too well. So I made it worse at fishing: it sees everything {LATE} seconds late, misjudges where the fish is and makes up its mind only five times a second. On FISH MAN's settings it still lands every Basic Square and {data.whale}% of Bossy Rectangles, the hardest fish of the ten. Change how the liquid moves below, where a depth is the height of the water, to see what it makes of yours.</p>
      <Wide><Fight /></Wide>
      <p>Every result used to come with a line of advice, until I decided to stop explaining. Now it's one word: Hooked or Missed.</p>

      <Section title="How to give each fish its own way of swimming" />
      <p>All ten fish swim by one rule: pick a height, swim to it, change your mind. The harder ones go further, swim faster, change their minds more often and leave you less liquid to keep them in.</p>
      <Wide><Swim /></Wide>
      <p>Then I found that anyone who hooked a Basic Square and never pressed again landed it nine times in ten,<Fn n={2} k="b" /> because the liquid rests on the bottom and catches whatever settles there. Now a fish makes a dash for it once the liquid has lain at the bottom or the top for two seconds, so on the normal setting nobody lands one by doing nothing or by holding the button down.</p>

      <Section title="How to save each fish and hand it over" />
      <p>I'd save each fish the moment it's landed, because someone will land the Bossy Rectangle and then shut the laptop. Bait I'd save when the line goes out, or anyone could close the game and get theirs back. Pull the plug below at any moment to see what each way loses.</p>
      <Wide><Saving /></Wide>
      <p>The fish is the only thing I hand back, because whether it means dinner or money is up to the bigger game.</p>

      <Section title="How to draw fishing with simple shapes" />
      <p>FISH MAN's first ten fish were stock shapes, one of them just a moon. I redrew them all from the silhouettes of real animals and forgot the point of this was to show that context means you don't need to be explicit with your design, like in <a href="/squad">SQUAD</a> and <a href="/double-ended-tower-defence">SCRUM</a>. The water and the line already tell you it's a fish, so now all ten are squares and rectangles, down to names like Moody Square and Chubb-esque Rectangle.</p>
      <p>At eye level, a box turning on the spot only ever shows you two rectangles, its side and its end, so that's all I draw. The side narrows with the cosine of the turn while the end widens with the sine, in a darker shade to tell them apart. Each fish is at least two blocks joined nose to tail and every block follows the one in front a little late, so the whole body bends as it swims. Move the slider to turn all ten.</p>
      <Wide><Turning /></Wide>
      <p>The angler's tail used to wag on a timer, which looked like amateur animation, so now the whole body casts, leans and reels with the line. The water is a row of columns that pull on their neighbours, which is how a splash travels as a wave.</p>
      <Wide><Layers /></Wide>
      <p>When a fish comes out the game stops, for 50 milliseconds if it's small and 140 if it's huge, so you can feel the difference. The colour of the card says how rare it is, so there's no need for a word. The throw back was over too quickly when I first played it, so now it takes {NORMAL.homeTime} seconds and slows down at the top, where the fish hangs in the air before it dives.</p>

      <Section title="How to let everyone play" />
      <p>A game about quick reactions shuts out anyone without them, so FISH MAN has an Easier setting where the bite waits for ever, the liquid is taller and the fish is slower. A computer player that sees a hooked Bossy Rectangle a second late wins {late("normal")}% of fights on the normal setting and {late("easier")}% on Easier.</p>
      <Wide><Everyone /></Wide>
      <p>You can also press once to lift the liquid and again to drop it,<Fn n={7} /> switch off the screen shake,<Fn n={8} /> or play Easier by ear, with a screen reader calling "up" and "down" through the fight.<Fn n={9} /></p>

      <Section title="How to code the fishing in Godot" />
      <p>FISH MAN was made in Godot, a free tool for making games, before I rebuilt it for the browser, so I'll finish where it started. The code is GDScript, Godot's own language, for version 4.7.<Fn n={10} /> Clear out whatever Godot puts in a new script, then add each block to the bottom of the file it names and expect errors until the last one is in.</p>
      <p>In the Input Map, where Godot keeps a game's buttons, add an action called <code>fish</code> with a key, a mouse button and a gamepad button. Next build the two files below, which Godot calls scenes,<Fn n={11} /> using exactly these names because the code looks for them. Attach each script to the part it sits beside and make the other three in the FileSystem dock.</p>
      <Code src={SCENES} label="The two scenes: the name of each part, what kind it is and its script" />
      <p>Draw the float as a small square around (0, 0), make the card bigger than your fish and put the word wherever you like. The fish needs a colour that shows up on the liquid, the water and the card.</p>
      <h3>Describing a fish</h3>
      <p>The Godot version has fifty fish, each in a file that Godot calls a resource,<Fn n={12} /> so a new fish needs no new code. I'd draw each outline as a <code>Polygon2D</code> in the editor and copy its points across. Make at least one of your fish small, because a short cast can't reach anything bigger.</p>
      <Code src={gd("01-fish_kind")} label="The code that describes a fish" />
      <h3>Pausing the world</h3>
      <p>Pausing the tree, Godot's name for everything in your running game, also stops the world hearing the button.<Fn n={13} /> The signal called <code>landed</code> then does what the promise did in the JavaScript. An early press costs no more bait, because losing the fish is the only failure I wanted.</p>
      <Code src={gd("02-world")} label="The code that opens the fishing in Godot" />
      <h3>Reading the button</h3>
      <p>I'd run the lake from <code>_physics_process</code>, which Godot calls 60 times a second on any screen. A quick tap still counts, because <code>is_action_just_pressed</code> says yes even when the button has already come back up.<Fn n={14} /></p>
      <Code src={gd("03-lake")} label="The code that decides what a press does" />
      <h3>Timing the bite</h3>
      <p>Godot's <code>create_timer</code> looks made for the wait, but an early press wouldn't stop that timer and the old bite would turn up in the next cast. I'd count the seconds in <code>clock</code>, which starts again with every state.</p>
      <Code src={gd("04-lake")} label="The code that picks the fish and the wait" />
      <h3>Running the fight</h3>
      <p>I kept the picture out of the fight, because a fight that's only numbers can be played over and over by a computer, which is how I check the difficulty.</p>
      <Code src={gd("05-fight")} label="The code that runs the fight in Godot" />
      <h3>Moving the fish</h3>
      <p>The fish has a small chance of changing its mind at every step. Multiplying <code>turns</code> by <code>delta</code> makes those chances add up to about <code>turns</code> changes a second.</p>
      <Code src={gd("06-fight")} label="The code that makes the fish swim" />
      <h3>Saving the catch</h3>
      <p>I'd write the new save in a second file before replacing the old one, so a power cut halfway through can't spoil both. I'd save each fish by name, because Godot can save whole objects, code and all, then run that code when it loads them.<Fn n={15} /></p>
      <p>Spent bait never comes back, because earning more is up to your own game. To start again, choose Project &gt; Open User Data Folder and delete <code>fishing.save</code>.</p>
      <Code src={gd("07-world")} label="The code that saves the bait and the fish" />
      <h3>Placing the shapes</h3>
      <p>The <code>remap</code> line does the progress bar's job at every redraw, turning <code>caught</code> into pixels so that the fish comes nearer the jetty as you win. I stretch the liquid to the fish here as well, or the picture would disagree with the fight. The jetty and the angler are yours to draw, to the left of <code>JETTY</code>.</p>
      <Code src={gd("08-lake")} label="The code that puts each shape in its place" />
      <h3>Moving the water</h3>
      <p>The 1500 pulls neighbouring columns level, the 14 brings them back to rest and the 1.7 wears the wave out. Work out every speed before moving any column, as the two loops do, or one splash throws the water off the screen.</p>
      <Code src={gd("09-water")} label="The code that moves and draws the water" />
      <h3>Adding impact to the catch</h3>
      <p>I'd set effects off in <code>go</code>, because it runs once as the state changes and <code>_physics_process</code> runs 60 times a second. Slowing the engine slows its timers too, so without the last <code>true</code> in <code>create_timer</code> a huge fish's 140 milliseconds would last nearly three seconds.<Fn n={16} /></p>
      <Code src={gd("10-lake")} label="The code that answers each change of state" />
      <h3>Letting everyone play</h3>
      <p>Easier is the same game with a second set of numbers, so I keep the two sets side by side.</p>
      <Code src={gd("11-tuning")} label="The numbers for the normal and Easier settings" />
      <p>The switches below belong in your settings menu, which only has to set <code>Lake.easier</code> to <code>true</code> before the lake opens. With <code>speak</code> on, Godot calls "up" and "down" in a voice the phone or computer already has.<Fn n={17} /></p>
      <Code src={gd("12-lake")} label="The code for the switches, single presses and playing by ear" />
      <p>Once every block is in, make one small fish and one huge one in the FileSystem dock, with Create New &gt; Resource and then FishKind. Add both to the lake's <code>kinds</code>, run <code>world.tscn</code> and press your button. I'd keep changing the numbers until you can feel which fish is on the line. The other forty-eight can wait.</p>

      <Footnotes notes={[
        <>Where each game's fishing is described. Stardew Valley: <a href="https://www.pcgamer.com/games/life-sim/a-lot-of-people-hate-it-but-i-think-its-fun-eric-barone-backs-stardew-valleys-fishing-minigame-but-does-admit-that-it-starts-too-hard" {...ext}>PC Gamer</a>, 30 April 2025. Final Fantasy XV: <a href="https://www.rpgsite.net/feature/5109-final-fantasy-xv-guide-how-to-fish-properly-to-raise-your-fishing-level-and-earn-ap-quickly" {...ext}>RPG Site</a>, 29 November 2016. Hollow Knight: Silksong, which gained fishing in its free Sea of Sorrow expansion: <a href="https://www.nintendolife.com/guides/hollow-knight-silksong-sea-of-sorrow-all-fish-locations" {...ext}>Nintendo Life</a>, 18 December 2026; <a href="https://www.teamcherry.com.au/blog/sos-release" {...ext}>Team Cherry</a>, 11 December 2026. Cult of the Lamb: <a href="https://digitaltrends.com/gaming/cult-of-the-lamb-fishing-guide" {...ext}>Digital Trends</a>, 16 August 2022. Sea of Stars: <a href="https://www.gamerguides.com/sea-of-stars/guide/minigames/fishing/how-to-fish-in-sea-of-stars" {...ext}>Gamer Guides</a>, updated 3 November 2023.</>,
        <>FISH MAN's own rules, from the game's code, December 2026. They run in steps of a sixtieth of a second. The computer player can be wrong about where the fish is by up to 12% of the depth. Its results come from simulated fights: 200 each time you change a setting, 1,000 for each point on the chart of how late it reacts. The player who never presses had 1,000 fights as well.</>,
        <>Rebekah Valentine, <a href="https://kotaku.com/stardew-valley-destiny-2-fishing-minigames-2000723185" {...ext}>From Stardew Valley To Destiny 2, Here's Why We All Love Fishing Minigames</a>, Kotaku, 11 August 2026.</>,
        <>Nintendo, Iwata Asks: The Legend of Zelda: Ocarina of Time 3D, <a href="https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-The-Legend-of-Zelda-Ocarina-of-Time-3D/Vol-3-Original-Development-Staff-Part-2/4-Making-the-Fishing-Game/4-Making-the-Fishing-Game-216424.html" {...ext}>Making the Fishing Game</a>.</>,
        <>Woods and others, <a href="https://www.frontiersin.org/articles/10.3389/fnhum.2015.00131/full" {...ext}>Factors influencing the latency of simple reaction time</a>, Frontiers in Human Neuroscience, 26 March 2015, from 1,469 people aged 18 to 65. The target was a bull's-eye flashed on a screen.</>,
        <>MDN Web Docs on <a href="https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame" {...ext}>requestAnimationFrame</a>, which gives 60 times a second as the most common speed and 120 as widely used. Most browsers pause it in a tab nobody is looking at, so count no more than a tenth of a second at a time, or the first count back covers the whole time away. Glenn Fiedler's <a href="https://gafferongames.com/post/fix_your_timestep/" {...ext}>Fix Your Timestep!</a>, 10 June 2004, explains how to keep a game's physics in even steps whatever the screen does.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-107-input" {...ext}>107 on input</a>, which says to avoid long holds or to offer another way.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-117-visual-distractions-motion" {...ext}>117 on motion</a>.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues" {...ext}>103 on additional cues</a>, which says that anything critical that's seen should also be heard or felt.</>,
        <><a href="https://godotengine.org" {...ext}>Godot</a>, which is free and open source. The GDScript here runs as one project in version 4.7.2, where its fight matches FISH MAN's own step for step.</>,
        <>Godot's manual on <a href="https://docs.godotengine.org/en/4.7/tutorials/inputs/input_examples.html#inputmap" {...ext}>the Input Map</a> and <a href="https://docs.godotengine.org/en/4.7/getting_started/step_by_step/nodes_and_scenes.html" {...ext}>scenes</a>.</>,
        <>Godot's manual on <a href="https://docs.godotengine.org/en/4.7/tutorials/scripting/resources.html" {...ext}>resources</a>.</>,
        <>Godot's manual on <a href="https://docs.godotengine.org/en/4.7/tutorials/scripting/pausing_games.html" {...ext}>pausing games</a>.</>,
        <>Godot's manual on <a href="https://docs.godotengine.org/en/4.7/classes/class_input.html#class-input-method-is-action-just-pressed" {...ext}>is_action_just_pressed</a> and <a href="https://docs.godotengine.org/en/4.7/classes/class_engine.html#class-engine-property-physics-ticks-per-second" {...ext}>physics_ticks_per_second</a>, which is 60 until you change it.</>,
        <>Godot's manual on <a href="https://docs.godotengine.org/en/4.7/classes/class_fileaccess.html#class-fileaccess-method-get-var" {...ext}>get_var</a>, which leaves whole objects out unless you ask for them. The save goes in <a href="https://docs.godotengine.org/en/4.7/tutorials/io/data_paths.html" {...ext}>user://</a>, the folder for a player's own files.</>,
        <>Godot's manual on <a href="https://docs.godotengine.org/en/4.7/classes/class_scenetree.html#class-scenetree-method-create-timer" {...ext}>create_timer</a>.</>,
        <>Godot's manual on <a href="https://docs.godotengine.org/en/4.7/classes/class_displayserver.html#class-displayserver-method-tts-speak" {...ext}>tts_speak</a>, which works on Android, iOS, Linux, macOS, Windows and the web.</>,
      ]} />
    </Article>
  );
}
