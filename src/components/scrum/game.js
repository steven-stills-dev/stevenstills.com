// SCRUM's rules, players and pitch, bundled from the game by scripts/scrum/build.ts. Change them there.
var Kt = Object.defineProperty;
var Jt = (e, t, i) => t in e ? Kt(e, t, { enumerable: !0, configurable: !0, writable: !0, value: i }) : e[t] = i;
var p = (e, t, i) => Jt(e, typeof t != "symbol" ? t + "" : t, i);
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
}, v = {
  bag: { name: "Tackle bag", cost: 10, line: "Blocks the way", reach: 0, power: 0, rate: 0, hold: 0, back: 0, splash: 0 },
  tackler: { name: "Tackler", cost: 45, line: "Grabs and holds", reach: 1.7, power: 42, rate: 0.5, hold: 0.7, back: 0, splash: 0 },
  punter: { name: "Punter", cost: 55, line: "Boots a runner back", reach: 1.6, power: 0, rate: 2, hold: 0, back: 2, splash: 0 },
  kicker: { name: "Kicker", cost: 65, line: "Kicks from far off", reach: 3, power: 22, rate: 2.6, hold: 0, back: 0, splash: 1.2 }
}, T = {
  winger: { name: "Winger", cost: 25, line: "Cheap and fast", speed: 2.4, stamina: 18, trick: "" },
  forward: { name: "Forward", cost: 50, line: "Slow, hard to stop", speed: 1.3, stamina: 110, trick: "" },
  flyhalf: { name: "Fly-half", cost: 50, line: "Sidesteps each tackler once", speed: 1.7, stamina: 52, trick: "sidestep" },
  number8: { name: "Number 8", cost: 70, line: "Breaks out of tackles", speed: 1.45, stamina: 75, trick: "break" }
}, Ke = Object.keys(v), Je = Object.keys(T), Qe = {
  sunday: { name: "Sunday League", line: "Plays for fun and leaves gaps", runners: { winger: 2, forward: 1, flyhalf: 1, number8: 1 }, defenders: { bag: 2, tackler: 2, punter: 1, kicker: 1 }, nerve: 0.4, middle: 0, think: 2.6, careless: 0.6, crowd: 0.55, wave: 1 },
  boot: { name: "The Boot", line: "Wingers out wide, kickers at the back", runners: { winger: 3, forward: 0.5, flyhalf: 3, number8: 0.5 }, defenders: { bag: 1, tackler: 3, punter: 1, kicker: 2 }, nerve: 0.6, middle: -0.3, think: 0.6, careless: 0.1, crowd: 1, wave: 3 },
  pack: { name: "The Pack", line: "Forwards up the middle, tacklers everywhere", runners: { winger: 1, forward: 3, flyhalf: 1, number8: 3 }, defenders: { bag: 1, tackler: 4, punter: 1.5, kicker: 1 }, nerve: 0.55, middle: 1, think: 0.6, careless: 0.1, crowd: 1, wave: 3 }
}, P = (e, t) => t * 22 + e, A = (e) => e % 22, M = (e) => Math.floor(e / 22), it = (e) => e ? -1 : 1, _ = (e) => e ? 21 : 0, At = (e) => e ? 0 : 21, Qt = (e, t) => e ? 21 - t : t, V = (e, t) => {
  const i = Qt(e, A(t));
  return i >= 1 && i <= 8;
}, ht = (e) => A(e) > 8 && A(e) < 13;
function Et(e) {
  const t = A(e), i = M(e), o = [];
  return t < 21 && o.push(e + 1), t > 0 && o.push(e - 1), i < 11 && o.push(e + 22), i > 0 && o.push(e - 22), o;
}
function j(e, t) {
  const i = new Int16Array(264).fill(-1), o = [];
  for (let s = 0; s < 12; s++) {
    const n = P(At(t), s);
    i[n] = 0, o.push(n);
  }
  for (let s = 0; s < o.length; s++) for (const n of Et(o[s]))
    e[n] || i[n] >= 0 || (i[n] = i[o[s]] + 1, o.push(n));
  return i;
}
const Rt = (e) => e < 12 / 2 ? 1 : -1;
function Ot(e, t, i, o) {
  let s = i, n = -1;
  for (const r of Et(i)) {
    if (e[r] < 0 || e[r] !== e[i] - 1) continue;
    const l = M(r) !== M(i) ? M(r) - M(i) === o ? 1 : 0 : r - i === it(t) ? 3 : 2;
    l > n && (s = r, n = l);
  }
  return s;
}
function ot(e, t, i, o = Rt(M(i))) {
  const s = [i];
  for (; e[s[s.length - 1]] > 0; ) s.push(Ot(e, t, s[s.length - 1], o));
  return s;
}
function Ct(e, t, i, o = []) {
  if (e[i]) return null;
  e[i] = 1;
  const s = j(e, t);
  return e[i] = 0, Array.from({ length: 12 }, (r, l) => P(_(t), l)).some((r) => s[r] >= 0) && o.every((r) => r !== i && s[r] >= 0) ? s : null;
}
const X = 30, m = (e) => Math.round(e * X), H = 4096, te = Object.fromEntries(Object.entries(T).map(([e, t]) => [e, Math.round(t.speed / X * H) / H])), ee = Math.round(b.gap * H) / H, F = (e) => ({ x: A(e) + 0.5, y: M(e) + 0.5 }), C = (e, t) => Math.hypot(e.x - t.x, e.y - t.y), se = [0, 1], L = (e) => e ? 0 : 1, nt = (e) => e.tick + e.first & 1 ? [1, 0] : [0, 1];
function ts(e = [1, 1], t = 0) {
  const i = (s) => ({
    cheers: Math.round(b.cheers * e[s]),
    row: 5,
    pods: 0,
    rows: [],
    sent: -1e6,
    countered: -1e6,
    tries: 0,
    points: 0,
    tackles: 0,
    turnovers: 0,
    crowd: e[s]
  }), o = [new Uint8Array(264), new Uint8Array(264)];
  return {
    tick: 0,
    phase: "ready",
    wait: m(b.ready),
    half: 1,
    clock: 0,
    extra: 0,
    hooter: !1,
    golden: !1,
    sides: [i(0), i(1)],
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
function ie(e, t, i) {
  e.sides[t].row = Math.max(0, Math.min(11, i));
}
function tt(e, t, i) {
  const o = e.sides[t];
  return e.phase !== "play" ? "wait" : e.hooter ? "hooter" : e.tick - o.sent < m(b.sendGap) ? "busy" : o.cheers < T[i].cost ? "cheers" : "";
}
function oe(e, t, i) {
  const o = tt(e, t, i), s = e.sides[t];
  return o ? [{ type: "refused", team: t, why: o }] : (s.cheers -= T[i].cost, s.sent = e.tick, s.pods++, s.rows = [...s.rows.slice(-7), s.row], [Tt(e, t, i, P(_(t), s.row), !1)]);
}
function at(e, t, i, o) {
  if (e.phase === "over") return "wait";
  if (!V(t, i)) return "ground";
  if (e.walls[L(t)][i]) return "taken";
  if (e.defenders.filter((n) => n.team === t).length >= b.most) return "full";
  const s = re(e, t);
  return s.includes(i) ? "runner" : Ct(e.walls[L(t)], L(t), i, s) ? e.sides[t].cheers < v[o].cost ? "cheers" : "" : "seal";
}
function ne(e, t, i, o) {
  const s = at(e, t, i, o);
  if (s) return [{ type: "refused", team: t, why: s, cell: i }];
  const n = v[o].cost, r = { id: e.ids++, team: t, kind: o, cell: i, cool: 0, holds: 0, held: 0, tackles: 0 };
  return e.sides[t].cheers -= n, e.defenders.push(r), Lt(e, L(t), i, 1), [{ type: "built", team: t, kind: o, id: r.id, cell: i, cheers: n }];
}
const ct = (e) => Math.round(v[e].cost * b.refund);
function ae(e, t, i) {
  const o = e.defenders.find((s) => s.cell === i && s.team === t);
  return !o || e.phase === "over" ? [] : (z(e, o), e.defenders.splice(e.defenders.indexOf(o), 1), e.sides[t].cheers += ct(o.kind), Lt(e, L(t), i, 0), [{ type: "sold", team: t, kind: o.kind, id: o.id, cell: i, cheers: ct(o.kind) }]);
}
function Lt(e, t, i, o) {
  e.walls[t][i] = o, e.steps[t] = j(e.walls[t], t);
}
function re(e, t) {
  return e.pods.filter((i) => i.team !== t).flatMap((i) => i.runners.flatMap((o) => [o.cell, o.next]));
}
function Tt(e, t, i, o, s) {
  const n = F(o), r = Array.from({ length: b.pod }, (a, h) => ({
    id: e.ids++,
    x: n.x - h * ee * it(t),
    y: n.y,
    cell: o,
    next: o,
    trail: [o],
    stamina: T[i].stamina,
    held: 0,
    safe: 0,
    still: 0,
    air: 0,
    dodged: []
  })), l = { id: e.ids++, team: t, kind: i, runners: r, ball: r[1].id, lean: Rt(M(o)), wait: 0, free: s, pushed: !1 };
  return e.pods.push(l), { type: "sent", team: t, kind: i, pod: l.id, row: M(o), free: s };
}
function es(e) {
  const t = [];
  return e.phase === "over" ? t : e.phase !== "play" ? (--e.wait > 0 || (e.phase !== "try" && t.push({ type: "kickoff" }), e.phase = "play"), t) : (e.tick++, e.clock++, he(e, t), de(e, t), e.phase === "play" && (ue(e, t), pe(e, t), we(e, t), be(e, t)), t);
}
function le(e) {
  return Math.round((b.income + b.perPod * Math.min(e.pods, b.stand)) * e.crowd);
}
function he(e, t) {
  if (e.clock % m(b.payday)) return;
  const i = e.sides.map(le);
  se.forEach((o) => {
    e.sides[o].cheers += i[o];
  }), t.push({ type: "paid", cheers: i });
}
const ce = (e) => e.runners.find((t) => t.id === e.ball);
function de(e, t) {
  for (const i of nt(e)) for (const o of e.pods.filter((s) => s.team === i))
    if (!(e.tick < o.wait || ce(o).held))
      for (const s of [...o.runners]) {
        if (s.held || e.tick < s.air) continue;
        const n = F(s.next), r = n.x - s.x, l = n.y - s.y, a = te[o.kind];
        if (Math.abs(r) + Math.abs(l) > a) {
          r ? s.x += Math.sign(r) * a : s.y += Math.sign(l) * a;
          continue;
        }
        if (s.x = n.x, s.y = n.y, s.cell = s.next, s.trail[s.trail.length - 1] !== s.cell && s.trail.push(s.cell), A(s.cell) === At(i)) {
          if (s.id === o.ball) {
            fe(e, o, s, t);
            return;
          }
          o.runners.splice(o.runners.indexOf(s), 1);
        } else s.next = Ot(e.steps[i], i, s.cell, o.lean);
      }
}
function fe(e, t, i, o) {
  const s = e.sides[t.team];
  if (s.tries++, s.points += b.points, e.sides[L(t.team)].cheers += Math.round(b.restart * e.sides[L(t.team)].crowd), Dt(e, t), o.push({ type: "try", team: t.team, at: { x: i.x, y: i.y }, pod: t.id, points: [e.sides[0].points, e.sides[1].points], free: t.free }), e.golden) {
    et(e, o);
    return;
  }
  e.phase = "try", e.wait = m(b.celebrate);
}
function Dt(e, t) {
  for (const i of t.runners) i.held && z(e, e.defenders.find((o) => o.id === i.held));
  e.pods.splice(e.pods.indexOf(t), 1);
}
function ue(e, t) {
  for (const s of [...e.pushes]) {
    if (e.tick < s.until) continue;
    e.pushes.splice(e.pushes.indexOf(s), 1);
    const n = s.pods.map((h) => e.pods.find((c) => c.id === h)).filter((h) => h !== void 0), r = n.map((h) => h.runners.reduce((c, d) => c + d.stamina, 0)), l = Math.min(...r), a = n.length < 2 ? [] : n.filter((h, c) => r[c] === l);
    for (const h of a) {
      h.wait = e.tick + m(b.push);
      for (const c of h.runners) c.stamina *= 1 - b.pushed;
    }
    t.push({ type: "pushed", at: { x: s.x, y: s.y }, weaker: a.map((h) => h.id) });
  }
  const [i, o] = nt(e).map((s) => e.pods.filter((n) => n.team === s && !n.pushed));
  for (const s of i) for (const n of o) {
    if (s.pushed || n.pushed) continue;
    const r = s.runners.filter((l) => ht(l.cell)).flatMap((l) => n.runners.filter((a) => ht(a.cell) && C(l, a) <= 0.7).map((a) => ({ x: (l.x + a.x) / 2, y: (l.y + a.y) / 2 })))[0];
    r && (s.pushed = n.pushed = !0, s.wait = n.wait = e.tick + m(b.push), e.pushes.push({ ...r, pods: [s.id, n.id], until: e.tick + m(b.push) }), t.push({ type: "push", at: r, pods: [s.id, n.id] }));
  }
}
function pe(e, t) {
  for (const i of nt(e)) for (const o of e.defenders.filter((s) => s.team === i))
    o.cool--, o.kind === "tackler" ? ye(e, o, t) : o.kind !== "bag" && o.cool <= 0 && ke(e, o, t);
}
const Pt = (e, t) => v[t.kind].power * (1 - b.tired * Math.min(1, e.tick / m(b.half * 2)));
function Bt(e, t, i) {
  let o = null, s = 1 / 0;
  for (const n of e.pods) if (n.team !== t.team) for (const r of n.runners) {
    const l = C(r, F(t.cell));
    if (l > v[t.kind].reach || !i(r)) continue;
    const a = l - (r.id === n.ball ? 10 : 0);
    a < s && (s = a, o = [n, r]);
  }
  return o;
}
function ye(e, t, i) {
  const o = v.tackler;
  if (t.holds) {
    const a = e.pods.find((d) => d.runners.some((f) => f.id === t.holds)), h = a.runners.find((d) => d.id === t.holds), c = T[a.kind];
    h.stamina -= Pt(e, t) / X, h.stamina <= 0 ? Wt(e, t, a, h, i) : c.trick === "break" && ++t.held >= m(o.hold) && (z(e, t), h.safe = e.tick + m(b.loose), t.cool = m(o.rate), i.push({ type: "break", by: t.id, id: h.id, pod: a.id, at: { x: h.x, y: h.y } }));
    return;
  }
  if (t.cool > 0) return;
  const s = Bt(e, t, (a) => !a.held && e.tick >= a.safe && e.tick >= a.air);
  if (!s) return;
  const [n, r] = s, l = { x: r.x, y: r.y };
  if (T[n.kind].trick === "sidestep" && !r.dodged.includes(t.id)) {
    r.dodged.push(t.id), t.cool = m(o.rate), i.push({ type: "sidestep", by: t.id, id: r.id, pod: n.id, at: l });
    return;
  }
  t.holds = r.id, t.held = 0, r.held = t.id, i.push({ type: "grab", by: t.id, id: r.id, pod: n.id, at: l });
}
function ke(e, t, i) {
  const o = v[t.kind], s = Bt(e, t, (l) => e.tick >= l.air && (t.kind === "kicker" || !l.held && e.tick >= l.still));
  if (!s) return;
  const n = s[1], r = { x: n.x, y: n.y };
  if (t.cool = m(o.rate), t.kind === "kicker") {
    i.push({ type: "kick", by: t.id, from: F(t.cell), to: r, team: t.team }), e.kicks.push({ ...r, by: t.id, team: t.team, lands: e.tick + m(b.kicked), power: Pt(e, t) });
    return;
  }
  n.trail.length = Math.max(1, n.trail.length - o.back), n.cell = n.next = n.trail[n.trail.length - 1], Object.assign(n, F(n.cell)), n.still = e.tick + m(b.still), n.air = e.tick + m(b.punted), i.push({ type: "punt", by: t.id, id: n.id, from: r, to: { x: n.x, y: n.y } });
}
function we(e, t) {
  for (const i of [...e.kicks]) {
    if (e.tick < i.lands) continue;
    e.kicks.splice(e.kicks.indexOf(i), 1), t.push({ type: "landed", at: { x: i.x, y: i.y }, team: i.team });
    const o = e.defenders.find((s) => s.id === i.by);
    for (const s of e.pods.filter((n) => n.team !== i.team)) for (const n of [...s.runners])
      C(n, i) > v.kicker.splash || !e.pods.includes(s) || (n.stamina -= i.power, n.stamina <= 0 && Wt(e, o ?? null, s, n, t, i.team));
  }
}
function z(e, t) {
  for (const i of e.pods) for (const o of i.runners) o.held === t.id && (o.held = 0);
  t.holds = t.held = 0;
}
function Wt(e, t, i, o, s, n = t?.team ?? L(i.team)) {
  const r = e.sides[n], l = o.id === i.ball, a = { x: o.x, y: o.y };
  if (o.held && z(e, e.defenders.find((f) => f.id === o.held)), i.runners.splice(i.runners.indexOf(o), 1), t && (t.cool = m(v[t.kind].rate), t.tackles++), r.tackles++, r.cheers += b.bounty, s.push({ type: "tackle", by: t?.id ?? 0, id: o.id, pod: i.id, at: a, team: n, ball: l }), !l) return;
  const h = e.steps[i.team], c = i.runners.filter((f) => !f.held && C(f, o) <= b.pass && h[f.cell] >= h[o.cell]).sort((f, u) => C(f, o) - C(u, o))[0];
  if (c) {
    i.ball = c.id, i.wait = c.safe = e.tick + m(b.flight), s.push({ type: "pass", pod: i.id, from: a, to: c.id, team: i.team });
    return;
  }
  Dt(e, i), r.turnovers++;
  const d = e.tick - r.countered >= m(b.counter) && !e.hooter;
  s.push({ type: "turnover", at: a, team: n, pod: i.id, counter: d }), d ? (r.countered = e.tick, s.push(Tt(e, n, "winger", o.cell, !0))) : r.cheers += b.turnover;
}
function be(e, t) {
  if (e.golden) {
    ++e.extra >= m(b.golden) && et(e, t);
    return;
  }
  e.clock < m(b.half) || (e.hooter || (e.hooter = !0, e.extra = 0, t.push({ type: "hooter", half: e.half })), !(e.pods.length && ++e.extra < m(b.hooter)) && (qt(e), e.hooter = !1, e.clock = 0, e.half === 1 ? (e.half = 2, e.phase = "rest", e.wait = m(b.rest), t.push({ type: "rest" })) : e.sides[0].points === e.sides[1].points ? (e.golden = !0, e.extra = 0, t.push({ type: "golden" })) : et(e, t)));
}
function qt(e) {
  for (const t of e.defenders) z(e, t);
  e.pods = [], e.kicks = [], e.pushes = [];
}
function et(e, t) {
  qt(e), e.phase = "over";
  const [i, o] = [e.sides[0].points, e.sides[1].points];
  t.push({ type: "over", winner: i === o ? -1 : i > o ? 0 : 1, points: [i, o] });
}
const me = (e) => e, xe = (e) => e * e * e, I = (e) => 1 - (1 - e) ** 3, dt = (e) => e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2, ft = (e) => 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2;
class ge {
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
  tween(t, i, o = I) {
    return new Promise((s) => {
      if (t <= 0) {
        i(1), s();
        return;
      }
      i(o(0)), this.jobs.push({ from: this.now, ms: t, run: (n) => i(o(n)), done: s });
    });
  }
  wait(t) {
    return this.tween(t, () => {
    }, me);
  }
  /** Hit-stop: hold game time for real milliseconds. */
  freeze(t) {
    this.frozen = Math.max(this.frozen, t / this.speed);
  }
  /** Move on by real milliseconds and return how much game time passed. */
  step(t) {
    if (this.paused) return 0;
    const i = Math.min(this.frozen, t);
    this.frozen -= i;
    const o = (t - i) * this.speed * this.rate;
    this.now += o;
    for (const s of [...this.jobs]) {
      const n = Math.min(1, (this.now - s.from) / s.ms);
      s.run(n), n >= 1 && (this.jobs.splice(this.jobs.indexOf(s), 1), s.done());
    }
    return o;
  }
}
class W {
  constructor(t = 0, i = 320, o = 16) {
    p(this, "x");
    p(this, "v", 0);
    p(this, "to");
    p(this, "k");
    p(this, "c");
    this.x = this.to = t, this.k = i, this.c = o;
  }
  step(t) {
    for (let i = t / 1e3; i > 0; i -= 8e-3) {
      const o = Math.min(i, 8e-3);
      this.v += (this.k * (this.to - this.x) - this.c * this.v) * o, this.x += this.v * o;
    }
  }
  kick(t) {
    this.v += t;
  }
}
const R = {
  tackle: { trauma: 0.12, stop: 0, drops: 9 },
  carrier: { trauma: 0.2, stop: 0, drops: 15 },
  // the tackle before it has splashed already, and the ball must stay in view
  turnover: { trauma: 0.4, stop: 70, drops: 0 },
  punt: { trauma: 0.25, stop: 0, drops: 5 },
  landed: { trauma: 0.22, stop: 0, drops: 9 },
  scrum: { trauma: 0.32, stop: 0, drops: 0 },
  try: { trauma: 0.95, stop: 240, drops: 130 }
}, U = { x: 18, y: 12, roll: 1, decay: 1.6 }, N = 0.9;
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
    const i = 22 + N * 2, o = Math.min(t.w / i, t.h / 12), s = Math.min(t.h / i, t.w / 12);
    this.wide = o >= s, this.c = Math.max(4, Math.floor(Math.max(o, s) * 2) / 2);
    const [n, r] = this.wide ? [22, 12] : [12, 22];
    this.x = Math.round(t.x + (t.w - n * this.c) / 2), this.y = Math.round(t.y + (t.h - r * this.c) / 2);
  }
  /** From cells to pixels. Turned on its end, row 0 is on the left, so nothing is mirrored. */
  at(t, i) {
    return this.wide ? { x: this.x + t * this.c, y: this.y + i * this.c } : { x: this.x + i * this.c, y: this.y + (22 - t) * this.c };
  }
  /** From pixels to cells. */
  hit(t, i) {
    const o = (t - this.x) / this.c, s = (i - this.y) / this.c;
    return this.wide ? { x: o, y: s } : { x: 22 - s, y: o };
  }
  box(t, i, o, s) {
    return { ...this.at(this.wide ? t : t + o, i), w: (this.wide ? o : s) * this.c, h: (this.wide ? s : o) * this.c };
  }
  /** The way a team runs, as a unit step on the screen. */
  ahead(t) {
    const i = t ? -1 : 1;
    return this.wide ? { x: i, y: 0 } : { x: 0, y: -i };
  }
}
const Me = [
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
let y = Me[0];
const q = (e) => e ? y.away : y.home, ut = 700, K = (...e) => e.flatMap((t) => [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16) / 255)), Se = 1.9, Fe = `#version 300 es
in vec2 q; in vec4 ball; uniform vec2 size; out vec2 p; out float ink;
void main() {
  p = q; ink = ball.w;
  vec2 at = (ball.xy + q * ball.z * ${Se.toFixed(1)}) / size * 2. - 1.;
  gl_Position = vec4(at.x, -at.y, 0, 1);
}`, Ae = `#version 300 es
precision mediump float; in vec2 p; in float ink; out vec4 o;
void main() {
  float f = max(0., 1. - dot(p, p)); f = f * f * .95;
  o = vec4(f * (1. - ink), f * ink, 0, 1);
}`, Ee = `#version 300 es
in vec2 q; out vec2 uv;
void main() { uv = q * .5 + .5; gl_Position = vec4(q, 0, 1); }`, Re = `#version 300 es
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
class Oe {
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
    const i = (s, n) => {
      const r = t.createProgram();
      for (const [l, a] of [[t.VERTEX_SHADER, s], [t.FRAGMENT_SHADER, n]]) {
        const h = t.createShader(l);
        t.shaderSource(h, a), t.compileShader(h), t.attachShader(r, h);
      }
      if (t.bindAttribLocation(r, 0, "q"), t.bindAttribLocation(r, 1, "ball"), t.linkProgram(r), !t.getProgramParameter(r, t.LINK_STATUS)) throw new Error(t.getProgramInfoLog(r) ?? "shader");
      return r;
    };
    this.dot = i(Fe, Ae), this.skin = i(Ee, Re);
    const o = t.createBuffer();
    t.bindBuffer(t.ARRAY_BUFFER, o), t.bufferData(t.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), t.STATIC_DRAW), this.spots = t.createBuffer(), this.vao = [t.createVertexArray(), t.createVertexArray()], this.vao.forEach((s, n) => {
      t.bindVertexArray(s), t.bindBuffer(t.ARRAY_BUFFER, o), t.enableVertexAttribArray(0), t.vertexAttribPointer(0, 2, t.FLOAT, !1, 0, 0), !n && (t.bindBuffer(t.ARRAY_BUFFER, this.spots), t.bufferData(t.ARRAY_BUFFER, this.data.byteLength, t.DYNAMIC_DRAW), t.enableVertexAttribArray(1), t.vertexAttribPointer(1, 4, t.FLOAT, !1, 0, 0), t.vertexAttribDivisor(1, 1));
    }), this.field = t.createTexture(), this.frame = t.createFramebuffer();
  }
  resize(t, i, o) {
    this.w = t, this.h = i, this.scale = o, this.canvas.width = Math.round(t * o), this.canvas.height = Math.round(i * o);
    const s = this.gl;
    if (s) {
      s.bindTexture(s.TEXTURE_2D, this.field), s.texImage2D(s.TEXTURE_2D, 0, s.RGBA8, Math.max(1, this.canvas.width >> 1), Math.max(1, this.canvas.height >> 1), 0, s.RGBA, s.UNSIGNED_BYTE, null);
      for (const [n, r] of [[s.TEXTURE_MIN_FILTER, s.LINEAR], [s.TEXTURE_MAG_FILTER, s.LINEAR], [s.TEXTURE_WRAP_S, s.CLAMP_TO_EDGE], [s.TEXTURE_WRAP_T, s.CLAMP_TO_EDGE]])
        s.texParameteri(s.TEXTURE_2D, n, r);
      s.bindFramebuffer(s.FRAMEBUFFER, this.frame), s.framebufferTexture2D(s.FRAMEBUFFER, s.COLOR_ATTACHMENT0, s.TEXTURE_2D, this.field, 0);
    }
  }
  /** Draw every ball onto a canvas whose units are CSS pixels. */
  paint(t, i, o) {
    if (!i.length) return;
    const s = this.gl;
    if (!s) {
      for (const r of i)
        t.beginPath(), t.arc(r.x, r.y, r.r, 0, 7), t.fillStyle = (r.ink ? y.away : y.home)[1], t.fill(), t.strokeStyle = y.line, t.lineWidth = o, t.stroke();
      return;
    }
    const n = Math.min(ut, i.length);
    for (let r = 0; r < n; r++) {
      const l = i[r];
      this.data.set([l.x, l.y, Math.max(0.1, l.r), l.ink ? 1 : 0], r * 4);
    }
    s.bindBuffer(s.ARRAY_BUFFER, this.spots), s.bufferSubData(s.ARRAY_BUFFER, 0, this.data.subarray(0, n * 4)), s.bindFramebuffer(s.FRAMEBUFFER, this.frame), s.viewport(0, 0, this.canvas.width >> 1, this.canvas.height >> 1), s.clearColor(0, 0, 0, 0), s.clear(s.COLOR_BUFFER_BIT), s.enable(s.BLEND), s.blendFunc(s.ONE, s.ONE), s.useProgram(this.dot), s.uniform2f(s.getUniformLocation(this.dot, "size"), this.w, this.h), s.bindVertexArray(this.vao[0]), s.drawArraysInstanced(s.TRIANGLE_STRIP, 0, 4, n), s.bindFramebuffer(s.FRAMEBUFFER, null), s.viewport(0, 0, this.canvas.width, this.canvas.height), s.clear(s.COLOR_BUFFER_BIT), s.disable(s.BLEND), s.useProgram(this.skin), s.bindTexture(s.TEXTURE_2D, this.field), s.uniform2f(s.getUniformLocation(this.skin, "px"), 1 / this.canvas.width, 1 / this.canvas.height), s.uniform1f(s.getUniformLocation(this.skin, "line"), o * this.scale), s.uniform3fv(s.getUniformLocation(this.skin, "edge"), K(y.line)), s.uniform3fv(s.getUniformLocation(this.skin, "home"), K(...y.home)), s.uniform3fv(s.getUniformLocation(this.skin, "away"), K(...y.away)), s.bindVertexArray(this.vao[1]), s.drawArrays(s.TRIANGLE_STRIP, 0, 4), t.drawImage(this.canvas, 0, 0, this.w, this.h);
  }
}
function pt(e, t, i) {
  const [o, s] = t[t.length - 1], [n, r] = t[0];
  e.beginPath(), e.moveTo((o + n) / 2, (s + r) / 2), t.forEach(([l, a], h) => {
    const [c, d] = t[(h + 1) % t.length];
    e.arcTo(l, a, c, d, i);
  }), e.closePath();
}
const Ce = {
  winger: [[-0.3, -0.29], [0.13, -0.29], [0.4, 0], [0.13, 0.29], [-0.3, 0.29]],
  forward: [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]],
  flyhalf: [[0, -0.46], [0.46, 0], [0, 0.46], [-0.46, 0]],
  number8: [[-0.2, -0.43], [0.2, -0.43], [0.43, -0.2], [0.43, 0.2], [0.2, 0.43], [-0.2, 0.43], [-0.43, 0.2], [-0.43, -0.2]]
}, _t = (e) => (t, i) => e.x ? [t * e.x, i] : [i, t * e.y];
function It(e, t, i, o, s) {
  e.save(), e.translate(t, i), s.spin && e.rotate(s.spin);
  const n = Math.max(-0.35, Math.min(0.45, s.squash ?? 0)), r = o * (1 - n), l = o * (1 + n * 0.7);
  e.scale(s.ahead.x ? r : l, s.ahead.x ? l : r), e.lineJoin = e.lineCap = "round";
}
const Nt = (e, t, i = 1.5) => {
  e.strokeStyle = y.line, e.lineWidth = i / t, e.stroke();
};
function zt(e, t, i, o, s, n, r = !1) {
  e.fillStyle = t;
  for (const l of [-1, 1])
    e.beginPath(), e.ellipse(l * s + i.x * 0.05, o + i.y * 0.04, n, r ? n * 0.2 : n, 0, 0, 7), e.fill();
}
function st(e, t, i, o = 0.5) {
  e.globalAlpha *= i, e.fillStyle = t, e.fillRect(-o, 0.05, o * 2, 0.085), e.fillRect(-o, 0.22, o * 2, 0.085), e.globalAlpha /= i;
}
function $(e, t, i, o, s = 0, n = 1) {
  e.save(), e.translate(t, i), e.rotate(s);
  const r = o * 0.225 * n, l = o * 0.15 * n;
  e.beginPath(), e.ellipse(0, 0, r, l, 0, 0, 7), e.fillStyle = "#FFFFFF", e.fill(), e.strokeStyle = y.line, e.lineWidth = Math.max(1.5, o * 0.045 * n), e.stroke(), e.beginPath(), e.moveTo(-r * 0.45, 0), e.lineTo(r * 0.45, 0), e.lineWidth = Math.max(1, o * 0.03 * n), e.stroke(), e.restore();
}
function Le(e, t, i, o, s, n, r) {
  const l = _t(r.ahead), a = Math.max(0, Math.min(1, r.level ?? 1)), h = r.now ?? 0, c = Ce[t].map(([S, E]) => l(S, E)), [d, f, u] = q(i);
  It(e, o, s, n, r), pt(e, c, 0.05), e.fillStyle = y.glass, e.fill(), e.save(), e.clip(), e.globalAlpha *= 0.3, e.fillStyle = d, e.fill(), e.globalAlpha /= 0.3, i && st(e, f, 0.35);
  const k = Math.min(...c.map(([, S]) => S)), w = 0.32 + (k - 0.17) * a, g = 0.012 + 0.09 * (r.slosh ?? 0);
  if (a > 0) {
    e.beginPath(), e.moveTo(-0.6, 0.6);
    for (let E = 0; E <= 8; E++) e.lineTo(-0.6 + E * 0.15, w + Math.sin(E * 1.1 + h / 150) * g);
    e.lineTo(0.6, 0.6), e.closePath();
    const S = e.createLinearGradient(0, w, 0, 0.5);
    S.addColorStop(0, d), S.addColorStop(0.35, f), S.addColorStop(1, u), e.fillStyle = r.lit ? y.light : S, e.fill(), i && (e.clip(), st(e, y.light, 0.85));
  }
  e.restore(), pt(e, c, 0.05), Nt(e, n, Math.max(1.5, n * 0.045));
  const x = t === "winger", O = t === "flyhalf" ? -0.12 : x ? -0.09 : -0.16;
  zt(e, w < O && !r.lit ? y.light : y.dark, r.ahead, O, x ? 0.115 : 0.14, x ? 0.052 : 0.06, r.shut), e.restore(), r.ball && Gt(e, t, o, s, n, r.ahead);
}
const Ut = (e, t, i = 1) => _t(t)(e === "winger" ? 0.26 : 0.34, 0.16 * i), Te = (e) => [e ? -0.33 : 0.33, 0.1];
function Gt(e, t, i, o, s, n, r = 1) {
  const [l, a] = Ut(t, n, r);
  $(e, i + l * s, o + a * s, s, n.x ? -0.5 * n.x : -0.9, 1.1);
}
function De(e, t, i, o, s, n) {
  const [r, l, a] = q(t), h = s * 0.33, c = e.createLinearGradient(0, o - h, 0, o + h), d = () => {
    e.beginPath(), e.arc(i, o, h, 0, 7);
  };
  c.addColorStop(0, r), c.addColorStop(0.5, l), c.addColorStop(1, a), e.fillStyle = c, d(), e.fill(), t && (e.save(), e.clip(), e.fillStyle = y.light, e.fillRect(i - h, o + h * 0.3, h * 2, h * 0.26), e.restore()), e.strokeStyle = y.line, e.lineWidth = Math.max(1.5, s * 0.04), d(), e.stroke(), e.fillStyle = y.light;
  for (const f of [-1, 1])
    e.beginPath(), e.arc(i + f * h * 0.36 + n.x * h * 0.2, o - h * 0.12 + n.y * h * 0.15, Math.max(1, h * 0.15), 0, 7), e.fill();
}
function Pe(e, t, i, o, s) {
  const n = Math.hypot(o.x - i.x, o.y - i.y) || 1, r = (o.x - i.x) / n, l = (o.y - i.y) / n, a = s * 0.2, h = Math.max(a, n - s * 0.24);
  e.save(), e.lineCap = "round";
  for (const c of [-0.2, 0.2]) {
    const d = i.x - l * c * s, f = i.y + r * c * s;
    for (const [u, k] of [[y.line, 0.12 * s + 2 * Math.max(1.5, s * 0.045)], [q(t)[1], 0.12 * s], [y.light, 0]]) {
      if (e.beginPath(), k) {
        e.moveTo(d + r * a, f + l * a), e.lineTo(d + r * h, f + l * h), e.strokeStyle = u, e.lineWidth = k, e.stroke();
        continue;
      }
      e.arc(d + r * h, f + l * h, s * 0.085, 0, 7), e.fillStyle = u, e.fill();
    }
  }
  e.restore();
}
function yt(e, t, i, o, s, n, r) {
  const l = { x: !!i == !r.back ? -1 : 1, y: 0 }, a = r.out ?? 0, [h, c, d] = q(i), f = Math.max(1.5, n * 0.045), u = (w, g, x, O, S = 0.05) => {
    e.beginPath(), e.roundRect(w * l.x - x / 2, g - O / 2, x, O, S);
  }, k = (w, g = w) => {
    const x = e.createLinearGradient(0, -0.4, 0, 0.42);
    x.addColorStop(0, w), x.addColorStop(1, g), e.fillStyle = r.lit ? y.light : x, e.fill(), Nt(e, n, f);
  };
  if (It(e, o, s, n, { ...r, ahead: l }), t === "bag") {
    u(0, 0, 0.5, 0.84, 0.09), k(h, c), e.fillStyle = y.light, e.globalAlpha *= 0.9;
    for (const w of i ? [-0.25, -0.02, 0.21] : [-0.02]) e.fillRect(-0.25 + f / n / 2, w - 0.045, 0.5 - f / n, 0.09);
    e.restore();
    return;
  }
  if (t === "tackler" && !r.busy) for (const w of [-0.24, 0.24])
    u(0.17 + a * 0.08, w, 0.42 + a * 0.16, 0.15), k(c, d), u(0.37 + a * 0.16, w, 0.15, 0.19), k(y.light);
  if (t === "punter") {
    const w = 0.24 + a * 0.16;
    u(w, 0.2, 0.34, 0.14), k(y.light), u(w + 0.15, 0.1, 0.16, 0.34, 0.06), k(y.dark);
  }
  t === "kicker" && (u(0.33, 0.29, 0.2, 0.08, 0.02), k(y.dark)), e.translate(-0.13 * l.x, 0), e.beginPath(), e.roundRect(-0.3, -0.3, 0.6, 0.6, 0.06), k(c, d), i && (e.save(), e.clip(), st(e, y.light, 0.85, 0.3 - f / n / 2), e.restore()), zt(e, r.lit ? y.dark : y.light, l, -0.1, 0.13, 0.058, r.shut), e.restore(), t === "kicker" && a < 1 && $(e, o + 0.33 * l.x * n, s + 0.1 * n, n, -Math.PI / 2, 0.95);
}
const kt = () => ({ kind: null, at: -1, by: "mouse", why: "", say: "", blocked: /* @__PURE__ */ new Set(), detour: null, sell: -1, built: -1 }), wt = 0.35, bt = 0.85, Be = 0.5, We = 0.38, mt = 350, xt = 150, J = 28, qe = [[0.5, 0.34], [0.04, 0.34]], G = () => new W(0, 420, 17), jt = [4, 5, 3, 6, 2, 7, 1, 8, 0, 9], Q = (e, t) => ({ x: e ? 22 + N / 2 : -N / 2, y: 1.05 + jt[t] * 1.1 }), B = (e, t, i) => ({ x: e.x + (t.x - e.x) * i, y: e.y + (t.y - e.y) * i });
class ss {
  /** A dry scene has no splashes, so a page can hold many of them. */
  constructor(t, i, o = !1) {
    p(this, "clock", new ge());
    p(this, "layout", new ve());
    p(this, "look");
    p(this, "hands", [kt(), kt()]);
    /** Teams a person plays, which get handles on their kick-off spot. */
    p(this, "people", []);
    /** Where each team's cheers are kept, on the canvas, and what to do when some land there. */
    p(this, "purse", [null, null]);
    p(this, "banked", () => {
    });
    /** The countdown or the pause menu is up in midfield. */
    p(this, "board", !1);
    /** The route to draw for a team, and anything to paint on the grass under the players. The article's figures change these. */
    p(this, "way", (t, i) => ot(t.steps[i], i, P(_(i), t.sides[i].row)));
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
    p(this, "tees", [0, 1].map(() => ({ row: new W(5, 300, 24), pop: G() })));
    p(this, "fans", [0, 1].map(() => ({ size: jt.map(() => new W(0, 380, 15)), hop: -1e4, hops: 1 })));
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
    this.liquid = o ? null : new Oe(), this.canvas = t, this.ctx = t.getContext("2d"), this.look = i;
  }
  /** Fit a canvas of this size, with the pitch inside one part of it. */
  resize(t, i, o) {
    this.w = t, this.h = i, this.scale = Math.min(2, window.devicePixelRatio || 1);
    for (const s of [this.canvas, this.grass])
      s.width = Math.round(t * this.scale), s.height = Math.round(i * this.scale);
    this.layout.fit(o), this.liquid?.resize(t, i, this.scale), this.dyed = "";
  }
  // ── what the match says ────────────────────────────────────
  /** Take in where everything is after a step. */
  sync(t) {
    const i = this.clock.now, o = /* @__PURE__ */ new Set();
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
        size: new W(0, 420, 20),
        squash: G(),
        side: G(),
        aside: { x: 0, y: 1 },
        lit: 0,
        fly: null,
        gone: 0,
        seed: h.id * 7919 % 1e3
      }, d.size.to = 1, this.bodies.set(h.id, d)), d.from = d.to, d.to = c;
      const f = c.x - d.from.x, u = c.y - d.from.y;
      !d.fly && Math.abs(f) + Math.abs(u) > 1e-3 && (d.dir = Math.abs(f) > Math.abs(u) ? { x: Math.sign(f), y: 0 } : { x: 0, y: Math.sign(u) }), d.level = h.stamina / T[a.kind].stamina, d.ball = h.id === a.ball, d.held = h.held;
    }
    for (const a of this.bodies.values()) !o.has(a.id) && !a.gone && (a.gone = i || 1, a.from = a.to, a.ball = !1, a.held = 0);
    const s = [...this.bodies.values()].filter((a) => !a.gone), n = new Set(t.pods.filter((a) => !a.pushed).map((a) => a.id)), r = (a) => Math.abs(a.to.x - 22 / 2) < 2;
    for (const a of s) {
      const h = !a.held && !this.pushing(a.pod), c = (w) => Math.hypot(w.to.x - a.to.x, w.to.y - a.to.y), d = h ? s.find((w) => w.pod === a.pod && w.held && c(w) < bt) : void 0, f = !!d || h && s.some((w) => w.pod === a.pod ? w.id < a.id && c(w) < Be : w.team !== a.team && c(w) < bt && !(n.has(w.pod) && n.has(a.pod) && r(a)));
      f && !a.side.to && this.turnAside(a);
      const u = d && this.posts.get(d.held), k = a.aside.x ? "x" : "y";
      a.side.to = f ? wt * (u ? Math.sign(Math.round((a.to[k] - F(u.cell)[k]) * 10)) || 1 : a.team ? -1 : 1) : 0;
    }
    const l = /* @__PURE__ */ new Set();
    for (const a of t.defenders) {
      l.add(a.id);
      let h = this.posts.get(a.id);
      h || (h = { id: a.id, team: a.team, kind: a.kind, cell: a.cell, size: new W(0.2, 460, 19), squash: G(), out: new W(0, 300, 16), born: this.ui, down: !1, lit: 0, holds: 0, gone: 0, seed: a.id * 6151 % 1e3 }, h.size.to = 1, this.posts.set(a.id, h)), h.holds = a.holds, a.kind === "kicker" ? h.out.x = h.out.to = a.cool > 0 ? 1 : 0 : a.kind === "tackler" && (h.out.to = a.holds ? 1 : 0);
    }
    for (const a of this.posts.values()) !l.has(a.id) && !a.gone && (a.gone = this.ui || 1, a.size.to = 0);
    for (const a of [0, 1]) {
      const h = this.way(t, a), c = h.join(), d = this.lines[a];
      if (c !== d.key) {
        const f = c === d.seen || h[0] !== d.now[0];
        d.was = f ? [] : d.now, d.now = h, d.key = c, d.born = f ? -1e4 : this.ui;
      }
      this.tees[a].row.to = t.sides[a].row, this.fans[a].size.forEach((f, u) => {
        f.to = u < t.sides[a].pods ? 1 : 0;
      });
    }
  }
  /** Show what just happened. */
  tell(t, i) {
    const o = this.layout, s = this.clock.now, n = (l) => this.bodies.get(l), r = (l) => this.posts.get(l);
    switch (t.type) {
      case "sent":
        if (!t.free) this.tees[t.team].pop.kick(9);
        else if (this.lost) {
          const c = this.lost, d = i.pods.find((f) => f.id === t.pod)?.ball ?? 0;
          this.flights.push({ what: "ball", team: t.team, pod: t.pod, from: c, to: () => this.carried(n(d)) ?? c, born: s, ms: 320, high: 0.4 });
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
        for (const c of [0, 1]) this.pay(c, i.sides[c].pods, t.cheers[c]);
        break;
      case "grab": {
        const c = n(t.id), d = r(t.by);
        c?.squash.kick(7), d?.squash.kick(-6), c && (c.slosh = 1);
        break;
      }
      case "break":
        r(t.by)?.squash.kick(12), n(t.id)?.squash.kick(-10), this.knock(R.punt);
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
        const c = t.ball ? R.carrier : R.tackle, d = r(t.by), f = n(t.id);
        this.knock(c), this.splash(t.at, d ? F(d.cell) : t.at, c.drops, t.team === 0), d?.squash.kick(6), f && this.bodies.delete(f.id);
        break;
      }
      case "pass":
        this.flights.push({ what: "ball", team: t.team, pod: t.pod, from: t.from, to: () => this.carried(n(t.to)) ?? t.from, born: s, ms: m(b.flight) / X * 1e3, high: 1.1, done: () => n(t.to)?.squash.kick(7) });
        break;
      case "turnover": {
        this.knock(R.turnover), this.pop(t.at, t.counter ? "Turnover" : `Turnover +${b.turnover}`, 1.1), t.counter ? this.lost = t.at : this.lay(t.at, 700);
        break;
      }
      case "punt": {
        const c = n(t.id);
        this.knock(R.punt), this.splash(t.from, t.to, R.punt.drops, !!c?.team);
        const d = r(t.by);
        d && (d.at = t.from, d.out.x = 1, d.out.v = 0), c && (c.fly = { from: this.where(c) ?? t.from, born: s, ms: b.punted * 1e3 }, c.from = c.to = t.to, c.slosh = 1, this.light(c));
        break;
      }
      case "kick":
        r(t.by)?.squash.kick(-9);
        const l = o.at(t.from.x, t.from.y), [a, h] = Te(t.team);
        this.flights.push({ what: "ball", team: t.team, pod: 0, from: o.hit(l.x + a * o.c, l.y + h * o.c), to: () => t.to, born: s, ms: b.kicked * 1e3, high: 2 });
        break;
      case "landed":
        this.knock(R.landed), this.rings.push({ at: t.at, r: v.kicker.splash, born: s });
        for (const c of this.bodies.values()) c.team !== t.team && !c.gone && Math.hypot(c.to.x - t.at.x, c.to.y - t.at.y) <= v.kicker.splash && (c.squash.kick(8), c.slosh = 1, this.light(c));
        break;
      case "push": {
        this.knock(R.scrum);
        const [c, d] = t.pods.map((w) => i.pods.find((g) => g.id === w)), f = (w) => w?.runners.reduce((g, x) => g + x.stamina, 0) ?? 0, u = Math.sign(f(c) - f(d)), k = b.push * 1e3;
        this.pop(t.at, "Scrum", 0.5, u ? k : k * 2), this.scrums.push({ pods: t.pods, from: s, until: s + k, way: c && d ? u * (c.team ? -1 : 1) : 0 });
        for (const w of this.bodies.values()) t.pods.includes(w.pod) && (w.side.to = w.side.v = 0);
        break;
      }
      case "pushed":
        if (t.weaker.length > 1)
          for (const c of this.scrums) c.pods.includes(t.weaker[0]) && (c.until = s + b.push * 1e3);
        for (const c of this.bodies.values()) t.weaker.includes(c.pod) && (c.squash.kick(12), c.slosh = 1);
        break;
      case "try": {
        this.knock(R.try), this.clock.wait(1).then(() => this.splash(t.at, { x: t.at.x + (t.team ? 3 : -3), y: t.at.y }, R.try.drops, t.team === 1, 1.5)), this.flights = [], this.lay({ x: t.at.x + (t.team ? -0.2 : 0.2), y: t.at.y + 0.24 }, 2200), this.fans[t.team].hop = s, this.fans[t.team].hops = 4, this.stamp(this.tries[t.team], `${t.points[0]} to ${t.points[1]}`, 2500, () => o.at(22 / 2, 12 / 2), 96);
        break;
      }
    }
  }
  /** Leave the ball on the grass for a while. */
  lay(t, i) {
    this.flights.push({ what: "ball", team: 0, pod: 0, from: t, to: () => t, born: this.clock.now, ms: i, high: 0 });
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
    return this.scrums.some((i) => i.pods.includes(t) && this.clock.now < i.until + 50);
  }
  pay(t, i, o) {
    const s = this.fans[t], n = Math.min(b.stand, i), r = this.purse[t];
    if (s.hop = this.clock.now, s.hops = 1, !r || this.look.calm) {
      this.banked(t);
      return;
    }
    this.owed[t] += o, [{ x: t ? 22 + N / 2 : -N / 2, y: 0.2 }, ...Array.from({ length: n }, (l, a) => Q(t, a))].forEach((l, a) => {
      const h = this.layout.at(l.x, l.y);
      this.flights.push({ what: "cheer", team: t, pod: 0, from: h, to: () => this.purse[t] ?? h, born: this.clock.now + 120 + a * 26, ms: 560 + a % 3 * 60, high: 0, done: a ? void 0 : () => {
        this.owed[t] = 0, this.banked(t);
      } });
    });
  }
  knock(t) {
    this.look.shake && !this.look.calm && (this.trauma = Math.min(1, Math.max(t.trauma, this.trauma + t.trauma * 0.12))), t.stop && (this.clock.freeze(this.look.calm ? t.stop / 2 : t.stop), this.held = !0);
  }
  /** Throw drops away from a blow. They fly, land, run together and dry up. */
  splash(t, i, o, s, n = 1) {
    const { c: r } = this.layout, l = this.layout.at(t.x, t.y), a = this.layout.at(i.x, i.y), h = Math.hypot(l.x - a.x, l.y - a.y) < 1, c = Math.atan2(l.y - a.y, l.x - a.x);
    for (let d = 0; d < Math.round(o * (this.look.calm ? 0.35 : 1)); d++) {
      const f = h ? Math.random() * 6.3 : c + (Math.random() - 0.5) * (d % 3 ? 2.2 : 5.6), u = r * (2 + Math.random() * 8) * n;
      this.drops.push({
        x: l.x + (Math.random() - 0.5) * r * 0.4,
        y: l.y + (Math.random() - 0.5) * r * 0.4,
        vx: Math.cos(f) * u,
        vy: Math.sin(f) * u,
        r: r * (0.05 + Math.random() ** 2 * 0.13) * (n > 1 ? 1.5 : 1),
        air: 110 + Math.random() * 230 * n,
        life: 420 + Math.random() * 620,
        ink: s
      });
    }
    this.most.drops = Math.max(this.most.drops, this.drops.length);
  }
  /** A word that rises from a spot, clear of the runners there: over them, or under them at the top of the pitch, and beside them on an upright one. */
  pop(t, i, o = 0.5, s = 950) {
    const { layout: n, ctx: r } = this, { c: l } = n, a = n.at(t.x, t.y), h = Math.max(15, Math.min(22, l * 0.42));
    if (n.wide) a.y += a.y - l * o - J - h * 0.5 < n.y ? l * 0.8 + J : -l * o;
    else {
      this.font(h, 700);
      const c = r.measureText(i).width, d = c / 2 + l * 0.8;
      a.x += a.x + d + c / 2 > this.w ? -d : d;
    }
    this.popups.push({ at: a, text: i, size: h, born: this.ui, ms: s });
  }
  stamp(t, i = "", o = 1100, s = () => this.layout.at(22 / 2, 12 / 2), n = 56) {
    this.stamps = [{ text: t, sub: i, born: this.clock.now, ms: o, at: s, size: Math.max(24, Math.min(n, n * Math.min(this.w, this.h) / 560)) }];
  }
  // ── time ───────────────────────────────────────────────────
  /** Move everything that is only for show. Returns the match time that passed, none of it while the picture holds still. */
  step(t) {
    const i = this.clock.step(t), o = i / 1e3, s = this.clock.now;
    this.ui += t, this.held = !i;
    for (const n of this.posts.values()) {
      !n.down && this.ui - n.born >= xt && (n.down = !0, n.squash.kick(-9));
      for (const r of [n.size, n.squash]) r.step(t);
      n.gone && this.ui - n.gone > 260 && this.posts.delete(n.id);
    }
    for (const n of this.tees)
      n.row.step(t), n.pop.step(t);
    if (this.popups = this.popups.filter((n) => this.ui - n.born < n.ms), this.flashes = this.flashes.filter((n) => this.ui - n.born < 900), !i) return 0;
    this.trauma = Math.max(0, this.trauma - U.decay * o);
    for (const n of this.bodies.values()) {
      for (const r of [n.size, n.squash, n.side]) r.step(i);
      n.shown += (n.level - n.shown) * (1 - Math.exp(-i / 70)), n.slosh = n.held ? Math.max(n.slosh, 0.6) : n.slosh * Math.exp(-i / 260), n.fly && s - n.fly.born >= n.fly.ms && (n.fly = null, n.squash.kick(9)), n.gone && s - n.gone > 420 && this.bodies.delete(n.id);
    }
    for (const n of this.posts.values()) n.kind !== "kicker" && n.out.step(i);
    for (const n of this.fans) for (const r of n.size) r.step(i);
    return this.flights = this.flights.filter((n) => s - n.born < n.ms ? !0 : (n.done?.(), !1)), this.flow(i, o), this.stamps = this.stamps.filter((n) => s - n.born < n.ms), this.rings = this.rings.filter((n) => s - n.born < 380), this.scrums = this.scrums.filter((n) => s < n.until + mt), i;
  }
  flow(t, i) {
    const { c: o } = this.layout;
    for (const n of this.drops)
      n.air > 0 ? (n.air -= t, n.vx *= Math.exp(-t / 320), n.vy *= Math.exp(-t / 320), n.air <= 0 && (n.vx *= 0.06, n.vy *= 0.06, n.r *= 1.3)) : (n.life -= t, n.life < 380 && (n.r *= Math.exp(-t / 170))), n.x += n.vx * i, n.y += n.vy * i;
    const s = this.drops.filter((n) => n.air <= 0);
    for (let n = 0; n < s.length; n++) for (let r = n + 1; r < s.length; r++) {
      const l = s[n], a = s[r], h = a.x - l.x, c = a.y - l.y, d = Math.hypot(h, c) || 1;
      if (d > o * 0.5 || l.ink !== a.ink) continue;
      const f = o * 0.7 * i / d / 2;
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
    if (t.fly) return B(t.fly.from, t.to, I(Math.min(1, (this.clock.now - t.fly.born) / t.fly.ms)));
    const i = B(t.from, t.to, this.part), o = this.scrums.find((r) => r.pods.includes(t.pod)), s = this.clock.now, n = o ? o.way * We * (s < o.until ? dt((s - o.from) / (o.until - o.from)) : 1 - I(Math.min(1, (s - o.until) / mt))) : 0;
    return { x: i.x + t.aside.x * t.side.x + n, y: i.y + t.aside.y * t.side.x };
  }
  /** The way a runner faces on the screen. */
  facing(t) {
    return this.layout.wide ? t.dir : { x: t.dir.y, y: -t.dir.x };
  }
  /** The spot under a runner's arm, where a pass is caught. */
  carried(t) {
    const i = this.where(t), o = this.layout;
    if (!i || !t) return null;
    const s = o.at(i.x, i.y), [n, r] = Ut(t.kind, this.facing(t), this.arm(t));
    return o.hit(s.x + n * o.c, s.y + r * o.c);
  }
  /** Which arm the ball is under: 1 for the near one, crossing to -1 as a runner steps that way round somebody. */
  arm(t) {
    const i = t.side.x * (t.aside.x && !this.layout.wide ? -1 : 1);
    return i < 0 ? Math.max(-1, 1 + 2 * i / wt) : 1;
  }
  draw(t, i = 0) {
    const { ctx: o, layout: s, scale: n } = this;
    if (this.part = i, this.dyed !== y.id && (this.dyed = y.id, this.paint()), o.setTransform(1, 0, 0, 1, 0, 0), o.clearRect(0, 0, this.canvas.width, this.canvas.height), o.setTransform(n, 0, 0, n, 0, 0), o.lineJoin = o.lineCap = "round", this.trauma > 0 && !this.held) {
      const l = this.trauma ** 2, a = this.clock.now / 34, h = Math.min(1, s.c / 48), c = s.at(22 / 2, 12 / 2), d = (k) => Math.sin(a * k) * 0.6 + Math.sin(a * k * 1.9 + k) * 0.4, f = U.x * l * d(1) * h, u = U.y * l * d(1.3) * h;
      this.most.shake = Math.max(this.most.shake, Math.hypot(f, u)), o.translate(c.x + f, c.y + u), o.rotate(U.roll * l * d(0.8) * Math.PI / 180), o.translate(-c.x, -c.y);
    }
    o.drawImage(this.grass, 0, 0, this.w, this.h), this.drawSeats();
    for (const l of [0, 1]) this.drawGround(l);
    this.under?.(o, s);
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
    const { layout: t, scale: i } = this, { c: o } = t, s = this.grass.getContext("2d");
    s.setTransform(i, 0, 0, i, 0, 0), s.clearRect(0, 0, this.w, this.h);
    const n = t.box(0, 0, 22, 12), r = Math.min(13, o * 0.3), l = Math.max(1.5, o * 0.045);
    s.save(), s.beginPath(), s.roundRect(n.x, n.y, n.w, n.h, r), s.clip();
    const a = (d, f) => {
      const u = t.box(d, 0, f, 12);
      s.fillRect(u.x, u.y, u.w, u.h);
    };
    for (const d of [0, 1])
      s.fillStyle = y.pitch[d], a(d ? 22 / 2 : 0, 22 / 2);
    s.fillStyle = `${y.chalk}22`;
    for (let d = 1; d < 21; d += 4) a(d, 2);
    s.strokeStyle = y.chalk, s.lineWidth = l;
    for (const d of [0, 1]) {
      const f = t.box(d ? 21 : 0, 0, 1, 12), u = o * 0.42;
      s.save(), s.beginPath(), s.rect(f.x, f.y, f.w, f.h), s.clip(), s.globalAlpha = 0.6, s.beginPath();
      for (let k = -f.h; k < f.w + f.h; k += u)
        s.moveTo(f.x + k, f.y + f.h), s.lineTo(f.x + k + f.h, f.y);
      s.stroke(), s.restore();
    }
    const h = (d, f, u = []) => {
      const k = t.at(d, 0), w = t.at(d, 12);
      s.setLineDash(u.map((g) => g * o)), s.lineWidth = f, s.beginPath(), s.moveTo(k.x, k.y), s.lineTo(w.x, w.y), s.stroke();
    }, c = 1 / 5;
    for (const d of [1, 21]) h(d, l * 1.8);
    for (const d of [1 + 22 * c, 21 - 22 * c, 22 / 2]) h(d, l);
    for (const d of [22 / 2 - 10 * c, 22 / 2 + 10 * c]) h(d, l, [0.36, 0.24]);
    s.setLineDash([]), s.restore(), s.strokeStyle = s.fillStyle = y.chalk, s.lineWidth = l * 1.6;
    for (const d of [1, 21]) {
      const [f, u] = [-1, 1].map((k) => t.at(d, 6 + k * 2.8 * c));
      s.beginPath(), s.moveTo(f.x, f.y), s.lineTo(u.x, u.y), s.stroke();
      for (const k of [f, u])
        s.beginPath(), s.arc(k.x, k.y, o * 0.1, 0, 7), s.fill();
    }
    s.beginPath(), s.roundRect(n.x, n.y, n.w, n.h, r), s.strokeStyle = y.line, s.lineWidth = 1.5, s.stroke();
  }
  drawSeats() {
    const { ctx: t, layout: i } = this;
    t.strokeStyle = y.text, t.lineWidth = 1.5, t.globalAlpha = 0.35;
    for (const o of [0, 1]) for (let s = 0; s < b.stand; s++) {
      if (this.fans[o].size[s].x > 0.9) continue;
      const n = Q(o, s), r = i.at(n.x, n.y);
      t.beginPath(), t.arc(r.x, r.y, i.c * 0.24, 0, 7), t.stroke();
    }
    t.globalAlpha = 1;
  }
  drawFans() {
    const { ctx: t, layout: i } = this, { c: o } = i;
    for (const s of [0, 1]) {
      const n = this.fans[s], r = i.ahead(s);
      for (let l = 0; l < b.stand; l++) {
        const a = n.size[l].x;
        if (a < 0.05) continue;
        const h = (this.clock.now - n.hop - l * 24) / 380, c = h > 0 && h < n.hops ? Math.abs(Math.sin(h * Math.PI)) : 0, d = Q(s, l), f = i.at(d.x, d.y);
        De(t, s, f.x, f.y - (this.look.calm ? 0 : c * o * 0.34), o * a, r);
      }
    }
  }
  /** Your half, ruled into cells, while you have a defender in hand. */
  drawGround(t) {
    const { ctx: i, layout: o } = this, s = this.hands[t];
    if (!s.kind) return;
    const n = t ? 13 : 1, r = o.box(n, 0, 8, 12);
    if (i.fillStyle = `${y.chalk}55`, i.fillRect(r.x, r.y, r.w, r.h), s.at >= 0 && s.by !== "mouse" && V(t, s.at)) {
      i.fillStyle = `${y.accent[1]}4D`;
      for (const l of [o.box(n, M(s.at), 8, 1), o.box(A(s.at), 0, 1, 12)]) i.fillRect(l.x, l.y, l.w, l.h);
    }
    i.strokeStyle = `${y.line}38`, i.lineWidth = 1, i.beginPath();
    for (let l = 0; l <= 8; l++) {
      const a = o.at(n + l, 0), h = o.at(n + l, 12);
      i.moveTo(a.x, a.y), i.lineTo(h.x, h.y);
    }
    for (let l = 0; l <= 12; l++) {
      const a = o.at(n, l), h = o.at(n + 8, l);
      i.moveTo(a.x, a.y), i.lineTo(h.x, h.y);
    }
    i.stroke(), i.strokeStyle = `${y.line}8C`, i.lineWidth = Math.max(1.5, o.c * 0.05), i.beginPath();
    for (const l of s.blocked) if (l !== s.built) {
      const a = o.at(A(l) + 0.5, M(l) + 0.5), h = o.c * 0.14;
      i.moveTo(a.x - h, a.y - h), i.lineTo(a.x + h, a.y + h), i.moveTo(a.x + h, a.y - h), i.lineTo(a.x - h, a.y + h);
    }
    i.stroke();
  }
  /** The corners of a route in pixels. */
  bends(t, i) {
    const o = t.map((s) => this.layout.at(A(s) + 0.5, M(s) + 0.5 + this.lanes[i]));
    return o.filter((s, n) => !n || n === o.length - 1 || Math.abs((s.x - o[n - 1].x) * (o[n + 1].y - s.y) - (s.y - o[n - 1].y) * (o[n + 1].x - s.x)) > 0.01);
  }
  trace(t, i = 1) {
    const { ctx: o } = this, s = this.layout.c * 0.3;
    let n = i * t.reduce((r, l, a) => r + (a ? Math.hypot(l.x - t[a - 1].x, l.y - t[a - 1].y) : 0), 0);
    if (o.beginPath(), !(t.length < 2)) {
      o.moveTo(t[0].x, t[0].y);
      for (let r = 1; r < t.length; r++) {
        const l = t[r - 1], a = t[r], h = Math.hypot(a.x - l.x, a.y - l.y) || 1;
        if (n < h) {
          o.lineTo(l.x + (a.x - l.x) * n / h, l.y + (a.y - l.y) * n / h);
          return;
        }
        n -= h, r < t.length - 1 ? o.arcTo(a.x, a.y, t[r + 1].x, t[r + 1].y, s) : o.lineTo(a.x, a.y);
      }
    }
  }
  /** A team's way to the try line: chalk, dashed, moving the way its runners will. Away's dashes are short, so the two differ by more than colour. */
  drawLine(t) {
    const { ctx: i, layout: o } = this, { c: s } = o, n = this.lines[t], r = this.ui - n.born, l = this.ui - n.lit < 900, a = (c, d, f = 1) => {
      if (c.length < 2 || d <= 0) return;
      const u = this.bends(c, t);
      i.globalAlpha = d, i.setLineDash(qe[t].map((k) => k * s)), i.lineDashOffset = -(this.beat / 1e3) * s * 0.8;
      for (const [k, w] of [[y.chalk, 0.2], [q(t)[1], 0.095]])
        this.trace(u, f), i.strokeStyle = k, i.lineWidth = s * w * (l ? 1.6 : 1), i.stroke();
      i.setLineDash([]), i.globalAlpha = 1;
    }, h = this.hands[t ? 0 : 1].detour;
    a(n.was, this.look.calm ? 0 : 1 - r / 260), a(n.now, h ? 0.3 : 1, this.look.calm ? 1 : dt(Math.min(1, r / 520))), h && (a(h, 1), n.seen = h.join());
  }
  /** The kick-off spot: a ball on its tee, on a tab that slides along the line. */
  drawTee(t, i) {
    const { ctx: o, layout: s } = this, { c: n } = s, r = this.tees[i], l = t.sides[i], a = s.at(i ? 22 - 0.5 : 0.5, r.row.x + 0.5), h = 1 + r.pop.x * 0.6, c = n * 0.76 * h, f = [...this.bodies.values()].some((u) => u.team === i && u.ball && (u.to.x <= 0 || u.to.x >= 22)) || t.phase !== "play" || t.tick - l.sent >= m(b.sendGap) && !t.hooter;
    if (o.beginPath(), o.roundRect(a.x - c / 2, a.y - c / 2, c, c, n * 0.09), o.fillStyle = q(i)[1], o.fill(), o.strokeStyle = y.line, o.lineWidth = Math.max(1.5, n * 0.045), o.stroke(), f) $(o, a.x, a.y, n, s.wide ? 0 : -Math.PI / 2, 1.15);
    else {
      const u = Math.min(1, (t.tick - l.sent) / m(b.sendGap)), k = n * 0.1;
      o.fillStyle = `${y.light}B3`, o.fillRect(a.x - c / 2 + k, a.y + c / 2 - k - (c - k * 2) * u, c - k * 2, (c - k * 2) * u);
    }
    if (!(!this.people.includes(i) || this.hands[i].kind)) {
      o.fillStyle = y.line;
      for (const u of [-1, 1]) {
        const k = s.at(i ? 21.5 : 0.5, r.row.x + 0.5 + u * 0.6), w = n * 0.13;
        o.beginPath();
        for (const [g, x] of [[-1, 0], [1, 0], [0, 1.1]]) s.wide ? o.lineTo(k.x + g * w, k.y + x * u * w) : o.lineTo(k.x + x * u * w, k.y + g * w);
        o.closePath(), o.fill();
      }
    }
  }
  drawRings() {
    const { ctx: t, layout: i } = this;
    for (const o of this.rings) {
      const s = (this.clock.now - o.born) / 380, n = i.at(o.at.x, o.at.y);
      t.globalAlpha = 1 - s, t.beginPath(), t.arc(n.x, n.y, i.c * o.r * I(s), 0, 7), t.strokeStyle = y.line, t.lineWidth = i.c * 0.09 * (1 - s) + 1, t.stroke(), t.globalAlpha = 1;
    }
    for (const o of this.flashes) {
      const s = (this.ui - o.born) / 900, n = i.box(A(o.cell), M(o.cell), 1, 1);
      t.globalAlpha = this.look.flash && !this.look.calm ? 0.35 + 0.65 * Math.abs(Math.cos(s * Math.PI * 2)) : 1, t.fillStyle = y.accent[1], t.beginPath(), t.roundRect(n.x + 1, n.y + 1, n.w - 2, n.h - 2, i.c * 0.08), t.fill(), t.strokeStyle = y.line, t.lineWidth = 2.5, t.stroke(), t.globalAlpha = 1;
    }
  }
  /** Returns what goes over everything else: arms and the ball. */
  drawPlayers() {
    const { ctx: t, layout: i } = this, { c: o } = i, s = this.clock.now, n = [], r = [], l = (h) => !this.look.calm && (s + h * 17) % 4300 < 110, a = i.box(0, -1, 22, 14);
    for (const h of this.posts.values()) {
      const c = F(h.cell), d = i.at(c.x, c.y), f = h.holds ? this.bodies.get(h.holds) : void 0, u = this.where(f), k = u ? i.at(u.x, u.y) : null;
      u && (h.at = u);
      const w = h.at ? Math.max(0, h.out.x) * (h.kind === "tackler" ? 0.38 : h.kind === "punter" ? 0.5 : 0) : 0, g = h.at ? B(c, h.at, w) : c, x = i.at(g.x, g.y), O = this.look.calm ? 0 : 1 - xe(Math.min(1, (this.ui - h.born) / xt)), S = k ?? (h.kind === "punter" && h.at && h.out.x > 0.05 ? i.at(h.at.x, h.at.y) : null), E = !!S && (S.x - x.x) * (h.team ? -1 : 1) < -o * 0.2;
      k && r.push(() => Pe(t, h.team, x, B(x, k, Math.min(1, Math.max(h.out.x, o * 0.55 / Math.hypot(k.x - x.x, k.y - x.y)))), o)), n.push({ y: x.y, draw: () => {
        t.globalAlpha = Math.min(1, Math.max(0, h.size.x)), this.shade((d.x + x.x) / 2, (d.y + x.y) / 2 + o * 0.4, o * 0.36), yt(t, h.kind, h.team, x.x, x.y - O * o * 0.9, o * Math.max(0.05, h.size.x), { squash: this.look.calm ? 0 : h.squash.x, out: Math.max(0, Math.min(1.2, h.out.x)), shut: l(h.seed), lit: this.look.flash && s < h.lit, back: E, busy: !!k }), t.globalAlpha = 1;
      } });
    }
    for (const h of this.bodies.values()) {
      const c = this.where(h), d = h.gone ? Math.max(0, 1 - (s - h.gone) / 420) : 1, f = i.at(c.x, c.y), u = h.fly ? Math.min(1, (s - h.fly.born) / h.fly.ms) : 0, k = h.fly ? Math.sin(u * Math.PI) * o * 1.1 : 0, w = Math.abs(h.to.x - h.from.x) + Math.abs(h.to.y - h.from.y) > 1e-3, g = w && !this.look.calm && !h.fly ? Math.abs(Math.sin((c.x + c.y) * 3.6 + h.seed)) * o * 0.07 : 0, x = this.pushing(h.pod), O = (h.held || x) && !this.look.calm ? Math.sin(s / 24 + h.seed) * o * 0.02 : 0, S = this.facing(h), E = f.x + O, Y = f.y, Yt = h.ball && this.flights.some((lt) => lt.what === "ball" && lt.pod === h.pod);
      n.push({ y: f.y + 0.1, draw: () => {
        t.save(), t.beginPath(), t.rect(a.x, a.y, a.w, a.h), t.clip(), t.globalAlpha = d * Math.min(1, Math.max(0, h.size.x * 1.5)), this.shade(E, Y + o * 0.4, o * (0.34 - k / o * 0.08)), Le(t, h.kind, h.team, E, Y - k - g, o * 0.96 * Math.max(0.05, h.size.x), {
          ahead: S,
          level: h.shown,
          slosh: this.look.calm ? 0 : Math.min(1, h.slosh + (w ? 0.12 : 0)),
          now: this.beat + h.seed,
          squash: this.look.calm ? 0 : h.squash.x + (x ? 0.12 : 0),
          lit: this.look.flash && s < h.lit,
          shut: l(h.seed),
          spin: h.fly && !this.look.calm ? u * Math.PI * 2 * (h.team ? 1 : -1) : 0
        }), t.restore();
      } }), h.ball && !Yt && c.x > 0 && c.x < 22 && r.push(() => Gt(t, h.kind, E, Y - k - g, o, S, this.arm(h)));
    }
    return n.sort((h, c) => h.y - c.y).forEach((h) => h.draw()), r;
  }
  shade(t, i, o) {
    const { ctx: s } = this;
    s.beginPath(), s.ellipse(t, i, Math.max(1, o), Math.max(1, o * 0.3), 0, 0, 7), s.fillStyle = `${y.dark}2B`, s.fill();
  }
  /** The defender in your hand, over the cell it would go in, and the reach of one you have picked out. */
  drawHand(t) {
    const { ctx: i, layout: o } = this, { c: s } = o, n = this.hands[t], r = (c, d) => {
      if (!d) return;
      const f = o.at(A(c) + 0.5, M(c) + 0.5);
      i.beginPath(), i.arc(f.x, f.y, d * s, 0, 7), i.fillStyle = `${y.chalk}4D`, i.fill(), i.setLineDash([6, 5]), i.strokeStyle = y.line, i.lineWidth = 2, i.stroke(), i.setLineDash([]);
    }, l = (c) => {
      const d = o.box(A(c), M(c), 1, 1);
      i.beginPath(), i.roundRect(d.x, d.y, d.w, d.h, s * 0.1), i.strokeStyle = y.line, i.lineWidth = 3, i.stroke();
    };
    if (n.sell >= 0) {
      const c = [...this.posts.values()].find((d) => d.cell === n.sell && !d.gone);
      c && (r(n.sell, v[c.kind].reach), l(n.sell));
    }
    if (!n.kind || n.at < 0 || n.at === n.built) return;
    const a = [...this.posts.values()].find((c) => c.team === t && c.cell === n.at && !c.gone);
    if (a) {
      r(n.at, v[a.kind].reach), l(n.at);
      return;
    }
    const h = o.at(A(n.at) + 0.5, M(n.at) + 0.5);
    (!n.why || n.why === "cheers") && r(n.at, v[n.kind].reach), i.globalAlpha = n.why ? 0.45 : 0.9, yt(i, n.kind, t, h.x, h.y, s, {}), i.globalAlpha = 1, l(n.at);
  }
  /** Words over a hand: the price, or why not. Clear of the finger that is pressing there. */
  drawBubble(t) {
    const { ctx: i, layout: o } = this, s = this.hands[t], n = s.kind ? s.at : s.sell;
    if (n < 0 || !s.say || n === s.built) return;
    const r = o.box(A(n), M(n), 1, 1), l = s.by === "touch" ? 46 : 8, a = 30;
    this.font(15);
    const h = i.measureText(s.say).width + 26, c = Math.max(h / 2 + 6, Math.min(this.w - h / 2 - 6, r.x + r.w / 2)), d = r.y - l - a / 2, f = d < a / 2 + 4 ? r.y + r.h + l + a / 2 : d, u = this.board && (this.clock.paused || s.by !== "touch") && !o.wide && !t ? Math.max(f, o.at(9, 0).y + a / 2 + 4) : f;
    this.chip(s.say, c, u, h, a, 1, !!s.why);
  }
  balls() {
    const { c: t } = this.layout, i = this.clock.now, o = this.drops.map((s) => s);
    for (const s of this.flights) {
      const n = (i - s.born) / s.ms;
      if (s.what !== "cheer" || n < 0) continue;
      const r = s.to(), l = n * n * (3 - 2 * n), a = B(s.from, r, l);
      o.push({ x: a.x, y: a.y - Math.sin(l * Math.PI) * 26, r: Math.max(4, t * 0.13) * (1 - 0.35 * n), ink: s.team === 1 });
    }
    return o;
  }
  /** A pass or a kick: up and over, end over end, with its shadow on the grass. */
  drawFlight(t) {
    const { layout: i } = this, { c: o } = i, s = Math.min(1, (this.clock.now - t.born) / t.ms), n = B(t.from, t.to(), s), r = i.at(n.x, n.y), l = Math.sin(s * Math.PI) * t.high;
    this.ctx.globalAlpha = t.high ? 1 : Math.min(1, t.ms * (1 - s) / 150), this.shade(r.x, r.y + o * 0.3, o * 0.2), $(this.ctx, r.x, r.y - l * o, o, this.look.calm || !t.high ? 0 : s * Math.PI * (t.high > 1.5 ? 4 : 2), 1.15 + l * 0.2), this.ctx.globalAlpha = 1;
  }
  // ── words ──────────────────────────────────────────────────
  font(t, i = 600) {
    this.ctx.font = `${i} ${t}px Geist, system-ui, sans-serif`;
  }
  /** A small raised label. */
  chip(t, i, o, s, n, r = 1, l = !1) {
    const { ctx: a } = this;
    a.save(), a.translate(i, o), a.scale(r, r), a.beginPath(), a.roundRect(-s / 2, -n / 2, s, n, n / 2), a.fillStyle = l ? y.text : y.page, a.fill(), a.strokeStyle = l ? y.page : y.text, a.lineWidth = 1.5, a.stroke(), a.fillStyle = l ? y.page : y.text, a.textAlign = "center", a.textBaseline = "middle", a.fillText(t, 0, n * 0.04), a.restore();
  }
  drawPopup(t) {
    const { ctx: i } = this, o = (this.ui - t.born) / t.ms, s = this.look.calm ? 1 : o < 0.16 ? ft(o / 0.16) : 1;
    i.save(), i.globalAlpha = o > 0.7 ? 1 - (o - 0.7) / 0.3 : 1, this.font(t.size, 700);
    const n = i.measureText(t.text).width / 2 + 8;
    i.translate(Math.max(n, Math.min(this.w - n, t.at.x)), Math.max(t.size, t.at.y - (this.look.calm ? 10 : 6 + (J - 6) * I(o)))), i.scale(s, s), i.textAlign = "center", i.textBaseline = "middle", i.lineWidth = 6, i.strokeStyle = y.page, i.strokeText(t.text, 0, 0), i.fillStyle = y.text, i.fillText(t.text, 0, 0), i.restore();
  }
  drawStamp(t) {
    const { ctx: i } = this, o = this.clock.now - t.born, s = t.ms - o, n = t.at(), r = this.look.calm ? 1 : o < 220 ? 1.7 - 0.7 * ft(Math.min(1, o / 220)) : 1;
    i.save(), i.globalAlpha = Math.max(0, Math.min(1, o / 90, s / 160));
    const l = Math.max(15, t.size * 0.36);
    this.font(t.size);
    let a = i.measureText(t.text).width;
    this.font(l, 500), t.sub && (a = Math.max(a, i.measureText(t.sub).width));
    const h = t.size * 1.4 + (t.sub ? l * 1.5 : 0), c = Math.min(this.w / 2, a / 2 + 34);
    i.translate(Math.max(c, Math.min(this.w - c, n.x)), n.y), i.scale(r, r), i.beginPath(), i.roundRect(-a / 2 - 28, -h / 2, a + 56, h, 17), i.fillStyle = y.page, i.fill(), i.strokeStyle = y.text, i.lineWidth = 1.5, i.stroke(), i.textAlign = "center", i.textBaseline = "middle", i.fillStyle = y.text, this.font(t.size), i.fillText(t.text, 0, t.sub ? -l * 0.68 : t.size * 0.04), t.sub && (this.font(l, 500), i.fillStyle = y.mute, i.fillText(t.sub, 0, t.size * 0.58)), i.restore();
  }
}
const Ht = 2, _e = 20, is = (e, t, i) => ({ team: e, style: t, seed: i | 0, wait: 1, moved: -m(Ht) });
function D(e) {
  e.seed = e.seed + 1831565813 | 0;
  let t = Math.imul(e.seed ^ e.seed >>> 15, 1 | e.seed);
  return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const $t = (e, t) => t[Math.floor(D(e) * t.length)];
function gt(e, t) {
  const i = Object.entries(t);
  let o = D(e) * i.reduce((s, [, n]) => s + n, 0);
  return (i.find(([, s]) => (o -= s) <= 0) ?? i[i.length - 1])[0];
}
function Ie(e, t, i) {
  switch (i.do) {
    case "aim":
      return ie(e, t, i.row), [];
    case "send":
      return oe(e, t, i.kind);
    case "build":
      return ne(e, t, i.cell, i.kind);
    case "sell":
      return ae(e, t, i.cell);
  }
}
function os(e, t) {
  if (e.phase === "over" || e.phase === "try" || --t.wait > 0) return [];
  t.wait = m(t.style.think);
  const i = Ne(e, t);
  return i ? Ie(e, t.team, i) : [];
}
function Ne(e, t) {
  const { team: i, style: o, plan: s } = t, n = e.sides[i];
  if (s) {
    const l = tt(e, i, s.kind);
    if (!l && e.tick >= s.at)
      return --s.left || (t.plan = void 0), { do: "send", kind: s.kind };
    l && l !== "busy" && (t.plan = void 0);
  }
  if (je(e, i)) {
    const l = t.want && t.want.defender !== "bag" && n.cheers >= v[t.want.defender].cost ? t.want.defender : "tackler", a = n.cheers >= v[l].cost ? St(e, t, l) : -1;
    if (a >= 0) return { do: "build", cell: a, kind: l };
  }
  if (t.plan) return null;
  const r = D(t) < o.careless;
  if ((!t.want || e.tick >= t.want.until) && (t.want = { runner: gt(t, o.runners), defender: gt(t, o.defenders), until: e.tick + m(_e) }), D(t) < o.nerve && e.phase === "play") {
    const l = t.want.runner;
    if (tt(e, i, l)) return null;
    const a = r ? Math.floor(D(t) * 12) : Ue(e, t);
    return a !== n.row && (t.moved = e.tick), t.want = void 0, t.plan = { kind: l, left: o.wave, at: t.moved + m(Ht) }, { do: "aim", row: a };
  }
  if (r || He(e, i) < 0.75) {
    const l = t.want.defender;
    if (n.cheers < v[l].cost) return null;
    if (e.defenders.filter((h) => h.team === i).length >= b.most) return { do: "sell", cell: $e(e, i) };
    const a = r ? Ge(e, t, l) : St(e, t, l);
    if (a >= 0)
      return t.want = void 0, { do: "build", cell: a, kind: l };
  }
  return null;
}
const vt = Array.from({ length: 22 * 12 }, (e, t) => t), rt = Object.fromEntries(Object.entries(v).map(([e, t]) => [e, vt.map((i) => vt.filter((o) => t.reach > 0 && C(F(i), F(o)) <= t.reach))])), Vt = (e, t, i) => ot(e.steps[t], t, P(_(t), i)), Z = Array.from({ length: 12 }, (e, t) => t);
function Xt(e, t) {
  const i = /* @__PURE__ */ new Map(), o = (r, l) => {
    for (const a of r) i.set(a, (i.get(a) ?? 0) + l);
  }, { rows: s, row: n } = e.sides[t];
  for (const r of Z) o(Vt(e, t, r), 1 + 2 * s.filter((l) => l === r).length + (r === n ? 2 : 0));
  for (const r of e.pods) if (r.team === t) for (const l of r.runners) o(ot(e.steps[t], t, l.cell, r.lean), 2);
  return i;
}
function ze(e, t) {
  const i = e.defenders.filter((o) => o.team !== t && o.kind !== "bag");
  return Z.map((o) => {
    const s = new Set(Vt(e, t, o));
    return i.filter((n) => rt[n.kind][n.cell].some((r) => s.has(r))).length;
  });
}
function Ue(e, t) {
  const i = ze(e, t.team).map((s, n) => s + t.style.middle * Math.abs(n - 5.5) * 0.4), o = Math.min(...i);
  return $t(t, Z.filter((s) => i[s] <= o + 1));
}
const Mt = (e, t) => Z.reduce((i, o) => {
  const s = e[P(_(t), o)];
  return i + (s < 0 ? 99 : Math.min(s, 99));
}, 0) / 12;
function St(e, t, i) {
  const o = t.team, s = o ? 0 : 1, n = Xt(e, s), r = Mt(e.steps[s], s), l = e.defenders.filter((c) => c.team === o);
  let a = Zt(e, t).map((c) => {
    let d = i === "bag" ? n.get(c) ?? 0 : rt[i][c].reduce((f, u) => f + (u === c ? 0 : n.get(u) ?? 0), 0);
    if (i !== "bag")
      for (const f of l) C(F(f.cell), F(c)) < 2 && (d *= 0.7);
    return { at: c, s: d };
  }).filter((c) => c.s > 0).sort((c, d) => d.s - c.s);
  const h = (c) => {
    const d = Ct(e.walls[s], s, c);
    return d ? Mt(d, s) - r : 0;
  };
  if (i === "bag") a = a.slice(0, 12).map(({ at: c }) => ({ at: c, s: h(c) })).filter((c) => c.s > 0);
  else for (const c of a.slice(0, 10)) c.s += h(c.at) * 4;
  return a.sort((c, d) => d.s - c.s).find((c) => !at(e, o, c.at, i))?.at ?? -1;
}
function Zt(e, t) {
  const i = t.team, o = Math.floor(D(t) * 12), s = D(t) < 0.5 ? 1 : -1, n = new Set(e.defenders.map((l) => l.cell)), r = [];
  for (let l = 0; l < 12; l++) for (let a = 0; a < 22; a++) {
    const h = P(_(i) + a * it(i), ((o + l * s) % 12 + 12) % 12);
    V(i, h) && !n.has(h) && r.push(h);
  }
  return r;
}
function Ge(e, t, i) {
  const o = Zt(e, t);
  for (let s = 0; s < 12 && o.length; s++) {
    const n = $t(t, o);
    if (!at(e, t.team, n, i)) return n;
  }
  return -1;
}
function je(e, t) {
  return e.pods.some((i) => {
    const o = i.runners.find((s) => s.id === i.ball);
    return i.team !== t && e.steps[i.team][o.cell] <= 22 / 2 && !e.defenders.some((s) => s.team === t && s.kind !== "bag" && C(o, F(s.cell)) <= v[s.kind].reach);
  });
}
function He(e, t) {
  const i = new Set(e.defenders.filter((n) => n.team === t).flatMap((n) => rt[n.kind][n.cell]));
  let o = 0, s = 0;
  for (const [n, r] of Xt(e, t ? 0 : 1)) V(t, n) && (o += r, i.has(n) && (s += r));
  return o ? s / o : 1;
}
function $e(e, t) {
  return e.defenders.filter((i) => i.team === t).reduce((i, o) => Ft(o) < Ft(i) ? o : i).cell;
}
const Ft = (e) => e.tackles + (e.kind === "bag" ? 0 : 5);
export {
  Qe as COACHES,
  Xe as COLS,
  v as DEFENDERS,
  Ke as DEFENDER_IDS,
  X as HZ,
  Ze as ROWS,
  b as RULES,
  T as RUNNERS,
  Je as RUNNER_IDS,
  ss as Scene,
  Ye as ZONE,
  C as apart,
  ne as build,
  at as buildBlock,
  P as cell,
  F as centre,
  os as coach,
  A as col,
  $ as drawBall,
  Gt as drawCarried,
  yt as drawDefender,
  De as drawFan,
  Le as drawRunner,
  j as flow,
  V as ground,
  le as income,
  Ie as make,
  is as newCoach,
  kt as newHand,
  ts as newMatch,
  Ot as next,
  nt as order,
  ot as route,
  M as row,
  ze as rows,
  ae as sell,
  oe as send,
  _ as start,
  es as step,
  y as theme,
  m as ticks,
  Ct as tryWall
};
