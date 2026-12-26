// Numbers and boards for the two pages about SQUAD, from the game's own rules. The game has a repo of its own: check it
// out beside this one as `squad`. The computer plays every seat, and the reader's side picks 5% of its moves at random.
// Run: node scripts/squad/build.ts [fights at each setting]   (4,000 takes about three minutes)
//   -> src/articles/game-mechanics/data.json and boards.json, src/components/squad/foes.json and themes.json
import { writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { FEEL, feel, SHAKE, weigh } from "../../../squad/src/draw/feel.ts";
import { choose, SCORES } from "../../../squad/src/rules/ai.ts";
import { Battle } from "../../../squad/src/rules/battle.ts";
import { Board, type Unit } from "../../../squad/src/rules/board.ts";
import { ARMIES, ARMS, BOSSES, DEMONS, RULES } from "../../../squad/src/rules/data.ts";
import { Rng } from "../../../squad/src/rules/rng.ts";
import type { Ev } from "../../../squad/src/rules/types.ts";
import { RUNGS, solo, type Rung } from "../../../squad/src/rungs.ts";
import { THEMES } from "../../../squad/src/draw/theme.ts";
import { ARMY, canDrop, canTake, DEEP, deal, drop, LESSONS, ROWS, strike, take, tick, type Rows } from "../../src/components/squad/rules.ts";

/** Who is in the fight at each step, and the fights that step holds. The first of them is the one drawn. */
const STEPS: [string, string[]][] = [
  ["Tutorial", ["tutorial"]], ["1 v 1", ["duel"]], ["1 v boss", ["giant"]], ["2 v boss", ["colossus", "hydra"]], ["4 v demon army", ["demons"]],
];
const rung = (id: string) => RUNGS.find((r) => r.id === id)!;
const boulder = BOSSES.giant.abilities.find((m) => m.kind === "big")!, WARNING = boulder.charge;

/** One setting to play many times: a fight, how many of the computer's moves are random, and how early the boulder shows. */
interface Job { id: string; random?: number; warning?: number }
const LADDER: Job[] = STEPS.flatMap(([, ids]) => ids).filter((id) => !rung(id).script).map((id) => ({ id }));
const RANDOM: Job[] = Array.from({ length: 11 }, (_, k) => ({ id: "duel", random: k / 10 }));
const EARLY: Job[] = Array.from({ length: 8 }, (_, k) => ({ id: "giant", warning: k + 1 }));
const JOBS = [...LADDER, ...RANDOM, ...EARLY];

/** Whether the reader's side lost a fight. `watch` sees the board before each go and what the go did. */
function lost({ id, random, warning = WARNING }: Job, seed: number, watch?: (b: Battle, did?: Ev[]) => void): number {
  const r = rung(id);
  boulder.first = boulder.charge = warning;
  const b = new Battle(r.setup, seed), rand = new Rng(seed + 7919).next;
  b.start();
  let seat = 0;
  for (let k = 0; b.winner === -1 && k < 20000; k++) {
    watch?.(b);
    if (b.boss && b.current === 1) { const did = b.apply({ type: "end_turn" }); watch?.(b, did); continue; }
    const team = b.coop && b.current === 0;
    if (team && !b.able(seat)) seat = b.after(seat);
    const did = b.apply(choose(b, rand, { mistakes: b.current === 0 ? 0.05 : random ?? r.mistakes, seat: team ? seat : undefined }));
    watch?.(b, did);
    if (team) seat = (seat + 1) % b.team;
  }
  return Number(b.winner === 1);
}

/** How busy a fight is: units on the boards as it opens, attacks on them as a turn starts (the middle value) and small hits a turn. */
function crowd(id: string, fights: number) {
  let units = 0, small = 0;
  const attacks: number[] = [];
  for (let seed = 1; seed <= fights; seed++) {
    let turn = -1;
    lost({ id }, seed, (b, did) => {
      small += (did ?? []).filter((e) => weigh(e)?.[0] === "hit").length;
      if (did || b.turn === turn) return;
      const views = b.boards.map((g) => g.view());
      if (turn < 0) units += views.reduce((n, v) => n + v.units.filter((u) => u.state !== "wall").length, 0);
      turn = b.turn;
      attacks.push(views.reduce((n, v) => n + v.attacks.length, 0));
    });
  }
  return { units: Math.round(units / fights), attacks: attacks.sort((a, b) => a - b)[attacks.length >> 1], small: Math.round((small / attacks.length) * 10) / 10 };
}

/** How many turns a boss takes for each boulder that lands, with this much warning. */
function apart(warning: number, fights: number) {
  let lands = 0, turns = 0;
  for (let seed = 1; seed <= fights; seed++) lost({ id: "giant", warning }, seed, (b, did) => {
    if (!did) turns += Number(b.current === 1);
    else lands += did.filter((e) => e.type === "ability" && e.ability === "big").length;
  });
  return turns / lands;
}

/** What the game does for a hit of each size, from a small unit lost to the Giant's boulder: drops thrown, pixels of shake, seconds of freeze, and on a 62 px square the shove and the size of the number. */
function hits(from: number, to: number) {
  return { from, each: Array.from({ length: to - from + 1 }, (_, i) => {
    const damage = from + i, blow = damage < 12 ? { type: "attack_hit", tier: "basic", attack: -1, destroyed: true, damage } : { type: "player_damaged", amount: damage };
    const f = feel(...weigh(blow as unknown as Ev)!), r = (v: number, by: number) => Math.round(v * by) / by;
    return [f.drops, r(SHAKE.x * f.trauma ** 2, 10), r(f.stop / 1000, 1000), r(f.knock, 10), Math.round(f.text)];
  }) };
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
  return { rows: b.rules.lanes, you: side(0), foe: [...side(1), ...(b.boss?.view().pieces ?? []).map((p) => [p.lane, p.depth, p.rows, p.length, "boss"])], health: b.max };
}

/** Boards for the computer to move on, with small units only, and what each move it could make would start. Its scores do the rest. */
function picks(want: number) {
  const small = { armyPct: 46, elites: 0, megas: 0, eliteSupply: 0, megaSupply: 0, bigChance: 0 }, top = 20;
  const out: { units: [number, number, string][]; moves: number[][] }[] = [];
  for (let seed = 1; out.length < want && seed < 3000; seed++) {
    const b = new Battle({ mode: "duel", rules: small, sides: [{ army: "ward" }, { army: "brick" }] }, seed), g = b.boards[1];
    b.start();
    b.apply({ type: "end_turn" });
    const all = b.actions(), units = [...g.units.values()];
    if (b.current !== 1 || units.some((u) => u.tier !== "basic" || u.state !== "idle") || all.some((a) => a.type === "reinforce")) continue;
    const moves = all.flatMap((a): number[][] => {
      if (a.type !== "move") return [];
      const u = g.last(a.from)!, d = g.end(a.to), same = (l: number, q: number) => { const o = q < 0 ? undefined : g.units.get(g.at(l, q)); return !!o && o !== u && o.colour === u.colour; };
      let line = 1;
      for (let l = a.to - 1; same(l, d); l--) line++;
      for (let l = a.to + 1; same(l, d); l++) line++;
      const near = same(a.to, d - 1), three = near && same(a.to, d - 2);
      return [[a.from, a.to, Number(three), Number(line >= RULES.wallLength), Number(near && !three)]];
    }).filter((m) => m[2] + m[3] + m[4]);
    const best = (attack: number, wall: number) => { let most = 0, pick = [-1, -1, 0, 0, 0]; for (const m of moves) { const v = m[2] * attack + m[3] * wall + m[4] * SCORES.pair; if (v > most) { most = v; pick = m; } } return pick; };
    // a move of each kind to choose between
    const [usual, careful, idle] = [best(SCORES.attack, SCORES.wall), best(2, 12), best(0, 0)];
    if (!usual[2] || !careful[3] || careful[2] || !idle[4]) continue;
    // and the game's own pick at every setting of the two sliders
    let same = true;
    for (let attack = 0; same && attack <= top; attack++) for (let wall = 0; same && wall <= top; wall++) {
      const a = choose(b, () => 0, { mistakes: 0, scores: { attack, wall } }), m = best(attack, wall);
      same = a.type === "move" && a.from === m[0] && a.to === m[1];
    }
    if (same) out.push({ units: units.map((u) => [u.lane, u.depth, `${u.colour}`]), moves });
  }
  if (out.length < want) throw new Error(`only ${out.length} boards worth showing`);
  return out;
}

/** Play the small practice board against the game's rules, and stop at the first difference. */
function practice(boards: number) {
  const rules = { ...RULES, lanes: ROWS, depth: DEEP }, kinds = ARMIES.ward.kinds;
  const real = (rows: readonly string[]) => {
    const b = new Board(rules, ARMIES.ward, 0);
    rows.forEach((r, lane) => [...r].forEach((ch) => b.add(lane, kinds[(ch < "a" ? 3 : 0) + "abc".indexOf(ch.toLowerCase())])));
    return b;
  };
  const theirs = (b: Board) => b.order.map((r) => [...new Set(r.map((u) => { const a = b.attacks.get(u.attack); return a ? `${a.id}:${u.colour} ${a.power} ${a.left}` : u.state === "wall" ? `${u.id}:wall ${u.health}` : `${u.id}:${u.colour} ${u.tier}`; }))].map((s) => s.split(":")[1]).join()).join("/");
  const ours = (r: Rows) => r.map((row) => row.map((p) => (p.state === "attack" ? `${p.kind} ${p.power} ${p.left}` : p.state === "wall" ? `wall ${p.health}` : `${p.kind} ${p.big ? "elite" : "basic"}`)).join()).join("/");
  const same = (b: Board, r: Rows, when: string) => { if (theirs(b) !== ours(r)) throw new Error(`the practice board differs ${when}\n game ${theirs(b)}\n here ${ours(r)}`); };
  /** The rows after a move, once both sides agree how many matches it made, which decides the moves it earns back. */
  const agreed = (b: Board, o: ReturnType<typeof drop>) => { if (o.made !== b.made) throw new Error("the practice board counts other matches"); return o.rows; };
  let steps = 0, taken = 0;
  for (let seed = 1; seed <= boards; seed++) {
    const { next } = new Rng(seed), any = (n: number) => Math.floor(next() * n);
    const start = Array.from({ length: ROWS }, () => { let s = "", left = 2 + any(3); while (left > 0) { const big = left > 1 && next() < 0.18; s += (big ? "ABC" : "abc")[any(3)]; left -= big ? 2 : 1; } return s; });
    const b = real(start);
    if (b.hasMatches()) continue;
    let r = deal(start);
    for (let k = 0; k < 14; k++, steps++) {
      const all = r.flatMap((_, from) => r.flatMap((_, to): [number, number][] => { if (canDrop(r, from, to) !== b.canMove(from, to)) throw new Error("the practice board allows another move"); return canDrop(r, from, to) ? [[from, to]] : []; }));
      const good = all.filter(([from, to]) => drop(r, from, to).made), list = good.length && next() < 0.8 ? good : all;
      if (list.length && next() < 0.75) {
        const [from, to] = list[any(list.length)];
        b.move(from, to); b.resolve();
        r = agreed(b, drop(r, from, to));
      } else if (next() < 0.3) {
        // the same piece of the same row: an attack is several units to the game and one piece here
        const row = any(ROWS), n = any(r[row].length || 1), p = r[row][n], u = [...new Map(b.order[row].map((u) => [u.attack < 0 ? `u${u.id}` : `a${u.attack}`, u])).values()][n];
        if (!p) continue;
        if (canTake(r, p.id) !== b.canRemove(u.id)) throw new Error("the practice board takes other units off");
        if (b.remove(u.id)) { b.resolve(); r = agreed(b, take(r, p.id)); taken++; }
      } else if (next() < 0.3) {
        const row = any(ROWS), power = 6 + any(30), hit = strike(r, row, power);
        if (b.takeHit(row, power).through !== hit.through) throw new Error("the practice board lets another number through");
        b.resolve();
        r = hit.rows;
      } else {
        const ready = b.tick(), t = tick(r);
        for (const a of ready) { const n = ready.filter((o) => o.colour === a.colour).length; a.damage = Math.round(a.power * (1 + RULES.linkBonus * (n - 1))); }
        if (ready.reduce((n, a) => n + a.damage, 0) !== t.damage) throw new Error("the practice board hits for another number");
        for (const a of ready) { b.spend(a); b.resolve(); }
        r = t.rows;
      }
      same(b, r, `on board ${seed}`);
    }
  }
  for (const l of LESSONS) {
    if (real(l.rows).hasMatches()) throw new Error(`${l.name} is solved before it starts`);
    let rows = deal(l.rows), made = 0;
    for (const [from, to] of l.moves) { if (!canDrop(rows, from, to)) throw new Error(`${l.name}'s moves don't work`); const o = drop(rows, from, to); rows = o.rows; made += o.made; }
    console.log(l.name, "is", l.moves.length, "moves and makes", made, "with", l.shot ? strike(rows, l.shot.row, l.shot.power) .through + " through, or " + strike(deal(l.rows), l.shot.row, l.shot.power).through + " without" : "no enemy attack");
  }
  const mine = ARMIES.ward.kinds.map((k) => [k.health, k.power, k.charge].join());
  if (mine.join("/") !== [...ARMY.basic, ...ARMY.elite, ...ARMY.mega].map((k) => k.join()).join("/") || ARMIES.ward.wall !== ARMY.wall) throw new Error("the practice army has other numbers");
  if (!taken) throw new Error("no unit was ever taken off the practice board");
  return steps;
}

if (isMainThread) {
  const n = Number(process.argv[2] ?? 4000), of = Math.max(1, availableParallelism() - 2);
  const parts = await Promise.all(Array.from({ length: of }, (_, k) => new Promise<number[]>((done, fail) =>
    new Worker(new URL(import.meta.url), { workerData: { n, k, of } }).once("message", done).once("error", fail))));
  const share = JOBS.map((_, i) => (parts.reduce((s, p) => s + p[i], 0) / n) * 100), pct = (j: Job) => Math.round(share[JOBS.indexOf(j)]);
  const h = BOSSES.hydra.hydra!, heads = [BOSSES.hydra.health];
  while (heads.length < 4) heads.push(Math.round(heads.at(-1)! * h.childShare));
  boulder.first = boulder.charge = WARNING;
  const drawn = Object.fromEntries(RUNGS.map((r) => [r.id, boards(r.id)]));
  const team = (r: Rung) => (r.setup.mode === "coop" ? r.setup.sides.length : 1);
  const out = {
    fights: n,
    // the fight that's drawn speaks for its step
    steps: STEPS.map(([name, [id]]) => ({ name, you: team(rung(id)), lost: Math.round(share[JOBS.findIndex((j) => j.id === id)] ?? 0), health: drawn[id].health })),
    random: RANDOM.map(pct), warnings: EARLY.map(pct), usual: { random: rung("duel").mistakes * 10, warning: WARNING },
    scores: { attack: SCORES.attack, big: SCORES.bigAttack, wall: SCORES.wall, pair: SCORES.pair, aim: SCORES.aim },
    picks: picks(5),
    giant: BOSSES.giant.abilities.map((m) => ({ kind: m.kind, first: m.first, turns: m.charge, weight: m.weight })),
    heads,
    boulder: boulder.power, warning: WARNING, health: RULES.health, moves: RULES.moves,
    drops: { least: feel("hit", 1).drops, most: FEEL.break[1].drops }, hits: hits(ARMIES.ward.kinds[0].health, boulder.power),
    crowd: { duel: crowd("duel", 300), last: crowd("demons", 100) },
  };
  // the bar on screen says 200 in all: one head, then two, four and eight
  const whole = heads.reduce((s, v, i) => s + v * 2 ** i, 0);
  if (whole !== 200) throw new Error(`heads add to ${whole}, not 200`);
  // what the pages say in words rather than figures
  const S = out.steps, falls = (v: number[]) => v.every((x, i) => !i || x < v[i - 1]), most = (d: typeof BOSSES[string]) => Math.max(d.abilities.length, d.phaseTwo.length);
  const says: [string, boolean][] = [
    ["each step is harder than the last", S.every((s, i) => !i || s.lost > S[i - 1].lost)],
    ["one against one, then a boss, then two armies, then four", S.map((s) => s.you).join() === "1,1,1,2,4"],
    ["six fights, three of them bosses: one extra army against the Colossus and the Hydra, three against the Demon King", RUNGS.map(team).join() === "1,1,1,2,2,4"],
    ["the enemy's health doubles from the duel on: 50, 100, 200, 400", S.slice(1).map((s) => s.health[1]).join() === "50,100,200,400"],
    ["each side of a duel has 50 health", S[1].health.join() === "50,50"], ["the boulder would knock you out twice over", out.boulder >= 2 * out.health],
    ["fewer fights are lost with every turn of warning", falls(out.warnings)], ["fewer duels are lost the more moves are random", out.random.every((x, i) => !i || x <= out.random[i - 1])],
    ["one duel move in ten is random", rung("duel").mistakes === 0.1],
    ["a boss has four moves at most", ["giant", "colossus", "hydra"].every((id) => most(BOSSES[id]) <= 4)],
    ["the Giant walks, calls sheep, breaks walls and throws a boulder", out.giant.map((m) => m.kind).join() === "move,summon,walls,big" && BOSSES.giant.helperName === "Sheep"],
    ["the Giant walks more often than it throws", out.giant[0].weight > out.giant[3].weight],
    ["the Hydra has one head, then two, four and eight", heads.length === 4],
    ["one mega finishes a duel twice over", ARMIES.ward.kinds.slice(6).every((k) => k.power >= 2 * RULES.health)], ["two linked circles finish a duel", 2 * Math.round(ARMIES.ward.kinds[0].power * 1.5) >= RULES.health],
    ["three basic squares take three turns and a mega takes five", ARMIES.ward.kinds[1].charge === 3 && ARMIES.ward.kinds[7].charge === 5],
    ["there are five themes", THEMES.length === 5],
    ["the last fight opens with nearly five times as many units as a duel", out.crowd.last.units / out.crowd.duel.units > 4.5 && out.crowd.last.units / out.crowd.duel.units < 5],
    ["three numbers for each unit: nearly 200 in a duel and nearly 900 in the last fight", Math.ceil((out.crowd.duel.units * 3) / 100) === 2 && Math.ceil((out.crowd.last.units * 3) / 100) === 9],
    ["about eight small hits a turn in the last fight", Math.round(out.crowd.last.small) === 8],
    ["a boss has 100 health for each army it faces", ["giant", "colossus", "hydra", "demons"].every((id) => drawn[id].health[1] === 100 * team(rung(id)) && drawn[id].health[0] === 50 * team(rung(id)))],
    ["a demon hits about a quarter as hard as the same unit of yours", DEMONS.kinds.every((k, i) => Math.abs(k.power / ARMIES.ward.kinds[i].power - 0.25) < 0.04)],
    ["the Hydra has its own version of the Giant's four moves", out.giant.every((m) => BOSSES.hydra.abilities.some((h) => h.kind === m.kind))],
    ["each new head has just over half the health of the last", heads.every((v, i) => !i || (v > heads[i - 1] / 2 && v < heads[i - 1] * 0.6))],
    ["about 40 numbers on the attacks in a typical turn of the last fight", Math.round((out.crowd.last.attacks * 2) / 10) === 4],
    ["the boulder counts down five turns, and lands more than twice as often with one", WARNING === 5 && apart(WARNING, 300) > 2 * apart(1, 300)],
    ["you get up to three moves a turn", RULES.moves === 3],
  ];
  for (const [line, ok] of says) if (!ok) console.error("REWRITE:", line);
  const to = (file: string, v: unknown) => writeFileSync(new URL(`../../src/${file}`, import.meta.url), JSON.stringify(v) + "\n");
  to("articles/game-mechanics/data.json", out);
  to("articles/game-mechanics/boards.json", STEPS.map(([, ids]) => ({ rows: drawn[ids[0]].rows, you: drawn[ids[0]].you, foe: drawn[ids[0]].foe })));
  to("components/squad/foes.json", RUNGS.map((r) => ({ id: r.id, name: r.name, armies: team(r), two: !solo(r), rows: drawn[r.id].rows, health: drawn[r.id].health, foe: drawn[r.id].foe })));
  to("components/squad/themes.json", THEMES);
  console.log("the practice board matched the game through", practice(4000), "steps");
  console.table(JOBS.map((j, i) => ({ ...j, "lost %": Math.round(share[i] * 10) / 10 })));
  console.log(JSON.stringify({ ...out, picks: out.picks.length }));
} else {
  const { n, k, of } = workerData as { n: number; k: number; of: number };
  parentPort!.postMessage(JOBS.map((j) => { let t = 0; for (let s = k; s < n; s += of) t += lost(j, s + 1); return t; }));
}
