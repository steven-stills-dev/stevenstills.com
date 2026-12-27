// SCRUM's rules, players and pitch, bundled from the game by scripts/scrum/build.ts. Change them there.
var pe = Object.defineProperty;
var ye = (e, t, s) => t in e ? pe(e, t, { enumerable: !0, configurable: !0, writable: !0, value: s }) : e[t] = s;
var m = (e, t, s) => ye(e, typeof t != "symbol" ? t + "" : t, s);
const gs = 16, Ms = 8, Ss = 6, w = {
  match: 180,
  /** Three, two, one before kick-off. */
  ready: 3,
  /** Play stops for a try, and its kick is taken part of the way through. */
  celebrate: 2.5,
  convert: 1.3,
  /** After the hooter play runs on until the ball is dead, for no longer than this. */
  hooter: 10,
  points: 5,
  extra: 2,
  /** The chance of a kick going over, from under the posts and from the touchline. */
  near: 0.9,
  far: 0.4,
  cheers: 5,
  /** The most a team can bank. */
  bank: 10,
  shown: 50,
  payday: 5,
  income: 1,
  refund: 0.5,
  /** Cheers collected, tackles and kicks over all charge the crowd up. When it is full the next send is a superstar. */
  psyched: 80,
  psycheKick: 3,
  starPace: 2,
  starCharge: 0.9,
  pod: 3,
  gap: 0.5,
  sendGap: 1.5,
  /** A coach's runners show at its line for this long before they set off. */
  warning: 1.5,
  pass: 2,
  /** Runners who meet stop for the dice, for this long. */
  clash: 1,
  meet: 0.7,
  /** Free of tacklers after breaking a hold, and of boots after being punted. */
  loose: 1,
  still: 3,
  punted: 0.45,
  kicked: 0.5
}, ke = (e) => e * w.shown, X = { reach: 0, power: 0, rate: 0, hold: 0, back: 0, splash: 0, from: 0, life: 0, soft: !1, quiet: 0 }, S = {
  tackler: { ...X, name: "Tackler", cost: 2, line: "Grabs and holds", reach: 1.5, power: 34, rate: 1.2, hold: 1.4, life: 15 },
  cheerleader: { ...X, name: "Cheerleader", cost: 2, line: "Wins cheers, blocks nobody", rate: 10, soft: !0, quiet: 10 },
  punter: { ...X, name: "Punter", cost: 3, line: "Boots a runner back", reach: 1.6, rate: 2.2, back: 2 },
  kicker: { ...X, name: "Kicker", cost: 3, line: "Kicks from two squares off", reach: 2.4, power: 30, rate: 2.4, splash: 1, from: 60 }
}, Z = { armour: 0, breaks: !1, spread: !1, from: 0 }, C = {
  runner: { ...Z, name: "Runner", cost: 2, line: "Three in single file", speed: 1.8, stamina: 44 },
  winger: { ...Z, name: "Winger", cost: 2, line: "Fast, across three lanes", speed: 2.4, stamina: 60, spread: !0 },
  forward: { ...Z, name: "Forward", cost: 3, line: "Slow, hard to stop", speed: 1.5, stamina: 80, armour: 0.2, from: 60 },
  breaker: { ...Z, name: "Breaker", cost: 4, line: "Breaks out of tackles", speed: 1.6, stamina: 120, breaks: !0, from: 120 }
}, vs = Object.keys(S), me = Object.keys(C), Fs = {
  sunday: { name: "Sunday League", line: "Plays for fun and leaves gaps", runners: { runner: 1, winger: 0.5, forward: 0.5, breaker: 0.3 }, defenders: { tackler: 2, cheerleader: 1, punter: 1, kicker: 1.5 }, nerve: 0.45, think: 2, careless: 0.5, crowd: 0.55, opening: 0, crew: 3, most: 7 },
  boot: { name: "The Boot", line: "Kicks you back and cheers loud", runners: { runner: 1, winger: 1.5, forward: 1, breaker: 0.7 }, defenders: { tackler: 2, cheerleader: 2, punter: 2, kicker: 1.5 }, nerve: 0.55, think: 1, careless: 0.15, crowd: 1, opening: 2, crew: 4 },
  pack: { name: "The Pack", line: "Tacklers everywhere, waves of runners", runners: { runner: 1, winger: 1, forward: 1.5, breaker: 1 }, defenders: { tackler: 4, cheerleader: 2, punter: 1, kicker: 1.5 }, nerve: 0.55, think: 0.7, careless: 0.08, crowd: 1, opening: 2, crew: 5 }
}, B = (e, t) => t * 16 + e, O = (e) => e % 16, g = (e) => Math.floor(e / 16), Ut = Math.floor(7 / 2), V = (e) => e ? -1 : 1, G = (e) => e ? 15 : 0, Gt = (e) => e ? 0 : 15, we = (e, t) => e ? 15 - t : t, at = (e, t) => {
  const s = we(e, O(t));
  return s >= 1 && s <= 6;
};
function $t(e) {
  const t = O(e), s = g(e), a = [];
  return t < 15 && a.push(e + 1), t > 0 && a.push(e - 1), s < 7 && a.push(e + 16), s > 0 && a.push(e - 16), a;
}
function et(e, t) {
  const s = new Int16Array(128).fill(-1), a = [];
  for (let o = 0; o < 8; o++) {
    const i = B(Gt(t), o);
    s[i] = 0, a.push(i);
  }
  for (let o = 0; o < a.length; o++) for (const i of $t(a[o]))
    e[i] || s[i] >= 0 || (s[i] = s[a[o]] + 1, a.push(i));
  return s;
}
const jt = (e) => e < 8 / 2 ? 1 : -1;
function Ht(e, t, s, a) {
  let o = s, i = -1;
  for (const n of $t(s)) {
    if (e[n] < 0 || e[n] !== e[s] - 1) continue;
    const h = g(n) !== g(s) ? g(n) - g(s) === a ? 1 : 0 : n - s === V(t) ? 3 : 2;
    h > i && (o = n, i = h);
  }
  return o;
}
function mt(e, t, s, a = jt(g(s))) {
  const o = [s];
  for (; e[o[o.length - 1]] > 0; ) o.push(Ht(e, t, o[o.length - 1], a));
  return o;
}
function Vt(e, t, s, a = []) {
  if (e[s]) return null;
  e[s] = 1;
  const o = et(e, t);
  return e[s] = 0, Array.from({ length: 8 }, (n, h) => B(G(t), h)).some((n) => o[n] >= 0) && a.every((n) => n !== s && o[n] >= 0) ? o : null;
}
const $ = 30, M = (e) => Math.round(e * $), st = 4096, be = Object.fromEntries(Object.entries(C).map(([e, t]) => [e, Math.round(t.speed / $ * st) / st])), xe = Math.round(w.gap * st) / st, F = (e) => ({ x: O(e) + 0.5, y: g(e) + 0.5 }), L = (e, t) => Math.hypot(e.x - t.x, e.y - t.y), ge = [0, 1], z = (e) => e ? 0 : 1, ot = (e) => e.tick + e.first & 1 ? [1, 0] : [0, 1], wt = (e) => [e.sides[0].points, e.sides[1].points];
function T(e) {
  e.seed = e.seed + 1831565813 | 0;
  let t = Math.imul(e.seed ^ e.seed >>> 15, 1 | e.seed);
  return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
}
function Rs({ crowd: e = [1, 1], coached: t = [!1, !1], first: s = 0, seed: a = 1 } = {}) {
  const o = (n) => ({
    cheers: Math.round(w.cheers * e[n]),
    psyche: 0,
    row: Ut,
    pods: 0,
    stars: 0,
    rows: [],
    sent: -1e6,
    tries: 0,
    kicks: 0,
    points: 0,
    tackles: 0,
    turnovers: 0,
    crowd: e[n],
    coached: t[n]
  }), i = [new Uint8Array(128), new Uint8Array(128)];
  return {
    tick: 0,
    phase: "ready",
    wait: M(w.ready),
    clock: 0,
    extra: 0,
    hooter: !1,
    sides: [o(0), o(1)],
    walls: i,
    steps: [et(i[0], 0), et(i[1], 1)],
    defenders: [],
    pods: [],
    kicks: [],
    clashes: [],
    due: [],
    kick: null,
    ids: 1,
    first: s,
    seed: a | 0
  };
}
function Me(e, t, s) {
  e.sides[t].row = Math.max(0, Math.min(7, s));
}
const j = (e) => e.psyche >= w.psyched, nt = (e, t) => e.clock < M(t);
function Xt(e, t, s) {
  const a = e.sides[t], o = C[s];
  return e.phase !== "play" ? "wait" : nt(e, o.from) ? "early" : e.tick - a.sent < M(w.sendGap) ? "busy" : a.cheers < o.cost && !j(a) ? "cheers" : "";
}
function Se(e, t, s) {
  const a = Xt(e, t, s), o = e.sides[t];
  if (a) return [{ type: "refused", team: t, why: a }];
  const i = j(o);
  return i ? (o.psyche = 0, o.stars++) : o.cheers -= C[s].cost, o.sent = e.tick, o.pods++, o.coached ? (e.due.push({ team: t, kind: s, row: o.row, star: i, at: e.tick + M(w.warning) }), [{ type: "due", team: t, kind: s, row: o.row }]) : [Kt(e, t, s, o.row, i)];
}
function Zt(e, t, s = !1) {
  if (s) return [e];
  const a = C[t].spread ? e < 7 / 2 ? 1 : -1 : 0;
  return Array.from({ length: w.pod }, (o, i) => e + i * a);
}
function Kt(e, t, s, a, o) {
  const i = Zt(a, s, o).map((h, r) => {
    const l = B(G(t), h), c = F(l);
    return { id: e.ids++, x: c.x - r * xe * V(t), y: c.y, cell: l, next: l, lean: jt(h), trail: [l], stamina: C[s].stamina, ball: !r, held: 0, safe: 0, still: 0, air: 0 };
  }), n = { id: e.ids++, team: t, kind: s, runners: i, wait: o ? e.tick + M(w.starCharge) : 0, star: o, met: [] };
  return e.pods.push(n), e.sides[t].rows = [...e.sides[t].rows.slice(-7), a], { type: "sent", team: t, kind: s, pod: n.id, row: a, star: o };
}
const U = (e, t) => e.defenders.filter((s) => s.team === t && s.kind !== "cheerleader");
function bt(e, t, s, a) {
  const o = S[a];
  if (e.phase === "over") return "wait";
  if (!at(t, s)) return "ground";
  if (e.defenders.some((i) => i.cell === s)) return "taken";
  if (nt(e, o.from)) return "early";
  if (!o.soft) {
    const i = Re(e, t);
    if (i.includes(s)) return "runner";
    if (!Vt(e.walls[z(t)], z(t), s, i)) return "seal";
  }
  return e.sides[t].cheers < o.cost ? "cheers" : "";
}
function ve(e, t, s, a) {
  const o = bt(e, t, s, a);
  if (o) return [{ type: "refused", team: t, why: o, cell: s }];
  const { cost: i, soft: n, rate: h } = S[a], r = { id: e.ids++, team: t, kind: a, cell: s, cool: n ? M(h) : 0, holds: 0, held: 0, tackles: 0, quiet: 0, hopped: [] };
  return e.sides[t].cheers -= i, e.defenders.push(r), n || Yt(e, z(t), s, 1), [{ type: "built", team: t, kind: a, id: r.id, cell: s, cheers: i }];
}
const Ft = (e) => Math.round(S[e].cost * w.refund);
function Fe(e, t, s) {
  const a = e.defenders.find((o) => o.cell === s && o.team === t);
  return !a || e.phase === "over" ? [] : (xt(e, a), e.sides[t].cheers += Ft(a.kind), [{ type: "sold", team: t, kind: a.kind, id: a.id, cell: s, cheers: Ft(a.kind) }]);
}
function xt(e, t) {
  lt(e, t), e.defenders.splice(e.defenders.indexOf(t), 1), S[t.kind].soft || Yt(e, z(t.team), t.cell, 0);
}
function Yt(e, t, s, a) {
  e.walls[t][s] = a, e.steps[t] = et(e.walls[t], t);
}
function Re(e, t) {
  return e.pods.filter((s) => s.team !== t).flatMap((s) => s.runners.flatMap((a) => [a.cell, a.next]));
}
function As(e) {
  const t = [];
  if (e.phase === "over") return t;
  if (e.phase !== "play")
    return e.wait--, e.phase === "ready" && e.wait > 0 && e.wait % $ === 0 && t.push({ type: "count", left: e.wait / $ }), e.kick && e.wait <= M(w.celebrate - w.convert) && Qt(e, t), e.wait > 0 || (e.phase === "ready" && t.push({ type: "kickoff" }), e.phase = "play"), t;
  e.tick++, e.clock++, Ee(e, t);
  for (const [s, a] of Object.entries(C)) a.from && e.clock === M(a.from) && t.push({ type: "joined", runner: s });
  for (const s of e.due.filter((a) => e.tick >= a.at))
    e.due.splice(e.due.indexOf(s), 1), t.push(Kt(e, s.team, s.kind, s.row, s.star));
  for (const s of [Ce, De, qe, Ne, ze])
    if (s(e, t), e.phase !== "play") break;
  return t;
}
const Ae = (e) => Math.round(w.income * e.crowd);
function gt(e, t, s, a) {
  const o = e.sides[t], i = j(o);
  o.psyche = Math.min(w.psyched, o.psyche + s), !i && j(o) && a.push({ type: "psyched", team: t });
}
function Jt(e, t, s, a) {
  const o = e.sides[t], i = o.cheers;
  return o.cheers = Math.min(w.bank, i + s), gt(e, t, s, a), Math.max(0, o.cheers - i);
}
function Ee(e, t) {
  if (e.clock % M(w.payday)) return;
  const s = ge.map((a) => Jt(e, a, Ae(e.sides[a]), t));
  t.push({ type: "paid", cheers: s });
}
const Oe = (e) => e.runners.find((t) => t.ball);
function Ce(e, t) {
  for (const s of ot(e)) for (const a of e.pods.filter((o) => o.team === s)) {
    if (e.tick < a.wait || a.runners.some((i) => i.ball && i.held)) continue;
    const o = be[a.kind] * (a.star ? w.starPace : 1);
    for (const i of [...a.runners]) {
      if (i.held || e.tick < i.air) continue;
      const n = F(i.next), h = n.x - i.x, r = n.y - i.y;
      if (Math.abs(h) + Math.abs(r) > o) {
        h ? i.x += Math.sign(h) * o : i.y += Math.sign(r) * o;
        continue;
      }
      if (i.x = n.x, i.y = n.y, i.cell = i.next, i.trail[i.trail.length - 1] !== i.cell && i.trail.push(i.cell), O(i.cell) === Gt(s)) {
        if (i.ball) {
          Te(e, a, i, t);
          return;
        }
        rt(e, a, i);
      } else if (a.star) {
        const l = e.defenders.find((c) => c.cell === i.cell && c.team !== s);
        l && (xt(e, l), t.push({ type: "smashed", by: l.id, team: l.team, at: F(l.cell) })), i.next = i.cell + V(s);
      } else i.next = Ht(e.steps[s], s, i.cell, i.lean);
    }
  }
}
function rt(e, t, s) {
  s.held && lt(e, e.defenders.find((a) => a.id === s.held)), t.runners.splice(t.runners.indexOf(s), 1), t.runners.length || e.pods.splice(e.pods.indexOf(t), 1);
}
function Le(e) {
  const t = Math.max(0, Math.min(1, (Math.abs(e - 3.5) - 2) / Math.max(1, 2)));
  return w.near + (w.far - w.near) * t;
}
function Te(e, t, s, a) {
  const o = e.sides[t.team];
  o.tries++, o.points += w.points;
  for (const i of [...t.runners]) rt(e, t, i);
  if (e.kick = { team: t.team, row: g(s.cell), over: T(e) < Le(g(s.cell)) || t.star }, a.push({ type: "try", team: t.team, at: { x: s.x, y: s.y }, pod: t.id, points: wt(e), star: t.star }), e.hooter) {
    Qt(e, a), Mt(e, a);
    return;
  }
  e.phase = "try", e.wait = M(w.celebrate);
}
function Qt(e, t) {
  const s = e.kick, a = e.sides[s.team];
  e.kick = null, s.over && (a.points += w.extra, a.kicks++, gt(e, s.team, w.psycheKick, t)), t.push({ type: "conversion", ...s, points: wt(e) });
}
const Rt = (e, t, s) => t.runners.filter((a) => g(a.cell) === s).map(() => 1 + Math.floor(T(e) * 6)).sort((a, o) => o - a);
function Pe([e, t]) {
  const s = Array.from({ length: Math.min(e.length, t.length) }, (a, o) => e[o] - t[o]);
  return [s.filter((a) => a <= 0).length, s.filter((a) => a >= 0).length];
}
function De(e, t) {
  for (const o of [...e.clashes]) {
    if (e.tick < o.until) continue;
    e.clashes.splice(e.clashes.indexOf(o), 1);
    const i = Pe(o.rolls);
    t.push({ type: "settled", at: { x: o.x, y: o.y }, lost: i });
    for (const n of ot(e)) for (let h = 0; h < i[n]; h++) {
      const r = e.pods.find((f) => f.id === o.pods[n]), l = r && We(e, r, o.rows[n]);
      if (!r || !l) break;
      const c = { x: l.x, y: l.y };
      if (rt(e, r, l), t.push({ type: "knocked", id: l.id, at: c, team: n }), l.ball && se(e, r, c, z(n), t), e.phase !== "play") return;
    }
  }
  const [s, a] = ot(e).map((o) => e.pods.filter((i) => i.team === o && !i.star));
  for (const o of s) for (const i of a) {
    if (e.tick < o.wait || e.tick < i.wait || o.met.includes(i.id)) continue;
    const n = o.runners.filter((y) => !y.held).flatMap((y) => i.runners.filter((b) => !b.held && L(y, b) <= w.meet).map((b) => [y, b]))[0];
    if (!n) continue;
    o.met.push(i.id), i.met.push(o.id), o.wait = i.wait = e.tick + M(w.clash);
    const [h, r] = n, l = Rt(e, o, g(h.cell)), c = Rt(e, i, g(r.cell)), f = !o.team, d = { x: (h.x + r.x) / 2, y: (h.y + r.y) / 2 }, u = f ? [o.id, i.id] : [i.id, o.id], k = f ? [l, c] : [c, l];
    e.clashes.push({ ...d, pods: u, rolls: k, rows: f ? [g(h.cell), g(r.cell)] : [g(r.cell), g(h.cell)], until: o.wait }), t.push({ type: "clash", at: d, pods: u, rolls: k });
    return;
  }
}
function We(e, t, s) {
  const a = (o) => o.ball ? -1 : e.steps[t.team][o.cell];
  return t.runners.filter((o) => g(o.cell) === s).sort((o, i) => a(i) - a(o))[0];
}
function qe(e, t) {
  for (const s of ot(e)) for (const a of e.defenders.filter((o) => o.team === s))
    if (a.cool--, a.kind === "tackler" ? _e(e, a, t) : a.kind === "cheerleader" ? Be(e, a, t) : a.cool <= 0 && Ie(e, a, t), S[a.kind].life && a.tackles >= S[a.kind].life && (xt(e, a), t.push({ type: "worn", by: a.id, team: a.team, at: F(a.cell) })), e.phase !== "play") return;
}
function Be(e, t, s) {
  const a = S.cheerleader, o = F(t.cell);
  for (const i of e.pods) if (i.team !== t.team)
    for (const n of i.runners) !t.hopped.includes(n.id) && L(n, o) < 0.5 && (t.hopped.push(n.id), t.quiet = e.tick + M(a.quiet), s.push({ type: "hop", by: t.id, id: n.id, at: o }));
  e.tick < t.quiet || t.cool > 0 || (t.cool = M(a.rate), s.push({ type: "cheered", by: t.id, team: t.team, at: o, cheers: Jt(e, t.team, 1, s) }));
}
function te(e, t, s) {
  let a = null, o = 1 / 0;
  for (const i of e.pods) if (i.team !== t.team && !i.star) for (const n of i.runners) {
    const h = L(n, F(t.cell));
    if (h > S[t.kind].reach || !s(n)) continue;
    const r = h - (n.ball ? 10 : 0);
    r < o && (o = r, a = [i, n]);
  }
  return a;
}
function _e(e, t, s) {
  const a = S.tackler;
  if (t.holds) {
    const r = e.pods.find((f) => f.runners.some((d) => d.id === t.holds)), l = r.runners.find((f) => f.id === t.holds), c = C[r.kind];
    l.stamina -= a.power * (1 - c.armour) / $, t.held += c.breaks ? 2 : 1, l.stamina <= 0 ? yt(e, t, r, l, s) : t.held >= M(a.hold) && (lt(e, t), l.safe = e.tick + M(w.loose), t.cool = M(a.rate), s.push({ type: "break", by: t.id, id: l.id, pod: r.id, at: { x: l.x, y: l.y } }));
    return;
  }
  if (t.cool > 0) return;
  const o = te(e, t, (r) => !r.held && e.tick >= r.safe);
  if (!o) return;
  const [i, n] = o, h = { x: n.x, y: n.y };
  t.holds = n.id, t.held = 0, n.held = t.id, s.push({ type: "grab", by: t.id, id: n.id, pod: i.id, at: h }), n.ball && ee(e, i.team, h, s) && (n.ball = !1), Math.abs(n.x - F(t.cell).x) < 0.6 && (g(n.cell) === 0 || g(n.cell) === 7) && (s.push({ type: "touch", by: t.id, id: n.id, at: h }), yt(e, t, i, n, s, t.team, !0));
}
function ee(e, t, s, a) {
  const o = e.pods.filter((i) => i.team === t).flatMap((i) => i.runners).filter((i) => !i.ball && !i.held && L(i, s) <= w.pass && (i.x - s.x) * V(t) <= 0.05).sort((i, n) => L(i, s) - L(n, s))[0];
  return o ? (o.ball = !0, a.push({ type: "pass", from: s, to: o.id, team: t }), !0) : !1;
}
function se(e, t, s, a, o, i = !1) {
  !i && ee(e, t.team, s, o) || (e.sides[a].turnovers++, o.push({ type: "turnover", at: s, team: a, pod: t.id }), e.hooter && Mt(e, o));
}
function Ie(e, t, s) {
  const a = S[t.kind], o = te(e, t, (h) => e.tick >= h.still);
  if (!o) return;
  const i = o[1], n = { x: i.x, y: i.y };
  if (t.cool = M(a.rate), t.kind === "kicker") {
    s.push({ type: "kick", by: t.id, from: F(t.cell), to: n, team: t.team }), e.kicks.push({ ...n, by: t.id, team: t.team, lands: e.tick + M(w.kicked) });
    return;
  }
  i.trail.length = Math.max(1, i.trail.length - Math.max(1, Math.round(a.back * (1 - C[o[0].kind].armour)))), i.cell = i.next = i.trail[i.trail.length - 1], Object.assign(i, F(i.cell)), i.still = e.tick + M(w.still), i.air = e.tick + M(w.punted), s.push({ type: "punt", by: t.id, id: i.id, from: n, to: { x: i.x, y: i.y } });
}
function Ne(e, t) {
  for (const s of [...e.kicks]) {
    if (e.tick < s.lands) continue;
    e.kicks.splice(e.kicks.indexOf(s), 1), t.push({ type: "landed", at: { x: s.x, y: s.y }, team: s.team });
    const a = e.defenders.find((o) => o.id === s.by);
    for (const o of e.pods.filter((i) => i.team !== s.team && !i.star)) for (const i of [...o.runners])
      if (!(L(i, s) > S.kicker.splash) && (i.stamina -= S.kicker.power, i.stamina <= 0 && yt(e, a ?? null, o, i, t, s.team), e.phase !== "play"))
        return;
  }
}
function lt(e, t) {
  for (const s of e.pods) for (const a of s.runners) a.held === t.id && (a.held = 0);
  t.holds = t.held = 0;
}
function yt(e, t, s, a, o, i = t?.team ?? z(s.team), n = !1) {
  const { ball: h } = a, r = { x: a.x, y: a.y };
  rt(e, s, a), t && (t.cool = M(S[t.kind].rate), t.tackles++), e.sides[i].tackles++, gt(e, i, 1, o), o.push({ type: "tackle", by: t?.id ?? 0, id: a.id, pod: s.id, at: r, team: i, ball: h }), h && se(e, s, r, i, o, n);
}
function ze(e, t) {
  e.clock < M(w.match) || (e.hooter || (e.hooter = !0, t.push({ type: "hooter" })), (!e.pods.some(Oe) || ++e.extra >= M(w.hooter)) && Mt(e, t));
}
function Mt(e, t) {
  for (const o of e.defenders) lt(e, o);
  e.pods = [], e.kicks = [], e.clashes = [], e.due = [], e.phase = "over";
  const [s, a] = wt(e);
  t.push({ type: "over", winner: s === a ? -1 : s > a ? 0 : 1, points: [s, a] });
}
const Ue = (e) => e, Ge = (e) => e * e * e, tt = (e) => 1 - (1 - e) ** 3, $e = (e) => e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2, ft = (e) => 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2;
class je {
  constructor() {
    m(this, "now", 0);
    /** 1 is normal; tests run faster. */
    m(this, "speed", 1);
    /** Slow motion on the last blow. */
    m(this, "rate", 1);
    m(this, "paused", !1);
    m(this, "frozen", 0);
    m(this, "jobs", []);
  }
  tween(t, s, a = tt) {
    return new Promise((o) => {
      if (t <= 0) {
        s(1), o();
        return;
      }
      s(a(0)), this.jobs.push({ from: this.now, ms: t, run: (i) => s(a(i)), done: o });
    });
  }
  wait(t) {
    return this.tween(t, () => {
    }, Ue);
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
    const a = (t - s) * this.speed * this.rate;
    this.now += a;
    for (const o of [...this.jobs]) {
      const i = Math.min(1, (this.now - o.from) / o.ms);
      o.run(i), i >= 1 && (this.jobs.splice(this.jobs.indexOf(o), 1), o.done());
    }
    return a;
  }
}
class I {
  constructor(t = 0, s = 320, a = 16) {
    m(this, "x");
    m(this, "v", 0);
    m(this, "to");
    m(this, "k");
    m(this, "c");
    this.x = this.to = t, this.k = s, this.c = a;
  }
  step(t) {
    for (let s = t / 1e3; s > 0; s -= 8e-3) {
      const a = Math.min(s, 8e-3);
      this.v += (this.k * (this.to - this.x) - this.c * this.v) * a, this.x += this.v * a;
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
  stopped: { trauma: 0.4, stop: 70, drops: 0 },
  punt: { trauma: 0.25, stop: 0, drops: 5 },
  landed: { trauma: 0.22, stop: 0, drops: 9 },
  clash: { trauma: 0.32, stop: 0, drops: 0 },
  knocked: { trauma: 0.2, stop: 0, drops: 12 },
  smash: { trauma: 0.6, stop: 70, drops: 34 },
  kick: { trauma: 0.45, stop: 0, drops: 0 },
  try: { trauma: 0.95, stop: 240, drops: 130 }
}, K = { x: 18, y: 12, roll: 1, decay: 1.6 }, H = 0.9;
class He {
  constructor() {
    /** One cell, in pixels. */
    m(this, "c", 1);
    m(this, "wide", !0);
    /** The pitch's top left corner on the canvas. */
    m(this, "x", 0);
    m(this, "y", 0);
  }
  fit(t) {
    const s = 16 + H * 2, a = Math.min(t.w / s, t.h / 8), o = Math.min(t.h / s, t.w / 8);
    this.wide = a >= o, this.c = Math.max(4, Math.floor(Math.max(a, o) * 2) / 2);
    const [i, n] = this.wide ? [16, 8] : [8, 16];
    this.x = Math.round(t.x + (t.w - i * this.c) / 2), this.y = Math.round(t.y + (t.h - n * this.c) / 2);
  }
  /** From cells to pixels. Turned on its end, row 0 is on the left, so nothing is mirrored. */
  at(t, s) {
    return this.wide ? { x: this.x + t * this.c, y: this.y + s * this.c } : { x: this.x + s * this.c, y: this.y + (16 - t) * this.c };
  }
  /** From pixels to cells. */
  hit(t, s) {
    const a = (t - this.x) / this.c, o = (s - this.y) / this.c;
    return this.wide ? { x: a, y: o } : { x: 16 - o, y: a };
  }
  box(t, s, a, o) {
    return { ...this.at(this.wide ? t : t + a, s), w: (this.wide ? a : o) * this.c, h: (this.wide ? o : a) * this.c };
  }
  /** The way a team runs, as a unit step on the screen. */
  ahead(t) {
    const s = t ? -1 : 1;
    return this.wide ? { x: s, y: 0 } : { x: 0, y: -s };
  }
}
const Ve = [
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
let p = Ve[0];
const P = (e) => e ? p.away : p.home, At = 700, dt = (...e) => e.flatMap((t) => [1, 3, 5].map((s) => parseInt(t.slice(s, s + 2), 16) / 255)), Xe = 1.9, Ze = `#version 300 es
in vec2 q; in vec4 ball; uniform vec2 size; out vec2 p; out float ink;
void main() {
  p = q; ink = ball.w;
  vec2 at = (ball.xy + q * ball.z * ${Xe.toFixed(1)}) / size * 2. - 1.;
  gl_Position = vec4(at.x, -at.y, 0, 1);
}`, Ke = `#version 300 es
precision mediump float; in vec2 p; in float ink; out vec4 o;
void main() {
  float f = max(0., 1. - dot(p, p)); f = f * f * .95;
  o = vec4(f * (1. - ink), f * ink, 0, 1);
}`, Ye = `#version 300 es
in vec2 q; out vec2 uv;
void main() { uv = q * .5 + .5; gl_Position = vec4(q, 0, 1); }`, Je = `#version 300 es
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
class Qe {
  constructor() {
    m(this, "canvas", document.createElement("canvas"));
    m(this, "gl");
    m(this, "dot");
    m(this, "skin");
    m(this, "field");
    m(this, "frame");
    m(this, "spots");
    m(this, "vao", []);
    m(this, "data", new Float32Array(At * 4));
    m(this, "w", 0);
    m(this, "h", 0);
    m(this, "scale", 1);
    this.gl = this.canvas.getContext("webgl2", { premultipliedAlpha: !0, antialias: !1 }), this.gl && this.build(this.gl), this.canvas.addEventListener("webglcontextlost", (t) => {
      t.preventDefault(), this.gl = null;
    }), this.canvas.addEventListener("webglcontextrestored", () => {
      this.gl = this.canvas.getContext("webgl2"), this.gl && (this.build(this.gl), this.resize(this.w, this.h, this.scale));
    });
  }
  build(t) {
    const s = (o, i) => {
      const n = t.createProgram();
      for (const [h, r] of [[t.VERTEX_SHADER, o], [t.FRAGMENT_SHADER, i]]) {
        const l = t.createShader(h);
        t.shaderSource(l, r), t.compileShader(l), t.attachShader(n, l);
      }
      if (t.bindAttribLocation(n, 0, "q"), t.bindAttribLocation(n, 1, "ball"), t.linkProgram(n), !t.getProgramParameter(n, t.LINK_STATUS)) throw new Error(t.getProgramInfoLog(n) ?? "shader");
      return n;
    };
    this.dot = s(Ze, Ke), this.skin = s(Ye, Je);
    const a = t.createBuffer();
    t.bindBuffer(t.ARRAY_BUFFER, a), t.bufferData(t.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), t.STATIC_DRAW), this.spots = t.createBuffer(), this.vao = [t.createVertexArray(), t.createVertexArray()], this.vao.forEach((o, i) => {
      t.bindVertexArray(o), t.bindBuffer(t.ARRAY_BUFFER, a), t.enableVertexAttribArray(0), t.vertexAttribPointer(0, 2, t.FLOAT, !1, 0, 0), !i && (t.bindBuffer(t.ARRAY_BUFFER, this.spots), t.bufferData(t.ARRAY_BUFFER, this.data.byteLength, t.DYNAMIC_DRAW), t.enableVertexAttribArray(1), t.vertexAttribPointer(1, 4, t.FLOAT, !1, 0, 0), t.vertexAttribDivisor(1, 1));
    }), this.field = t.createTexture(), this.frame = t.createFramebuffer();
  }
  resize(t, s, a) {
    this.w = t, this.h = s, this.scale = a, this.canvas.width = Math.round(t * a), this.canvas.height = Math.round(s * a);
    const o = this.gl;
    if (o) {
      o.bindTexture(o.TEXTURE_2D, this.field), o.texImage2D(o.TEXTURE_2D, 0, o.RGBA8, Math.max(1, this.canvas.width >> 1), Math.max(1, this.canvas.height >> 1), 0, o.RGBA, o.UNSIGNED_BYTE, null);
      for (const [i, n] of [[o.TEXTURE_MIN_FILTER, o.LINEAR], [o.TEXTURE_MAG_FILTER, o.LINEAR], [o.TEXTURE_WRAP_S, o.CLAMP_TO_EDGE], [o.TEXTURE_WRAP_T, o.CLAMP_TO_EDGE]])
        o.texParameteri(o.TEXTURE_2D, i, n);
      o.bindFramebuffer(o.FRAMEBUFFER, this.frame), o.framebufferTexture2D(o.FRAMEBUFFER, o.COLOR_ATTACHMENT0, o.TEXTURE_2D, this.field, 0);
    }
  }
  /** Draw every ball onto a canvas whose units are CSS pixels. */
  paint(t, s, a) {
    if (!s.length) return;
    const o = this.gl;
    if (!o) {
      for (const n of s)
        t.beginPath(), t.arc(n.x, n.y, n.r, 0, 7), t.fillStyle = (n.ink ? p.away : p.home)[1], t.fill(), t.strokeStyle = p.line, t.lineWidth = a, t.stroke();
      return;
    }
    const i = Math.min(At, s.length);
    for (let n = 0; n < i; n++) {
      const h = s[n];
      this.data.set([h.x, h.y, Math.max(0.1, h.r), h.ink ? 1 : 0], n * 4);
    }
    o.bindBuffer(o.ARRAY_BUFFER, this.spots), o.bufferSubData(o.ARRAY_BUFFER, 0, this.data.subarray(0, i * 4)), o.bindFramebuffer(o.FRAMEBUFFER, this.frame), o.viewport(0, 0, this.canvas.width >> 1, this.canvas.height >> 1), o.clearColor(0, 0, 0, 0), o.clear(o.COLOR_BUFFER_BIT), o.enable(o.BLEND), o.blendFunc(o.ONE, o.ONE), o.useProgram(this.dot), o.uniform2f(o.getUniformLocation(this.dot, "size"), this.w, this.h), o.bindVertexArray(this.vao[0]), o.drawArraysInstanced(o.TRIANGLE_STRIP, 0, 4, i), o.bindFramebuffer(o.FRAMEBUFFER, null), o.viewport(0, 0, this.canvas.width, this.canvas.height), o.clear(o.COLOR_BUFFER_BIT), o.disable(o.BLEND), o.useProgram(this.skin), o.bindTexture(o.TEXTURE_2D, this.field), o.uniform2f(o.getUniformLocation(this.skin, "px"), 1 / this.canvas.width, 1 / this.canvas.height), o.uniform1f(o.getUniformLocation(this.skin, "line"), a * this.scale), o.uniform3fv(o.getUniformLocation(this.skin, "edge"), dt(p.line)), o.uniform3fv(o.getUniformLocation(this.skin, "home"), dt(...p.home)), o.uniform3fv(o.getUniformLocation(this.skin, "away"), dt(...p.away)), o.bindVertexArray(this.vao[1]), o.drawArrays(o.TRIANGLE_STRIP, 0, 4), t.drawImage(this.canvas, 0, 0, this.w, this.h);
  }
}
function Et(e, t, s) {
  const [a, o] = t[t.length - 1], [i, n] = t[0];
  e.beginPath(), e.moveTo((a + i) / 2, (o + n) / 2), t.forEach(([h, r], l) => {
    const [c, f] = t[(l + 1) % t.length];
    e.arcTo(h, r, c, f, s);
  }), e.closePath();
}
const ts = {
  runner: [[-0.3, -0.29], [0.13, -0.29], [0.4, 0], [0.13, 0.29], [-0.3, 0.29]],
  forward: [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]],
  winger: [[0, -0.46], [0.46, 0], [0, 0.46], [-0.46, 0]],
  breaker: [[-0.2, -0.43], [0.2, -0.43], [0.43, -0.2], [0.43, 0.2], [0.2, 0.43], [-0.2, 0.43], [-0.43, 0.2], [-0.43, -0.2]]
}, oe = (e) => (t, s) => e.x ? [t * e.x, s] : [s, t * e.y];
function ie(e, t, s, a, o) {
  e.save(), e.translate(t, s), o.spin && e.rotate(o.spin);
  const i = Math.max(-0.35, Math.min(0.45, o.squash ?? 0)), n = a * (1 - i), h = a * (1 + i * 0.7);
  e.scale(o.ahead.x ? n : h, o.ahead.x ? h : n), e.lineJoin = e.lineCap = "round";
}
const ae = (e, t, s = 1.5) => {
  e.strokeStyle = p.line, e.lineWidth = s / t, e.stroke();
};
function ne(e, t, s, a, o, i, n = !1) {
  e.fillStyle = t;
  for (const h of [-1, 1])
    e.beginPath(), e.ellipse(h * o + s.x * 0.05, a + s.y * 0.04, i, n ? i * 0.2 : i, 0, 0, 7), e.fill();
}
function kt(e, t, s, a = 0.5) {
  e.globalAlpha *= s, e.fillStyle = t, e.fillRect(-a, 0.05, a * 2, 0.085), e.fillRect(-a, 0.22, a * 2, 0.085), e.globalAlpha /= s;
}
function it(e, t, s, a, o = 0, i = 1) {
  e.save(), e.translate(t, s), e.rotate(o);
  const n = a * 0.225 * i, h = a * 0.15 * i;
  e.beginPath(), e.ellipse(0, 0, n, h, 0, 0, 7), e.fillStyle = "#FFFFFF", e.fill(), e.strokeStyle = p.line, e.lineWidth = Math.max(1.5, a * 0.045 * i), e.stroke(), e.beginPath(), e.moveTo(-n * 0.45, 0), e.lineTo(n * 0.45, 0), e.lineWidth = Math.max(1, a * 0.03 * i), e.stroke(), e.restore();
}
function Ot(e, t, s, a, o, i, n) {
  const h = oe(n.ahead), r = Math.max(0, Math.min(1, n.level ?? 1)), l = n.now ?? 0, c = ts[t].map(([v, E]) => h(v, E)), [f, d, u] = P(s);
  ie(e, a, o, i, n), Et(e, c, 0.05), e.fillStyle = p.glass, e.fill(), e.save(), e.clip(), e.globalAlpha *= 0.3, e.fillStyle = f, e.fill(), e.globalAlpha /= 0.3, s && kt(e, d, 0.35);
  const k = Math.min(...c.map(([, v]) => v)), y = 0.32 + (k - 0.17) * r, b = 0.012 + 0.09 * (n.slosh ?? 0);
  if (r > 0) {
    e.beginPath(), e.moveTo(-0.6, 0.6);
    for (let E = 0; E <= 8; E++) e.lineTo(-0.6 + E * 0.15, y + Math.sin(E * 1.1 + l / 150) * b);
    e.lineTo(0.6, 0.6), e.closePath();
    const v = e.createLinearGradient(0, y, 0, 0.5);
    v.addColorStop(0, f), v.addColorStop(0.35, d), v.addColorStop(1, u), e.fillStyle = n.lit ? p.light : v, e.fill(), s && (e.clip(), kt(e, p.light, 0.85));
  }
  e.restore(), Et(e, c, 0.05), ae(e, i, Math.max(1.5, i * 0.045));
  const x = t === "runner", A = t === "winger" ? -0.12 : x ? -0.09 : -0.16;
  ne(e, y < A && !n.lit ? p.light : p.dark, n.ahead, A, x ? 0.115 : 0.14, x ? 0.052 : 0.06, n.shut), e.restore(), n.ball && le(e, t, a, o, i, n.ahead);
}
const re = (e, t, s = 1) => oe(t)(e === "runner" ? 0.26 : 0.34, 0.16 * s), es = (e) => [e ? -0.33 : 0.33, 0.1];
function le(e, t, s, a, o, i, n = 1) {
  const [h, r] = re(t, i, n);
  it(e, s + h * o, a + r * o, o, i.x ? -0.5 * i.x : -0.9, 1.1);
}
function ss(e, t, s, a, o, i) {
  const [n, h, r] = P(t), l = o * 0.33, c = e.createLinearGradient(0, a - l, 0, a + l), f = () => {
    e.beginPath(), e.arc(s, a, l, 0, 7);
  };
  c.addColorStop(0, n), c.addColorStop(0.5, h), c.addColorStop(1, r), e.fillStyle = c, f(), e.fill(), t && (e.save(), e.clip(), e.fillStyle = p.light, e.fillRect(s - l, a + l * 0.3, l * 2, l * 0.26), e.restore()), e.strokeStyle = p.line, e.lineWidth = Math.max(1.5, o * 0.04), f(), e.stroke(), e.fillStyle = p.light;
  for (const d of [-1, 1])
    e.beginPath(), e.arc(s + d * l * 0.36 + i.x * l * 0.2, a - l * 0.12 + i.y * l * 0.15, Math.max(1, l * 0.15), 0, 7), e.fill();
}
function os(e, t, s, a, o) {
  const i = Math.hypot(a.x - s.x, a.y - s.y) || 1, n = (a.x - s.x) / i, h = (a.y - s.y) / i, r = o * 0.2, l = Math.max(r, i - o * 0.24);
  e.save(), e.lineCap = "round";
  for (const c of [-0.2, 0.2]) {
    const f = s.x - h * c * o, d = s.y + n * c * o;
    for (const [u, k] of [[p.line, 0.12 * o + 2 * Math.max(1.5, o * 0.045)], [P(t)[1], 0.12 * o], [p.light, 0]]) {
      if (e.beginPath(), k) {
        e.moveTo(f + n * r, d + h * r), e.lineTo(f + n * l, d + h * l), e.strokeStyle = u, e.lineWidth = k, e.stroke();
        continue;
      }
      e.arc(f + n * l, d + h * l, o * 0.085, 0, 7), e.fillStyle = u, e.fill();
    }
  }
  e.restore();
}
function is(e, t, s, a) {
  e.beginPath();
  for (let o = 0; o < 20; o++) {
    const i = o / 20 * Math.PI * 2, n = o % 2 ? a * 0.72 : a;
    e.lineTo(t + Math.cos(i) * n, s + Math.sin(i) * n);
  }
  e.closePath();
}
function Ct(e, t, s, a, o, i, n) {
  const h = { x: !!s == !n.back ? -1 : 1, y: 0 }, r = n.out ?? 0, [, l, c] = P(s), f = Math.max(1.5, i * 0.045), d = (y, b, x, A, v = 0.05) => {
    e.beginPath(), e.roundRect(y * h.x - x / 2, b - A / 2, x, A, v);
  }, u = (y, b = y) => {
    const x = e.createLinearGradient(0, -0.4, 0, 0.42);
    x.addColorStop(0, y), x.addColorStop(1, b), e.fillStyle = n.lit ? p.light : x, e.fill(), ae(e, i, f);
  };
  if (ie(e, a, o, i, { ...n, ahead: h }), t === "tackler" && !n.busy) for (const y of [-0.24, 0.24])
    d(0.17 + r * 0.08, y, 0.42 + r * 0.16, 0.15), u(l, c), d(0.37 + r * 0.16, y, 0.15, 0.19), u(p.light);
  if (t === "punter") {
    const y = 0.24 + r * 0.16;
    d(y, 0.2, 0.34, 0.14), u(p.light), d(y + 0.15, 0.1, 0.16, 0.34, 0.06), u(p.dark);
  }
  t === "kicker" && (d(0.33, 0.29, 0.2, 0.08, 0.02), u(p.dark));
  const k = t === "cheerleader";
  if (k) for (const y of [-1, 1])
    e.beginPath(), e.moveTo(y * 0.24, 0.06), e.lineTo(y * 0.36, 0.14 - r * 0.46), e.strokeStyle = p.line, e.lineWidth = (0.1 * i + 2 * f) / i, e.stroke(), e.strokeStyle = l, e.lineWidth = 0.1, e.stroke();
  if (e.translate(k ? 0 : -0.13 * h.x, 0), k && e.scale(0.8, 0.8), e.beginPath(), e.roundRect(-0.3, -0.3, 0.6, 0.6, 0.06), u(l, c), s && (e.save(), e.clip(), kt(e, p.light, 0.85, 0.3 - f / i / 2), e.restore()), ne(e, n.lit ? p.dark : p.light, h, -0.1, 0.13, 0.058, n.shut || n.quiet), k) for (const y of [-1, 1])
    is(e, y * 0.46, 0.17 - r * 0.62, 0.21), u(n.quiet ? p.glass : p.light);
  e.restore(), t === "kicker" && r < 1 && it(e, a + 0.33 * h.x * i, o + 0.1 * i, i, -Math.PI / 2, 0.95);
}
const as = [
  [[0, 0]],
  [[-1, -1], [1, 1]],
  [[-1, -1], [0, 0], [1, 1]],
  [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]
];
function ns(e, t, s, a, o, i, n = 0) {
  e.save(), e.translate(a, o), e.rotate(n), e.beginPath(), e.roundRect(-i / 2, -i / 2, i, i, Math.min(4, i * 0.12)), e.fillStyle = P(t)[1], e.fill(), e.strokeStyle = p.line, e.lineWidth = Math.max(1.5, i * 0.06), e.stroke(), e.fillStyle = p.light;
  for (const [h, r] of as[s - 1])
    e.beginPath(), e.arc(h * i * 0.25, r * i * 0.25, i * 0.09, 0, 7), e.fill();
  e.restore();
}
const Lt = () => ({ kind: null, at: -1, by: "mouse", why: "", say: "", blocked: /* @__PURE__ */ new Set(), detour: null, sell: -1, built: -1 }), Tt = 0.3, Pt = 0.62, rs = 0.35, Y = 0.76, J = 0.86, ls = 300, Dt = 700, hs = 480, Wt = 150, ut = 28, cs = [[0.5, 0.34], [0.04, 0.34]], qt = 0.55, Q = () => new I(0, 420, 17), N = [4, 5, 3, 6, 2, 7, 1, 8, 0, 9], pt = (e, t) => ({ x: e ? 16 + H / 2 : -H / 2, y: (N[t] + 0.5) / N.length * 8 }), Bt = (e) => Math.floor(e.psyche / w.psyched * N.length), _ = (e, t, s) => ({ x: e.x + (t.x - e.x) * s, y: e.y + (t.y - e.y) * s });
class Es {
  /** A dry scene has no splashes, so a page can hold many of them. */
  constructor(t, s, a = !1) {
    m(this, "clock", new je());
    m(this, "layout", new He());
    m(this, "look");
    m(this, "hands", [Lt(), Lt()]);
    /** Teams a person plays, which get handles on their kick-off spot. */
    m(this, "people", []);
    /** Fingers do the pointing, so every lane shows a button on the try line. */
    m(this, "touch", !1);
    /** Runners being pulled off their button, shown waiting in their lane. */
    m(this, "pull", [null, null]);
    m(this, "aimed", [-1e4, -1e4]);
    /** Where each team's cheers are kept, on the canvas, and what to do when some land there. */
    m(this, "purse", [null, null]);
    m(this, "banked", () => {
    });
    /** The pause menu is up. */
    m(this, "board", !1);
    /** The route to draw for a team, and anything to paint on the grass under the players. The article's figures change these. */
    m(this, "way", (t, s) => mt(t.steps[s], s, B(G(s), t.sides[s].row)));
    m(this, "under", null);
    /** How far each team's line sits from the middle of its row, in cells, so two in one row both show. */
    m(this, "lanes", [-0.13, 0.13]);
    /** What a try is called, for each team. */
    m(this, "tries", ["Home try", "Away try"]);
    /** Counts for the tests. */
    m(this, "most", { drops: 0, shake: 0 });
    m(this, "bodies", /* @__PURE__ */ new Map());
    m(this, "posts", /* @__PURE__ */ new Map());
    m(this, "flights", []);
    m(this, "drops", []);
    m(this, "popups", []);
    m(this, "stamps", []);
    m(this, "rings", []);
    m(this, "flashes", []);
    m(this, "lines", [0, 1].map(() => ({ key: "", seen: "", now: [], was: [], born: -1e4, lit: -1e4 })));
    m(this, "tees", [0, 1].map(() => ({ row: new I(Ut, 300, 24), pop: Q() })));
    m(this, "fans", [0, 1].map(() => ({ size: N.map(() => new I(0, 380, 15)), hop: -1e4, hops: 1 })));
    m(this, "dice", []);
    /** Points for a kick that is still in the air. */
    m(this, "aloft", [0, 0]);
    /** Cheers paid but still in the air. */
    m(this, "owed", [0, 0]);
    /** The picture is holding still. */
    m(this, "held", !1);
    m(this, "trauma", 0);
    /** Time for whatever answers a player's hand. It runs on while the match is paused, because you can still build. */
    m(this, "ui", 0);
    m(this, "liquid");
    m(this, "canvas");
    m(this, "ctx");
    m(this, "grass", document.createElement("canvas"));
    m(this, "dyed", "");
    m(this, "scale", 1);
    m(this, "w", 0);
    m(this, "h", 0);
    // ── drawing ────────────────────────────────────────────────
    /** Between two steps of the match, 0 to 1. */
    m(this, "part", 0);
    this.liquid = a ? null : new Qe(), this.canvas = t, this.ctx = t.getContext("2d"), this.look = s;
  }
  /** A kick at the posts is on its way. */
  get kicking() {
    return this.flights.some((t) => t.ms === Dt && t.high > 2);
  }
  /** Fit a canvas of this size, with the pitch inside one part of it. */
  resize(t, s, a) {
    this.w = t, this.h = s, this.scale = Math.min(2, window.devicePixelRatio || 1);
    for (const o of [this.canvas, this.grass])
      o.width = Math.round(t * this.scale), o.height = Math.round(s * this.scale);
    this.layout.fit(a), this.liquid?.resize(t, s, this.scale), this.dyed = "";
  }
  // ── what the match says ────────────────────────────────────
  /** Take in where everything is after a step. */
  sync(t) {
    const s = this.clock.now, a = /* @__PURE__ */ new Set();
    for (const r of t.pods) for (const l of r.runners) {
      a.add(l.id);
      const c = { x: l.x, y: l.y };
      let f = this.bodies.get(l.id);
      f || (f = {
        id: l.id,
        pod: r.id,
        team: r.team,
        kind: r.kind,
        star: r.star,
        off: s + w.starCharge * 1e3,
        from: c,
        to: c,
        dir: { x: r.team ? -1 : 1, y: 0 },
        level: 1,
        shown: 1,
        slosh: 0,
        ball: !1,
        held: 0,
        size: new I(0, 420, 20),
        squash: Q(),
        side: Q(),
        aside: { x: 0, y: 1 },
        lit: 0,
        fly: null,
        hop: -1e4,
        gone: 0,
        seed: l.id * 7919 % 1e3
      }, f.size.to = 1, this.bodies.set(l.id, f)), f.from = f.to, f.to = c;
      const d = c.x - f.from.x, u = c.y - f.from.y;
      !f.fly && Math.abs(d) + Math.abs(u) > 1e-3 && (f.dir = Math.abs(d) > Math.abs(u) ? { x: Math.sign(d), y: 0 } : { x: 0, y: Math.sign(u) }), f.level = l.stamina / C[r.kind].stamina, f.ball = l.ball, f.held = l.held;
    }
    for (const r of this.bodies.values()) !a.has(r.id) && !r.gone && (r.gone = s || 1, r.from = r.to, r.ball = !1, r.held = 0);
    const o = [...this.bodies.values()].filter((r) => !r.gone), i = new Map(t.pods.map((r) => [r.id, r])), n = (r, l) => r.star || l.star || !!i.get(r.pod)?.met.includes(l.pod);
    for (const r of o) {
      const l = !r.held && !r.star && !this.rolling(r.pod), c = (y) => Math.hypot(y.to.x - r.to.x, y.to.y - r.to.y), f = l ? o.find((y) => y.pod === r.pod && y.held && c(y) < Pt) : void 0, d = !!f || l && o.some((y) => y.pod === r.pod ? y.id < r.id && c(y) < rs : y.team !== r.team && c(y) < Pt && n(r, y));
      d && !r.side.to && this.turnAside(r);
      const u = f && this.posts.get(f.held), k = r.aside.x ? "x" : "y";
      r.side.to = d ? Tt * (u ? Math.sign(Math.round((r.to[k] - F(u.cell)[k]) * 10)) || 1 : r.team ? -1 : 1) : 0;
    }
    const h = /* @__PURE__ */ new Set();
    for (const r of t.defenders) {
      h.add(r.id);
      let l = this.posts.get(r.id);
      l || (l = { id: r.id, team: r.team, kind: r.kind, cell: r.cell, size: new I(0.2, 460, 19), squash: Q(), out: new I(0, 300, 16), born: this.ui, down: !1, lit: 0, holds: 0, gone: 0, seed: r.id * 6151 % 1e3, quiet: !1, left: 1 }, l.size.to = 1, this.posts.set(r.id, l)), l.holds = r.holds, l.quiet = t.tick < r.quiet, l.left = S[r.kind].life ? 1 - r.tackles / S[r.kind].life : 1, r.kind === "kicker" ? l.out.x = l.out.to = r.cool > 0 ? 1 : 0 : r.kind === "tackler" && (l.out.to = r.holds ? 1 : 0);
    }
    for (const r of this.posts.values()) !h.has(r.id) && !r.gone && (r.gone = this.ui || 1, r.size.to = 0);
    for (const r of [0, 1]) {
      const l = this.way(t, r), c = l.join(), f = this.lines[r];
      if (c !== f.key) {
        const d = c === f.seen || l[0] !== f.now[0];
        f.was = d ? [] : f.now, f.now = l, f.key = c, f.born = d ? -1e4 : this.ui;
      }
      this.tees[r].row.to = t.sides[r].row, this.fans[r].size.forEach((d, u) => {
        d.to = u < Bt(t.sides[r]) ? 1 : 0;
      });
    }
  }
  /** Show what just happened. */
  tell(t, s) {
    const a = this.layout, o = this.clock.now, i = (h) => this.bodies.get(h), n = (h) => this.posts.get(h);
    switch (t.type) {
      case "sent":
        this.tees[t.team].pop.kick(9), this.aimed[t.team] = this.ui;
        break;
      case "refused":
        t.why === "seal" && t.cell !== void 0 && (this.flashes.push({ cell: t.cell, born: this.ui }), this.lines[t.team ? 0 : 1].lit = this.ui);
        break;
      case "sold":
        this.pop(F(t.cell), `+${ke(t.cheers)}`);
        break;
      case "paid":
        for (const c of [0, 1]) this.pay(c, Bt(s.sides[c]), t.cheers[c]);
        break;
      case "cheered":
        n(t.by)?.out.kick(26), t.cheers && this.toss(t.team, t.cheers, [t.at]);
        break;
      case "hop": {
        const c = i(t.id);
        c && (c.hop = o), n(t.by)?.squash.kick(8);
        break;
      }
      case "psyched":
        this.fans[t.team].hop = o, this.fans[t.team].hops = 5;
        break;
      case "grab": {
        const c = i(t.id), f = n(t.by);
        c?.squash.kick(7), f?.squash.kick(-6), c && (c.slosh = 1);
        break;
      }
      case "break":
        n(t.by)?.squash.kick(12), i(t.id)?.squash.kick(-10), this.knock(R.punt);
        break;
      case "touch": {
        const c = i(t.id);
        this.pop(t.at, "Into touch", 0.7), c && this.throw(c, { x: t.at.x, y: t.at.y < 8 / 2 ? -0.7 : 8 + 0.7 });
        break;
      }
      case "tackle": {
        const c = t.ball ? R.carrier : R.tackle, f = n(t.by), d = i(t.id);
        this.knock(c), this.splash(t.at, f ? F(f.cell) : t.at, c.drops, t.team === 0), f?.squash.kick(6), d && !d.fly && this.bodies.delete(d.id);
        break;
      }
      case "clash":
        this.knock(R.clash), this.dice.push({ at: t.at, pods: t.pods, rolls: t.rolls, born: o });
        for (const c of this.bodies.values()) t.pods.includes(c.pod) && (c.squash.kick(8), c.slosh = 1);
        break;
      case "knocked": {
        const c = i(t.id);
        this.knock(R.knocked), this.splash(t.at, { x: t.at.x + (t.team ? -1 : 1), y: t.at.y }, R.knocked.drops, !!t.team), c && this.throw(c, { x: t.at.x + (t.team ? 1.3 : -1.3), y: t.at.y + (t.id % 2 ? 0.5 : -0.5) });
        break;
      }
      case "smashed": {
        const c = n(t.by);
        this.knock(R.smash), this.splash(t.at, { x: t.at.x + (t.team ? -1 : 1), y: t.at.y }, R.smash.drops, !!t.team, 1.2), c && this.posts.delete(c.id);
        break;
      }
      case "worn":
        this.pop(t.at, "Worn out");
        break;
      case "pass":
        this.flights.push({ what: "ball", team: t.team, id: t.to, from: t.from, to: () => this.carried(i(t.to)) ?? t.from, born: o, ms: ls, high: 0.8, done: () => i(t.to)?.squash.kick(7) });
        break;
      case "turnover":
        this.knock(R.stopped), this.pop(t.at, "Stopped", 1.1), this.lay(t.at, 700);
        break;
      case "punt": {
        const c = i(t.id);
        this.knock(R.punt), this.splash(t.from, t.to, R.punt.drops, !!c?.team);
        const f = n(t.by);
        f && (f.at = t.from, f.out.x = 1, f.out.v = 0), c && (c.fly = { from: this.where(c) ?? t.from, born: o, ms: w.punted * 1e3 }, c.from = c.to = t.to, c.slosh = 1, this.light(c));
        break;
      }
      case "kick":
        n(t.by)?.squash.kick(-9);
        const h = a.at(t.from.x, t.from.y), [r, l] = es(t.team);
        this.flights.push({ what: "ball", team: t.team, id: 0, from: a.hit(h.x + r * a.c * J, h.y + l * a.c * J), to: () => t.to, born: o, ms: w.kicked * 1e3, high: 2 });
        break;
      case "landed":
        this.knock(R.landed), this.rings.push({ at: t.at, r: S.kicker.splash, born: o });
        for (const c of this.bodies.values()) c.team !== t.team && !c.gone && Math.hypot(c.to.x - t.at.x, c.to.y - t.at.y) <= S.kicker.splash && (c.squash.kick(8), c.slosh = 1, this.light(c));
        break;
      case "try": {
        this.knock(R.try), this.clock.wait(1).then(() => this.splash(t.at, { x: t.at.x + (t.team ? 3 : -3), y: t.at.y }, R.try.drops, t.team === 1, 1.5)), this.flights = this.flights.filter((c) => c.what === "cheer"), this.lay({ x: t.at.x + (t.team ? -0.2 : 0.2), y: t.at.y + 0.24 }, w.convert * 1e3), this.fans[t.team].hop = o, this.fans[t.team].hops = 4, this.stamp(t.star ? "Super try" : this.tries[t.team], `${t.points[0]} to ${t.points[1]}`, w.convert * 1e3, void 0, 96);
        break;
      }
      case "conversion": {
        const c = t.team ? -1 : 1, f = t.team ? 1 : 15, d = t.row + 0.5, u = d < 8 / 2 ? -1 : 1, k = { x: f - c * 3.2, y: d }, y = { x: f + c * 0.5, y: 8 / 2 + (t.over ? 0 : u * (qt + 0.6)) }, b = t.over ? w.extra : 0;
        this.aloft[t.team] += b, this.flights = this.flights.filter((x) => x.what === "cheer"), this.flights.push({ what: "ball", team: t.team, id: 0, from: k, to: () => y, born: o, ms: Dt, high: 2.2, done: () => {
          this.aloft[t.team] -= b, t.over && (this.knock(R.kick), this.fans[t.team].hop = this.clock.now, this.fans[t.team].hops = 2), s.phase !== "over" && this.stamp(t.over ? "Converted" : "Missed", t.over ? `${t.points[0]} to ${t.points[1]}` : "", 900);
        } });
        break;
      }
    }
  }
  /** Leave the ball on the grass for a while. */
  lay(t, s) {
    this.flights.push({ what: "ball", team: 0, id: 0, from: t, to: () => t, born: this.clock.now, ms: s, high: 0 });
  }
  /** Send a runner who is out of it off through the air, fading as it goes. */
  throw(t, s) {
    t.fly = { from: this.where(t) ?? t.to, born: this.clock.now, ms: 420 }, t.from = t.to = s;
  }
  /** White for a moment, and never again until well after the last. */
  light(t) {
    this.clock.now > t.lit + 340 && (t.lit = this.clock.now + 60);
  }
  /** Choose the way a runner steps aside: across the way it is going, and kept until it is back in line. */
  turnAside(t) {
    Math.abs(t.side.x) < 0.05 && (t.aside = t.dir.x ? { x: 0, y: 1 } : { x: 1, y: 0 });
  }
  /** A pod standing still while its dice roll. */
  rolling(t) {
    return this.dice.some((s) => s.pods.includes(t));
  }
  pay(t, s, a) {
    const o = this.fans[t];
    o.hop = this.clock.now, o.hops = 1, a && this.toss(t, a, [{ x: t ? 16 + H / 2 : -H / 2, y: 0.2 }, ...Array.from({ length: s }, (i, n) => pt(t, n))]);
  }
  /** Send cheers to the total, which counts them when the first drop lands. */
  toss(t, s, a) {
    if (!this.purse[t] || this.look.calm) {
      this.banked(t, s);
      return;
    }
    this.owed[t] += s, a.forEach((o, i) => {
      const n = this.layout.at(o.x, o.y);
      this.flights.push({ what: "cheer", team: t, id: 0, from: n, to: () => this.purse[t] ?? n, born: this.clock.now + 120 + i * 26, ms: 560 + i % 3 * 60, high: 0, done: i ? void 0 : () => {
        this.owed[t] -= s, this.banked(t, s);
      } });
    });
  }
  knock(t) {
    this.look.shake && !this.look.calm && (this.trauma = Math.min(1, Math.max(t.trauma, this.trauma + t.trauma * 0.12))), t.stop && (this.clock.freeze(this.look.calm ? t.stop / 2 : t.stop), this.held = !0);
  }
  /** Throw drops away from a blow. They fly, land, run together and dry up. */
  splash(t, s, a, o, i = 1) {
    const { c: n } = this.layout, h = this.layout.at(t.x, t.y), r = this.layout.at(s.x, s.y), l = Math.hypot(h.x - r.x, h.y - r.y) < 1, c = Math.atan2(h.y - r.y, h.x - r.x);
    for (let f = 0; f < Math.round(a * (this.look.calm ? 0.35 : 1)); f++) {
      const d = l ? Math.random() * 6.3 : c + (Math.random() - 0.5) * (f % 3 ? 2.2 : 5.6), u = n * (2 + Math.random() * 8) * i;
      this.drops.push({
        x: h.x + (Math.random() - 0.5) * n * 0.4,
        y: h.y + (Math.random() - 0.5) * n * 0.4,
        vx: Math.cos(d) * u,
        vy: Math.sin(d) * u,
        r: n * (0.05 + Math.random() ** 2 * 0.13) * (i > 1 ? 1.5 : 1),
        air: 110 + Math.random() * 230 * i,
        life: 420 + Math.random() * 620,
        ink: o
      });
    }
    this.most.drops = Math.max(this.most.drops, this.drops.length);
  }
  /** A word that rises from a spot, clear of the runners there: over them, or under them at the top of the pitch, and beside them on an upright one. */
  pop(t, s, a = 0.5, o = 950) {
    const { layout: i, ctx: n } = this, { c: h } = i, r = i.at(t.x, t.y), l = Math.max(15, Math.min(22, h * 0.42));
    if (i.wide) r.y += r.y - h * a - ut - l * 0.5 < i.y ? h * 0.8 + ut : -h * a;
    else {
      this.font(l, 700);
      const c = n.measureText(s).width, f = c / 2 + h * 0.8;
      r.x += r.x + f + c / 2 > this.w ? -f : f;
    }
    this.popups.push({ at: r, text: s, size: l, born: this.ui, ms: o });
  }
  stamp(t, s = "", a = 1100, o = () => this.layout.at(16 / 2, 8 / 2), i = 56) {
    this.stamps = [{ text: t, sub: s, born: this.clock.now, ms: a, at: o, size: Math.max(24, Math.min(i, i * Math.min(this.w, this.h) / 560)) }];
  }
  // ── time ───────────────────────────────────────────────────
  /** Move everything that is only for show. Returns the match time that passed, none of it while the picture holds still. */
  step(t) {
    const s = this.clock.step(t), a = s / 1e3, o = this.clock.now;
    this.ui += t, this.held = !s;
    for (const i of this.posts.values()) {
      !i.down && this.ui - i.born >= Wt && (i.down = !0, i.squash.kick(-9));
      for (const n of [i.size, i.squash]) n.step(t);
      i.gone && this.ui - i.gone > 260 && this.posts.delete(i.id);
    }
    for (const i of this.tees)
      i.row.step(t), i.pop.step(t);
    if (this.popups = this.popups.filter((i) => this.ui - i.born < i.ms), this.flashes = this.flashes.filter((i) => this.ui - i.born < 900), !s) return 0;
    this.trauma = Math.max(0, this.trauma - K.decay * a);
    for (const i of this.bodies.values()) {
      for (const n of [i.size, i.squash, i.side]) n.step(s);
      i.shown += (i.level - i.shown) * (1 - Math.exp(-s / 70)), i.slosh = i.held ? Math.max(i.slosh, 0.6) : i.slosh * Math.exp(-s / 260), i.fly && o - i.fly.born >= i.fly.ms && (i.fly = null, i.squash.kick(9)), i.gone && o - i.gone > 420 && this.bodies.delete(i.id);
    }
    for (const i of this.posts.values()) i.kind !== "kicker" && i.out.step(s);
    for (const i of this.fans) for (const n of i.size) n.step(s);
    return this.flights = this.flights.filter((i) => o - i.born < i.ms ? !0 : (i.done?.(), !1)), this.flow(s, a), this.stamps = this.stamps.filter((i) => o - i.born < i.ms), this.rings = this.rings.filter((i) => o - i.born < 380), this.dice = this.dice.filter((i) => o - i.born < w.clash * 1e3), s;
  }
  flow(t, s) {
    const { c: a } = this.layout;
    for (const i of this.drops)
      i.air > 0 ? (i.air -= t, i.vx *= Math.exp(-t / 320), i.vy *= Math.exp(-t / 320), i.air <= 0 && (i.vx *= 0.06, i.vy *= 0.06, i.r *= 1.3)) : (i.life -= t, i.life < 380 && (i.r *= Math.exp(-t / 170))), i.x += i.vx * s, i.y += i.vy * s;
    const o = this.drops.filter((i) => i.air <= 0);
    for (let i = 0; i < o.length; i++) for (let n = i + 1; n < o.length; n++) {
      const h = o[i], r = o[n], l = r.x - h.x, c = r.y - h.y, f = Math.hypot(l, c) || 1;
      if (f > a * 0.5 || h.ink !== r.ink) continue;
      const d = a * 0.7 * s / f / 2;
      h.x += l * d, h.y += c * d, r.x -= l * d, r.y -= c * d;
    }
    this.drops = this.drops.filter((i) => i.r > 0.8 && i.life > 0);
  }
  get beat() {
    return this.look.calm ? 0 : this.clock.now;
  }
  /** Where a runner is on the pitch right now, with its step aside. */
  where(t) {
    if (!t) return null;
    if (t.fly) return _(t.fly.from, t.to, tt(Math.min(1, (this.clock.now - t.fly.born) / t.fly.ms)));
    const s = _(t.from, t.to, this.part);
    return { x: s.x + t.aside.x * t.side.x, y: s.y + t.aside.y * t.side.x };
  }
  /** The way a runner faces on the screen. */
  facing(t) {
    return this.layout.wide ? t.dir : { x: t.dir.y, y: -t.dir.x };
  }
  /** The spot under a runner's arm, where a pass is caught. */
  carried(t) {
    const s = this.where(t), a = this.layout;
    if (!s || !t) return null;
    const o = a.at(s.x, s.y), [i, n] = re(t.kind, this.facing(t), this.arm(t));
    return a.hit(o.x + i * a.c * Y, o.y + n * a.c * Y);
  }
  /** Which arm the ball is under: 1 for the near one, crossing to -1 as a runner steps that way round somebody. */
  arm(t) {
    const s = t.side.x * (t.aside.x && !this.layout.wide ? -1 : 1);
    return s < 0 ? Math.max(-1, 1 + 2 * s / Tt) : 1;
  }
  draw(t, s = 0) {
    const { ctx: a, layout: o, scale: i } = this;
    if (this.part = s, this.dyed !== p.id && (this.dyed = p.id, this.paint()), a.setTransform(1, 0, 0, 1, 0, 0), a.clearRect(0, 0, this.canvas.width, this.canvas.height), a.setTransform(i, 0, 0, i, 0, 0), a.lineJoin = a.lineCap = "round", this.trauma > 0 && !this.held) {
      const h = this.trauma ** 2, r = this.clock.now / 34, l = Math.min(1, o.c / 48), c = o.at(16 / 2, 8 / 2), f = (k) => Math.sin(r * k) * 0.6 + Math.sin(r * k * 1.9 + k) * 0.4, d = K.x * h * f(1) * l, u = K.y * h * f(1.3) * l;
      this.most.shake = Math.max(this.most.shake, Math.hypot(d, u)), a.translate(c.x + d, c.y + u), a.rotate(K.roll * h * f(0.8) * Math.PI / 180), a.translate(-c.x, -c.y);
    }
    a.drawImage(this.grass, 0, 0, this.w, this.h), this.drawSeats();
    for (const h of [0, 1]) this.drawGround(h);
    this.under?.(a, o);
    for (const h of [0, 1]) this.drawLanes(h);
    for (const h of [0, 1]) this.drawLine(h);
    for (const h of [0, 1]) this.drawTee(t, h);
    this.drawRings();
    const n = this.drawPlayers();
    this.drawFans();
    for (const h of [0, 1]) this.drawHand(h);
    this.liquid?.paint(a, this.balls(), 1.5), n.forEach((h) => h());
    for (const h of this.flights) h.what === "ball" && this.clock.now >= h.born && this.drawFlight(h);
    for (const h of this.dice) this.drawRoll(h);
    for (const h of this.popups) this.drawPopup(h);
    for (const h of [0, 1]) this.drawBubble(h);
    if (!this.clock.paused) for (const h of this.stamps) this.drawStamp(h);
  }
  /** The grass and its painted lines, drawn once and kept. The 14 columns between the try lines are 100 metres, so every line is where rugby puts it. */
  paint() {
    const { layout: t, scale: s } = this, { c: a } = t, o = this.grass.getContext("2d");
    o.setTransform(s, 0, 0, s, 0, 0), o.clearRect(0, 0, this.w, this.h);
    const i = t.box(0, 0, 16, 8), n = Math.min(13, a * 0.3), h = Math.max(1.5, a * 0.045);
    o.save(), o.beginPath(), o.roundRect(i.x, i.y, i.w, i.h, n), o.clip();
    const r = (f, d) => {
      const u = t.box(f, 0, d, 8);
      o.fillRect(u.x, u.y, u.w, u.h);
    };
    for (const f of [0, 1])
      o.fillStyle = p.pitch[f], r(f ? 16 / 2 : 0, 16 / 2);
    o.fillStyle = `${p.chalk}22`;
    for (let f = 1; f < 15; f += 4) r(f, 2);
    o.strokeStyle = p.chalk, o.lineWidth = h;
    for (const f of [0, 1]) {
      const d = t.box(f ? 15 : 0, 0, 1, 8), u = a * 0.42;
      o.save(), o.beginPath(), o.rect(d.x, d.y, d.w, d.h), o.clip(), o.globalAlpha = 0.6, o.beginPath();
      for (let k = -d.h; k < d.w + d.h; k += u)
        o.moveTo(d.x + k, d.y + d.h), o.lineTo(d.x + k + d.h, d.y);
      o.stroke(), o.restore();
    }
    const l = (f, d, u = []) => {
      const k = t.at(f, 0), y = t.at(f, 8);
      o.setLineDash(u.map((b) => b * a)), o.lineWidth = d, o.beginPath(), o.moveTo(k.x, k.y), o.lineTo(y.x, y.y), o.stroke();
    }, c = 14 / 100;
    for (const f of [1, 15]) l(f, h * 1.8);
    for (const f of [1 + 22 * c, 15 - 22 * c, 16 / 2]) l(f, h);
    for (const f of [16 / 2 - 10 * c, 16 / 2 + 10 * c]) l(f, h, [0.36, 0.24]);
    o.setLineDash([]), o.restore(), o.strokeStyle = o.fillStyle = p.chalk, o.lineWidth = h * 1.6;
    for (const f of [1, 15]) {
      const [d, u] = [-1, 1].map((k) => t.at(f, 4 + k * qt));
      o.beginPath(), o.moveTo(d.x, d.y), o.lineTo(u.x, u.y), o.stroke();
      for (const k of [d, u])
        o.beginPath(), o.arc(k.x, k.y, a * 0.1, 0, 7), o.fill();
    }
    o.beginPath(), o.roundRect(i.x, i.y, i.w, i.h, n), o.strokeStyle = p.line, o.lineWidth = 1.5, o.stroke();
  }
  drawSeats() {
    const { ctx: t, layout: s } = this;
    t.strokeStyle = p.text, t.lineWidth = 1.5, t.globalAlpha = 0.35;
    for (const a of [0, 1]) for (let o = 0; o < N.length; o++) {
      if (this.fans[a].size[o].x > 0.9) continue;
      const i = pt(a, o), n = s.at(i.x, i.y);
      t.beginPath(), t.arc(n.x, n.y, s.c * 0.2, 0, 7), t.stroke();
    }
    t.globalAlpha = 1;
  }
  drawFans() {
    const { ctx: t, layout: s } = this, { c: a } = s;
    for (const o of [0, 1]) {
      const i = this.fans[o], n = s.ahead(o);
      for (let h = 0; h < N.length; h++) {
        const r = i.size[h].x;
        if (r < 0.05) continue;
        const l = (this.clock.now - i.hop - h * 24) / 380, c = l > 0 && (l < i.hops || i.size.every((u) => u.to)) ? Math.abs(Math.sin(l * Math.PI)) : 0, f = pt(o, h), d = s.at(f.x, f.y);
        ss(t, o, d.x, d.y - (this.look.calm ? 0 : c * a * 0.3), a * 0.8 * r, n);
      }
    }
  }
  /** Your half, ruled into cells, while you have a defender in hand. */
  drawGround(t) {
    const { ctx: s, layout: a } = this, o = this.hands[t];
    if (!o.kind) return;
    const i = t ? 9 : 1, n = a.box(i, 0, 6, 8);
    if (s.fillStyle = `${p.chalk}55`, s.fillRect(n.x, n.y, n.w, n.h), o.at >= 0 && o.by !== "mouse" && at(t, o.at)) {
      s.fillStyle = `${p.accent[1]}4D`;
      for (const h of [a.box(i, g(o.at), 6, 1), a.box(O(o.at), 0, 1, 8)]) s.fillRect(h.x, h.y, h.w, h.h);
    }
    s.strokeStyle = `${p.line}38`, s.lineWidth = 1, s.beginPath();
    for (let h = 0; h <= 6; h++) {
      const r = a.at(i + h, 0), l = a.at(i + h, 8);
      s.moveTo(r.x, r.y), s.lineTo(l.x, l.y);
    }
    for (let h = 0; h <= 8; h++) {
      const r = a.at(i, h), l = a.at(i + 6, h);
      s.moveTo(r.x, r.y), s.lineTo(l.x, l.y);
    }
    s.stroke(), s.strokeStyle = `${p.line}8C`, s.lineWidth = Math.max(1.5, a.c * 0.05), s.beginPath();
    for (const h of o.blocked) if (h !== o.built) {
      const r = a.at(O(h) + 0.5, g(h) + 0.5), l = a.c * 0.14;
      s.moveTo(r.x - l, r.y - l), s.lineTo(r.x + l, r.y + l), s.moveTo(r.x + l, r.y - l), s.lineTo(r.x - l, r.y + l);
    }
    s.stroke();
  }
  /** The corners of a route in pixels. */
  bends(t, s) {
    const a = t.map((o) => this.layout.at(O(o) + 0.5, g(o) + 0.5 + this.lanes[s]));
    return a.filter((o, i) => !i || i === a.length - 1 || Math.abs((o.x - a[i - 1].x) * (a[i + 1].y - o.y) - (o.y - a[i - 1].y) * (a[i + 1].x - o.x)) > 0.01);
  }
  trace(t, s = 1) {
    const { ctx: a } = this, o = this.layout.c * 0.3;
    let i = s * t.reduce((n, h, r) => n + (r ? Math.hypot(h.x - t[r - 1].x, h.y - t[r - 1].y) : 0), 0);
    if (a.beginPath(), !(t.length < 2)) {
      a.moveTo(t[0].x, t[0].y);
      for (let n = 1; n < t.length; n++) {
        const h = t[n - 1], r = t[n], l = Math.hypot(r.x - h.x, r.y - h.y) || 1;
        if (i < l) {
          a.lineTo(h.x + (r.x - h.x) * i / l, h.y + (r.y - h.y) * i / l);
          return;
        }
        i -= l, n < t.length - 1 ? a.arcTo(r.x, r.y, t[n + 1].x, t[n + 1].y, o) : a.lineTo(r.x, r.y);
      }
    }
  }
  /** A team's way to the try line: chalk, dashed, moving the way its runners will. Away's dashes are short, so the two differ by more than colour. */
  drawLine(t) {
    const { ctx: s, layout: a } = this, { c: o } = a, i = this.lines[t], n = this.ui - i.born, h = this.ui - i.lit < 900, r = (c, f, d = 1) => {
      if (c.length < 2 || f <= 0) return;
      const u = this.bends(c, t);
      s.globalAlpha = f, s.setLineDash(cs[t].map((k) => k * o)), s.lineDashOffset = -(this.beat / 1e3) * o * 0.8;
      for (const [k, y] of [[p.chalk, 0.2], [P(t)[1], 0.095]])
        this.trace(u, d), s.strokeStyle = k, s.lineWidth = o * y * (h ? 1.6 : 1), s.stroke();
      s.setLineDash([]), s.globalAlpha = 1;
    }, l = this.hands[t ? 0 : 1].detour;
    r(i.was, this.look.calm ? 0 : 1 - n / 260), r(i.now, l ? 0.3 : 1, this.look.calm ? 1 : $e(Math.min(1, n / 520))), l && (r(l, 1), i.seen = l.join());
  }
  /** A new lane has been picked: its spot pops and the lane lights up. */
  aim(t) {
    this.look.calm || this.tees[t].pop.kick(6), this.aimed[t] = this.ui;
  }
  /** Where runners can start: a button for each lane along the try line, and light down the one in use. */
  drawLanes(t) {
    if (!this.people.includes(t)) return;
    const { ctx: s, layout: a } = this, { c: o } = a, i = this.tees[t].row.x, n = (y, b) => a.at(t ? 16 - y : y, b), h = a.ahead(t), r = Math.max(this.pull[t] ? 1 : 0, 1 - (this.ui - this.aimed[t]) / 700), l = 6, c = n(1, i), f = n(1 + l, i), d = (this.touch ? 0.4 : 0) + 0.45 * Math.max(0, r);
    if (d > 0) {
      const y = s.createLinearGradient(c.x, c.y, a.wide ? f.x : c.x, a.wide ? c.y : f.y), b = a.box(t ? 15 - l : 1, i, l, 1);
      y.addColorStop(0, `${p.light}FF`), y.addColorStop(1, `${p.light}00`), s.globalAlpha = d, s.fillStyle = y, s.fillRect(b.x, b.y, b.w, b.h), s.globalAlpha = 1;
    }
    if (!this.touch) return;
    const u = o * 0.8, k = o * 0.17;
    for (let y = 0; y < 8; y++) {
      if (Math.abs(y - i) < 0.6) continue;
      const b = n(0.5, y + 0.5);
      s.beginPath(), s.roundRect(b.x - u / 2, b.y - u / 2, u, u, o * 0.09), s.fillStyle = p.glass, s.fill(), s.strokeStyle = p.line, s.lineWidth = Math.max(1, o * 0.03), s.stroke(), s.beginPath(), s.moveTo(b.x + h.x * k * 1.1, b.y + h.y * k * 1.1);
      for (const x of [-1, 1]) s.lineTo(b.x - h.x * k * 0.8 + h.y * x * k, b.y - h.y * k * 0.8 + h.x * x * k);
      s.closePath(), s.fillStyle = P(t)[1], s.fill();
    }
  }
  /** The kick-off spot: a ball on its tee, on a tab that slides along the line. */
  drawTee(t, s) {
    const { ctx: a, layout: o } = this, { c: i } = o, n = this.tees[s], h = t.sides[s], r = o.at(s ? 16 - 0.5 : 0.5, n.row.x + 0.5), l = 1 + n.pop.x * 0.6, c = i * (this.touch && this.people.includes(s) ? 0.98 : 0.76) * l, d = [...this.bodies.values()].some((u) => u.team === s && u.ball && (u.to.x <= 0 || u.to.x >= 16)) || t.phase !== "play" || t.tick - h.sent >= M(w.sendGap);
    if (a.beginPath(), a.roundRect(r.x - c / 2, r.y - c / 2, c, c, i * 0.09), a.fillStyle = P(s)[1], a.fill(), a.strokeStyle = p.line, a.lineWidth = Math.max(1.5, i * 0.045), a.stroke(), d) it(a, r.x, r.y, i, o.wide ? 0 : -Math.PI / 2, 1.15);
    else {
      const u = Math.min(1, (t.tick - h.sent) / M(w.sendGap)), k = i * 0.1;
      a.fillStyle = `${p.light}B3`, a.fillRect(r.x - c / 2 + k, r.y + c / 2 - k - (c - k * 2) * u, c - k * 2, (c - k * 2) * u);
    }
    this.pull[s] && this.drawWaiting(s, this.pull[s], n.row.x, j(h), 0.75);
    for (const u of t.due) u.team === s && this.drawWaiting(s, u.kind, u.row, u.star, this.look.calm ? 0.7 : 0.45 + 0.35 * Math.abs(Math.sin(this.clock.now / 170)));
    if (!(this.touch || !this.people.includes(s) || this.hands[s].kind)) {
      a.fillStyle = p.line;
      for (const u of [-1, 1]) {
        const k = o.at(s ? 15.5 : 0.5, n.row.x + 0.5 + u * 0.6), y = i * 0.13;
        a.beginPath();
        for (const [b, x] of [[-1, 0], [1, 0], [0, 1.1]]) o.wide ? a.lineTo(k.x + b * y, k.y + x * u * y) : a.lineTo(k.x + x * u * y, k.y + b * y);
        a.closePath(), a.fill();
      }
    }
  }
  drawWaiting(t, s, a, o, i) {
    const { ctx: n, layout: h } = this, r = h.ahead(t);
    n.globalAlpha = i, Zt(a, s, o).map((l, c) => ({ i: c, p: h.at(t ? 16 - 2.4 + c * w.gap : 2.4 - c * w.gap, l + 0.5) })).reverse().forEach(({ i: l, p: c }) => Ot(n, s, t, c.x, c.y, h.c * Y * (o ? 1.3 : 1), { ahead: r, level: 0.8, ball: !l })), n.globalAlpha = 1;
  }
  /** Both sides' dice on a board clear of the runners: they tumble, settle in pairs, and the ones that lose fade. */
  drawRoll(t) {
    const { ctx: s, layout: a } = this, o = this.clock.now - t.born, i = Math.max(20, Math.min(34, a.c * 0.5)), n = i * 0.28, r = Math.max(...t.rolls.map((y) => y.length)) * (i + n) + n, l = 2 * (i + n) + n, c = a.at(t.at.x, t.at.y), f = this.look.calm || o > hs, d = this.look.calm ? 1 : ft(Math.min(1, o / 200)), u = a.wide ? c.x : c.x + (c.x + a.c + r > this.w ? -1 : 1) * (a.c * 0.7 + r / 2), k = a.wide ? c.y - a.c * 0.7 - l < 4 ? c.y + a.c * 0.7 + l / 2 : c.y - a.c * 0.7 - l / 2 : c.y;
    s.save(), s.translate(Math.max(r / 2 + 4, Math.min(this.w - r / 2 - 4, u)), k), s.scale(d, d), s.beginPath(), s.roundRect(-r / 2, -l / 2, r, l, 9), s.fillStyle = p.page, s.fill(), s.strokeStyle = p.text, s.lineWidth = 1.5, s.stroke();
    for (const y of [1, 0]) t.rolls[y].forEach((b, x) => {
      const A = t.rolls[y ? 0 : 1][x], v = f && A !== void 0 && b <= A, E = Math.floor(o / 70) + x * 2 + y * 3;
      s.globalAlpha = v ? 0.28 : 1, ns(s, y, f ? b : E % 6 + 1, -r / 2 + n + i / 2 + x * (i + n), y ? -(i + n) / 2 : (i + n) / 2, i * (f && !v && A !== void 0 ? 1.1 : 1), f ? 0 : Math.sin(E * 2.1) * 0.35);
    });
    s.restore();
  }
  drawRings() {
    const { ctx: t, layout: s } = this;
    for (const a of this.rings) {
      const o = (this.clock.now - a.born) / 380, i = s.at(a.at.x, a.at.y);
      t.globalAlpha = 1 - o, t.beginPath(), t.arc(i.x, i.y, s.c * a.r * tt(o), 0, 7), t.strokeStyle = p.line, t.lineWidth = s.c * 0.09 * (1 - o) + 1, t.stroke(), t.globalAlpha = 1;
    }
    for (const a of this.flashes) {
      const o = (this.ui - a.born) / 900, i = s.box(O(a.cell), g(a.cell), 1, 1);
      t.globalAlpha = this.look.flash && !this.look.calm ? 0.35 + 0.65 * Math.abs(Math.cos(o * Math.PI * 2)) : 1, t.fillStyle = p.accent[1], t.beginPath(), t.roundRect(i.x + 1, i.y + 1, i.w - 2, i.h - 2, s.c * 0.08), t.fill(), t.strokeStyle = p.line, t.lineWidth = 2.5, t.stroke(), t.globalAlpha = 1;
    }
  }
  /** Returns what goes over everything else: arms and the ball. */
  drawPlayers() {
    const { ctx: t, layout: s } = this, { c: a } = s, o = this.clock.now, i = [], n = [], h = (l) => !this.look.calm && (o + l * 17) % 4300 < 110, r = s.box(0, -1, 16, 10);
    for (const l of this.posts.values()) {
      const c = F(l.cell), f = s.at(c.x, c.y), d = l.holds ? this.bodies.get(l.holds) : void 0, u = this.where(d), k = u ? s.at(u.x, u.y) : null;
      u && (l.at = u);
      const y = l.at ? Math.max(0, l.out.x) * (l.kind === "tackler" ? 0.38 : l.kind === "punter" ? 0.5 : 0) : 0, b = l.at ? _(c, l.at, y) : c, x = s.at(b.x, b.y), A = this.look.calm ? 0 : 1 - Ge(Math.min(1, (this.ui - l.born) / Wt)), v = k ?? (l.kind === "punter" && l.at && l.out.x > 0.05 ? s.at(l.at.x, l.at.y) : null), E = !!v && (v.x - x.x) * (l.team ? -1 : 1) < -a * 0.2;
      k && n.push(() => os(t, l.team, x, _(x, k, Math.min(1, Math.max(l.kind === "tackler" ? l.out.x : 0, a * 0.5 / Math.hypot(k.x - x.x, k.y - x.y)))), a)), i.push({ y: x.y, draw: () => {
        if (t.globalAlpha = Math.min(1, Math.max(0, l.size.x)), this.shade((f.x + x.x) / 2, (f.y + x.y) / 2 + a * 0.4, a * 0.36), Ct(t, l.kind, l.team, x.x, x.y - A * a * 0.9, a * J * Math.max(0.05, l.size.x), { squash: this.look.calm ? 0 : l.squash.x, out: Math.max(0, Math.min(1.2, l.out.x)), shut: h(l.seed), lit: this.look.flash && o < l.lit, back: E, busy: !!k, quiet: l.quiet }), l.left < 1) {
          const D = a * 0.56, W = Math.max(3, a * 0.07), q = x.y + a * 0.42;
          t.fillStyle = p.line, t.fillRect(x.x - D / 2 - 1, q - 1, D + 2, W + 2), t.fillStyle = p.light, t.fillRect(x.x - D / 2, q, D * l.left, W);
        }
        t.globalAlpha = 1;
      } });
    }
    for (const l of this.bodies.values()) {
      const c = this.where(l), f = l.gone ? Math.max(0, 1 - (o - l.gone) / 420) : 1, d = s.at(c.x, c.y), u = l.fly ? Math.min(1, (o - l.fly.born) / l.fly.ms) : 0, k = (o - l.hop) / 380, y = l.fly ? Math.sin(u * Math.PI) * a * 0.9 : k < 1 && !this.look.calm ? Math.sin(k * Math.PI) * a * 0.75 : 0, b = Math.abs(l.to.x - l.from.x) + Math.abs(l.to.y - l.from.y) > 1e-3, x = b && !this.look.calm && !l.fly ? Math.abs(Math.sin((c.x + c.y) * 3.6 + l.seed)) * a * 0.07 : 0, A = this.rolling(l.pod), v = l.star ? Math.min(1, 1 - (l.off - o) / (w.starCharge * 1e3)) : 1, E = (l.held || A || v < 1) && !this.look.calm ? Math.sin(o / 24 + l.seed) * a * 0.02 : 0, D = this.facing(l), W = d.x + E, q = d.y, ue = l.ball && this.flights.some((vt) => vt.what === "ball" && vt.id === l.id), ct = a * Y * (l.star ? 1 + 0.4 * v : 1);
      i.push({ y: d.y + 0.1, draw: () => {
        t.save(), t.beginPath(), t.rect(r.x, r.y, r.w, r.h), t.clip(), t.globalAlpha = f * Math.min(1, Math.max(0, l.size.x * 1.5)), this.shade(W, q + a * 0.32, a * (0.28 - y / a * 0.08)), l.star && this.drawStar(l, W, q, v, ct), Ot(t, l.kind, l.team, W, q - y - x, ct * Math.max(0.05, l.size.x), {
          ahead: D,
          level: l.shown,
          slosh: this.look.calm ? 0 : Math.min(1, l.slosh + (b ? 0.12 : 0)),
          now: this.beat + l.seed,
          squash: this.look.calm ? 0 : l.squash.x + (A ? 0.12 : 0),
          lit: this.look.flash && o < l.lit,
          shut: h(l.seed),
          spin: l.fly && !this.look.calm ? u * Math.PI * 2 * (l.team ? 1 : -1) : 0
        }), t.restore();
      } }), l.ball && !ue && c.x > 0 && c.x < 16 && n.push(() => le(t, l.kind, W, q - y - x, ct, D, this.arm(l)));
    }
    return i.sort((l, c) => l.y - c.y).forEach((l) => l.draw()), n;
  }
  /** A superstar draws the light in while it charges up, then leaves a streak behind it. */
  drawStar(t, s, a, o, i) {
    const { ctx: n } = this, h = this.facing(t);
    if (n.save(), o < 1) {
      n.strokeStyle = p.accent[1], n.lineWidth = Math.max(2, i * 0.09);
      for (const r of [0, 0.5]) {
        const l = (o * 2 + r) % 1;
        n.globalAlpha = l, n.beginPath(), n.arc(s, a, i * (1.5 - l), 0, 7), n.stroke();
      }
    } else {
      const r = i * 2.6, l = n.createLinearGradient(s, a, s - h.x * r, a - h.y * r);
      l.addColorStop(0, p.accent[1]), l.addColorStop(1, `${p.accent[0]}00`), n.strokeStyle = l, n.lineCap = "butt", n.lineWidth = i * 0.72, n.beginPath(), n.moveTo(s, a), n.lineTo(s - h.x * r, a - h.y * r), n.stroke();
    }
    n.restore();
  }
  shade(t, s, a) {
    const { ctx: o } = this;
    o.beginPath(), o.ellipse(t, s, Math.max(1, a), Math.max(1, a * 0.3), 0, 0, 7), o.fillStyle = `${p.dark}2B`, o.fill();
  }
  /** The defender in your hand, over the cell it would go in, and the reach of one you have picked out. */
  drawHand(t) {
    const { ctx: s, layout: a } = this, { c: o } = a, i = this.hands[t], n = (c, f) => {
      if (!f) return;
      const d = a.at(O(c) + 0.5, g(c) + 0.5);
      s.beginPath(), s.arc(d.x, d.y, f * o, 0, 7), s.fillStyle = `${p.chalk}4D`, s.fill(), s.setLineDash([6, 5]), s.strokeStyle = p.line, s.lineWidth = 2, s.stroke(), s.setLineDash([]);
    }, h = (c) => {
      const f = a.box(O(c), g(c), 1, 1);
      s.beginPath(), s.roundRect(f.x, f.y, f.w, f.h, o * 0.1), s.strokeStyle = p.line, s.lineWidth = 3, s.stroke();
    };
    if (i.sell >= 0) {
      const c = [...this.posts.values()].find((f) => f.cell === i.sell && !f.gone);
      c && (n(i.sell, S[c.kind].reach), h(i.sell));
    }
    if (i.kind === "bin") {
      s.setLineDash([6, 5]);
      for (const c of this.posts.values()) c.team === t && !c.gone && c.cell !== i.at && h(c.cell);
      s.setLineDash([]);
    }
    if (!i.kind || i.at < 0 || i.at === i.built) return;
    const r = [...this.posts.values()].find((c) => c.team === t && c.cell === i.at && !c.gone);
    if (r) {
      n(i.at, S[r.kind].reach), h(i.at);
      return;
    }
    if (i.kind === "bin") {
      i.by === "keys" && h(i.at);
      return;
    }
    const l = a.at(O(i.at) + 0.5, g(i.at) + 0.5);
    (!i.why || i.why === "cheers") && n(i.at, S[i.kind].reach), s.globalAlpha = i.why ? 0.45 : 0.9, Ct(s, i.kind, t, l.x, l.y, o * J, {}), s.globalAlpha = 1, h(i.at);
  }
  /** Words over a hand: the price, or why not. Clear of the finger that is pressing there. */
  drawBubble(t) {
    const { ctx: s, layout: a } = this, o = this.hands[t], i = o.kind ? o.at : o.sell;
    if (i < 0 || !o.say || i === o.built) return;
    const n = a.box(O(i), g(i), 1, 1), h = o.by === "touch" ? 46 : 8, r = 30;
    this.font(15);
    const l = s.measureText(o.say).width + 26, c = Math.max(l / 2 + 6, Math.min(this.w - l / 2 - 6, n.x + n.w / 2)), f = n.y - h - r / 2, d = f < r / 2 + 4 ? n.y + n.h + h + r / 2 : f, u = this.board && (this.clock.paused || o.by !== "touch") && !a.wide && !t ? Math.max(d, a.at(7, 0).y + r / 2 + 4) : d;
    this.chip(o.say, c, u, l, r, 1, !!o.why);
  }
  balls() {
    const { c: t } = this.layout, s = this.clock.now, a = this.drops.map((o) => o);
    for (const o of this.flights) {
      const i = (s - o.born) / o.ms;
      if (o.what !== "cheer" || i < 0) continue;
      const n = o.to(), h = i * i * (3 - 2 * i), r = _(o.from, n, h);
      a.push({ x: r.x, y: r.y - Math.sin(h * Math.PI) * 26, r: Math.max(4, t * 0.13) * (1 - 0.35 * i), ink: o.team === 1 });
    }
    return a;
  }
  /** A pass or a kick: up and over, end over end, with its shadow on the grass. */
  drawFlight(t) {
    const { layout: s } = this, { c: a } = s, o = Math.min(1, (this.clock.now - t.born) / t.ms), i = _(t.from, t.to(), o), n = s.at(i.x, i.y), h = Math.sin(o * Math.PI) * t.high;
    this.ctx.globalAlpha = t.high ? 1 : Math.min(1, t.ms * (1 - o) / 150), this.shade(n.x, n.y + a * 0.3, a * 0.2), it(this.ctx, n.x, n.y - h * a, a, this.look.calm || !t.high ? 0 : o * Math.PI * (t.high > 1.5 ? 4 : 2), 1.15 + h * 0.2), this.ctx.globalAlpha = 1;
  }
  // ── words ──────────────────────────────────────────────────
  font(t, s = 600) {
    this.ctx.font = `${s} ${t}px Geist, system-ui, sans-serif`;
  }
  /** A small raised label. */
  chip(t, s, a, o, i, n = 1, h = !1) {
    const { ctx: r } = this;
    r.save(), r.translate(s, a), r.scale(n, n), r.beginPath(), r.roundRect(-o / 2, -i / 2, o, i, i / 2), r.fillStyle = h ? p.text : p.page, r.fill(), r.strokeStyle = h ? p.page : p.text, r.lineWidth = 1.5, r.stroke(), r.fillStyle = h ? p.page : p.text, r.textAlign = "center", r.textBaseline = "middle", r.fillText(t, 0, i * 0.04), r.restore();
  }
  drawPopup(t) {
    const { ctx: s } = this, a = (this.ui - t.born) / t.ms, o = this.look.calm ? 1 : a < 0.16 ? ft(a / 0.16) : 1;
    s.save(), s.globalAlpha = a > 0.7 ? 1 - (a - 0.7) / 0.3 : 1, this.font(t.size, 700);
    const i = s.measureText(t.text).width / 2 + 8;
    s.translate(Math.max(i, Math.min(this.w - i, t.at.x)), Math.max(t.size, t.at.y - (this.look.calm ? 10 : 6 + (ut - 6) * tt(a)))), s.scale(o, o), s.textAlign = "center", s.textBaseline = "middle", s.lineWidth = 6, s.strokeStyle = p.page, s.strokeText(t.text, 0, 0), s.fillStyle = p.text, s.fillText(t.text, 0, 0), s.restore();
  }
  drawStamp(t) {
    const { ctx: s } = this, a = this.clock.now - t.born, o = t.ms - a, i = t.at(), n = this.look.calm ? 1 : a < 220 ? 1.7 - 0.7 * ft(Math.min(1, a / 220)) : 1;
    s.save(), s.globalAlpha = Math.max(0, Math.min(1, a / 90, o / 160));
    const h = Math.max(15, t.size * 0.36);
    this.font(t.size);
    let r = s.measureText(t.text).width;
    this.font(h, 500), t.sub && (r = Math.max(r, s.measureText(t.sub).width));
    const l = t.size * 1.4 + (t.sub ? h * 1.5 : 0), c = Math.min(this.w / 2, r / 2 + 34);
    s.translate(Math.max(c, Math.min(this.w - c, i.x)), i.y), s.scale(n, n), s.beginPath(), s.roundRect(-r / 2 - 28, -l / 2, r + 56, l, 17), s.fillStyle = p.page, s.fill(), s.strokeStyle = p.text, s.lineWidth = 1.5, s.stroke(), s.textAlign = "center", s.textBaseline = "middle", s.fillStyle = p.text, this.font(t.size), s.fillText(t.text, 0, t.sub ? -h * 0.68 : t.size * 0.04), t.sub && (this.font(h, 500), s.fillStyle = p.mute, s.fillText(t.sub, 0, t.size * 0.58)), s.restore();
  }
}
const fs = 20, Os = (e, t, s) => ({ team: e, style: t, seed: s | 0, wait: 1 }), he = (e, t) => t[Math.floor(T(e) * t.length)];
function _t(e, t) {
  let s = T(e) * t.reduce((a, [, o]) => a + o, 0);
  return (t.find(([, a]) => (s -= a) <= 0) ?? t[t.length - 1])[0];
}
function ds(e, t, s) {
  switch (s.do) {
    case "send":
      return Me(e, t, s.row), Se(e, t, s.kind);
    case "build":
      return ve(e, t, s.cell, s.kind);
    case "sell":
      return Fe(e, t, s.cell);
  }
}
function Cs(e, t) {
  if (e.phase !== "play" || --t.wait > 0) return [];
  t.wait = M(t.style.think);
  const s = us(e, t);
  return s ? ds(e, t.team, s) : [];
}
function us(e, t) {
  const { team: s, style: a } = t, { cheers: o } = e.sides[s], i = (c) => o >= S[c].cost, n = (c) => {
    const f = zt(e, t, c);
    return f < 0 ? null : { do: "build", cell: f, kind: c };
  }, h = U(e, s).length < (a.most ?? 1 / 0);
  if (h && ws(e, s)) {
    const c = t.want?.defender ?? "tackler", f = c !== "cheerleader" && i(c) ? c : "tackler", d = i(f) && n(f);
    if (d) return d;
  }
  const r = U(e, s).length < a.opening && i("tackler") && n("tackler") || i("cheerleader") && e.defenders.filter((c) => c.team === s && c.kind === "cheerleader").length < a.crew && n("cheerleader");
  if (r) return r;
  const l = T(t) < a.careless;
  if ((!t.want || e.tick >= t.want.until) && (t.want = { runner: _t(t, ps(e, t)), defender: _t(t, Object.entries(a.defenders).filter(([c]) => !nt(e, S[c].from))), until: e.tick + M(fs) }), T(t) < a.nerve) {
    const c = t.want.runner;
    return Xt(e, s, c) ? null : (t.want = void 0, { do: "send", kind: c, row: l ? Math.floor(T(t) * 8) : ks(e, t) });
  }
  if (h && (l || bs(e, s) < 0.75)) {
    const c = t.want.defender;
    if (!i(c)) return null;
    const f = l ? ms(e, t, c) : zt(e, t, c);
    if (f >= 0)
      return t.want = void 0, { do: "build", cell: f, kind: c };
  }
  return null;
}
function ps(e, t) {
  const s = U(e, t.team ? 0 : 1).length >= 6;
  return me.filter((a) => !nt(e, C[a].from)).map((a) => [a, t.style.runners[a] * (s && C[a].stamina < 60 ? 0.15 : 1)]);
}
const It = Array.from({ length: 16 * 8 }, (e, t) => t), St = Object.fromEntries(Object.entries(S).map(([e, t]) => [e, It.map((s) => It.filter((a) => t.reach > 0 && L(F(s), F(a)) <= t.reach))])), ce = (e, t, s) => mt(e.steps[t], t, B(G(t), s)), ht = Array.from({ length: 8 }, (e, t) => t);
function fe(e, t) {
  const s = /* @__PURE__ */ new Map(), a = (i, n) => {
    for (const h of i) s.set(h, (s.get(h) ?? 0) + n);
  }, { rows: o } = e.sides[t];
  for (const i of ht) a(ce(e, t, i), 1 + 2 * o.filter((n) => n === i).length);
  for (const i of e.pods) if (i.team === t) for (const n of i.runners) a(mt(e.steps[t], t, n.cell, n.lean), 2);
  return s;
}
function ys(e, t) {
  const s = U(e, t ? 0 : 1);
  return ht.map((a) => {
    const o = new Set(ce(e, t, a));
    return s.filter((i) => St[i.kind][i.cell].some((n) => o.has(n))).length;
  });
}
function ks(e, t) {
  const s = ys(e, t.team), a = Math.min(...s);
  return he(t, ht.filter((o) => s[o] <= a + 1));
}
const Nt = (e, t) => ht.reduce((s, a) => {
  const o = e[B(G(t), a)];
  return s + (o < 0 ? 99 : Math.min(o, 99));
}, 0) / 8;
function zt(e, t, s) {
  const a = t.team, o = a ? 0 : 1, i = fe(e, o), n = Nt(e.steps[o], o), h = s === "cheerleader", r = e.defenders.filter((f) => f.team === a), l = de(e, t).map((f) => {
    if (h) return { at: f, s: 1 / (1 + (i.get(f) ?? 0)) };
    let d = St[s][f].reduce((u, k) => u + (k === f ? 0 : i.get(k) ?? 0), 0);
    for (const u of r) L(F(u.cell), F(f)) < 2 && (d *= 0.7);
    return { at: f, s: d };
  }).filter((f) => f.s > 0).sort((f, d) => d.s - f.s), c = (f) => {
    const d = Vt(e.walls[o], o, f);
    return d ? Nt(d, o) - n : 0;
  };
  if (!h) for (const f of l.slice(0, 10)) f.s += Math.max(0, c(f.at)) * 4;
  return l.sort((f, d) => d.s - f.s).find((f) => !bt(e, a, f.at, s))?.at ?? -1;
}
function de(e, t) {
  const s = t.team, a = Math.floor(T(t) * 8), o = T(t) < 0.5 ? 1 : -1, i = new Set(e.defenders.map((h) => h.cell)), n = [];
  for (let h = 0; h < 8; h++) for (let r = 0; r < 16; r++) {
    const l = B(G(s) + r * V(s), ((a + h * o) % 8 + 8) % 8);
    at(s, l) && !i.has(l) && n.push(l);
  }
  return n;
}
function ms(e, t, s) {
  const a = de(e, t);
  for (let o = 0; o < 12 && a.length; o++) {
    const i = he(t, a);
    if (!bt(e, t.team, i, s)) return i;
  }
  return -1;
}
function ws(e, t) {
  return e.pods.some((s) => s.team !== t && s.runners.some((a) => a.ball && e.steps[s.team][a.cell] <= 16 / 2 && !U(e, t).some((o) => L(a, F(o.cell)) <= S[o.kind].reach)));
}
function bs(e, t) {
  const s = new Set(U(e, t).flatMap((i) => St[i.kind][i.cell]));
  let a = 0, o = 0;
  for (const [i, n] of fe(e, t ? 0 : 1)) at(t, i) && (a += n, s.has(i) && (o += n));
  return a ? o / a : 1;
}
export {
  Fs as COACHES,
  gs as COLS,
  S as DEFENDERS,
  vs as DEFENDER_IDS,
  $ as HZ,
  Ms as ROWS,
  w as RULES,
  C as RUNNERS,
  me as RUNNER_IDS,
  Es as Scene,
  Ss as ZONE,
  L as apart,
  ve as build,
  bt as buildBlock,
  B as cell,
  F as centre,
  Le as chance,
  Cs as coach,
  O as col,
  Bt as crowd,
  it as drawBall,
  le as drawCarried,
  Ct as drawDefender,
  ns as drawDice,
  ss as drawFan,
  Ot as drawRunner,
  et as flow,
  at as ground,
  Ae as income,
  Zt as lanes,
  Pe as losses,
  ds as make,
  Os as newCoach,
  Lt as newHand,
  Rs as newMatch,
  Ht as next,
  ot as order,
  mt as route,
  g as row,
  ys as rows,
  Fe as sell,
  Se as send,
  ke as shown,
  G as start,
  As as step,
  p as theme,
  M as ticks,
  Vt as tryWall
};
