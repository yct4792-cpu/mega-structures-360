/* surroundings for the flagship models in the museum's exterior view: indicative, not a survey */
import {TAU, built, ghost, land, box, tree, skyline, terrain, water, people, rng} from './mlib.js';

const park = (B, r0, r1, n, seed, s = 2) => { const q = rng(seed); for (let i = 0; i < n; i++) { const a = q() * TAU, r = Math.sqrt(q.range(r0 * r0, r1 * r1)); tree(B, Math.cos(a) * r, -6, Math.sin(a) * r, s * q.range(.7, 1.2), ['#3f6a30', '#4f7a3a', '#5a8844'][i % 3]); } };
const oval = (rx, rz, cx, cz, n = 40) => Array.from({length: n}, (_, i) => { const a = -i / n * TAU; return [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]; });

const MAKE = {
  klcc: B => { land(B, 900, '#6f9048', 'grass', -6); box(B, 'glass', '#3a7a94', -190, 190, -5.9, -5.6, 130, 260); box(B, 'cobble', '#c8beac', -90, 90, -5.9, -5.5, 80, 130); park(B, 130, 360, 420, 5); skyline(B, {r0: 390, r1: 850, n: 190, h: 180, y: -6, seed: 9}); people(B, 0, -5.5, 105, 30, 50); },
  merdeka: B => { land(B, 900, '#a8a498', 'concrete', -6); for (let k = 0; k < 5; k++) { const r = 66 - k * 5; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; B.box('concrete', k % 2 ? '#d8d0c0' : '#c8c0b0', r * TAU / 48 + 1, 3.4 - k * .1, 5, -190 + Math.cos(a) * r * 1.25, -6 + k * -.02 + (4 - k) * 2.6, 60 + Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a) * 1.25)); } } box(B, 'grass', '#4f8a3c', -238, -142, -5.9, -5.6, 36, 84); park(B, 110, 300, 200, 7, 1.6); skyline(B, {r0: 330, r1: 850, n: 220, h: 150, y: -6, seed: 11, keep: (x, z) => !(x < -80 && Math.abs(z - 60) < 130)}); people(B, 0, -5.9, 100, 30, 50); },
  burj: B => { land(B, 1100, '#d8c49a', 'sand', -6); box(B, 'cobble', '#c8beac', -230, 230, -5.9, -5.6, -230, 230); for (const [x, z, rx, rz] of [[0, 260, 230, 70], [-220, 120, 80, 130], [200, -180, 110, 70]]) { const p = oval(rx, rz, x, z); for (let i = 1; i < p.length - 1; i++) B.tri('glass', '#3a8aa4', [[p[0][0], -5.3, p[0][1]], [p[i][0], -5.3, p[i][1]], [p[i + 1][0], -5.3, p[i + 1][1]]]); } park(B, 150, 260, 140, 3, 1.4); skyline(B, {r0: 420, r1: 1000, n: 200, h: 170, y: -6, seed: 4}); people(B, 0, -5.6, 175, 30, 60); },
};
export function backdrop(id) {
  if (id === 'ggb') {
    const g = built(B => { for (const s of [-1, 1]) terrain(B, 'grass', s > 0 ? '#8a9a62' : '#72844c', 1200, 1500, (x, z) => { const u = (x - s * 1420) * s; return u < 0 ? -12 : Math.min(150, u * .35) + Math.sin(x * .012) * Math.cos(z * .009) * 26 * Math.min(1, u / 200) - 4; }, 40, 40, s * 1900); skyline(B, {r0: 1650, r1: 2400, n: 320, h: 70, y: 60, seed: 31, keep: (x, z) => x > 1600}); }, {ghosted: true, shadow: false});
    water(g, 9000, -3, '#2c6478'); return ghost(g);
  }
  return MAKE[id] ? built(MAKE[id], {ghosted: true}) : null;
}
