// Everything the two minigame articles and /games take from FISH MAN. The game has a repo of its own: check it out beside this
// one as `fish-man`. Its rules and drawing code are copied as they are, so the pictures play the real game, and the numbers come
// from fights between its fish and a computer player. It stops if the code the fishing
// article prints no longer matches the game.
// Run: node scripts/fishman/build.ts [fights at each setting]   (1,000 takes about ten seconds)
//   -> src/lib/fishman/ and src/articles/fishing-minigame/data.json
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const GAME = "../fish-man/web/src", HERE = "src/lib/fishman";
for (const file of ["rules/rng.ts", "rules/fishing.ts", "rules/bot.ts", "play/clock.ts", "draw/theme.ts", "draw/shapes.ts", "draw/surface.ts", "draw/liquid.ts", "draw/angler.ts", "draw/scene.ts"]) {
  mkdirSync(dirname(`${HERE}/${file}`), { recursive: true });
  writeFileSync(`${HERE}/${file}`, `// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.\n${readFileSync(`${GAME}/${file}`, "utf8").replaceAll(".log.at(-1)!", ".log[s.log.length - 1]")}`);
}

// everything below runs on the copies the site ships
const { EASIER, FISH, NORMAL, Reel, Session } = await import(`../../${HERE}/rules/fishing.ts`) as typeof import("../../src/lib/fishman/rules/fishing.ts");
const { Rng } = await import(`../../${HERE}/rules/rng.ts`) as typeof import("../../src/lib/fishman/rules/rng.ts");
const { Bot } = await import(`../../${HERE}/rules/bot.ts`) as typeof import("../../src/lib/fishman/rules/bot.ts");
const { odds } = await import("../../src/components/fishman/odds.ts");
// @ts-ignore a listing for the page, so it has no types
const { fight } = await import("../../src/articles/fishing-minigame/fightStep.js");
const { LATE } = await import("../../src/articles/fishing-minigame/facts.ts");

// the article prints a fight of its own to copy, which has to go exactly as the game's does
for (const kind of FISH) {
  const reel = new Reel(kind, NORMAL, new Rng(7)), bot = new Bot(0.2), liquid = { low: 0, speed: 0, tall: reel.span }, mine = { height: 0, caught: NORMAL.startProgress };
  for (let i = 0, how = ""; !how && i < 1e5; i++) {
    const held = bot.reel(reel);
    how = reel.step(1 / 60, held);
    mine.height = reel.fish;
    fight(liquid, mine, held, 1 / 60);
    if (liquid.low !== reel.zone || (!how && mine.caught !== reel.progress)) throw new Error(`fightStep.js and the game part ways on step ${i} with the ${kind.name}`);
  }
}

// the Godot blocks at the end of the article carry the same numbers, and nothing here can run them, so each one is looked up
const GODOT = "src/articles/fishing-minigame/godot", block = (name: string) => readFileSync(`${GODOT}/${name}.gd`, "utf8");
const n = (x: number) => (x === Infinity ? "INF" : Number.isInteger(x) ? x.toFixed(1) : String(Number(x.toFixed(4)))), N = NORMAL;
const sets = (t: typeof NORMAL) => ({ meter: t.meterSpeed * 2 * (1 + t.meterRest), hook_window: t.hookWindow, tall: t.zoneSize, lift: t.lift, fall: t.gravity, loss: t.drainRate, speed: t.fishSpeed, speed_step: t.fishSpeedStep, turns: t.fishTurns, turns_step: t.fishTurnsStep });
const [normal, easier] = block("11-tuning").split("const EASIER");
const prints: [string, string, string[]][] = [
  ["11-tuning", normal, Object.entries(sets(NORMAL)).map(([k, x]) => `\\b${k} = ${n(x)},`)],
  ["11-tuning", easier, Object.entries(sets(EASIER)).map(([k, x]) => `\\b${k} = ${n(x)},`)],
  ["03-lake", block("03-lake"), [`tuning\\.meter, ${n(1 + N.meterRest)}\\)`, `clock >= ${n(N.flyTime)}: land`, `clock >= ${n(N.resultHold)}: closed`]],
  ["04-lake", block("04-lake"), [`\\[${N.sizeDepth.map(n).join(", ")}\\]`, `randf_range\\(${n(N.waitMin)}, ${n(N.waitMax)}\\)`, `randi_range\\(0, ${N.nibblesMax}\\)`]],
  ["05-fight", block("05-fight"), [`DRAG := ${n(N.zoneDrag)}`, `caught := ${n(N.startProgress)}`, `GIVE := ${n(N.give)} `, `-${n(N.floorBounce)}  # a bounce`, `speed \\*= -${n(N.topBounce)}\\n`, `\\(${n(N.fillRate)} if inside`]],
  ["06-fight", block("06-fight"), [`tuning\\.tall - ${n(N.zoneShrink)} \\*`, `idle > ${n(N.restless)} and`]],
];
for (const [name, text, wants] of prints) for (const want of wants) if (!new RegExp(want).test(text)) throw new Error(`${GODOT}/${name} no longer has the game's ${want}`);

const FIGHTS = Number(process.argv[2]) || 1000;
/** How late the computer player acts, in seconds, and which fish it plays. */
const LATES = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2], SHOWN = ["perch", "eel", "swordfish", "whale"];
const kind = (id: string) => FISH.find((f) => f.id === id)!, pct = (v: number) => Math.round(v * 1000) / 10;
const everyone = [NORMAL, EASIER].map((t) => SHOWN.map((id) => ({ id, name: kind(id).name, pts: LATES.map((late) => [late, pct(odds(kind(id), t, late, FIGHTS))]) })));

/** A real trip of three casts for the picture about saving: the first one where the computer lands two different fish and loses one in between. */
function trip() {
  for (let seed = 1; seed < 1e5; seed++) {
    const s = new Session({ ...NORMAL, casts: 3 }, new Rng(seed)), bot = new Bot(0.2), far = [0.4, 0.98, 0.7];
    const out: { from: number; state: string }[] = [{ from: 0, state: "ready" }];
    let t = 0;
    for (; s.state !== "over" && t < 60; t += 1 / 60) if (s.step(1 / 60, bot.hold(s, far[s.log.length] ?? 0.4)).length && s.state !== out[out.length - 1].state) out.push({ from: Math.round(t * 100) / 100, state: s.state });
    const [a, b, c] = s.log;
    if (a?.fish && !b?.fish && c?.fish && b.why === "lost" && a.fish !== c.fish && c.fish.size > a.fish.size && t < 50) return { ends: Math.round(t * 100) / 100, states: out, log: s.log.map((e) => ({ fish: e.fish?.id ?? null, points: e.points })) };
  }
  throw new Error("no such trip");
}
/** The share of a fish landed by someone who hooks one and never presses again, or never lets go, when a fish makes its dash after so many seconds. */
function idle(restless: number, id = "perch", held = false) {
  let won = 0;
  for (let seed = 1; seed <= FIGHTS; seed++) {
    const reel = new Reel(kind(id), { ...NORMAL, restless }, new Rng(seed));
    let how = "";
    for (let i = 0; !how && i < 3600; i++) how = reel.step(1 / 60, held);
    won += Number(how === "caught");
  }
  return won / FIGHTS;
}
/** Where three long presses after a catch get to: each one does its own thing and stops there. */
function presses() {
  const s = new Session(NORMAL, new Rng(3)), bot = new Bot(0.1);
  while (s.state !== "caught" && s.state !== "over") s.step(1 / 60, bot.hold(s, 0.5));
  return [1, 2, 3].map(() => { for (let i = 0; i < 360; i++) s.step(1 / 60, i >= 180); return s.state; }).join();
}
/** The furthest a fish ever looks for its next height, as a share of the depth. */
function reach(id: string) {
  const reel = new Reel(kind(id), { ...NORMAL, restless: Infinity }, new Rng(1));
  let far = 0;
  for (let i = 0; i < 1e5; i++) { const at = reel.fish, was = reel.target; reel.step(1 / 60, false); if (reel.target !== was) far = Math.max(far, Math.abs(reel.target - at)); }
  return far;
}
// what the article says in words, so nothing else would notice a change
const says: [string, boolean][] = [
  ["the computer lands every Basic Square on FISH MAN's own settings", odds(kind("perch"), NORMAL, LATE, 200) === 1],
  ["without the dash, a player who hooks a Basic Square and never presses again lands nine in ten", Math.abs(idle(Infinity) - 0.9) < 0.03],
  ["with it, nobody lands a fish by doing nothing or by holding the button down", FISH.every((f) => idle(NORMAL.restless, f.id) + idle(NORMAL.restless, f.id, true) === 0)],
  ["the liquid stretches by up to a tenth of the depth", NORMAL.give === 0.1],
  ["the card takes a press, Rehome takes another and the next cast a third", presses() === "kept,ready,charge"],
  ["the easiest fish look up to 27% of the depth away", FISH.filter((f) => f.hard === 1).every((f) => Math.round(reach(f.id) * 100) === 27)],
  ["a new liquid is { tall: 0.26 }, and a new fish is { height: 0.13, caught: 0.25 }", NORMAL.zoneSize === 0.26 && new Reel(kind("perch"), NORMAL, new Rng(1)).fish === 0.13 && NORMAL.startProgress === 0.25],
  ["a fish dashes once the liquid has lain at one end for two seconds, and a result waits a second", NORMAL.restless === 2 && NORMAL.resultHold === 1],
  ["keeping a fish in the liquid half the time is only just enough", NORMAL.fillRate > NORMAL.drainRate && NORMAL.fillRate - NORMAL.drainRate < 0.05],
  ["up to three nibbles, and three quarters of a second to press", NORMAL.nibblesMax === 3 && NORMAL.hookWindow === 0.75],
  ["on Easier the bite waits for ever, the liquid is taller and the fish is slower", EASIER.hookWindow === Infinity && EASIER.zoneSize > NORMAL.zoneSize && EASIER.fishSpeed < NORMAL.fishSpeed],
];
for (const [line, ok] of says) if (!ok) console.error("REWRITE:", line);
writeFileSync("src/articles/fishing-minigame/data.json", `${JSON.stringify({ fights: FIGHTS, whale: Math.round(odds(kind("whale"), NORMAL, LATE, 200) * 100), everyone: { normal: everyone[0], easier: everyone[1] }, trip: trip() })}\n`);
