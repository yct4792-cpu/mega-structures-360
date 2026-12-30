/* Shared shapes for the catalogue models, and the wrapper that turns a builder into a structure definition. */
import * as THREE from 'three';
import {TAU, loft, prism, ngon, rect, built, ghost, sea, mover, spin, rng, car, truck, ship, train, plane} from '../lib/lib.js';
export {THREE, TAU, loft, prism, ngon, rect, built, ghost, sea, mover, spin, rng, car, truck, ship, train, plane};

/* outlines (counter-clockwise from above) */
export const circle = (r, n = 32, cx = 0, cz = 0) => ngon(n, r, cx, cz);
export const rot = (pts, a) => pts.map(([x, z]) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)]);
export const scale = (pts, k, kz = k) => pts.map(([x, z]) => [x * k, z * kz]);
export const shift = (pts, dx, dz) => pts.map(([x, z]) => [x + dx, z + dz]);
export const polar = (fn, n = 48) => Array.from({length: n}, (_, i) => { const a = -i / n * TAU, r = fn(a); return [Math.cos(a) * r, Math.sin(a) * r]; });
export const chamfer = (h, c) => [[-h + c, h], [h - c, h], [h, h - c], [h, -h + c], [h - c, -h], [-h + c, -h], [-h, -h + c], [-h, h - c]];
export const lerp = (a, b, t) => a + (b - a) * t;

/* a skin lofted through an outline that changes with height */
export function shaft(B, m, color, at, y0, y1, n = 12) {
  for (let i = 0; i < n; i++) { const a = lerp(y0, y1, i / n), b = lerp(y0, y1, (i + 1) / n); loft(B, m, color, at(a), a, at(b), b); }
}
export const bands = (B, m, color, at, y0, y1, every, grow = 1.012, th = .7) => { for (let y = y0 + every; y < y1 - 1; y += every) prism(B, m, color, scale(at(y), grow), y - th, y); };
export const floors = (B, at, y0, y1, every = 8, shrink = .93) => { for (let y = y0 + every; y < y1; y += every) prism(B, 'concrete', '#d6d0c4', scale(at(y), shrink), y - .5, y); };
/* a tube through points, built from beams */
export const tube = (B, m, color, pts, r, seg = 6) => { for (let i = 0; i < pts.length - 1; i++) B.beam(m, color, pts[i], pts[i + 1], r, seg); };
export const ring = (B, m, color, pts, y, r, seg = 5) => tube(B, m, color, [...pts, pts[0]].map(([x, z]) => [x, y, z]), r, seg);
export const arc = (n, fn) => Array.from({length: n + 1}, (_, i) => fn(i / n));
export const tree = (B, x, y, z, s = 1, c = '#4f7a3a') => { B.cyl('wood', '#6a4a2a', .25 * s, .4 * s, 3 * s, x, y, z, 6); B.ball('grass', c, 2.4 * s, x, y + 4.4 * s, z, 1, 1.15, 1); };
export const people = (B, x, y, z, n = 6, r = 6, seed = 3) => { const q = rng(seed); for (let i = 0; i < n; i++) { const px = x + (q() - .5) * r * 2, pz = z + (q() - .5) * r * 2; B.cyl('cloth', q.pick(['#c8502a', '#2f6f9f', '#32363c', '#d9a53c', '#2f7a5a']), .25, .3, 1.3, px, y, pz, 7); B.ball('soft', '#d8a880', .2, px, y + 1.55, pz); } };

/* ---------- ground ---------- */
export const land = (B, r, color = '#b9b2a4', m = 'concrete', y = 0) => B.cyl(m, color, r, r, 2, 0, y - 2, 0, 56);
export const water = (g, size, y = -1, color = '#2b6c86') => g.add(sea(size, size, y, color));
export const box = (B, m, c, x0, x1, y0, y1, z0, z1) => B.box(m, c, x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2);
/* a rolling landscape as one surface: h(x,z) gives the height */
export function terrain(B, m, color, w, d, h, nx = 60, nz = 60, cx = 0, cz = 0) {
  const v = [], P = (i, j) => { const x = cx - w / 2 + i / nx * w, z = cz - d / 2 + j / nz * d; return [x, h(x, z), z]; };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), e = P(i, j + 1); v.push(...a, ...c, ...b, ...a, ...e, ...c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
  return B.add(g, m, color, 0, 0, 0, 0, 0, 0, .06);
}
export function skyline(B, {r0, r1, n = 120, seed = 5, h = 90, keep, y = 0}) {
  const r = rng(seed), C = ['#d9d2c4', '#c4ccd4', '#e2d8c8', '#b8c4cc', '#cfc2b0'];
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r.range(r0 * r0, r1 * r1)), x = Math.cos(a) * d, z = Math.sin(a) * d; if (keep && !keep(x, z)) continue; const t = r.range(12, r() < .15 ? h * 1.8 : h * .6); B.box(t > h * .5 ? 'facade' : 'office', r.pick(C), r.range(18, 40), t, r.range(18, 40), x, y, z, r() < .5 ? 0 : .5); }
}
/* vehicles that travel */
export const runners = (g, pts, n, speed, make, seed = 3) => { const q = rng(seed); let L = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); } for (let i = 0; i < n; i++) g.add(mover(make(q.pick(['#c8502a', '#2f6f9f', '#e8e4da', '#32363c', '#d9a53c'])), pts, speed, i / n * L)); };
/* something that moves with time; fn gets the group and seconds */
export const moving = (g, fn, build, opts = {ghosted: true, shadow: false}) => { const o = built(build, opts); g.add(spin(o, t => fn(o, t))); fn(o, 0); return o; };

/* soft puffs for cloud, mist and spray: see-through, never solid. spots = [[x, y, z, width, height]] */
let puffTex = null;
export function mist(group, spots, {opacity = .5, move} = {}) {
  if (!puffTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.55, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); puffTex = new THREE.CanvasTexture(c); puffTex.colorSpace = THREE.SRGBColorSpace; }
  const box = new THREE.Group(), mat = new THREE.SpriteMaterial({map: puffTex, transparent: true, opacity, depthWrite: false});
  for (const [x, y, z, w, h] of spots) { const p = new THREE.Sprite(mat); p.position.set(x, y, z); p.scale.set(w, h, 1); p.userData.ghost = true; box.add(p); }
  if (move) box.userData.update = t => box.children.forEach((p, i) => move(p, i, t));
  group.add(box); return box;
}
/* a falling, foaming jet: from (x, y0, z0) out and down to (x, y1, z1) */
export function spray(group, x, y0, z0, y1, z1, size, n = 16) {
  const at = f => [x, y0 + (y1 - y0) * f * f, z0 + (z1 - z0) * f];
  mist(group, Array.from({length: n}, (_, i) => [...at(i / n), size * (.5 + i / n * 1.6), size * (.5 + i / n * 1.6)]), {opacity: .75, move: (p, i, t) => { const f = (i / n + t * .55) % 1; p.position.set(...at(f)); const k = size * (.5 + f * 1.8); p.scale.set(k, k, 1); }});
}

/* ---------- definition wrapper ---------- */
const STAGES = {
  tower: [['地基与基础', 'Piles and raft'], ['核心筒和结构向上长', 'Core and frame climb'], ['结构封顶', 'Topping out'], ['幕墙与塔冠', 'Skin and crown']],
  span: [['基础与桥墩', 'Foundations and piers'], ['桥塔或拱', 'Towers or arch'], ['缆索与主梁', 'Cables and girders'], ['桥面与通车', 'Deck and opening']],
  tunnel: [['勘测与洞口', 'Survey and portals'], ['掘进', 'Boring the tunnel'], ['衬砌', 'Lining it'], ['轨道、路面与机电', 'Track, road and services']],
  dam: [['导流与开挖', 'Divert the river and dig'], ['浇筑或填筑坝体', 'Raise the dam'], ['泄洪与厂房', 'Spillway and powerhouse'], ['蓄水发电', 'Fill and generate']],
  airport: [['场地与基础', 'Site and foundations'], ['主体结构', 'Frame'], ['屋盖', 'Roof'], ['启用', 'Opening']],
  works: [['基础', 'Foundations'], ['主体结构', 'Main structure'], ['设备与机械', 'Equipment'], ['完工投用', 'In service']],
  stone: [['地基与台基', 'Ground and base'], ['主体砌筑', 'Main masonry'], ['上部与屋顶', 'Upper works and roof'], ['装饰完成', 'Finishing']],
};
const KINDS = {
  ground: [['场地', 'Site'], ['周围环境只作示意。', 'The surroundings are only indicative.']],
  foundation: [['基础', 'Foundations'], ['把全部重量传给地下。尺寸与数量为示意。', 'Carries all the weight into the ground. Sizes and numbers here are illustrative.']],
};
export function makeDef(d, spec) {
  const pts = d.e.map((x, i) => [[`看点 ${i + 1}`, `Highlight ${i + 1}`], x]);
  const info = k => KINDS[k] || pts[{structure: 0, core: 1, shell: 1, services: 2, extra: 2}[k] % pts.length] || pts[0];
  return {
    id: d.id, name: d.n, where: d.p, icon: spec.icon || '🏗️', group: d.c, catalog: d,
    view: {az: .55, el: .2, ...spec.view, auto: true}, stages: STAGES[spec.stages || 'works'], info: Object.fromEntries(pts.map((p, i) => ['p' + i, p])), note: spec.note,
    walkSpec: spec.walk, noWalk: spec.noWalk, xray: spec.xray, start: spec.start, cranes: spec.cranes, size: spec.size,
    model(m) {
      const S = spec.size || 100;
      const E = {ground: [0, 0, 0], foundation: [0, -S * .35, 0], core: [0, S * .12, 0], structure: [0, S * .28, 0], services: [S * .4, S * .28, 0], shell: [0, S * .62, 0], extra: [0, S * .95, 0]};
      const P = (k, s, fn, meta = {}) => m.part({k, s, e: E[k], info: info(k), ...meta}, fn);
      spec.build(P, m);
    },
  };
}
