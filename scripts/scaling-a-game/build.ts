// Everything "Scaling a game up" takes from FISH MAN ABYSS. The game has a repo of its own: check it out beside this one as
// `fish-man`, or say where it is with FISHMAN=/path/to/fish-man/web. Its rules and drawing code are copied as they are, except for
// the secret under the abyss. Nobody hears about that until they get there, so all of it is cut out on the way and this stops if any is left.
// The numbers come from a computer player on the game's own rules. It stops if the listing the article prints ever answers differently
// from the game, and prints REWRITE when a sentence has stopped being true.
// Run: node scripts/scaling-a-game/build.ts [fights at each point, 4,000] [whole games at each price, 2,000]   (about half a minute)
//      node scripts/scaling-a-game/build.ts copy     only brings the code across, after a change to how the game looks
//   -> src/lib/fishman/abyss/ and src/articles/scaling-a-game/data.json
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

const GAME = resolve(process.env.FISHMAN ?? "../fish-man/web"), HERE = "src/lib/fishman/abyss", PAGE = "src/articles/scaling-a-game";
/** One copy of the game's rules. */
const rules = async (dir: string) => Object.assign({}, ...(await Promise.all(["abyss/pool", "abyss/waters", "abyss/kit", "abyss/dive", "abyss/diver", "rules/fishing", "rules/rng"].map((f) => import(pathToFileURL(`${dir}/${f}.ts`).href))))) as any;
/** How late the computer player acts, in seconds: the one every number in the text comes from, and the ones on the slider. */
const LATE = 0.4, LATES = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7];
/** How many times dearer each piece is than the one before it. The game's own number is 6. */
const GROWS = [2, 3, 4, 5, 6, 7, 8];
/** The four levels everyone may know about. */
const OPEN = [0, 1, 2, 3];
const near = (x: number, d = 1) => Math.round(x * 10 ** d) / 10 ** d, avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;

type Job = { do: "fights"; dir: string; late: number; n: number } | { do: "games"; dir: string; grows: number; n: number };

/** How many of every 100 fights with the rarest creature of each level the computer loses: with that level's rod and reel, with those of the level above, and with that level's when nothing about the fight gets harder further down. */
async function fights({ dir, late, n }: Extract<Job, { do: "fights" }>) {
  const { CREATURES, DEEP, Dive, Diver, Reel, Rng, fresh, strain } = await rules(dir);
  const lost = (water: number, gear: number, flat = false) => {
    const c = CREATURES.find((one: any) => one.water === water && one.rarity === "legendary"), kind = flat ? { ...c, water: 0 } : c;
    // someone who has caught something, or it would be the first fight, which the game makes easier
    const d = new Dive(DEEP, new Rng(1), { ...fresh(), rod: gear, reel: gear, caught: { [c.id]: 1 } });
    d.kind = kind;
    d.v = flat ? 0 : water + 0.6;
    const t = d.fight(), hard = strain(kind, gear);
    let gone = 0;
    for (let seed = 0; seed < n; seed++) {
      const r = new Reel({ ...c, hard }, t, new Rng(seed + 10)), bot = new Diver(late, undefined, seed + 1);
      let how = "";
      while (!how && r.time < 180) how = r.step(1 / 60, bot.reel(r));
      gone += Number(how !== "caught");
    }
    return near((100 * gone) / n, 0);
  };
  return { late, own: OPEN.map((w) => lost(w, w)), above: OPEN.slice(1).map((w) => lost(w, w - 1)), flat: OPEN.map((w) => lost(w, w, true)) };
}

/** Whole games: how many casts it takes to pay for the next line at each level. The computer goes for the most points it can see, saves for the line first and then buys the rod and reel to match. */
async function games({ dir, grows, n }: Extract<Job, { do: "games" }>) {
  const { BAIT, BAITS, DEEP, Dive, Diver, GEAR, Rng, SLOTS, fill, fresh, upgrade } = await rules(dir);
  for (const slot of SLOTS) GEAR[slot].forEach((p: any, i: number) => { if (i) p.price = Number((GEAR[slot][1].price * grows ** (i - 1)).toPrecision(2)); });
  const casts = OPEN.map(() => [] as number[]);
  for (let seed = 1; seed <= n; seed++) {
    const k = fresh(), d = new Dive(DEEP, new Rng(seed), k), bot = new Diver(LATE, (s: any) => s.kind.points * (k.caught[s.kind.id] ? 1 : 3), seed);
    let last = 0, level = 0;
    while (k.line < OPEN.length && k.casts < 1500) for (const ev of d.step(1 / 60, bot.dive(d))) {
      if (ev !== "ready") continue;
      while (k.line < OPEN.length && upgrade(k, "line"));
      for (const s of ["rod", "reel"]) while (k[s] < k.line && upgrade(k, s));
      if (k.bait === "krill") for (const b of [...BAIT].reverse()) if (b !== "krill" && BAITS[b].price * 5 <= k.points) { fill(k, b); break; }
      for (; level < k.line; level++) { casts[level].push(k.casts - last); last = k.casts; }
      if (k.line === OPEN.length) break;
    }
  }
  return casts.map((a) => near(avg(a)));
}

if (isMainThread) await main();
else parentPort!.postMessage(await (workerData.do === "fights" ? fights(workerData) : games(workerData)));

/** Bring the game's code across without anything under the levels everyone may know about. */
async function copy() {
  const { BAIT, CREATURES, GEAR, SLOTS, WATERS } = await rules(`${GAME}/src`), n = OPEN.length, under = WATERS.slice(n), hidden = CREATURES.filter((c: any) => c.water >= n), first = hidden[0].id, later = BAIT.slice(n);
  let text = "", name = "";
  const swap = (from: string | RegExp, to: string) => { const now = text.replace(from, to); if (now === text) throw new Error(`${name}: nothing to cut at ${from}`); text = now; };
  /** The pieces that are only for what's under the abyss, by their place in the list. */
  const kinds = GEAR.line.map((_: any, i: number) => i).slice(n + 1).join("");
  const cuts: Record<string, () => void> = {
    pool: () => { for (const { id } of hidden) swap(new RegExp(`  (\\{ \\.\\.\\.)?creature\\("${id}".*\n`), ""); swap(/(at depths they live at\.)[^\n]*(?= \*\/)/, "$1"); swap(/(1 at the bottom of the first)[^\n]*(?=\. \*\/)/, "$1"); },
    waters: () => swap(new RegExp(`  \\{ //[^\n]*\n    id: "${under[0].id}"[^]*?\n\\];`), "];"),
    kit: () => {
      for (const slot of SLOTS) swap(new RegExp(`("${GEAR[slot][n].name}")[^\\]]*\\]`), "$1]");
      for (const b of later) { swap(new RegExp(`  ${b}: \\{ name.*\n`), ""); swap(` | "${b}"`, ""); }
      swap(/(\/\*\* )[^.\n]*\. (?=What he catches)/, "$1");
      swap(new RegExp(`\\b${text.match(/line: (\w+)\(\[/)![1]}\\b`, "g"), "pieces");
      swap(` | "${under[0].id}"`, "");
      swap(new RegExp(`  //[^\n]*\n(  k\\.deep = [^\n]*), old\\.${under[0].id} === true \\? \\d : 0`), "$1");
      swap(/(nothing may name it, draw it or colour it)[^.\n]*/, "$1");
      swap(/(A longer one pulls harder\.)[^\n]*(?= \*\/)/, "$1");
      swap(/\(i < \d+ \? (SCALE \*\* i) : Infinity\)/, "$1");
    },
    creatures: () => {
      swap(new RegExp(`  // ──[^\\n]*\\n(  //[^\\n]*\\n)*  ${first}: [^]*?\\n\\};`), "};");
      swap(/\/\*\*\n[^]*?(?=\/\*\* A tooth)/, "");
      swap(/(const tooth = .*\n)[^]*?(?=export const MODELS)/, "$1");
      swap(/( Under a metre [^.]*\.)[^\n]*(\*\/\nconst drawn = ).*/, "$1 $2(long: number) => 115 * long ** (long < 1 ? 0.4 : 0.5);");
      swap("drawn(long, water)", "drawn(long)");
      // an option that nothing on these levels uses
      for (const from of [/, mood\?: Mood(?=\) => Piece)/, /, mood\?: Mood(?=\): Layer)/, /, mood(?=\), to)/]) swap(from, "");
    },
    gear: () => {
      swap(new RegExp(`  if \\(kind === [${kinds}]\\) \\{\\n[^]*?\\n  \\}\\n`, "g"), "");
      swap(new RegExp(` else if \\(kind === [${kinds}]\\) \\{\\n[^]*?\\n  \\}(?= else)`, "g"), "");
      for (const b of later) { swap(new RegExp(`  if \\(kind === "${b}"\\) \\{\\n[^]*?\\n  \\}\\n`), ""); swap(new RegExp(`, ${b}: [^,}]*`), ""); }
      swap(/(\/\/ ── the \w+):.* ──/g, "$1 ──");
      // nothing on this site draws the last bait, so it needs no colour
      swap(new RegExp(under[0].fish, "g"), "#FFFFFF");
    },
    places: () => { swap(/(  const broken = [^]*?\n  \};\n)[^]*?(?=  c\.lineJoin = c\.lineCap = "round";)/, "$1"); swap(/  if \(i === 4\) \{\n[^]*?\n\}\n/, "}\n"); },
    // here there is one more level than there are waters
    scene: () => swap("i >= WATERS.length", "i > WATERS.length"),
  };
  const files = new Map<string, string>();
  for (name of ["pool", "waters", "kit", "dive", "solid", "creatures", "gear", "places", "man", "scene"]) {
    text = readFileSync(`${GAME}/src/abyss/${name}.ts`, "utf8");
    cuts[name]?.();
    // an outline or a colour that nothing uses any more belongs to something that has just been cut, so it goes too
    for (let left: string | undefined; (left = [...text.matchAll(/^const .*/gm)].flatMap(([line]) => [...line.matchAll(/(?:^const |, )([A-Z][A-Z_\d]*) = /g)].map((m) => m[1])).find((one) => text.match(new RegExp(`\\b${one}\\b`, "g"))!.length === 1)); ) {
      const is = `${left} = (?:"[^"]*"|\\[[^\\]]*\\])`;
      text = text.replace(new RegExp(`(/\\*\\*[^\\n]*\\n)?const ${is};\\n`), "").replace(new RegExp(`const ${is}, `), "const ").replace(new RegExp(`, ${is}`), "");
      if (text.includes(`${left} =`)) throw new Error(`${name}: ${left} is left over`);
    }
    files.set(name, `// Copied from FISH MAN ABYSS by scripts/scaling-a-game/build.ts. Change it there, not here.\n${text.replaceAll(".at(-1)!", ".slice(-1)[0]")}`);
  }

  // the same goes for anything else that nothing on this site uses. If this ever takes too much, the type check says so
  const pages = [PAGE, "src/components/fishman"].flatMap((d) => readdirSync(d).filter((f) => f.endsWith(".tsx")).map((f) => readFileSync(`${d}/${f}`, "utf8"))).join("\n");
  const times = (s: string, one: string) => (s.replace(/\/\*[^]*?\*\/|\/\/.*/g, "").match(new RegExp(`(?<!\\w|(?<!\\.\\.)\\.)${one}\\b`, "g")) ?? []).length;
  for (let was = -1, size = 0; was !== size; ) {
    was = size, size = 0;
    for (const [file, old] of files) {
      const body = old.replace(/^import .*\n/gm, ""), others = [...files].filter(([f]) => f !== file).map(([, t]) => t).join("\n") + pages;
      let t = old.replace(/^import (type )?\{ (.*) \} from .*\n/gm, (line, _, list: string) => { const keep = list.split(", ").filter((one) => times(body, one.split(" ").pop()!)); return keep.length ? line.replace(list, () => keep.join(", ")) : ""; });
      for (const [, one] of body.matchAll(/^(?:export )?(?:const|function|class|interface|type) (\w+)/gm))
        if (times(body, one) === 1 && !new RegExp(`import [^;]*\\b${one}\\b[^;]* from "[^"]*/${file}(\\.ts)?"|\\b${file}\\.${one}\\b`).test(others)) t = t.replace(new RegExp(`(^/\\*\\*.*\\*/\\n)?^(export )?(const|function|class|interface|type) ${one}\\b.*\\n([ })\\]].*\\n)*`, "m"), "");
      files.set(file, t), size += t.length;
    }
  }
  rmSync(HERE, { recursive: true, force: true }), mkdirSync(HERE, { recursive: true });
  for (const [file, t] of files) writeFileSync(`${HERE}/${file}.ts`, t);

  // nothing that names, draws or colours a level under these may be left, here or in the article. A word that the first game uses too is only a name with its capitals on
  const others = JSON.stringify(WATERS.slice(0, n)), plain = ["draw/angler", "abyss/solid"].map((f) => readFileSync(`${GAME}/src/${f}.ts`, "utf8")).join(""), used = (word: string) => new RegExp(word, "i").test(plain), secret = [
    ...under.flatMap((w: any) => [w.name, `id: "${w.id}"`, ...Object.values(w).filter((v) => /^#/.test(String(v)) && !others.includes(String(v)))]), `\\b${under[0].id}\\b`, ...[...under, ...hidden].map((one: any) => `"${one.id}"`).filter((id: string) => !used(id)),
    ...hidden.map((c: any) => c.name.replace("\u00ad", "")), ...hidden.map((c: any) => `\\b${c.id}\\b`).filter((id: string) => !used(id)), ...SLOTS.flatMap((s: any) => GEAR[s].slice(n + 1).map((g: any) => g.name)),
  ].map((word: string) => new RegExp(word, used(word) ? "" : "i"));
  for (const dir of [HERE, PAGE, "scripts/scaling-a-game", "src/components/fishman"]) for (const file of readdirSync(dir)) for (const word of secret) if (word.test(readFileSync(`${dir}/${file}`, "utf8"))) throw new Error(`${dir}/${file} gives a secret level away: ${word}`);
}

async function main() {
  await copy();
  if (process.argv[2] === "copy") return;
  const n = Number(process.argv[2]) || 4000, m = Number(process.argv[3]) || 2000, dir = `${GAME}/src`;
  await agree(dir);
  const jobs: Job[] = [...LATES.map((late): Job => ({ do: "fights", dir, late, n })), ...GROWS.map((grows): Job => ({ do: "games", dir, grows, n: m }))], out: any[] = [], wait = jobs.map((_, i) => i);
  await Promise.all(Array.from({ length: 5 }, async () => {
    for (let i = wait.pop(); i !== undefined; i = wait.pop()) out[i] = await new Promise((ok, no) => new Worker(fileURLToPath(import.meta.url), { workerData: jobs[i!] }).once("message", ok).once("error", no));
  }));
  const fair = out.slice(0, LATES.length), prices = GROWS.map((grows, i) => ({ grows, casts: out[LATES.length + i] as number[] }));
  writeFileSync(`${PAGE}/data.json`, `${JSON.stringify({ fights: n, games: m, late: LATE, fair, prices })}\n`);
  const { own, above, flat } = fair.find((f) => f.late === LATE), at = (g: number) => prices.find((p) => p.grows === g)!.casts;
  console.log(JSON.stringify({ own, above, flat, prices }, null, 1).replace(/\n\s+(?=[\d\]])/g, " "));
  const { CREATURES, DEEP, SCALE, TOP } = await rules(dir), long = CREATURES.filter((c: any) => c.water < OPEN.length).map((c: any) => c.long);
  // the article says these in words
  const says: [string, boolean][] = [
    ["Choosing one number to grow by: 7,680 and 30,720 metres, nearly three times as deep as any ocean", TOP * SCALE ** 3 === 7680 && TOP * SCALE ** 4 === 30720],
    ["Sinking through every level: 1.7 seconds a level, 1 minute 49 seconds at one speed and six kilometres a second", DEEP.sink === 1.7 && Math.round(DEEP.sink * SCALE ** 3) === 109 && Math.round((TOP * SCALE ** 3 * Math.log(SCALE)) / DEEP.sink / 1000) === 6],
    ["Drawing a giant: a 28-centimetre fish and a 45-metre one", Math.min(...long) === 0.28 && Math.max(...long) === 45],
    ["Pricing the gear: every line below the shallows takes about as long as the one before when prices grow by four", at(4).slice(1).every((c) => Math.abs(c - at(4)[1]) < 0.5)],
    ["Pricing the gear: one or two casts for the first line and about four for the fourth when they grow by six", at(6)[0] >= 1 && at(6)[0] <= 2 && Math.round(at(6)[3]) === 4],
    ["Keeping the fight fair: 13 in 100 lost on every level with its own gear", own.every((v: number) => v === 13)],
    ["Keeping the fight fair: 74 in 100 lost in the abyss with the gear from the level above", above[2] === 74],
    ["Keeping the fight fair: a walkover in the abyss with a better reel if nothing got stronger", flat[3] === 0],
  ];
  for (const [line, ok] of says) if (!ok) console.error("REWRITE:", line);
}

/** Does the listing in the article give the game's own answers? */
async function agree(dir: string) {
  const { CREATURES, DEEP, GEAR, class4, metres, strain } = await rules(dir), { LOOKS } = await import(pathToFileURL(`${dir}/abyss/creatures.ts`).href), sums = await import(pathToFileURL(resolve(`${PAGE}/sums.js`)).href);
  const same = (what: string, said: number, is: number) => { if (Math.abs(said - is) > 1e-6 * Math.max(1, is)) throw new Error(`sums.js says ${said} for ${what} and the game says ${is}`); };
  for (let s = 0; s <= 8.5; s += 0.5) same(`the depth after ${s} seconds`, sums.depth(s), metres(s / DEEP.sink));
  // the game rounds a price to two figures
  const round = (points: number) => Number(points.toPrecision(2));
  GEAR.line.forEach((p: any, i: number) => {
    if (i) { same(`line ${i}`, round(sums.price(i)), p.price); same(`half as much for rod ${i}`, round(sums.price(i) / 2), GEAR.rod[i].price); same(`a quarter for reel ${i}`, round(sums.price(i) / 4), GEAR.reel[i].price); }
    if (i < OPEN.length) { same(`rod ${i}`, sums.rod(i), GEAR.rod[i].does); same(`reel ${i}`, sums.reel(i), 1 + GEAR.reel[i].does / 100 - DEEP.press * i); }
  });
  for (const c of CREATURES.filter((one: any) => one.water < OPEN.length)) {
    const { wide: [a, b], tall, scale } = LOOKS[c.id];
    same("a catch", sums.points(c.water, c.hard - 1), c.points);
    same("a drawing", sums.size(c.long), Math.max(b - a, tall) * scale);
    for (let rod = 0; rod < 5; rod++) same("a fight", sums.strength(c.water, c.hard - 1, Math.max(0, class4(c.long) - rod)), strain(c, rod));
  }
}
