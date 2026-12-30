/* Shared pieces for the Mega Structures app: part-based models, custom geometry, vehicles, machines, city. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Builder, mat, flat, rng, V} from '../kit.js';

export {V, rng};
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- geometry ---------- */
export function triGeo(verts) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  g.computeVertexNormals();
  return g;
}
/* walls between two closed outlines [[x,z]..] (same length, counter-clockwise seen from above) */
export function loft(B, m, color, lo, y0, hi, y1, {cap = false, inward = false} = {}) {
  const v = [], n = lo.length;
  const push = (a, b, c) => inward ? v.push(...a, ...c, ...b) : v.push(...a, ...b, ...c);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const a = [lo[i][0], y0, lo[i][1]], b = [lo[j][0], y0, lo[j][1]], c = [hi[j][0], y1, hi[j][1]], d = [hi[i][0], y1, hi[i][1]];
    push(a, b, c); push(a, c, d);
  }
  if (cap) for (const t of THREE.ShapeUtils.triangulateShape(hi.map(([x, z]) => new THREE.Vector2(x, z)), [])) {
    const p = t.map(k => [hi[k][0], y1, hi[k][1]]);
    const up = (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]) > 0;
    up ? v.push(...p[0], ...p[1], ...p[2]) : v.push(...p[0], ...p[2], ...p[1]);
  }
  return B.add(triGeo(v), m, color, 0, 0, 0, 0, 0, 0, .025);
}
export const prism = (B, m, color, pts, y0, y1, o = {cap: true}) => loft(B, m, color, pts, y0, pts, y1, o);
/* outline helpers, counter-clockwise from above (x right, z toward the viewer) */
export const ngon = (n, r, cx = 0, cz = 0, a0 = 0) => Array.from({length: n}, (_, i) => { const a = a0 - i / n * TAU; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
export const rect = (w, d, cx = 0, cz = 0) => [[cx - w / 2, cz + d / 2], [cx + w / 2, cz + d / 2], [cx + w / 2, cz - d / 2], [cx - w / 2, cz - d / 2]];
/* an open tube seen from inside (tunnels, shafts). axis: 'z' or 'y' */
export function innerTube(B, m, color, r, len, x, y, z, seg = 24, axis = 'z', a0 = 0, a1 = TAU) {
  const g = new THREE.CylinderGeometry(r, r, len, seg, Math.max(1, Math.round(len / 12)), true, a0, a1 - a0);
  const ng = g.toNonIndexed(), p = ng.attributes.position;
  for (let i = 0; i < p.count; i += 3) for (let k = 0; k < 3; k++) { const t = p.array[(i + 1) * 3 + k]; p.array[(i + 1) * 3 + k] = p.array[(i + 2) * 3 + k]; p.array[(i + 2) * 3 + k] = t; }
  ng.computeVertexNormals();
  if (axis === 'z') ng.rotateX(Math.PI / 2);
  return B.add(ng, m, color, x, y, z);
}
/* a flat slab cut into pieces no larger than `cell`, so collision stays quick */
export function slab(B, m, color, w, d, x, y, z, th = .4, cell = 48) {
  const nx = Math.max(1, Math.ceil(w / cell)), nz = Math.max(1, Math.ceil(d / cell));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) B.box(m, color, w / nx, th, d / nz, x - w / 2 + (i + .5) * w / nx, y - th, z - d / 2 + (j + .5) * d / nz);
}
/* meshes that should be seen but never stood on or bumped into */
export const ghost = o => { o.traverse(c => { c.userData.ghost = true; }); return o; };
export function built(fn, {ghosted = false, shadow = true} = {}) {
  const g = new THREE.Group(), B = new Builder(); fn(B, g); B.finish(g);
  if (!shadow) g.traverse(o => { o.castShadow = false; });
  if (ghosted) ghost(g);
  return g;
}
/* a see-through pane (balustrades, windows) */
const paneMats = {};
export function pane(w, h, x, y, z, ry = 0, color = '#bfe4f4', opacity = .2) {
  const m = paneMats[color + opacity] ||= new THREE.MeshStandardMaterial({color, transparent: true, opacity, roughness: .05, metalness: .4, depthWrite: false, side: THREE.DoubleSide});
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y + h / 2, z); q.rotation.y = ry; q.userData.pane = true; return q;
}
/* draw all panes of one kind in a single go */
export function mergePanes(root) {
  root.updateMatrixWorld(true); const by = new Map();
  root.traverse(o => { if (o.userData.pane && o.visible) (by.get(o.material) || by.set(o.material, []).get(o.material)).push(o); });
  for (const [m, list] of by) { if (list.length < 2) continue; const g = mergeGeometries(list.map(o => o.geometry.clone().applyMatrix4(o.matrixWorld))); list.forEach(o => { o.geometry.dispose(); o.parent.remove(o); }); root.add(new THREE.Mesh(g, m)); }
}
/* a glass balustrade with posts along points [[x,z]..]; returns collision segments for site.walls */
export function rail(B, group, pts, y, {h = 1.25, closed = false, step = 3, color = '#c9d2d8', glass = true} = {}) {
  const walls = [], n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % n], len = Math.hypot(x1 - x0, z1 - z0), k = Math.max(1, Math.round(len / step)), ry = Math.atan2(-(z1 - z0), x1 - x0);
    B.beam('metal', color, [x0, y + h, z0], [x1, y + h, z1], .05, 6);
    for (let j = 0; j <= k; j++) B.beam('metal', color, [x0 + (x1 - x0) * j / k, y, z0 + (z1 - z0) * j / k], [x0 + (x1 - x0) * j / k, y + h, z0 + (z1 - z0) * j / k], .035, 5);
    if (glass && group) group.add(pane(len, h - .12, (x0 + x1) / 2, y + .04, (z0 + z1) / 2, ry));
    walls.push([x0, z0, x1, z1, y - .2, 3]);
  }
  return walls;
}

/* ---------- vehicles and machines (static groups; move them with mover) ---------- */
export function car(color = '#c8502a') {
  return built(B => {
    B.box('paint', color, 1.9, .7, 4.4, 0, .35, 0); B.box('glass', '#9fc4da', 1.75, .55, 2.3, 0, 1.05, -.15); B.box('paint', color, 1.7, .08, 1.7, 0, 1.6, -.2);
    for (const x of [-.95, .95]) for (const z of [-1.45, 1.45]) B.cyl('soft', '#1c1c1e', .36, .36, .26, x, .23, z, 12, 0, 0, Math.PI / 2);
    for (const x of [-.6, .6]) { B.box('lamp', '#fff6d0', .35, .18, .05, x, .72, 2.21); B.box('lamp', '#ff5040', .35, .18, .05, x, .72, -2.21); }
  }, {ghosted: true});
}
export function truck(color = '#2f6a9a', load = '#d8d4cc') {
  return built(B => {
    B.box('paint', color, 2.5, 2.2, 2.2, 0, .8, 3.2); B.box('glass', '#9fc4da', 2.3, .9, .1, 0, 1.9, 4.32); B.box('metal', load, 2.5, 2.6, 5.8, 0, 1.1, -1);
    B.box('metal', '#3a3e44', 2.2, .35, 8.4, 0, .75, 0);
    for (const x of [-1.15, 1.15]) for (const z of [-3.2, -1.8, 2.9]) B.cyl('soft', '#1c1c1e', .55, .55, .4, x, .35, z, 12, 0, 0, Math.PI / 2);
  }, {ghosted: true});
}
export function train(cars = 5, color = '#f0f2f4', stripe = '#1f5fbf') {
  return built(B => {
    for (let i = 0; i < cars; i++) {
      const z = (i - (cars - 1) / 2) * 17;
      B.box('paint', color, 3, 2.9, 16.4, 0, .9, z); B.box('paint', stripe, 3.04, .5, 16.4, 0, 1.6, z);
      for (let k = -6; k <= 6; k += 2) B.box('lamp', '#cfe6ff', 3.06, .8, 1.3, 0, 2.4, z + k);
      B.box('metal', '#33373d', 2.6, .7, 15, 0, .25, z);
    }
    for (const s of [-1, 1]) B.box('glass', '#38506a', 2.6, 1.3, .2, 0, 1.9, s * (cars * 17 / 2 - .2));
  }, {ghosted: true, shadow: false});
}
export function ship(len = 90, hull = '#a8392f') {
  return built(B => {
    const w = len * .16, h = len * .06;
    prism(B, 'paint', hull, [[-w / 2, len * .34], [0, len / 2], [w / 2, len * .34], [w / 2, -len / 2], [-w / 2, -len / 2]], -h * .4, h);
    B.box('paint', '#f2f0ea', w * .8, len * .07, len * .14, 0, h, -len * .33); B.box('glass', '#9fc4da', w * .82, len * .018, len * .141, 0, h + len * .045, -len * .33);
    B.cyl('paint', '#c8502a', len * .018, len * .022, len * .05, 0, h + len * .07, -len * .36, 10);
    for (let i = 0; i < 5; i++) B.box('paint', ['#2f6a9a', '#c99a3a', '#3a7a4a', '#a8553a', '#5a5a66'][i], w * .7, len * .035, len * .09, 0, h, -len * .17 + i * len * .11);
  }, {ghosted: true});
}
export function plane(len = 40, tail = '#c23b2e') {
  return built(B => {
    const r = len * .05, cy = len * .12;
    B.cyl('paint', '#f4f6f8', r, r, len * .7, 0, cy - len * .35, 0, 14, 0, Math.PI / 2);
    const nose = new THREE.SphereGeometry(r, 14, 8); nose.scale(1, 1, 2.4); B.add(nose, 'paint', '#f4f6f8', 0, cy, len * .35);
    B.cyl('paint', '#f4f6f8', r, r * .3, len * .2, 0, cy - len * .1, -len * .44, 12, 0, Math.PI / 2);
    for (const s of [-1, 1]) {
      B.box('metal', '#d8dee4', len * .42, .35, len * .1, s * len * .24, cy - .5, -len * .02, s * .35);
      B.cyl('metal', '#8a929a', r * .5, r * .5, len * .1, s * len * .17, cy - r * 1.4 - len * .05, len * .03, 12, 0, Math.PI / 2);
      B.box('metal', '#d8dee4', len * .16, .25, len * .05, s * len * .09, cy, -len * .46, s * .4);
    }
    B.box('paint', tail, .35, len * .15, len * .09, 0, cy + r * .4, -len * .46);
    for (let z = -len * .26; z < len * .3; z += len * .035) for (const s of [-1, 1]) B.box('lamp', '#8fb4d8', .08, .3, .35, s * r, cy + r * .2, z);
    for (const [x, z] of [[0, len * .28], [-len * .07, -len * .04], [len * .07, -len * .04]]) { B.cyl('metal', '#5a5e66', .2, .2, cy - .6, x, .5, z, 8); B.cyl('soft', '#1c1c1e', .6, .6, .5, x, .35, z, 10, 0, 0, Math.PI / 2); }
  }, {ghosted: true, shadow: false});
}
/* tower crane: returns {group, top} where top.rotation.y swings the jib */
export function crane(h = 60, jib = 45, color = '#e0a828') {
  const group = new THREE.Group(), top = new THREE.Group();
  group.add(built(B => {
    const s = 1.2, step = 4;
    for (const [x, z] of [[-s, -s], [s, -s], [s, s], [-s, s]]) B.beam('paint', color, [x, 0, z], [x, h, z], .18, 5);
    for (let y = 0; y < h; y += step) { B.beam('paint', color, [-s, y, s], [s, Math.min(h, y + step), s], .09, 4); B.beam('paint', color, [s, y, -s], [-s, Math.min(h, y + step), -s], .09, 4); B.beam('paint', color, [s, y, s], [s, Math.min(h, y + step), -s], .09, 4); B.beam('paint', color, [-s, y, -s], [-s, Math.min(h, y + step), s], .09, 4); }
  }, {ghosted: true}));
  top.add(built(B => {
    B.beam('paint', color, [0, 0, 0], [jib, 0, 0], .35, 5); B.beam('paint', color, [0, 0, 0], [-jib * .35, 0, 0], .35, 5);
    B.beam('paint', color, [0, 0, 0], [0, 8, 0], .35, 5); B.beam('metal', '#555', [0, 8, 0], [jib * .8, 0, 0], .08, 4); B.beam('metal', '#555', [0, 8, 0], [-jib * .33, 0, 0], .08, 4);
    B.box('concrete', '#8a8a86', 4, 2.4, 2.4, -jib * .33, -2.4, 0); B.box('glass', '#9fc4da', 2, 2, 2, 2, -2.2, 1.4);
    B.beam('metal', '#333', [jib * .7, 0, 0], [jib * .7, -h * .35, 0], .05, 4); B.box('metal', '#c8502a', 3, .6, 1.5, jib * .7, -h * .35 - .6, 0);
  }, {ghosted: true}));
  top.position.y = h; group.add(top);
  return {group, top};
}
export function excavator() {
  const group = new THREE.Group(), body = new THREE.Group(), arm = new THREE.Group();
  group.add(built(B => { for (const x of [-1.3, 1.3]) B.box('metal', '#2a2c30', .6, .9, 4.6, x, 0, 0); }, {ghosted: true}));
  body.add(built(B => { B.box('paint', '#e0a828', 2.8, 1.3, 3.2, 0, .95, -.3); B.box('glass', '#9fc4da', 1.1, 1.3, 1.4, -.7, 2.2, .6); }, {ghosted: true}));
  arm.add(built(B => { B.beam('paint', '#e0a828', [0, 0, 0], [0, 3, 3], .28, 6); B.beam('paint', '#e0a828', [0, 3, 3], [0, .4, 5.4], .2, 6); B.box('metal', '#4a4e55', 1.2, .8, 1, 0, -.2, 5.6); }, {ghosted: true}));
  arm.position.set(.5, 1.6, 1.2); body.add(arm); group.add(body);
  group.userData.work = t => { body.rotation.y = Math.sin(t * .4) * .9; arm.rotation.x = Math.sin(t * 1.3) * .28; };
  return group;
}
export function helicopter(color = '#c8502a') {
  const group = built(B => {
    const b = new THREE.SphereGeometry(1.5, 14, 10); b.scale(1, 1, 1.8); B.add(b, 'paint', color, 0, 2, 0);
    B.ball('glass', '#9fc4da', 1.1, 0, 2.2, 1.7); B.beam('paint', color, [0, 2.3, -2], [0, 2.8, -8], .3, 8);
    B.box('paint', color, .15, 1.6, .8, 0, 2.4, -8);
    for (const x of [-1.2, 1.2]) { B.beam('metal', '#333', [x, .1, -1.6], [x, .1, 1.8], .1, 6); for (const z of [-.8, 1]) B.beam('metal', '#333', [x, .1, z], [x * .6, 1.2, z], .07, 5); }
  }, {ghosted: true});
  const rotor = built(B => { for (let i = 0; i < 4; i++) B.box('metal', '#2a2c30', .35, .08, 6, Math.sin(i * Math.PI / 2) * 3, 0, Math.cos(i * Math.PI / 2) * 3, i * Math.PI / 2); B.cyl('metal', '#555', .2, .2, .7, 0, -.6, 0, 8); }, {ghosted: true, shadow: false});
  rotor.position.y = 4.1; group.add(rotor); group.userData.work = t => { rotor.rotation.y = t * 24; };
  return group;
}
/* move something along a closed or open polyline [[x,y,z]..] at `speed` m/s; offset in metres */
export function mover(obj, pts, speed, offset = 0, {loop = true, lift = 0} = {}) {
  const P = loop ? [...pts, pts[0]] : pts, seg = [], cum = [0];
  for (let i = 0; i < P.length - 1; i++) { seg.push(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1], P[i + 1][2] - P[i][2])); cum.push(cum[i] + seg[i]); }
  const total = cum[cum.length - 1];
  const at = t => {
    const d = ((offset + speed * t) % total + total) % total; let i = 0; while (i < seg.length - 1 && d > cum[i + 1]) i++;
    const k = (d - cum[i]) / (seg[i] || 1), a = P[i], b = P[i + 1];
    obj.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + lift, a[2] + (b[2] - a[2]) * k);
    obj.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]);
  };
  at(0);
  const work = obj.userData.work;
  obj.userData.update = t => { at(t); work?.(t); };
  return obj;
}
export const spin = (obj, fn) => { const work = obj.userData.work; obj.userData.update = (t, dt) => { fn(t, dt); work?.(t); }; return obj; };

/* ---------- surroundings ---------- */
const CITY = ['#d9d2c4', '#c4ccd4', '#e2d8c8', '#b8c4cc', '#cfc2b0', '#aeb8c2', '#e8e2d6'];
export function city(group, {r0 = 260, r1 = 1800, n = 320, seed = 5, hMax = 110, keep, y = 0, sand = false} = {}) {
  const r = rng(seed);
  const g = built(B => {
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = Math.sqrt(r.range(r0 * r0, r1 * r1)), x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (keep && !keep(x, z)) continue;
      const tall = r() < .14, w = r.range(16, 42), dp = r.range(16, 42), h = tall ? r.range(hMax * .6, hMax * 1.8) : r.range(10, hMax * .55), c = r.pick(sand ? ['#e4d2ac', '#d8c49c', '#eadcc0', '#c9bca4'] : CITY), ry = r() < .5 ? 0 : r() * .6;
      B.box(tall ? 'facade' : 'office', c, w, h, dp, x, y, z, ry);
      B.box('concrete', '#b8b2a8', w * .5, 2.5, dp * .5, x, y + h, z, ry);
    }
  }, {ghosted: true, shadow: false});
  group.add(g); return g;
}
export function road(B, a, b, y, w = 12, lines = true) {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ry = Math.atan2(dx, dz);
  B.box('asphalt', '#55585e', w, .12, len, (a[0] + b[0]) / 2, y - .02, (a[1] + b[1]) / 2, ry);
  if (lines) for (let d = 4; d < len; d += 10) B.box('plain', '#eee8d8', .18, .03, 4, a[0] + dx / len * d, y + .105, a[1] + dz / len * d, ry);
}
/* traffic round a closed loop */
export function traffic(group, loop, n, speed = 11, seed = 3, big = .2) {
  const r = rng(seed), cols = ['#c8502a', '#2f6f9f', '#e8e4da', '#32363c', '#d9a53c', '#2f7a5a', '#b8bec6'];
  let total = 0; for (let i = 0; i < loop.length; i++) { const a = loop[i], b = loop[(i + 1) % loop.length]; total += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); }
  for (let i = 0; i < n; i++) { const v = r() < big ? truck(r.pick(cols)) : car(r.pick(cols)); group.add(mover(v, loop, speed, i / n * total + r() * 8)); }
}
/* rippled water: a plane whose normals move */
export function sea(w, d, y, color = '#2b6c86', x = 0, z = 0, amp = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), im = g.createImageData(256, 256);
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
    const u = i / 256 * TAU, v = j / 256 * TAU;
    let nx = 0, ny = 0; for (const [a, b, s] of [[3, 1, .5], [-2, 4, .35], [7, 5, .2], [-9, 2, .14]]) { const c2 = Math.cos(a * u + b * v) * s * amp; nx += c2 * a * .16; ny += c2 * b * .16; }
    const l = Math.hypot(nx, ny, 1), o = (j * 256 + i) * 4; im.data.set([(-nx / l * .5 + .5) * 255, (-ny / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], o);
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 42, d / 42);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({color, normalMap: t, roughness: .16, metalness: .35, envMapIntensity: 1.1}));
  m.position.set(x, y, z); m.userData.ghost = true; m.receiveShadow = true;
  m.userData.update = time => { t.offset.set(time * .012, time * .02); };
  return m;
}
export {Builder, mat, flat};
