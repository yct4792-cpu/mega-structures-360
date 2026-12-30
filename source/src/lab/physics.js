/* Simplified structural mechanics for the engineer lab. For learning only, never for real design.
   Units: m, N, kg, s. No three.js here, so it can be tested on its own. */
export const G = 9.81;
export const zeros = n => new Float64Array(n);
export const square = n => Array.from({length: n}, () => new Float64Array(n));
/* LU without pivot-row swaps (matrices here are symmetric); returns null if the structure is a mechanism */
export function factor(A) {
  const n = A.length, L = A.map(r => Float64Array.from(r)); let big = 0;
  for (let i = 0; i < n; i++) big = Math.max(big, Math.abs(A[i][i]));
  for (let k = 0; k < n; k++) {
    const p = L[k][k]; if (!(p > big * 1e-11)) return null;
    for (let i = k + 1; i < n; i++) { const f = L[i][k] / p; if (!f) continue; L[i][k] = f; const Li = L[i], Lk = L[k]; for (let j = k + 1; j < n; j++) Li[j] -= f * Lk[j]; }
  }
  return L;
}
export function solve(L, b) {
  const n = L.length, x = Float64Array.from(b);
  for (let i = 1; i < n; i++) { let s = x[i]; const Li = L[i]; for (let j = 0; j < i; j++) s -= Li[j] * x[j]; x[i] = s; }
  for (let i = n - 1; i >= 0; i--) { let s = x[i]; const Li = L[i]; for (let j = i + 1; j < n; j++) s -= Li[j] * x[j]; x[i] = s / Li[i]; }
  return x;
}
export const matvec = (A, v) => { const n = A.length, r = zeros(n); for (let i = 0; i < n; i++) { let s = 0; const a = A[i]; for (let j = 0; j < n; j++) s += a[j] * v[j]; r[i] = s; } return r; };
/* Newmark average-acceleration time stepping with a diagonal mass and Rayleigh damping */
export class Newmark {
  constructor(K, M, dt, alpha, beta, state) {
    const n = M.length; this.K = K; this.M = M; this.dt = dt; this.alpha = alpha; this.beta = beta;
    this.u = state?.u || zeros(n); this.v = state?.v || zeros(n); this.a = state?.a || zeros(n);
    const a0 = 4 / dt / dt, a1 = 2 / dt, A = K.map((row, i) => { const r = row.map(k => k * (1 + a1 * beta)); r[i] += M[i] * (a0 + a1 * alpha); return r; });
    this.L = factor(A);
  }
  step(F) {
    const {M, K, dt, alpha, beta, u, v, a} = this, n = M.length, a0 = 4 / dt / dt, a1 = 2 / dt, q = zeros(n), rhs = zeros(n);
    for (let i = 0; i < n; i++) q[i] = a1 * u[i] + v[i];
    const Kq = matvec(K, q);
    for (let i = 0; i < n; i++) rhs[i] = F[i] + M[i] * (a0 * u[i] + 4 / dt * v[i] + a[i]) + alpha * M[i] * q[i] + beta * Kq[i];
    const un = solve(this.L, rhs);
    for (let i = 0; i < n; i++) { const an = a0 * (un[i] - u[i]) - 4 / dt * v[i] - a[i], vn = v[i] + dt / 2 * (a[i] + an); u[i] = un[i]; v[i] = vn; a[i] = an; }
    return un;
  }
}
/* a repeatable made-up earthquake: waves of many periods under a rise-and-fade envelope */
export function quake(pga, dur = 20, seed = 3) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const waves = Array.from({length: 40}, () => { const f = .25 * Math.pow(32, rnd()), w = 2 * Math.PI * f, r = f / 2.2; return {w, ph: rnd() * 6.283, A: Math.sqrt((1 + 1.44 * r * r) / ((1 - r * r) ** 2 + 1.44 * r * r))}; });
  const env = t => t < 3 ? t / 3 : t < 11 ? 1 : Math.exp(-(t - 11) / 3);
  const raw = t => env(t) * waves.reduce((x, q) => x + q.A * Math.sin(q.w * t + q.ph), 0);
  let peak = 0; for (let t = 0; t < dur; t += .01) peak = Math.max(peak, Math.abs(raw(t)));
  const k = pga * G / peak;
  return {dur, acc: t => raw(t) * k, disp: t => -env(t) * waves.reduce((x, q) => x + q.A * Math.sin(q.w * t + q.ph) / (q.w * q.w), 0) * k};
}

/* ====================== towers ====================== */
export const TMAT = {
  rc: {name: ['钢筋混凝土', 'Reinforced concrete'], E: 34e9, allow: 14e6, fail: 34e6, floor: 950, rho: 2500, zeta: .025, price: 1, R: 3.5},
  steel: {name: ['钢结构', 'Steel'], E: 200e9, allow: 130e6, fail: 345e6, floor: 620, rho: 7850, zeta: .015, price: 1.45, R: 5},
  timber: {name: ['胶合木（CLT）', 'Mass timber'], E: 11e9, allow: 8e6, fail: 28e6, floor: 450, rho: 500, zeta: .03, price: 1.15, R: 2},
};
export const TSYS = {
  frame: {name: ['框架', 'Moment frame'], k: .06, s: .018, price: 1, note: ['只靠梁柱节点抗侧力，适合较矮的楼。', 'Only beam-column joints resist sideways force: fine for low buildings.']},
  core: {name: ['核心筒', 'Core walls'], k: .048, s: .1, price: 1.08, note: ['中央混凝土或钢筒像脊柱一样抗侧力。', 'A central tube acts like a spine.']},
  outrig: {name: ['核心筒+伸臂桁架', 'Core + outriggers'], k: .12, s: .12, price: 1.2, note: ['伸臂把核心筒和外柱连起来，力臂变大。', 'Arms tie the core to outer columns for a wider lever.']},
  tube: {name: ['外框斜撑筒', 'Braced tube'], k: .2, s: .18, price: 1.3, note: ['整个外圈变成一个大筒，最有效率。', 'The whole perimeter works as one giant tube: most efficient.']},
};
export const SHAPES = {
  box: {name: ['直筒', 'Straight'], cd: 1.4, cl: .32, w: () => 1},
  taper: {name: ['收分', 'Tapered'], cd: 1.15, cl: .12, w: f => 1 - .45 * f},
  setback: {name: ['退台', 'Set-backs'], cd: 1.15, cl: .08, w: f => 1 - .15 * Math.floor(f * 4)},
  round: {name: ['圆形', 'Round'], cd: .8, cl: .2, w: () => 1},
};
export const FH = 4;
/* build the lumped model of a design */
export function towerModel(d) {
  const mat = TMAT[d.mat], sys = TSYS[d.sys], shape = SHAPES[d.shape], H = d.floors * FH, N = Math.min(24, Math.max(6, Math.round(d.floors / 3))), h = H / N;
  const seg = Array.from({length: N}, (_, i) => { const f = (i + .5) / N, B = d.width * shape.w(f); return {B, z0: i * h, mass: B * B * mat.floor * (h / FH)}; });
  /* columns and walls sized to carry the weight above, times the "amount of structure" */
  let above = 0, volume = 0;
  for (let i = N - 1; i >= 0; i--) {
    const s = seg[i]; above += s.mass * 1.15;
    s.A = Math.max(above * G / mat.allow, s.B * s.B * .006) * d.amount;
    s.mass += s.A * h * mat.rho; above += s.A * h * mat.rho; volume += s.A * h;
    s.I = s.A * s.B * s.B * sys.k; s.EI = mat.E * s.I; s.GA = mat.E * s.A * sys.s; s.weightAbove = above * G;
  }
  const n = 2 * N, tmd = d.damper === 'tmd', K = square(n + (tmd ? 1 : 0)), M = zeros(n + (tmd ? 1 : 0));
  for (let i = 0; i < N; i++) {
    const {EI, GA} = seg[i], phi = 12 * EI / (GA * h * h), c = EI / ((1 + phi) * h ** 3);
    const k = [[12, 6 * h, -12, 6 * h], [6 * h, (4 + phi) * h * h, -6 * h, (2 - phi) * h * h], [-12, -6 * h, 12, -6 * h], [6 * h, (2 - phi) * h * h, -6 * h, (4 + phi) * h * h]];
    const map = [2 * (i - 1), 2 * (i - 1) + 1, 2 * i, 2 * i + 1];
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (map[a] >= 0 && map[b] >= 0) K[map[a]][map[b]] += c * k[a][b];
  }
  for (let i = 0; i < N; i++) { const m = seg[i].mass * (i === N - 1 ? .5 : 1) + (i + 1 < N ? 0 : 0); M[2 * i] = m; M[2 * i + 1] = m * (seg[i].B ** 2 / 12 + h * h / 24); }
  /* first mode by inverse iteration */
  const L = factor(K.slice(0, n).map(r => r.slice(0, n))); let x = zeros(n).fill(1), w2 = 1;
  for (let it = 0; it < 30; it++) { const b = zeros(n); for (let i = 0; i < n; i++) b[i] = M[i] * x[i]; const y = solve(L, b); let num = 0, den = 0, max = 0; for (let i = 0; i < n; i++) { num += y[i] * b[i]; den += y[i] * y[i] * M[i]; if (!(i % 2)) max = Math.max(max, Math.abs(y[i])); } w2 = num / den; x = y.map(v => v / max); }
  const w1 = Math.sqrt(w2), T = 2 * Math.PI / w1;
  if (tmd) {
    let modal = 0; for (let i = 0; i < n; i += 2) modal += M[i] * x[i] * x[i];
    const md = .03 * modal / (x[n - 2] ** 2), kd = md * (w1 * .97) ** 2;
    M[n] = md; K[n][n] += kd; K[n - 2][n - 2] += kd; K[n][n - 2] -= kd; K[n - 2][n] -= kd;
  }
  const zeta = mat.zeta, wb = 5 * w1, alpha = 2 * zeta * w1 * wb / (w1 + wb), beta = 2 * zeta / (w1 + wb);
  const mass = seg.reduce((a, s) => a + s.mass, 0);
  return {d, mat, sys, shape, H, N, h, seg, K, M, n, tmd, T, w1, mode: x, alpha, beta, mass, volume, cost: (mass * .35 + volume * mat.rho * (d.mat === 'timber' ? 9 : d.mat === 'steel' ? 3 : .9)) * mat.price * sys.price / 1e6 * (d.found === 'piles' ? 1.12 : 1) + (tmd ? mass * .00002 : 0)};
}
/* run one load case; returns frames of sideways positions and the worst values */
export function runTower(model, test) {
  const {seg, N, h, K, M, n, tmd, d, H} = model, dt = .05, eq = test.kind === 'quake' ? quake(test.pga) : null, dur = eq ? eq.dur + 4 : 40;
  const sim = new Newmark(K, M, dt, model.alpha, model.beta);
  if (tmd) { /* the damper has its own extra damping */ }
  const size = M.length, frames = [], rho = 1.225, V10 = test.wind || 0;
  const worst = {drift: 0, top: 0, acc: 0, shear: 0, moment: 0, util: new Float64Array(N), across: 0};
  const cross = test.kind === 'wind' ? new Newmark(K, M, dt, model.alpha, model.beta) : null;
  const Vz = z => V10 * Math.pow(Math.max(z, 10) / 10, .16);
  const fs = .12 * Vz(H * .75) / (seg[Math.floor(N * .7)].B), resonance = fs / (model.w1 / 2 / Math.PI);
  let dv = 0, dx = 0;
  for (let step = 0, t = 0; t <= dur; step++, t = step * dt) {
    const F = zeros(size), Fc = zeros(size);
    if (eq) { const ag = t <= eq.dur ? eq.acc(t) : 0; for (let i = 0; i < size; i++) if (i === n || !(i % 2)) F[i] = -M[i] * ag; }
    else {
      const ramp = Math.min(1, t / 6), gust = 1 + .16 * Math.sin(t * 1.7) + .11 * Math.sin(t * 4.3 + 1) + .07 * Math.sin(t * 9.1 + 2);
      for (let i = 0; i < N; i++) {
        const z = (i + 1) * h, area = seg[i].B * h * (i === N - 1 ? .5 : 1), q = .5 * rho * Vz(z) ** 2;
        F[2 * i] = q * model.shape.cd * area * ramp * gust;
        Fc[2 * i] = q * model.shape.cl * area * ramp * Math.sin(2 * Math.PI * fs * t) * (.75 + .25 * Math.sin(t * .37 + i * .08));
      }
    }
    /* extra damping inside the tuned mass damper */
    if (tmd) { const md = M[n], cd = 2 * .12 * md * model.w1, rel = sim.v[n] - sim.v[n - 2]; F[n] -= cd * rel; F[n - 2] += cd * rel; if (cross) { const r2 = cross.v[n] - cross.v[n - 2]; Fc[n] -= cd * r2; Fc[n - 2] += cd * r2; } }
    sim.step(F); cross?.step(Fc);
    const u = sim.u, c = cross?.u;
    const disp = zeros(N), side = zeros(N);
    for (let i = 0; i < N; i++) { disp[i] = u[2 * i]; side[i] = c ? c[2 * i] : 0; }
    let shear = 0, moment = 0;
    /* forces in each storey from the two ends of its element */
    for (let i = N - 1; i >= 0; i--) {
      const {EI, GA} = seg[i], phi = 12 * EI / (GA * h * h), k = EI / ((1 + phi) * h ** 3);
      let M0 = 0, V0 = 0, drift = 0;
      for (const w of c ? [u, c] : [u]) {
        const u0 = i ? w[2 * i - 2] : 0, t0 = i ? w[2 * i - 1] : 0, u1 = w[2 * i], t1 = w[2 * i + 1];
        const v = k * (12 * u0 + 6 * h * t0 - 12 * u1 + 6 * h * t1), mb = k * (6 * h * u0 + (4 + phi) * h * h * t0 - 6 * h * u1 + (2 - phi) * h * h * t1);
        M0 = Math.hypot(M0, mb); V0 = Math.hypot(V0, v); drift = Math.hypot(drift, (u1 - u0) / h);
      }
      const R = eq ? model.mat.R * (model.d.sys === 'frame' ? 1 : .8) : 1;   /* ductile yielding soaks up quake force */
      const lever = model.d.sys === 'tube' || model.d.sys === 'outrig' ? .45 : model.d.sys === 'core' ? .28 : .35;
      const sigma = seg[i].weightAbove / seg[i].A + M0 / R / (seg[i].A * seg[i].B * lever) * (model.d.sys === 'frame' ? 1.8 : 1);
      worst.util[i] = Math.max(worst.util[i], sigma / model.mat.fail);
      worst.drift = Math.max(worst.drift, drift);
      if (i === 0) { shear = V0; moment = M0; }
    }
    worst.shear = Math.max(worst.shear, shear); worst.moment = Math.max(worst.moment, moment);
    worst.top = Math.max(worst.top, Math.hypot(disp[N - 1], side[N - 1])); worst.across = Math.max(worst.across, Math.abs(side[N - 1]));
    if (t > 6 || eq) worst.acc = Math.max(worst.acc, Math.hypot(sim.a[n - 2] + (eq && t <= eq.dur ? eq.acc(t) : 0), cross ? cross.a[n - 2] : 0));
    frames.push({t, u: disp, c: side, damper: tmd ? u[n] - u[n - 2] : 0, ground: eq && t <= eq.dur ? eq.disp(t) : 0});
  }
  return {frames, dt, worst, resonance, eq, verdict: judge(model, test, worst, resonance)};
}
function judge(m, test, w, resonance) {
  const checks = [], add = (ok, zh, en, value, tipZh, tipEn) => checks.push({ok, name: [zh, en], value, tip: ok === 2 ? null : [tipZh, tipEn]});
  const umax = Math.max(...w.util), weight = m.mass * G, B0 = m.seg[0].B, resist = weight * B0 / 2 * (m.d.found === 'piles' ? 1.6 : .8), otm = w.moment / (test.kind === 'quake' ? m.mat.R * .6 : 1);
  add(umax < .55 ? 2 : umax < 1 ? 1 : 0, '材料应力', 'Material stress', `${Math.round(umax * 100)}%`, '增加结构用量，或换强度更高的体系。', 'Add structure, or choose a stronger system.');
  if (test.kind === 'wind') {
    const lim = 1 / 400; add(w.drift < lim * .8 ? 2 : w.drift < lim * 1.3 ? 1 : 0, '层间位移角', 'Storey drift', `1/${Math.round(1 / Math.max(w.drift, 1e-6))}`, '楼太柔：加伸臂或外框斜撑，或增加宽度。', 'Too flexible: add outriggers or a braced tube, or widen it.');
    /* comfort is judged for an everyday strong wind of 25 m/s, not the storm */
    const mg = w.acc / G * 1000 * Math.min(1, (25 / test.wind) ** 2); add(mg < 20 ? 2 : mg < 35 ? 1 : 0, '顶层舒适度（25米/秒风）', 'Comfort at the top (25 m/s wind)', `${mg.toFixed(0)} milli-g`, '人会晕：装调谐质量阻尼器，或改变外形打乱旋涡。', 'People would feel sick: add a tuned mass damper or change the shape to break up vortices.');
    add(resonance > .75 && resonance < 1.3 ? (w.across > m.H / 900 ? 0 : 1) : 2, '涡激共振', 'Vortex resonance', `${resonance.toFixed(2)}×`, '旋涡节奏接近楼的自振周期：用收分、退台或阻尼器。', 'Eddies are shedding close to the tower’s own rhythm: taper it, set it back, or damp it.');
  } else {
    add(w.drift < .01 ? 2 : w.drift < .02 ? 1 : 0, '层间位移角', 'Storey drift', `${(w.drift * 100).toFixed(2)}%`, '晃得太大：增加结构用量或换更刚的体系。', 'It sways too far: add structure or use a stiffer system.');
  }
  add(otm < resist * .6 ? 2 : otm < resist ? 1 : 0, '抗倾覆', 'Overturning', `${Math.round(otm / resist * 100)}%`, '底部力矩太大：加宽底部或用桩基。', 'Too much moment at the base: widen it or use piles.');
  const slender = m.H / B0; add(slender < 8 ? 2 : slender < 12 ? 1 : 0, '高宽比', 'Slenderness', `${slender.toFixed(1)}`, '太细长了。', 'Very slender.');
  let level = Math.min(...checks.map(c => c.ok));
  const collapse = umax > 1.25 || w.drift > .045 || otm > resist * 1.35;
  if (collapse) level = -1;
  let failAt = 0; if (collapse) { failAt = w.util.findIndex(u => u > 1); if (failAt < 0 || otm > resist * 1.35) failAt = 0; }
  return {checks, level, collapse, failAt};
}

/* ====================== bridges ====================== */
const box = (b, t) => ({A: b * b - (b - 2 * t) ** 2, I: (b ** 4 - (b - 2 * t) ** 4) / 12, Z: (b ** 4 - (b - 2 * t) ** 4) / 6 / b, b});
const solid = b => ({A: b * b, I: b ** 4 / 12, Z: b ** 3 / 6, b});
const rod = d => ({A: Math.PI * d * d / 4, I: Math.PI * d ** 4 / 64, Z: Math.PI * d ** 3 / 32, b: d});
export const BMAT = {
  steel: {name: ['钢', 'Steel'], E: 200e9, fc: 345e6, ft: 345e6, rho: 7850, price: 3, color: '#8a9aac', sec: {S: box(.22, .012), M: box(.38, .018), L: box(.6, .03)}},
  timber: {name: ['木', 'Timber'], E: 11e9, fc: 30e6, ft: 20e6, rho: 500, price: 1.6, color: '#b8864a', sec: {S: solid(.3), M: solid(.5), L: solid(.8)}},
  concrete: {name: ['混凝土', 'Concrete'], E: 32e9, fc: 40e6, ft: 4e6, rho: 2500, price: .35, color: '#b8b4aa', sec: {S: solid(.4), M: solid(.7), L: solid(1.1)}},
  alu: {name: ['铝合金', 'Aluminium'], E: 70e9, fc: 240e6, ft: 240e6, rho: 2700, price: 9, color: '#d0d8de', sec: {S: box(.22, .014), M: box(.38, .022), L: box(.6, .034)}},
  cable: {name: ['钢缆（只受拉）', 'Cable (tension only)'], E: 165e9, fc: 0, ft: 1400e6, rho: 7850, price: 6, color: '#d8502c', cable: true, sec: {S: rod(.07), M: rod(.13), L: rod(.22)}},
};
export const DECK_LOAD = 32000;   /* road slab, surfacing and services per metre, one truss plane carries half of it */
export class Bridge {
  /* model = {span, nodes:[{x,y,fix:0|1(roller)|2(pin)}], members:[{i,j,mat,sec,deck}]} */
  constructor(model) {
    this.m = model; const nn = model.nodes.length; this.n = nn;
    this.broken = new Set(); this.slack = new Set(); this.used = new Uint8Array(nn);
    for (const e of model.members) { this.used[e.i] = 1; this.used[e.j] = 1; }
    this.el = model.members.map(e => { const a = model.nodes[e.i], b = model.nodes[e.j], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), mat = BMAT[e.mat], s = mat.sec[e.sec]; return {...e, L, c: dx / L, s: dy / L, E: mat.E, A: s.A, I: mat.cable ? 0 : s.I, Z: s.Z, b: s.b, m: mat}; });
    this.mass = zeros(3 * nn); this.deadF = zeros(3 * nn); this.cost = 0; this.weight = 0;
    for (const e of this.el) {
      const own = e.A * e.L * e.m.rho, deck = e.deck ? DECK_LOAD / 2 * e.L / G : 0;
      this.weight += own; this.cost += own * e.m.price * 2 / 1e4;
      for (const k of [e.i, e.j]) { const m = (own + deck) / 2; this.mass[3 * k] += m; this.mass[3 * k + 1] += m; this.mass[3 * k + 2] += m * e.L * e.L / 24 + 1; this.deadF[3 * k + 1] -= m * G; }
    }
  }
  free() {
    const out = [];
    this.m.nodes.forEach((p, k) => { const on = this.used[k]; if (!on) return; if (!p.fix) out.push(3 * k, 3 * k + 1, 3 * k + 2); else if (p.fix === 1) out.push(3 * k, 3 * k + 2); else out.push(3 * k + 2); });
    return out;
  }
  elemK(e) {
    const {c, s, L, E, A, I} = e, a = E * A / L, b = 12 * E * I / L ** 3, d = 6 * E * I / L ** 2, f = 4 * E * I / L, g = 2 * E * I / L;
    const k = [[a, 0, 0, -a, 0, 0], [0, b, d, 0, -b, d], [0, d, f, 0, -d, g], [-a, 0, 0, a, 0, 0], [0, -b, -d, 0, b, -d], [0, d, g, 0, -d, f]];
    const T = square(6); for (const o of [0, 3]) { T[o][o] = c; T[o][o + 1] = s; T[o + 1][o] = -s; T[o + 1][o + 1] = c; T[o + 2][o + 2] = 1; }
    const kT = square(6), r = square(6);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) for (let q = 0; q < 6; q++) kT[i][j] += k[i][q] * T[q][j];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) for (let q = 0; q < 6; q++) r[i][j] += T[q][i] * kT[q][j];
    return {k, T, g: r};
  }
  assemble() {
    const n = 3 * this.n, K = square(n);
    this.el.forEach((e, idx) => {
      if (this.broken.has(idx) || this.slack.has(idx)) return;
      const {k, T, g} = this.elemK(e); e.k = k; e.T = T;
      if (e.m.cable) { const q = (e.T0 ?? .06 * e.A * e.m.ft) / e.L, nx = -e.s, ny = e.c, v = [nx, ny, 0, -nx, -ny, 0]; for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) g[a][b] += q * v[a] * v[b]; }
      const map = [3 * e.i, 3 * e.i + 1, 3 * e.i + 2, 3 * e.j, 3 * e.j + 1, 3 * e.j + 2];
      for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) K[map[a]][map[b]] += g[a][b];
    });
    this.dof = this.free();
    /* nodes hanging only from cables still need a whisper of rotational and lateral stiffness */
    this.K = this.dof.map((i, a) => { const row = Float64Array.from(this.dof, j => K[i][j]); row[a] += i % 3 === 2 ? 1e3 : 2e3; return row; });
    this.M = Float64Array.from(this.dof, i => Math.max(this.mass[i], 1));
  }
  full(x) { const u = zeros(3 * this.n); this.dof.forEach((d, i) => u[d] = x[i]); return u; }
  /* forces and utilisation of every member for displacements u */
  forces(u) {
    return this.el.map((e, idx) => {
      if (this.broken.has(idx)) return {N: 0, util: 0};
      const map = [3 * e.i, 3 * e.i + 1, 3 * e.i + 2, 3 * e.j, 3 * e.j + 1, 3 * e.j + 2];
      const ext = (u[map[3]] - u[map[0]]) * e.c + (u[map[4]] - u[map[1]]) * e.s;
      if (this.slack.has(idx)) return {N: 0, util: 0, ext};
      const local = e.T.map(row => row.reduce((a, t, q) => a + t * u[map[q]], 0)), f = e.k.map(row => row.reduce((a, k, q) => a + k * local[q], 0));
      if (e.m.cable) { const T = Math.max(0, e.E * e.A / e.L * ext); return {N: T, M: 0, util: T / (e.A * e.m.ft), ext}; }
      const N = e.E * e.A / e.L * ext, M = Math.max(Math.abs(f[2]), Math.abs(f[5])), lim = N >= 0 ? e.m.ft : e.m.fc || 1;
      let util = Math.abs(N) / (e.A * lim) + M / (e.Z * Math.max(e.m.ft, lim));
      let buckle = 0;
      if (N < 0) { buckle = -N / (Math.PI ** 2 * e.E * e.I / e.L ** 2); util = Math.max(util, buckle); }
      return {N, M, util, ext, buckle: buckle > 1};
    });
  }
  /* wheel loads at position x along the deck, shared to the nearest deck joints */
  wheel(F, x, P) {
    for (const e of this.el) {
      if (!e.deck) continue; const a = this.m.nodes[e.i], b = this.m.nodes[e.j], lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x);
      if (x < lo || x >= hi) continue; const t = (x - a.x) / (b.x - a.x);
      F[3 * e.i + 1] -= P * (1 - t); F[3 * e.j + 1] -= P * t; return;
    }
  }
  /* a cable is tightened when built: it only goes slack once squeezed harder than that */
  isSlack(e, ext) { return e.E * e.A / e.L * ext < -.12 * e.A * e.m.ft; }
  /* settle under a static load; cable tension also stiffens cables sideways, so go round a few times */
  static(F) {
    this.slack.clear(); this.el.forEach(e => delete e.T0);
    let u = null;
    for (let it = 0; it < 6; it++) {
      this.assemble(); const L = factor(this.K); if (!L) return null;
      u = this.full(solve(L, Float64Array.from(this.dof, i => F[i])));
      this.el.forEach((e, idx) => {
        if (!e.m.cable || this.broken.has(idx)) return;
        const ext = (u[3 * e.j] - u[3 * e.i]) * e.c + (u[3 * e.j + 1] - u[3 * e.i + 1]) * e.s;
        this.isSlack(e, ext) ? this.slack.add(idx) : this.slack.delete(idx);
        e.T0 = Math.max(.02 * e.A * e.m.ft, e.E * e.A / e.L * ext);
      });
    }
    this.assemble(); const L = factor(this.K); return L ? this.full(solve(L, Float64Array.from(this.dof, i => F[i]))) : null;
  }
  /* lowest natural frequency (vertical-dominated), for damping and the report */
  frequency() {
    const L = factor(this.K); if (!L) return 1;
    let x = Float64Array.from(this.dof, i => i % 3 === 1 ? 1 : i % 3 === 0 ? .2 : 0), w2 = 1;
    for (let it = 0; it < 14; it++) { const b = x.map((v, i) => v * this.M[i]), y = solve(L, b); let num = 0, den = 0, mx = 0; for (let i = 0; i < y.length; i++) { num += y[i] * b[i]; den += y[i] * y[i] * this.M[i]; mx = Math.max(mx, Math.abs(y[i])); } w2 = num / den; x = y.map(v => v / mx); }
    return Math.sqrt(Math.max(w2, .01));
  }
  loads(test, t, out = null) {
    const F = Float64Array.from(this.deadF), span = this.m.span, trucks = [];
    if (test.kind === 'truck') {
      const speed = Math.max(6, span / 9);
      for (let i = 0; i < test.count; i++) { const x = -6 + speed * t - i * 14; trucks.push(x); for (const [dx, P] of [[0, 80000], [-4.5, 160000], [-6, 160000]]) if (x + dx >= 0 && x + dx < span) this.wheel(F, x + dx, P / 2 * 1.3); }
    }
    if (test.kind === 'wind') {
      const V = test.wind, q = .5 * 1.225 * V * V, ramp = Math.min(1, t / 5), gust = 1 + .2 * Math.sin(t * 2.1) + .14 * Math.sin(t * 5.3 + 1);
      /* buffeting lifts and pushes the deck; strong wind also sets it flapping at its own frequency */
      const flutter = Math.sin(this.wn * t) * Math.max(0, V - 25) / 45;
      this.el.forEach(e => { if (this.broken.has(e.idx)) return; const fx = q * 1.6 * e.b * e.L * Math.abs(e.s) * gust * ramp; for (const k of [e.i, e.j]) F[3 * k] += fx / 2; if (e.deck) { const fy = q * 9 * e.L * (.16 * (gust - 1) * 3 + .55 * flutter) * ramp; for (const k of [e.i, e.j]) F[3 * k + 1] += fy / 2; } });
    }
    if (test.kind === 'quake') {
      const ah = t <= this.eq.dur ? this.eq.acc(t) : 0, av = t <= this.eqv.dur ? this.eqv.acc(t) * .65 : 0;
      for (let k = 0; k < this.n; k++) { F[3 * k] -= this.mass[3 * k] * ah; F[3 * k + 1] -= this.mass[3 * k + 1] * av; }
    }
    if (out) out.trucks = trucks;
    return F;
  }
  /* prepare a run: returns the settled shape, or null if the bridge cannot even stand */
  begin(test) {
    this.test = test; this.el.forEach((e, i) => e.idx = i); this.broken.clear(); this.t = 0;
    if (test.kind === 'quake') { this.eq = quake(test.pga, 18, 3); this.eqv = quake(test.pga, 18, 11); }
    const u = this.static(this.deadF); if (!u) return null;
    /* far too soft to hold itself: start straight and let it be seen to sag and break */
    const soft = u.some(v => !isFinite(v)) || Math.max(...u.filter((_, i) => i % 3 === 1).map(Math.abs)) > this.m.span / 14;
    this.u = soft ? zeros(u.length) : u; this.wn = this.frequency(); this.restart(this.u);
    this.dur = test.kind === 'truck' ? (this.m.span + 14 * test.count + 14) / Math.max(6, this.m.span / 9) : test.kind === 'wind' ? 24 : 20;
    this.peak = {util: new Float64Array(this.el.length), defl: 0};
    return this.u;
  }
  restart(u, v) {
    const w = this.wn || 6, z = .02;
    const state = {u: Float64Array.from(this.dof, i => u[i]), v: v ? Float64Array.from(this.dof, i => v[i]) : zeros(this.dof.length), a: zeros(this.dof.length)};
    this.sim = new Newmark(this.K, this.M, .02, 2 * z * w * 5 * w / (6 * w), 2 * z / (6 * w), state);
  }
  /* advance by one 0.02 s step; returns {u, forces, trucks, broke, collapsed} */
  step() {
    const info = {}, F = this.loads(this.test, this.t += .02, info);
    if (!this.sim.L) return {collapsed: true, u: this.u, forces: this.lastForces, trucks: info.trucks};
    this.sim.step(Float64Array.from(this.dof, i => F[i]));
    const u = this.full(this.sim.u); this.u = u;
    const forces = this.lastForces = this.forces(u), broke = [];
    let worst = -1, wu = 1;
    forces.forEach((f, i) => { if (this.broken.has(i)) return; this.peak.util[i] = Math.max(this.peak.util[i], f.util); if (f.util > wu) { wu = f.util; worst = i; } });
    let defl = 0; for (let k = 0; k < this.n; k++) if (this.used[k]) defl = Math.max(defl, Math.abs(u[3 * k + 1])); this.peak.defl = Math.max(this.peak.defl, defl);
    let changed = false;
    this.el.forEach((e, i) => { if (!e.m.cable || this.broken.has(i)) return; if (!this.slack.has(i) && this.isSlack(e, forces[i].ext || 0)) { this.slack.add(i); changed = true; } else if (this.slack.has(i) && (forces[i].ext || 0) > 0) { this.slack.delete(i); changed = true; } });
    if (worst >= 0) { this.broken.add(worst); broke.push({i: worst, buckle: forces[worst].buckle, N: forces[worst].N}); changed = true; }
    if (changed) { const v = this.full(this.sim.v); this.assemble(); this.restart(u, v); }
    const collapsed = defl > this.m.span / 9 || !isFinite(defl) || !this.sim.L;
    return {u, forces, trucks: info.trucks, broke, collapsed, defl};
  }
}
