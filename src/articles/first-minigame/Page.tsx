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
      <p>One of my passions is a long night in game design, which is how I've ended up building my battle game, <a href="/squad">SQUAD</a>, several times over. It now goes up to four armies against the Demon King's, so I'm the last person to tell you to keep things small. This one has no armies at all.</p>

      <Section title="How to choose one idea" />
      <p>I'd start with what the minigame is for, which here is earning coins for a toll bridge. People arrive with the bigger game's rules still in their heads, so I gave them one new thing to do, short enough to say in a sentence: hold the button to pour a drink, let go at the line. If your sentence needs an "and then", save the second half for another game.</p>

      <Section title="How to make a game with one button" />
      <p>Mine starts as plain as it gets, because there's no point spending an evening drawing glasses before you know whether pouring is any fun.</p>
      <Wide><Plain /></Wide>
      <p>The code is JavaScript, though GDScript, the language I write games in by night, would look much the same. Your loop calls <code>pour</code> every time the screen is drawn, usually 60 times a second (a browser does it with <a href="https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame" {...ext}><code>requestAnimationFrame</code></a>). It hands over the glass, whether the button is down and how many seconds have gone by since last time. Draw the drink up to <code>glass.level</code>, where 1 is a full glass. Once <code>glass.done</code> is true, <code>glass.miss</code> says how far off the line you were. Then it's time for a new glass, because another press would only carry on filling this one.</p>
      <Code src={pour} label="The code that pours the drink" />
      <p>I listen for the thumb lifting anywhere on the screen, because one that slides off the button first would leave the tap running. Some people can't hold a button down, so one press can start the pour and the next one stop it.<Fn n={1} /></p>

      <Section title="How to set the difficulty" />
      <p>The difficulty is how long you have to let go, which is the thickness of the line divided by how fast the drink rises. I made my line 8% of the glass and the drink rise by 45% of the glass a second, which leaves you {time} milliseconds. The code divides <code>FLOW</code> by the width, so the same tap fills a narrow glass faster.</p>
      <Wide><Difficulty /></Wide>
      <p>Move the sliders until you can only just hit the line, then allow a little longer, because you've had far more practice than your player.</p>

      <Section title="How to make each round harder" />
      <p>I only change the <code>width</code> from round to round ({ROUNDS.slice(0, -1).join(", ")} and {ROUNDS[ROUNDS.length - 1]}), so anyone who misses knows why.</p>
      <Wide><Rounds /></Wide>
      <p>I also had a computer play the rounds, to check they were possible. Its timing varies by about 40 milliseconds, roughly as much as one person's presses did in a lab study.<Fn n={2} /> It gets all five glasses in a row in {all}% of its tries.</p>

      <Section title="How to show a hit and a miss" />
      <p>I put the result beside the line, because that's where you're already looking. On a hit the whole game also stops for 90 milliseconds, which gives it some weight.</p>
      <Wide><Feedback /></Wide>
      <p>A hit and a miss each get their own shape and words as well as a colour, because some players can't tell red from green.<Fn n={3} /></p>

      <Section title="How to start a minigame, end it and pay the player" />
      <p>The bigger game only needs to know how to open the minigame, when it's over and what the player won. I gave it one call for all three: the bigger game runs <code>openBar(pay)</code>, then after the last drink the pouring game runs <code>pay</code> with the number of hits. Everything else stays inside the minigame, so you can change the glasses without breaking anything outside.</p>
      <p>I let the toll set the pay: the bridge costs 10 coins and my bar pays 2 for each drink on the line, so it takes a perfect round to cross in one go.</p>
      <Wide><World /></Wide>

      <Section title="How to test your minigame" />
      <p>Hand it to someone who's never seen it and keep quiet while they play, because whatever you're itching to explain is the next thing to fix. When someone pours all five and asks for a sixth, you've made your first minigame. That's the point where I'd add another army, so leave it there and try <a href="/fishing-minigame">a fishing minigame</a> next.</p>

      <Footnotes notes={[
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-107-input" {...ext}>107 on input</a>, which says to avoid long holds or to offer another way.</>,
        <>Woods and others, <a href="https://www.frontiersin.org/articles/10.3389/fnhum.2015.00131/full" {...ext}>Factors influencing the latency of simple reaction time</a>, Frontiers in Human Neuroscience, 26 March 2015. People pressed a button when a target flashed up on a screen, which is a simpler job than stopping at a line. One person's own presses varied by 40 milliseconds (a standard deviation), averaged over 1,469 people aged 18 to 65. The computer's results are my own sums from that number.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues" {...ext}>103 on additional cues</a>.</>,
      ]} />
    </Article>
  );
}
