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
      <p>The fishing minigame is the staple minigame now, from Stardew Valley to Final Fantasy 15, Hollow Knight: Silksong, Cult of the Lamb, Destiny 2.<Fn n={1} /> The way the trend is going, we'll probably see a fishing minigame in the next instalment of Halo. So, let's learn the fundamentals of how and why to put a fishing minigame into any game you want to.</p>
      <p>I've whipped up some examples of game mechanics in this write-up with interactive images to understand decisions I made along the way. They all come from <a href="https://fishman.stevenstills.com" {...ext}>FISH MAN</a>,<Fn n={2} /> my own fishing game. If you've never built a minigame before, I'd start with <a href="/first-minigame">pouring a drink</a>.</p>

      <Section title="How to decide what the fishing is for" />
      <p>Work out what the fishing does for the game around it before you build any of it. Corey Willis, who worked on the fishing in Destiny 2, says it has to meet the needs of the game it sits in and splits the design into preparation, performance, payoff and prestige.<Fn n={3} /> In a fishing game that's collecting bait, landing the fish, what you get for it and somewhere to show it off. It doesn't always start with a plan like that. Kazuaki Morita built the fishing in The Legend of Zelda: Ocarina of Time as a breather from working on a boss.<Fn n={4} /></p>

      <p>FISH MAN has no bigger game around it, so I only needed the performance and a simple payoff. You get eight casts to score as many points as you can.</p>

      <Section title="How to open the fishing and pause the world" />
      <p>When the lake opens I pause the world and send the input (anything the player presses) to the lake instead. The world gets both back when it closes. Switch either one off below to see what goes wrong.</p>
      <Wide><Pause /></Wide>
      <p>I've left <code>openLake</code> for you to write, because it changes from game to game. It shows the lake for one fish and returns <code>close</code>, a function that hides the lake. It also returns <code>result</code>, the fish you're waiting for. <code>result</code> is a <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises" {...ext}>promise</a>, JavaScript's stand-in for a value that hasn't arrived yet. The code after <code>await</code> doesn't run until you resolve the promise, with the fish or with <code>null</code> if it got away.</p>
      <Code src={goFishing} label="The code that opens the fishing" />
      <p>Test this with a stub before drawing any water. That's a few lines standing in for code you haven't written yet, in this case a lake that hands back a fish after a second. When you write the real one, have it ignore the button until it's been let go once. Otherwise the press that opens the fishing casts the rod too.</p>

      <Section title="How to make one button do everything" />
      <p>I wanted the controls to be as intuitive as the fishing in farming sims, so everything runs on one button. I built it as a state machine. The game is always in one named state and the state decides what a press does. In "ready" it swings the rod, in "wait" it pulls the float in too soon and in "bite" it hooks the fish. I also store each press. The game runs on a loop that draws a picture, or frame, about 60 times a second and a quick tap can start and end between two of them, so it remembers the press until the loop next checks the button.</p>
      <Wide><States /></Wide>
      <p>The button started with seven labels and I cut them down to the ones that tell you how to press. When you catch something the full game shows it off on a card. Putting the card away takes one press and throwing the fish back, called Rehome, takes another. I split them up after playing it through, because they ran into each other and then into the next cast.</p>
      <p>The best fish are furthest out, so it's worth getting the cast right. When the float lands, the game picks from the fish that cast could reach. I took their sizes off the lake bed, because the deeper depths speak for themselves.</p>

      <Section title="How to time the bite" />
      <p>If every wait were the same length you'd soon learn when to press, so mine is random, between {NORMAL.waitMin} and {NORMAL.waitMax} seconds, with up to three nibbles to fool you. Then you have a timing window of {NORMAL.hookWindow * 1000} milliseconds to press. Adults in a lab took 231 milliseconds on average to press a button when a target flashed up.<Fn n={5} /> The Destiny 2 team also settled on a timed button press, with a bonus for perfect timing.<Fn n={3} k="b" /></p>
      <Wide><Bite /></Wide>
      <p>I count every timer in seconds with delta time, the time that's gone by since the last frame. A timer that counts frames runs twice as fast on a screen that draws 120 times a second as on one that draws 60.<Fn n={6} /></p>

      <Section title="How to run the fight" />
      <p>You fight the fish with the same button. Holding it lifts a block of liquid and letting go drops it. I start the fish {NORMAL.startProgress * 100}% caught, then add {NORMAL.fillRate * 100}% for every second the liquid holds it and take off {NORMAL.drainRate * 100}% for every second it doesn't, so holding it half the time is only just enough. I left out a progress bar, because the fish comes nearer the jetty as you win.</p>
      <Code src={fight} label="The code that runs the fight" />
      <p>Two of the settings in that code need explaining. <code>DRAG</code> slows the liquid down as it moves, otherwise it sails past the fish every time you correct it. <code>GIVE</code> is some forgiveness I added after playing it myself, because a fish on the move kept getting away while it still looked safe in the liquid and the fight felt broken. Now the liquid stretches by up to a tenth of the water's height to keep hold of it.</p>
      <p>I check the difficulty with a bot, a computer player that has the same fight hundreds of times. It missed that problem because its timing was perfect. Now it sees everything {LATE} seconds late, misjudges where the fish is and makes up its mind only five times a second. On FISH MAN's settings it lands every Basic Square, which is one of the easiest of the ten fish. It lands {data.whale}% of Bossy Rectangles, the hardest. Change how the liquid moves below to see how the bot does with your settings. Speeds are in depths a second and a depth is the full height of the water.</p>
      <Wide><Fight /></Wide>
      <p>I took out the line of advice I'd written for every result, so the game only says Hooked or Missed.</p>

      <Section title="How to give each fish its own way of swimming" />
      <p>All ten fish follow the same rule, which is to pick a height, swim to it and then change their mind. The harder ones swim further and faster, change their mind more often and leave you less liquid to keep them in.</p>
      <Wide><Swim /></Wide>
      <p>Then I found an exploit, a way of winning that I hadn't intended. Anyone who hooked a Basic Square and never pressed again landed it nine times in ten,<Fn n={2} k="b" /> because the liquid rests on the bottom and catches whatever settles there. Now a fish makes a dash for it once the liquid has lain at the bottom or the top for two seconds, so on the normal setting nobody lands one by doing nothing or by holding the button down.</p>

      <Section title="How to save each fish and hand it over" />
      <p>I'd save each fish the moment it's landed, in case someone lands the Bossy Rectangle and shuts the laptop. I'd save the bait when the line goes out, or players could get theirs back by closing the game (save scumming). Pull the plug below at any moment to see what each way loses.</p>
      <Wide><Saving /></Wide>
      <p>The fishing only hands back the fish and the bigger game decides what it's worth.</p>

      <Section title="How to draw fishing with simple shapes" />
      <p>FISH MAN's first ten fish were stock shapes and one of them was just a moon, so I redrew them all from the silhouettes of real animals. I'd forgotten the point of this, which was to show that context means you don't need to be explicit with your design, like in <a href="/squad">SQUAD</a> and <a href="/double-ended-tower-defence">SCRUM</a>. You can tell it's a fish from the water and the line, so I changed all ten to squares and rectangles and gave them names to match, like Moody Square and Chubb-esque Rectangle.</p>
      <p>A box turning on the spot at eye level only ever shows you two rectangles, its side and its end, so that's all I draw. The width of the side follows the cosine of the turn and the width of the end follows the sine. I made the end a darker shade to tell them apart. Each fish is at least two blocks joined nose to tail and every block follows the one in front a little late, which bends the whole body as it swims. Move the slider to turn all ten.</p>
      <Wide><Turning /></Wide>
      <p>The angler's tail used to wag on a timer, which looked like amateur animation. Now I set a pose for each thing he's doing and springs move him between them, so his whole body casts, leans and reels with the line.</p>
      <p>The water is a row of columns joined by springs. When a splash pushes one of them down it pulls on its neighbours and that sends a wave along the surface.</p>
      <Wide><Layers /></Wide>
      <p>I use hit stop when a fish comes out of the water. That's freezing the game for a moment so you feel the weight of the fish, for 50 milliseconds with a small one and 140 with a huge one. The colour of the card says how rare it is. Throwing it back takes {NORMAL.homeTime} seconds and the fish hangs in the air at the top, because the throw was over too quickly when I first played it.</p>

      <Section title="How to let everyone play" />
      <p>Fishing like this is hard to play if you don't have quick reactions, so FISH MAN has an Easier setting where the bite waits for ever, the liquid is taller and the fish is slower. A bot that sees a hooked Bossy Rectangle a second late wins {late("normal")}% of fights on the normal setting and {late("easier")}% on Easier.</p>
      <Wide><Everyone /></Wide>
      <p>You can also press once to lift the liquid and again to drop it,<Fn n={7} /> switch off the screen shake<Fn n={8} /> or play Easier by ear, with a screen reader calling "up" and "down" through the fight.<Fn n={9} /></p>

      <Section title="How to code the fishing in Godot" />
      <p>I made FISH MAN in Godot before I rebuilt it for the browser. Godot is a free game engine, the software that runs the loop and does the drawing for you. The code is GDScript, Godot's own language, for version 4.7.<Fn n={10} /> Clear out whatever Godot puts in a new script, then add each block to the bottom of the file it names. You'll see errors until the last one is in.</p>
      <p>In the Input Map, where Godot keeps a game's buttons, add an action called <code>fish</code> with a key, a mouse button and a gamepad button. Then build the two scenes below. A scene is a saved group of nodes, the parts a Godot game is made from.<Fn n={11} /> Use exactly these names, because the code looks for them. Attach each script to the node it sits beside and make the other three in the FileSystem dock.</p>
      <Code src={SCENES} label="The two scenes: the name of each node, what kind it is and its script" />
      <p>Draw the float as a small square around (0, 0), make the card bigger than your fish and put the word wherever you like. The fish needs a colour that shows up on the liquid, the water and the card.</p>
      <h3>Describing a fish</h3>
      <p>The Godot version has fifty fish. Each one is a resource, a file of data that Godot can load,<Fn n={12} /> so I can add a fish without writing any new code. Draw each outline as a <code>Polygon2D</code> in the editor and copy its points across. Make at least one of your fish small, because a short cast can't reach anything bigger.</p>
      <Code src={gd("01-fish_kind")} label="The code that describes a fish" />
      <h3>Pausing the world</h3>
      <p>Godot calls everything in your running game the tree. Pausing the tree also stops the world hearing the button.<Fn n={13} /> <code>landed</code> is a signal, a message one node sends for others to listen out for. It does the job the promise did in the JavaScript. Pressing too early doesn't cost any extra bait.</p>
      <Code src={gd("02-world")} label="The code that opens the fishing in Godot" />
      <h3>Reading the button</h3>
      <p>Run the lake from <code>_physics_process</code>, a function Godot calls 60 times a second on any screen. You don't need to store the press here, because <code>is_action_just_pressed</code> says yes even when the button has already come back up.<Fn n={14} /></p>
      <Code src={gd("03-lake")} label="The code that decides what a press does" />
      <h3>Timing the bite</h3>
      <p>Don't use Godot's <code>create_timer</code> for the wait, because an early press wouldn't stop that timer and the old bite would turn up in the next cast. I count the seconds in <code>clock</code>, which starts again with every state.</p>
      <Code src={gd("04-lake")} label="The code that picks the fish and the wait" />
      <h3>Running the fight</h3>
      <p>I kept all the drawing out of the fight. With only numbers in there a bot can play it over and over, which is how I check the difficulty.</p>
      <Code src={gd("05-fight")} label="The code that runs the fight in Godot" />
      <h3>Moving the fish</h3>
      <p>The fish has a small chance of changing its mind at every step. That chance is <code>turns</code> multiplied by <code>delta</code>, the delta time again, so it averages out at the number of changes a second you put in <code>turns</code>.</p>
      <Code src={gd("06-fight")} label="The code that makes the fish swim" />
      <h3>Saving the catch</h3>
      <p>Write the new save in a second file before replacing the old one, so a power cut halfway through can't spoil both. Save each fish by name. Godot can save whole objects with their code, but it would then run whatever code it found in the file when it loads them.<Fn n={15} /></p>
      <p>There's no way to earn more bait in this code, so you'll need to add one. To start again while you're testing, choose Project &gt; Open User Data Folder and delete <code>fishing.save</code>.</p>
      <Code src={gd("07-world")} label="The code that saves the bait and the fish" />
      <h3>Placing the shapes</h3>
      <p>The <code>remap</code> line turns <code>caught</code> into pixels on every frame, which moves the fish nearer the jetty as you win. I stretch the liquid to the fish here as well, so what you see matches what the fight is checking. Draw your own jetty and angler to the left of <code>JETTY</code>, the spot where a landed fish comes in.</p>
      <Code src={gd("08-lake")} label="The code that puts each shape in its place" />
      <h3>Moving the water</h3>
      <p>The water uses the same springs as the browser version. The 1500 is how hard neighbouring columns pull on each other, the 14 brings them back to rest and the 1.7 is the damping, which wears the wave out. Work out every speed before moving any column, as the two loops do, or one splash throws the water off the screen.</p>
      <Code src={gd("09-water")} label="The code that moves and draws the water" />
      <h3>Adding impact to the catch</h3>
      <p>Set effects off in <code>go</code>, because it runs once as the state changes and <code>_physics_process</code> runs 60 times a second. In Godot I do hit stop by slowing the engine right down, which slows its timers too. The last <code>true</code> in <code>create_timer</code> tells that timer to ignore the slowdown. Without it a huge fish's 140 milliseconds would last nearly three seconds.<Fn n={16} /></p>
      <Code src={gd("10-lake")} label="The code that answers each change of state" />
      <h3>Letting everyone play</h3>
      <p>Easier is the same game with a second set of numbers, so I keep the two sets side by side.</p>
      <Code src={gd("11-tuning")} label="The numbers for the normal and Easier settings" />
      <p>The switches below belong in your settings menu, which only has to set <code>Lake.easier</code> to <code>true</code> before the lake opens. With <code>speak</code> on, Godot calls "up" and "down" in a voice the phone or computer already has.<Fn n={17} /></p>
      <Code src={gd("12-lake")} label="The code for the switches, single presses and playing by ear" />
      <p>Once every block is in, make one small fish and one huge one in the FileSystem dock, with Create New &gt; Resource and then FishKind. Add both to the lake's <code>kinds</code>, run <code>world.tscn</code> and press your button. I'd keep changing the numbers until you can feel which of the two is on the line before adding any more.</p>

      <Footnotes notes={[
        <>Where each game's fishing is described. Stardew Valley: <a href="https://www.pcgamer.com/games/life-sim/a-lot-of-people-hate-it-but-i-think-its-fun-eric-barone-backs-stardew-valleys-fishing-minigame-but-does-admit-that-it-starts-too-hard" {...ext}>PC Gamer</a>, 30 April 2025. Final Fantasy XV: <a href="https://www.rpgsite.net/feature/5109-final-fantasy-xv-guide-how-to-fish-properly-to-raise-your-fishing-level-and-earn-ap-quickly" {...ext}>RPG Site</a>, 29 November 2016. Hollow Knight: Silksong, which gained fishing in its free Sea of Sorrow expansion: <a href="https://www.nintendolife.com/guides/hollow-knight-silksong-sea-of-sorrow-all-fish-locations" {...ext}>Nintendo Life</a>, 18 December 2026; <a href="https://www.teamcherry.com.au/blog/sos-release" {...ext}>Team Cherry</a>, 11 December 2026. Cult of the Lamb: <a href="https://digitaltrends.com/gaming/cult-of-the-lamb-fishing-guide" {...ext}>Digital Trends</a>, 16 August 2022. Destiny 2, which gained fishing in its Season of the Deep: <a href="https://www.pcgamer.com/destiny-2-fishing" {...ext}>PC Gamer</a>, 24 May 2023.</>,
        <>FISH MAN's own rules, from the game's code, December 2026. They run in steps of a sixtieth of a second. The bot can be wrong about where the fish is by up to 12% of the depth. Its results come from simulated fights: 200 each time you change a setting, 1,000 for each point on the chart of how late it reacts. The player who never presses had 1,000 fights as well.</>,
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
