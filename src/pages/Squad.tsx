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
      <Menu label="Pages" at={2}
        items={[{ href: "/", label: "Home" }, { href: "/#about", label: "About" }, { href: "/squad", label: "Games" }]}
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

          <h3>Paring it back to squares</h3>
          <p>Since May I've built this game several times over: first a puzzle battler in Godot, then in October a version with 24 armies and three levels, which I tried in a dark cel look and then a naive style. At the start of November I pared it back to squares so I could get the fights right before any art went in. It's made for two people on one screen, the way my wife and I played puzzle battle games, or one player against the computer. Every unit is a coloured square with an ink outline and two dot eyes, because a well animated simple shape beats a poorly animated complex shape, so the time I'd have spent drawing went into how the squares move.</p>

          <h3>Playing a turn</h3>
          <p>Each side has an 8 by 7 board facing the other across the middle. On your turn you lift the back unit of a row and drop it on another. Three of one colour in a row start an attack that counts down and then fires, and three side by side build a wall to block what's coming. Attacks of one colour that fire on the same turn link for up to 2.5 times the power, so the skill is lining up a volley while walling off theirs. Elites take two squares and megas four, and the four armies trade speed for power: the fast ones charge in fewer turns and hit softer.</p>

          <h3>Making every press answer</h3>
          <p>The rules engine settles a move instantly, which is right for testing, but on screen the board would jump straight to the answer and you'd miss what happened. So the battle screen replays each event in order and waits for it to finish before taking input. It's important to give these animations weight for the game to feel grounded, so an attack is a body that marches, leaps or blasts across the middle and stops against every unit in its way, with shake, freeze and sparks scaled to the damage. Shake on every action makes people feel sick and hides the hits that matter, so feedback comes in tiers: a refused press shakes the cursor, a hit flashes with a number, and a hero hit freezes the screen for 0.08 seconds.</p>
          <p>There was always too much text on the screen, too much info not needed. This is a game not a book. So idle units carry no numbers, stats show only while you hold a button and key prompts are off by default. The tutorial is one scripted fight of seven turns, where a ghost square shows the next move instead of a page of rules.</p>

          <h3>Keeping it fair and short</h3>
          <p>Under no circumstances should any action except intentional deleting or an attack from the enemy ever delete a unit. That became a rule after a 2 by 2 mega got pushed back in both its rows and knocked the units behind it off the grid, and now the board checks after every change, though one last-resort overflow can still drop the unit at the back. I tuned match length by simulating 30 battles for every army pairing. At 100 health a hero a typical match ran 17 minutes, which is too long, and doubling unit and wall power brought it to 10.7 minutes with the first player winning 58% of the time. Those minutes assume 8 seconds an action, which I haven't timed with real players yet.</p>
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
