import { useEffect } from "react";
import Menu from "../components/Menu";
import SquadExplainer, { Unit } from "../components/SquadExplainer";
import { usePageMeta } from "../lib/meta";
import "./dash.css";

const MAIL = "mailto:stevenprusinskistills@proton.me";
const LINKEDIN = "https://www.linkedin.com/in/steven-stills";
const DEMO = "https://squad.stevenstills.com";
const TEAM = ["--sq-red", "--sq-teal", "--sq-orange", "--sq-blue"];

/** SQUAD, Steven's grid battler: the game on one image and the principles it is built on. */
export default function Squad() {
  usePageMeta("SQUAD", "A two-player grid battler I'm building in Godot, inspired by classic puzzle battle games I used to play with my wife.");
  useEffect(() => { document.documentElement.classList.add("dash-on"); return () => document.documentElement.classList.remove("dash-on"); }, []);

  return (
    <div className="dash">
      <Menu label="Pages" at={1}
        items={[{ href: "/", label: "Home" }, { href: "/squad", label: "Games" }, { href: "/#about", label: "About" }]}
        out={[{ href: MAIL, label: "Email", aria: "Email Steven" }, { href: LINKEDIN, label: "LinkedIn", ext: true, aria: "Steven on LinkedIn" }]} />

      <main className="grid">
        <section id="top" className="panel squad-hero" style={{ ["--i" as string]: 0 }}>
          <div>
            <p className="squad-kick">My games</p>
            <h1 className="d-h">SQUAD</h1>
            <p className="d-lede">A two-player grid battler I'm building in Godot, inspired by classic puzzle battle games I used to play with my wife.</p>
            <div className="actions">
              <a className="d-btn" href={DEMO} target="_blank" rel="noopener">Play the demo</a>
              <a className="d-btn ghost" href="/">Home</a>
            </div>
          </div>
          <svg className="squad-team" viewBox="0 0 280 90" aria-hidden="true">
            <rect x={0} y={84} width={280} height={4} fill="var(--b-ink)" />
            {TEAM.map((c, i) => <g key={c} className="hop" style={{ ["--i" as string]: i }}><Unit x={8 + i * 68} y={20} w={60} fill={c} /></g>)}
          </svg>
        </section>

        <figure className="panel squad-fig" style={{ ["--i" as string]: 1 }}>
          <h2 className="panel-h">SQUAD on one page</h2>
          <div className="sx-wrap"><SquadExplainer /></div>
        </figure>

        <article className="panel squad-report" aria-labelledby="report-h" style={{ ["--i" as string]: 2 }}>
          <h2 id="report-h" className="panel-h">How I built it</h2>

          <h3>Starting from squares</h3>
          <p>I pared SQUAD back from an earlier prototype at the start of November, so I could test the structure before any art went in. One function draws every unit, portrait and badge: a coloured square, an ink outline and two dot eyes. A well animated simple shape beats a poorly animated complex shape, so the time I'd have spent drawing went into how the squares move.</p>
          <p>Elites lie two squares wide, megas take a 2 by 2 block, and each elite and mega gets a shape of its own, a pill, a slant, a circle or a triangle, so you can tell what a unit is before you read a number.</p>

          <h3>Replaying every move in order</h3>
          <p>The rules engine settles a move instantly. That's what you want for testing, but on screen the board would just jump to the answer and you'd miss what happened. So the engine hands back a list of events, and the battle screen replays them one at a time from snapshots, so units slide and hits land one after another.</p>
          <p>Input waits until the replay finishes, then the screen syncs back to the engine, which stays the only source of truth. Each event has its own pause, from 0.55 seconds for a turn banner down to 0.07 for a hit, and the Fast and Instant battle speeds halve or skip them. A move that isn't allowed shakes the cursor, so a press never goes unanswered.</p>

          <h3>Building weight into units</h3>
          <p>In the first builds nothing moved: an attack fired and a health number changed. It's important to give these animations weight for the game to feel grounded, so now an attack is a body that walks across the middle and into the enemy row. It stops against every unit in its way, in the order the engine hit them, and bursts where it's blocked.</p>
          <p>How it travels depends on the unit. Basics march at 900 pixels a second with a bob on each stride, elites leap or throw, and megas swoop, blast at 2,600 or stomp at 520 with the screen shaking on every footfall. Every contact scales its shake, freeze, sparks, knockback and damage number with the damage it deals, up to a cap, so a big smack reads bigger than a tap.</p>

          <h3>Scaling the feedback to the moment</h3>
          <p>Shake on every action makes people feel sick and hides the hits that matter, so feedback comes in three tiers. A refused press gets a cursor shake. A hit gets a flash, a floating number and a small shake. A hero hit drains the health bar with an ink chip that lags half a second behind, shakes harder and freezes the screen for 0.08 seconds from 5 damage.</p>
          <p>The shake runs on a trauma value that decays smoothly rather than random jitter, which buzzes. Turning shake off in Options keeps the freezes, sparks and knockback.</p>

          <h3>Cutting the text</h3>
          <p>There was always too much text on the screen, too much info not needed. This is a game not a book. I looked at how Clash of Heroes, Sea of Stars and Puyo Puyo handle it, then took the numbers off idle units, leaving one number per attack on its front square. Stats show only while you hold a button, and the key prompts are off by default, with every control on a Controls page in the pause menu.</p>
          <p>Menus went the same way. They're big words now, and the selected one grows, slides right and sits on a slab in the player's colour, with the four squares watching it.</p>

          <h3>Teaching with one scripted fight</h3>
          <p>Nobody learns lift and drop from a list of rules, so the tutorial is one fight where every move is scripted. The right move gets "Nice", anything else gets "Not quite" and changes nothing, and a ghost square shows what to do next. It walks through attacks, walls, links, fusing, elites and megas in seven turns, and ends with a linked elite and mega finishing the enemy.</p>

          <h3>Protecting every unit</h3>
          <p>Under no circumstances should any action except intentional deleting or an attack from the enemy ever delete a unit. That became a rule for every piece after a bug: a 2 by 2 mega spans two rows, so an attack jumping ahead of it in one row pushed it back in both, and the units behind it fell off the grid. Now an attack waits where it formed if moving up would push anything off, and the board checks again after every change. One last-resort overflow can still drop the unit furthest back, and I haven't proved it never happens.</p>

          <h3>Tuning match length with simulation</h3>
          <p>I asked for 100 health per hero, which I thought matched Clash of Heroes. I couldn't find a source for that, so the numbers are SQUAD's own, and I tested them by simulation, 30 battles for every army pairing. At 25 health the middle match ran 8.5 minutes, at 100 it ran 17.3, which is too long. Doubling unit power brought it to 9.9 minutes but the first player won 64% of the time, and doubling walls as well settled it at 10.7 minutes and 58%. Those minutes assume 8 seconds an action, which nobody has timed with real players yet.</p>

          <h3>Bringing the menu to this site</h3>
          <p>The menu on the left of this page is the game's title menu, ported from Godot to the web, slab and squares included. My name on the home page twangs in once a visit, using the maths from the game's title.</p>
        </article>

        <footer className="tb">
          <span>© 2026 Steven Stills</span>
          <a href={MAIL} className="tb-mail">stevenprusinskistills@proton.me</a>
          <a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a>
        </footer>
      </main>
    </div>
  );
}
