import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import Contact from "./Contact";
import Legs from "./Legs";
import Player from "./Player";
import Scaling from "./Scaling";
import Trace from "./Trace";
import Weight from "./Weight";
import "../../components/fishman/fishman.css";
import "../../components/squad/squad.css";
import "./tigers.css";

const ext = { target: "_blank", rel: "noopener" };

export default function SketchToAnimations() {
  return (
    <Article slug="sketch-to-animations">
      <p>I drew three tigers in pen on one sheet of paper, all escalations on the same theme. The smallest is a tiger-coloured ball with two legs, the next is a standard tiger and the biggest is the Centiger, a cross of a centaur and a tiger, so it has six limbs, a crown and a spear. All three have thick tails and a simple white oval face. On the page I labelled them baby, medium and big.</p>
      <p>I wanted to see them move like characters in a game, so I gave each one the same six animations: idle, run, jump, taunt, a melee attack (one that hits up close) and a magic attack.</p>

      <Section title="Redrawing the tigers" />
      <p>After the pen drawings I drew the tigers again on screen, with a thicker line, blue stripes and peach legs. My first go at animating them cut those drawings into pieces and moved the pieces about, but the Centiger's middle piece bounced like a big belly and a shadow I'd painted across its back slid around with it.</p>
      <p>So the tigers were redrawn from nothing as smooth curves in a set order: the outline, flat colour, stripes and only then the shadow. Each stripe and shadow is cut off by the outline, so nothing sticks out when the body bends. Underneath is a skeleton of bones and joints and when a bone turns, the points of the outline near it turn too and the line is drawn again. Press the drawing to go through the steps.</p>
      <Wide><Trace /></Wide>
      <p>Each tiger's skeleton can be bent into any pose, so I put frames from all six moves on a contact sheet, which is one page of small pictures in the order they happen.</p>
      <Wide><Contact /></Wide>

      <Section title="Moving the legs" />
      <p>I drew the same leg three times: straight, part bent and fully bent. All three have the same ten points round their edge, so any bend in between can be worked out by sliding each point from one drawing towards the next. Animators call these the in-between frames. The fully bent leg hardly gets used now, because the legs looked better swinging nearly straight from the hip.</p>
      <p>A leg that swings quickly still looks as if it's skipping, so a fast one is drawn longer and wider for a moment, back towards where it's just been. That's a smear frame. Here's the medium tiger's run at about a third of its speed, for you to add both.</p>
      <Wide><Legs /></Wide>

      <Section title="Scaling the tigers" />
      <p>Each tiger is 1.414 times the height of the one before, which is the square root of two, so two steps make the Centiger twice as tall as the baby, leaving out the crown. Paper sizes use the same number: A3 is 1.414 times the height and width of A4.<Fn n={1} /></p>
      <p>Bigger animals also take slower steps, because a leg swings a bit like a pendulum and one that's 1.414 times as long takes 1.189 times as long to swing.<Fn n={2} /> I ran each tiger's clock slower by that much for every step up in size. Try another ratio, then press the tigers to make them jump.</p>
      <Wide><Scaling /></Wide>

      <Section title="Choosing the key poses" />
      <p>For the acting I looked at the Fool, a musician who fights with a bow and arrow in Slay the Spire 2.<Fn n={3} /> In one shot the Fool draws the bow and holds still for about a quarter of a second, leaps as the arrow goes, then lands in a crouch and stays down for about half a second.<Fn n={4} /></p>
      <p>Animators call these key poses, the few drawings that tell you what's going on. I used them for the jump, the taunt and both attacks and the code works out the frames in between. The idle and the run go round and round, so they come from repeating waves. The moves escalate with the tigers too, so the baby attacks with its head, the medium tiger with a paw and the Centiger with the spear. Pick a tiger and a move, or press the tiger to see its next one. The dots change its colours to the ones in my other games.</p>
      <Wide><Player /></Wide>

      <Section title="Giving an attack weight" />
      <p>The medium tiger's swipe has eight key poses and with only the main ones, spaced evenly, it looks like a paper cut-out being pushed about. So the time is spent unevenly: 0.4 seconds on the wind-up (animators call it anticipation), 0.08 seconds on the swipe and 0.2 seconds holding the hit.</p>
      <p>The key poses only say where the tail should end up. Each part of it is pulled there by a spring, softer towards the tip, so it arrives after the body and swings past. Animators call this follow-through and the crown has it too, but the body stays firm and bends with its spine. Last comes the impact, with claw marks, a shake and a freeze of 0.08 seconds. Add them one at a time below.</p>
      <Wide><Weight /></Wide>

      <Footnotes notes={[
        <>A4 is 210 by 297 millimetres and A3 is 297 by 420 millimetres: Markus Kuhn, <a href="https://www.cl.cam.ac.uk/~mgk25/iso-paper.html" {...ext}>International standard paper sizes</a>, University of Cambridge.</>,
        <>The time a pendulum takes to swing goes up with the square root of its length and the square root of 1.414 is 1.189.</>,
        <>The Fool joined the game's public beta on 12 November 2026: Notebookcheck, <a href="https://www.notebookcheck.net/Slay-the-Spire-2-adds-exclusive-new-playable-character.1449474.0.html" {...ext}>Slay the Spire 2 adds exclusive new playable character</a>.</>,
        <>Timed at about 15 frames a second from one shot in <a href="https://www.youtube.com/watch?v=mrr5-S8pLPk&t=761s" {...ext}>this video of the beta</a>, December 2026.</>,
      ]} />
    </Article>
  );
}
