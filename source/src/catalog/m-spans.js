/* bridges, tunnels and dams. Bridges run along x. Long ones are shown true to their main span; unchecked sizes are in proportion. */
import {THREE, TAU, loft, prism, ngon, rect, circle, rot, scale, shift, polar, chamfer, lerp, shaft, bands, floors, tube, ring, arc, tree, people, land, water, box, terrain, skyline, runners, moving, mover, mist, spray, car, truck, ship, train, built} from './mlib.js';

const clampAbs = (v, a) => Math.max(-a, Math.min(a, v));
/* deck slab, railings, lane lines and traffic */
function deck(P, x0, x1, y, w, {color = '#c8ccd0', cars = 12, truss = 0, trussColor, z = 0, lines = true} = {}) {
  P('structure', 3, (B, g) => {
    for (let x = x0; x < x1; x += 120) { const e = Math.min(x1, x + 120); box(B, 'metal', color, x, e, y - 2.2, y - .15, z - w / 2, z + w / 2); box(B, 'asphalt', '#54575e', x, e, y - .15, y, z - w / 2 + 1.4, z + w / 2 - 1.4); }
    if (lines) for (let x = x0 + 6; x < x1; x += 14) B.box('plain', '#eee8d8', 5, .05, .25, x, y, z);
    for (const s of [-1, 1]) { box(B, 'metal', '#dfe4e8', x0, x1, y + 1.05, y + 1.2, z + s * (w / 2 - .2) - .08, z + s * (w / 2 - .2) + .08); for (let x = x0; x <= x1; x += 6) B.box('metal', '#c8ced4', .14, 1.1, .14, x, y, z + s * (w / 2 - .2)); }
    if (truss) for (const s of [-1, 1]) { const zz = z + s * (w / 2 - 1); box(B, 'paint', trussColor, x0, x1, y - truss - .5, y - truss + .5, zz - .4, zz + .4); for (let x = x0; x < x1; x += truss * 1.6) { B.beam('paint', trussColor, [x, y - truss, zz], [x + truss * .8, y - 2, zz], .35, 5); B.beam('paint', trussColor, [x + truss * .8, y - 2, zz], [Math.min(x1, x + truss * 1.6), y - truss, zz], .35, 5); } }
    if (cars) for (const s of [-1, 1]) runners(g, s > 0 ? [[x0, y + .02, z + w / 4], [x1, y + .02, z + w / 4]] : [[x1, y + .02, z - w / 4], [x0, y + .02, z - w / 4]], Math.ceil(cars / 2), 20, c => car(c), s + 5);
  }, {grow: [x0, x1], axis: 'x'});
}
function shores(P, x0, x1, y, {size = 9000, color = '#7a8c58', city = true, w = 26} = {}) {
  P('ground', 0, (B, g) => {
    water(g, size, 0);
    for (const [x, s] of [[x0, -1], [x1, 1]]) {
      terrain(B, 'grass', color, 900, 1300, (px, pz) => { const u = (px - x) * s, road = Math.abs(pz) < w / 2 + 6; const h = u < -10 ? -6 : Math.min(y - 1.5, 2 + u * .5) + (road ? 0 : Math.max(0, u - 60) * .12 + Math.sin(px * .02) * Math.cos(pz * .017) * 9); return u < -10 ? -6 : road ? y - 2.5 : h; }, 30, 30, x + s * 430);
      box(B, 'asphalt', '#54575e', Math.min(x, x + s * 700), Math.max(x, x + s * 700), y - 2.4, y - .02, -w / 2 + 1, w / 2 - 1);
      if (city) skyline(B, {r0: 0, r1: 1, n: 0});
      if (city) for (let i = 0; i < 46; i++) { const px = x + s * (180 + (i * 137) % 600), pz = (i % 2 ? 1 : -1) * (70 + (i * 89) % 500), hh = 14 + (i * 31) % 55; B.box(i % 5 ? 'office' : 'facade', ['#d9d2c4', '#c4ccd4', '#e2d8c8'][i % 3], 26, hh + 30, 26, px, y - 30, pz); }
    }
  });
}
/* suspension bridge: main span L, side span S, tower top th, deck height dh */
function suspension(P, {L, S, th, dh, w = 28, color = '#c8452a', cable, style = 'steel', truss = 7, stone, cars = 14}) {
  const X = L / 2, zc = w / 2 + 1.2, cc = cable || color, sag = x => dh + 4 + (th - dh - 4) * (x / X) ** 2;
  P('foundation', 0, B => { for (const s of [-1, 1]) { B.box('concrete', '#bdb7aa', L * .03 + 14, 14, w + 24, s * X, -9, 0); box(B, 'concrete', '#c4bdb0', s * (X + S) - 26, s * (X + S) + 26, -12, dh - 3, -w / 2 - 6, w / 2 + 6); } });
  P('core', 1, B => {
    for (const s of [-1, 1]) {
      const x = s * X;
      if (style === 'stone') {
        for (const z of [-zc - 2, 0, zc + 2]) B.box('ashlar', stone, 12, dh + 12 - 5, 5, x, 5, z);
        box(B, 'ashlar', stone, x - 7, x + 7, 0, 6, -zc - 6, zc + 6);
        for (const z of [-zc - 2, 0, zc + 2]) B.box('ashlar', stone, 10, th - dh - 24, 4.4, x, dh + 7, z);
        for (const c of [-(zc + 2) / 2, (zc + 2) / 2]) for (let i = 0; i < 6; i++) { const half = (zc + 2) / 2 - 2.2, rise = half * 1.6, f = i / 6, y = th - 16 - rise + rise * Math.sin(f * Math.PI / 2); for (const q of [-1, 1]) B.box('ashlar', stone, 10, th - 12 - y, half / 6 + .1, x, y, c + q * (half - (i + .5) * half / 6)); }
        box(B, 'ashlar', stone, x - 6, x + 6, th - 12, th - 3, -zc - 5, zc + 5); box(B, 'ashlar', stone, x - 7, x + 7, th - 3, th, -zc - 6, zc + 6);
      } else {
        for (const z of [-zc, zc]) B.taper(style === 'concrete' ? 'concrete' : 'paint', color, th * .05 + 3, th, th * .025 + 2.4, th * .03 + 2, th * .018 + 2, x, 0, z);
        const levels = style === 'x' ? 6 : 4;
        for (let i = 1; i <= levels; i++) { const y = i / levels * (th - 3); box(B, style === 'concrete' ? 'concrete' : 'paint', color, x - 2.5, x + 2.5, y - 5, y, -zc, zc); if (style === 'x' && i < levels) { const n = (i + 1) / levels * (th - 3) - 5; B.beam('paint', color, [x, y, -zc], [x, n, zc], 1.4, 6); B.beam('paint', color, [x, y, zc], [x, n, -zc], 1.4, 6); } }
        if (style === 'redwhite') for (const z of [-zc, zc]) for (const f of [.45, .72, .96]) B.box('paint', '#f2f0ea', th * .045 + 2, th * .08, th * .025 + 1.8, x, f * th - th * .08, z);
      }
      B.box('lamp', '#ff5040', 2, 2, 2, x, th + 1, 0);
    }
  }, {grow: [0, th + 4]});
  P('shell', 2, B => {
    const r = Math.max(.35, L / 3000);
    for (const z of [-zc, zc]) {
      tube(B, 'paint', cc, arc(60, t => { const x = lerp(-X, X, t); return [x, sag(x), z]; }), r, 8);
      for (const s of [-1, 1]) tube(B, 'paint', cc, arc(12, t => [s * (X + S * t), lerp(th, dh + .5, t) - Math.sin(t * Math.PI) * th * .02, z]), r, 8);
      const step = Math.max(9, L / 90);
      for (let x = -X + step; x < X; x += step) B.beam('metal', cc, [x, dh - 1, z], [x, sag(x), z], Math.max(.08, r * .16), 4);
      for (const s of [-1, 1]) for (let t = step / S; t < .9; t += step / S) B.beam('metal', cc, [s * (X + S * t), dh - 1, z], [s * (X + S * t), lerp(th, dh + .5, t) - Math.sin(t * Math.PI) * th * .02, z], Math.max(.08, r * .16), 4);
      if (style === 'stone') for (const s of [-1, 1]) for (let i = 1; i <= 9; i++) for (const q of [-1, 1]) { const x = s * X + q * i * 14; if (Math.abs(x) < X + S) B.beam('metal', '#8a857a', [s * X, th - 4, z], [x, dh, z], .12, 4); }
    }
  }, {grow: [-X - S, X + S], axis: 'x'});
  deck(P, -X - S, X + S, dh, w, {color: style === 'stone' ? '#8a7a66' : '#c4cad0', truss, trussColor: color, cars});
}
/* cable stays fanning out from one mast at x */
function stays(B, x, top, dh, reach, n, zs, color, r = .22) { for (const z of zs) for (let i = 1; i <= n; i++) for (const s of [-1, 1]) B.beam('metal', color, [x, top - (n - i) * (top - dh) * .022, z * .25], [x + s * reach * i / n, dh - .5, z], r, 4); }
function pylon(B, x, h, dh, w, form, color, m = 'concrete') {
  const t = Math.max(3, h * .025);
  if (form === 'single') { B.taper(m, color, t * 2.4, h, t * 1.6, t, t * .8, x, 0, 0); return; }
  const base = form === 'H' ? w / 2 + 3 : w / 2 + h * .07, apex = form === 'H' ? w / 2 + 3 : form === 'diamond' ? 3 : 2.5;
  for (const s of [-1, 1]) {
    if (form === 'diamond') { B.beam(m, color, [x, 0, s * w * .3], [x, dh - 6, s * (w / 2 + 4)], t, 8); B.beam(m, color, [x, dh - 6, s * (w / 2 + 4)], [x, h * .82, s * apex], t, 8); }
    else if (form === 'Y') { B.beam(m, color, [x, 0, s * base], [x, h * .72, s * 1.5], t, 8); }
    else B.beam(m, color, [x, 0, s * base], [x, h, s * apex], t, 8);
  }
  if (form === 'diamond' || form === 'Y') B.taper(m, color, t * 1.8, h * (form === 'Y' ? .28 : .18) + 2, t * 2.2, t * 1.4, t * 1.6, x, h * (form === 'Y' ? .72 : .82) - 2, 0);
  box(B, m, color, x - t, x + t, dh - 9, dh - 3, -w / 2 - 5, w / 2 + 5);
  if (form === 'H') box(B, m, color, x - t, x + t, h - 14, h - 8, -base, base);
}
function cableStayed(P, {spans, masts, th, dh, w = 30, form, color = '#d8d4cc', cable = '#e8e8e4', truss = 0, n = 16, double = false, cars = 12}) {
  const x0 = spans[0], x1 = spans[spans.length - 1];
  P('foundation', 0, B => { for (const x of masts) B.box('concrete', '#bdb7aa', th * .12 + 16, 12, w + th * .14 + 10, x, -8, 0); });
  P('core', 1, B => { for (const x of masts) pylon(B, x, th, dh, w, form, color); for (const x of spans) if (!masts.includes(x)) B.box('concrete', '#c4bdb0', 8, dh - 2 + 6, w * .5, x, -6, 0); }, {grow: [0, th + 4]});
  P('shell', 2, B => { for (const x of masts) { const reach = Math.min(...spans.filter(s => s !== x).map(s => Math.abs(s - x)).filter(d => d > 1), 1e9); const gaps = masts.filter(m => m !== x).map(m => Math.abs(m - x) / 2); const R = Math.min(gaps.length ? Math.min(...gaps) : reach, Math.max(x - x0, x1 - x)); stays(B, x, th - 4, dh, R * .96, n, form === 'single' ? [0] : [-w / 2 + 1, w / 2 - 1], cable, Math.max(.16, th / 1600)); } }, {grow: [dh, th]});
  deck(P, x0, x1, dh, w, {truss, trussColor: '#8a929a', cars});
  if (double) deck(P, x0, x1, dh - truss, w - 4, {cars: 4, color: '#8a929a'});
}
const bridge = (size, walk, fn, extra = {}) => ({stages: 'span', icon: '🌉', size, cranes: false, walk, build: fn, ...extra});
const onDeck = (x, dh, {z = 9, len = 400, look} = {}) => ({r: len, top: dh + 100, spawn: [x, z, -Math.PI / 2 - .12, dh], deck: true, look});

/* tunnels: cut-away hill or sea above bored tubes along x */
function train_(g, x0, x1, y, z, color) { const t = train(5, color); g.add(mover(t, [[x0, y, z], [x1, y, z]], 30, 0, {loop: false})); }
function bore(P, x0, x1, y, z, r, {rail = true, lights = true, color = '#c9c3b6', s = 2} = {}) {
  P('structure', s, B => { for (let x = x0; x < x1; x += 40) { const L = Math.min(40, x1 - x); const g = new THREE.CylinderGeometry(r, r, L, 20, 1, true); g.rotateZ(Math.PI / 2); B.add(g.clone(), 'concrete', color, x + L / 2, y, z); const inner = new THREE.CylinderGeometry(r - .5, r - .5, L, 20, 1, true).toNonIndexed(); const p = inner.attributes.position; for (let i = 0; i < p.count; i += 3) for (let k = 0; k < 3; k++) { const t = p.array[(i + 1) * 3 + k]; p.array[(i + 1) * 3 + k] = p.array[(i + 2) * 3 + k]; p.array[(i + 2) * 3 + k] = t; } inner.computeVertexNormals(); inner.rotateZ(Math.PI / 2); B.add(inner, 'concrete', '#d8d2c6', x + L / 2, y, z); B.box('metal', '#8a8e94', .5, .25, r * .5, x + L / 2, y + r - .7, z); } }, {grow: [x0, x1], axis: 'x'});
  P('services', 3, B => { box(B, 'concrete', '#8a8478', x0, x1, y - r + .5, y - r * .62, z - r * .72, z + r * .72); if (rail) for (const d of [-.75, .75]) box(B, 'metal', '#5a5048', x0, x1, y - r * .62, y - r * .62 + .16, z + d - .06, z + d + .06); if (lights) for (let x = x0 + 6; x < x1; x += 14) B.box('lamp', '#fff2c8', 2.2, .18, .5, x, y + r - 1.2, z); }, {grow: [x0, x1], axis: 'x'});
}
const tunXray = p => p.k === 'ground';
const inTube = (x, z, y, len) => ({r: len, top: 40, spawn: [x, z, -Math.PI / 2, y], inside: true});

/* dams: a wall across a valley along x; water upstream at -z */
function valley(P, {w, h, floor = 120, color = '#8a7a5a', rock = '#9a8a70', res = true}) {
  const half = x => Math.abs(x) - floor / 2;
  const hill = (x, z) => { const u = half(x); const side = u <= 0 ? 0 : Math.min(h * 1.25, u * h * 1.15 / Math.max(40, w / 2 - floor / 2)); return side + (u > 0 ? Math.sin(x * .03) * Math.cos(z * .021) * h * .05 : 0) - .5; };
  P('ground', 0, (B, g) => {
    terrain(B, 'rock', rock, w * 2.2, h * 11, (x, z) => { const q = hill(x, z); return Math.abs(z) < h * .9 && Math.abs(x) < w / 2 ? Math.min(q, h * 1.02) : q; }, 90, 70);
    if (res) { box(B, 'glass', '#2f6c84', -w / 2 - floor, w / 2 + floor, h * .9, h * .905, -h * 5.4, -h * .25); }
    box(B, 'glass', '#3a7c8c', -floor / 2, floor / 2, .4, .9, h * .4, h * 5.4);
    for (let i = 0; i < 260; i++) { const s = i % 2 ? 1 : -1, x = s * (floor / 2 + 20 + (i * 97) % (w * .9)), z = ((i * 61) % (h * 9)) - h * 4.5, y = hill(x, z); if (y > h * .92 || Math.abs(z) > h * .6) tree(B, x, y, z, h / 60); }
  });
}
/* a concrete wall of height h and crest length w; curve bows it upstream */
function wall(P, {w, h, baseT, topT = 14, curve = 0, m = 'concrete', color = '#d4cec0', floor = 120}) {
  const n = 48, zc = x => -curve * (1 - (2 * x / w) ** 2), foot = x => { const u = Math.abs(x) - floor / 2; return u <= 0 ? 0 : Math.min(h - 6, u * (h - 6) / (w / 2 - floor / 2)); };
  P('foundation', 0, B => { for (let i = 0; i < n; i++) { const x = lerp(-w / 2, w / 2, (i + .5) / n); B.box('concrete', '#a9a398', w / n + .2, 10, baseT + 10, x, foot(x) - 12, zc(x)); } });
  [[0, .34], [.34, .67], [.67, 1]].forEach(([a, b]) => P('structure', 1, B => {
    for (let i = 0; i < n; i++) {
      const xa = lerp(-w / 2, w / 2, i / n), xb = lerp(-w / 2, w / 2, (i + 1) / n), y0 = Math.max(foot((xa + xb) / 2), a * h), y1 = b * h; if (y0 >= y1) continue;
      const t = y => lerp(baseT, topT, Math.pow(y / h, .8)), V = (x, y, s) => [x, y, zc(x) + (s < 0 ? -topT / 2 : -topT / 2 + t(y))];
      const c = i % 2 ? color : '#cbc5b6';
      B.quad(m, c, V(xa, y0, 1), V(xb, y0, 1), V(xb, y1, 1), V(xa, y1, 1)); B.quad(m, c, V(xb, y0, -1), V(xa, y0, -1), V(xa, y1, -1), V(xb, y1, -1)); B.quad(m, c, V(xa, y1, 1), V(xb, y1, 1), V(xb, y1, -1), V(xa, y1, -1));
      B.quad(m, c, V(xa, y0, -1), V(xa, y0, 1), V(xa, y1, 1), V(xa, y1, -1)); B.quad(m, c, V(xb, y0, 1), V(xb, y0, -1), V(xb, y1, -1), V(xb, y1, 1));
    }
  }, {grow: [a * h, b * h + .1], e: [0, a * h * .5, 0]}));
  P('shell', 2, B => { for (let i = 0; i < n; i++) { const xa = lerp(-w / 2, w / 2, i / n), xb = lerp(-w / 2, w / 2, (i + 1) / n), L = Math.hypot(xb - xa, zc(xb) - zc(xa)), ry = -Math.atan2(zc(xb) - zc(xa), xb - xa), x = (xa + xb) / 2, z = (zc(xa) + zc(xb)) / 2; B.box('asphalt', '#5a5e64', L + .3, .4, topT, x, h, z, ry); for (const s of [-1, 1]) B.box('concrete', '#e0dacc', L + .3, 1.2, .5, x - Math.sin(ry) * 0, h + .4, z + s * (topT / 2 - .3), ry); if (i % 4 === 0) B.box('metal', '#8a929a', .2, 6, .2, x, h + .4, z - topT / 2 + 1); } }, {grow: [h - 2, h + 8]});
}
function powerhouse(P, h, baseT, floor, curveless = 0, jetsOn = true) {
  P('extra', 2, (B, g) => {
    for (const s of [-1, 1]) { const x = s * floor * .28; B.box('concrete', '#c8c2b4', floor * .36, h * .14 + 8, h * .2 + 14, x, 0, baseT * .9 + h * .08 - curveless); B.box('glass', '#8ab4c8', floor * .34, h * .05, .5, x, h * .07, baseT * .9 + h * .18 + 7.2 - curveless); for (let i = 0; i < 4; i++) B.cyl('paint', '#d8a830', h * .012 + 1.5, h * .012 + 1.5, h * .02 + 2, x + (i - 1.5) * floor * .08, h * .14 + 8, baseT * .9 + h * .08 - curveless, 14); }
    if (jetsOn) for (let k = -1; k <= 1; k++) spray(g, k * floor * .07, h * .4, baseT * .7 - curveless, 2, baseT * .7 + h * .7 - curveless, h * .045);
  });
}
const dam = (h, w, floor, fn, curve = 0) => { const z = x => -curve * (1 - (2 * x / w) ** 2); return {stages: 'dam', icon: '💧', size: h, view: {az: .16, el: .36}, walk: {r: w / 2, top: h, spawn: [-w * .3, z(-w * .3), -Math.PI / 2 - .2, h + .4], deck: true, stops: [-.3, -.05, .2].map(k => [w * k, z(w * k), h + .4])}, build: fn}; };
/* embankment dams: a wide trapezoid of fill */
function embankment(P, {w, h, floor, baseT, face}) {
  const prof = [[-baseT / 2, 0], [-7, h], [7, h], [baseT / 2, 0]];
  const foot = x => { const u = Math.abs(x) - floor / 2; return u <= 0 ? 0 : Math.min(h - 3, u * (h - 3) / (w / 2 - floor / 2)); };
  const layer = (a, b, m, color, k, s) => P(k, s, B => { const n = 40; for (let i = 0; i < n; i++) { const xa = lerp(-w / 2, w / 2, i / n), xb = lerp(-w / 2, w / 2, (i + 1) / n); const y0 = Math.max(a * h, foot((xa + xb) / 2)), y1 = b * h; if (y0 >= y1) continue; const zf = (y, sgn) => sgn * lerp(baseT / 2, 7, y / h); for (const sg of [-1, 1]) B.quad(m, color, [sg > 0 ? xa : xb, y0, zf(y0, sg)], [sg > 0 ? xb : xa, y0, zf(y0, sg)], [sg > 0 ? xb : xa, y1, zf(y1, sg)], [sg > 0 ? xa : xb, y1, zf(y1, sg)]); B.quad(m, color, [xa, y1, zf(y1, 1)], [xb, y1, zf(y1, 1)], [xb, y1, zf(y1, -1)], [xa, y1, zf(y1, -1)]); } }, {grow: [a * h, b * h + .1]});
  layer(0, .34, 'rock', '#b09a78', 'structure', 1); layer(.34, .67, 'rock', '#bea884', 'structure', 1); layer(.67, 1, 'rock', '#c8b48c', 'structure', 1);
  P('core', 1, B => { for (let i = 0; i < 16; i++) { const x = lerp(-floor / 2 - 40, floor / 2 + 40, i / 15); B.taper('dirt', '#8a4a34', (floor + 80) / 15, h - 8, baseT * .2, (floor + 80) / 15, 7, x, foot(x), 0); } });
  P('shell', 2, B => { box(B, 'asphalt', '#5a5e64', -w / 2, w / 2, h, h + .5, -7, 7); for (const z of [-6.6, 6.6]) box(B, 'concrete', '#e0dacc', -w / 2, w / 2, h + .5, h + 1.6, z - .3, z + .3); if (face) { const n = 40; for (let i = 0; i < n; i++) { const xa = lerp(-w / 2, w / 2, i / n), xb = xa + w / n - .4, y0 = foot((xa + xb) / 2); B.quad('concrete', i % 2 ? '#dcd8cc' : '#d4d0c4', [xb, y0, -lerp(baseT / 2, 7, y0 / h) - .8], [xa, y0, -lerp(baseT / 2, 7, y0 / h) - .8], [xa, h, -7.8], [xb, h, -7.8]); } } }, {grow: [0, h + 2]});
}

export default {
  akashi: bridge(300, onDeck(-700, 70), P => { shores(P, -1955, 1955, 70); suspension(P, {L: 1991, S: 960, th: 298, dh: 70, w: 34, color: '#8aa89a', style: 'x', truss: 14}); }),
  canakkale: bridge(320, onDeck(-700, 72), P => { shores(P, -1782, 1782, 72, {city: false}); suspension(P, {L: 2023, S: 770, th: 318, dh: 72, w: 40, color: '#c8342c', cable: '#d8d4cc', style: 'redwhite', truss: 0}); }),
  greatbelt: bridge(260, onDeck(-560, 68), P => { shores(P, -1350, 1350, 68, {city: false}); suspension(P, {L: 1624, S: 535, th: 254, dh: 68, w: 30, color: '#d8d4cc', cable: '#b8bcc0', style: 'concrete', truss: 0}); }),
  tsingma: bridge(220, onDeck(-500, 70), P => { shores(P, -1100, 1100, 70); suspension(P, {L: 1377, S: 420, th: 206, dh: 70, w: 36, color: '#b8bcc0', cable: '#c8ccd0', style: 'concrete', truss: 9}); P('services', 3, (B, g) => train_(g, -1100, 1100, 61.5, 0, '#e8e8ea')); }),
  brooklyn: bridge(120, onDeck(-190, 40, {z: 6, len: 200}), P => { shores(P, -526, 526, 40, {w: 28}); suspension(P, {L: 486.3, S: 283, th: 83, dh: 40, w: 26, color: '#b8a080', cable: '#77726a', style: 'stone', stone: '#c8b494', truss: 5, cars: 10}); P('extra', 3, B => { box(B, 'wood', '#a8885c', -520, 520, 42.6, 43, -2.6, 2.6); for (let x = -516; x < 520; x += 8) B.box('metal', '#5a5048', .3, 2.8, .3, x, 39.9, 0); }); }),
  huajiang: bridge(400, onDeck(-520, 625, {z: 8}), P => {
    const L = 1420, X = L / 2, h = 625;
    P('ground', 0, (B, g) => { mist(g, Array.from({length: 34}, (_, i) => [((i * 173) % 900) - 450, 190 + (i * 37) % 80, ((i * 251) % 2000) - 1000, 260 + (i % 5) * 60, 70]), {opacity: .32}); terrain(B, 'rock', '#7a8a62', 3600, 3000, (x, z) => { const u = Math.min(1, Math.max(0, (Math.abs(x + Math.sin(z * .004) * 90) - 60) / (X - 80))); return u * u * (3 - 2 * u) * (h - 4) + Math.sin(x * .013) * Math.cos(z * .011) * 34 * u * (Math.abs(z) < 60 ? 0 : 1) - 2; }, 110, 90); box(B, 'glass', '#3a8a94', -150, 150, 2, 3, -1500, 1500); for (let i = 0; i < 300; i++) { const s = i % 2 ? 1 : -1, x = s * (X + 40 + (i * 97) % 800), z = ((i * 61) % 2600) - 1300; if (Math.abs(z) > 50) tree(B, x, h - 8, z, 3); } });
    P('foundation', 0, B => { for (const s of [-1, 1]) box(B, 'concrete', '#bdb7aa', s * (X + 190) - 30, s * (X + 190) + 30, h - 40, h - 3, -30, 30); });
    P('core', 1, B => { for (const s of [-1, 1]) { for (const z of [-17, 17]) B.taper('concrete', '#d8d4cc', 14, 190, 8, 9, 6, s * X, h - 20, z); for (const y of [h + 60, h + 160]) box(B, 'concrete', '#d8d4cc', s * X - 3, s * X + 3, y - 6, y, -17, 17); } }, {grow: [h - 20, h + 170]});
    P('shell', 2, B => { const sag = x => h + 8 + 160 * (x / X) ** 2; for (const z of [-15, 15]) { tube(B, 'paint', '#c8452a', arc(60, t => { const x = lerp(-X, X, t); return [x, sag(x), z]; }), .8, 8); for (const s of [-1, 1]) B.beam('paint', '#c8452a', [s * X, h + 168, z], [s * (X + 190), h - 2, z], .8, 8); for (let x = -X + 20; x < X; x += 20) B.beam('metal', '#e8e4dc', [x, h - 1, z], [x, sag(x), z], .14, 4); } }, {grow: [-X - 190, X + 190], axis: 'x'});
    deck(P, -X - 190, X + 190, h, 28, {truss: 9, trussColor: '#8a929a', cars: 8});
  }),
  millau: bridge(340, onDeck(-600, 245, {z: 10}), P => {
    const dh = 245, xs = [-1026, -684, -342, 0, 342, 684, 1026], valley = x => Math.max(2, 2 + Math.pow(Math.abs(x) / 1290, 3) * (dh - 2));
    P('ground', 0, (B, g) => { mist(g, Array.from({length: 40}, (_, i) => [((i * 173) % 1800) - 900, 70 + (i * 37) % 40, ((i * 251) % 1600) - 800, 240 + (i % 4) * 60, 60]), {opacity: .3}); terrain(B, 'grass', '#8a9458', 3400, 2400, (x, z) => Math.min(dh - 2.5, valley(x)) + Math.sin(x * .009) * Math.cos(z * .008) * 18 * (Math.abs(x) < 1200 ? 1 : 0) - 8, 100, 70); box(B, 'glass', '#4a8a94', -60, 30, 2, 3, -1200, 1200); for (const s of [-1, 1]) box(B, 'asphalt', '#54575e', Math.min(s * 1230, s * 1700), Math.max(s * 1230, s * 1700), dh - 2.4, dh, -15, 15); });
    P('foundation', 0, B => { for (const x of xs) B.box('concrete', '#bdb7aa', 40, 16, 34, x, valley(x) - 24, 0); });
    P('core', 1, B => { for (const x of xs) { const y0 = valley(x) - 10, split = dh - 80; B.taper('concrete', '#e0dcd4', 24, split - y0, 14, 16, 10, x, y0, 0); for (const s of [-1, 1]) B.beam('concrete', '#e0dcd4', [x + s * 4, split - 1, 0], [x + s * 5, dh - 2, 0], 3.6, 8); } }, {grow: [0, dh]});
    P('shell', 2, B => { for (const x of xs) { for (const s of [-1, 1]) B.beam('paint', '#eceae4', [x + s * 5, dh, 0], [x, dh + 87, 0], 1.6, 8); stays(B, x, dh + 84, dh, 168, 11, [0], '#f4f2ec', .24); } }, {grow: [dh, dh + 90]});
    deck(P, -1230, 1230, dh, 32, {cars: 14, color: '#b8c0c8'});
  }),
  changtai: bridge(360, onDeck(-520, 70), P => { shores(P, -1100, 1100, 70); cableStayed(P, {spans: [-1100, -900, -588, 588, 900, 1100], masts: [-588, 588], th: 352, dh: 70, w: 38, form: 'diamond', truss: 14, double: true, n: 18}); P('services', 3, (B, g) => train_(g, -1100, 1100, 56.2, 0, '#e8e8ea')); }),
  russky: bridge(340, onDeck(-480, 70), P => { shores(P, -985, 985, 70, {color: '#6a7c50'}); cableStayed(P, {spans: [-985, -800, -552, 552, 800, 985], masts: [-552, 552], th: 320, dh: 70, w: 30, form: 'A', color: '#e0dcd4', cable: '#4a78c8', n: 20}); }),
  sutong: bridge(320, onDeck(-480, 68), P => { shores(P, -1044, 1044, 68); cableStayed(P, {spans: [-1044, -844, -544, 544, 844, 1044], masts: [-544, 544], th: 306, dh: 68, w: 38, form: 'Y', n: 20}); }),
  penang1: bridge(130, onDeck(-300, 34, {z: 6, len: 300}), P => { shores(P, -1100, 1100, 30, {w: 22}); cableStayed(P, {spans: [-1100, -232, -112, 112, 232, 1100], masts: [-112, 112], th: 101, dh: 34, w: 26, form: 'H', n: 12}); P('foundation', 0, B => { for (let x = -1060; x < 1090; x += 40) if (Math.abs(x) > 140) B.box('concrete', '#c4bdb0', 4, 36, 16, x, -5, 0); }); }),
  penang2: bridge(130, onDeck(-300, 30, {z: 6, len: 300}), P => {
    shores(P, -1100, 1100, 26, {w: 22}); const zAt = x => Math.sin((x + 1100) / 2200 * TAU) * 130 * (Math.abs(x) > 300 ? 1 : 0) * Math.min(1, (Math.abs(x) - 300) / 250);
    P('foundation', 0, B => { for (let x = -1090; x < 1100; x += 36) if (Math.abs(x) > 130) B.box('concrete', '#c4bdb0', 4, 32, 18, x, -5, zAt(x)); });
    P('structure', 3, B => { for (let x = -1100; x < 1100; x += 36) for (const [a, b] of [[x, Math.min(1100, x + 36)]]) { if (b > -300 && a < 300) continue; const za = zAt(a), zb = zAt(b), ry = -Math.atan2(zb - za, b - a), L = Math.hypot(b - a, zb - za) + .4; B.box('asphalt', '#54575e', L, 2.2, 22, (a + b) / 2, 27.8, (za + zb) / 2, ry); for (const s of [-1, 1]) B.box('concrete', '#e0dcd4', L, 1.1, .5, (a + b) / 2, 30, (za + zb) / 2 + s * 10.6, ry); } });
    cableStayed(P, {spans: [-312, -120, 120, 312], masts: [-120, 120], th: 96, dh: 30, w: 26, form: 'H', n: 12, cars: 8});
  }),
  oresund: bridge(260, onDeck(-200, 57, {z: 6}), P => {
    P('ground', 0, (B, g) => { water(g, 9000, 0); terrain(B, 'grass', '#7a8c58', 1700, 300, (x, z) => { const e = Math.min(1, (850 - Math.abs(x)) / 160, (150 - Math.abs(z)) / 60); return -6 + Math.max(0, e) * 12; }, 80, 20, -2250); terrain(B, 'grass', '#7a8c58', 900, 1200, (x, z) => Math.min(14, -6 + (x - 1150) * .3), 30, 20, 1600); skyline(B, {r0: 0, r1: 1, n: 0}); for (let i = 0; i < 60; i++) tree(B, -2900 + (i * 97) % 1100, 6, ((i * 61) % 200) - 100, 1.6); });
    cableStayed(P, {spans: [-550, -385, -245, 245, 385, 550], masts: [-245, 245], th: 204, dh: 57, w: 24, form: 'H', color: '#d8d4cc', truss: 10, n: 10, double: true});
    for (const [a, b, ya, yb] of [[550, 1500, 57, 12], [-1700, -550, 9, 57]]) P('structure', 3, B => { for (let i = 0; i < 16; i++) { const x = lerp(a, b, i / 16), x2 = lerp(a, b, (i + 1) / 16), y = lerp(ya, yb, i / 16), y2 = lerp(ya, yb, (i + 1) / 16), L = Math.hypot(x2 - x, y2 - y) + .5; B.box('asphalt', '#54575e', L, 2, 24, (x + x2) / 2, (y + y2) / 2 - 2, 0, 0, 0, Math.atan2(y2 - y, x2 - x)); B.box('concrete', '#c4bdb0', 5, y + 4, 14, x, -6, 0); } });
    P('extra', 2, B => { box(B, 'concrete', '#c4bdb0', -1800, -1700, 2, 12, -20, 20); box(B, 'plain', '#15181c', -1801, -1799, 3, 10, -10, 10); box(B, 'asphalt', '#54575e', -2900, -1800, 6.2, 6.5, -12, 12); });
  }),
  hzmb: bridge(180, onDeck(-700, 30, {z: 6, len: 500}), P => {
    P('ground', 0, (B, g) => { water(g, 12000, 0, '#4a8088'); for (const x of [380, 1380]) { B.cyl('rock', '#a8a090', 90, 110, 10, x, -6, 0, 40); B.box('office', '#e8e8e4', 70, 14, 50, x + (x < 800 ? -10 : 10), 4, 40); } for (let i = 0; i < 5; i++) { const sh = ship(120, '#a8392f'); g.add(mover(sh, [[780 + i * 40, 1, -1200], [780 + i * 40, 1, 1200]], 8, i * 700)); } });
    cableStayed(P, {spans: [-1400, -1080, -830, -570, -320, -100], masts: [-830, -320], th: 160, dh: 30, w: 33, form: 'single', color: '#e8e4dc', n: 12});
    P('foundation', 0, B => { for (let x = -1400; x < 300; x += 55) B.box('concrete', '#c4bdb0', 6, 32, 20, x, -6, 0); });
    P('structure', 3, B => { box(B, 'metal', '#c4cad0', -100, 300, 27.8, 29.85, -16.5, 16.5); box(B, 'asphalt', '#54575e', -100, 300, 29.85, 30, -15, 15); box(B, 'asphalt', '#54575e', 300, 380, 4, 4.4, -15, 15); for (let i = 0; i < 8; i++) B.box('asphalt', '#54575e', 15, 1, 30, 302 + i * 10, 29 - i * 3.3, 0, 0, 0, -.32); });
    P('services', 2, B => { for (let i = 0; i < 10; i++) { const x = 430 + i * 90, y = -34 + (i === 0 || i === 9 ? 16 : 0); box(B, 'concrete', '#b8b2a4', x, x + 88, y, y + 11, -19, 19); box(B, 'plain', '#20242a', x - .4, x + .4, y + 2, y + 9, -16, -2); box(B, 'plain', '#20242a', x - .4, x + .4, y + 2, y + 9, 2, 16); } }, {info: [['海底沉管隧道', 'Immersed tube tunnel'], ['中间一段钻到海底下面，让大船从上面开过。管节数量和尺寸为示意。', 'The middle dives below the seabed so ships can pass above. Segment count and size are illustrative.']]});
    P('extra', 3, (B, g) => { box(B, 'asphalt', '#54575e', 1380, 2100, 29.8, 30, -15, 15); for (let x = 1400; x < 2100; x += 55) B.box('concrete', '#c4bdb0', 6, 36, 20, x, -6, 0); });
  }, {xray: p => p.k === 'ground' || p.k === 'services' && false}),
  danyang: bridge(90, onDeck(-300, 22, {z: 4, len: 300}), P => {
    P('ground', 0, (B, g) => { land(B, 2400, '#7f9a54', 'grass', -4); for (let i = 0; i < 260; i++) { const x = ((i * 173) % 2800) - 1400, z = (i % 2 ? 1 : -1) * (30 + (i * 89) % 600); box(B, i % 3 ? 'grass' : 'glass', ['#94ac5c', '#5a8a9a', '#a8b868'][i % 3], x, x + 90, -3.9, -3.6 + (i % 3) * .05, z, z + 60); } for (let i = 0; i < 90; i++) { const x = ((i * 271) % 2600) - 1300, z = (i % 2 ? 1 : -1) * (90 + (i * 131) % 500); B.box('plaster', '#f0ece4', 12, 7, 9, x, -4, z); B.hip('tile', '#4a4a50', 13, 10, 3, x, 3, z); tree(B, x + 14, -4, z, 1.1); } });
    P('foundation', 0, B => { for (let x = -1280; x <= 1280; x += 32) B.box('concrete', '#bdb7aa', 8, 3, 12, x, -6, 0); });
    P('core', 1, B => { for (let x = -1280; x <= 1280; x += 32) { B.taper('concrete', '#ccc6b8', 3.4, 22, 6.5, 2.8, 8, x, -4, 0); B.box('concrete', '#ccc6b8', 4, 2, 11, x, 18, 0); } }, {grow: [-1300, 1300], axis: 'x'});
    P('structure', 2, B => { for (let x = -1280; x < 1280; x += 32) { B.taper('concrete', '#d8d2c4', 31.6, 2, 6, 31.6, 12, x + 16, 20, 0); for (const s of [-1, 1]) B.box('concrete', '#e4e0d4', 31.6, 1.1, .3, x + 16, 22, s * 5.8); } }, {grow: [-1300, 1300], axis: 'x'});
    P('services', 3, (B, g) => { for (const s of [-1, 1]) { for (const d of [-.75, .75]) box(B, 'metal', '#6a6258', -1280, 1280, 22, 22.18, s * 2.4 + d - .05, s * 2.4 + d + .05); train_(g, s > 0 ? -1200 : 1200, s > 0 ? 1200 : -1200, 21.5, s * 2.4, '#f4f4f6'); } for (let x = -1270; x < 1280; x += 48) { for (const z of [-5.4, 5.4]) B.cyl('metal', '#7a828a', .15, .2, 8, x, 22, z, 6); B.box('metal', '#7a828a', .2, .2, 10.8, x, 29.4, 0); } });
  }, {view: {az: 1.0, el: .2, dist: 330, target: [0, 14, 0]}}),
  towerbridge: bridge(70, {r: 110, top: 60, spawn: [-105, 6.5, -Math.PI / 2, 10], deck: true}, P => {
    shores(P, -135, 135, 10, {w: 20, color: '#8a8c70'});
    P('foundation', 0, B => { for (const x of [-41, 41]) prism(B, 'ashlar', '#a8a094', [[x - 11, 20], [x, 32], [x + 11, 20], [x + 11, -20], [x, -32], [x - 11, -20]], -8, 8); for (const x of [-135, 135]) B.box('ashlar', '#a8a094', 14, 16, 34, x, -8, 0); });
    P('core', 1, B => { for (const x of [-41, 41]) { for (const a of [-1, 1]) for (const b of [-1, 1]) { B.cyl('ashlar', '#d8ccb0', 2.6, 2.8, 46, x + a * 7.5, 8, b * 10.5, 8); B.cone('tile', '#5a7078', 3.2, 9, x + a * 7.5, 54, b * 10.5, 8); B.cyl('metal', '#d8b050', .15, .15, 3, x + a * 7.5, 63, b * 10.5, 5); } for (const b of [-1, 1]) B.box('ashlar', '#d0c4a8', 14, 44, 3, x, 8, b * 10); for (const a of [-1, 1]) { for (const b of [-1, 1]) B.box('ashlar', '#d0c4a8', 2, 14, 5, x + a * 6.5, 9, b * 7.5); box(B, 'ashlar', '#d0c4a8', x + a * 6.5 - 1, x + a * 6.5 + 1, 23, 52, -9, 9); for (let y = 27; y < 50; y += 7) for (let z = -6; z <= 6; z += 4) B.box('glass', '#4a6478', .3, 4, 1.8, x + a * 7.6, y, z); } B.hip('tile', '#4a626c', 14, 18, 10, x, 52, 0, 0, 0, .15); } }, {grow: [0, 66]});
    P('shell', 2, B => { for (const s of [-1, 1]) for (const z of [-7, 7]) { box(B, 'paint', '#4a9ac8', -34, 34, 42 + (s > 0 ? 0 : 0), 43, z - 2, z + 2); box(B, 'paint', '#e8e4dc', -34, 34, 46, 46.8, z - 2.2, z + 2.2); for (let x = -34; x < 34; x += 4) B.beam('paint', '#e8e4dc', [x, 43, z + s * 2], [x + 4, 46, z + s * 2], .2, 4); } for (const x of [-1, 1]) for (const z of [-9, 9]) { tube(B, 'paint', '#4a9ac8', arc(20, t => [x * (48 + 87 * t), lerp(44, 13, t) - Math.sin(t * Math.PI) * 9, z]), .8, 8); for (let t = .1; t < .95; t += .1) B.beam('paint', '#e8e4dc', [x * (48 + 87 * t), 10, z], [x * (48 + 87 * t), lerp(44, 13, t) - Math.sin(t * Math.PI) * 9, z], .15, 4); } }, {grow: [0, 50]});
    for (const s of [-1, 1]) deck(P, s > 0 ? 33 : -135, s > 0 ? 135 : -33, 10, 18, {color: '#4a9ac8', cars: 2, lines: false});
    P('services', 3, (B, g) => {
      for (const s of [-1, 1]) { const leaf = built(B2 => { box(B2, 'metal', '#4a7a9a', Math.min(0, -s * 33), Math.max(0, -s * 33), -1.6, -.1, -8, 8); box(B2, 'asphalt', '#54575e', Math.min(0, -s * 33), Math.max(0, -s * 33), -.1, .02, -6.6, 6.6); for (const z of [-7.8, 7.8]) box(B2, 'paint', '#e8e4dc', Math.min(0, -s * 33), Math.max(0, -s * 33), 1, 1.2, z - .1, z + .1); }, {shadow: false}); leaf.position.set(s * 33, 10, 0); leaf.userData.update = t => { const c = (t % 26) / 26, a = c < .5 ? 0 : Math.sin((c - .5) * 2 * Math.PI); leaf.rotation.z = -s * Math.max(0, a) * 1.3; }; g.add(leaf); }
      const sh = ship(46, '#2f4a6a'); g.add(mover(sh, [[0, 1, -500], [0, 1, 500]], 1000 / 26, -1000 * .25));
    }, {info: [['开启桥（动画）', 'Bascules (animated)'], ['两片桥叶抬起让船通过。开合节奏是为演示加快的。', 'The two leaves lift to let ships through. The cycle here is sped up for show.']]});
  }),
  forth: bridge(150, onDeck(-700, 47, {z: 3, len: 300}), P => {
    const dh = 47, xs = [-620, 0, 620], R = '#a8362c';
    shores(P, -1233, 1233, 47, {w: 12, city: false});
    P('foundation', 0, B => { for (const x of xs) for (const a of [-44, 44]) for (const z of [-18, 18]) B.cyl('ashlar', '#a8a094', 10, 11, 14, x + a, -7, z, 20); for (let x = -1200; x <= 1200; x += 60) if (xs.every(c => Math.abs(x - c) > 215)) B.box('ashlar', '#b0a898', 8, dh + 4, 12, x, -6, 0); });
    P('core', 1, B => { for (const x of xs) { for (const a of [-44, 44]) for (const s of [-1, 1]) B.beam('paint', R, [x + a, 6, s * 18], [x + a * .9, 110, s * 7], 3.6, 12); for (const s of [-1, 1]) { B.beam('paint', R, [x - 44, 6, s * 18], [x + 40, 110, s * 7], 2, 8); B.beam('paint', R, [x + 44, 6, s * 18], [x - 40, 110, s * 7], 2, 8); } for (const a of [-40, 40]) B.beam('paint', R, [x + a, 110, -7], [x + a, 110, 7], 1.2, 8); B.beam('paint', R, [x - 40, 110, -7], [x + 40, 110, -7], 1.6, 8); B.beam('paint', R, [x - 40, 110, 7], [x + 40, 110, 7], 1.6, 8); } }, {grow: [0, 112]});
    P('shell', 2, B => { for (const x of xs) for (const d of [-1, 1]) for (const s of [-1, 1]) { const tip = d * 210, lo = t => [x + d * lerp(44, 210, t), lerp(6, dh - 8, t) + Math.sin(t * Math.PI) * 20, s * lerp(18, 6, t)], hi = t => [x + d * lerp(40, 210, t), lerp(110, dh + 8, t), s * lerp(7, 6, t)]; tube(B, 'paint', R, arc(8, lo), 2.4, 10); tube(B, 'paint', R, arc(8, hi), 1.2, 8); for (let i = 1; i <= 5; i++) { B.beam('paint', R, lo(i / 5), hi(i / 5), .8, 6); B.beam('paint', R, lo((i - 1) / 5), hi(i / 5), .7, 6); } } for (const c of [-310, 310]) for (const s of [-1, 1]) { box(B, 'paint', R, c - 100, c + 100, dh - 9, dh - 7, s * 6 - .5, s * 6 + .5); box(B, 'paint', R, c - 100, c + 100, dh + 7, dh + 9, s * 6 - .5, s * 6 + .5); for (let x = c - 100; x < c + 100; x += 20) { B.beam('paint', R, [x, dh - 8, s * 6], [x + 10, dh + 8, s * 6], .5, 5); B.beam('paint', R, [x + 10, dh + 8, s * 6], [x + 20, dh - 8, s * 6], .5, 5); } } }, {grow: [0, 112]});
    deck(P, -1233, 1233, dh, 10, {cars: 0, lines: false, color: '#8a4a3c'});
    P('services', 3, (B, g) => { for (const z of [-2.9, -1.5, 1.5, 2.9]) box(B, 'metal', '#5a5048', -1233, 1233, dh, dh + .16, z - .06, z + .06); train_(g, -1200, 1200, dh - .2, 2.2, '#2f5f8a'); });
  }),
  sydneyhb: bridge(130, onDeck(-300, 52, {z: 18, len: 250}), P => {
    const X = 251.5, dh = 52, lo = x => 8 + 108 * (1 - (x / X) ** 2), hi = x => 62 + 72 * (1 - (x / X) ** 2) - 5 * (x / X) ** 2 + 0, C = '#8a929a';
    shores(P, -300, 300, 52, {w: 52});
    P('foundation', 0, B => { for (const s of [-1, 1]) for (const z of [-22, 22]) B.box('ashlar', '#b0a898', 30, 16, 14, s * (X + 6), -6, z); });
    P('core', 1, B => { for (const z of [-24.6, 24.6]) { const n = 28; for (let i = 0; i <= n; i++) { const x = lerp(-X, X, i / n); if (i < n) { const x2 = lerp(-X, X, (i + 1) / n); B.beam('paint', C, [x, lo(x), z], [x2, lo(x2), z], 2, 8); B.beam('paint', C, [x, hi(x), z], [x2, hi(x2), z], 1.3, 8); B.beam('paint', C, [x, lo(x), z], [x2, hi(x2), z], .7, 6); } B.beam('paint', C, [x, lo(x), z], [x, hi(x), z], .8, 6); } } for (let i = 2; i <= 26; i += 2) { const x = lerp(-X, X, i / 28); B.beam('paint', C, [x, hi(x), -24.6], [x, hi(x), 24.6], .7, 6); } }, {grow: [-X, X], axis: 'x'});
    P('structure', 2, B => { for (const z of [-24.6, 24.6]) for (let i = 1; i < 28; i++) { const x = lerp(-X, X, i / 28); if (lo(x) > dh + 2) B.beam('paint', C, [x, dh - 1, z], [x, lo(x), z], .45, 6); else B.beam('paint', C, [x, lo(x), z], [x, dh - 1, z], .8, 6); } }, {grow: [-X, X], axis: 'x'});
    P('shell', 3, B => { for (const s of [-1, 1]) for (const z of [-32, 32]) { B.taper('ashlar', '#c8bca4', 22, 82, 14, 18, 12, s * (X + 18), 4, z); B.box('ashlar', '#d4c8b0', 20, 3, 14, s * (X + 18), 86, z); B.box('ashlar', '#c8bca4', 14, 6, 10, s * (X + 18), 89, z); } }, {grow: [0, 96]});
    deck(P, -300, 300, dh, 48.8, {cars: 16});
    P('services', 3, (B, g) => train_(g, -290, 290, dh - .4, -19, '#d8a830'));
  }),
  tiane: bridge(150, onDeck(-250, 160, {z: 6, len: 300}), P => {
    const X = 300, dh = 160, y = x => 24 + 118 * (1 - Math.pow(Math.abs(x) / X, 2));
    P('ground', 0, B => { terrain(B, 'rock', '#7a8a62', 1500, 1200, (x, z) => { const u = Math.min(1, Math.max(0, (Math.abs(x + Math.sin(z * .006) * 40) - 120) / 250)); return u * (dh - 3) + Math.sin(x * .02) * Math.cos(z * .016) * 16 * u * (Math.abs(z) < 40 ? 0 : 1) - 2; }, 80, 60); box(B, 'glass', '#3a8a94', -200, 200, 6, 7, -600, 600); for (let i = 0; i < 260; i++) { const s = i % 2 ? 1 : -1, x = s * (380 + (i * 97) % 340), z = ((i * 61) % 1100) - 550; if (Math.abs(z) > 30) tree(B, x, dh - 7, z, 2); } });
    P('foundation', 0, B => { for (const s of [-1, 1]) B.box('concrete', '#bdb7aa', 34, 30, 40, s * (X + 6), 4, 0); });
    P('core', 1, B => { for (const z of [-9, 9]) { const n = 36; for (let i = 0; i < n; i++) { const a = lerp(-X, X, i / n), b = lerp(-X, X, (i + 1) / n), ta = 6 + 6 * Math.abs(a) / X; B.beam('concrete', '#e0dcd2', [a, y(a), z], [b, y(b), z], 3, 4); B.beam('concrete', '#e0dcd2', [a, y(a) - ta, z], [b, y(b) - ta, z], 2.2, 4); B.beam('paint', '#c8c4ba', [a, y(a), z], [b, y(b) - ta, z], .8, 4); B.beam('paint', '#c8c4ba', [a, y(a), z], [a, y(a) - ta, z], .8, 4); } } for (let x = -X; x <= X; x += 50) B.beam('concrete', '#d4d0c6', [x, y(x), -9], [x, y(x), 9], 1, 6); }, {grow: [-X, X], axis: 'x'});
    P('structure', 2, B => { for (let x = -X - 40; x <= X + 40; x += 40) { const base = Math.abs(x) <= X ? y(x) : Math.min(dh - 6, 140); for (const z of [-8, 8]) if (dh - 2 - base > 3) B.box('concrete', '#d8d4ca', 3, dh - 2 - base, 3, x, base, z); } }, {grow: [0, dh]});
    deck(P, -480, 480, dh, 24, {cars: 8});
  }),
  chunnel: null,
  gotthard: {stages: 'tunnel', icon: '🚇', size: 80, view: {az: .28, el: .18, dist: 640, target: [0, 30, 0]}, xray: tunXray, start: 'section', walk: inTube(-280, -16, -3.4, 300), build(P) {
    P('ground', 0, B => { terrain(B, 'rock', '#8a8478', 700, 260, (x, z) => 30 + 110 * Math.exp(-((x / 220) ** 2)) + 30 * Math.sin(x * .031) * Math.cos(z * .037) - Math.max(0, Math.abs(z) - 90), 60, 24); box(B, 'rock', '#7a746a', -350, 350, -40, -12, -60, 60); terrain(B, 'snow', '#f4f6f8', 300, 140, (x, z) => { const y = 30 + 110 * Math.exp(-((x / 220) ** 2)) + 30 * Math.sin(x * .031) * Math.cos(z * .037) - Math.max(0, Math.abs(z) - 90); return y > 118 ? y + 1.2 : y - 6; }, 40, 20); });
    P('foundation', 0, B => { for (const x of [-350, 350]) for (const z of [-16, 16]) { B.box('concrete', '#c8c2b4', 8, 14, 3, x, -10, z - 7); B.box('concrete', '#c8c2b4', 8, 14, 3, x, -10, z + 7); B.box('concrete', '#c8c2b4', 8, 4, 17, x, 4, z); } });
    for (const z of [-16, 16]) bore(P, -350, 350, 0, z, 5);
    P('core', 2, B => { for (let x = -240; x <= 240; x += 120) { box(B, 'concrete', '#b8b2a4', x - 2.5, x + 2.5, -3.4, -3, -11.5, 11.5); box(B, 'concrete', '#c8c2b4', x - 2.5, x + 2.5, .6, 1, -11.5, 11.5); for (const d of [-2.5, 2.2]) box(B, 'concrete', '#b8b2a4', x + d, x + d + .3, -3, .6, -11.5, 11.5); } }, {info: [['横通道', 'Cross-passages'], ['两条主洞每隔一段用横通道相连，紧急时可以转移到另一条洞。间距为示意。', 'Cross-passages link the two bores so people can move to the other tube in an emergency. Spacing is illustrative.']]});
    P('extra', 3, (B, g) => { train_(g, -340, 340, -3.6, 16, '#c8342c'); const t = train(3, '#e8e8ea'); g.add(mover(t, [[340, -3.6, -16], [-340, -3.6, -16]], 16, 200, {loop: false})); });
  }},
  seikan: {stages: 'tunnel', icon: '🚇', size: 90, view: {az: .2, el: .14, dist: 800, target: [0, -30, 0]}, xray: tunXray, start: 'section', walk: inTube(-60, 0, -63.4, 300), build(P) {
    const y = x => -60 * Math.max(0, 1 - Math.pow(Math.abs(x) / 420, 2));
    P('ground', 0, (B, g) => { terrain(B, 'rock', '#7a746a', 1100, 160, x => Math.abs(x) > 360 ? 14 + (Math.abs(x) - 360) * .12 : -34 + Math.pow(Math.abs(x) / 360, 6) * 48, 80, 8, 0, -120); box(B, 'glass', '#2f6c94', -370, 370, 0, .5, -200, -40); for (let i = 0; i < 40; i++) tree(B, (i % 2 ? 1 : -1) * (380 + (i * 37) % 160), 18, -60 - (i * 31) % 120, 1.4); const sh = ship(70, '#f2f0ea'); g.add(mover(sh, [[-300, .5, -110], [300, .5, -110]], 9, 0)); box(B, 'rock', '#6a645a', -550, 550, -110, -78, -36, 36); });
    bore(P, -120, 120, -60, 0, 5.6, {s: 2});
    for (const s of [-1, 1]) P('structure', 1, B => { const n = 16; for (let i = 0; i < n; i++) { const a = s * lerp(120, 540, i / n), b = s * lerp(120, 540, (i + 1) / n), ya = Math.abs(a) > 500 ? 4 : lerp(-60, 4, (Math.abs(a) - 120) / 380), yb = Math.abs(b) > 500 ? 4 : lerp(-60, 4, (Math.abs(b) - 120) / 380); B.beam('concrete', '#c9c3b6', [a, ya, 0], [b, yb, 0], 5.6, 16); } });
    P('core', 1, B => { B.beam('concrete', '#a8a296', [-300, -72, -16], [300, -72, -16], 2.6, 10); B.beam('concrete', '#b8b2a6', [-260, -66, 18], [260, -66, 18], 3, 10); for (let x = -240; x <= 240; x += 80) B.beam('concrete', '#a8a296', [x, -72, -16], [x, -64, 0], 1.6, 8); }, {info: [['先导坑和作业坑', 'Pilot and work tunnels'], ['主洞旁先打小导坑探地质、排水。布置为示意。', 'Small pilot and service bores probe the rock and drain water. The layout is illustrative.']]});
    P('extra', 3, (B, g) => train_(g, -112, 112, -63.6, 0, '#e8f0e4'));
  }},
  laerdal: {stages: 'tunnel', icon: '🚇', size: 60, view: {az: .3, el: .2, dist: 560, target: [0, 15, 0]}, xray: tunXray, start: 'section', walk: inTube(-150, 1.8, -4.4, 250), build(P) {
    P('ground', 0, B => { terrain(B, 'rock', '#6a7268', 620, 220, (x, z) => 24 + 60 * Math.exp(-((x / 200) ** 2)) + 20 * Math.sin(x * .04) * Math.cos(z * .05) - Math.max(0, Math.abs(z) - 80) * 1.2, 60, 20); box(B, 'rock', '#5a5650', -310, 310, -24, -8, -50, 50); });
    bore(P, -310, -30, 0, 0, 6, {rail: false, color: '#8a847a'}); bore(P, 30, 310, 0, 0, 6, {rail: false, color: '#8a847a'});
    P('core', 2, B => { for (let i = 0; i < 12; i++) { const x = -30 + i * 5 + 2.5, r = 6 + Math.sin((i + .5) / 12 * Math.PI) * 9; const g = new THREE.CylinderGeometry(r, r, 5.1, 20, 1, true, 0, Math.PI).toNonIndexed(), p = g.attributes.position; for (let j = 0; j < p.count; j += 3) for (let k = 0; k < 3; k++) { const t = p.array[(j + 1) * 3 + k]; p.array[(j + 1) * 3 + k] = p.array[(j + 2) * 3 + k]; p.array[(j + 2) * 3 + k] = t; } g.computeVertexNormals(); g.rotateZ(Math.PI / 2); B.add(g, 'lamp', i < 1 || i > 10 ? '#8a8478' : '#3a6ac8', x, -4, 0); box(B, 'rock', '#c89a48', x - 2.5, x + 2.5, -4.4, -4, -r, r); for (const s of [-1, 1]) B.ball('lamp', '#ffd257', .8, x, -3, s * (r - 1.4)); } box(B, 'rock', '#c89a48', -30, 30, -5.6, -4.4, -6, 6); }, {info: [['彩色灯光洞室', 'Lit cavern'], ['长隧道里每隔一段有一个大洞室，蓝黄灯光模拟天空和日出，帮助司机提神。', 'Big caverns break up the drive, lit blue and gold like a sunrise to keep drivers alert.']]});
    P('services', 3, (B, g) => { box(B, 'asphalt', '#4a4e54', -310, 310, -4.6, -4.4, -4.4, 4.4); for (let x = -306; x < 310; x += 10) B.box('plain', '#e8d850', 5, .05, .2, x, -4.4, 0); runners(g, [[-300, -4.4, 2], [300, -4.4, 2]], 5, 18, c => car(c), 2); runners(g, [[300, -4.4, -2], [-300, -4.4, -2]], 4, 18, c => truck(c), 9); });
  }},
  smart: {stages: 'tunnel', icon: '🚇', size: 40, view: {az: -1.25, el: .12, dist: 70, target: [0, 0, 0]}, xray: tunXray, walk: inTube(-60, 2, .1, 150), build(P) {
    P('ground', 0, B => { box(B, 'dirt', '#a8885c', -120, 120, -14, -6.7, -14, 14); box(B, 'dirt', '#a8885c', -120, 120, 7, 11, -40, -9); for (let i = 0; i < 30; i++) B.box(i % 3 ? 'office' : 'facade', ['#d9d2c4', '#c4ccd4', '#e2d8c8'][i % 3], 9, 10 + (i * 13) % 30, 9, -115 + i * 8, 11, -30 + (i % 2) * 12); });
    P('structure', 2, B => { for (let x = -120; x < 120; x += 24) { const g = new THREE.CylinderGeometry(6.6, 6.6, 23.9, 28, 1, true, Math.PI * .5, Math.PI * 1.25).toNonIndexed(), p = g.attributes.position; for (let j = 0; j < p.count; j += 3) for (let k = 0; k < 3; k++) { const t = p.array[(j + 1) * 3 + k]; p.array[(j + 1) * 3 + k] = p.array[(j + 2) * 3 + k]; p.array[(j + 2) * 3 + k] = t; } g.computeVertexNormals(); g.rotateZ(Math.PI / 2); B.add(g, 'concrete', '#d4cec0', x + 12, 0, 0); ring(B, 'concrete', '#b8b2a4', [[0, 0]], 0, .1); B.add(new THREE.TorusGeometry(6.6, .25, 6, 40, Math.PI * 1.25), 'concrete', '#a8a294', x, 0, 0, Math.PI / 2, 0, Math.PI * .75); } }, {grow: [-120, 120], axis: 'x'});
    P('services', 3, (B, g) => { for (const y of [0, 3.6]) { box(B, 'concrete', '#c8c2b4', -120, 120, y - .5, y - .1, -5.8, 5.8); box(B, 'asphalt', '#54575e', -120, 120, y - .1, y, -5.6, 5.6); for (let x = -116; x < 120; x += 10) B.box('plain', '#eee8d8', 4, .04, .18, x, y, 0); } for (let x = -116; x < 120; x += 12) { B.box('lamp', '#fff2c8', 2, .12, .4, x, 2.9, -4); B.box('lamp', '#fff2c8', 2, .12, .4, x, 5.6, -3); } runners(g, [[-118, 0, -2.6], [118, 0, -2.6]], 4, 14, c => car(c), 4); runners(g, [[118, 3.6, 2.4], [-118, 3.6, 2.4]], 4, 14, c => car(c), 8); });
    P('extra', 3, (B, g) => { const w = built(B2 => box(B2, 'glass', '#8a7a4a', -119, 119, 0, 1, -5.4, 5.4), {shadow: false, ghosted: true}); w.userData.update = t => { const c = (t % 24) / 24, f = c < .35 ? 0 : c < .5 ? (c - .35) / .15 : c < .85 ? 1 : (1 - c) / .15; w.scale.y = .2 + f * 9.4; w.position.y = -5.8; g.children.forEach(o => { if (o.userData.update && o !== w) o.visible = f < .15; }); }; g.add(w); w.userData.update(0); }, {info: [['排洪模式（动画）', 'Flood mode (animated)'], ['动画循环演示：平时汽车在上面两层走，下面过少量水；大暴雨时车道清空，整条隧道排洪。节奏是示意。', 'The loop shows it: cars use the two decks while a little water runs below; in a big storm the road is cleared and the whole bore carries floodwater. Timing is illustrative.']]});
  }},
  marmaray: {stages: 'tunnel', icon: '🚇', size: 90, view: {az: .2, el: .18, dist: 820, target: [0, -25, 0]}, xray: tunXray, start: 'section', walk: inTube(-200, 4, -59.4, 300), build(P) {
    P('ground', 0, (B, g) => { for (const s of [-1, 1]) { terrain(B, 'grass', '#8a8c68', 420, 130, x => Math.abs(x) < 300 ? -58 + Math.pow(Math.abs(x) / 300, 4) * 66 : 8 + (Math.abs(x) - 300) * .08, 40, 4, s * 400, -100); for (let i = 0; i < 50; i++) B.box('office', ['#e8d8c0', '#d8b8a0', '#e8e4d8'][i % 3], 16, 12 + (i * 17) % 26, 16, s * (330 + (i * 37) % 260), 8, -50 - (i * 29) % 100); B.cyl('marble', '#e8e0d0', 2, 2.4, 60, s * 360, 9, -45, 10); B.dome('metal', '#7a8a8a', 14, s * 385, 9, -55); } box(B, 'rock', '#6a645a', -610, 610, -100, -68, -40, 40); box(B, 'glass', '#2f6c84', -310, 310, 0, .5, -165, -35); for (let i = 0; i < 3; i++) { const sh = ship(110, '#a8392f'); g.add(mover(sh, [[-160 + i * 140, .5, -160], [-160 + i * 140, .5, -38]], 7, i * 40)); } });
    P('structure', 2, B => { for (let i = 0; i < 10; i++) { const x0 = -350 + i * 70, x1 = x0 + 69, y = -62; box(B, 'concrete', '#c4beb0', x0, x1, y - 1, y, -8, 8); box(B, 'concrete', '#c4beb0', x0, x1, y + 6.5, y + 7.5, -8, 8); for (const z of [-8, -.4, 7.2]) box(B, 'concrete', '#c4beb0', x0, x1, y, y + 6.5, z, z + .8); } }, {grow: [-350, 350], axis: 'x', info: [['沉管管节', 'Immersed tube units'], ['预制好的管节拖到海峡上方，沉进挖好的沟槽里对接。数量和尺寸为示意。', 'Precast units are floated out, sunk into a trench and joined. Number and size are illustrative.']]});
    for (const s of [-1, 1]) P('core', 1, B => { for (let i = 0; i < 10; i++) { const a = s * (350 + i * 26), b = s * (350 + (i + 1) * 26); B.beam('concrete', '#b8b2a4', [a, -58.6 + i * 6.6, 0], [b, -58.6 + (i + 1) * 6.6, 0], 6, 14); } });
    P('services', 3, (B, g) => { for (const z of [-4, 3.6]) { for (const d of [-.75, .75]) box(B, 'metal', '#5a5048', -350, 350, -62, -61.84, z + d - .05, z + d + .05); for (let x = -340; x < 350; x += 16) B.box('lamp', '#fff2c8', 3, .15, .3, x, -55.8, z); } train_(g, -340, 340, -62.2, -4, '#d8342c'); });
  }},
  aqualine: {stages: 'tunnel', icon: '🚇', size: 100, view: {az: .4, el: .22}, xray: tunXray, walk: {r: 600, top: 60, spawn: [-82, 28, 1.45, 12], deck: true}, build(P) {
    P('ground', 0, (B, g) => { water(g, 8000, 0, '#3a6c80'); terrain(B, 'grass', '#8a8c68', 400, 500, x => -6 + Math.min(14, (x - 620) * .4), 20, 20, 820); for (let i = 0; i < 40; i++) B.box('office', '#d9d2c4', 20, 10 + (i * 13) % 20, 20, 700 + (i * 37) % 280, 6, ((i * 61) % 440) - 220); terrain(B, 'grass', '#8a8c68', 300, 500, x => -6 + Math.min(14, (-x - 620) * .4), 20, 20, -760); });
    P('foundation', 0, B => { for (let x = 90; x < 640; x += 45) B.box('concrete', '#c4bdb0', 5, 16, 14, x, -8, 0); B.cyl('concrete', '#a8a296', 40, 44, 20, -470, -26, 0, 32); });
    P('structure', 3, (B, g) => { for (let i = 0; i < 20; i++) { const x = 90 + i * 28, y = 12 - Math.max(0, i - 12) * .5; box(B, 'asphalt', '#54575e', x, x + 28.4, y - 1.6, y, -12, 12); for (const z of [-11.6, 11.6]) box(B, 'concrete', '#e0dcd4', x, x + 28.4, y, y + 1, z - .2, z + .2); } runners(g, [[90, 12, 5], [640, 8, 5]], 6, 18, c => car(c), 1); });
    P('shell', 2, B => { box(B, 'concrete', '#c8c2b4', -90, 90, -4, 10, -34, 34); box(B, 'asphalt', '#54575e', -90, 90, 10, 12, -34, 34); prism(B, 'paint', '#f2f0ea', [[-60, 20], [50, 20], [72, 0], [50, -20], [-60, -20]], 12, 20); prism(B, 'glass', '#9fc4da', [[-58, 18], [46, 18], [62, 0], [46, -18], [-58, -18]], 20, 24); box(B, 'paint', '#f2f0ea', -30, 20, 24, 29, -12, 12); for (const z of [-33.5, 33.5]) box(B, 'metal', '#dfe4e8', -90, 90, 12, 13.2, z - .1, z + .1); people(B, -20, 12, 28, 20, 20); });
    P('services', 1, B => { for (let i = 0; i < 24; i++) { const x = -90 - i * 36, y = i < 6 ? 8 - i * 7 : i > 17 ? -34 + (i - 17) * 7 : -34; const y2 = i < 5 ? 8 - (i + 1) * 7 : i > 16 ? -34 + (i - 16) * 7 : -34; B.beam('concrete', '#c4beb0', [x, y, 0], [x - 36, y2, 0], 7, 18); } }, {info: [['海底盾构隧道', 'Undersea shield tunnel'], ['两条大直径隧道从海底穿过，这里画成一条示意。', 'Large bores run under the seabed; drawn here as one for clarity.']]});
    P('extra', 3, B => { for (const [z, h] of [[-9, 90], [9, 75]]) { B.taper('paint', '#f4f4f2', 30, h, 5, 6, 3, -470, -6, z); B.box('paint', '#4a8ac8', 6, h * .7, 3.2, -470, -6, z); } });
  }},
  gorges: null,
  hoover: dam(221.4, 379, 110, P => { const h = 221.4; valley(P, {w: 379, h, floor: 110, rock: '#b07a56'}); wall(P, {w: 379, h, baseT: 200, topT: 14, curve: 70, floor: 110}); powerhouse(P, h, 130, 110, 40); P('extra', 2, B => { for (const s of [-1, 1]) for (const d of [70, 125]) { const x = s * d; B.cyl('concrete', '#d8d2c4', 10, 13, h * .34, x, h * .7, -112, 16); B.cyl('concrete', '#e4dece', 11, 10, 6, x, h * 1.04, -112, 16); B.cone('tile', '#8a8478', 7, 9, x, h * 1.07, -112, 8); box(B, 'concrete', '#d8d2c4', x - 2, x + 2, h - 1, h + .4, -112, -60); } }); }, 70),
  baihetan: dam(289, 710, 130, P => { const h = 289; valley(P, {w: 709, h, floor: 130, rock: '#8a7a62'}); wall(P, {w: 709, h, baseT: 72, topT: 14, curve: 150, floor: 130}); powerhouse(P, h, 60, 130, 120); }, 150),
  dixence: dam(285, 700, 160, P => { const h = 285; valley(P, {w: 700, h, floor: 160, rock: '#8a8880'}); wall(P, {w: 700, h, baseT: 200, topT: 15, curve: 0, floor: 160}); P('extra', 2, B => { for (let i = 0; i < 40; i++) B.cone('snow', '#f4f6f8', 90, 110, (i % 2 ? 1 : -1) * (380 + (i * 37) % 300), h * .8, ((i * 191) % 2200) - 1100, 6); }); }),
  nurek: dam(300, 700, 200, P => { valley(P, {w: 700, h: 300, floor: 200, rock: '#a88a62'}); embankment(P, {w: 700, h: 300, floor: 200, baseT: 1100}); }),
  aswan: dam(111, 3830, 2600, P => { valley(P, {w: 3830, h: 111, floor: 2600, rock: '#d8b478'}); embankment(P, {w: 3830, h: 111, floor: 2600, baseT: 980}); P('extra', 2, (B, g) => { B.box('concrete', '#d8d2c4', 320, 46, 80, -600, 0, 470); for (let i = 0; i < 12; i++) B.cyl('paint', '#d8a830', 8, 8, 8, -740 + i * 25, 46, 470, 12); for (let i = 0; i < 5; i++) { const x = 320 + i * 34; B.box('concrete', '#e0dacc', 6, 90, 6, x, 0, 500); } box(B, 'concrete', '#e0dacc', 310, 470, 86, 92, 494, 506); }); }),
  bakun: dam(205, 740, 180, P => { valley(P, {w: 740, h: 205, floor: 180, rock: '#8a6a4a'}); embankment(P, {w: 740, h: 205, floor: 180, baseT: 620, face: true}); powerhouse(P, 205, 260, 180, 0, false); P('ground', 0, B => { for (let i = 0; i < 700; i++) { const s = i % 2 ? 1 : -1, x = s * (400 + (i * 97) % 420), z = ((i * 61) % 1900) - 950; tree(B, x, 205 * 1.02 + Math.sin(i) * 8, z, 3.2, ['#2f6a2c', '#3f7a34', '#4f8a3c'][i % 3]); } }); }),
  itaipu: dam(196, 1500, 900, P => { const h = 196; valley(P, {w: 1500, h, floor: 900, rock: '#a86a4a'}); wall(P, {w: 1500, h, baseT: 70, topT: 14, floor: 900}); P('core', 1, B => { for (let i = 0; i < 26; i++) { const x = -420 + i * 34; B.taper('concrete', '#cbc5b6', 8, h * .8, 110, 8, 6, x, 0, 80); } }, {grow: [0, h]}); P('services', 2, B => { for (let i = 0; i < 20; i++) { const x = -323 + i * 34; B.beam('paint', '#f2f0ea', [x, h * .72, 12], [x, 26, 150], 6, 12); B.box('concrete', '#c8c2b4', 30, 36, 56, x, 0, 172); B.cyl('paint', '#d8a830', 7, 7, 6, x, 36, 172, 12); } }, {info: [['20台机组的压力钢管', 'Penstocks for 20 units'], ['白色大管把水从水库引到坝下的水轮机。', 'Great white pipes feed water from the reservoir down to the turbines.']]}); P('extra', 2, (B, g) => { for (let k = 0; k < 3; k++) spray(g, 390 + k * 22, h * .55, 20, 2, 280, 16); }); }),
  daxing: null,
};
