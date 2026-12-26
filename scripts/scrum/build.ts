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
/** Cheers for a tackler, with the game's own price among them. */
const PRICES = [25, 35, 45, 55, 65];
/** The moment the article takes apart, near the end of a match with The Pack at home to The Boot: the seed and the step. */
const MOMENT = { seed: 4, step: 12500 };
/** One line of the game changed: the file, what it says and what to say instead. */
type Change = [file: string, from: string | RegExp, to: string];
/** The step most people write first: look round in one order for both teams and take the first square that is nearer. */
const SAME_ORDER: Change = ["pitch.ts", /let best = c, rank = -1;[\s\S]*?return best;/, "const x = col(c), y = row(c);\n  for (const n of [y ? c - COLS : -1, x < COLS - 1 ? c + 1 : -1, y < ROWS - 1 ? c + COLS : -1, x ? c - 1 : -1]) if (n >= 0 && steps[n] >= 0 && steps[n] === steps[c] - 1) return n;\n  return c;"];
const ball = (at: number): Change => ["match.ts", "ball: runners[1].id", `ball: runners[${at}].id`];
const price = (cheers: number): Change => ["data.ts", /(tackler: \{.*?cost: )\d+/, `$1${cheers}`];
/** What each fan adds to a payment. */
const fan = (cheers: number): Change => ["data.ts", /perPod: \d+/, `perPod: ${cheers}`];
/** What a fan could pay, with the game's own number among them, and the coaches who test it: the two on a full crowd's cheers. */
const FANS = [0, 1, 2, 3, 4], FULL = ["boot", "pack"];

interface Job { dir: string; home: string; away: string; seed: number; mirrored?: boolean; sits?: boolean }
interface Seen { points: [number, number]; seconds: number; tries: number; sends: number; pods: number; passes: number; first: number[]; crowd: number[] }

if (isMainThread) await main();
else {
  const { jobs } = workerData as { jobs: Job[] }, out: Seen[] = [];
  for (const j of jobs) {
    const { play } = await import(pathToFileURL(`${j.dir}/tools/play.ts`).href), { COACHES } = await import(pathToFileURL(`${j.dir}/src/rules/data.ts`).href);
    const crowd: number[] = [], first = [0, 0, 0], places = new Map<number, number>(), caught = new Set<number>();
    const r = play(j.sits ? { ...COACHES[j.home], nerve: 0 } : COACHES[j.home], COACHES[j.away], j.seed, j.mirrored, (m: any, ev: any[]) => {
      if (m.phase === "play" && m.tick % 30 === 0) crowd.push(m.defenders.filter((d: any) => d.kind !== "bag").length + m.pods.reduce((n: number, p: any) => n + p.runners.length, 0));
      // which of the three is the first to be held or brought down
      for (const e of ev) if ((e.type === "grab" || e.type === "tackle") && places.has(e.id) && !caught.has(e.pod)) { caught.add(e.pod); first[places.get(e.id)!]++; }
      for (const p of m.pods) if (!places.has(p.runners[0].id)) p.runners.forEach((o: any, i: number) => places.set(o.id, i));
    });
    const sends = r.pods[0] + r.pods[1];
    out.push({ points: r.points, seconds: r.seconds, tries: r.tries[0] + r.tries[1], sends, pods: sends + r.counters, passes: r.passes, first, crowd });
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
    for (const s of m.sides) s.cheers = 1e6;
    for (let k = any(40); k > 0; k--) { const t = any(2); game.make(m, t, { do: "build", cell: cell(t ? 13 + any(8) : 1 + any(8), any(ROWS)), kind: Object.keys(DEFENDERS)[any(4)] }); }
    for (const t of [0, 1]) {
      const steps = countSteps(new Set(cells.filter((c) => m.walls[t][c])), lines.map((y) => cell(t ? 0 : COLS - 1, y)));
      for (const c of cells) {
        same(steps.get(c) ?? -1, m.steps[t][c], "countSteps");
        if (steps.get(c) > 0) for (const side of [1, -1]) same(nextStep(steps, c, forTeam(t ? -1 : 1, side * COLS)), next(m.steps[t], t, c, side), "nextStep");
      }
      const routes = lines.map((y) => route(m.steps[t], t, cell(start(t), y))), risk = rows(m, t), quiet = lines.filter((y) => risk[y] <= Math.min(...risk) + 1);
      const foes = m.defenders.filter((d: any) => d.team !== t && d.kind !== "bag").map((d: any) => ({ reach: new Set(cells.filter((c) => apart(centre(c), centre(d.cell)) <= DEFENDERS[d.kind].reach)) }));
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
  const variant = (name: string, change?: Change): string => {
    const dir = `${tmp}/${name}`;
    cpSync(`${game}/src/rules`, `${dir}/src/rules`, { recursive: true });
    cpSync(`${game}/tools/play.ts`, `${dir}/tools/play.ts`);
    writeFileSync(`${dir}/package.json`, `{"type":"module"}`);
    if (change) {
      const file = `${dir}/src/rules/${change[0]}`, was = readFileSync(file, "utf8"), now = was.replace(change[1], change[2]);
      if (now === was) throw new Error(`${name}: ${change[0]} no longer says ${change[1]}`);
      writeFileSync(file, now);
    }
    return dir;
  };
  const matches = (dir: string, mirrored = false): Job[] => PAIRS.flatMap(([home, away]) => Array.from({ length: n }, (_, s) => ({ dir, home, away, seed: s + 1, mirrored })));
  const real = variant("real"), same = variant("same-order", SAME_ORDER), { DEFENDERS, RULES } = await import(pathToFileURL(`${real}/src/rules/data.ts`).href), usual: number = DEFENDERS.tackler.cost;
  // the home coach never sends a pod it has to pay for, and starts at each end in turn
  const sits = (dir: string): Job[] => FULL.flatMap((home) => FULL.flatMap((away) => Array.from({ length: n }, (_, s) => ({ dir, home, away, seed: s + 1, mirrored: s % 2 === 1, sits: true }))));
  const unpaid = variant("unpaid", fan(0));
  const jobs = {
    real: matches(real), swapped: matches(real, true), same: matches(same), sameSwapped: matches(same, true),
    front: matches(variant("front", ball(0))), back: matches(variant("back", ball(2))), unpaid: matches(unpaid),
    ...Object.fromEntries(FANS.map((c) => [`sits${c}`, sits(c === RULES.perPod ? real : c ? variant(`fan${c}`, fan(c)) : unpaid)])),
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
      tick: m.tick, sides: m.sides.map(({ row, pods }: any) => ({ row, pods })), defenders: m.defenders.map(({ id, team, kind, cell, holds }: any) => ({ id, team, kind, cell, holds })),
      pods: m.pods.map(({ id, team, kind, ball, runners }: any) => ({ id, team, kind, ball, runners: runners.map((r: any) => ({ id: r.id, x: near(r.x, 2), y: near(r.y, 2), cell: r.cell, next: r.next, stamina: near(r.stamina, 0), held: r.held })) })),
    };
  });
  rmSync(tmp, { recursive: true });

  const mean = (l: Seen[], f: (s: Seen) => number) => l.reduce((a, s) => a + f(s), 0) / l.length;
  const alike = (a: Seen[], b: Seen[]) => a.filter((s, i) => s.points.join() === b[i].points.join() && s.seconds === b[i].seconds).length;
  const won = (h: string, a: string, side: 0 | 1) => { const l = seen.real.filter((_, i) => jobs.real[i].home === h && jobs.real[i].away === a); return near((100 * l.filter((s) => s.points[side] > s.points[side ? 0 : 1]).length) / l.length, 0); };
  const level = seen.real.filter((_, i) => jobs.real[i].home === jobs.real[i].away), crowd = seen.real.flatMap((s) => s.crowd).sort((a, b) => a - b);
  const first = [0, 1, 2].map((k) => seen.real.reduce((s, r) => s + r.first[k], 0)), caught = first.reduce((a, b) => a + b, 0);
  const data = {
    matches: jobs.real.length, pair: n,
    swap: { game: alike(seen.real, seen.swapped), sameOrder: alike(seen.same, seen.sameSwapped) },
    luck: { matches: level.length, home: level.filter((s) => s.points[0] > s.points[1]).length, away: level.filter((s) => s.points[0] < s.points[1]).length },
    ball: ([["front", "front"], ["middle", "real"], ["back", "back"]] as const).map(([where, id], k) => ({ where, passes: near(mean(seen[id], (s) => s.passes) / mean(seen[id], (s) => s.pods), 2), tries: near((100 * mean(seen[id], (s) => s.tries)) / mean(seen[id], (s) => s.pods)), caught: near((100 * first[k]) / caught, 0) })),
    sends: { paid: near(mean(seen.real, (s) => s.sends), 0), unpaid: near(mean(seen.unpaid, (s) => s.sends), 0) },
    sits: { matches: jobs.sits0.length, usual: RULES.perPod, fans: FANS.map((c) => { const l = seen[`sits${c}`], won = l.filter((s) => s.points[0] > s.points[1]).length, lost = l.filter((s) => s.points[0] < s.points[1]).length; return { cheers: c, won, drawn: l.length - won - lost, lost }; }) },
    crowd: { middle: crowd[Math.floor(crowd.length / 2)], most: crowd[crowd.length - 1] },
    beat: { bootSunday: won("sunday", "boot", 1), packSunday: won("sunday", "pack", 1), packBoot: won("boot", "pack", 1) },
    usual, price: PRICES.map((c) => { const l = seen[c === usual ? "real" : `price${c}`], counts = Array<number>(Math.max(...l.map((s) => s.tries)) + 1).fill(0); for (const s of l) counts[s.tries]++; return { cheers: c, tries: near(mean(l, (s) => s.tries)), counts }; }),
    moment,
  };
  writeFileSync(`${site}src/articles/double-ended-tower-defence/data.json`, JSON.stringify(data, null, 1).replace(/([[{])\s+([^[\]{}]+?)\s+([\]}])/g, (_, a: string, l: string, b: string) => `${a} ${l.replace(/\s*\n\s*/g, " ")} ${b}`) + "\n");
  console.log(JSON.stringify({ ...data, moment: moment.tick }));
  // the article says these in words
  const sat = data.sits.fans.map((f) => f.won / data.sits.matches);
  if (sat[0] < 0.3 || sat[2] < 0.05 || sat[2] > 0.2 || sat[4] > 0.05) console.log("REWRITE 'Rewarding attack over defence': how often a team that never attacks wins has moved");
  if (data.swap.game !== data.matches || data.swap.sameOrder || data.beat.packSunday !== 100) console.log("REWRITE the swap test under 'Making both ends fair', or the article's last line");
}
