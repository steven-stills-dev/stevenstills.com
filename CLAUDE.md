# stevenstills.com

Personal site of Steven Stills (they/them). Vite + React + TypeScript, static build deployed to GitHub Pages at
https://stevenstills.com. No backend. The repo is public.

## Brand mantra

Steven's own words (22 November 2026). Every page, article, label and design choice on this site serves them. Do not
reword them.

> Finding the right insights to build confidence in your data.

> I use my unique experience in front and back end development, in an
> AI-accelerated world, to bring design and engineering expertise together and
> build simple, digestible insights.

**Creed:** in a world that can make a million words, use ten to get straight to the point. Steven gets there with an
extensive design background and cloud engineering expertise. In practice: the shortest copy that carries the point, one
idea per tile or figure, and cut anything a reader does not need.

## Commands

```bash
npm install        # first time
npm run dev        # http://localhost:5173
npm run build      # tsc --noEmit && vite build && scripts/prerender-meta.mjs -> dist/
uv run scripts/leak_scan.py src public scripts index.html   # names that must never be published; run before every commit
uv run scripts/style_scan.py src/articles/<slug>/Page.tsx src/articles/<slug>/meta.ts   # wording Steven rejects
uv run --with playwright scripts/og_images.py [slug ...]    # link-preview images, with the dev server running
uv run --with playwright scripts/shoot.py <path> [width ...]   # a page and each of its figures in Chrome, into review/
uv run --with playwright scripts/labels.py http://localhost:5173 1440,390,320 [slug ...]   # labels that touch or leave their frame
node scripts/squad/build.ts       # the numbers, boards and colours in the two pages about SQUAD, from the game's own rules
node scripts/fishman/build.ts     # the rules, drawing and numbers in the fishing article, from FISH MAN's own code
node scripts/scaling-a-game/build.ts   # the same for the article on scaling a game up, from FISH MAN ABYSS's own code
node scripts/scrum/build.ts 60    # the same for the double-ended tower defence article, from SCRUM's own code
```

Push to `main` deploys via `.github/workflows/deploy.yml`.

- Type plain keyboard quotes in the source. `scripts/typeset.ts` prints curly quotes, no-break spaces before units and a
  tie before each note mark when the site is built (`node scripts/typeset.ts` is its own check).
- `src/main.tsx` waits for the stylesheets before the first draw, because Safari shows a bare page while Google Fonts loads.
- On the dev server React runs every effect twice, so only the quick pour shows there. Judge motion on a built copy.

## Pages

- `/` first screen: hero beside the photo, then four tiles (leadership, data, articles, games), each named at the top with
  an arrow at the bottom right. The leadership tile opens Personal Reflections. Below them, the seven latest articles, led
  by the newest one that isn't about an app or a game. No tags, chips or numbers in the hero: Steven had them removed.
- `/articles` every article in its section. `/<slug>` one article. `/about` (Steven's paragraphs, verbatim). `/games` lists the
  games, and the header's Games link opens it. `/squad` says what that game is and has a board to practise on (the line under its
  title is Steven's, verbatim), and `/game-mechanics` is the article "Building game mechanics that scale well" (Steven's title,
  verbatim), with SQUAD as its example. `/examples` and `/escalation` addresses redirect to the articles that replaced them. Any
  other address says there's no page there.
- `src/App.tsx` gives each address its own error boundary and Suspense, so a tap answers at once and a page whose file
  can't be fetched says so under the header. `Arrive` runs once a page is really here: it moves the keyboard to `<main>`,
  or to the section asked for, and Back, Forward or a reload returns to the same place and the link that was followed.
  Keep `useTransitions={false}` on the router, or Back scrolls the page being left for a frame.

## Articles (revived 24 December 2026)

Steven asked for the articles back: "it turns out I really like writing and tweaking what we write together". There are five
sections: Quick Hits, Apps and Programmes, Personal Reflections, Industry Insights, The Maths. There is no limit on how many.

- One folder each, `src/articles/<slug>/`: `meta.ts` (section, title, date, standfirst, `replyTo` for a counter article),
  `Page.tsx` (text and figures), `Art.tsx` (the wordless picture on its card and header). The folder registers itself.
- `short: true` is one to three paragraphs beside one figure. Everything else runs 500 to 850 words. Five statistical
  figures at most in any article (Steven's cap).
- A counter article answers one news story, is dated seven days after it and knows nothing that happened later. Leave at
  least a day between any two articles.
- Shared pieces: `src/components/Article.tsx` (page shell, footnotes; a plain `<a href="/slug">` inside an article moves
  there without a reload), `Art.tsx` (drawing classes), `LiquidChart.tsx`, `DayCloud.tsx` (the maths series' year of
  demand), `charts/`, `maps/`.
- The maths series shares one set of days, saved in `scripts/maths/days.csv`. `scripts/maths/fit.py` runs every model on
  them and `scripts/<slug>/build.py` writes what each article draws. Say once per article that the models were given the
  temperature that actually happened.
- Voice: first person, plain, reflective, UK English. Use /reflective first, then /humanizer, /columnist and /markc.
  Every anecdote must be Steven's own, one per article, with no employer or colleague named; ask when there is none.
  Text Steven supplies gets spelling fixes only. Leadership pieces credit Steven's mentor, Ali Archbold, with a link.
- Leadership pieces are carried by what Steven has lived, with as many of their own experiences as fit. They never tell the reader what to do
  or end on a task, and never use a quote or a study to win a point. Ali is credited for what changed in Steven.
- Tell it through the decisions Steven made along the way and what changed them, never as a manual. Only real reasons go in.
  No comma before "and". Never say what the reader can already see in a picture.
- Titles and headings only say what is explained, as a plain phrase: "How to scale threat", "How a linear regression works".
  Never a claim, a teaser or half an argument. No paragraph opens on a short sentence.
- In an article that teaches, a picture's title says what it shows you how to do: "Adding impact to catching a fish", never
  "One catch, with each effect on or off". No line under a picture explains it or says what to press: that goes in the text.
- No trailer lines, in articles or a game's own blurbs (Steven, 27 December 2026: "One button and a line that goes deeper than any ocean on
  Earth." reads as careless AI). A blurb is a full sentence saying what the player does. No counted lists, deadpan last lines, scale for
  drama, "from X to Y" summaries or "it used to... now it..." in every section. Explain jargon the first time, then use it.
- "someone, anyone, everyone", never "somebody". "TV", never "telly". No em dashes.
- Fact-check every claim. Compare only the same kind of quantity in the same unit, give every number a source, claim a
  cause only where it is shown, and cut what cannot be repaired from the evidence.

### Adding an article

1. Ask Steven for the question it answers, an anecdote and any words of their own. Those words go in whole, and no memory or
   feeling is ever made up.
2. Do the sums first. The script goes in `scripts/<slug>/` and writes a small file beside the article. List every number with its
   source, its unit and what it is per.
3. Copy the folder nearest in shape: `day-ahead-accuracy` for one chart and a few paragraphs, `probability` for a method,
   `coaching` for leadership, `game-mechanics` for things to play with. Then write its `meta.ts`, `Page.tsx` and `Art.tsx`.
4. Write two or three versions of the words, and have a fresh pair of eyes judge them before the page is built.
5. Let the reader move something in most figures. Each one works by touch and by keyboard, and shows its finished state when
   motion is reduced.
6. Run the style scan, the leak scan and `npm run build`. Then run `shoot.py` and look at every picture it takes, and run
   `labels.py`.
7. Run `og_images.py <slug>` for the picture people see when it is shared.

## Games

SQUAD, FISH MAN and SCRUM are Steven's Godot games rebuilt for the browser. SQUAD has a repo of its own, checked out beside this
one as `../squad`, and is served at https://squad.stevenstills.com. Its `CLAUDE.md` says how to change the game and how to bring
another Godot game over in the same style. FISH MAN is the `web/` folder of `../fish-man`, served at
https://fishman.stevenstills.com with its sequel, FISH MAN ABYSS, a second page of the same build, at `/abyss/`. SCRUM is the
`web/` folder of `../game-scrum` on its `rugby` branch, served at https://scrum.stevenstills.com. On this side:

- After any change to SQUAD, publish it, then run `node scripts/squad/build.ts` here. It reads the rules from `../squad`,
  replays the fights and writes every number, board and colour the two pages use. It prints REWRITE beside any sentence that has
  stopped being true.
- After any change to FISH MAN, publish it, then run `node scripts/fishman/build.ts` here. It copies the game's rules and drawing
  into `src/lib/fishman/` (never edit them there), plays 1,000 fights for every point on the chart in "How to build a fishing
  minigame", and stops if the listing that article prints ever plays differently from the game or its Godot code carries a
  different number.
- After any change to FISH MAN ABYSS, or to the fight it shares with FISH MAN, run `node scripts/scaling-a-game/build.ts` here as well.
  It copies the game into `src/lib/fishman/abyss/` without what's under the abyss and stops if any of that is left. It also plays the
  games behind every number in "Scaling a game up", stops if the listing that article prints ever answers differently from the game
  and prints REWRITE when a sentence has stopped being true.
- `src/components/fishman/Lake.tsx` is the real game in a box, for any figure that needs water, a fish or the angler.
- What's under the abyss in FISH MAN ABYSS is a secret until a player's hook gets there, and it has to look like one (Steven, 27 December 2026).
  Call it "Secret level" and give it question marks, never blank space. Never name it or draw it on this site, in a clip or in a share
  picture.
- After any change to SCRUM, publish it, then run `node scripts/scrum/build.ts 60` here. It bundles the game's rules and drawing
  into `src/components/scrum/game.js` (never edit it there), plays the matches behind every number in "Building a double-ended
  tower defence", stops if a listing that article prints ever answers differently from the game, and prints REWRITE when a
  sentence has stopped being true. `src/components/scrum/Pitch.tsx` is the real pitch in a box.
- `src/components/squad/Parts.tsx` draws a unit, an attack, a wall, a health tube and a board in any of the game's themes. Draw
  the game the way it looks: photograph the real thing first. The reader's attacks are always orange and the enemy is blue, except
  in the figure that shows the themes.
- A picture of a game takes the game's own controls (Steven, 26 December 2026): the same drag, press and buttons, by mouse and by
  touch, as in `src/components/squad/Practice.tsx` and `Buttons.tsx`. A press on any other picture does what its main button does
  (`.sq-press`). The words that say so go in the article's text.
- The JRPG demo has no name or address of its own yet, so this site serves it at `/jrpg/` from `public/jrpg/`. That folder is built from
  `../jrpg` (never edit it here): the "Publishing" part of that repo's `README.md` has the command. On the dev server open
  `/jrpg/index.html`, because `/jrpg/` only works on a built copy.
- A new game gets a row on `/games` and an article about one idea from building it that a reader can use elsewhere. Steven turned
  down "Designing SQUAD" as a title, so ask which idea it is and use their words for it.

## Look (liquid, 21 December 2026)

Built from a phone recording of a soft-UI app Steven sent: panels in one grey-green surface (#E1E5E2), orange liquid as the
signal, charcoal (#4D5854 to #2B3330) as the one dark accent, Geist type.

- **Theme**: rounded corners with thin Ink lines is what visitors see. `?tray` opens the design tray (corners round or
  square, surface lines or embossed), saved in that browser as `ste-look`.
- **Colour is a hierarchy.** Surface, white and Ink do most of the work and orange marks the one thing to look at. Never give
  cards, sections or series a colour each. No warm beige. Thin orange lines use #D2491C to stay readable; orange is never
  used for small text. Small orange dots and link underlines use the same #D2491C (`--ste-secondary`).
- **Line and scatter charts look like an analyst made them** (Steven, 24 December 2026: "packed, with gridlines, labels, data
  markers and anything else an expert quant would say a chart needs"). Draw them with `src/components/charts/Quant.tsx`: a
  closed frame, two grids, axis titles with units, a marker on every reading, the extremes labelled, a table of statistics,
  and a panel of misses wherever a line has something to miss. `src/lib/stats.ts` does the sums (`node scripts/stats.ts` is its
  check). A statistic on a chart must agree with the text and the published score.
- **Picture figures** (coins, glasses, siphons): one idea, a subject-noun title (see above for an article that teaches), the unit in the title row (`sub` on `Box`).
- **Labels name exactly what is shown**, in neutral words and with the unit: "Chance of losing the duel, %", never "Fights your side lost";
  "What a programmer sees", never "As SQUAD draws it". Buttons that add to one another go in the order they build up, "Everything" last.
- **Every figure**: mostly ink, white and grey, one orange mark, every line the same weight. Buttons and sliders sit inside it
  (every slider is `Range` or `Slider` from `src/components/charts/Slider.tsx`); on phones a slider stays in view under the
  header while its chart scrolls. No label touches another, covers a line or leaves its frame at any width from 320px up.
- **Corners inside pictures are firm**: bars and cells square or 2px at most, bigger shapes 4px at most, no capsules, no round
  ends on thick strokes. Circles and ellipses are fine.
- **Every number says its unit and what it is per** ("1.1p a kWh", never "1.1p"), in the text, the figure and the words a screen
  reader gets.
- Every figure tells a screen reader what it shows: `alt` on `Box`, or a `figcaption className="sr-only"`. Check its numbers
  against the data like any other claim.
- **Cards** show the picture, the title and the date. No summary line, no number.
- Header, footer and panels share one edge and one radius at every width.
- A grid column holding a measured chart needs `min-width: 0`, or the chart keeps its old width when the window narrows.
- The map library is 800 KB, so `useMapLibre` fetches it as the reader comes near, and the page keeps the wheel and
  one-finger swipes.
- **Motion** (`src/components/Liquid.tsx`, `src/ui.css`): each `[data-pour]` panel on the opening screen pours out of its
  neighbour through an SVG filter; panels further down are simply there. The full pour plays once per browser
  (`ste-poured` in localStorage), and every later page gets a quick one that is readable in 0.4 s. Section headings wait
  for the first panel (`open` on the stage), and a page the reader comes back to is simply there. Buttons flood with
  orange and charts rise as liquid; no data mark ever overshoots its value, so keep `--spring` off them. Card pictures
  move on hover only; header and tile pictures play once and must begin and end at rest. `prefers-reduced-motion` skips
  all of it.
- No logo, symbol or wordmark unless Steven asks. Never alter Steven's photos without asking.

## Data

The site has no backend, so live data must come from CORS-enabled public APIs (Environment Agency flood-monitoring, TfL
Unified API, Carbon Intensity API, DfT road traffic all allow `*`; OpenSky and adsb.lol do not). Static data sits beside
the article that uses it, or in `src/data/` when shared, and is imported, so it arrives with the page: figures that turn
up later lose the reader's place on a reload. Keep the script that made it in `scripts/`. Nothing built on private or
employer data is ever published.

## Archive

`archive/` holds the retired articles and everything only they used, mirroring the repo root. It is not type-checked,
bundled or deployed. Do not import from it or edit it. To bring an article back, move it to `src/articles/<slug>/`, give it
a `meta.ts` and an `Art.tsx`, and use the shell in `Article.tsx`.

## Working rules

- **Personal repo.** Every commit, push, PR and merge here uses the GitHub account `steven-stills-dev`, authored
  `steven-stills-dev <stevenprusinskistills@gmail.com>`. The work account never touches this repo. Pin it per
  command with `GH_TOKEN=$(gh auth token -u steven-stills-dev)` and check `git config user.email` first (global CLAUDE.md,
  section 0).
- `npm run build` must pass (tsc strict) and the leak scan must be clean before any commit.
- Check pages in Chrome, which is what Steven uses: 1440, 390 and 320 wide, by mouse and by keyboard, and once with reduced motion.
- No AI attribution in commits. Confirm every commit message with Steven first, unless they asked for /git-afk.
- Nothing conversational on a rendered page. Contact is email plus LinkedIn only.
