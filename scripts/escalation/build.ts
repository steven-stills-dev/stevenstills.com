// Numbers and boards for the escalation article, from SQUAD's own rules. The game has a repo of its own: check it out
// beside this one as `squad`. The computer plays every seat, and the reader's side picks 5% of its moves at random.
// Run: node scripts/escalation/build.ts [fights with each enemy]  -> src/articles/escalation/data.json and boards.json
import { writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { FEEL } from "../../../squad/src/draw/feel.ts";
import { choose } from "../../../squad/src/rules/ai.ts";
import { Battle } from "../../../squad/src/rules/battle.ts";
import { ARMS, BOSSES, RULES } from "../../../squad/src/rules/data.ts";
import { Rng } from "../../../squad/src/rules/rng.ts";
import { RUNGS, type Rung } from "../../../squad/src/rungs.ts";

/** Who is in the fight at each step, and the fights that step holds. The first of them is the one drawn. */
const STEPS: [string, string[]][] = [
  ["Tutorial", ["tutorial"]], ["1 v 1", ["duel"]], ["1 v boss", ["giant", "shipton"]], ["2 v boss", ["colossus", "hydra"]], ["4 v demon army", ["demons"]],
];
const rung = (id: string) => RUNGS.find((r) => r.id === id)!;
type Tally = { lost: number; turns: number; quiet: number };
const add = (a: Tally, b: Tally): Tally => ({ lost: a.lost + b.lost, turns: a.turns + b.turns, quiet: a.quiet + b.quiet });
const zero: Tally = { lost: 0, turns: 0, quiet: 0 };

/** One fight, and how many of the reader's turns begin with nothing on its way to them. */
function fight(r: Rung, seed: number): Tally {
  const b = new Battle(r.setup, seed), rand = new Rng(seed + 7919).next;
  b.start();
  let turns = 0, quiet = 0, seen = -1, seat = 0;
  for (let k = 0; b.winner === -1 && k < 20000; k++) {
    if (b.current === 0 && b.turn !== seen) {
      seen = b.turn;
      turns++;
      if (!b.boards[1].attacks.size && !b.boss?.view().threats.some((t) => t.power)) quiet++;
    }
    if (b.boss && b.current === 1) { b.apply({ type: "end_turn" }); continue; }
    const team = b.coop && b.current === 0;
    if (team && !b.able(seat)) seat = b.after(seat);
    b.apply(choose(b, rand, { mistakes: b.current === 0 ? 0.05 : r.mistakes, seat: team ? seat : undefined }));
    if (team) seat = (seat + 1) % b.team;
  }
  return { lost: b.winner === 1 ? 1 : 0, turns, quiet };
}

/** Everything standing on both boards as a fight opens, as row, depth, rows, length and what it is. The last is drawn as its generals land. */
function boards(id: string) {
  const b = new Battle(rung(id).setup, 5);
  b.start();
  if (id === "demons") {
    b.meter = ARMS.full;
    for (let seat = 0; seat < b.team; seat++) b.apply({ type: "end_turn", seat });
  }
  const side = (i: 0 | 1) => b.boards[i].view().units.map((u) => [u.lane, u.depth, u.rows, u.length, u.tier === "king" ? "king" : u.state === "wall" ? "wall" : `${u.colour}`]);
  return { rows: b.rules.lanes, you: side(0), foe: [...side(1), ...(b.boss?.view().pieces ?? []).map((p) => [p.lane, p.depth, p.rows, p.length, "boss"])] };
}

if (isMainThread) {
  const n = Number(process.argv[2] ?? 4000), of = Math.max(1, availableParallelism() - 2);
  const played = STEPS.flatMap(([, ids]) => ids).filter((id) => !rung(id).script);
  const parts = await Promise.all(Array.from({ length: of }, (_, k) => new Promise<Tally[]>((done, fail) =>
    new Worker(new URL(import.meta.url), { workerData: { n, k, of, played } }).once("message", done).once("error", fail))));
  const by = new Map(played.map((id, i) => [id, parts.map((p) => p[i]).reduce(add)]));
  const pct = (a: number, b: number) => Math.round((a / b) * 100);
  const quiet = (id: string) => pct(by.get(id)!.quiet, by.get(id)!.turns);
  const lost = (id: string) => (by.get(id)!.lost / n) * 100;
  const boulder = BOSSES.giant.abilities.find((m) => m.kind === "big")!;
  const h = BOSSES.hydra.hydra!, heads = [BOSSES.hydra.health];
  while (heads.length < 4) heads.push(Math.round(heads.at(-1)! * h.childShare));
  const of1 = (id: string) => { const s = new Battle(rung(id).setup, 1); s.start(); return s; };
  const out = {
    fights: n,
    steps: STEPS.map(([name, ids]) => ({ name, you: rung(ids[0]).setup.mode === "coop" ? rung(ids[0]).setup.sides.length : 1, lost: Math.round(ids.reduce((s, id) => s + (by.has(id) ? lost(id) : 0), 0) / ids.length), health: of1(ids[0]).max })),
    quiet: { giant: quiet("giant"), hydra: quiet("hydra") },
    heads,
    boulder: boulder.power, warning: boulder.charge, health: RULES.health, moves: RULES.moves,
    general: ARMS.general.power,
    drops: { least: FEEL.hit[0].drops, most: FEEL.break[1].drops },
  };
  // the bar on screen says 200 in all: one head, then two, four and eight
  const whole = heads.reduce((s, v, i) => s + v * 2 ** i, 0);
  if (whole !== 200) throw new Error(`heads add to ${whole}, not 200`);
  // what the article says in words rather than figures
  const S = out.steps, twice = (i: number) => STEPS[i][1].every((id) => { const [you, them] = of1(id).max; return them === 2 * you; });
  const says: [string, boolean][] = [
    ["each step is harder than the last", S.every((s, i) => !i || s.lost > S[i - 1].lost)],
    ["one against one, then a boss, then two, then four of you", S.map((s) => s.you).join() === "1,1,1,2,4"],
    ["a duel is even", S[1].health[0] === S[1].health[1]], ["from the first boss on, the other side has twice your health", twice(2) && twice(3) && twice(4)],
    ["would finish you", out.boulder >= out.health], ["the last fight's board is four times as wide", of1("demons").rules.lanes === 4 * of1("duel").rules.lanes],
    ["two generals land with one turn's warning", ARMS.generals === 2 && ARMS.general.charge === 1],
    ["two, then four, then eight", heads.length === 4], ["about the same health as the last", heads.every((v, i) => !i || Math.abs((v * 2) / heads[i - 1] - 1) < 0.15)],
    ["the first boss herds sheep", BOSSES.giant.helperName === "Sheep"],
  ];
  for (const [line, ok] of says) if (!ok) console.error("REWRITE:", line);
  const to = (file: string, v: unknown) => writeFileSync(new URL(`../../src/articles/escalation/${file}`, import.meta.url), JSON.stringify(v) + "\n");
  to("data.json", out);
  to("boards.json", STEPS.map(([, ids]) => boards(ids[0])));
  console.table([...by].map(([id, t]) => ({ id, "lost %": Math.round((t.lost / n) * 1000) / 10, "quiet %": pct(t.quiet, t.turns), "turns a fight": Math.round((t.turns / n) * 10) / 10 })));
  console.log(JSON.stringify(out, null, 1));
} else {
  const { n, k, of, played } = workerData as { n: number; k: number; of: number; played: string[] };
  parentPort!.postMessage(played.map((id) => {
    let t = zero;
    for (let s = k; s < n; s += of) t = add(t, fight(rung(id), s + 1));
    return t;
  }));
}
