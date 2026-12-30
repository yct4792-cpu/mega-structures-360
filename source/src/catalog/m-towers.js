/* skyscrapers and masts, each with its own silhouette */
import {THREE, TAU, loft, prism, rect, circle, rot, polar, chamfer, lerp, shaft, bands, floors, tube, ring, arc, tree, people, land, box, skyline} from './mlib.js';

/* common base: city ground, raft and piles, a core that grows */
function base(P, h, r, {piles = 40, core = r * .42, coreTop = h * .86} = {}) {
  P('ground', 0, B => { land(B, Math.max(r * 5, 220), '#b9b4a8'); skyline(B, {r0: Math.max(r * 7, 300), r1: Math.max(r * 7, 300) + 500, h: h * .22, n: 110}); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, x = Math.cos(a) * r * 2.6, z = Math.sin(a) * r * 2.6; if (z > 0 && Math.abs(x) < 34) continue; tree(B, x, 0, z, 1.2); } people(B, 0, 0, r * 1.8, 26, r); });
  P('foundation', 0, B => { B.cyl('concrete', '#bdb7aa', r * 1.3, r * 1.3, 5, 0, -7, 0, 32); for (let i = 0; i < piles; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / piles) * r * 1.15; B.cyl('concrete', '#a9a398', 1.2, 1.2, 40, Math.cos(a) * q, -47, Math.sin(a) * q, 8); } });
  if (core) P('core', 1, B => { prism(B, 'concrete', '#c8c0b0', chamfer(core, core * .3), -2, coreTop); }, {grow: [0, coreTop]});
}
/* floors and columns, then the glass skin */
function body(P, at, y0, y1, {color = '#a9c4da', m = 'facade', every = 24, rim = '#e2e8ee', cols = 8, n = 14} = {}) {
  P('structure', 1, B => {
    floors(B, at, y0, y1, 12);
    for (let i = 0; i < cols; i++) tube(B, 'concrete', '#b8b0a0', arc(10, t => { const y = lerp(y0, y1, t), p = at(y), q = p[Math.floor(i / cols * p.length)]; return [q[0] * .9, y, q[1] * .9]; }), 1.1, 6);
  }, {grow: [y0, y1]});
  P('shell', 3, B => { shaft(B, m, color, at, y0, y1, n); bands(B, 'metal', rim, at, y0, y1, every); }, {grow: [y0, y1]});
}
const tower = (h, size, fn, extra) => ({stages: 'tower', icon: '🏙️', size: h, cranes: true, walk: {r: size, top: h}, build: fn, ...extra});

export default {
  shanghai: tower(632, 70, P => {
    const at = y => { const t = y / 590; return rot(polar(a => 46 * (1 - .46 * t) * (1 + .11 * Math.cos(3 * a)), 54), t * TAU / 3); };
    base(P, 632, 50); body(P, at, 0, 560, {color: '#b7d0dc', every: 34, n: 28});
    P('extra', 2, B => { const n = 54; for (let i = 0; i < n; i++) { const p = at(560), q = at(600), j = (i + 1) % n, ya = 575 + 57 * (i / n), yb = 575 + 57 * ((i + 1) / n); B.quad('steelglass', '#cfe0ea', [p[i][0], 560, p[i][1]], [p[j][0], 560, p[j][1]], [q[j][0] * .95, yb, q[j][1] * .95], [q[i][0] * .95, ya, q[i][1] * .95]); } B.ball('metal', '#8a9096', 7, 0, 565, 0); }, {grow: [560, 632]});
    P('shell', 3, B => { for (let k = 0; k < 3; k++) tube(B, 'metal', '#eef2f5', arc(40, t => { const p = at(t * 560)[k * 18]; return [p[0] * 1.02, t * 560, p[1] * 1.02]; }), .9); }, {grow: [0, 560]});
  }),
  abraj: tower(601, 140, P => {
    P('ground', 0, B => { land(B, 520, '#d9cba8', 'sandstone'); skyline(B, {r0: 320, r1: 700, h: 60, n: 140}); box(B, 'marble', '#eee8dc', -120, 120, 0, 1, 190, 330); for (const [x, z] of [[-120, 190], [120, 190], [-120, 330], [120, 330]]) { B.cyl('marble', '#e8e0d0', 3, 4, 60, x, 1, z, 10); B.cone('metal', '#c8a84a', 4, 12, x, 61, z, 10); } box(B, 'plain', '#20201e', -7, 7, 1, 14, 254, 268); people(B, 0, 1, 262, 90, 60); });
    P('foundation', 0, B => box(B, 'concrete', '#bdb7aa', -105, 105, -18, -2, -95, 75));
    P('structure', 1, B => { box(B, 'ashlar', '#d8c9a4', -105, 105, 0, 55, -95, 75); for (const [x, z, h] of [[-78, 40, 250], [78, 40, 250], [-84, -20, 270], [84, -20, 270], [-55, -68, 240], [55, -68, 240]]) { B.box('office', '#d8c49c', 34, h, 34, x, 55, z); B.box('ashlar', '#cbb88c', 38, 6, 38, x, 55 + h, z); B.hip('tile', '#a98c5a', 30, 30, 22, x, 61 + h, z); } box(B, 'office', '#e0cea4', -30, 30, 55, 370, -20, 40); }, {grow: [0, 370]});
    P('shell', 2, B => { B.box('ashlar', '#e8dcb8', 56, 62, 56, 0, 370, 10); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, nx = Math.sin(a), nz = Math.cos(a); B.add(new THREE.CircleGeometry(21.5, 40), 'plain', '#fbfaf2', nx * 28.3, 401, 10 + nz * 28.3, a); B.beam('metal', '#111111', [nx * 28.8, 401, 10 + nz * 28.8], [nx * 28.8, 418, 10 + nz * 28.8], .9); B.beam('metal', '#111111', [nx * 28.8, 401, 10 + nz * 28.8], [nx * 28.8 + nz * 11, 401, 10 + nz * 28.8 - nx * 11], 1.1); for (let i = 0; i < 12; i++) { const b = i / 12 * TAU; B.ball('metal', '#2f6a4a', 1.2, nx * 28.6 + nz * Math.cos(b) * 19, 401 + Math.sin(b) * 19, 10 + nz * 28.6 - nx * Math.cos(b) * 19); } } B.box('ashlar', '#e0cea4', 46, 30, 46, 0, 432, 10); }, {grow: [370, 462]});
    P('extra', 3, B => { B.taper('metal', '#c8b070', 40, 56, 40, 14, 14, 0, 462, 10); B.cyl('metal', '#d8c480', 4, 7, 40, 0, 518, 10, 12); B.cone('metal', '#d8c480', 4, 26, 0, 558, 10, 12); B.add(new THREE.TorusGeometry(10, 2, 10, 32, TAU * .78), 'metal', '#e8c860', 0, 591, 10, 0, 0, 2.2); }, {grow: [462, 601]});
  }),
  pingan: tower(599, 55, P => {
    const at = y => { const k = 1 - .42 * Math.pow(y / 555, 1.6); return chamfer(34 * k, 9 * k); };
    base(P, 599, 40); body(P, at, 0, 555, {color: '#aabfce', every: 18});
    P('shell', 3, B => { for (let i = 0; i < 8; i++) tube(B, 'metal', '#e8ecef', arc(16, t => { const p = at(t * 555)[i]; return [p[0] * 1.02, t * 555, p[1] * 1.02]; }), 1.1); }, {grow: [0, 555]});
    P('extra', 2, B => { loft(B, 'steelglass', '#c8d8e4', at(555), 555, chamfer(2, .6), 592, {cap: true}); B.cyl('metal', '#dddddd', .6, 1.2, 10, 0, 589, 0, 8); }, {grow: [555, 599]});
  }),
  lotte: tower(555, 55, P => {
    const at = y => { const t = y / 500; return polar(a => 36 * (1 - .5 * Math.pow(t, 1.4)) / Math.pow(Math.pow(Math.abs(Math.cos(a)), 4) + Math.pow(Math.abs(Math.sin(a)), 4), .25), 40); };
    base(P, 555, 40); body(P, at, 0, 500, {color: '#c8d8d8', every: 30});
    P('extra', 2, B => { for (const s of [-1, 1]) { const rows = arc(8, t => { const y = 500 + 55 * t, p = at(500).filter(q => q[1] * s >= -.5).sort((a, b) => a[0] - b[0]); return p.map(([x, z]) => [x * (1 - t * .75), y, z * (1 - t * .45)]); }); for (let i = 0; i < 8; i++) for (let j = 0; j < rows[0].length - 1; j++) { B.quad('steelglass', '#d8e4e4', rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]); B.quad('steelglass', '#d8e4e4', rows[i][j + 1], rows[i][j], rows[i + 1][j], rows[i + 1][j + 1]); } } }, {grow: [500, 555]});
  }),
  wtc: tower(541.3, 55, P => {
    const A = 31.5, T = 23;
    const lo = [[A, 0], [A, -A], [0, -A], [-A, -A], [-A, 0], [-A, A], [0, A], [A, A]], hi = [[T * 1.41, 0], [T * .7, -T * .7], [0, -T * 1.41], [-T * .7, -T * .7], [-T * 1.41, 0], [-T * .7, T * .7], [0, T * 1.41], [T * .7, T * .7]];
    const at = y => { const t = Math.max(0, (y - 57) / 360); return lo.map(([x, z], i) => [lerp(x, hi[i][0], t), lerp(z, hi[i][1], t)]); };
    base(P, 541, 40);
    P('foundation', 0, B => box(B, 'concrete', '#c8c2b4', -A - 1, A + 1, -2, 1, -A - 1, A + 1));
    body(P, at, 57, 417, {color: '#9fc0dc', every: 45, n: 12});
    P('shell', 3, B => { box(B, 'metal', '#cfd8e0', -A - .3, A + .3, 1, 56, -A - .3, A + .3); for (let x = -A; x <= A; x += 3) for (const s of [-1, 1]) { B.box('metal', '#eef2f4', .6, 55, .6, x, 1, s * (A + .6)); B.box('metal', '#eef2f4', .6, 55, .6, s * (A + .6), 1, x); } }, {grow: [0, 57]});
    P('extra', 2, B => { ring(B, 'metal', '#dde4ea', circle(16, 24), 420, 1.2); B.cyl('metal', '#c8d0d8', 3, 4, 8, 0, 417, 0, 12); B.cyl('metal', '#e8ecf0', .7, 2, 116, 0, 425, 0, 8); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; B.beam('metal', '#9999aa', [Math.cos(a) * 16, 421, Math.sin(a) * 16], [0, 470, 0], .2, 4); } }, {grow: [417, 541]});
  }),
  taipei101: tower(508, 60, P => {
    const seg = (B, color, y0, w0, y1, w1) => loft(B, 'facade', color, chamfer(w0, w0 * .18), y0, chamfer(w1, w1 * .18), y1);
    const at = y => { if (y < 112) { const w = lerp(31, 23, y / 112); return chamfer(w, w * .18); } if (y < 385) { const t = ((y - 112) % 34.1) / 34.1, w = lerp(21.5, 26.5, t); return chamfer(w, w * .18); } return chamfer(15, 3); };
    base(P, 508, 40);
    P('structure', 1, B => { floors(B, at, 0, 440, 10); for (const [x, z] of [[-18, -18], [18, -18], [18, 18], [-18, 18]]) B.cyl('concrete', '#b8b0a0', 2.4, 3, 380, x, 0, z, 10); }, {grow: [0, 440]});
    P('shell', 3, B => { const skin = '#8fc4b8'; seg(B, skin, 0, 31, 112, 23); for (let i = 0; i < 8; i++) { const y = 112 + i * 34.1; seg(B, skin, y, 21.5, y + 34.1, 26.5); prism(B, 'metal', '#dfe8e4', chamfer(27.6, 5), y + 33.2, y + 34.6); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; B.add(new THREE.TorusGeometry(2.4, .7, 8, 16), 'metal', '#e8d8a0', Math.sin(a) * 27.8, y + 32, Math.cos(a) * 27.8, a); } } seg(B, skin, 385, 17, 420, 19); seg(B, skin, 420, 13, 440, 14); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; B.add(new THREE.TorusGeometry(7, 1.2, 8, 24), 'metal', '#e8d8a0', Math.sin(a) * 27, 100, Math.cos(a) * 27, a); } }, {grow: [0, 440]});
    P('extra', 2, B => { B.cyl('metal', '#c8d4d0', 4, 7, 22, 0, 440, 0, 12); B.cyl('metal', '#e8ecee', .5, 2.2, 46, 0, 462, 0, 8); B.ball('metal', '#e8b838', 2.75, 0, 390, 0, 1, 1, 1, 3); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; B.beam('metal', '#555555', [Math.cos(a) * 2.4, 390, Math.sin(a) * 2.4], [Math.cos(a) * 6, 402, Math.sin(a) * 6], .15, 5); } }, {grow: [380, 508]});
  }),
  swfc: tower(492, 55, P => {
    const at = y => { const t = Math.min(1, y / 492), c = 29 * Math.pow(t, 1.7) * .9; return rot([[-29 + c, 29], [29, 29], [29, -29 + c], [29 - c, -29], [-29, -29], [-29, 29 - c]], Math.PI / 4); };
    base(P, 492, 40); body(P, at, 0, 400, {color: '#9db8d0', every: 16});
    P('shell', 3, B => { const w = y => 40 * (1 - Math.pow(y / 492, 1.7) * .1), d = y => 29 * (1 - Math.pow(y / 492, 1.7) * .75); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = 400 + i * 9, b = a + 9, hole = y => 14 + (y - 400) * .16; const q = y => [[s * hole(y), y, d(y)], [s * w(y), y, 0], [s * hole(y), y, -d(y)]]; const L = q(a), H = q(b); for (let k = 0; k < 3; k++) { const m = (k + 1) % 3; B.quad('facade', '#9db8d0', L[k], L[m], H[m], H[k]); B.quad('facade', '#9db8d0', L[m], L[k], H[k], H[m]); } } box(B, 'facade', '#9db8d0', -37, 37, 472, 492, -8, 8); box(B, 'metal', '#dfe7ee', -26, 26, 470, 473, -5, 5); }, {grow: [400, 492]});
  }),
  lakhta: tower(462, 60, P => {
    const at = y => { const t = y / 420; return rot(polar(a => 30 * (1 - .78 * Math.pow(t, 1.3)) * (1 + .2 * Math.pow(Math.abs(Math.cos(2.5 * a)), .4)), 50), t * Math.PI / 2); };
    base(P, 462, 36); body(P, at, 0, 420, {color: '#c4dcea', every: 16, cols: 10, n: 26});
    P('extra', 2, B => { loft(B, 'steelglass', '#d8e8f2', at(420), 420, circle(.5, 50), 462); for (let k = 0; k < 5; k++) tube(B, 'metal', '#ffffff', arc(30, t => { const p = at(t * 420)[k * 10]; return [p[0] * 1.02, t * 420, p[1] * 1.02]; }), .5); }, {grow: [0, 462]});
  }),
  landmark81: tower(461, 60, P => {
    base(P, 461, 42, {core: 9, coreTop: 410});
    const hs = [[150, 215, 262, 215, 150], [215, 300, 345, 300, 215], [262, 345, 415, 345, 262], [215, 300, 345, 300, 215], [150, 215, 262, 215, 150]];
    P('structure', 1, B => { hs.forEach((row, i) => row.forEach((h, j) => { for (let y = 12; y < h; y += 12) B.box('concrete', '#d6d0c4', 10, .5, 10, (j - 2) * 11.4, y, (i - 2) * 11.4); })); }, {grow: [0, 415]});
    P('shell', 3, B => { hs.forEach((row, i) => row.forEach((h, j) => { B.box('facade', '#a4c6d8', 10.8, h, 10.8, (j - 2) * 11.4, 0, (i - 2) * 11.4); B.box('metal', '#e4ecf0', 11.2, 1.5, 11.2, (j - 2) * 11.4, h, (i - 2) * 11.4); })); }, {grow: [0, 415]});
    P('extra', 2, B => B.cyl('metal', '#e8ecee', .4, 3.5, 46, 0, 415, 0, 8), {grow: [415, 461]});
  }),
  exchange106: tower(454, 55, P => {
    const at = y => { const k = 1 - .16 * y / 430; return chamfer(32 * k, 6 * k); };
    base(P, 454, 40); body(P, at, 0, 400, {color: '#8fb4d4', every: 20});
    P('extra', 2, B => { const top = chamfer(22, 6), lo = at(400); loft(B, 'steelglass', '#e8f2ff', lo, 400, top, 454); for (let i = 0; i < 8; i++) B.beam('lamp', '#cfe4ff', [lo[i][0] * 1.02, 400, lo[i][1] * 1.02], [top[i][0] * 1.02, 454, top[i][1] * 1.02], .5); }, {grow: [400, 454]});
  }),
  willis: tower(442.1, 55, P => {
    base(P, 442, 40, {core: 0});
    const W = 22.9, hs = [[205, 368, 270], [442, 442, 368], [270, 368, 205]];
    P('structure', 1, B => hs.forEach((row, i) => row.forEach((h, j) => { const x = (j - 1) * W, z = (i - 1) * W; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.box('metal', '#3c4048', .8, h, .8, x + a * 10.6, 0, z + b * 10.6); for (let y = 8; y < h; y += 8) B.box('concrete', '#c8c2b4', W - 1.4, .4, W - 1.4, x, y, z); })), {grow: [0, 442]});
    P('shell', 3, B => hs.forEach((row, i) => row.forEach((h, j) => { const x = (j - 1) * W, z = (i - 1) * W; B.box('office', '#4a525e', W - .2, h, W - .2, x, 0, z); for (let k = -9.2; k <= 9.3; k += 4.6) for (const s of [-1, 1]) { B.box('metal', '#1c1e22', .35, h, .35, x + k, 0, z + s * W / 2); B.box('metal', '#1c1e22', .35, h, .35, x + s * W / 2, 0, z + k); } B.box('metal', '#22252a', W + .2, 4, W + .2, x, h - 4, z); })), {grow: [0, 442]});
    P('extra', 2, B => { for (const x of [-8, 8]) { B.cyl('paint', '#f0f0ee', .5, 1.6, 70, x, 442, 0, 8); B.cyl('paint', '#c8402a', .4, .4, 14, x, 512, 0, 8); } }, {grow: [442, 530]});
  }),
  empire: tower(381, 80, P => {
    const tiers = [[129, 57, 0, 26], [104, 52, 26, 84], [82, 46, 84, 108], [62, 40, 108, 268], [48, 34, 268, 290], [40, 30, 290, 320]];
    P('ground', 0, B => { land(B, 420, '#a8a49c'); skyline(B, {r0: 130, r1: 650, h: 110, n: 240, seed: 8}); box(B, 'asphalt', '#55585e', -420, 420, .05, .15, 36, 58); people(B, 0, .2, 45, 30, 50); });
    P('foundation', 0, B => { box(B, 'concrete', '#bdb7aa', -66, 66, -12, 0, -30, 30); for (let x = -54; x <= 54; x += 18) for (let z = -20; z <= 20; z += 20) box(B, 'concrete', '#a9a398', x - 2, x + 2, -26, -12, z - 2, z + 2); });
    P('structure', 1, B => { for (const [w, d, y0, y1] of tiers) { for (let x = -w / 2 + 2; x <= w / 2 - 2; x += 8) for (let z = -d / 2 + 2; z <= d / 2 - 2; z += 9) B.box('metal', '#8a4a32', .8, y1 - y0, .8, x, y0, z); for (let y = y0 + 4; y <= y1; y += 4) B.box('concrete', '#c8c0b0', w - 3, .3, d - 3, 0, y, 0); } }, {grow: [0, 320]});
    P('shell', 2, B => { for (const [w, d, y0, y1] of tiers) { B.box('office', '#cfc6b4', w, y1 - y0, d, 0, y0, 0); for (let x = -w / 2; x <= w / 2; x += 6.4) for (const s of [-1, 1]) B.box('ashlar', '#e4dcca', 1.6, y1 - y0 + 1.5, 1, x, y0, s * d / 2); for (let z = -d / 2; z <= d / 2; z += 6.4) for (const s of [-1, 1]) B.box('ashlar', '#e4dcca', 1, y1 - y0 + 1.5, 1.6, s * w / 2, y0, z); B.box('ashlar', '#d8cfbc', w + 1, 1.4, d + 1, 0, y1, 0); } }, {grow: [0, 320]});
    P('extra', 3, B => { B.box('metal', '#c8ccd0', 22, 16, 18, 0, 320, 0); B.taper('metal', '#d8dce0', 16, 30, 14, 10, 9, 0, 336, 0); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; B.taper('metal', '#b8c0c8', 2, 44, 6, .6, 1, Math.sin(a) * 8, 322, Math.cos(a) * 8, a); } B.cyl('metal', '#e0e4e8', 4, 5, 8, 0, 366, 0, 12); B.cone('metal', '#e8ecf0', 4, 7, 0, 374, 0, 12); B.cyl('metal', '#888888', .4, .9, 50, 0, 381, 0, 6); }, {grow: [320, 431]});
  }),
  skytree: tower(634, 60, P => {
    const at = y => { const t = Math.min(1, y / 320), r = lerp(36, 17, Math.min(1, y / 350)); return polar(a => r * lerp(1 + .32 * Math.cos(3 * a), 1, t), 36); };
    base(P, 634, 40, {core: 4, coreTop: 495});
    P('structure', 1, B => { const n = 18, step = 20; for (let i = 0; i < n; i++) tube(B, 'paint', '#e4eef4', arc(24, t => { const p = at(t * 450)[i * 2]; return [p[0], t * 450, p[1]]; }), .9); for (let y = 0; y < 450; y += step) { const y2 = Math.min(450, y + step), a = at(y), b = at(y2); ring(B, 'paint', '#dce8ee', a, y, .45); for (let i = 0; i < n; i++) { const j = (i * 2 + 2) % 36; B.beam('paint', '#e4eef4', [a[i * 2][0], y, a[i * 2][1]], [b[j][0], y2, b[j][1]], .35, 4); B.beam('paint', '#e4eef4', [a[j][0], y, a[j][1]], [b[i * 2][0], y2, b[i * 2][1]], .35, 4); } } }, {grow: [0, 450]});
    P('shell', 3, B => { for (const [y, h, r] of [[340, 24, 34], [440, 16, 26]]) { B.cyl('steelglass', '#bcd8ea', r, r * .78, h, 0, y, 0, 40); B.cyl('metal', '#f0f4f6', r + 1.5, r + 1.5, 2, 0, y + h, 0, 40); B.cyl('metal', '#f0f4f6', r * .7, r * .5, 6, 0, y - 6, 0, 32); } }, {grow: [330, 460]});
    P('extra', 2, B => { B.cyl('paint', '#e8f0f4', 6, 9, 46, 0, 450, 0, 12); B.cyl('paint', '#dce6ec', 3, 3.6, 90, 0, 496, 0, 10); for (let y = 510; y < 580; y += 14) B.cyl('metal', '#c8d4dc', 5, 5, 6, 0, y, 0, 12); B.cyl('metal', '#e8ecee', .6, 1.6, 48, 0, 586, 0, 8); }, {grow: [450, 634]});
  }),
  canton: tower(604, 60, P => {
    const bottom = i => [Math.cos(i / 24 * TAU) * 40, Math.sin(i / 24 * TAU) * 30], top = i => rot([[Math.cos(i / 24 * TAU) * 27, Math.sin(i / 24 * TAU) * 20]], .8)[0];
    const pt = (i, t) => { const a = bottom(i), b = top(i + 7); return [lerp(a[0], b[0], t), t * 454, lerp(a[1], b[1], t)]; };
    base(P, 604, 40, {core: 8, coreTop: 454});
    P('structure', 1, B => { for (let i = 0; i < 24; i++) B.beam('paint', '#e8e4ee', pt(i, 0), pt(i, 1), 1, 8); }, {grow: [0, 454]});
    P('shell', 2, B => { for (let k = 1; k <= 14; k++) { const t = k / 14, pts = Array.from({length: 24}, (_, i) => pt(i, t)); tube(B, 'lamp', ['#ff7aa0', '#ffb347', '#ffe66a', '#8ee07a', '#6ac8ff', '#b48cff'][k % 6], [...pts, pts[0]], .5); } }, {grow: [0, 454]});
    P('services', 2, B => { for (const [y0, y1] of [[0, 30], [110, 140], [210, 250], [334, 355], [405, 450]]) for (let y = y0; y <= y1; y += 7) { const t = y / 454; prism(B, 'facade', '#b8d4e4', Array.from({length: 24}, (_, i) => [pt(i, t)[0] * .72, pt(i, t)[2] * .72]).reverse(), y, y + 4); } B.add(new THREE.TorusGeometry(24, .6, 6, 48), 'metal', '#ffd257', 0, 455, 0, 0, Math.PI / 2 + .12); }, {grow: [0, 454]});
    P('extra', 3, B => { B.cyl('metal', '#c8ccd4', 4, 7, 60, 0, 454, 0, 10); B.cyl('metal', '#e8ecee', 1, 3, 90, 0, 514, 0, 8); }, {grow: [454, 604]});
  }),
  cn: tower(553.3, 60, P => {
    const fin = y => { const t = Math.min(1, y / 335), L = lerp(34, 11, Math.pow(t, .6)), W = lerp(6.5, 4, t); return polar(a => { let r = 8; for (let k = 0; k < 3; k++) { const d = a - (Math.PI / 2 + k * TAU / 3), c = Math.cos(d), s = Math.abs(Math.sin(d)); if (c > 0) r = Math.max(r, Math.min(L / Math.max(c, 1e-3), W / Math.max(s, 1e-3))); } return r; }, 90); };
    base(P, 553, 36, {core: 0});
    P('structure', 1, B => shaft(B, 'concrete', '#d4cfc4', fin, 0, 335, 20), {grow: [0, 335]});
    P('shell', 2, B => { B.cyl('metal', '#f0f0ee', 24, 12, 9, 0, 334, 0, 40); B.add(new THREE.TorusGeometry(23, 4, 12, 40), 'soft', '#f6f4ee', 0, 346, 0, 0, Math.PI / 2); B.cyl('steelglass', '#8ab0c8', 22, 22, 12, 0, 346, 0, 40); B.cyl('metal', '#d8d8d4', 12, 22, 8, 0, 358, 0, 40); }, {grow: [330, 368]});
    P('extra', 3, B => { B.cyl('concrete', '#d4cfc4', 5, 7, 82, 0, 364, 0, 12); B.cyl('steelglass', '#9ab8cc', 8, 7, 8, 0, 440, 0, 20); B.cyl('metal', '#e8e8e6', 1, 4, 105, 0, 448, 0, 8); }, {grow: [364, 553]});
  }),
  pearl: tower(468, 60, P => {
    base(P, 468, 45, {core: 0});
    P('structure', 1, B => { for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + .5, x = Math.cos(a) * 9, z = Math.sin(a) * 9; B.cyl('concrete', '#d8d4ce', 4.5, 4.5, 270, x, 0, z, 16); B.beam('concrete', '#d8d4ce', [Math.cos(a + 1) * 55, 0, Math.sin(a + 1) * 55], [Math.cos(a + 1) * 10, 92, Math.sin(a + 1) * 10], 3.6, 12); } B.cyl('concrete', '#d0ccc6', 6, 6, 80, 0, 270, 0, 16); }, {grow: [0, 350]});
    P('shell', 2, B => { B.ball('steelglass', '#d8507a', 25, 0, 93, 0, 1, 1, 1, 3); B.ball('steelglass', '#d8507a', 22.5, 0, 272, 0, 1, 1, 1, 3); B.ball('steelglass', '#d8507a', 7, 0, 342, 0, 1, 1, 1, 2); for (const y of [133, 164, 196, 228]) B.ball('steelglass', '#e88aa4', 6, 0, y, 0, 1, 1, 1, 2); for (const [y, r] of [[93, 25], [272, 22.5]]) ring(B, 'metal', '#eeeeee', circle(r + .4, 40), y, .7); }, {grow: [0, 350]});
    P('extra', 3, B => { B.cyl('metal', '#e8e4e4', 2, 3.5, 60, 0, 350, 0, 10); B.cyl('paint', '#c84a4a', .5, 1.4, 58, 0, 410, 0, 8); }, {grow: [350, 468]});
  }),
  kltower: tower(421, 60, P => {
    P('ground', 0, B => { land(B, 340, '#5f8040', 'grass'); for (let i = 0; i < 500; i++) { const a = i * 2.39996, r = 30 + Math.sqrt(i / 500) * 270; if (Math.abs(Math.cos(a) * r) < 30 && Math.sin(a) * r > 0 && Math.sin(a) * r < 80) continue; tree(B, Math.cos(a) * r, 0, Math.sin(a) * r, 1 + (i % 4) * .3, ['#3f6a30', '#4f7a3a', '#5a8844'][i % 3]); } skyline(B, {r0: 360, r1: 900, h: 110, n: 170}); box(B, 'cobble', '#c8beac', -28, 28, .05, .2, -28, 70); people(B, 0, .2, 45, 20, 18); });
    P('foundation', 0, B => B.cyl('concrete', '#bdb7aa', 26, 26, 6, 0, -8, 0, 24));
    P('structure', 1, B => { B.cyl('concrete', '#e0d8c8', 7, 12, 276, 0, 0, 0, 16); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; B.beam('concrete', '#d4cab8', [Math.cos(a) * 12, 0, Math.sin(a) * 12], [Math.cos(a) * 7.4, 276, Math.sin(a) * 7.4], .5, 6); } }, {grow: [0, 276]});
    P('shell', 2, B => { B.lathe('steelglass', '#e8d8b0', [[7.5, 0], [14, 6], [23, 18], [25, 28], [22, 36], [14, 42], [9, 46]], 0, 276, 0, 32); for (let k = 0; k < 32; k++) { const a = k / 32 * TAU, q = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; tube(B, 'metal', '#c8a050', [q(14.4, 282), q(23.4, 294), q(25.4, 304), q(22.4, 312)], .35, 4); } B.cyl('metal', '#c8b890', 7, 9, 13, 0, 322, 0, 20); }, {grow: [276, 335]});
    P('extra', 3, B => { for (let i = 0; i < 6; i++) B.cyl(i % 2 ? 'paint' : 'metal', i % 2 ? '#c8402a' : '#eeeeee', 2.2 - i * .3, 2.5 - i * .3, 14.3, 0, 335 + i * 14.3, 0, 10); }, {grow: [335, 421]});
  }),
  eiffel: tower(330, 80, P => {
    const W = y => y < 57 ? lerp(62, 36, y / 57) : y < 115 ? lerp(36, 21, (y - 57) / 58) : y < 200 ? lerp(21, 11, (y - 115) / 85) : lerp(11, 6, (y - 200) / 96);
    const T = y => y < 57 ? lerp(13, 9, y / 57) : y < 115 ? lerp(9, 7, (y - 57) / 58) : lerp(7, 3, Math.min(1, (y - 115) / 160));
    const C = '#8a6a4c';
    P('ground', 0, B => { land(B, 460, '#7a9a54', 'grass'); box(B, 'cobble', '#c8bca4', -60, 60, .02, .12, -420, 420); for (const s of [-1, 1]) for (let z = -400; z <= 400; z += 16) { tree(B, s * 72, 0, z, 1.3); tree(B, s * 90, 0, z, 1.1, '#5a8844'); } skyline(B, {r0: 470, r1: 900, h: 34, n: 260}); people(B, 0, .15, 130, 60, 45); });
    P('foundation', 0, B => { for (const a of [-1, 1]) for (const b of [-1, 1]) B.taper('ashlar', '#c8bca4', 34, 8, 34, 28, 28, a * 56, -5, b * 56); });
    P('structure', 1, B => {
      const ys = [0, 14, 28, 42, 57, 72, 86, 100, 115, 132, 149, 166, 183, 200, 216, 232, 248, 262, 276];
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const corner = (y, u, v) => [sx * (W(y) - u * T(y)), y, sz * (W(y) - v * T(y))]; const K = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (let i = 0; i < ys.length - 1; i++) { const a = ys[i], b = ys[i + 1]; for (let k = 0; k < 4; k++) { const [u, v] = K[k], [p, q] = K[(k + 1) % 4]; B.beam('paint', C, corner(a, u, v), corner(b, u, v), a < 115 ? 1.1 : .75, 6); B.beam('paint', C, corner(a, u, v), corner(b, p, q), .42, 4); B.beam('paint', C, corner(a, p, q), corner(b, u, v), .42, 4); B.beam('paint', C, corner(a, u, v), corner(a, p, q), .5, 4); } } }
      for (let i = 8; i < ys.length - 1; i++) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, y = ys[i], z = ys[i + 1]; const F = (h, s) => rot([[s * (W(h) - T(h)), W(h)]], a)[0]; const p = F(y, -1), q = F(y, 1), r = F(z, -1), t = F(z, 1); B.beam('paint', C, [p[0], y, p[1]], [t[0], z, t[1]], .3, 4); B.beam('paint', C, [q[0], y, q[1]], [r[0], z, r[1]], .3, 4); }
    }, {grow: [0, 276]});
    P('shell', 2, B => { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, P3 = (x, y, z) => { const q = rot([[x, z]], a)[0]; return [q[0], y, q[1]]; }; for (const [r, dy] of [[36, 0], [33, 3]]) tube(B, 'paint', '#9a7a58', arc(24, t => P3(Math.cos(t * Math.PI) * r, 6 + Math.sin(t * Math.PI) * (r + dy - 1), W(6 + Math.sin(t * Math.PI) * (r - 2)) - 1)), 1, 6); } for (const [y, h] of [[57, 4.5], [115, 3.5], [276, 4]]) { const w = W(y) + 1.5; for (const s of [-1, 1]) { B.box('paint', C, w * 2, h, 2.6, 0, y - 1, s * w); B.box('paint', C, 2.6, h, w * 2 - 2.6, s * w, y - 1, 0); } B.box('metal', '#6a5440', w * 2 - 4, .4, w * 2 - 4, 0, y, 0); B.box('glass', '#c8dce8', w * 1.2, 4, w * 1.2, 0, y + .4, 0); } }, {grow: [0, 282]});
    P('extra', 3, B => { B.box('paint', C, 10, 12, 10, 0, 280, 0); B.dome('paint', C, 6, 0, 292, 0, 1); B.cyl('metal', '#6a5a4a', .8, 1.6, 32, 0, 298, 0, 8); }, {grow: [276, 330]});
  }),
};
