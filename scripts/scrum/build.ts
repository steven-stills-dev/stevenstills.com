// The rules, players and pitch of SCRUM for the article about it, and every number the article quotes. The game has a repo
// of its own: check it out beside this one as `game-scrum`, or say where it is with SCRUM=/path/to/game-scrum/web.
// Two computer coaches play every match. A "what if" is the same matches again with one line of the rules changed.
// Run: node scripts/scrum/build.ts [matches for each pair of coaches]   (60 takes about a minute; `bundle` only brings the
// game across, for a change to how it looks). Either way it checks that the listings in the article answer what the game does.
//   -> src/components/scrum/game.js and src/articles/double-ended-tower-defence/data.json
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";

const PAIRS = [["sunday", "sunday"], ["sunday", "boot"], ["sunday", "pack"], ["boot", "boot"], ["boot", "pack"], ["pack", "pack"]];
/** What a tackler could cost, with the game's own price among them. The game counts in cheers of 50, which is how players see them. */
const PRICES = [1, 2, 3, 4];
/** The moment the article takes apart, late in a match with The Pack at home to The Boot: the seed and the step. */
const MOMENT = { seed: 20, step: 4825 };
/** One line of the game changed: the file, what it says and what to say instead. */
type Change = [file: string, from: string | RegExp, to: string];
/** The step most people write first: look round in one order for both teams and take the first square that is nearer. */
const SAME_ORDER: Change = ["pitch.ts", /let best = c, rank = -1;[\s\S]*?return best;/, "const x = col(c), y = row(c);\n  for (const n of [y ? c - COLS : -1, x < COLS - 1 ? c + 1 : -1, y < ROWS - 1 ? c + COLS : -1, x ? c - 1 : -1]) if (n >= 0 && steps[n] >= 0 && steps[n] === steps[c] - 1) return n;\n  return c;"];
const ball = (at: number): Change => ["match.ts", "ball: !i,", `ball: i === ${at},`];
const price = (cheers: number): Change => ["data.ts", /(tackler: \{.*?cost: )\d+/, `$1${cheers}`];
/** The most defenders a team could have. 0 is the game's own rule, which is no limit. */
const LIMITS = [4, 6, 8, 10, 12, 0], FULL = ["boot", "pack"];
const limit = (most: number): Change => ["match.ts", 'return "taken";', `return "taken";\n  if (blockers(m, t).length >= ${most}) return "busy";`];
/** A team that only defends builds whenever it can pay and has room, where the game's coach stops once its half is covered. */
const BUILDER: Change = ["coach.ts", "cover(m, t) < 0.75", "!style.nerve || cover(m, t) < 0.75"];

interface Job { dir: string; home: string; away: string; seed: number; mirrored?: boolean; sits?: boolean }
interface Seen { points: [number, number]; seconds: number; tries: number; against: number; kicks: number; pods: number; passes: number; stars: number; crowd: number[] }

if (isMainThread) await main();
else {
  const { jobs } = workerData as { jobs: Job[] }, out: Seen[] = [];
  for (const j of jobs) {
    const { play } = await import(pathToFileURL(`${j.dir}/tools/play.ts`).href), { COACHES } = await import(pathToFileURL(`${j.dir}/src/rules/data.ts`).href);
    const crowd: number[] = [];
    const r = play(j.sits ? { ...COACHES[j.home], nerve: 0 } : COACHES[j.home], COACHES[j.away], j.seed, j.mirrored, (m: any) => {
      if (m.phase === "play" && m.tick % 30 === 0) crowd.push(m.defenders.length + m.pods.reduce((n: number, p: any) => n + p.runners.length, 0));
    });
    out.push({ points: r.points, seconds: r.seconds, tries: r.tries[0] + r.tries[1], against: r.tries[1], kicks: r.kicks[0] + r.kicks[1], pods: r.pods[0] + r.pods[1], passes: r.passes, stars: r.stars[0] + r.stars[1], crowd });
  }
  parentPort!.postMessage(out);
}

/** The three listings printed in the article, against the game itself on 200 pitches built at random. */
async function check(game: any, article: string) {
  const { countSteps, nextStep, forTeam, quietRow } = Object.assign({}, ...(await Promise.all(["countSteps", "nextStep", "quietRow"].map((f) => import(pathToFileURL(`${article}${f}.js`).href)))));
  const { COLS, ROWS, DEFENDERS, cell, start, route, next, rows, apart, centre } = game, lines = Array.from({ length: ROWS }, (_, y) => y), cells = Array.from({ length: COLS * ROWS }, (_, c) => c);
  let seed = 1;
  const any = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  const same = (listing: unknown, real: unknown, name: string) => { if (listing !== real) throw new Error(`${name}: the listing says ${listing} and the game says ${real}`); };
  for (let pitch = 0; pitch < 200; pitch++) {
    const m = game.newMatch();
    m.phase = "play";
    m.clock = 4000;   // late enough for every defender
    for (const s of m.sides) s.cheers = 1e6;
    for (let k = any(40); k > 0; k--) { const t = any(2); game.make(m, t, { do: "build", cell: cell(t ? 9 + any(6) : 1 + any(6), any(ROWS)), kind: Object.keys(DEFENDERS)[any(4)] }); }
    for (const t of [0, 1]) {
      const steps = countSteps(new Set(cells.filter((c) => m.walls[t][c])), lines.map((y) => cell(t ? 0 : COLS - 1, y)));
      for (const c of cells) {
        same(steps.get(c) ?? -1, m.steps[t][c], "countSteps");
        if (steps.get(c) > 0) for (const side of [1, -1]) same(nextStep(steps, c, forTeam(t ? -1 : 1, side * COLS)), next(m.steps[t], t, c, side), "nextStep");
      }
      const routes = lines.map((y) => route(m.steps[t], t, cell(start(t), y))), risk = rows(m, t), quiet = lines.filter((y) => risk[y] <= Math.min(...risk) + 1);
      const foes = m.defenders.filter((d: any) => d.team !== t && d.kind !== "cheerleader").map((d: any) => ({ reach: new Set(cells.filter((c) => apart(centre(c), centre(d.cell)) <= DEFENDERS[d.kind].reach)) }));
      quiet.forEach((y, i) => same(quietRow(routes, foes, () => (i + 0.5) / quiet.length), y, "quietRow"));
    }
  }
}

async function main() {
  const site = fileURLToPath(new URL("../../", import.meta.url)), game = process.env.SCRUM ?? fileURLToPath(new URL("../../../game-scrum/web", import.meta.url));
  const n = Number(process.argv[2] ?? 60), near = (x: number, d = 1) => Math.round(x * 10 ** d) / 10 ** d;

  // the game itself, bundled the way it is published, so what the article draws and plays is the game
  const { build } = await import("vite");
  await build({ configFile: false, root: game, logLevel: "warn", build: { outDir: `${site}src/components/scrum`, emptyOutDir: false, copyPublicDir: false, target: "es2020", lib: { entry: `${game}/src/parts.ts`, formats: ["es"], fileName: () => "game.js" } } });
  const file = `${site}src/components/scrum/game.js`;
  writeFileSync(file, `// SCRUM's rules, players and pitch, bundled from the game by scripts/scrum/build.ts. Change them there.\n${readFileSync(file, "utf8")}`);
  await check(await import(pathToFileURL(file).href), `${site}src/articles/double-ended-tower-defence/`);
  if (process.argv[2] === "bundle") return;

  // one copy of the rules for each "what if"
  const tmp = mkdtempSync(`${tmpdir()}/scrum-`);
  const variant = (name: string, ...changes: Change[]): string => {
    const dir = `${tmp}/${name}`;
    cpSync(`${game}/src/rules`, `${dir}/src/rules`, { recursive: true });
    cpSync(`${game}/tools/play.ts`, `${dir}/tools/play.ts`);
    writeFileSync(`${dir}/package.json`, `{"type":"module"}`);
    for (const change of changes) {
      const file = `${dir}/src/rules/${change[0]}`, was = readFileSync(file, "utf8"), now = was.replace(change[1], change[2]);
      if (now === was) throw new Error(`${name}: ${change[0]} no longer says ${change[1]}`);
      writeFileSync(file, now);
    }
    return dir;
  };
  const matches = (dir: string, mirrored = false): Job[] => PAIRS.flatMap(([home, away]) => Array.from({ length: n }, (_, s) => ({ dir, home, away, seed: s + 1, mirrored })));
  const real = variant("real"), same = variant("same-order", SAME_ORDER), { DEFENDERS, RULES } = await import(pathToFileURL(`${real}/src/rules/data.ts`).href), usual: number = DEFENDERS.tackler.cost;
  // the home coach never attacks, and starts at each end in turn
  const sits = (dir: string): Job[] => FULL.flatMap((home) => FULL.flatMap((away) => Array.from({ length: n }, (_, s) => ({ dir, home, away, seed: s + 1, mirrored: s % 2 === 1, sits: true }))));
  const jobs = {
    real: matches(real), swapped: matches(real, true), same: matches(same), sameSwapped: matches(same, true),
    six: matches(variant("six", ["data.ts", /ROWS = \d+/, "ROWS = 6"])),
    middle: matches(variant("middle", ball(1))), back: matches(variant("back", ball(2))),
    ...Object.fromEntries(LIMITS.map((c) => [`sits${c}`, sits(!c ? variant("sits", BUILDER) : variant(`limit${c}`, BUILDER, limit(c)))])),
    ...Object.fromEntries(PRICES.map((c) => [`price${c}`, c === usual ? [] : matches(variant(`price${c}`, price(c)))])),
  } as Record<string, Job[]>;
  const all = Object.values(jobs).flat(), of = availableParallelism();
  const parts = await Promise.all(Array.from({ length: of }, (_, k) => new Promise<Seen[]>((done, fail) => new Worker(new URL(import.meta.url), { workerData: { jobs: all.filter((_, i) => i % of === k) } }).once("message", done).once("error", fail))));
  let at = 0;
  const seen = Object.fromEntries(Object.entries(jobs).map(([id, l]) => [id, l.map(() => parts[at % of][Math.floor(at++ / of)])])) as Record<string, Seen[]>;

  // one busy moment, with everything the drawing needs to know about it
  const { play } = await import(pathToFileURL(`${real}/tools/play.ts`).href), { COACHES } = await import(pathToFileURL(`${real}/src/rules/data.ts`).href);
  let i = 0, moment: any;
  play(COACHES.pack, COACHES.boot, MOMENT.seed, false, (m: any) => {
    if (i++ !== MOMENT.step) return;
    moment = {
      tick: m.tick, sides: m.sides.map(({ row, psyche }: any) => ({ row, psyche: near(psyche, 0) })), defenders: m.defenders.map(({ id, team, kind, cell, holds, tackles }: any) => ({ id, team, kind, cell, holds, tackles, cool: 0, held: 0, quiet: 0, hopped: [] })),
      pods: m.pods.map(({ id, team, kind, star, runners }: any) => ({ id, team, kind, star, wait: 0, met: [], runners: runners.map((r: any) => ({ id: r.id, x: near(r.x, 2), y: near(r.y, 2), cell: r.cell, next: r.next, lean: r.lean, stamina: near(r.stamina, 0), ball: r.ball, held: r.held, air: 0 })) })),
    };
  });
  rmSync(tmp, { recursive: true });

  const mean = (l: Seen[], f: (s: Seen) => number) => l.reduce((a, s) => a + f(s), 0) / l.length;
  const alike = (a: Seen[], b: Seen[]) => a.filter((s, i) => s.points.join() === b[i].points.join() && s.seconds === b[i].seconds).length;
  const won = (h: string, a: string, side: 0 | 1) => { const l = seen.real.filter((_, i) => jobs.real[i].home === h && jobs.real[i].away === a); return near((100 * l.filter((s) => s.points[side] > s.points[side ? 0 : 1]).length) / l.length, 0); };
  const crowd = seen.real.flatMap((s) => s.crowd).sort((a, b) => a - b);
  // what a meeting costs each side on average, over every way the dice can land
  const { losses } = await import(pathToFileURL(file).href);
  const odds = (mine: number, yours: number) => {
    const all = 6 ** (mine + yours), faces = (i: number, from: number, n: number) => Array.from({ length: n }, (_, k) => (Math.floor(i / 6 ** (from + k)) % 6) + 1).sort((a, b) => b - a);
    let lost = 0;
    for (let i = 0; i < all; i++) lost += losses([faces(i, 0, mine), faces(i, mine, yours)])[0];
    return near(lost / all, 2);
  };
  const data = {
    matches: jobs.real.length, pair: n,
    swap: { game: alike(seen.real, seen.swapped), sameOrder: alike(seen.same, seen.sameSwapped) },
    lanes: { six: near(mean(seen.six, (s) => s.tries)) },
    ball: ([["front", "real"], ["middle", "middle"], ["back", "back"]] as const).map(([where, id]) => ({ where, passes: near(mean(seen[id], (s) => s.passes) / mean(seen[id], (s) => s.pods), 2), tries: near((10 * mean(seen[id], (s) => s.tries)) / mean(seen[id], (s) => s.pods), 2) })),
    dice: { three: odds(3, 3), one: odds(1, 3) },
    kicks: near((100 * mean(seen.real, (s) => s.kicks)) / mean(seen.real, (s) => s.tries), 0), stars: near(mean(seen.real, (s) => s.stars) / 2, 1),
    sits: { matches: jobs.sits0.length, limits: LIMITS.map((c) => ({ most: c, tries: near(mean(seen[`sits${c}`], (s) => s.against)), won: seen[`sits${c}`].filter((s) => s.points[0] > s.points[1]).length })) },
    crowd: { middle: crowd[Math.floor(crowd.length / 2)], most: crowd[crowd.length - 1] },
    beat: { bootSunday: won("sunday", "boot", 1), packSunday: won("sunday", "pack", 1), packBoot: won("boot", "pack", 1) },
    usual: usual * RULES.shown, price: PRICES.map((c) => { const l = seen[c === usual ? "real" : `price${c}`], counts = Array<number>(Math.max(...l.map((s) => s.tries)) + 1).fill(0); for (const s of l) counts[s.tries]++; return { cheers: c * RULES.shown, tries: near(mean(l, (s) => s.tries)), counts }; }),
    moment,
  };
  writeFileSync(`${site}src/articles/double-ended-tower-defence/data.json`, JSON.stringify(data, null, 1).replace(/([[{])\s+([^[\]{}]+?)\s+([\]}])/g, (_, a: string, l: string, b: string) => `${a} ${l.replace(/\s*\n\s*/g, " ")} ${b}`) + "\n");
  console.log(JSON.stringify({ ...data, moment: moment.tick }));
  // the article says these in words
  const [least, , eight, , , ours] = data.sits.limits;
  if (data.sits.limits.some((l) => l.won) || ours.tries < 1 || ours.tries > eight.tries / 2 || least.tries <= eight.tries) console.log("REWRITE 'Rewarding attack over defence': what a limit on defenders would do has moved");
  if (data.swap.game !== data.matches || data.swap.sameOrder > 10) console.log("REWRITE the swap test under 'Making both ends fair'");
}
