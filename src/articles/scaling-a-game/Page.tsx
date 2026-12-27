import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import Code from "../../components/Code";
import { Fair, Prices } from "./Charts";
import Levels from "./Levels";
import Secret from "./Secret";
import Sinking from "./Sinking";
import Sizes from "./Sizes";
import Turning from "./Turning";
import data from "./data.json";
import sums from "./sums.js?raw";
import "../../components/fishman/fishman.css";
import "../../components/squad/squad.css";
import "./scaling.css";

const ext = { target: "_blank", rel: "noopener" };

export default function ScalingAGame() {
  return (
    <Article slug="scaling-a-game">
      <p>FISH MAN ABYSS is the sequel to <a href="https://fishman.stevenstills.com" {...ext}>FISH MAN</a>, the small fishing game I made with one lake. My note for it asked for a lure that "goes down, off screen down, and keeps sinking", different creatures at every level, gear to go "beyond reality and into the impossible" and "a warmer hat for fish man to wear". I called it "testing the scaling factor of a fishing game", which meant finding out if the first game still worked with more of everything.</p>
      <p>In the sequel you fish beside a glacier and stop the hook at any depth your line can reach. Each level is a layer of sea with its own creatures. You spend the points you earn on gear that lets you fish deeper. That's the gameplay loop, the part you keep repeating for as long as you play.</p>

      <Section title="Choosing one number to grow by" />
      <p>I set the scaling factor at four. Each level goes four times as deep as the one above, from 120 metres at the bottom of the shallows to 7,680 metres at the bottom of the abyss. That's just past the bottom of the real Southern Ocean, at 7,432 metres.<Fn n={1} /> The next level down would end at 30,720 metres. The deepest real ocean is about 10,935 metres,<Fn n={2} /> so the next level down doesn't match anywhere real.</p>
      <p>The points for a catch go up by four times a level too and so does the length of creature each rod is made for. That's exponential growth, so the numbers get big quickly. Try some others below.</p>
      <Wide><Levels /></Wide>

      <Section title="Sinking through every level in the same time" />
      <p>I couldn't let the waiting grow with the depth. The hook gets through the shallows in 1.7 seconds and at the same speed it would need 1 minute 49 seconds to reach the bottom of the abyss. So I fixed the time instead of the speed and on the normal setting every new level takes 1.7 seconds however deep it is. That means the hook is moving at about six kilometres a second by the bottom of the abyss. It isn't realistic, but a new level never takes longer to sink through than the first one did.</p>
      <p>Press Cast to race a hook at a steady speed against one that takes 1.7 seconds a level.</p>
      <Wide><Sinking /></Wide>

      <Section title="Drawing a giant beside a small fish" />
      <p>The screen stays the same size too and it has to show both a 28-centimetre fish called the bald notothen<Fn n={3} /> and a 45-metre sea devil. A real southern sea devil is an anglerfish that grows to 88 centimetres,<Fn n={4} /> so mine is about 50 times longer than it should be. If I'd drawn them both to scale, with the sea devil as wide as a phone's screen, the notothen would be less than half a millimetre long.</p>
      <p>I used something close to a square root scale instead, so a creature that's four times as long as another is drawn no more than twice as long beside FISH MAN. When a catch is still too big to fit, I shrink FISH MAN and the glacier. Press the picture to see everyone to scale.</p>
      <Wide><Sizes /></Wide>

      <Section title="Adding design to the fish" />
      <p>In the first game the fish are <a href="/fishing-minigame">squares and rectangles</a>, because context means you don't need to be explicit with your design. You can tell they're fish from the water and the line. Part of the escalation in the sequel is adding design, so I started from the silhouettes of real animals and drew them as flat outlines. They looked janky every time a fish changed direction.</p>
      <p>Halfway through a turn the fish should be facing you and a flat outline has nothing to show for that. I rebuilt each creature from a few simple solids, so the game can work out how it looks from any side. Move the slider to 90 degrees to see the difference.</p>
      <Wide><Turning /></Wide>

      <Section title="Pricing the gear" />
      <p>My note asked for equipment that could "go deep or trudge up bigger fish or make it easier to catch", so you spend your points on lines, rods and reels. My first prices grew by four like everything else, which made every line below the shallows take about as long to earn as the one before it. What I wanted was "rapid unlocks at the beginning for player satisfaction and slower earned unlocks later once players are really into the game play loop".</p>
      <p>So I made the price of gear grow by six. To check it I had a bot, a computer player, get through {data.games.toLocaleString("en-GB")} games with each set of prices and counted its casts.<Fn n={5} /> At the game's prices it needs one or two casts to buy its first line and about four to go from its third to its fourth.</p>
      <Wide><Prices /></Wide>

      <Section title="Keeping the fight fair" />
      <p>You land a creature by keeping it inside the catch window, a block of orange liquid that rises while you hold the button and sinks when you let go. A better reel gives you a bigger window. On its own that made the deep fights far too easy. To balance it, creatures get stronger with every level down and the weight of the sea squeezes the window, which takes back nearly half of what a better reel gives you. Anything too long for your rod is stronger still.</p>
      <p>I had the bot fight the rarest creature on each level {data.fights.toLocaleString("en-GB")} times, always reacting {data.late} seconds late.<Fn n={6} /> With the right gear it loses 13 fights in every 100, in the shallows and in the abyss. If it takes gear from the level above into the abyss it loses 74 in every 100, so you do need the upgrade.</p>
      <Wide><Fair /></Wide>

      <Section title="Showing that a level is secret" />
      <p>I wanted what's under the abyss kept hidden until your first visit, so you'd keep asking "what's lower than the Abyss?" In my first version the list of creatures faded to black under the abyss. That was poor user experience, because players couldn't tell there was anything there to unlock. Now the list shows there's another level and says it's a secret.</p>
      <Wide><Secret /></Wide>

      <Section title="Putting the sums in one place" />
      <p>These are the game's own sums in JavaScript. Copy them and put your own numbers in.</p>
      <Code src={sums} label="Code for everything that grows" />

      <Section title="Choosing what stays the same" />
      <p>What I'd take to another game is the order to do it in. I'd start with what has to stay the same, which here was the sinking time and how hard the fights are, then work out the rest around that.</p>
      <p>You can <a href="https://fishman.stevenstills.com/abyss/" {...ext}>play FISH MAN ABYSS here</a>. The line that gets you under the abyss costs 8,600 points.</p>

      <Footnotes notes={[
        <>British Geological Survey, <a href="https://www.bgs.ac.uk/news/deepest-points-of-the-indian-ocean-and-southern-ocean-revealed/" {...ext}>Deepest points of the Indian Ocean and Southern Ocean revealed</a>, 11 May 2021.</>,
        <>The deepest point of any ocean is Challenger Deep, at about 10,935 metres: National Oceanic and Atmospheric Administration, <a href="https://oceanservice.noaa.gov/facts/oceandepth.html" {...ext}>How deep is the ocean?</a></>,
        <>The bald notothen at its greatest length: <a href="https://www.fishbase.se/summary/7049" {...ext}>FishBase</a>. In the picture, the Antarctic toothfish is the longest recorded in the Ross Sea (<a href="https://niwa.co.nz/images/antarctic-toothfish-growth-rates" {...ext}>NIWA</a>) and the colossal squid is one caught in 2003 (<a href="https://www.tepapa.govt.nz/discover-collections/read-watch-play/science/colossal-squid-te-papa/" {...ext}>Te Papa</a>). I've called FISH MAN 1.75 metres tall in his hat.</>,
        <>The southern sea devil at its greatest length: <a href="https://www.fishbase.se/summary/7142" {...ext}>FishBase</a>.</>,
        <>The average of {data.games.toLocaleString("en-GB")} games with each set of prices, on the game's normal setting, December 2026. The bot goes for the creature worth the most points, counting one it hasn't caught before three times over. It buys a line as soon as it can afford one, then a rod and a reel to match, then better bait once it has five times the price. Each game ends when it buys the line that reaches the secret level.</>,
        <>That's slower than the 231 milliseconds adults in a lab took on average to press a button when a target flashed up: Woods and others, <a href="https://www.frontiersin.org/articles/10.3389/fnhum.2015.00131/full" {...ext}>Factors influencing the latency of simple reaction time</a>, Frontiers in Human Neuroscience, 26 March 2015. From the top down, the rarest creatures are the giant sea spider, the Antarctic toothfish, the colossal squid and the sea devil.</>,
      ]} />
    </Article>
  );
}
