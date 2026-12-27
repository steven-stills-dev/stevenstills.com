import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import Code from "../../components/Code";
import { Difficulty, Feedback, Plain, Rounds, ROUNDS, steady } from "./Pictures";
import { allowed, THICK } from "./scene";
import World from "./World";
import pour from "./pour.js?raw";
import "../../components/fishman/fishman.css";
import "../../components/squad/squad.css";

const ext = { target: "_blank", rel: "noopener" };
const time = Math.round(allowed({ width: 1, line: THICK })), all = Math.round(steady.reduce((a, b) => a * b, 1) * 100);

export default function FirstMinigame() {
  return (
    <Article slug="first-minigame">
      <p>One of my passions is a long night in game design, which is how I've ended up building my battle game, <a href="/squad">SQUAD</a>, several times over. For this article I've gone back to something smaller. A minigame is a short game inside a bigger one, with its own rules. I'll take you through one I made, a bar where you pour drinks for coins, with the code and the decisions behind it.</p>

      <Section title="How to choose one idea" />
      <p>I start with what the minigame is for. Mine earns you the coins for a toll bridge in the bigger game. People arrive with the bigger game's rules still in their heads, so I only wanted to teach them one new thing, which is to hold the button to pour a drink and let go at the line. If yours needs more explaining than that, I'd leave some of it out.</p>

      <Section title="How to make a game with one button" />
      <p>The first version is as plain as I could make it. It's called a greybox, a rough build you make to find out whether the game is any fun before you draw anything properly.</p>
      <Wide><Plain /></Wide>
      <p>The code is JavaScript, though I write my own games in Godot and it would look much the same there. Godot is a game engine, a program that handles the drawing, sound and buttons so you can get on with the game. A browser doesn't come with one, so I had to write the loop myself.</p>
      <p>Most games run on a loop that reads the buttons, updates the numbers and draws the picture, usually 60 times a second. Each trip round it is a frame, which you ask the browser for with <a href="https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame" {...ext}><code>requestAnimationFrame</code></a>. Call <code>pour</code> once a frame with the glass, whether the button is down and the delta time, the number of seconds since the last frame.</p>
      <p>Draw the drink up to <code>glass.level</code>, where 1 is a full glass. Once <code>glass.done</code> is true, <code>glass.miss</code> says how far off the line you were. Bring out a new glass at that point, because another press would carry on filling the old one.</p>
      <Code src={pour} label="The code that pours the drink" />
      <p>I listen for the thumb lifting anywhere on the screen. If I only listened on the button, a thumb that slid off it would leave the tap running. Some people can't hold a button down, so you can also press once to start the pour and again to stop it.<Fn n={1} /></p>

      <Section title="How to set the difficulty" />
      <p>The difficulty comes from the timing window, the time you have to let go and still get a hit. It's the thickness of the line divided by how fast the drink rises. My line is 8% of the glass and the drink rises by 45% of the glass a second, so the window is {time} milliseconds. The code divides <code>FLOW</code> by the width, so the same tap fills a narrow glass faster.</p>
      <Wide><Difficulty /></Wide>
      <p>I'd move the sliders until you can only just hit the line and then make the window a bit longer, because you've had far more practice than anyone who's going to play it.</p>

      <Section title="How to make each round harder" />
      <p>I only change the <code>width</code> from round to round ({ROUNDS.slice(0, -1).join(", ")} and {ROUNDS[ROUNDS.length - 1]}). A narrower glass has a shorter window and with nothing else changing, players can see why they missed.</p>
      <Wide><Rounds /></Wide>
      <p>I also had a bot, a computer player, go through the rounds to check they were possible. Nobody's timing is perfect, so the bot's varies by about 40 milliseconds, roughly as much as one person's presses did in a lab study.<Fn n={2} /> It gets all five glasses in a row in {all}% of its tries.</p>

      <Section title="How to show a hit and a miss" />
      <p>When you let go, the game has to tell you how you did. I put that feedback beside the line, because that's where you're looking. On a hit I also freeze the whole game for 90 milliseconds. It's called hit stop and it gives the pour some weight.</p>
      <Wide><Feedback /></Wide>
      <p>Some players can't tell red from green, so a hit and a miss have different shapes and words as well as different colours.<Fn n={3} /></p>

      <Section title="How to start a minigame, end it and pay the player" />
      <p>The bigger game opens the minigame by calling <code>openBar(pay)</code>. <code>pay</code> is a callback, a function you hand over for the other code to run later. After the last drink the pouring game calls it with the number of hits. Everything else stays inside the minigame, so you can change the glasses without breaking anything outside.</p>
      <p>I set the pay by working back from the toll. The bridge costs 10 coins and the bar pays 2 for each hit, so you need a perfect round to cross in one go.</p>
      <Wide><World /></Wide>

      <Section title="How to test your minigame" />
      <p>I'd playtest it on someone who's never seen it. Hand it over, try not to explain anything while they play and write down whatever you wanted to say, so you can fix that part next. If you'd like to build another one after this, I've written up <a href="/fishing-minigame">a fishing minigame</a> that uses the same ideas with a lot more going on.</p>

      <Footnotes notes={[
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-107-input" {...ext}>107 on input</a>, which says to avoid long holds or to offer another way.</>,
        <>Woods and others, <a href="https://www.frontiersin.org/articles/10.3389/fnhum.2015.00131/full" {...ext}>Factors influencing the latency of simple reaction time</a>, Frontiers in Human Neuroscience, 26 March 2015. People pressed a button when a target flashed up on a screen, which is a simpler job than stopping at a line. One person's own presses varied by 40 milliseconds (a standard deviation), averaged over 1,469 people aged 18 to 65. The bot's results are my own sums from that number.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues" {...ext}>103 on additional cues</a>.</>,
      ]} />
    </Article>
  );
}
