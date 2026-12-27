// Write dist/<path>.html for every article, /articles, /about, /games and /squad: a copy of dist/index.html with its own
// title, description, canonical and Open Graph tags, so link previews and crawlers see the page without running
// the app. GitHub Pages serves dist/<path>.html at /<path> with a 200. Old /examples links are served too.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const SITE = "https://stevenstills.com";
const NAME = "Steven Stills";
const html = readFileSync("dist/index.html", "utf8");
const esc = (s) => s.replace(/\u2060/g, "").replace(/\u00a0/g, " ").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const field = (src, key) => {
  const m = src.match(new RegExp(`\\b${key}:\\s*("(?:[^"\\\\]|\\\\.)*")`));
  if (!m) throw new Error(`no ${key}`);
  return JSON.parse(m[1]);
};
// swap one tag's value, failing loudly if index.html no longer carries the tag
const swap = (page, re, value) => {
  if (!re.test(page)) throw new Error(`tag not found: ${re}`);
  return page.replace(re, (_, a, b) => a + value + b);
};

function render({ path, title, description, image, type, date, file = `${path}.html` }) {
  let page = html;
  page = swap(page, /(<title>)[^<]*(<\/title>)/, esc(`${title} · ${NAME}`));
  page = swap(page, /(<meta name="description" content=")[^"]*(")/, esc(description));
  page = swap(page, /(<link rel="canonical" href=")[^"]*(")/, `${SITE}/${path}`);
  page = swap(page, /(<meta property="og:type" content=")[^"]*(")/, type);
  page = swap(page, /(<meta property="og:title" content=")[^"]*(")/, esc(title));
  page = swap(page, /(<meta property="og:description" content=")[^"]*(")/, esc(description));
  page = swap(page, /(<meta property="og:url" content=")[^"]*(")/, `${SITE}/${path}`);
  page = swap(page, /(<meta property="og:image" content=")[^"]*(")/, `${SITE}${image}`);
  page = page.replace('<div id="root"></div>', `<div id="root"><noscript><div class="page"><h1 class="h1">${esc(title)}</h1><p class="lede">${esc(description)}</p><p>This page needs JavaScript to show the article and its figures.</p></div></noscript></div>`);
  if (date) page = page.replace("</head>", `  <meta property="article:published_time" content="${date}" />\n  </head>`);
  writeFileSync(`dist/${file}`, page);
}

const home = html.match(/<meta property="og:image" content="https:\/\/stevenstills\.com([^"]*)"/)?.[1];
if (!home) throw new Error("index.html needs an og:image");
render({ path: "about", title: "About", type: "website", image: home,
  description: "I give you clean insights into your data, helping you understand your domain, de-risk your margin and open up new revenue options." });
render({ path: "games", title: "Games", type: "website", image: home,
  description: "Five games I've built, SQUAD, FISH MAN, FISH MAN ABYSS, SCRUM and a JRPG demo. All five open in the browser on a phone or a laptop, with nothing to install." });
render({ path: "squad", title: "SQUAD", type: "website", image: home,
  description: "A two-player grid battler I'm building in Godot, inspired by classic puzzle battle games I used to play with my wife." });
const articles = { path: "articles", title: "Articles", type: "website", image: home,
  description: field(readFileSync("src/pages/Articles.tsx", "utf8").replace(/usePageMeta\("Articles", /, "line: "), "line") };
render(articles);

const list = [];
for (const slug of readdirSync("src/articles")) {
  const file = `src/articles/${slug}/meta.ts`;
  if (!existsSync(file)) continue;
  const src = readFileSync(file, "utf8"), og = `/img/og/${slug}.jpg`;
  if (field(src, "slug") !== slug) throw new Error(`${file}: slug does not match its folder`);
  list.push({ path: slug, title: field(src, "title"), description: field(src, "line"), date: field(src, "date"),
    image: existsSync(`public${og}`) ? og : home, type: "article" });
}
if (!list.length) throw new Error("no articles found");
const days = list.map((a) => a.date).sort();
if (new Set(days).size !== days.length) throw new Error("two articles share a date");
list.forEach(render);

// the examples became articles: their old addresses serve the new page, whose canonical link names the new address
mkdirSync("dist/examples", { recursive: true });
render({ ...articles, file: "examples/index.html" });
for (const [old, now] of [["negative-prices"], ["battery-spread"], ["demand-flexibility"], ["day-ahead-accuracy"], ["boosting-vs-regression", "gradient-boosting"]]) {
  render({ ...(list.find((x) => x.path === (now ?? old)) ?? articles), file: `examples/${old}.html` });
}
// the article about SQUAD had another name for its first day
render({ ...list.find((x) => x.path === "game-mechanics"), file: "escalation.html" });
// without JavaScript the front page, and any address that leads nowhere, still says who this is and how to reach me
const headline = readFileSync("src/pages/Home.tsx", "utf8").match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1];
if (!headline) throw new Error("Home.tsx has no plain headline");
writeFileSync("dist/index.html", html.replace('<div id="root"></div>', `<div id="root"><noscript><div class="page"><h1 class="h1">${esc(headline)}</h1><p class="lede">${html.match(/<meta name="description" content="([^"]*)"/)[1]}</p><p>${NAME}, <a href="mailto:stevenprusinskistills@proton.me">stevenprusinskistills@proton.me</a>, <a href="https://www.linkedin.com/in/steven-stills">LinkedIn</a>. The articles need JavaScript.</p></div></noscript></div>`));
console.log(`prerendered ${list.length} articles, /articles, /about, /games and /squad`);
