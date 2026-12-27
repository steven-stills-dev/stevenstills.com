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
      <p>The last thing I asked for in a sequel to <a href="https://fishman.stevenstills.com" {...ext}>FISH MAN</a>, the small fishing game I made with one lake and one button, was "a warmer hat for fish man to wear". The rest of my note went a bit further: a lure that "goes down, off screen down, and keeps sinking", different creatures at every level and gear to go "beyond reality and into the impossible". I called the whole thing "testing the scaling factor of a fishing game".</p>
      <p>In FISH MAN ABYSS you fish beside a glacier and stop the hook at any depth your line can reach. Each level is a layer of sea with its own creatures, which earn you points to spend on gear that goes deeper. Here's what I let grow and what I had to hold still.</p>

      <Section title="Choosing one number to grow by" />
      <p>In the sequel "the scaling factor" became one number to grow by, which is four. Each level goes four times as deep as the one above, from 120 metres at the bottom of the shallows to 7,680 metres at the bottom of the abyss, just past the 7,432 metres where the real Southern Ocean stops.<Fn n={1} /> One more level gets you to 30,720 metres, nearly three times as deep as any ocean on Earth,<Fn n={2} /> which took care of the impossible.</p>
      <p>Points for a catch and the longest creature a rod is made for multiply by four too. Try other numbers below.</p>
      <Wide><Levels /></Wide>

      <Section title="Sinking through every level in the same time" />
      <p>The time you spend watching the hook sink couldn't grow with the depth, because a hook that gets through the shallows in 1.7 seconds would need 1 minute 49 seconds to reach the bottom of the abyss at the same speed. That's a long time to look at a piece of string, so on the normal setting every new level takes 1.7 seconds however deep it is. By the bottom of the abyss the hook is doing six kilometres a second, which I've decided is fine.</p>
      <p>Press Cast to race a hook at a steady speed against one that takes 1.7 seconds a level.</p>
      <Wide><Sinking /></Wide>

      <Section title="Drawing a giant beside a small fish" />
      <p>The screen couldn't grow either, though it has to show both a 28-centimetre fish called the bald notothen<Fn n={3} /> and a 45-metre sea devil. The real southern sea devil is an anglerfish, 88 centimetres at the longest,<Fn n={4} /> so the other 44 metres are my doing. Drawn to scale, with the giant as wide as a phone's screen, the notothen would be less than half a millimetre long.</p>
      <p>I drew the creatures by roughly the square root of their length, so one that's four times as long as another comes out no more than twice as long beside FISH MAN. When a catch is still too big to fit, I shrink FISH MAN and the glacier instead. Press the picture to see everyone to scale.</p>
      <Wide><Sizes /></Wide>

      <Section title="Adding design to the fish" />
      <p>In the first game the fish are <a href="/fishing-minigame">squares and rectangles</a>, because context means you don't need to be explicit with your design: a square on the end of a fishing line is a fish. Part of the escalation in the sequel is adding design. I started from the silhouettes of real animals and drew them as flat outlines, which looked janky every time a fish changed direction.</p>
      <p>A fish faces you halfway through a turn and a flat outline has no face to show, so each creature is now a few simple solids. Move the slider to 90 degrees to see the difference.</p>
      <Wide><Turning /></Wide>

      <Section title="Pricing the gear" />
      <p>My note asked for equipment that could "go deep or trudge up bigger fish or make it easier to catch", so you spend your points on lines, rods and reels. The first prices grew by four like everything else, which made every line below the shallows take about as long to earn as the one before it. What I wanted was "rapid unlocks at the beginning for player satisfaction and slower earned unlocks later once players are really into the game play loop".</p>
      <p>So the price of gear is the one thing that grows by six. To see what that does I had a computer play {data.games.toLocaleString("en-GB")} games with each set of prices and counted its casts.<Fn n={5} /> At the game's prices it needs one or two casts to buy its first line and about four to go from its third to its fourth, so there's something new straight away and something to save for later.</p>
      <Wide><Prices /></Wide>

      <Section title="Keeping the fight fair" />
      <p>You land a creature by keeping it inside the catch window, a block of orange liquid that rises while you hold the button and sinks when you let go. A better reel gives you a bigger window, so the deep fights were a walkover once you could afford one. Now creatures get stronger with every level down and the weight of the sea squeezes the window, which takes back nearly half of what a better reel gives you. Anything too long for your rod is stronger still.</p>
      <p>I had the same computer fight the rarest creature on each level {data.fights.toLocaleString("en-GB")} times, always reacting {data.late} seconds late.<Fn n={6} /> With the right gear it loses 13 fights in every 100, in the shallows and in the abyss. With gear from the level above it loses 74 in every 100 in the abyss, so there's a reason to go shopping.</p>
      <Wide><Fair /></Wide>

      <Section title="Showing that a level is secret" />
      <p>I wanted what's under the abyss kept hidden until your first visit, so you'd keep asking "what's lower than the Abyss?" My first try hid it too well: the list of creatures faded to black under the abyss, which kept the secret without hooking anyone in. Now the list makes it clear there's another level and that it's a secret.</p>
      <Wide><Secret /></Wide>

      <Section title="Putting the sums in one place" />
      <p>These are the game's own sums in JavaScript, so you can copy them and put your own numbers in.</p>
      <Code src={sums} label="Code for everything that grows" />

      <Section title="Choosing what stays the same" />
      <p>Two numbers stay the same from the shallows to the abyss: the 1.7 seconds it takes to sink through a new level and the 13 fights in every 100 that the computer loses with the right gear. If I scaled another game up, I'd start by writing down what has to stay the same.</p>
      <p>As for "what's lower than the Abyss?", the line that reaches it costs 8,600 points and <a href="https://fishman.stevenstills.com/abyss/" {...ext}>you can start saving here</a>. The hat's free.</p>

      <Footnotes notes={[
        <>British Geological Survey, <a href="https://www.bgs.ac.uk/news/deepest-points-of-the-indian-ocean-and-southern-ocean-revealed/" {...ext}>Deepest points of the Indian Ocean and Southern Ocean revealed</a>, 11 May 2021.</>,
        <>The deepest point of any ocean is Challenger Deep, at about 10,935 metres: National Oceanic and Atmospheric Administration, <a href="https://oceanservice.noaa.gov/facts/oceandepth.html" {...ext}>How deep is the ocean?</a></>,
        <>The bald notothen at its greatest length: <a href="https://www.fishbase.se/summary/7049" {...ext}>FishBase</a>. In the picture, the Antarctic toothfish is the longest recorded in the Ross Sea (<a href="https://niwa.co.nz/images/antarctic-toothfish-growth-rates" {...ext}>NIWA</a>) and the colossal squid is one caught in 2003 (<a href="https://www.tepapa.govt.nz/discover-collections/read-watch-play/science/colossal-squid-te-papa/" {...ext}>Te Papa</a>). I've called FISH MAN 1.75 metres tall in his hat.</>,
        <>The southern sea devil at its greatest length: <a href="https://www.fishbase.se/summary/7142" {...ext}>FishBase</a>.</>,
        <>The average of {data.games.toLocaleString("en-GB")} games with each set of prices, on the game's normal setting, December 2026. The computer goes for the creature worth the most points, counting one it hasn't caught before three times over. It buys a line as soon as it can afford one, then a rod and a reel to match, then better bait once it has five times the price. Each game ends when it buys the line that reaches the secret level.</>,
        <>That's slower than the 231 milliseconds adults in a lab took on average to press a button when a target flashed up: Woods and others, <a href="https://www.frontiersin.org/articles/10.3389/fnhum.2015.00131/full" {...ext}>Factors influencing the latency of simple reaction time</a>, Frontiers in Human Neuroscience, 26 March 2015. From the top down, the rarest creatures are the giant sea spider, the Antarctic toothfish, the colossal squid and the sea devil.</>,
      ]} />
    </Article>
  );
}
