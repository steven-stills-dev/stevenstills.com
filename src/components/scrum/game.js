// SCRUM's rules, players and pitch, bundled from the game by scripts/scrum/build.ts. Change them there.
var Jt = Object.defineProperty;
var Qt = (e, t, s) => t in e ? Jt(e, t, { enumerable: !0, configurable: !0, writable: !0, value: s }) : e[t] = s;
var p = (e, t, s) => Qt(e, typeof t != "symbol" ? t + "" : t, s);
const Xe = 22, Ze = 12, Ye = 8, b = {
  half: 180,
  /** Building only, before kick-off and at half-time. */
  ready: 15,
  rest: 10,
  /** Play stops for a try. */
  celebrate: 2.5,
  /** After the hooter, what is still running may finish, up to this long. */
  hooter: 20,
  /** Level at full time: the next try wins, up to this long. */
  golden: 60,
  points: 5,
  cheers: 250,
  /** The crowd pays this often: a little for turning up, and more for every pod you have sent, up to a full stand. */
  payday: 5,
  income: 10,
  perPod: 2,
  stand: 10,
  bounty: 1,
  /** A lost ball pays this when the winners have just run a counter-attack. */
  turnover: 8,
  counter: 20,
  /** What a try costs you, given back as cheers. */
  restart: 30,
  refund: 0.6,
  pod: 3,
  gap: 0.8,
  sendGap: 4,
  most: 16,
  /** How far a pass can go, and how long it is in the air. */
  pass: 2,
  flight: 0.7,
  /** Free of tacklers after breaking a hold, and of punters after being punted. */
  loose: 1,
  still: 3,
  punted: 0.45,
  kicked: 0.5,
  /** Pods that meet in midfield push for a second; the weaker one tires and waits another. */
  push: 1,
  pushed: 0.2,
  /** Legs tire: tackles and kicks lose this share of their power by full time. */
  tired: 0.35
}, M = {
  bag: { name: "Tackle bag", cost: 10, line: "Blocks the way", reach: 0, power: 0, rate: 0, hold: 0, back: 0, splash: 0 },
  tackler: { name: "Tackler", cost: 45, line: "Grabs and holds", reach: 1.7, power: 42, rate: 0.5, hold: 0.7, back: 0, splash: 0 },
  punter: { name: "Punter", cost: 55, line: "Boots a runner back", reach: 1.6, power: 0, rate: 2, hold: 0, back: 2, splash: 0 },
  kicker: { name: "Kicker", cost: 65, line: "Kicks from far off", reach: 3, power: 22, rate: 2.6, hold: 0, back: 0, splash: 1.2 }
}, T = {
  winger: { name: "Winger", cost: 25, line: "Cheap and fast", speed: 2.4, stamina: 18, trick: "" },
  forward: { name: "Forward", cost: 50, line: "Slow, hard to stop", speed: 1.3, stamina: 110, trick: "" },
  flyhalf: { name: "Dodger", cost: 50, line: "Sidesteps each tackler once", speed: 1.7, stamina: 52, trick: "sidestep" },
  number8: { name: "Breaker", cost: 70, line: "Breaks out of tackles", speed: 1.45, stamina: 75, trick: "break" }
}, Ke = Object.keys(M), Je = Object.keys(T), Qe = {
  sunday: { name: "Sunday League", line: "Plays for fun and leaves gaps", runners: { winger: 2, forward: 1, flyhalf: 1, number8: 1 }, defenders: { bag: 2, tackler: 2, punter: 1, kicker: 1 }, nerve: 0.4, middle: 0, think: 2.6, careless: 0.6, crowd: 0.55, wave: 1 },
  boot: { name: "The Boot", line: "Wingers out wide, kickers at the back", runners: { winger: 3, forward: 0.5, flyhalf: 3, number8: 0.5 }, defenders: { bag: 1, tackler: 3, punter: 1, kicker: 2 }, nerve: 0.6, middle: -0.3, think: 0.6, careless: 0.1, crowd: 1, wave: 3 },
  pack: { name: "The Pack", line: "Forwards up the middle, tacklers everywhere", runners: { winger: 1, forward: 3, flyhalf: 1, number8: 3 }, defenders: { bag: 1, tackler: 4, punter: 1.5, kicker: 1 }, nerve: 0.55, middle: 1, think: 0.6, careless: 0.1, crowd: 1, wave: 3 }
}, B = (e, t) => t * 22 + e, A = (e) => e % 22, S = (e) => Math.floor(e / 22), it = (e) => e ? -1 : 1, _ = (e) => e ? 21 : 0, Et = (e) => e ? 0 : 21, te = (e, t) => e ? 21 - t : t, V = (e, t) => {
  const s = te(e, A(t));
  return s >= 1 && s <= 8;
}, ht = (e) => A(e) > 8 && A(e) < 13;
function Rt(e) {
  const t = A(e), s = S(e), o = [];
  return t < 21 && o.push(e + 1), t > 0 && o.push(e - 1), s < 11 && o.push(e + 22), s > 0 && o.push(e - 22), o;
}
function j(e, t) {
  const s = new Int16Array(264).fill(-1), o = [];
  for (let i = 0; i < 12; i++) {
    const n = B(Et(t), i);
    s[n] = 0, o.push(n);
  }
  for (let i = 0; i < o.length; i++) for (const n of Rt(o[i]))
    e[n] || s[n] >= 0 || (s[n] = s[o[i]] + 1, o.push(n));
  return s;
}
const Ot = (e) => e < 12 / 2 ? 1 : -1;
function Ct(e, t, s, o) {
  let i = s, n = -1;
  for (const r of Rt(s)) {
    if (e[r] < 0 || e[r] !== e[s] - 1) continue;
    const l = S(r) !== S(s) ? S(r) - S(s) === o ? 1 : 0 : r - s === it(t) ? 3 : 2;
    l > n && (i = r, n = l);
  }
  return i;
}
function ot(e, t, s, o = Ot(S(s))) {
  const i = [s];
  for (; e[i[i.length - 1]] > 0; ) i.push(Ct(e, t, i[i.length - 1], o));
  return i;
}
function Lt(e, t, s, o = []) {
  if (e[s]) return null;
  e[s] = 1;
  const i = j(e, t);
  return e[s] = 0, Array.from({ length: 12 }, (r, l) => B(_(t), l)).some((r) => i[r] >= 0) && o.every((r) => r !== s && i[r] >= 0) ? i : null;
}
const X = 30, g = (e) => Math.round(e * X), $ = 4096, ee = Object.fromEntries(Object.entries(T).map(([e, t]) => [e, Math.round(t.speed / X * $) / $])), se = Math.round(b.gap * $) / $, F = (e) => ({ x: A(e) + 0.5, y: S(e) + 0.5 }), C = (e, t) => Math.hypot(e.x - t.x, e.y - t.y), ie = [0, 1], L = (e) => e ? 0 : 1, nt = (e) => e.tick + e.first & 1 ? [1, 0] : [0, 1];
function ts(e = [1, 1], t = 0) {
  const s = (i) => ({
    cheers: Math.round(b.cheers * e[i]),
    row: 5,
    pods: 0,
    rows: [],
    sent: -1e6,
    countered: -1e6,
    tries: 0,
    points: 0,
    tackles: 0,
    turnovers: 0,
    crowd: e[i]
  }), o = [new Uint8Array(264), new Uint8Array(264)];
  return {
    tick: 0,
    phase: "ready",
    wait: g(b.ready),
    half: 1,
    clock: 0,
    extra: 0,
    hooter: !1,
    golden: !1,
    sides: [s(0), s(1)],
    walls: o,
    steps: [j(o[0], 0), j(o[1], 1)],
    defenders: [],
    pods: [],
    kicks: [],
    pushes: [],
    ids: 1,
    first: t
  };
}
function oe(e, t, s) {
  e.sides[t].row = Math.max(0, Math.min(11, s));
}
function tt(e, t, s) {
  const o = e.sides[t];
  return e.phase !== "play" ? "wait" : e.hooter ? "hooter" : e.tick - o.sent < g(b.sendGap) ? "busy" : o.cheers < T[s].cost ? "cheers" : "";
}
function ne(e, t, s) {
  const o = tt(e, t, s), i = e.sides[t];
  return o ? [{ type: "refused", team: t, why: o }] : (i.cheers -= T[s].cost, i.sent = e.tick, i.pods++, i.rows = [...i.rows.slice(-7), i.row], [Dt(e, t, s, B(_(t), i.row), !1)]);
}
function at(e, t, s, o) {
  if (e.phase === "over") return "wait";
  if (!V(t, s)) return "ground";
  if (e.walls[L(t)][s]) return "taken";
  if (e.defenders.filter((n) => n.team === t).length >= b.most) return "full";
  const i = le(e, t);
  return i.includes(s) ? "runner" : Lt(e.walls[L(t)], L(t), s, i) ? e.sides[t].cheers < M[o].cost ? "cheers" : "" : "seal";
}
function ae(e, t, s, o) {
  const i = at(e, t, s, o);
  if (i) return [{ type: "refused", team: t, why: i, cell: s }];
  const n = M[o].cost, r = { id: e.ids++, team: t, kind: o, cell: s, cool: 0, holds: 0, held: 0, tackles: 0 };
  return e.sides[t].cheers -= n, e.defenders.push(r), Tt(e, L(t), s, 1), [{ type: "built", team: t, kind: o, id: r.id, cell: s, cheers: n }];
}
const ct = (e) => Math.round(M[e].cost * b.refund);
function re(e, t, s) {
  const o = e.defenders.find((i) => i.cell === s && i.team === t);
  return !o || e.phase === "over" ? [] : (N(e, o), e.defenders.splice(e.defenders.indexOf(o), 1), e.sides[t].cheers += ct(o.kind), Tt(e, L(t), s, 0), [{ type: "sold", team: t, kind: o.kind, id: o.id, cell: s, cheers: ct(o.kind) }]);
}
function Tt(e, t, s, o) {
  e.walls[t][s] = o, e.steps[t] = j(e.walls[t], t);
}
function le(e, t) {
  return e.pods.filter((s) => s.team !== t).flatMap((s) => s.runners.flatMap((o) => [o.cell, o.next]));
}
function Dt(e, t, s, o, i) {
  const n = F(o), r = Array.from({ length: b.pod }, (a, h) => ({
    id: e.ids++,
    x: n.x - h * se * it(t),
    y: n.y,
    cell: o,
    next: o,
    trail: [o],
    stamina: T[s].stamina,
    held: 0,
    safe: 0,
    still: 0,
    air: 0,
    dodged: []
  })), l = { id: e.ids++, team: t, kind: s, runners: r, ball: r[1].id, lean: Ot(S(o)), wait: 0, free: i, pushed: !1 };
  return e.pods.push(l), { type: "sent", team: t, kind: s, pod: l.id, row: S(o), free: i };
}
function es(e) {
  const t = [];
  return e.phase === "over" ? t : e.phase !== "play" ? (--e.wait > 0 || (e.phase !== "try" && t.push({ type: "kickoff" }), e.phase = "play"), t) : (e.tick++, e.clock++, ce(e, t), fe(e, t), e.phase === "play" && (pe(e, t), ye(e, t), be(e, t), me(e, t)), t);
}
function he(e) {
  return Math.round((b.income + b.perPod * Math.min(e.pods, b.stand)) * e.crowd);
}
function ce(e, t) {
  if (e.clock % g(b.payday)) return;
  const s = e.sides.map(he);
  ie.forEach((o) => {
    e.sides[o].cheers += s[o];
  }), t.push({ type: "paid", cheers: s });
}
const de = (e) => e.runners.find((t) => t.id === e.ball);
function fe(e, t) {
  for (const s of nt(e)) for (const o of e.pods.filter((i) => i.team === s))
    if (!(e.tick < o.wait || de(o).held))
      for (const i of [...o.runners]) {
        if (i.held || e.tick < i.air) continue;
        const n = F(i.next), r = n.x - i.x, l = n.y - i.y, a = ee[o.kind];
        if (Math.abs(r) + Math.abs(l) > a) {
          r ? i.x += Math.sign(r) * a : i.y += Math.sign(l) * a;
          continue;
        }
        if (i.x = n.x, i.y = n.y, i.cell = i.next, i.trail[i.trail.length - 1] !== i.cell && i.trail.push(i.cell), A(i.cell) === Et(s)) {
          if (i.id === o.ball) {
            ue(e, o, i, t);
            return;
          }
          o.runners.splice(o.runners.indexOf(i), 1);
        } else i.next = Ct(e.steps[s], s, i.cell, o.lean);
      }
}
function ue(e, t, s, o) {
  const i = e.sides[t.team];
  if (i.tries++, i.points += b.points, e.sides[L(t.team)].cheers += Math.round(b.restart * e.sides[L(t.team)].crowd), Pt(e, t), o.push({ type: "try", team: t.team, at: { x: s.x, y: s.y }, pod: t.id, points: [e.sides[0].points, e.sides[1].points], free: t.free }), e.golden) {
    et(e, o);
    return;
  }
  e.phase = "try", e.wait = g(b.celebrate);
}
function Pt(e, t) {
  for (const s of t.runners) s.held && N(e, e.defenders.find((o) => o.id === s.held));
  e.pods.splice(e.pods.indexOf(t), 1);
}
function pe(e, t) {
  for (const i of [...e.pushes]) {
    if (e.tick < i.until) continue;
    e.pushes.splice(e.pushes.indexOf(i), 1);
    const n = i.pods.map((h) => e.pods.find((c) => c.id === h)).filter((h) => h !== void 0), r = n.map((h) => h.runners.reduce((c, d) => c + d.stamina, 0)), l = Math.min(...r), a = n.length < 2 ? [] : n.filter((h, c) => r[c] === l);
    for (const h of a) {
      h.wait = e.tick + g(b.push);
      for (const c of h.runners) c.stamina *= 1 - b.pushed;
    }
    t.push({ type: "pushed", at: { x: i.x, y: i.y }, weaker: a.map((h) => h.id) });
  }
  const [s, o] = nt(e).map((i) => e.pods.filter((n) => n.team === i && !n.pushed));
  for (const i of s) for (const n of o) {
    if (i.pushed || n.pushed) continue;
    const r = i.runners.filter((l) => ht(l.cell)).flatMap((l) => n.runners.filter((a) => ht(a.cell) && C(l, a) <= 0.7).map((a) => ({ x: (l.x + a.x) / 2, y: (l.y + a.y) / 2 })))[0];
    r && (i.pushed = n.pushed = !0, i.wait = n.wait = e.tick + g(b.push), e.pushes.push({ ...r, pods: [i.id, n.id], until: e.tick + g(b.push) }), t.push({ type: "push", at: r, pods: [i.id, n.id] }));
  }
}
function ye(e, t) {
  for (const s of nt(e)) for (const o of e.defenders.filter((i) => i.team === s))
    o.cool--, o.kind === "tackler" ? ke(e, o, t) : o.kind !== "bag" && o.cool <= 0 && we(e, o, t);
}
const Bt = (e, t) => M[t.kind].power * (1 - b.tired * Math.min(1, e.tick / g(b.half * 2)));
function Wt(e, t, s) {
  let o = null, i = 1 / 0;
  for (const n of e.pods) if (n.team !== t.team) for (const r of n.runners) {
    const l = C(r, F(t.cell));
    if (l > M[t.kind].reach || !s(r)) continue;
    const a = l - (r.id === n.ball ? 10 : 0);
    a < i && (i = a, o = [n, r]);
  }
  return o;
}
function ke(e, t, s) {
  const o = M.tackler;
  if (t.holds) {
    const a = e.pods.find((d) => d.runners.some((f) => f.id === t.holds)), h = a.runners.find((d) => d.id === t.holds), c = T[a.kind];
    h.stamina -= Bt(e, t) / X, h.stamina <= 0 ? qt(e, t, a, h, s) : c.trick === "break" && ++t.held >= g(o.hold) && (N(e, t), h.safe = e.tick + g(b.loose), t.cool = g(o.rate), s.push({ type: "break", by: t.id, id: h.id, pod: a.id, at: { x: h.x, y: h.y } }));
    return;
  }
  if (t.cool > 0) return;
  const i = Wt(e, t, (a) => !a.held && e.tick >= a.safe && e.tick >= a.air);
  if (!i) return;
  const [n, r] = i, l = { x: r.x, y: r.y };
  if (T[n.kind].trick === "sidestep" && !r.dodged.includes(t.id)) {
    r.dodged.push(t.id), t.cool = g(o.rate), s.push({ type: "sidestep", by: t.id, id: r.id, pod: n.id, at: l });
    return;
  }
  t.holds = r.id, t.held = 0, r.held = t.id, s.push({ type: "grab", by: t.id, id: r.id, pod: n.id, at: l });
}
function we(e, t, s) {
  const o = M[t.kind], i = Wt(e, t, (l) => e.tick >= l.air && (t.kind === "kicker" || !l.held && e.tick >= l.still));
  if (!i) return;
  const n = i[1], r = { x: n.x, y: n.y };
  if (t.cool = g(o.rate), t.kind === "kicker") {
    s.push({ type: "kick", by: t.id, from: F(t.cell), to: r, team: t.team }), e.kicks.push({ ...r, by: t.id, team: t.team, lands: e.tick + g(b.kicked), power: Bt(e, t) });
    return;
  }
  n.trail.length = Math.max(1, n.trail.length - o.back), n.cell = n.next = n.trail[n.trail.length - 1], Object.assign(n, F(n.cell)), n.still = e.tick + g(b.still), n.air = e.tick + g(b.punted), s.push({ type: "punt", by: t.id, id: n.id, from: r, to: { x: n.x, y: n.y } });
}
function be(e, t) {
  for (const s of [...e.kicks]) {
    if (e.tick < s.lands) continue;
    e.kicks.splice(e.kicks.indexOf(s), 1), t.push({ type: "landed", at: { x: s.x, y: s.y }, team: s.team });
    const o = e.defenders.find((i) => i.id === s.by);
    for (const i of e.pods.filter((n) => n.team !== s.team)) for (const n of [...i.runners])
      C(n, s) > M.kicker.splash || !e.pods.includes(i) || (n.stamina -= s.power, n.stamina <= 0 && qt(e, o ?? null, i, n, t, s.team));
  }
}
function N(e, t) {
  for (const s of e.pods) for (const o of s.runners) o.held === t.id && (o.held = 0);
  t.holds = t.held = 0;
}
function qt(e, t, s, o, i, n = t?.team ?? L(s.team)) {
  const r = e.sides[n], l = o.id === s.ball, a = { x: o.x, y: o.y };
  if (o.held && N(e, e.defenders.find((f) => f.id === o.held)), s.runners.splice(s.runners.indexOf(o), 1), t && (t.cool = g(M[t.kind].rate), t.tackles++), r.tackles++, r.cheers += b.bounty, i.push({ type: "tackle", by: t?.id ?? 0, id: o.id, pod: s.id, at: a, team: n, ball: l }), !l) return;
  const h = e.steps[s.team], c = s.runners.filter((f) => !f.held && C(f, o) <= b.pass && h[f.cell] >= h[o.cell]).sort((f, y) => C(f, o) - C(y, o))[0];
  if (c) {
    s.ball = c.id, s.wait = c.safe = e.tick + g(b.flight), i.push({ type: "pass", pod: s.id, from: a, to: c.id, team: s.team });
    return;
  }
  Pt(e, s), r.turnovers++;
  const d = e.tick - r.countered >= g(b.counter) && !e.hooter;
  i.push({ type: "turnover", at: a, team: n, pod: s.id, counter: d }), d ? (r.countered = e.tick, i.push(Dt(e, n, "winger", o.cell, !0))) : r.cheers += b.turnover;
}
function me(e, t) {
  if (e.golden) {
    ++e.extra >= g(b.golden) && et(e, t);
    return;
  }
  e.clock < g(b.half) || (e.hooter || (e.hooter = !0, e.extra = 0, t.push({ type: "hooter", half: e.half })), !(e.pods.length && ++e.extra < g(b.hooter)) && (_t(e), e.hooter = !1, e.clock = 0, e.half === 1 ? (e.half = 2, e.phase = "rest", e.wait = g(b.rest), t.push({ type: "rest" })) : e.sides[0].points === e.sides[1].points ? (e.golden = !0, e.extra = 0, t.push({ type: "golden" })) : et(e, t)));
}
function _t(e) {
  for (const t of e.defenders) N(e, t);
  e.pods = [], e.kicks = [], e.pushes = [];
}
function et(e, t) {
  _t(e), e.phase = "over";
  const [s, o] = [e.sides[0].points, e.sides[1].points];
  t.push({ type: "over", winner: s === o ? -1 : s > o ? 0 : 1, points: [s, o] });
}
const xe = (e) => e, ge = (e) => e * e * e, I = (e) => 1 - (1 - e) ** 3, dt = (e) => e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2, ft = (e) => 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2;
class Me {
  constructor() {
    p(this, "now", 0);
    /** 1 is normal; tests run faster. */
    p(this, "speed", 1);
    /** Slow motion on the last blow. */
    p(this, "rate", 1);
    p(this, "paused", !1);
    p(this, "frozen", 0);
    p(this, "jobs", []);
  }
  tween(t, s, o = I) {
    return new Promise((i) => {
      if (t <= 0) {
        s(1), i();
        return;
      }
      s(o(0)), this.jobs.push({ from: this.now, ms: t, run: (n) => s(o(n)), done: i });
    });
  }
  wait(t) {
    return this.tween(t, () => {
    }, xe);
  }
  /** Hit-stop: hold game time for real milliseconds. */
  freeze(t) {
    this.frozen = Math.max(this.frozen, t / this.speed);
  }
  /** Move on by real milliseconds and return how much game time passed. */
  step(t) {
    if (this.paused) return 0;
    const s = Math.min(this.frozen, t);
    this.frozen -= s;
    const o = (t - s) * this.speed * this.rate;
    this.now += o;
    for (const i of [...this.jobs]) {
      const n = Math.min(1, (this.now - i.from) / i.ms);
      i.run(n), n >= 1 && (this.jobs.splice(this.jobs.indexOf(i), 1), i.done());
    }
    return o;
  }
}
class q {
  constructor(t = 0, s = 320, o = 16) {
    p(this, "x");
    p(this, "v", 0);
    p(this, "to");
    p(this, "k");
    p(this, "c");
    this.x = this.to = t, this.k = s, this.c = o;
  }
  step(t) {
    for (let s = t / 1e3; s > 0; s -= 8e-3) {
      const o = Math.min(s, 8e-3);
      this.v += (this.k * (this.to - this.x) - this.c * this.v) * o, this.x += this.v * o;
    }
  }
  kick(t) {
    this.v += t;
  }
}
const O = {
  tackle: { trauma: 0.12, stop: 0, drops: 9 },
  carrier: { trauma: 0.2, stop: 0, drops: 15 },
  // the tackle before it has splashed already, and the ball must stay in view
  turnover: { trauma: 0.4, stop: 70, drops: 0 },
  punt: { trauma: 0.25, stop: 0, drops: 5 },
  landed: { trauma: 0.22, stop: 0, drops: 9 },
  scrum: { trauma: 0.32, stop: 0, drops: 0 },
  try: { trauma: 0.95, stop: 240, drops: 130 }
}, U = { x: 18, y: 12, roll: 1, decay: 1.6 }, z = 0.9;
class ve {
  constructor() {
    /** One cell, in pixels. */
    p(this, "c", 1);
    p(this, "wide", !0);
    /** The pitch's top left corner on the canvas. */
    p(this, "x", 0);
    p(this, "y", 0);
  }
  fit(t) {
    const s = 22 + z * 2, o = Math.min(t.w / s, t.h / 12), i = Math.min(t.h / s, t.w / 12);
    this.wide = o >= i, this.c = Math.max(4, Math.floor(Math.max(o, i) * 2) / 2);
    const [n, r] = this.wide ? [22, 12] : [12, 22];
    this.x = Math.round(t.x + (t.w - n * this.c) / 2), this.y = Math.round(t.y + (t.h - r * this.c) / 2);
  }
  /** From cells to pixels. Turned on its end, row 0 is on the left, so nothing is mirrored. */
  at(t, s) {
    return this.wide ? { x: this.x + t * this.c, y: this.y + s * this.c } : { x: this.x + s * this.c, y: this.y + (22 - t) * this.c };
  }
  /** From pixels to cells. */
  hit(t, s) {
    const o = (t - this.x) / this.c, i = (s - this.y) / this.c;
    return this.wide ? { x: o, y: i } : { x: 22 - i, y: o };
  }
  box(t, s, o, i) {
    return { ...this.at(this.wide ? t : t + o, s), w: (this.wide ? o : i) * this.c, h: (this.wide ? i : o) * this.c };
  }
  /** The way a team runs, as a unit step on the screen. */
  ahead(t) {
    const s = t ? -1 : 1;
    return this.wide ? { x: s, y: 0 } : { x: 0, y: -s };
  }
}
const Se = [
  {
    id: "harbour",
    name: "Harbour",
    page: "#E1E5E2",
    text: "#0D2433",
    mute: "#46596A",
    pitch: ["#BDD7E0", "#B0CEDA"],
    chalk: "#FFFFFF",
    line: "#0D2433",
    dark: "#0D2433",
    light: "#F1F8FA",
    glass: "#F2FBFE",
    accent: ["#FFA471", "#FE7039", "#EC5325"],
    on: "#0D2433",
    home: ["#EE5A5F", "#D3222F", "#A10F20"],
    away: ["#3C5F9C", "#1B3870", "#0E224B"],
    soft: "#62AFCB"
  },
  {
    id: "garden",
    name: "Garden",
    page: "#FCE4DC",
    text: "#46183A",
    mute: "#744560",
    pitch: ["#A9E3D6", "#8ED8C8"],
    chalk: "#FFFFFF",
    line: "#46183A",
    dark: "#2E0517",
    light: "#FFF4F1",
    glass: "#FFFFFF",
    accent: ["#FA58A2", "#F2188B", "#CB0068"],
    on: "#2B0414",
    home: ["#EF5558", "#D11F2A", "#9E0D1C"],
    away: ["#40549B", "#22346F", "#131F4A"],
    soft: "#6CC8B4"
  },
  {
    id: "desert",
    name: "Desert",
    page: "#FFCB78",
    text: "#4A1A2C",
    mute: "#6E3B3A",
    pitch: ["#9CE2D2", "#7ED3C0"],
    chalk: "#FFFFFF",
    line: "#4A1A2C",
    dark: "#4A1A2C",
    light: "#FFF6E9",
    glass: "#FFFDF6",
    accent: ["#FD9156", "#FC5B2D", "#E2381C"],
    on: "#3B0F1F",
    home: ["#E8525A", "#C91C30", "#960C20"],
    away: ["#3D5899", "#1D3570", "#10204B"],
    soft: "#7ED3C0"
  },
  {
    id: "abbey",
    name: "Abbey",
    page: "#A3EEBB",
    text: "#4A0F22",
    mute: "#6A3A3C",
    pitch: ["#F6DF6C", "#F4CB5E"],
    chalk: "#FFFDF0",
    line: "#4A0F22",
    dark: "#3D0A1B",
    light: "#FFFBE3",
    glass: "#FFFDF0",
    accent: ["#DC1F4E", "#CD0247", "#9F0034"],
    on: "#FFFDF0",
    home: ["#E8493F", "#C81D22", "#960D15"],
    away: ["#3E5096", "#1F2F6B", "#111B45"],
    soft: "#F2D050"
  },
  {
    id: "tower",
    name: "Tower",
    page: "#005044",
    text: "#F6F0C4",
    mute: "#B4D3BC",
    pitch: ["#62D2BC", "#58C6B3"],
    chalk: "#F6F0C4",
    line: "#300F35",
    dark: "#300F35",
    light: "#FBF4D6",
    glass: "#F6F0D2",
    accent: ["#FD9156", "#FC5B2D", "#E2381C"],
    on: "#300F35",
    home: ["#E44A50", "#BC1525", "#8A0918"],
    away: ["#3E4F96", "#1F2C6A", "#111A46"],
    soft: "#A28ACD"
  }
];
let k = Se[0];
const D = (e) => e ? k.away : k.home, ut = 700, K = (...e) => e.flatMap((t) => [1, 3, 5].map((s) => parseInt(t.slice(s, s + 2), 16) / 255)), Fe = 1.9, Ae = `#version 300 es
in vec2 q; in vec4 ball; uniform vec2 size; out vec2 p; out float ink;
void main() {
  p = q; ink = ball.w;
  vec2 at = (ball.xy + q * ball.z * ${Fe.toFixed(1)}) / size * 2. - 1.;
  gl_Position = vec4(at.x, -at.y, 0, 1);
}`, Ee = `#version 300 es
precision mediump float; in vec2 p; in float ink; out vec4 o;
void main() {
  float f = max(0., 1. - dot(p, p)); f = f * f * .95;
  o = vec4(f * (1. - ink), f * ink, 0, 1);
}`, Re = `#version 300 es
in vec2 q; out vec2 uv;
void main() { uv = q * .5 + .5; gl_Position = vec4(q, 0, 1); }`, Oe = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D field; uniform vec2 px; uniform float line; uniform vec3 edge; uniform vec3 home[3]; uniform vec3 away[3];
vec4 skin(float f, vec2 g, vec3 light, vec3 mid, vec3 deep) {
  float d = (f - .5) / max(length(g), .0005);
  float body = smoothstep(-.7, .7, d);
  float rim = 1. - smoothstep(line - .7, line + .7, d);
  float lit = dot(normalize(g + vec2(1e-5)), vec2(-.6, .8)) * (1. - smoothstep(.55, 1., f));
  vec3 c = lit > 0. ? mix(mid, deep, lit * .9) : mix(mid, light, -lit);
  c = mix(c, edge, rim);
  return vec4(c * body, body);
}
void main() {
  vec4 a = texture(field, uv);
  vec2 dx = vec2(px.x, 0), dy = vec2(0, px.y);
  vec4 l = texture(field, uv - dx), r = texture(field, uv + dx), b = texture(field, uv - dy), t = texture(field, uv + dy);
  vec4 hot = skin(a.r, vec2(r.r - l.r, t.r - b.r) * .5, home[0], home[1], home[2]);
  vec4 cold = skin(a.g, vec2(r.g - l.g, t.g - b.g) * .5, away[0], away[1], away[2]);
  o = cold.a * step(a.r, a.g) > 0. ? cold + hot * (1. - cold.a) : hot + cold * (1. - hot.a);
}`;
class Ce {
  constructor() {
    p(this, "canvas", document.createElement("canvas"));
    p(this, "gl");
    p(this, "dot");
    p(this, "skin");
    p(this, "field");
    p(this, "frame");
    p(this, "spots");
    p(this, "vao", []);
    p(this, "data", new Float32Array(ut * 4));
    p(this, "w", 0);
    p(this, "h", 0);
    p(this, "scale", 1);
    this.gl = this.canvas.getContext("webgl2", { premultipliedAlpha: !0, antialias: !1 }), this.gl && this.build(this.gl), this.canvas.addEventListener("webglcontextlost", (t) => {
      t.preventDefault(), this.gl = null;
    }), this.canvas.addEventListener("webglcontextrestored", () => {
      this.gl = this.canvas.getContext("webgl2"), this.gl && (this.build(this.gl), this.resize(this.w, this.h, this.scale));
    });
  }
  build(t) {
    const s = (i, n) => {
      const r = t.createProgram();
      for (const [l, a] of [[t.VERTEX_SHADER, i], [t.FRAGMENT_SHADER, n]]) {
        const h = t.createShader(l);
        t.shaderSource(h, a), t.compileShader(h), t.attachShader(r, h);
      }
      if (t.bindAttribLocation(r, 0, "q"), t.bindAttribLocation(r, 1, "ball"), t.linkProgram(r), !t.getProgramParameter(r, t.LINK_STATUS)) throw new Error(t.getProgramInfoLog(r) ?? "shader");
      return r;
    };
    this.dot = s(Ae, Ee), this.skin = s(Re, Oe);
    const o = t.createBuffer();
    t.bindBuffer(t.ARRAY_BUFFER, o), t.bufferData(t.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), t.STATIC_DRAW), this.spots = t.createBuffer(), this.vao = [t.createVertexArray(), t.createVertexArray()], this.vao.forEach((i, n) => {
      t.bindVertexArray(i), t.bindBuffer(t.ARRAY_BUFFER, o), t.enableVertexAttribArray(0), t.vertexAttribPointer(0, 2, t.FLOAT, !1, 0, 0), !n && (t.bindBuffer(t.ARRAY_BUFFER, this.spots), t.bufferData(t.ARRAY_BUFFER, this.data.byteLength, t.DYNAMIC_DRAW), t.enableVertexAttribArray(1), t.vertexAttribPointer(1, 4, t.FLOAT, !1, 0, 0), t.vertexAttribDivisor(1, 1));
    }), this.field = t.createTexture(), this.frame = t.createFramebuffer();
  }
  resize(t, s, o) {
    this.w = t, this.h = s, this.scale = o, this.canvas.width = Math.round(t * o), this.canvas.height = Math.round(s * o);
    const i = this.gl;
    if (i) {
      i.bindTexture(i.TEXTURE_2D, this.field), i.texImage2D(i.TEXTURE_2D, 0, i.RGBA8, Math.max(1, this.canvas.width >> 1), Math.max(1, this.canvas.height >> 1), 0, i.RGBA, i.UNSIGNED_BYTE, null);
      for (const [n, r] of [[i.TEXTURE_MIN_FILTER, i.LINEAR], [i.TEXTURE_MAG_FILTER, i.LINEAR], [i.TEXTURE_WRAP_S, i.CLAMP_TO_EDGE], [i.TEXTURE_WRAP_T, i.CLAMP_TO_EDGE]])
        i.texParameteri(i.TEXTURE_2D, n, r);
      i.bindFramebuffer(i.FRAMEBUFFER, this.frame), i.framebufferTexture2D(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0, i.TEXTURE_2D, this.field, 0);
    }
  }
  /** Draw every ball onto a canvas whose units are CSS pixels. */
  paint(t, s, o) {
    if (!s.length) return;
    const i = this.gl;
    if (!i) {
      for (const r of s)
        t.beginPath(), t.arc(r.x, r.y, r.r, 0, 7), t.fillStyle = (r.ink ? k.away : k.home)[1], t.fill(), t.strokeStyle = k.line, t.lineWidth = o, t.stroke();
      return;
    }
    const n = Math.min(ut, s.length);
    for (let r = 0; r < n; r++) {
      const l = s[r];
      this.data.set([l.x, l.y, Math.max(0.1, l.r), l.ink ? 1 : 0], r * 4);
    }
    i.bindBuffer(i.ARRAY_BUFFER, this.spots), i.bufferSubData(i.ARRAY_BUFFER, 0, this.data.subarray(0, n * 4)), i.bindFramebuffer(i.FRAMEBUFFER, this.frame), i.viewport(0, 0, this.canvas.width >> 1, this.canvas.height >> 1), i.clearColor(0, 0, 0, 0), i.clear(i.COLOR_BUFFER_BIT), i.enable(i.BLEND), i.blendFunc(i.ONE, i.ONE), i.useProgram(this.dot), i.uniform2f(i.getUniformLocation(this.dot, "size"), this.w, this.h), i.bindVertexArray(this.vao[0]), i.drawArraysInstanced(i.TRIANGLE_STRIP, 0, 4, n), i.bindFramebuffer(i.FRAMEBUFFER, null), i.viewport(0, 0, this.canvas.width, this.canvas.height), i.clear(i.COLOR_BUFFER_BIT), i.disable(i.BLEND), i.useProgram(this.skin), i.bindTexture(i.TEXTURE_2D, this.field), i.uniform2f(i.getUniformLocation(this.skin, "px"), 1 / this.canvas.width, 1 / this.canvas.height), i.uniform1f(i.getUniformLocation(this.skin, "line"), o * this.scale), i.uniform3fv(i.getUniformLocation(this.skin, "edge"), K(k.line)), i.uniform3fv(i.getUniformLocation(this.skin, "home"), K(...k.home)), i.uniform3fv(i.getUniformLocation(this.skin, "away"), K(...k.away)), i.bindVertexArray(this.vao[1]), i.drawArrays(i.TRIANGLE_STRIP, 0, 4), t.drawImage(this.canvas, 0, 0, this.w, this.h);
  }
}
function pt(e, t, s) {
  const [o, i] = t[t.length - 1], [n, r] = t[0];
  e.beginPath(), e.moveTo((o + n) / 2, (i + r) / 2), t.forEach(([l, a], h) => {
    const [c, d] = t[(h + 1) % t.length];
    e.arcTo(l, a, c, d, s);
  }), e.closePath();
}
const Le = {
  winger: [[-0.3, -0.29], [0.13, -0.29], [0.4, 0], [0.13, 0.29], [-0.3, 0.29]],
  forward: [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]],
  flyhalf: [[0, -0.46], [0.46, 0], [0, 0.46], [-0.46, 0]],
  number8: [[-0.2, -0.43], [0.2, -0.43], [0.43, -0.2], [0.43, 0.2], [0.2, 0.43], [-0.2, 0.43], [-0.43, 0.2], [-0.43, -0.2]]
}, It = (e) => (t, s) => e.x ? [t * e.x, s] : [s, t * e.y];
function zt(e, t, s, o, i) {
  e.save(), e.translate(t, s), i.spin && e.rotate(i.spin);
  const n = Math.max(-0.35, Math.min(0.45, i.squash ?? 0)), r = o * (1 - n), l = o * (1 + n * 0.7);
  e.scale(i.ahead.x ? r : l, i.ahead.x ? l : r), e.lineJoin = e.lineCap = "round";
}
const Nt = (e, t, s = 1.5) => {
  e.strokeStyle = k.line, e.lineWidth = s / t, e.stroke();
};
function Ut(e, t, s, o, i, n, r = !1) {
  e.fillStyle = t;
  for (const l of [-1, 1])
    e.beginPath(), e.ellipse(l * i + s.x * 0.05, o + s.y * 0.04, n, r ? n * 0.2 : n, 0, 0, 7), e.fill();
}
function st(e, t, s, o = 0.5) {
  e.globalAlpha *= s, e.fillStyle = t, e.fillRect(-o, 0.05, o * 2, 0.085), e.fillRect(-o, 0.22, o * 2, 0.085), e.globalAlpha /= s;
}
function H(e, t, s, o, i = 0, n = 1) {
  e.save(), e.translate(t, s), e.rotate(i);
  const r = o * 0.225 * n, l = o * 0.15 * n;
  e.beginPath(), e.ellipse(0, 0, r, l, 0, 0, 7), e.fillStyle = "#FFFFFF", e.fill(), e.strokeStyle = k.line, e.lineWidth = Math.max(1.5, o * 0.045 * n), e.stroke(), e.beginPath(), e.moveTo(-r * 0.45, 0), e.lineTo(r * 0.45, 0), e.lineWidth = Math.max(1, o * 0.03 * n), e.stroke(), e.restore();
}
function yt(e, t, s, o, i, n, r) {
  const l = It(r.ahead), a = Math.max(0, Math.min(1, r.level ?? 1)), h = r.now ?? 0, c = Le[t].map(([v, R]) => l(v, R)), [d, f, y] = D(s);
  zt(e, o, i, n, r), pt(e, c, 0.05), e.fillStyle = k.glass, e.fill(), e.save(), e.clip(), e.globalAlpha *= 0.3, e.fillStyle = d, e.fill(), e.globalAlpha /= 0.3, s && st(e, f, 0.35);
  const w = Math.min(...c.map(([, v]) => v)), u = 0.32 + (w - 0.17) * a, m = 0.012 + 0.09 * (r.slosh ?? 0);
  if (a > 0) {
    e.beginPath(), e.moveTo(-0.6, 0.6);
    for (let R = 0; R <= 8; R++) e.lineTo(-0.6 + R * 0.15, u + Math.sin(R * 1.1 + h / 150) * m);
    e.lineTo(0.6, 0.6), e.closePath();
    const v = e.createLinearGradient(0, u, 0, 0.5);
    v.addColorStop(0, d), v.addColorStop(0.35, f), v.addColorStop(1, y), e.fillStyle = r.lit ? k.light : v, e.fill(), s && (e.clip(), st(e, k.light, 0.85));
  }
  e.restore(), pt(e, c, 0.05), Nt(e, n, Math.max(1.5, n * 0.045));
  const x = t === "winger", E = t === "flyhalf" ? -0.12 : x ? -0.09 : -0.16;
  Ut(e, u < E && !r.lit ? k.light : k.dark, r.ahead, E, x ? 0.115 : 0.14, x ? 0.052 : 0.06, r.shut), e.restore(), r.ball && jt(e, t, o, i, n, r.ahead);
}
const Gt = (e, t, s = 1) => It(t)(e === "winger" ? 0.26 : 0.34, 0.16 * s), Te = (e) => [e ? -0.33 : 0.33, 0.1];
function jt(e, t, s, o, i, n, r = 1) {
  const [l, a] = Gt(t, n, r);
  H(e, s + l * i, o + a * i, i, n.x ? -0.5 * n.x : -0.9, 1.1);
}
function De(e, t, s, o, i, n) {
  const [r, l, a] = D(t), h = i * 0.33, c = e.createLinearGradient(0, o - h, 0, o + h), d = () => {
    e.beginPath(), e.arc(s, o, h, 0, 7);
  };
  c.addColorStop(0, r), c.addColorStop(0.5, l), c.addColorStop(1, a), e.fillStyle = c, d(), e.fill(), t && (e.save(), e.clip(), e.fillStyle = k.light, e.fillRect(s - h, o + h * 0.3, h * 2, h * 0.26), e.restore()), e.strokeStyle = k.line, e.lineWidth = Math.max(1.5, i * 0.04), d(), e.stroke(), e.fillStyle = k.light;
  for (const f of [-1, 1])
    e.beginPath(), e.arc(s + f * h * 0.36 + n.x * h * 0.2, o - h * 0.12 + n.y * h * 0.15, Math.max(1, h * 0.15), 0, 7), e.fill();
}
function Pe(e, t, s, o, i) {
  const n = Math.hypot(o.x - s.x, o.y - s.y) || 1, r = (o.x - s.x) / n, l = (o.y - s.y) / n, a = i * 0.2, h = Math.max(a, n - i * 0.24);
  e.save(), e.lineCap = "round";
  for (const c of [-0.2, 0.2]) {
    const d = s.x - l * c * i, f = s.y + r * c * i;
    for (const [y, w] of [[k.line, 0.12 * i + 2 * Math.max(1.5, i * 0.045)], [D(t)[1], 0.12 * i], [k.light, 0]]) {
      if (e.beginPath(), w) {
        e.moveTo(d + r * a, f + l * a), e.lineTo(d + r * h, f + l * h), e.strokeStyle = y, e.lineWidth = w, e.stroke();
        continue;
      }
      e.arc(d + r * h, f + l * h, i * 0.085, 0, 7), e.fillStyle = y, e.fill();
    }
  }
  e.restore();
}
function kt(e, t, s, o, i, n, r) {
  const l = { x: !!s == !r.back ? -1 : 1, y: 0 }, a = r.out ?? 0, [h, c, d] = D(s), f = Math.max(1.5, n * 0.045), y = (u, m, x, E, v = 0.05) => {
    e.beginPath(), e.roundRect(u * l.x - x / 2, m - E / 2, x, E, v);
  }, w = (u, m = u) => {
    const x = e.createLinearGradient(0, -0.4, 0, 0.42);
    x.addColorStop(0, u), x.addColorStop(1, m), e.fillStyle = r.lit ? k.light : x, e.fill(), Nt(e, n, f);
  };
  if (zt(e, o, i, n, { ...r, ahead: l }), t === "bag") {
    y(0, 0, 0.5, 0.84, 0.09), w(h, c), e.fillStyle = k.light, e.globalAlpha *= 0.9;
    for (const u of s ? [-0.25, -0.02, 0.21] : [-0.02]) e.fillRect(-0.25 + f / n / 2, u - 0.045, 0.5 - f / n, 0.09);
    e.restore();
    return;
  }
  if (t === "tackler" && !r.busy) for (const u of [-0.24, 0.24])
    y(0.17 + a * 0.08, u, 0.42 + a * 0.16, 0.15), w(c, d), y(0.37 + a * 0.16, u, 0.15, 0.19), w(k.light);
  if (t === "punter") {
    const u = 0.24 + a * 0.16;
    y(u, 0.2, 0.34, 0.14), w(k.light), y(u + 0.15, 0.1, 0.16, 0.34, 0.06), w(k.dark);
  }
  t === "kicker" && (y(0.33, 0.29, 0.2, 0.08, 0.02), w(k.dark)), e.translate(-0.13 * l.x, 0), e.beginPath(), e.roundRect(-0.3, -0.3, 0.6, 0.6, 0.06), w(c, d), s && (e.save(), e.clip(), st(e, k.light, 0.85, 0.3 - f / n / 2), e.restore()), Ut(e, r.lit ? k.dark : k.light, l, -0.1, 0.13, 0.058, r.shut), e.restore(), t === "kicker" && a < 1 && H(e, o + 0.33 * l.x * n, i + 0.1 * n, n, -Math.PI / 2, 0.95);
}
const wt = () => ({ kind: null, at: -1, by: "mouse", why: "", say: "", blocked: /* @__PURE__ */ new Set(), detour: null, sell: -1, built: -1 }), bt = 0.35, mt = 0.85, Be = 0.5, We = 0.38, xt = 350, gt = 150, J = 28, qe = [[0.5, 0.34], [0.04, 0.34]], G = () => new q(0, 420, 17), $t = [4, 5, 3, 6, 2, 7, 1, 8, 0, 9], Q = (e, t) => ({ x: e ? 22 + z / 2 : -z / 2, y: 1.05 + $t[t] * 1.1 }), W = (e, t, s) => ({ x: e.x + (t.x - e.x) * s, y: e.y + (t.y - e.y) * s });
class ss {
  /** A dry scene has no splashes, so a page can hold many of them. */
  constructor(t, s, o = !1) {
    p(this, "clock", new Me());
    p(this, "layout", new ve());
    p(this, "look");
    p(this, "hands", [wt(), wt()]);
    /** Teams a person plays, which get handles on their kick-off spot. */
    p(this, "people", []);
    /** Fingers do the pointing, so every lane shows a button on the try line. */
    p(this, "touch", !1);
    /** Runners being pulled off their button, shown waiting in their lane. */
    p(this, "pull", [null, null]);
    p(this, "aimed", [-1e4, -1e4]);
    /** Where each team's cheers are kept, on the canvas, and what to do when some land there. */
    p(this, "purse", [null, null]);
    p(this, "banked", () => {
    });
    /** The countdown or the pause menu is up in midfield. */
    p(this, "board", !1);
    /** The route to draw for a team, and anything to paint on the grass under the players. The article's figures change these. */
    p(this, "way", (t, s) => ot(t.steps[s], s, B(_(s), t.sides[s].row)));
    p(this, "under", null);
    /** How far each team's line sits from the middle of its row, in cells, so two in one row both show. */
    p(this, "lanes", [-0.13, 0.13]);
    /** What a try is called, for each team. */
    p(this, "tries", ["Home try", "Away try"]);
    /** Counts for the tests. */
    p(this, "most", { drops: 0, shake: 0 });
    p(this, "bodies", /* @__PURE__ */ new Map());
    p(this, "posts", /* @__PURE__ */ new Map());
    p(this, "flights", []);
    p(this, "drops", []);
    p(this, "popups", []);
    p(this, "stamps", []);
    p(this, "rings", []);
    p(this, "flashes", []);
    p(this, "lines", [0, 1].map(() => ({ key: "", seen: "", now: [], was: [], born: -1e4, lit: -1e4 })));
    p(this, "tees", [0, 1].map(() => ({ row: new q(5, 300, 24), pop: G() })));
    p(this, "fans", [0, 1].map(() => ({ size: $t.map(() => new q(0, 380, 15)), hop: -1e4, hops: 1 })));
    p(this, "scrums", []);
    /** Where a ball has just been lost, until the counter-attack picks it up. */
    p(this, "lost", null);
    /** Cheers paid but still in the air. */
    p(this, "owed", [0, 0]);
    /** The picture is holding still. */
    p(this, "held", !1);
    p(this, "trauma", 0);
    /** Time for whatever answers a player's hand. It runs on while the match is paused, because you can still build. */
    p(this, "ui", 0);
    p(this, "liquid");
    p(this, "canvas");
    p(this, "ctx");
    p(this, "grass", document.createElement("canvas"));
    p(this, "dyed", "");
    p(this, "scale", 1);
    p(this, "w", 0);
    p(this, "h", 0);
    // ── drawing ────────────────────────────────────────────────
    /** Between two steps of the match, 0 to 1. */
    p(this, "part", 0);
    this.liquid = o ? null : new Ce(), this.canvas = t, this.ctx = t.getContext("2d"), this.look = s;
  }
  /** Fit a canvas of this size, with the pitch inside one part of it. */
  resize(t, s, o) {
    this.w = t, this.h = s, this.scale = Math.min(2, window.devicePixelRatio || 1);
    for (const i of [this.canvas, this.grass])
      i.width = Math.round(t * this.scale), i.height = Math.round(s * this.scale);
    this.layout.fit(o), this.liquid?.resize(t, s, this.scale), this.dyed = "";
  }
  // ── what the match says ────────────────────────────────────
  /** Take in where everything is after a step. */
  sync(t) {
    const s = this.clock.now, o = /* @__PURE__ */ new Set();
    for (const a of t.pods) for (const h of a.runners) {
      o.add(h.id);
      const c = { x: h.x, y: h.y };
      let d = this.bodies.get(h.id);
      d || (d = {
        id: h.id,
        pod: a.id,
        team: a.team,
        kind: a.kind,
        from: c,
        to: c,
        dir: { x: a.team ? -1 : 1, y: 0 },
        level: 1,
        shown: 1,
        slosh: 0,
        ball: !1,
        held: 0,
        size: new q(0, 420, 20),
        squash: G(),
        side: G(),
        aside: { x: 0, y: 1 },
        lit: 0,
        fly: null,
        gone: 0,
        seed: h.id * 7919 % 1e3
      }, d.size.to = 1, this.bodies.set(h.id, d)), d.from = d.to, d.to = c;
      const f = c.x - d.from.x, y = c.y - d.from.y;
      !d.fly && Math.abs(f) + Math.abs(y) > 1e-3 && (d.dir = Math.abs(f) > Math.abs(y) ? { x: Math.sign(f), y: 0 } : { x: 0, y: Math.sign(y) }), d.level = h.stamina / T[a.kind].stamina, d.ball = h.id === a.ball, d.held = h.held;
    }
    for (const a of this.bodies.values()) !o.has(a.id) && !a.gone && (a.gone = s || 1, a.from = a.to, a.ball = !1, a.held = 0);
    const i = [...this.bodies.values()].filter((a) => !a.gone), n = new Set(t.pods.filter((a) => !a.pushed).map((a) => a.id)), r = (a) => Math.abs(a.to.x - 22 / 2) < 2;
    for (const a of i) {
      const h = !a.held && !this.pushing(a.pod), c = (u) => Math.hypot(u.to.x - a.to.x, u.to.y - a.to.y), d = h ? i.find((u) => u.pod === a.pod && u.held && c(u) < mt) : void 0, f = !!d || h && i.some((u) => u.pod === a.pod ? u.id < a.id && c(u) < Be : u.team !== a.team && c(u) < mt && !(n.has(u.pod) && n.has(a.pod) && r(a)));
      f && !a.side.to && this.turnAside(a);
      const y = d && this.posts.get(d.held), w = a.aside.x ? "x" : "y";
      a.side.to = f ? bt * (y ? Math.sign(Math.round((a.to[w] - F(y.cell)[w]) * 10)) || 1 : a.team ? -1 : 1) : 0;
    }
    const l = /* @__PURE__ */ new Set();
    for (const a of t.defenders) {
      l.add(a.id);
      let h = this.posts.get(a.id);
      h || (h = { id: a.id, team: a.team, kind: a.kind, cell: a.cell, size: new q(0.2, 460, 19), squash: G(), out: new q(0, 300, 16), born: this.ui, down: !1, lit: 0, holds: 0, gone: 0, seed: a.id * 6151 % 1e3 }, h.size.to = 1, this.posts.set(a.id, h)), h.holds = a.holds, a.kind === "kicker" ? h.out.x = h.out.to = a.cool > 0 ? 1 : 0 : a.kind === "tackler" && (h.out.to = a.holds ? 1 : 0);
    }
    for (const a of this.posts.values()) !l.has(a.id) && !a.gone && (a.gone = this.ui || 1, a.size.to = 0);
    for (const a of [0, 1]) {
      const h = this.way(t, a), c = h.join(), d = this.lines[a];
      if (c !== d.key) {
        const f = c === d.seen || h[0] !== d.now[0];
        d.was = f ? [] : d.now, d.now = h, d.key = c, d.born = f ? -1e4 : this.ui;
      }
      this.tees[a].row.to = t.sides[a].row, this.fans[a].size.forEach((f, y) => {
        f.to = y < t.sides[a].pods ? 1 : 0;
      });
    }
  }
  /** Show what just happened. */
  tell(t, s) {
    const o = this.layout, i = this.clock.now, n = (l) => this.bodies.get(l), r = (l) => this.posts.get(l);
    switch (t.type) {
      case "sent":
        if (!t.free)
          this.tees[t.team].pop.kick(9), this.aimed[t.team] = this.ui;
        else if (this.lost) {
          const c = this.lost, d = s.pods.find((f) => f.id === t.pod)?.ball ?? 0;
          this.flights.push({ what: "ball", team: t.team, pod: t.pod, from: c, to: () => this.carried(n(d)) ?? c, born: i, ms: 320, high: 0.4 });
        }
        this.lost = null;
        break;
      case "refused":
        t.why === "seal" && t.cell !== void 0 && (this.flashes.push({ cell: t.cell, born: this.ui }), this.lines[t.team ? 0 : 1].lit = this.ui);
        break;
      case "sold":
        this.pop(F(t.cell), `+${t.cheers}`);
        break;
      case "paid":
        for (const c of [0, 1]) this.pay(c, s.sides[c].pods, t.cheers[c]);
        break;
      case "grab": {
        const c = n(t.id), d = r(t.by);
        c?.squash.kick(7), d?.squash.kick(-6), c && (c.slosh = 1);
        break;
      }
      case "break":
        r(t.by)?.squash.kick(12), n(t.id)?.squash.kick(-10), this.knock(O.punt);
        break;
      case "sidestep": {
        const c = r(t.by), d = n(t.id);
        if (c?.squash.kick(-9), c?.out.kick(16), d) {
          this.turnAside(d);
          const f = d.aside.x ? "x" : "y";
          d.side.kick((c && Math.sign(t.at[f] - F(c.cell)[f]) || 1) * 11);
        }
        break;
      }
      case "tackle": {
        const c = t.ball ? O.carrier : O.tackle, d = r(t.by), f = n(t.id);
        this.knock(c), this.splash(t.at, d ? F(d.cell) : t.at, c.drops, t.team === 0), d?.squash.kick(6), f && this.bodies.delete(f.id), this.earn(t.team, b.bounty, t.at);
        break;
      }
      case "pass":
        this.flights.push({ what: "ball", team: t.team, pod: t.pod, from: t.from, to: () => this.carried(n(t.to)) ?? t.from, born: i, ms: g(b.flight) / X * 1e3, high: 1.1, done: () => n(t.to)?.squash.kick(7) });
        break;
      case "turnover": {
        this.knock(O.turnover), this.pop(t.at, t.counter ? "Turnover" : `Turnover +${b.turnover}`, 1.1), t.counter ? this.lost = t.at : (this.lay(t.at, 700), this.earn(t.team, b.turnover, t.at));
        break;
      }
      case "punt": {
        const c = n(t.id);
        this.knock(O.punt), this.splash(t.from, t.to, O.punt.drops, !!c?.team);
        const d = r(t.by);
        d && (d.at = t.from, d.out.x = 1, d.out.v = 0), c && (c.fly = { from: this.where(c) ?? t.from, born: i, ms: b.punted * 1e3 }, c.from = c.to = t.to, c.slosh = 1, this.light(c));
        break;
      }
      case "kick":
        r(t.by)?.squash.kick(-9);
        const l = o.at(t.from.x, t.from.y), [a, h] = Te(t.team);
        this.flights.push({ what: "ball", team: t.team, pod: 0, from: o.hit(l.x + a * o.c, l.y + h * o.c), to: () => t.to, born: i, ms: b.kicked * 1e3, high: 2 });
        break;
      case "landed":
        this.knock(O.landed), this.rings.push({ at: t.at, r: M.kicker.splash, born: i });
        for (const c of this.bodies.values()) c.team !== t.team && !c.gone && Math.hypot(c.to.x - t.at.x, c.to.y - t.at.y) <= M.kicker.splash && (c.squash.kick(8), c.slosh = 1, this.light(c));
        break;
      case "push": {
        this.knock(O.scrum);
        const [c, d] = t.pods.map((u) => s.pods.find((m) => m.id === u)), f = (u) => u?.runners.reduce((m, x) => m + x.stamina, 0) ?? 0, y = Math.sign(f(c) - f(d)), w = b.push * 1e3;
        this.pop(t.at, "Scrum", 0.5, y ? w : w * 2), this.scrums.push({ pods: t.pods, from: i, until: i + w, way: c && d ? y * (c.team ? -1 : 1) : 0 });
        for (const u of this.bodies.values()) t.pods.includes(u.pod) && (u.side.to = u.side.v = 0);
        break;
      }
      case "pushed":
        if (t.weaker.length > 1)
          for (const c of this.scrums) c.pods.includes(t.weaker[0]) && (c.until = i + b.push * 1e3);
        for (const c of this.bodies.values()) t.weaker.includes(c.pod) && (c.squash.kick(12), c.slosh = 1);
        break;
      case "try": {
        this.knock(O.try), this.clock.wait(1).then(() => this.splash(t.at, { x: t.at.x + (t.team ? 3 : -3), y: t.at.y }, O.try.drops, t.team === 1, 1.5)), this.flights = this.flights.filter((d) => d.what === "cheer");
        const c = t.team ? 0 : 1;
        this.earn(c, Math.round(b.restart * s.sides[c].crowd), t.at), this.lay({ x: t.at.x + (t.team ? -0.2 : 0.2), y: t.at.y + 0.24 }, 2200), this.fans[t.team].hop = i, this.fans[t.team].hops = 4, this.stamp(this.tries[t.team], `${t.points[0]} to ${t.points[1]}`, 2500, () => o.at(22 / 2, 12 / 2), 96);
        break;
      }
    }
  }
  /** Leave the ball on the grass for a while. */
  lay(t, s) {
    this.flights.push({ what: "ball", team: 0, pod: 0, from: t, to: () => t, born: this.clock.now, ms: s, high: 0 });
  }
  /** White for a moment, and never again until well after the last. */
  light(t) {
    this.clock.now > t.lit + 340 && (t.lit = this.clock.now + 60);
  }
  /** Choose the way a runner steps aside: across the way it is going, and kept until it is back in line. */
  turnAside(t) {
    Math.abs(t.side.x) < 0.05 && (t.aside = t.dir.x ? { x: 0, y: 1 } : { x: 1, y: 0 });
  }
  pushing(t) {
    return this.scrums.some((s) => s.pods.includes(t) && this.clock.now < s.until + 50);
  }
  pay(t, s, o) {
    const i = this.fans[t], n = Math.min(b.stand, s);
    i.hop = this.clock.now, i.hops = 1, this.toss(t, o, [{ x: t ? 22 + z / 2 : -z / 2, y: 0.2 }, ...Array.from({ length: n }, (r, l) => Q(t, l))]);
  }
  /** Cheers won on the grass: a drop for every three. */
  earn(t, s, o) {
    this.toss(t, s, Array(Math.ceil(s / 3)).fill(o));
  }
  /** Send cheers to the total, which counts them when the first drop lands. */
  toss(t, s, o) {
    if (!this.purse[t] || this.look.calm) {
      this.banked(t, s);
      return;
    }
    this.owed[t] += s, o.forEach((i, n) => {
      const r = this.layout.at(i.x, i.y);
      this.flights.push({ what: "cheer", team: t, pod: 0, from: r, to: () => this.purse[t] ?? r, born: this.clock.now + 120 + n * 26, ms: 560 + n % 3 * 60, high: 0, done: n ? void 0 : () => {
        this.owed[t] -= s, this.banked(t, s);
      } });
    });
  }
  knock(t) {
    this.look.shake && !this.look.calm && (this.trauma = Math.min(1, Math.max(t.trauma, this.trauma + t.trauma * 0.12))), t.stop && (this.clock.freeze(this.look.calm ? t.stop / 2 : t.stop), this.held = !0);
  }
  /** Throw drops away from a blow. They fly, land, run together and dry up. */
  splash(t, s, o, i, n = 1) {
    const { c: r } = this.layout, l = this.layout.at(t.x, t.y), a = this.layout.at(s.x, s.y), h = Math.hypot(l.x - a.x, l.y - a.y) < 1, c = Math.atan2(l.y - a.y, l.x - a.x);
    for (let d = 0; d < Math.round(o * (this.look.calm ? 0.35 : 1)); d++) {
      const f = h ? Math.random() * 6.3 : c + (Math.random() - 0.5) * (d % 3 ? 2.2 : 5.6), y = r * (2 + Math.random() * 8) * n;
      this.drops.push({
        x: l.x + (Math.random() - 0.5) * r * 0.4,
        y: l.y + (Math.random() - 0.5) * r * 0.4,
        vx: Math.cos(f) * y,
        vy: Math.sin(f) * y,
        r: r * (0.05 + Math.random() ** 2 * 0.13) * (n > 1 ? 1.5 : 1),
        air: 110 + Math.random() * 230 * n,
        life: 420 + Math.random() * 620,
        ink: i
      });
    }
    this.most.drops = Math.max(this.most.drops, this.drops.length);
  }
  /** A word that rises from a spot, clear of the runners there: over them, or under them at the top of the pitch, and beside them on an upright one. */
  pop(t, s, o = 0.5, i = 950) {
    const { layout: n, ctx: r } = this, { c: l } = n, a = n.at(t.x, t.y), h = Math.max(15, Math.min(22, l * 0.42));
    if (n.wide) a.y += a.y - l * o - J - h * 0.5 < n.y ? l * 0.8 + J : -l * o;
    else {
      this.font(h, 700);
      const c = r.measureText(s).width, d = c / 2 + l * 0.8;
      a.x += a.x + d + c / 2 > this.w ? -d : d;
    }
    this.popups.push({ at: a, text: s, size: h, born: this.ui, ms: i });
  }
  stamp(t, s = "", o = 1100, i = () => this.layout.at(22 / 2, 12 / 2), n = 56) {
    this.stamps = [{ text: t, sub: s, born: this.clock.now, ms: o, at: i, size: Math.max(24, Math.min(n, n * Math.min(this.w, this.h) / 560)) }];
  }
  // ── time ───────────────────────────────────────────────────
  /** Move everything that is only for show. Returns the match time that passed, none of it while the picture holds still. */
  step(t) {
    const s = this.clock.step(t), o = s / 1e3, i = this.clock.now;
    this.ui += t, this.held = !s;
    for (const n of this.posts.values()) {
      !n.down && this.ui - n.born >= gt && (n.down = !0, n.squash.kick(-9));
      for (const r of [n.size, n.squash]) r.step(t);
      n.gone && this.ui - n.gone > 260 && this.posts.delete(n.id);
    }
    for (const n of this.tees)
      n.row.step(t), n.pop.step(t);
    if (this.popups = this.popups.filter((n) => this.ui - n.born < n.ms), this.flashes = this.flashes.filter((n) => this.ui - n.born < 900), !s) return 0;
    this.trauma = Math.max(0, this.trauma - U.decay * o);
    for (const n of this.bodies.values()) {
      for (const r of [n.size, n.squash, n.side]) r.step(s);
      n.shown += (n.level - n.shown) * (1 - Math.exp(-s / 70)), n.slosh = n.held ? Math.max(n.slosh, 0.6) : n.slosh * Math.exp(-s / 260), n.fly && i - n.fly.born >= n.fly.ms && (n.fly = null, n.squash.kick(9)), n.gone && i - n.gone > 420 && this.bodies.delete(n.id);
    }
    for (const n of this.posts.values()) n.kind !== "kicker" && n.out.step(s);
    for (const n of this.fans) for (const r of n.size) r.step(s);
    return this.flights = this.flights.filter((n) => i - n.born < n.ms ? !0 : (n.done?.(), !1)), this.flow(s, o), this.stamps = this.stamps.filter((n) => i - n.born < n.ms), this.rings = this.rings.filter((n) => i - n.born < 380), this.scrums = this.scrums.filter((n) => i < n.until + xt), s;
  }
  flow(t, s) {
    const { c: o } = this.layout;
    for (const n of this.drops)
      n.air > 0 ? (n.air -= t, n.vx *= Math.exp(-t / 320), n.vy *= Math.exp(-t / 320), n.air <= 0 && (n.vx *= 0.06, n.vy *= 0.06, n.r *= 1.3)) : (n.life -= t, n.life < 380 && (n.r *= Math.exp(-t / 170))), n.x += n.vx * s, n.y += n.vy * s;
    const i = this.drops.filter((n) => n.air <= 0);
    for (let n = 0; n < i.length; n++) for (let r = n + 1; r < i.length; r++) {
      const l = i[n], a = i[r], h = a.x - l.x, c = a.y - l.y, d = Math.hypot(h, c) || 1;
      if (d > o * 0.5 || l.ink !== a.ink) continue;
      const f = o * 0.7 * s / d / 2;
      l.x += h * f, l.y += c * f, a.x -= h * f, a.y -= c * f;
    }
    this.drops = this.drops.filter((n) => n.r > 0.8 && n.life > 0);
  }
  get beat() {
    return this.look.calm ? 0 : this.clock.now;
  }
  /** Where a runner is on the pitch right now, with its step aside and any push. */
  where(t) {
    if (!t) return null;
    if (t.fly) return W(t.fly.from, t.to, I(Math.min(1, (this.clock.now - t.fly.born) / t.fly.ms)));
    const s = W(t.from, t.to, this.part), o = this.scrums.find((r) => r.pods.includes(t.pod)), i = this.clock.now, n = o ? o.way * We * (i < o.until ? dt((i - o.from) / (o.until - o.from)) : 1 - I(Math.min(1, (i - o.until) / xt))) : 0;
    return { x: s.x + t.aside.x * t.side.x + n, y: s.y + t.aside.y * t.side.x };
  }
  /** The way a runner faces on the screen. */
  facing(t) {
    return this.layout.wide ? t.dir : { x: t.dir.y, y: -t.dir.x };
  }
  /** The spot under a runner's arm, where a pass is caught. */
  carried(t) {
    const s = this.where(t), o = this.layout;
    if (!s || !t) return null;
    const i = o.at(s.x, s.y), [n, r] = Gt(t.kind, this.facing(t), this.arm(t));
    return o.hit(i.x + n * o.c, i.y + r * o.c);
  }
  /** Which arm the ball is under: 1 for the near one, crossing to -1 as a runner steps that way round somebody. */
  arm(t) {
    const s = t.side.x * (t.aside.x && !this.layout.wide ? -1 : 1);
    return s < 0 ? Math.max(-1, 1 + 2 * s / bt) : 1;
  }
  draw(t, s = 0) {
    const { ctx: o, layout: i, scale: n } = this;
    if (this.part = s, this.dyed !== k.id && (this.dyed = k.id, this.paint()), o.setTransform(1, 0, 0, 1, 0, 0), o.clearRect(0, 0, this.canvas.width, this.canvas.height), o.setTransform(n, 0, 0, n, 0, 0), o.lineJoin = o.lineCap = "round", this.trauma > 0 && !this.held) {
      const l = this.trauma ** 2, a = this.clock.now / 34, h = Math.min(1, i.c / 48), c = i.at(22 / 2, 12 / 2), d = (w) => Math.sin(a * w) * 0.6 + Math.sin(a * w * 1.9 + w) * 0.4, f = U.x * l * d(1) * h, y = U.y * l * d(1.3) * h;
      this.most.shake = Math.max(this.most.shake, Math.hypot(f, y)), o.translate(c.x + f, c.y + y), o.rotate(U.roll * l * d(0.8) * Math.PI / 180), o.translate(-c.x, -c.y);
    }
    o.drawImage(this.grass, 0, 0, this.w, this.h), this.drawSeats();
    for (const l of [0, 1]) this.drawGround(l);
    this.under?.(o, i);
    for (const l of [0, 1]) this.drawLanes(l);
    for (const l of [0, 1]) this.drawLine(l);
    for (const l of [0, 1]) this.drawTee(t, l);
    this.drawRings();
    const r = this.drawPlayers();
    this.drawFans();
    for (const l of [0, 1]) this.drawHand(l);
    this.liquid?.paint(o, this.balls(), 1.5), r.forEach((l) => l());
    for (const l of this.flights) l.what === "ball" && this.clock.now >= l.born && this.drawFlight(l);
    for (const l of this.popups) this.drawPopup(l);
    for (const l of [0, 1]) this.drawBubble(l);
    if (!this.clock.paused) for (const l of this.stamps) this.drawStamp(l);
  }
  /** The grass and its painted lines, drawn once and kept. A cell is 5 metres, so every line is where rugby puts it. */
  paint() {
    const { layout: t, scale: s } = this, { c: o } = t, i = this.grass.getContext("2d");
    i.setTransform(s, 0, 0, s, 0, 0), i.clearRect(0, 0, this.w, this.h);
    const n = t.box(0, 0, 22, 12), r = Math.min(13, o * 0.3), l = Math.max(1.5, o * 0.045);
    i.save(), i.beginPath(), i.roundRect(n.x, n.y, n.w, n.h, r), i.clip();
    const a = (d, f) => {
      const y = t.box(d, 0, f, 12);
      i.fillRect(y.x, y.y, y.w, y.h);
    };
    for (const d of [0, 1])
      i.fillStyle = k.pitch[d], a(d ? 22 / 2 : 0, 22 / 2);
    i.fillStyle = `${k.chalk}22`;
    for (let d = 1; d < 21; d += 4) a(d, 2);
    i.strokeStyle = k.chalk, i.lineWidth = l;
    for (const d of [0, 1]) {
      const f = t.box(d ? 21 : 0, 0, 1, 12), y = o * 0.42;
      i.save(), i.beginPath(), i.rect(f.x, f.y, f.w, f.h), i.clip(), i.globalAlpha = 0.6, i.beginPath();
      for (let w = -f.h; w < f.w + f.h; w += y)
        i.moveTo(f.x + w, f.y + f.h), i.lineTo(f.x + w + f.h, f.y);
      i.stroke(), i.restore();
    }
    const h = (d, f, y = []) => {
      const w = t.at(d, 0), u = t.at(d, 12);
      i.setLineDash(y.map((m) => m * o)), i.lineWidth = f, i.beginPath(), i.moveTo(w.x, w.y), i.lineTo(u.x, u.y), i.stroke();
    }, c = 1 / 5;
    for (const d of [1, 21]) h(d, l * 1.8);
    for (const d of [1 + 22 * c, 21 - 22 * c, 22 / 2]) h(d, l);
    for (const d of [22 / 2 - 10 * c, 22 / 2 + 10 * c]) h(d, l, [0.36, 0.24]);
    i.setLineDash([]), i.restore(), i.strokeStyle = i.fillStyle = k.chalk, i.lineWidth = l * 1.6;
    for (const d of [1, 21]) {
      const [f, y] = [-1, 1].map((w) => t.at(d, 6 + w * 2.8 * c));
      i.beginPath(), i.moveTo(f.x, f.y), i.lineTo(y.x, y.y), i.stroke();
      for (const w of [f, y])
        i.beginPath(), i.arc(w.x, w.y, o * 0.1, 0, 7), i.fill();
    }
    i.beginPath(), i.roundRect(n.x, n.y, n.w, n.h, r), i.strokeStyle = k.line, i.lineWidth = 1.5, i.stroke();
  }
  drawSeats() {
    const { ctx: t, layout: s } = this;
    t.strokeStyle = k.text, t.lineWidth = 1.5, t.globalAlpha = 0.35;
    for (const o of [0, 1]) for (let i = 0; i < b.stand; i++) {
      if (this.fans[o].size[i].x > 0.9) continue;
      const n = Q(o, i), r = s.at(n.x, n.y);
      t.beginPath(), t.arc(r.x, r.y, s.c * 0.24, 0, 7), t.stroke();
    }
    t.globalAlpha = 1;
  }
  drawFans() {
    const { ctx: t, layout: s } = this, { c: o } = s;
    for (const i of [0, 1]) {
      const n = this.fans[i], r = s.ahead(i);
      for (let l = 0; l < b.stand; l++) {
        const a = n.size[l].x;
        if (a < 0.05) continue;
        const h = (this.clock.now - n.hop - l * 24) / 380, c = h > 0 && h < n.hops ? Math.abs(Math.sin(h * Math.PI)) : 0, d = Q(i, l), f = s.at(d.x, d.y);
        De(t, i, f.x, f.y - (this.look.calm ? 0 : c * o * 0.34), o * a, r);
      }
    }
  }
  /** Your half, ruled into cells, while you have a defender in hand. */
  drawGround(t) {
    const { ctx: s, layout: o } = this, i = this.hands[t];
    if (!i.kind) return;
    const n = t ? 13 : 1, r = o.box(n, 0, 8, 12);
    if (s.fillStyle = `${k.chalk}55`, s.fillRect(r.x, r.y, r.w, r.h), i.at >= 0 && i.by !== "mouse" && V(t, i.at)) {
      s.fillStyle = `${k.accent[1]}4D`;
      for (const l of [o.box(n, S(i.at), 8, 1), o.box(A(i.at), 0, 1, 12)]) s.fillRect(l.x, l.y, l.w, l.h);
    }
    s.strokeStyle = `${k.line}38`, s.lineWidth = 1, s.beginPath();
    for (let l = 0; l <= 8; l++) {
      const a = o.at(n + l, 0), h = o.at(n + l, 12);
      s.moveTo(a.x, a.y), s.lineTo(h.x, h.y);
    }
    for (let l = 0; l <= 12; l++) {
      const a = o.at(n, l), h = o.at(n + 8, l);
      s.moveTo(a.x, a.y), s.lineTo(h.x, h.y);
    }
    s.stroke(), s.strokeStyle = `${k.line}8C`, s.lineWidth = Math.max(1.5, o.c * 0.05), s.beginPath();
    for (const l of i.blocked) if (l !== i.built) {
      const a = o.at(A(l) + 0.5, S(l) + 0.5), h = o.c * 0.14;
      s.moveTo(a.x - h, a.y - h), s.lineTo(a.x + h, a.y + h), s.moveTo(a.x + h, a.y - h), s.lineTo(a.x - h, a.y + h);
    }
    s.stroke();
  }
  /** The corners of a route in pixels. */
  bends(t, s) {
    const o = t.map((i) => this.layout.at(A(i) + 0.5, S(i) + 0.5 + this.lanes[s]));
    return o.filter((i, n) => !n || n === o.length - 1 || Math.abs((i.x - o[n - 1].x) * (o[n + 1].y - i.y) - (i.y - o[n - 1].y) * (o[n + 1].x - i.x)) > 0.01);
  }
  trace(t, s = 1) {
    const { ctx: o } = this, i = this.layout.c * 0.3;
    let n = s * t.reduce((r, l, a) => r + (a ? Math.hypot(l.x - t[a - 1].x, l.y - t[a - 1].y) : 0), 0);
    if (o.beginPath(), !(t.length < 2)) {
      o.moveTo(t[0].x, t[0].y);
      for (let r = 1; r < t.length; r++) {
        const l = t[r - 1], a = t[r], h = Math.hypot(a.x - l.x, a.y - l.y) || 1;
        if (n < h) {
          o.lineTo(l.x + (a.x - l.x) * n / h, l.y + (a.y - l.y) * n / h);
          return;
        }
        n -= h, r < t.length - 1 ? o.arcTo(a.x, a.y, t[r + 1].x, t[r + 1].y, i) : o.lineTo(a.x, a.y);
      }
    }
  }
  /** A team's way to the try line: chalk, dashed, moving the way its runners will. Away's dashes are short, so the two differ by more than colour. */
  drawLine(t) {
    const { ctx: s, layout: o } = this, { c: i } = o, n = this.lines[t], r = this.ui - n.born, l = this.ui - n.lit < 900, a = (c, d, f = 1) => {
      if (c.length < 2 || d <= 0) return;
      const y = this.bends(c, t);
      s.globalAlpha = d, s.setLineDash(qe[t].map((w) => w * i)), s.lineDashOffset = -(this.beat / 1e3) * i * 0.8;
      for (const [w, u] of [[k.chalk, 0.2], [D(t)[1], 0.095]])
        this.trace(y, f), s.strokeStyle = w, s.lineWidth = i * u * (l ? 1.6 : 1), s.stroke();
      s.setLineDash([]), s.globalAlpha = 1;
    }, h = this.hands[t ? 0 : 1].detour;
    a(n.was, this.look.calm ? 0 : 1 - r / 260), a(n.now, h ? 0.3 : 1, this.look.calm ? 1 : dt(Math.min(1, r / 520))), h && (a(h, 1), n.seen = h.join());
  }
  /** A new lane has been picked: its spot pops and the lane lights up. */
  aim(t) {
    this.look.calm || this.tees[t].pop.kick(6), this.aimed[t] = this.ui;
  }
  /** Where runners can start: a button for each lane along the try line, and light down the one in use. */
  drawLanes(t) {
    if (!this.people.includes(t)) return;
    const { ctx: s, layout: o } = this, { c: i } = o, n = this.tees[t].row.x, r = (u, m) => o.at(t ? 22 - u : u, m), l = o.ahead(t), a = Math.max(this.pull[t] ? 1 : 0, 1 - (this.ui - this.aimed[t]) / 700), h = 8, c = r(1, n), d = r(1 + h, n), f = (this.touch ? 0.4 : 0) + 0.45 * Math.max(0, a);
    if (f > 0) {
      const u = s.createLinearGradient(c.x, c.y, o.wide ? d.x : c.x, o.wide ? c.y : d.y), m = o.box(t ? 21 - h : 1, n, h, 1);
      u.addColorStop(0, `${k.light}FF`), u.addColorStop(1, `${k.light}00`), s.globalAlpha = f, s.fillStyle = u, s.fillRect(m.x, m.y, m.w, m.h), s.globalAlpha = 1;
    }
    if (!this.touch) return;
    const y = i * 0.8, w = i * 0.17;
    for (let u = 0; u < 12; u++) {
      if (Math.abs(u - n) < 0.6) continue;
      const m = r(0.5, u + 0.5);
      s.beginPath(), s.roundRect(m.x - y / 2, m.y - y / 2, y, y, i * 0.09), s.fillStyle = k.glass, s.fill(), s.strokeStyle = k.line, s.lineWidth = Math.max(1, i * 0.03), s.stroke(), s.beginPath(), s.moveTo(m.x + l.x * w * 1.1, m.y + l.y * w * 1.1);
      for (const x of [-1, 1]) s.lineTo(m.x - l.x * w * 0.8 + l.y * x * w, m.y - l.y * w * 0.8 + l.x * x * w);
      s.closePath(), s.fillStyle = D(t)[1], s.fill();
    }
  }
  /** The kick-off spot: a ball on its tee, on a tab that slides along the line. */
  drawTee(t, s) {
    const { ctx: o, layout: i } = this, { c: n } = i, r = this.tees[s], l = t.sides[s], a = i.at(s ? 22 - 0.5 : 0.5, r.row.x + 0.5), h = 1 + r.pop.x * 0.6, c = n * (this.touch && this.people.includes(s) ? 0.98 : 0.76) * h, f = [...this.bodies.values()].some((u) => u.team === s && u.ball && (u.to.x <= 0 || u.to.x >= 22)) || t.phase !== "play" || t.tick - l.sent >= g(b.sendGap) && !t.hooter;
    if (o.beginPath(), o.roundRect(a.x - c / 2, a.y - c / 2, c, c, n * 0.09), o.fillStyle = D(s)[1], o.fill(), o.strokeStyle = k.line, o.lineWidth = Math.max(1.5, n * 0.045), o.stroke(), f) H(o, a.x, a.y, n, i.wide ? 0 : -Math.PI / 2, 1.15);
    else {
      const u = Math.min(1, (t.tick - l.sent) / g(b.sendGap)), m = n * 0.1;
      o.fillStyle = `${k.light}B3`, o.fillRect(a.x - c / 2 + m, a.y + c / 2 - m - (c - m * 2) * u, c - m * 2, (c - m * 2) * u);
    }
    const y = this.pull[s], w = i.ahead(s);
    if (y) {
      o.globalAlpha = 0.75;
      for (const u of [0, 1, 2]) {
        const m = i.at(s ? 20.4 - u * 0.8 : 1.6 + u * 0.8, r.row.x + 0.5);
        yt(o, y, s, m.x, m.y, n, { ahead: w, level: 0.8, ball: u === 1 });
      }
      o.globalAlpha = 1;
    }
    if (!(this.touch || !this.people.includes(s) || this.hands[s].kind)) {
      o.fillStyle = k.line;
      for (const u of [-1, 1]) {
        const m = i.at(s ? 21.5 : 0.5, r.row.x + 0.5 + u * 0.6), x = n * 0.13;
        o.beginPath();
        for (const [E, v] of [[-1, 0], [1, 0], [0, 1.1]]) i.wide ? o.lineTo(m.x + E * x, m.y + v * u * x) : o.lineTo(m.x + v * u * x, m.y + E * x);
        o.closePath(), o.fill();
      }
    }
  }
  drawRings() {
    const { ctx: t, layout: s } = this;
    for (const o of this.rings) {
      const i = (this.clock.now - o.born) / 380, n = s.at(o.at.x, o.at.y);
      t.globalAlpha = 1 - i, t.beginPath(), t.arc(n.x, n.y, s.c * o.r * I(i), 0, 7), t.strokeStyle = k.line, t.lineWidth = s.c * 0.09 * (1 - i) + 1, t.stroke(), t.globalAlpha = 1;
    }
    for (const o of this.flashes) {
      const i = (this.ui - o.born) / 900, n = s.box(A(o.cell), S(o.cell), 1, 1);
      t.globalAlpha = this.look.flash && !this.look.calm ? 0.35 + 0.65 * Math.abs(Math.cos(i * Math.PI * 2)) : 1, t.fillStyle = k.accent[1], t.beginPath(), t.roundRect(n.x + 1, n.y + 1, n.w - 2, n.h - 2, s.c * 0.08), t.fill(), t.strokeStyle = k.line, t.lineWidth = 2.5, t.stroke(), t.globalAlpha = 1;
    }
  }
  /** Returns what goes over everything else: arms and the ball. */
  drawPlayers() {
    const { ctx: t, layout: s } = this, { c: o } = s, i = this.clock.now, n = [], r = [], l = (h) => !this.look.calm && (i + h * 17) % 4300 < 110, a = s.box(0, -1, 22, 14);
    for (const h of this.posts.values()) {
      const c = F(h.cell), d = s.at(c.x, c.y), f = h.holds ? this.bodies.get(h.holds) : void 0, y = this.where(f), w = y ? s.at(y.x, y.y) : null;
      y && (h.at = y);
      const u = h.at ? Math.max(0, h.out.x) * (h.kind === "tackler" ? 0.38 : h.kind === "punter" ? 0.5 : 0) : 0, m = h.at ? W(c, h.at, u) : c, x = s.at(m.x, m.y), E = this.look.calm ? 0 : 1 - ge(Math.min(1, (this.ui - h.born) / gt)), v = w ?? (h.kind === "punter" && h.at && h.out.x > 0.05 ? s.at(h.at.x, h.at.y) : null), R = !!v && (v.x - x.x) * (h.team ? -1 : 1) < -o * 0.2;
      w && r.push(() => Pe(t, h.team, x, W(x, w, Math.min(1, Math.max(h.out.x, o * 0.55 / Math.hypot(w.x - x.x, w.y - x.y)))), o)), n.push({ y: x.y, draw: () => {
        t.globalAlpha = Math.min(1, Math.max(0, h.size.x)), this.shade((d.x + x.x) / 2, (d.y + x.y) / 2 + o * 0.4, o * 0.36), kt(t, h.kind, h.team, x.x, x.y - E * o * 0.9, o * Math.max(0.05, h.size.x), { squash: this.look.calm ? 0 : h.squash.x, out: Math.max(0, Math.min(1.2, h.out.x)), shut: l(h.seed), lit: this.look.flash && i < h.lit, back: R, busy: !!w }), t.globalAlpha = 1;
      } });
    }
    for (const h of this.bodies.values()) {
      const c = this.where(h), d = h.gone ? Math.max(0, 1 - (i - h.gone) / 420) : 1, f = s.at(c.x, c.y), y = h.fly ? Math.min(1, (i - h.fly.born) / h.fly.ms) : 0, w = h.fly ? Math.sin(y * Math.PI) * o * 1.1 : 0, u = Math.abs(h.to.x - h.from.x) + Math.abs(h.to.y - h.from.y) > 1e-3, m = u && !this.look.calm && !h.fly ? Math.abs(Math.sin((c.x + c.y) * 3.6 + h.seed)) * o * 0.07 : 0, x = this.pushing(h.pod), E = (h.held || x) && !this.look.calm ? Math.sin(i / 24 + h.seed) * o * 0.02 : 0, v = this.facing(h), R = f.x + E, Y = f.y, Kt = h.ball && this.flights.some((lt) => lt.what === "ball" && lt.pod === h.pod);
      n.push({ y: f.y + 0.1, draw: () => {
        t.save(), t.beginPath(), t.rect(a.x, a.y, a.w, a.h), t.clip(), t.globalAlpha = d * Math.min(1, Math.max(0, h.size.x * 1.5)), this.shade(R, Y + o * 0.4, o * (0.34 - w / o * 0.08)), yt(t, h.kind, h.team, R, Y - w - m, o * 0.96 * Math.max(0.05, h.size.x), {
          ahead: v,
          level: h.shown,
          slosh: this.look.calm ? 0 : Math.min(1, h.slosh + (u ? 0.12 : 0)),
          now: this.beat + h.seed,
          squash: this.look.calm ? 0 : h.squash.x + (x ? 0.12 : 0),
          lit: this.look.flash && i < h.lit,
          shut: l(h.seed),
          spin: h.fly && !this.look.calm ? y * Math.PI * 2 * (h.team ? 1 : -1) : 0
        }), t.restore();
      } }), h.ball && !Kt && c.x > 0 && c.x < 22 && r.push(() => jt(t, h.kind, R, Y - w - m, o, v, this.arm(h)));
    }
    return n.sort((h, c) => h.y - c.y).forEach((h) => h.draw()), r;
  }
  shade(t, s, o) {
    const { ctx: i } = this;
    i.beginPath(), i.ellipse(t, s, Math.max(1, o), Math.max(1, o * 0.3), 0, 0, 7), i.fillStyle = `${k.dark}2B`, i.fill();
  }
  /** The defender in your hand, over the cell it would go in, and the reach of one you have picked out. */
  drawHand(t) {
    const { ctx: s, layout: o } = this, { c: i } = o, n = this.hands[t], r = (c, d) => {
      if (!d) return;
      const f = o.at(A(c) + 0.5, S(c) + 0.5);
      s.beginPath(), s.arc(f.x, f.y, d * i, 0, 7), s.fillStyle = `${k.chalk}4D`, s.fill(), s.setLineDash([6, 5]), s.strokeStyle = k.line, s.lineWidth = 2, s.stroke(), s.setLineDash([]);
    }, l = (c) => {
      const d = o.box(A(c), S(c), 1, 1);
      s.beginPath(), s.roundRect(d.x, d.y, d.w, d.h, i * 0.1), s.strokeStyle = k.line, s.lineWidth = 3, s.stroke();
    };
    if (n.sell >= 0) {
      const c = [...this.posts.values()].find((d) => d.cell === n.sell && !d.gone);
      c && (r(n.sell, M[c.kind].reach), l(n.sell));
    }
    if (!n.kind || n.at < 0 || n.at === n.built) return;
    const a = [...this.posts.values()].find((c) => c.team === t && c.cell === n.at && !c.gone);
    if (a) {
      r(n.at, M[a.kind].reach), l(n.at);
      return;
    }
    const h = o.at(A(n.at) + 0.5, S(n.at) + 0.5);
    (!n.why || n.why === "cheers") && r(n.at, M[n.kind].reach), s.globalAlpha = n.why ? 0.45 : 0.9, kt(s, n.kind, t, h.x, h.y, i, {}), s.globalAlpha = 1, l(n.at);
  }
  /** Words over a hand: the price, or why not. Clear of the finger that is pressing there. */
  drawBubble(t) {
    const { ctx: s, layout: o } = this, i = this.hands[t], n = i.kind ? i.at : i.sell;
    if (n < 0 || !i.say || n === i.built) return;
    const r = o.box(A(n), S(n), 1, 1), l = i.by === "touch" ? 46 : 8, a = 30;
    this.font(15);
    const h = s.measureText(i.say).width + 26, c = Math.max(h / 2 + 6, Math.min(this.w - h / 2 - 6, r.x + r.w / 2)), d = r.y - l - a / 2, f = d < a / 2 + 4 ? r.y + r.h + l + a / 2 : d, y = this.board && (this.clock.paused || i.by !== "touch") && !o.wide && !t ? Math.max(f, o.at(9, 0).y + a / 2 + 4) : f;
    this.chip(i.say, c, y, h, a, 1, !!i.why);
  }
  balls() {
    const { c: t } = this.layout, s = this.clock.now, o = this.drops.map((i) => i);
    for (const i of this.flights) {
      const n = (s - i.born) / i.ms;
      if (i.what !== "cheer" || n < 0) continue;
      const r = i.to(), l = n * n * (3 - 2 * n), a = W(i.from, r, l);
      o.push({ x: a.x, y: a.y - Math.sin(l * Math.PI) * 26, r: Math.max(4, t * 0.13) * (1 - 0.35 * n), ink: i.team === 1 });
    }
    return o;
  }
  /** A pass or a kick: up and over, end over end, with its shadow on the grass. */
  drawFlight(t) {
    const { layout: s } = this, { c: o } = s, i = Math.min(1, (this.clock.now - t.born) / t.ms), n = W(t.from, t.to(), i), r = s.at(n.x, n.y), l = Math.sin(i * Math.PI) * t.high;
    this.ctx.globalAlpha = t.high ? 1 : Math.min(1, t.ms * (1 - i) / 150), this.shade(r.x, r.y + o * 0.3, o * 0.2), H(this.ctx, r.x, r.y - l * o, o, this.look.calm || !t.high ? 0 : i * Math.PI * (t.high > 1.5 ? 4 : 2), 1.15 + l * 0.2), this.ctx.globalAlpha = 1;
  }
  // ── words ──────────────────────────────────────────────────
  font(t, s = 600) {
    this.ctx.font = `${s} ${t}px Geist, system-ui, sans-serif`;
  }
  /** A small raised label. */
  chip(t, s, o, i, n, r = 1, l = !1) {
    const { ctx: a } = this;
    a.save(), a.translate(s, o), a.scale(r, r), a.beginPath(), a.roundRect(-i / 2, -n / 2, i, n, n / 2), a.fillStyle = l ? k.text : k.page, a.fill(), a.strokeStyle = l ? k.page : k.text, a.lineWidth = 1.5, a.stroke(), a.fillStyle = l ? k.page : k.text, a.textAlign = "center", a.textBaseline = "middle", a.fillText(t, 0, n * 0.04), a.restore();
  }
  drawPopup(t) {
    const { ctx: s } = this, o = (this.ui - t.born) / t.ms, i = this.look.calm ? 1 : o < 0.16 ? ft(o / 0.16) : 1;
    s.save(), s.globalAlpha = o > 0.7 ? 1 - (o - 0.7) / 0.3 : 1, this.font(t.size, 700);
    const n = s.measureText(t.text).width / 2 + 8;
    s.translate(Math.max(n, Math.min(this.w - n, t.at.x)), Math.max(t.size, t.at.y - (this.look.calm ? 10 : 6 + (J - 6) * I(o)))), s.scale(i, i), s.textAlign = "center", s.textBaseline = "middle", s.lineWidth = 6, s.strokeStyle = k.page, s.strokeText(t.text, 0, 0), s.fillStyle = k.text, s.fillText(t.text, 0, 0), s.restore();
  }
  drawStamp(t) {
    const { ctx: s } = this, o = this.clock.now - t.born, i = t.ms - o, n = t.at(), r = this.look.calm ? 1 : o < 220 ? 1.7 - 0.7 * ft(Math.min(1, o / 220)) : 1;
    s.save(), s.globalAlpha = Math.max(0, Math.min(1, o / 90, i / 160));
    const l = Math.max(15, t.size * 0.36);
    this.font(t.size);
    let a = s.measureText(t.text).width;
    this.font(l, 500), t.sub && (a = Math.max(a, s.measureText(t.sub).width));
    const h = t.size * 1.4 + (t.sub ? l * 1.5 : 0), c = Math.min(this.w / 2, a / 2 + 34);
    s.translate(Math.max(c, Math.min(this.w - c, n.x)), n.y), s.scale(r, r), s.beginPath(), s.roundRect(-a / 2 - 28, -h / 2, a + 56, h, 17), s.fillStyle = k.page, s.fill(), s.strokeStyle = k.text, s.lineWidth = 1.5, s.stroke(), s.textAlign = "center", s.textBaseline = "middle", s.fillStyle = k.text, this.font(t.size), s.fillText(t.text, 0, t.sub ? -l * 0.68 : t.size * 0.04), t.sub && (this.font(l, 500), s.fillStyle = k.mute, s.fillText(t.sub, 0, t.size * 0.58)), s.restore();
  }
}
const Ht = 2, _e = 20, is = (e, t, s) => ({ team: e, style: t, seed: s | 0, wait: 1, moved: -g(Ht) });
function P(e) {
  e.seed = e.seed + 1831565813 | 0;
  let t = Math.imul(e.seed ^ e.seed >>> 15, 1 | e.seed);
  return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const Vt = (e, t) => t[Math.floor(P(e) * t.length)];
function Mt(e, t) {
  const s = Object.entries(t);
  let o = P(e) * s.reduce((i, [, n]) => i + n, 0);
  return (s.find(([, i]) => (o -= i) <= 0) ?? s[s.length - 1])[0];
}
function Ie(e, t, s) {
  switch (s.do) {
    case "aim":
      return oe(e, t, s.row), [];
    case "send":
      return ne(e, t, s.kind);
    case "build":
      return ae(e, t, s.cell, s.kind);
    case "sell":
      return re(e, t, s.cell);
  }
}
function os(e, t) {
  if (e.phase === "over" || e.phase === "try" || --t.wait > 0) return [];
  t.wait = g(t.style.think);
  const s = ze(e, t);
  return s ? Ie(e, t.team, s) : [];
}
function ze(e, t) {
  const { team: s, style: o, plan: i } = t, n = e.sides[s];
  if (i) {
    const l = tt(e, s, i.kind);
    if (!l && e.tick >= i.at)
      return --i.left || (t.plan = void 0), { do: "send", kind: i.kind };
    l && l !== "busy" && (t.plan = void 0);
  }
  if (je(e, s)) {
    const l = t.want && t.want.defender !== "bag" && n.cheers >= M[t.want.defender].cost ? t.want.defender : "tackler", a = n.cheers >= M[l].cost ? Ft(e, t, l) : -1;
    if (a >= 0) return { do: "build", cell: a, kind: l };
  }
  if (t.plan) return null;
  const r = P(t) < o.careless;
  if ((!t.want || e.tick >= t.want.until) && (t.want = { runner: Mt(t, o.runners), defender: Mt(t, o.defenders), until: e.tick + g(_e) }), P(t) < o.nerve && e.phase === "play") {
    const l = t.want.runner;
    if (tt(e, s, l)) return null;
    const a = r ? Math.floor(P(t) * 12) : Ue(e, t);
    return a !== n.row && (t.moved = e.tick), t.want = void 0, t.plan = { kind: l, left: o.wave, at: t.moved + g(Ht) }, { do: "aim", row: a };
  }
  if (r || $e(e, s) < 0.75) {
    const l = t.want.defender;
    if (n.cheers < M[l].cost) return null;
    if (e.defenders.filter((h) => h.team === s).length >= b.most) return { do: "sell", cell: He(e, s) };
    const a = r ? Ge(e, t, l) : Ft(e, t, l);
    if (a >= 0)
      return t.want = void 0, { do: "build", cell: a, kind: l };
  }
  return null;
}
const vt = Array.from({ length: 22 * 12 }, (e, t) => t), rt = Object.fromEntries(Object.entries(M).map(([e, t]) => [e, vt.map((s) => vt.filter((o) => t.reach > 0 && C(F(s), F(o)) <= t.reach))])), Xt = (e, t, s) => ot(e.steps[t], t, B(_(t), s)), Z = Array.from({ length: 12 }, (e, t) => t);
function Zt(e, t) {
  const s = /* @__PURE__ */ new Map(), o = (r, l) => {
    for (const a of r) s.set(a, (s.get(a) ?? 0) + l);
  }, { rows: i, row: n } = e.sides[t];
  for (const r of Z) o(Xt(e, t, r), 1 + 2 * i.filter((l) => l === r).length + (r === n ? 2 : 0));
  for (const r of e.pods) if (r.team === t) for (const l of r.runners) o(ot(e.steps[t], t, l.cell, r.lean), 2);
  return s;
}
function Ne(e, t) {
  const s = e.defenders.filter((o) => o.team !== t && o.kind !== "bag");
  return Z.map((o) => {
    const i = new Set(Xt(e, t, o));
    return s.filter((n) => rt[n.kind][n.cell].some((r) => i.has(r))).length;
  });
}
function Ue(e, t) {
  const s = Ne(e, t.team).map((i, n) => i + t.style.middle * Math.abs(n - 5.5) * 0.4), o = Math.min(...s);
  return Vt(t, Z.filter((i) => s[i] <= o + 1));
}
const St = (e, t) => Z.reduce((s, o) => {
  const i = e[B(_(t), o)];
  return s + (i < 0 ? 99 : Math.min(i, 99));
}, 0) / 12;
function Ft(e, t, s) {
  const o = t.team, i = o ? 0 : 1, n = Zt(e, i), r = St(e.steps[i], i), l = e.defenders.filter((c) => c.team === o);
  let a = Yt(e, t).map((c) => {
    let d = s === "bag" ? n.get(c) ?? 0 : rt[s][c].reduce((f, y) => f + (y === c ? 0 : n.get(y) ?? 0), 0);
    if (s !== "bag")
      for (const f of l) C(F(f.cell), F(c)) < 2 && (d *= 0.7);
    return { at: c, s: d };
  }).filter((c) => c.s > 0).sort((c, d) => d.s - c.s);
  const h = (c) => {
    const d = Lt(e.walls[i], i, c);
    return d ? St(d, i) - r : 0;
  };
  if (s === "bag") a = a.slice(0, 12).map(({ at: c }) => ({ at: c, s: h(c) })).filter((c) => c.s > 0);
  else for (const c of a.slice(0, 10)) c.s += h(c.at) * 4;
  return a.sort((c, d) => d.s - c.s).find((c) => !at(e, o, c.at, s))?.at ?? -1;
}
function Yt(e, t) {
  const s = t.team, o = Math.floor(P(t) * 12), i = P(t) < 0.5 ? 1 : -1, n = new Set(e.defenders.map((l) => l.cell)), r = [];
  for (let l = 0; l < 12; l++) for (let a = 0; a < 22; a++) {
    const h = B(_(s) + a * it(s), ((o + l * i) % 12 + 12) % 12);
    V(s, h) && !n.has(h) && r.push(h);
  }
  return r;
}
function Ge(e, t, s) {
  const o = Yt(e, t);
  for (let i = 0; i < 12 && o.length; i++) {
    const n = Vt(t, o);
    if (!at(e, t.team, n, s)) return n;
  }
  return -1;
}
function je(e, t) {
  return e.pods.some((s) => {
    const o = s.runners.find((i) => i.id === s.ball);
    return s.team !== t && e.steps[s.team][o.cell] <= 22 / 2 && !e.defenders.some((i) => i.team === t && i.kind !== "bag" && C(o, F(i.cell)) <= M[i.kind].reach);
  });
}
function $e(e, t) {
  const s = new Set(e.defenders.filter((n) => n.team === t).flatMap((n) => rt[n.kind][n.cell]));
  let o = 0, i = 0;
  for (const [n, r] of Zt(e, t ? 0 : 1)) V(t, n) && (o += r, s.has(n) && (i += r));
  return o ? i / o : 1;
}
function He(e, t) {
  return e.defenders.filter((s) => s.team === t).reduce((s, o) => At(o) < At(s) ? o : s).cell;
}
const At = (e) => e.tackles + (e.kind === "bag" ? 0 : 5);
export {
  Qe as COACHES,
  Xe as COLS,
  M as DEFENDERS,
  Ke as DEFENDER_IDS,
  X as HZ,
  Ze as ROWS,
  b as RULES,
  T as RUNNERS,
  Je as RUNNER_IDS,
  ss as Scene,
  Ye as ZONE,
  C as apart,
  ae as build,
  at as buildBlock,
  B as cell,
  F as centre,
  os as coach,
  A as col,
  H as drawBall,
  jt as drawCarried,
  kt as drawDefender,
  De as drawFan,
  yt as drawRunner,
  j as flow,
  V as ground,
  he as income,
  Ie as make,
  is as newCoach,
  wt as newHand,
  ts as newMatch,
  Ct as next,
  nt as order,
  ot as route,
  S as row,
  Ne as rows,
  re as sell,
  ne as send,
  _ as start,
  es as step,
  k as theme,
  g as ticks,
  Lt as tryWall
};
