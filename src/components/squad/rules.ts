/**
 * SQUAD's rules for one small board, cut down to what a reader can try: moves, removals, attacks, walls, links and elites.
 * scripts/squad/build.ts plays it against the game's own rules and stops if the two ever disagree.
 */
export const ROWS = 5, DEEP = 5, MOVES = 3, HEALTH = 50;
/** The player's army: health, power and turns for a circle, a square and a triangle, alone and as an elite. */
export const ARMY = { basic: [[3, 24, 2], [3, 27, 3], [3, 27, 3]], elite: [[5, 49, 3], [5, 49, 3], [5, 53, 4]], mega: [[13, 102, 5], [13, 102, 5], [13, 108, 6]], wall: 6, thickest: 13 };

export interface Piece {
  id: number; kind: 0 | 1 | 2; big: boolean; state: "wall" | "attack" | "idle";
  /** Squares it covers along its row. */
  len: number;
  /** An attack's power as it formed and at the end, its power now, what hits have knocked off it, its turns left and in all. */
  start: number; full: number; power: number; lost: number; left: number; total: number;
  /** A wall's strength. It thickens once. */
  health: number; thick: boolean;
}
/** Rows of pieces, front first. */
export type Rows = Piece[][];
export type News = { type: "attack" | "wall" | "elite"; row: number; id: number; from: number[] } | { type: "hit"; row: number; id: number; power: number; linked: number };

const ORDER = { wall: 0, attack: 1, idle: 2 };
export const used = (row: Piece[]) => row.reduce((n, p) => n + p.len, 0);
const loose = (p?: Piece): p is Piece => !!p && p.state === "idle" && !p.big;

/** A board from one string a row, front first: a, b and c are a circle, a square and a triangle, and capitals are elites. */
export function deal(rows: string[]): Rows {
  let id = 0;
  return rows.map((row) => [...row].map((ch): Piece => {
    const big = ch < "a", kind = ("abc".indexOf(ch.toLowerCase())) as 0 | 1 | 2;
    return { id: ++id, kind, big, state: "idle", len: big ? 2 : 1, start: 0, full: 0, power: 0, lost: 0, left: 0, total: 0, health: 0, thick: false };
  }));
}

/** The unit that can be lifted from the back of a row. */
export const lifted = (b: Rows, from: number) => { const p = b[from][b[from].length - 1]; return p?.state === "idle" ? p : undefined; };
export const canDrop = (b: Rows, from: number, to: number) => { const p = lifted(b, from); return !!p && to !== from && used(b[to]) + p.len <= DEEP; };

/** Lift a row's back unit onto another row and make whatever that lines up. `made` is how many matches it was. */
export function drop(b: Rows, from: number, to: number): { rows: Rows; news: News[]; made: number } {
  const rows = b.map((r) => r.map((p) => ({ ...p })));
  rows[to].push(rows[from].pop()!);
  return settle(rows);
}

/** Any unit or wall can be taken off the board, wherever it stands in its row. What that lines up is free. */
export const canTake = (b: Rows, id: number) => b.some((r) => r.some((p) => p.id === id && p.state !== "attack"));
export const take = (b: Rows, id: number) => settle(b.map((r) => r.filter((p) => p.id !== id).map((p) => ({ ...p }))));

/** Turn whatever lines up into attacks and walls, and send walls to the front, then attacks. */
export function settle(rows: Rows): { rows: Rows; news: News[]; made: number } {
  const news: News[] = [];
  let made = 0;
  const front = () => rows.forEach((r, i) => (rows[i] = [...r].sort((a, c) => ORDER[a.state] - ORDER[c.state])));
  front();
  for (;;) {
    /** What stands on a square. */
    const grid = rows.map((r) => r.flatMap((p) => Array<Piece>(p.len).fill(p)));
    const taken = new Set<Piece>(), lines: { row: number; lead: Piece; from: Piece[] }[] = [];
    // an elite with two of its own shape behind it, then three of a shape in a row
    const elites = rows.flatMap((r, row) => r.map((p, i) => ({ row, p, next: [r[i + 1], r[i + 2]] }))).filter(({ p }) => p.big && p.state === "idle").sort((x, y) => x.p.id - y.p.id);
    for (const { row, p, next } of elites) if (next.every((n) => loose(n) && n.kind === p.kind)) { lines.push({ row, lead: p, from: next }); [p, ...next].forEach((n) => taken.add(n)); }
    rows.forEach((r, row) => {
      for (let i = 0; i + 2 < r.length; i++) {
        const run = r.slice(i, i + 3);
        if (!run.every((p) => loose(p) && p.kind === run[0].kind && !taken.has(p))) continue;
        lines.push({ row, lead: run[0], from: run.slice(1) });
        run.forEach((p) => taken.add(p));
        i += 2;
      }
    });
    // three of a shape side by side, or more
    const walls: { row: number; p: Piece }[][] = [];
    for (let d = 0; d < DEEP; d++) for (let top = 0; top < ROWS; top++) {
      const at = (row: number) => grid[row]?.[d], first = at(top);
      if (!loose(first)) continue;
      let end = top + 1;
      while (loose(at(end)) && at(end)!.kind === first.kind) end++;
      if (end - top >= 3) { walls.push(Array.from({ length: end - top }, (_, k) => ({ row: top + k, p: at(top + k)! })).filter(({ p }) => !taken.has(p))); }
      top = end - 1;
    }
    const built = walls.filter((w) => w.length);
    if (!lines.length && !built.length) break;
    made += lines.length + built.length;
    for (const { row, lead, from } of lines) {
      const [health, full, total] = (lead.big ? ARMY.elite : ARMY.basic)[lead.kind], start = Math.max(health, Math.round(full / 2));
      Object.assign(lead, { state: "attack", len: lead.big ? 2 : 3, start, full, power: start, left: total, total });
      rows[row] = rows[row].filter((p) => !from.includes(p));
      news.push({ type: lead.big ? "elite" : "attack", row, id: lead.id, from: from.map((p) => p.id) });
    }
    for (const wall of built) {
      for (const { p } of wall) Object.assign(p, { state: "wall", health: ARMY.wall });
      news.push({ type: "wall", row: wall[0].row, id: wall[0].p.id, from: wall.map(({ p }) => p.id) });
    }
    front();
    rows.forEach((r, i) => {
      const [first, second] = r.filter((p) => p.state === "wall");
      if (!second || first.thick) return;
      Object.assign(first, { health: Math.min(ARMY.thickest, first.health + second.health), thick: true });
      rows[i] = r.filter((p) => p !== second);
    });
  }
  return { rows, news, made };
}

/** Every attack one turn closer, and stronger for it. */
export const count = (b: Rows): Rows => b.map((r) => r.map((p) => (p.state === "attack" ? { ...p, left: p.left - 1, power: Math.round(p.start + ((p.full - p.start) * (p.total - p.left + 1)) / p.total) - p.lost } : { ...p })));

/** Count a turn down and send off the attacks that are ready. Attacks of one shape that go together each hit half as hard again for every partner. */
export function tick(b: Rows): { rows: Rows; news: News[]; damage: number } {
  let rows = count(b);
  const ready = rows.flatMap((r, row) => r.filter((p) => p.state === "attack" && p.left <= 0).map((p) => ({ row, p }))).sort((a, c) => Number(a.p.big) - Number(c.p.big) || a.row - c.row);
  const news = ready.map(({ row, p }): News => {
    const linked = ready.filter((o) => o.p.kind === p.kind).length;
    return { type: "hit", row, id: p.id, power: Math.round(p.power * (1 + 0.5 * (linked - 1))), linked };
  });
  // each one leaves the board in turn, and what is left can line up before the next goes
  const made: News[] = [];
  for (const { p } of ready) {
    const after = settle(rows.map((r) => r.filter((q) => q.id !== p.id)));
    rows = after.rows;
    made.push(...after.news);
  }
  return { rows, news: [...news, ...made], damage: news.reduce((n, e) => n + (e.type === "hit" ? e.power : 0), 0) };
}

/** An enemy attack down one row, front to back: everything it meets takes what it can, a loose unit is lost at a touch, `lost` is what it knocks out on the way and `through` is what reaches you. */
export function strike(b: Rows, row: number, power: number): { rows: Rows; walls: number; units: number; lost: number[]; through: number } {
  let left = power, walls = 0;
  const lost: number[] = [];
  const rows = b.map((r) => r.map((p) => ({ ...p })));
  rows[row] = rows[row].filter((p) => {
    const has = p.state === "attack" ? p.power : p.state === "wall" ? p.health : (p.big ? ARMY.elite : ARMY.basic)[p.kind][0], took = Math.min(left, has);
    left -= took;
    if (p.state === "wall") { walls += took; p.health -= took; }
    if (p.state === "attack") { p.power -= took; p.lost += took; }
    const stays = p.state === "idle" ? !took : took < has;
    if (!stays) lost.push(p.id);
    return stays;
  });
  return { rows: settle(rows).rows, walls, units: power - left - walls, lost, through: left };
}

/** The boards the buttons load, front first, the moves that solve each, and an attack the enemy sends down one row at the end of every turn. */
export interface Lesson { name: string; rows: string[]; goal: string; moves: [from: number, to: number][]; shot?: { row: number; power: number } }
export const LESSONS: Lesson[] = [
  { name: "Attack", rows: ["cb", "ba", "aa", "bc", "cab"], goal: "Line up three circles, one behind the other.", moves: [[1, 2]] },
  { name: "Wall", rows: ["ca", "cab", "acb", "ca", "bcb"], goal: "Line up three squares, one in each row, to block the attack on row 3, the striped one.", moves: [[4, 3]], shot: { row: 2, power: 12 } },
  { name: "Link", rows: ["aa", "cba", "bc", "aa", "ba"], goal: "Make two circle attacks in one turn, so they hit together.", moves: [[1, 0], [4, 3]] },
  { name: "Elite", rows: ["cb", "ba", "Aa", "ab", "c"], goal: "The long circle is an elite. Put a second small circle behind it.", moves: [[1, 2]] },
];

/** A move worth showing: the lesson's own while it still lines something up, else any that does, else the first of two. */
export function advise(b: Rows, lesson: [from: number, to: number][]): [from: number, to: number] | undefined {
  const all = (r: Rows) => r.flatMap((_, from) => r.flatMap((_, to): [number, number][] => (canDrop(r, from, to) ? [[from, to]] : [])));
  const good = (r: Rows, list = all(r)) => list.find(([from, to]) => canDrop(r, from, to) && drop(r, from, to).made);
  return good(b, lesson) ?? good(b) ?? all(b).find(([from, to]) => good(drop(b, from, to).rows));
}
