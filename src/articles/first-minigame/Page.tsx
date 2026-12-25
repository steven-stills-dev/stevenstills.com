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
      <p>One of my passions is a long night in game design, and since May I've built my battle game, <a href="/squad">SQUAD</a>, several times over. It now goes up to four armies against the Demon King's, so I'm the last person to tell you to keep things small. The game in this article has one button and no armies.</p>

      <Section title="How to choose one idea" />
      <p>Start with what the minigame is for: a rest from the bigger game, or a way to earn something in it. The one in this article earns coins for a toll bridge.</p>
      <p>Players arrive with the bigger game's rules still in their heads, so give them one new thing to do and write it down as a sentence. Mine is: hold the button to pour a drink, and let go at the line. When your sentence needs an "and then", save the second half for another game.</p>

      <Section title="How to make a game with one button" />
      <p>Build the plainest version first, because you want to know whether pouring is any fun before you spend an evening drawing glasses. Mine is a few rectangles, a line and a button.</p>
      <Wide><Plain /></Wide>
      <p>The picture runs on the code below, which is JavaScript. GDScript, the language I write games in by night, would look much the same. Write a loop that calls <code>pour</code> every time the screen is drawn, usually 60 times a second (a browser does it with <a href="https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame" {...ext}><code>requestAnimationFrame</code></a>), and tells it which glass, whether the button is down and how many seconds have passed since the last time. After each call, draw the drink up to <code>glass.level</code>, where 1 is a full glass. Once <code>glass.done</code> is true, <code>glass.miss</code> says how far off the line you were, and it's time for a new glass, because another press would go on filling this one.</p>
      <Code src={pour} label="The code that pours the drink" />
      <p>Listen for the thumb lifting anywhere on the screen, because one that slides off the button first would leave the tap running. Some people can't hold a button down, so also let one press start the pour and the next one stop it.<Fn n={1} /></p>

      <Section title="How to set the difficulty" />
      <p>Work out how long your player has to let go, because that number is the difficulty: divide the thickness of the line by how fast the drink rises. My line is 8% of the glass's height and the drink rises by 45% of that height a second, which leaves {time} milliseconds. The same tap fills a narrow glass faster (the code divides <code>FLOW</code> by the width), so a narrower glass is harder.</p>
      <p>Move the sliders until you can only just hit the line, then allow a little longer, because you've had far more practice than your player.</p>
      <Wide><Difficulty /></Wide>

      <Section title="How to make each round harder" />
      <p>Change one thing from round to round, so a player who misses knows why. My five glasses differ only in <code>width</code>: {ROUNDS.slice(0, -1).join(", ")} and {ROUNDS[ROUNDS.length - 1]}.</p>
      <Wide><Rounds /></Wide>
      <p>Have a computer player try your rounds, because it can tell you whether they're possible before anyone else sees them. Mine usually lets go within 40 milliseconds of the moment it means to, about as much as each person's presses varied in a lab study,<Fn n={2} /> and it gets all five glasses in a row in {all}% of its tries.</p>

      <Section title="How to show a hit and a miss" />
      <p>Put the result beside the line, where the player is already looking. The picture shows the same game three ways: as a number, as a glass that fills, and with everything on, which adds splashes and, on a hit, stops the whole game for 90 milliseconds.</p>
      <Wide><Feedback /></Wide>
      <p>Give a hit and a miss their own shape and words as well as a colour, because some players can't tell red from green.<Fn n={3} /></p>

      <Section title="How to start and end a minigame, and pay the player" />
      <p>The bigger game only needs to know how to open the minigame, when it's over and what the player won. One call can do all three: the bigger game runs <code>openBar(pay)</code>, and after the last drink the pouring game runs <code>pay</code> with the number of hits. Keep everything else inside the minigame, and you can change the glasses without breaking anything outside.</p>
      <p>The bigger game below is a street, which stops while you pour. Decide what a coin buys before you decide how many to give: the bar pays 2 coins for each drink on the line, and the toll bridge costs 10.</p>
      <Wide><World /></Wide>

      <Section title="How to test your minigame" />
      <p>Hand the game to someone who has never seen it and say nothing while they play, because whatever you're about to explain is the next thing to fix. When someone pours all five glasses and asks for a sixth, you've made your first minigame. Leave it there, which is where I'd add another army, and try <a href="/fishing-minigame">a fishing minigame</a> next.</p>

      <Footnotes notes={[
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-107-input" {...ext}>107 on input</a>, which says to avoid long holds or to offer another way.</>,
        <>Woods and others, <a href="https://www.frontiersin.org/articles/10.3389/fnhum.2015.00131/full" {...ext}>Factors influencing the latency of simple reaction time</a>, Frontiers in Human Neuroscience, 26 March 2015. People pressed a button when a target flashed up on a screen, which is a simpler job than stopping at a line. One person's own presses varied by 40 milliseconds (a standard deviation), averaged over 1,469 people aged 18 to 65. The computer's results are my own sums from that number.</>,
        <>Microsoft, Xbox Accessibility Guideline <a href="https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues" {...ext}>103 on additional cues</a>.</>,
      ]} />
    </Article>
  );
}
