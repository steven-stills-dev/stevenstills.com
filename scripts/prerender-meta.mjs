// Write dist/about.html, dist/squad.html, dist/examples/index.html and dist/examples/<slug>.html, a copy of dist/index.html with its own title, description, canonical and
// Open Graph tags, so link previews and crawlers see the page without running the app.
// GitHub Pages serves dist/<path>.html at /<path> with a 200.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const SITE = "https://stevenstills.com";
const NAME = "Steven Stills";
const html = readFileSync("dist/index.html", "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const field = (src, key) => {
  const m = src.match(new RegExp(`\\b${key}:\\s*("(?:[^"\\\\]|\\\\.)*")`));
  if (!m) throw new Error(`no ${key}`);
  return JSON.parse(m[1].replace(/\\'/g, "'"));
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
  if (date) page = page.replace("</head>", `  <meta property="article:published_time" content="${date}" />\n  </head>`);
  writeFileSync(`dist/${file}`, page);
}

const home = html.match(/<meta property="og:image" content="https:\/\/stevenstills\.com([^"]*)"/)?.[1];
if (!home) throw new Error("index.html needs an og:image");
render({ path: "about", title: "About", type: "website", image: home,
  description: "I give you clean insights into your data, helping you understand your domain, de-risk your margin and open up new revenue options." });
render({ path: "squad", title: "SQUAD", type: "website", image: home,
  description: "A two-player grid battler I'm building in Godot, inspired by classic puzzle battle games I used to play with my wife." });

// each example's question and the first sentence of its answer, read from the source
const src = readFileSync("src/examples.ts", "utf8");
const ex = [...src.matchAll(/slug: "([^"]+)",\s*question: "([^"]+)",\s*body: "([^"]+?\.)\s/g)];
if (ex.length !== 5) throw new Error(`expected 5 examples, found ${ex.length}`);
mkdirSync("dist/examples", { recursive: true });
// the index lives inside the folder, since Pages cannot serve examples.html beside an examples/ folder
render({ path: "examples", file: "examples/index.html", title: "Examples", type: "website", image: home,
  description: "Five questions an energy forecasting, automation and trading expert would ask, each answered with public data." });
for (const [, slug, question, first] of ex) render({ path: `examples/${slug}`, title: question, type: "article", image: home, description: first });
console.log("prerendered /about, /squad, /examples and", ex.length, "examples");
