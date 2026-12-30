/* Walk-in scenes: the Channel Tunnel and Derinkuyu. */
import * as THREE from 'three';
import {stop, site, one, work, seek} from './util.js';
import {worker, tourist, guide, CHAT, inspector, surveyor, indoor, rumble} from './shared.js';
import {buildStructure} from '../lib/model.js';
import {TAU, ghost, innerTube, slab, built, train, mover, pane, rail, city, ngon} from '../lib/lib.js';
import {chunnel, derinkuyu, CT, ROOMS} from '../structures/other.js';

const Y = CT.Y, FL = Y - 1.47, CROSS = [-187.5, 187.5];
export const chunnelSite = site({
  title: chunnel.name, when: ['服务隧道、横通道与铁路隧道', 'Service tunnel, cross-passage and rail tunnel'],
  hour: 11, weather: ['clear'], fog: .004, shadow: 30, limit: 270,
  ground: {none: true, y: -70}, surface: 'stone', deck: 'stone', env: {birds: false, insects: false},
  spawn: [0, -150, Math.PI, FL], pitch: 0, lamps: [], floor: [], birds: [],
  glow: [[0, -200, FL], [0, -170, FL], [0, -130, FL], [0, -90, FL], [0, -40, FL], [0, 10, FL], [0, 70, FL], [0, 130, FL], [0, 188, FL], [0, 230, FL], [12.6, -188, FL], [-12.6, 188, FL], [12.6, -100, FL], [12.6, 0, FL], [12.6, 100, FL], [-12.6, 0, FL]],
  build({B, group, walk}) {
    const walls = walk.site.walls = [], H = CT.HALF, trains = walk.site.trains = [];
    const {root, parts} = buildStructure(chunnel, {walk: true, skip: p => p.k === 'ground' || p.id === 'svc' || p.id === 'railL' || p.id === 'railR' || p.museumOnly || p.info?.[0]?.[1] === 'The sea above' || p.info?.[0]?.[1] === 'Cross-passages'});
    ghost(root); group.add(root);
    root.traverse(o => { if (o.userData.update) o.traverse(c => { c.castShadow = false; }); });
    parts[parts.length - 1].children.forEach(c => c.userData.update && trains.push(c));
    /* linings seen from inside, with a gap where each cross-passage joins */
    for (const [x, r] of [[0, CT.SR], [-CT.X, CT.R], [CT.X, CT.R]]) {
      const cuts = [-H, ...CROSS.flatMap(z => [z - 1.6, z + 1.6]), H];
      for (let i = 0; i < cuts.length - 1; i++) {
        const z0 = cuts[i], z1 = cuts[i + 1], opening = i % 2 === 1, mid = (z0 + z1) / 2, len = z1 - z0;
        if (!opening) { innerTube(B, 'concrete', '#c6c0b2', r, len, x, Y, mid, 36); for (let z = z0 + 3; z < z1; z += 6) { const ring = new THREE.TorusGeometry(r - .03, .05, 4, 40); B.add(ring, 'metal', '#8a8478', x, Y, z); } continue; }
        /* leave the lower side facing the neighbour open */
        const lo = .14 * Math.PI, hi = .56 * Math.PI, gaps = x === 0 ? [[lo, hi], [TAU - hi, TAU - lo]] : x < 0 ? [[lo, hi]] : [[TAU - hi, TAU - lo]];
        let a = 0; for (const [g0, g1] of [...gaps, [TAU, TAU]]) { if (g0 > a) innerTube(B, 'concrete', '#c6c0b2', r, len, x, Y, mid, 24, 'z', a, g0); a = g1; }
      }
    }
    /* floors: service road, walkways and the passages between them, all on one level */
    slab(B, 'concrete', '#a8a498', 4, H * 2, 0, FL, 0, .4);
    for (const s of [-1, 1]) {
      slab(B, 'concrete', '#b8b4a8', 1.7, H * 2, s * (CT.X - 2.5), FL, 0, .4);
      const xa = s * 1.9, xb = s * (CT.X - 3.3);
      for (const zc of CROSS) {
        B.box('concrete', '#a8a498', Math.abs(xb - xa) + .4, .4, 2.6, (xa + xb) / 2, FL - .4, zc);
        for (const z of [zc - 1.55, zc + 1.55]) { B.box('concrete', '#d8c090', Math.abs(xb - xa), 2.9, .3, (xa + xb) / 2, FL, z); }
        B.box('concrete', '#cbb484', Math.abs(xb - xa), .3, 3.4, (xa + xb) / 2, FL + 2.9, zc);
        B.box('lamp', '#c8ffd8', 2.2, .06, .3, (xa + xb) / 2, FL + 2.84, zc);
        B.box('paint', '#2f8a5a', .1, .5, 1.2, s * (CT.X - 3.6), FL + 2.3, zc);
      }
      const cuts = [-H, ...CROSS.flatMap(z => [z - 1.4, z + 1.4]), H];
      for (let i = 0; i < cuts.length; i += 2) {
        walls.push([s * 1.75, cuts[i], s * 1.75, cuts[i + 1], FL - .2, 3], [s * (CT.X - 3.25), cuts[i], s * (CT.X - 3.25), cuts[i + 1], FL - .2, 3]);
        for (let z = cuts[i]; z < cuts[i + 1]; z += 3) B.box('paint', '#e0a828', .08, 1, .08, s * (CT.X - 1.72), FL, z);
        B.box('paint', '#e0a828', .08, .08, cuts[i + 1] - cuts[i], s * (CT.X - 1.72), FL + 1, (cuts[i] + cuts[i + 1]) / 2);
      }
      walls.push([s * (CT.X - 1.7), -H, s * (CT.X - 1.7), H, FL - .2, 2.4]);
    }
    /* cooling pipes and cables in the service tunnel, daylight at the far ends */
    for (const dx of [-2, -1.8]) B.cyl('paint', '#3a8ac0', .09, .09, H * 2, dx, Y + .9 - H, 0, 8, 0, Math.PI / 2);
    B.box('metal', '#3a3e44', .3, .12, H * 2, 1.9, Y + .9, 0);
    for (let z = -H + 8; z < H; z += 16) { B.box('lamp', '#fff0c8', .5, .08, 1.6, 0, Y + 2.25, z); B.box('paint', '#e8e4d8', .06, .5, 1.2, -2.15, FL + 1.6, z + 4); }
    for (const [x, r] of [[0, CT.SR], [-CT.X, CT.R], [CT.X, CT.R]]) for (const z of [-H, H]) if (!(x > 0 && z > 0)) B.cyl('lamp', '#e8e4d8', r, r, .2, x, Y - .1, z, 24, 0, Math.PI / 2);
    /* a cutterhead on show at the end of one bore */
    B.cyl('metal', '#6a7078', CT.R - .05, CT.R - .05, 1, CT.X, Y - .5, H + .6, 32, 0, Math.PI / 2);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; B.beam('paint', '#c23b2e', [CT.X, Y, H - .15], [CT.X + Math.cos(a) * (CT.R - .2), Y + Math.sin(a) * (CT.R - .2), H - .15], .22, 6); for (let k = 1; k < 4; k++) B.ball('metal', '#2f3338', .24, CT.X + Math.cos(a + .2) * CT.R * k / 4, Y + Math.sin(a + .2) * CT.R * k / 4, H - .1); }
  },
  tick(walk) { indoor(walk, {hemi: 1.9, fog: '#4a463e', density: .0042}); for (const t of walk.site.trains || []) rumble(walk, t, .18, .9, 110); },
  cine: {c: [0, Y, 0], r: 1.2, h: 2}, droneFloor: Y,
  things: [
    {p: [0, -187.5, FL], label: ['打开气密门，走横通道', 'Open the pressure door'], say: ['气密门打开了：这是通往铁路隧道的逃生通道，每375米一条。', 'Door open: an escape passage to the rail tunnels, one every 375 m.'], sound: 'knock'},
  ],
  people: [
    {who: worker, n: 4, path: [[-.9, -140], [-.9, 160], [.9, 160], [.9, -140]], y: FL}, {who: worker, n: 2, at: [0, -100, 1.4], y: FL, act: 'idle'},
    {who: worker, n: 2, at: [12.5, -40, .6], y: FL, act: 'idle'}, {who: tourist, n: 2, at: [0, 30, 1.2], y: FL, act: 'idle'},
  ],
  guide: guide(), hello: ['注意安全！', 'Stay safe!'], chat: [['列车经过时能感觉到气压变化。', 'You can feel the pressure change as a train passes.'], ...CHAT], visitor: one(tourist, {female: false}),
  stops: [
    stop(0, -150, [0, FL + 1.4, -100], ['服务隧道', 'Service tunnel'], ['直径4.8米，夹在两条铁路隧道之间，是安全避难处。', '4.8 m across, between the two rail tunnels: the safe refuge.'], 0, FL),
    stop(3, -187.5, [12, FL + 1.4, -187.5], ['横通道', 'Cross-passage'], ['走过去就到铁路隧道的人行道。', 'Walk through to the walkway of a rail tunnel.'], 0, FL),
    stop(12.5, -170, [15, Y, -100], ['铁路隧道', 'Rail tunnel'], ['7.6米隧道里列车从身边驶过（模拟；现实中游客不能进入）。', 'Trains pass in the 7.6 m bore (simulated: visitors are never allowed here in reality).'], 3, FL),
    stop(12.5, 238, [15, Y, 262], ['盾构机', 'Boring machine'], ['隧道尽头是盾构机刀盘（展示用）。', 'A cutterhead stands at the end of the bore, as an exhibit.'], 3, FL),
  ],
  roles: [inspector([[0, -100, FL], [0, 40, FL], [0, 150, FL]]), surveyor([[12.6, -120, FL], [12.6, -20, FL], [12.6, 80, FL]])],
  real: ['长度、直径、横通道间距来自公开资料。这里只做约500米，隧道里散步、列车速度和灯光是模拟的。', 'Lengths, diameters and spacing follow public sources. Only about 500 m is built; walking here, train speed and lighting are simulated.'],
});

/* ---------- Derinkuyu ---------- */
const TUFF = '#d0b084', WALL = '#c4a274';
/* stairs between two points, with walls and a sloped ceiling */
function flight(B, a, b, w = 2) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dz), n = Math.ceil(Math.abs(dy) / .25), ry = Math.atan2(dx, dz), run = len / n, nx = Math.cos(ry), nz = -Math.sin(ry);
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n, x = a[0] + dx * t, z = a[2] + dz * t, y = a[1] + dy * (i + (dy < 0 ? 1 : 0)) / n;
    B.box('tuff', TUFF, w + .7, .5, run + .06, x, y - .5, z, ry);
    for (const s of [-1, 1]) B.box('tuff', WALL, .35, 3.4, run + .06, x + s * nx * (w / 2 + .18), y - .4, z + s * nz * (w / 2 + .18), ry);
    if (i > 1 && i < n - 2) B.box('tuff', '#a88a62', w, .35, run + .06, x, y + 2.75, z, ry);
  }
}
/* a room with doorways cut in chosen walls: doors = {n: x, s: x, e: z, w: z} */
function room(B, [x, z, w, d, y, h], doors = {}, ceil = true) {
  slab(B, 'tuff', '#b89468', w + .9, d + .9, x, y, z, .6);
  const side = (len, at, cx, cz, along, door) => {
    const spans = door === undefined ? [[-len / 2, len / 2]] : [[-len / 2, door - at - 1.2], [door - at + 1.2, len / 2]];
    for (const [a, b] of spans) if (b - a > .1) along ? B.box('tuff', WALL, b - a, h, .5, cx + (a + b) / 2, y, cz) : B.box('tuff', WALL, .5, h, b - a, cx, y, cz + (a + b) / 2);
    if (door !== undefined) along ? B.box('tuff', WALL, 2.4, h - 2.5, .5, door, y + 2.5, cz) : B.box('tuff', WALL, .5, h - 2.5, 2.4, cx, y + 2.5, door);
  };
  side(w, x, x, z - d / 2 - .25, true, doors.n); side(w, x, x, z + d / 2 + .25, true, doors.s);
  side(d, z, x + w / 2 + .25, z, false, doors.e); side(d, z, x - w / 2 - .25, z, false, doors.w);
  if (ceil) B.box('tuff', '#b09068', w + .9, .5, d + .9, x, y + h, z);
}
/* a short level passage along x or z */
function passage(B, a, b, y) {
  const alongX = a[1] === b[1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, ry = alongX ? Math.PI / 2 : 0, nx = alongX ? 0 : 1, nz = alongX ? 1 : 0;
  B.box('tuff', TUFF, 2.4, .5, len + .2, cx, y - .5, cz, ry); B.box('tuff', '#a88a62', 2.4, .4, len - .6, cx, y + 2.6, cz, ry);
  for (const s of [-1, 1]) B.box('tuff', WALL, .4, 3, len - .5, cx + s * nx * 1.4, y, cz + s * nz * 1.4, ry);
}
const R = k => ROOMS.find(r => r[6] === k);
export const derinkuyuSite = site({
  title: derinkuyu.name, when: ['地面村庄与四层地下房间', 'The village above and four levels below'],
  hour: 11, weather: ['clear', 'cloudy', 'rain', 'snow'], fog: .002, shadow: 40, limit: 90, modern: false,
  ground: {none: true, y: -90}, surface: 'sand', deck: 'stone', env: {birds: true},
  spawn: [0, 30, 0, 0], pitch: -.05, floor: [], birds: [{n: 9, at: [0, 0], r: 50, h: 22}],
  lamps: [[-1.8, 19, 0], [1.8, 19, 0]],
  glow: [[0, 12, -5], [-4, 7, -8], [-18, 2, -8], [17, 0, -8], [-2, -24, -16], [-20, -26, -16], [20, -26, -16], [-3, 4, -26], [4, -2, -26], [-22, 2, -26], [38, 2, -36], [30, 2, -36], [38, -5, -36]],
  build({B, group, walk}) {
    const walls = walk.site.walls = [];
    /* the ground, with a slot left open for the entrance stair */
    for (const [x, z, w, d] of [[-41, 0, 79.6, 120], [41, 0, 79.6, 120], [0, -26.5, 2.8, 67], [0, 40, 2.8, 41.6]]) slab(B, 'sand', '#cdb48a', w, d, x, 0, z, 1.2);
    const r = walk.r;
    for (let i = 0; i < 34; i++) { const a = r() * TAU, d = r.range(34, 76), x = Math.cos(a) * d, z = Math.sin(a) * d, h = r.range(5, 13); if (Math.abs(x) < 6 && z > 0) continue; B.lathe('tuff', r.pick(['#e2caa0', '#d4b68a', '#ecd8b0']), [[h * .34, 0], [h * .24, h * .45], [h * .12, h * .8], [0, h]], x, 0, z, 9); if (r() < .6) B.cone('rock', '#8a7050', h * .16, h * .2, x, h * .86, z, 8); B.box('tuff', '#5a4630', 1, 1.8, .3, x * (1 - h * .34 / d), 0, z * (1 - h * .34 / d), -a + Math.PI / 2); }
    for (const [x, z, w, h] of [[-12, 22, 7, 3.4], [13, 24, 8, 4], [-16, 36, 9, 3], [15, 40, 6, 3.6]]) { B.box('tuff', '#d8c094', w, h, 6, x, 0, z); B.box('wood', '#6a4a2a', 1.3, 2.2, .2, x + (x < 0 ? w / 2 : -w / 2), 0, z, Math.PI / 2); }
    B.box('tuff', '#c8ac7c', 4.4, .6, .8, 0, 2.6, 18.2); for (const x of [-1.8, 1.8]) B.box('tuff', '#c8ac7c', .7, 2.6, .8, x, 0, 18.2);
    for (const x of [-1.55, 1.55]) walls.push([x, 9, x, 18, -.2, 1.2]);
    walls.push([-1.55, 9, 1.55, 9, -.2, 1.2]);
    /* stairs down */
    flight(B, [0, 0, 18], [0, -8, 9.2], 2);
    flight(B, [-4, -8, -1.6], [-4, -16, -19.6], 2);
    flight(B, [4, -16, -20.4], [4, -26, -5.4], 2);
    flight(B, [8.6, -26, 2], [27.4, -36, 2], 2);
    /* rooms */
    room(B, R('entry'), {s: 0, n: -4, w: 2, e: 2}); room(B, R('stable'), {e: 2}); room(B, R('press'), {w: 2});
    room(B, R('kitchen'), {s: -4, w: -26, e: -26}); room(B, R('store'), {e: -26}); room(B, R('school'), {w: -26});
    { const k = R('kitchen'); }
    room(B, R('living'), {n: 4, e: 2, w: 2}); room(B, R('family'), {e: 2});
    /* the cross-shaped church */
    for (const [x, z, w, d] of [[38, 2, 20, 9], [38, 2, 8, 22]]) slab(B, 'tuff', '#b89468', w + .9, d + .9, x, -36, z, .6);
    const out = [[28, 3.4], [28, 6.5], [34, 6.5], [34, 13], [42, 13], [42, 6.5], [48, 6.5], [48, -2.5], [42, -2.5], [42, -9], [34, -9], [34, -2.5], [28, -2.5], [28, .6]];
    for (let i = 0; i < out.length - 1; i++) { const [x0, z0] = out[i], [x1, z1] = out[i + 1]; B.box('tuff', WALL, Math.abs(x1 - x0) + .5, 4.4, Math.abs(z1 - z0) + .5, (x0 + x1) / 2, -36, (z0 + z1) / 2); }
    for (const [x, z, w, d] of [[38, 2, 20.5, 9.5], [38, -5.75, 8.5, 6], [38, 9.75, 8.5, 6]]) B.box('tuff', '#b09068', w, .5, d, x, -31.6, z);
    B.box('tuff', '#9a7a52', 2.6, 1.1, 1, 46, -36, 2, Math.PI / 2); for (const dz of [-.6, .6]) B.cyl('soft', '#f0e0c0', .05, .05, .5, 46, -34.9, 2 + dz, 6); B.box('lamp', '#ffc46a', .12, .2, .12, 46, -34.4, 1.4); B.box('lamp', '#ffc46a', .12, .2, .12, 46, -34.4, 2.6);
    /* side passages */
    passage(B, [-6, 2], [-11, 2], -8); passage(B, [6, 2], [11, 2], -8); passage(B, [-8, -26], [-14, -26], -16); passage(B, [8, -26], [14, -26], -16); passage(B, [-8, 2], [-16, 2], -26);
    /* things in the rooms */
    for (const [x, z, w, d, y, h, key] of ROOMS) {
      if (key === 'church2') continue;
      for (const dx of [-w / 2 + .5, w / 2 - .5]) { B.cyl('wood', '#5a4026', .05, .07, .5, x + dx, y + 1.7, z - d / 2 + .5, 6); B.box('lamp', '#ffb84a', .14, .24, .14, x + dx, y + 2.2, z - d / 2 + .5); }
      if (key === 'stable') { for (let i = -2; i <= 2; i++) B.box('wood', '#7a5a38', .18, 1.1, 3, x + i * 2.4, y, z - 3.4); B.pile('#d8c060', x + 4, y, z + 3, 20, .2, .9); }
      if (key === 'press') { B.cyl('tuff', '#a08058', 2, 2.2, .9, x + 2, y, z - 3, 16); B.cyl('plain', '#7a2a3a', 1.7, 1.7, .06, x + 2, y + .9, z - 3, 16); for (let i = 0; i < 4; i++) B.jar('#a8603a', x + 3.5, y, z + i - .5, 1.3); }
      if (key === 'kitchen') { for (let i = 0; i < 6; i++) B.jar('#a8603a', x - 6 + i * 1.3, y, z - 5, 1.6); B.cyl('rock', '#5a4a38', .9, 1, .8, x + 4, y, z - 3, 12); B.box('lamp', '#ff7a30', .7, .25, .7, x + 4, y + .8, z - 3); }
      if (key === 'store') for (let i = 0; i < 14; i++) B.jar(['#a8603a', '#b5774a'][i % 2], x - 4.5 + (i % 5) * 1.6, y, z - 3.6 + Math.floor(i / 5) * 1.6, 1.5);
      if (key === 'school') for (const dz of [-2, .5, 3]) { B.box('tuff', '#a88a62', 6, .5, .8, x, y, z + dz); }
      if (key === 'living' || key === 'family') { for (let i = 0; i < 3; i++) B.box('cloth', ['#8a3a3a', '#3a5a7a', '#8a7a3a'][i], 2, .12, .9, x - w / 2 + 2 + i * 2.6, y, z - d / 2 + 1.4); B.basket(x + 2, y, z + 2, '#c9a23f', 1.3); }
    }
    /* the air shaft beside the stair, seen through a grille */
    group.add(pane(3, 44, 11, -44, -8, 0, '#8ad0f0', .12));
    /* a stone disc that can be rolled across the church stair */
    const door = built(D => { D.cyl('rock', '#8a7a60', 1.3, 1.3, .5, 0, -.25, 0, 20, 0, Math.PI / 2); D.cyl('rock', '#4a3a28', .18, .18, .6, 0, -.3, 0, 8, 0, Math.PI / 2); }, {ghosted: true});
    door.position.set(9.6, -24.7, 4.6); group.add(door); walk.site.door = door;
  },
  tick(walk, dt) {
    if (walk.pos.y < -1.5) for (const l of walk.lights) { l.color.set('#ffd9ae'); l.intensity *= .45; }
    if (walk.pos.y < -1.5) indoor(walk, {hemi: 1.7, sky: '#ffe8cc', ground: '#8a7660', fog: '#3a3026', density: .005});
    const d = walk.site.door; if (d) { const tz = walk.site.shut ? 2 : 4.6, k = tz - d.position.z; if (Math.abs(k) > .01) { const step = Math.sign(k) * Math.min(Math.abs(k), dt * .8); d.position.z += step; d.rotation.x += step / 1.3; } }
  },
  cine: {c: [0, -6, 0], r: 62, h: 30}, droneFloor: -36,
  things: [
    {p: [7, 3.6, -26], label: ['滚动石门', 'Roll the stone door'], do(walk) { walk.site.shut = !walk.site.shut; }, say: ['巨大的石盘从里面滚过通道。敌人从外面很难推开。', 'The great stone disc rolls across the passage from inside. It is very hard to move from outside.'], sound: 'gong'},
    {p: [0, 16.5, 0], label: ['快速下到教堂层', 'Go straight down to the church'], to: [32, 2, -36], yaw: -Math.PI / 2, pitch: 0},
    {p: [32, 2, -36], label: ['快速回到地面', 'Go straight back up'], to: [0, 24, 0], yaw: 0, pitch: 0},
  ],
  people: [
    {who: tourist, n: 4, at: [-4, 27, 5], y: 0}, {who: tourist, n: 3, at: [2, 3, 3.5], y: -8, act: 'idle'}, {who: tourist, n: 3, at: [0, -26, 4], y: -16}, {who: tourist, n: 4, at: [-2, 3, 5], y: -26}, {who: tourist, n: 2, at: [38, 2, 3], y: -36, act: 'idle'},
  ],
  animals: [{k: 'donkey', n: 1, at: [-20, 4, 2], y: -8, still: true}, {k: 'goat', n: 3, at: [-16, 3, 2.5], y: -8}],
  guide: {who: one(tourist, {female: true, hat: 'straw'}), name: ['向导小结（虚构）', 'Jie the guide (imagined)']}, hello: ['欢迎！小心头。', 'Welcome! Mind your head.'], chat: [['下面冬暖夏凉。', 'It stays mild down here all year.'], ['通风井让每一层都有新鲜空气。', 'The shafts bring air to every level.'], ['石门只能从里面关。', 'The stone door closes from inside.']], visitor: one(tourist, {female: false}),
  stops: [
    stop(0, 22, [0, -2, 12], ['不起眼的入口', 'A modest entrance'], ['1963年，一位居民敲开地下室墙壁后重新发现了地下城。沿台阶走下去。', 'It was rediscovered in 1963 when a resident broke through a basement wall. Walk down the steps.'], 0, 0),
    stop(0, 4, [-12, -7, 2], ['第一层：马厩与酒榨', 'Level one: stables and press'], ['左边是马厩，右边是酒榨房。', 'Stables to one side, a wine press to the other.'], 1, -8),
    stop(0, -26, [-6, -15, -32], ['第二层：厨房与储藏', 'Level two: kitchen and stores'], ['陶罐存放粮食、油和酒。', 'Jars held grain, oil and wine.'], 1, -16),
    stop(0, 2, [8, -25, 2], ['第三层：居住与石门', 'Level three: homes and the stone door'], ['东侧通道可以用石门封住。', 'A rolling stone can seal the eastern passage.'], 1, -26),
    stop(34, 2, [46, -35, 2], ['深处的十字教堂', 'The cross-shaped church'], ['真实地下城深约85米；这里压缩成四层。', 'The real city reaches about 85 m; here it is squeezed into four levels.'], 3, -36),
  ],
  roles: [inspector([[0, 3, -8], [0, -26, -16], [0, 2, -26]], ['三层都检查过了！', 'All three levels checked!']), seek(['取水人', 'Water carrier'], ['走到厨房、居住层和教堂。', 'Visit the kitchen, the homes and the church.'], one(tourist, {female: true}), ['到达', 'Visited'], [[3, -28, -16], [-3, 4, -26], [40, 2, -36]], ['全城都走遍了！', 'You have crossed the whole city!'])],
  real: ['深度、石门、通风井、重新发现年份来自公开资料。房间布局、陈设和人物是示意与想象，深度压缩了。', 'Depth, stone doors, shafts and rediscovery follow public sources. The layout, furnishings and people are illustrative, and the depth is compressed.'],
});
