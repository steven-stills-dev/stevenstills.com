# stevenstills.com

Personal site. Vite + React + TypeScript, static build deployed to GitHub Pages
at https://stevenstills.com. No backend.

The site is being rebuilt (November 2026) around daily bitesize facts and
images in a dashboard-style layout. Long articles are no longer part of it.

## Brand mantra

Steven's own words (22 November 2026). Every page, fact, label and design
choice on this site serves them. Do not reword them.

> Finding the right insights to build confidence in your data.

> I use my unique experience in front and back end development, in an
> AI-accelerated world, to bring design and engineering expertise together and
> build simple, digestible insights.

**Creed:** in a world that can make a million words, use ten to get straight
to the point. He gets there with an extensive design background and cloud
engineering expertise. In practice: the shortest copy that carries the point,
one idea per tile or page, and cut anything a reader does not need.

## Commands

```bash
npm install        # first time
npm run dev        # http://localhost:5173
npm run build      # tsc --noEmit && vite build -> dist/
```

Push to `main` deploys via `.github/workflows/deploy.yml` (Pages source must be
set to GitHub Actions in the repo settings).

## Liquid rebuild (21 December 2026)

Steven asked for the site to be rebuilt from the ground up on a phone screen recording of a soft-UI app: embossed
panels in one grey-green surface (#E1E5E2), orange liquid as the signal, charcoal (#4D5854 to #2B3330) as the one
accent, Geist type. This supersedes the dashboard, SQUAD restyle and cobalt notes below where they conflict.

- **Pages**: `/` one screen (hero with the photo beside it at 30% and the same height, then leadership, data, examples
  and games tiles across the full width), `/examples` and
  `/examples/<slug>` (five questions an energy forecasting, automation and trading expert would ask, data in
  `src/examples.ts`, `src/data/examples.json` from `scripts/examples/build.py`, `src/data/ml.json` from the archived
  ML backtest), `/about` (his paragraphs verbatim), `/squad` (copy verbatim).
- **Motion** (`src/components/Liquid.tsx`, `src/ui.css`): `Stage` pours each `[data-pour]` panel through the
  `#goo-emboss` SVG filter, each drop leaving from the nearest panel above or to its left; the first page of a
  visit gets the full pour, later routes a quicker one. `Pour` buttons flood with orange (`primary` is full at
  rest); charts rise as liquid in inset tubes (`src/components/LiquidChart.tsx`). Reduced motion skips all of it.
- The example copy is placeholder text Steven will refine. `BatteryAnim` and `TreeGrowth` came back from the archive.
- **Theme tray** (`src/components/DesignTray.tsx`, 21 December 2026): `?tray` opens switches for corners (round or
  square) and surface (embossed or Ink lines, 1.5px, 1px on 1x screens), set as `data-corner` and `data-surface` on `<html>` and remembered
  in this browser (only a choice made in the tray is saved, key `ste-look`). The CSS sits at the end of `src/ui.css`;
  lines mode pours through the outlined `#goo-line` filter. Round with lines is the site's look (Steven, 21 December
  2026) and what visitors see; square and embossed stay in the tray. It replaced the old font picker.

## Home (the whole site, rebuilt 23 November 2026)

One page, a dashboard of panels: `src/pages/Home.tsx` and `src/pages/dash.css`.
`/about` and `/sample` redirect to it. `/brand` shows the colours.
`/squad` (`src/pages/Squad.tsx`, 30 November 2026) is the page for his game SQUAD: a one-image explainer
(`src/components/SquadExplainer.tsx`, every fact from the game's `design/` docs) and a reflective piece on its
principles, a first draft Steven will refine. Its Play the demo button links to `https://squad.stevenstills.com`.
Home links to it from the menu word Games and a My games panel drawn as a strip of the game's board.

- **Menu** (`src/components/Menu.tsx`, left; a bar of words on phones): Home, Insights, Archive, About, then Email
  and LinkedIn, as bare words in the manner of the SQUAD game menu. Idle words are small and muted; the focused or
  hovered word grows, slides 36px right, turns Ink with an underline and sits on an Orange slanted slab, which
  otherwise rests on the section in view. Arrow keys step through the words and wrap. Four squares with dot eyes
  sit under the words, watch the slab and hop when it moves.
- **Panels**: hero (name, headline, lede, the two buttons) beside the portrait;
  the insight grid, with the newest insight as the one Orange featured
  panel; Archive (date and question); About (his three paragraphs and the
  buttons, so the page ends on how to reach him).
- **Under construction (24 November 2026)**: production hides the insight grid and the Archive and shows one
  panel with a turbine (`src/components/Turbine.tsx`) and Steven's message. `SOON` in `Home.tsx` switches it:
  always on in a production build, and on locally with `?soon`. Remove `import.meta.env.PROD ||` to bring the
  cards back. The hero lede also carries his leadership sentence, and About a leadership paragraph from his CV.
- **Sheet**: clicking any insight opens it in a `<dialog>` that grows from the
  panel clicked (`?i=<slug>`), with the figure, his one or two sentences and
  the source. Arrow keys and the two buttons step between insights.
- **Cards show infographics, not charts** (Steven, 23 November 2026: "sharp clean infographic images, not random
  lines in a square"). `src/components/Picture.tsx` draws one picture per insight slug from the insight's own
  figure data: the picture is the subject, every shape is to scale, no words, one Orange mark. The Hormuz map's
  vessel positions are illustrative at his request, and its choke point and incident use `--b-alert` red, the only
  place red appears. The sheet still shows the chart with axes. An insight without a picture falls back to its chart.
- **Data**: `src/insights.ts`; figures draw with `src/components/Figure.tsx`.
  `scripts/seasonal-normal/build.py [MM-DD]` writes
  `src/data/seasonal-normal-MM-DD.json` (ERA5 hourly normals by decade).
- **Motion** follows the game: panels and menu words arrive from the left with a back-ease overshoot, staggered;
  insight panels hop on hover; buttons and panels squash on press; the sheet grows from the panel clicked. The name
  (`src/components/Twang.tsx`, a port of the game's `title_twang.gd`) stretches like elastic and twangs home once per
  browser session, resting upright in the headline's face (Steven, 30 November 2026), with a small shake, and the squares hop as it lands. Everything is
  reduced to fades under `prefers-reduced-motion`, and the twang then shows its resting word at once.
- **Square corners and 3px Ink outlines** on every panel, button and the sheet (30 November 2026).
- The colour tokens (`--b-*`) and easing curves live in `src/styles.css`.
  The "Design system" section below describes the older ink-on-white pages
  and the archived articles' components, not this page.

### SQUAD restyle (30 November 2026)

Steven asked for the site to take the look of his game SQUAD (`~/Documents/game-dev/games/stash-of-steroes`),
saying "this is an overhaul, nothing is sacred except my photo". That replaced the cobalt palette below:
Paper #FFFFFF (page, panels, menu; whitened from the cream #F2EFE8 on 1 December 2026), Cell #E8E8E8 (wells and hover slabs), Ink #1C1C1C, Muted #5F5B54, and
Orange #DD6428 as the one signal (the game's #E0662A darkened to reach 3:1 on Paper). Orange carries Ink text,
never Paper text. Titles are Arial Black at 900 with Archivo Black as the web fallback; body is Arial. The game's
red, teal and blue appear only on the four squares; red also keeps its map alert role. Where the rules below say
Cobalt, read Orange; where they say the featured panel's lines are Paper, they are now Ink.

### Hard rules for cards and colour (Steven, 23 November 2026)

He has raised both more than once. Check every change against them before
showing it.

- **A card shows only the question Steven answers or the insight he gives**,
  in his words, with its figure. No headline number, no caption, no label,
  no summary line, no invented title. If his wording for a card does not
  exist yet, ask him for it; do not draft one. `Insight` in `src/insights.ts`
  has no field for extra text on purpose: do not add one.
- **Colour is a hierarchy, not a set.** Paper (every panel and the nav rail, on a page tinted with Mist) and Ink
  (text, the lines that carry a figure, the one solid button, the marker on the nav rail) do most of the work.
  Cobalt is the only colour: the one featured panel, and in a figure the usable mark. Never give cards, sections or
  series a colour each. `/brand` shows the proportions.
  Palette from 23 November 2026, when Steven asked to pare colour back to cobalt blue with professional off-whites
  and blacks: Paper #F8F9FB, Mist #D5DAE2, Ink #10131C, Cobalt #2447F9. The same day he rejected warm cream
  neutrals with teal and rust, and then a white, lime and aqua scheme; do not bring either back.
- **Figures are mostly black, white and grey, with the usable figure in the primary colour** (Steven, 23 November
  2026). A figure with no colour tells him there is no insight to glean. In a figure with many lines the
  supporting lines run a ramp of Cobalt tints and the primary lines are Ink ("flipping the design narrative"); on
  the Cobalt panel the primary lines are Paper. A figure with only one line draws it in Ink. A bar chart marks one
  bar in Cobalt among grey. Every line in a figure is the same weight; he called mixed weights intolerable.

### Name and drawing cues (23 November 2026)

- **No logo yet.** The hero shows his name as plain text. On 23 November 2026 he dropped every icon and
  logo-symbol idea, then called the STEVEN STILLS | LTD caps wordmark bad and had it removed. Do not add a logo,
  symbol or wordmark unless he asks.
- **Borrowed from engineering dimensional drawings, simplified hard**: one 2px weight for icons and figure lines,
  hairline rules between the Archive rows, a title-block footer in ruled cells and small caps (`.tb`), and lines
  that draw in once. Never a drawing annotation on a card, and no added copy. He rejected a fuller version with
  dash-dot construction lines the same day, and had the dimension mark over the headline removed on 23 November 2026.

## Archive

`archive/` holds the retired articles and everything that only they used. It
mirrors the repo root (`archive/src/projects`, `archive/public/data`,
`archive/public/img`, `archive/scripts`), sits outside `src/` and `public/`, and
so is neither type-checked, bundled nor deployed. Do not import from it and do
not edit it unless Steven asks. To restore an article, move its folders back to
the same paths under the root and re-add the route.

## Design system

Ink on white, in the manner of a research publication: sans-serif type
throughout, flat grey figure panels, 6px corners, one cobalt accent that
belongs to the data.

- **Tokens** live in `src/styles.css` `:root`. Never hard-code a hex in a
  component; read the variable in SVG/CSS, or `token("--ste-...", ...)` for
  canvases (maplibre).
- **Palette**: `--ste-secondary` #2447F9 cobalt (the accent: links, the
  selected row, chart and map data marks), `--ste-primary` #D6DEFF pale cobalt
  (highlights, ramp start), `--ste-tertiary` #8C9EFF mid cobalt (third series),
  `--ste-midday` #FFFFFF page, `--ste-day` #F4F3F0 grey panels, `--ste-dusk`
  #5E6779 muted labels, `--ste-night` #1B2233 body text, `--ste-midnight`
  #0A0E1A headlines and buttons, `--ste-alert` #E5484D stress
  marking only.
- **Typography**: three tokens, `--display` (headlines, the wordmark),
  `--heading` (section headings, stat numerals) and `--sans` (body, ledes,
  everything else). Defaults are Schibsted Grotesk at weight 600 for display
  and heading, Source Sans 3 for body. Sentence case, tabular figures.
- **Buttons** (`.btn`, `.links-row a`): Midnight fill with white text, `.ghost`
  for the secondary action. Chips are 32px hairline controls, Midnight when on.
- **Panels** (`Box`): `--panel` grey fill, 6px radius, no border, no shadow, a
  plain title row with the unit on the right.
- **Masthead** (`Nav`): wordmark, links and "Get in touch" over a
  hairline rule.
- **Footer**: full-width Day grey band, email, LinkedIn and copyright at 0.875rem.
- **Charts**: `src/components/charts/`. Sized to the container (`useSize`),
  nice ticks (`geom.ts`), hover tooltip (`ChartTip`). Secondary vs Night for
  two-series comparisons, no multi-colour palettes, no gridlines, title in the
  panel header, unit on the axis, nothing else. Never bake annotations into
  the SVG.
- **Layout**: `.wrap` is 90rem with 48px gutters. Home and About share
  `.split`: text on a 42rem measure beside the portrait, centred in the
  viewport; below 900px it stacks. One `.headline` and one `.lede` size for
  both pages.
- **Brand mark**: wordmark in `Nav`; `public/img/initials.svg` (favicon)
  is a placeholder until the logo arrives.

## Data

The site has no backend, so live data must come from CORS-enabled public
APIs (Environment Agency flood-monitoring, TfL Unified API, Carbon Intensity
API, DfT road traffic API all allow `*`; OpenSky and adsb.lol do not). Static
datasets go in `public/data/` with the fetch script that produced them in
`scripts/`.

## Content rules

Nothing conversational on a rendered page. Contact is email plus LinkedIn only.

**Fact-check every claim.** Things compared must be the same kind of quantity
in the same unit (never price in £/MWh against demand in MWh, MW against MWh,
or a share against an absolute). Every number matches the page's data and its
source, causation is only claimed where it is shown, and dates and totals
add up. Cut a claim that cannot be repaired from the evidence.

## Working rules

- **Personal repo.** Every commit, push, PR and merge here uses the GitHub
  account `steven-stills-dev`, authored `steven-stills-dev
  <stevenprusinskistills@gmail.com>`. The So Energy work account never touches
  this repo. Pin it per command with `GH_TOKEN=$(gh auth token -u
  steven-stills-dev)` and check `git config user.email` first (global
  CLAUDE.md, section 0).
- `npm run build` must pass (tsc strict) before any commit.
- No AI attribution in commits. Confirm every commit message with Steven first.
