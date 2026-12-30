/* Walk-in scenes: Daxing airport and the Troll A platform. */
import * as THREE from 'three';
import {stop, site, one, work} from './util.js';
import {worker, tourist, guide, CHAT, HELLO, inspector, surveyor, ringWalls, indoor} from './shared.js';
import {buildStructure} from '../lib/model.js';
import {TAU, ghost, innerTube, slab, ngon, rect, pane, rail, city, traffic, plane, ship, sea, mover, car, truck, built, spin, helicopter, crane} from '../lib/lib.js';
import {daxing, troll, DX, COLS, TR, legR} from '../structures/other.js';

export const daxingSite = site({
  title: daxing.name, when: ['出发大厅与停机坪', 'Departure hall and apron'],
  hour: 10.5, weather: ['clear', 'cloudy', 'rain', 'snow', 'fog'], fog: .0006, shadow: 60, limit: 640,
  ground: {mat: 'asphalt', color: '#9a9ea2', y: -.16, size: 8000}, surface: 'stone', deck: 'stone', env: {birds: false, city: true, wind: .15},
  spawn: [0, 140, 0], pitch: .16, lamps: [], floor: [], glow: [[0, 40, 0], [40, -20, 0], [-40, -20, 0], [0, -120, 0]],
  build({B, group, walk}) {
    const walls = walk.site.walls = [], R = DX.R - 1;
    const {root} = buildStructure(daxing, {walk: true, skip: p => p.k === 'foundation' || p.k === 'ground'});
    ghost(root); root.traverse(o => { if (o.isMesh) o.castShadow = false; }); group.add(root);
    slab(B, 'marble', '#e6e2d8', 240, 240, 0, .02, 0, .05, 60);
    for (const [x, z] of COLS) walls.push(...ringWalls(ngon(16, 4.2, x, z)));
    for (let j = 0; j < 48; j++) { const a = (j + .5) / 48 * TAU; if (DX.ARMS.some(t => Math.abs(Math.atan2(Math.sin(a - t), Math.cos(a - t))) < .22)) continue; const a0 = j / 48 * TAU, a1 = (j + 1) / 48 * TAU; if (Math.abs(a - Math.PI / 2) < .12) continue; walls.push([Math.cos(a0) * R, Math.sin(a0) * R, Math.cos(a1) * R, Math.sin(a1) * R, -.3, 4]); }
    /* check-in islands, flight boards, security gates and a viewing bridge */
    for (const x of [-48, -24, 24, 48]) { for (let z = 66; z <= 108; z += 6) { B.box('metal', '#d8dde2', 3, 1.05, 4.6, x, 0, z); B.box('lamp', '#9fd0ff', .1, .5, .9, x + 1.2, 1.3, z); } B.box('metal', '#2a3a5a', .4, 3, 1, x, 0, 112); B.box('lamp', '#ffd257', .42, .9, 2.4, x, 3, 112); }
    for (let x = -30; x <= 30; x += 6) { B.box('metal', '#8a929a', .5, 2.3, .7, x - 1, 0, 20); B.box('metal', '#8a929a', .5, 2.3, .7, x + 1, 0, 20); B.box('metal', '#8a929a', 2.5, .25, .7, x, 2.3, 20); B.box('lamp', '#7ae0a0', .4, .12, .1, x, 2.56, 20.4); }
    for (const [x, z] of [[-40, -40], [40, -40], [-16, -110], [16, -110]]) { for (let i = -3; i <= 3; i++) { B.box('cloth', '#3a5a8a', 1, .45, .8, x + i * 1.15, 0, z); B.box('cloth', '#3a5a8a', 1, .7, .18, x + i * 1.15, .45, z - .35); } for (const s of [-1, 1]) B.tree(x + s * 7, z, 3, '#5c9a4a'); }
    B.box('metal', '#1c2a44', 26, 4.4, .5, 0, 4, -62); for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) B.box('lamp', ['#ffd257', '#e8f0ff', '#7ae0a0'][(i + j) % 3], 4.6, .28, .06, -9 + i * 6, 4.5 + j * .6, -61.7); for (const x of [-12, 12]) B.cyl('metal', '#8a929a', .25, .25, 4, x, 0, -62, 8);
    /* mezzanine */
    slab(B, 'marble', '#d5cfc0', 44, 8, 0, 8, 132, .6); for (const x of [-20, 20]) B.cyl('metal', '#c9ced4', .4, .4, 7.4, x, 0, 135, 10);
    walls.push(...rail(B, group, rect(44, 8, 0, 132), 8, {h: 1.2, closed: true}));
    /* aircraft moving on the airfield */
    const taxi = plane(38, '#1f5fbf'); group.add(mover(taxi, [[-560, 0, -500], [560, 0, -500], [560, 0, -560], [-560, 0, -560]], 11, 0));
    const fly = plane(40); group.add(spin(fly, t => { const k = (t * .045) % 1, x = -900 + 1800 * k; fly.position.set(x, Math.max(0, x + 200) * .3, 560); fly.rotation.y = Math.PI / 2; fly.rotation.x = 0; fly.rotation.z = 0; })); walk.site.jet = fly;
    for (let i = 0; i < 6; i++) group.add(mover(truck(['#e0a828', '#2f6a9a'][i % 2]), [[-520, 0, -460], [520, 0, -460], [520, 0, -430], [-520, 0, -430]], 9, i * 390));
    B.cyl('concrete', '#d8d4cc', 6, 8, 66, 250, 0, 150, 20); B.cyl('glass', '#9fc4da', 11, 9, 8, 250, 66, 150, 20); B.cyl('metal', '#e8eaec', 12, 12, 1.5, 250, 74, 150, 20);
    city(group, {r0: 900, r1: 2400, n: 220, hMax: 60, seed: 41});
  },
  tick(walk) { const p = walk.pos; if (Math.hypot(p.x, p.z) < DX.R && p.y < 40) indoor(walk, {hemi: 2.3, fog: '#dcd8cc', density: .0008, sun: .5, sky: '#fff8ec', ground: '#b8a88a'}); const j = walk.site.jet, s = walk.sound; if (j && s.ctx && s.on && j.position.y < 180 && Math.abs(j.position.x - p.x) < 500 && Math.random() < .12) s.burst(160 + j.position.y, .5, 1.1, .25); },
  cine: {c: [0, 14, -40], r: 480, h: 300}, droneFloor: 0,
  things: [
    {p: [0, 126, 0], label: ['上观景夹层', 'Up to the viewing level'], to: [0, 131, 8], yaw: 0, pitch: .05},
    {p: [-6, 131, 8], label: ['下到大厅', 'Down to the hall'], to: [0, 122, 0], yaw: 0, pitch: .15},
  ],
  people: [
    {who: tourist, n: 8, at: [0, 80, 18]}, {who: tourist, n: 3, path: [[-12, 130], [-12, 40], [12, 40], [12, 130]]}, {who: tourist, n: 4, at: [0, 40, 14]}, {who: tourist, n: 4, at: [-38, -36, 8], act: 'idle'}, {who: worker, n: 2, at: [20, 14, 4], act: 'idle'}, {who: tourist, n: 3, at: [8, 132, 3], y: 8, act: 'idle'},
  ],
  guide: guide(), hello: HELLO, chat: [['屋顶像一只海星。', 'From above it looks like a starfish.'], ['阳光从柱子顶上照进来。', 'Daylight pours in at the columns.'], ...CHAT], visitor: one(tourist, {female: false}),
  stops: [
    stop(0, 135, [0, 30, -20], ['出发大厅', 'Departure hall'], ['超过70万平方米的航站楼，屋顶像海浪一样起伏。', 'A terminal of over 700,000 m² under a roof that rolls like waves.'], 0, 0),
    stop(20, 56, [COLS[1][0], 16, COLS[1][1]], ['C形柱', 'A C-shaped column'], ['抬头看：漏斗状的柱子从地面长到屋顶，开口处透光。', 'Look up: the funnel column grows into the roof and lets light in.'], 0, 0),
    stop(0, -20, [0, 40, -90], ['天窗与指廊', 'Skylights and piers'], ['沿着天窗的光带走向五条指廊。', 'Follow the ribbons of skylight out to the five piers.'], 0, 0),
    stop(0, 132, [0, 8, -60], ['观景夹层', 'Viewing level'], ['从高处看大厅布局（夹层为想象）。', 'See the hall from above (this level is imagined).'], 3, 8),
  ],
  roles: [inspector([[0, 100], [-40, 30], [40, -50]]), surveyor([[20, -10, 0], [-60, 20, 0], [0, -90, 0]])],
  real: ['面积、C形柱、钢屋盖和五条指廊来自公开资料。柜台、安检、夹层和飞机活动是想象布置。', 'Area, C columns, steel roof and five piers follow public sources. Counters, gates, mezzanine and aircraft movement are imagined.'],
});

const D = TR.DECK, BOT = -296, LEG = [-TR.L, -TR.L];
export const trollSite = site({
  title: troll.name, when: ['海面上32米的甲板与腿底舱室', 'The deck 32 m up and a chamber at the foot of a leg'],
  hour: 15, weather: ['clear', 'cloudy', 'rain', 'fog', 'snow'], fog: .0005, shadow: 60, limit: 130,
  ground: {none: true, y: -340}, surface: 'metal', deck: 'metal', env: {birds: true, wind: .45},
  spawn: [-18, 14, -.94, D], pitch: .34, lamps: [], floor: [], birds: [{n: 14, at: [0, 0], r: 90, h: 62, color: '#f4f4f0'}],
  glow: [[-40, -34, BOT], [-36, -40, BOT]],
  build({B, group, walk}) {
    const walls = walk.site.walls = [];
    const {root, parts} = buildStructure(troll, {walk: true, skip: p => p.museumOnly || p.k === 'ground'});
    for (const g of parts) if (!['shell'].includes(g.userData.part.k) && g.userData.part.info?.[0]?.[1] !== 'Derrick, flare boom and helideck') ghost(g);
    group.add(root);
    group.add(sea(9000, 9000, 0, '#1f4a5c', 0, 0, 1.4));
    walls.push(...rail(B, group, rect(110, 98, 0, 0), D, {h: 1.3, closed: true, glass: false, color: '#e8c43a'}));
    walls.push(...rail(B, group, ngon(8, 15.6, -40, 40), D + 25.4, {h: 1.1, closed: true, glass: false}));
    /* the chamber at the foot of the lift leg, and the inside of the leg above it */
    const [lx, lz] = LEG;
    innerTube(B, 'concrete', '#a8a498', 8.4, BOT + 300 + 10, lx, BOT + 3, lz, 32, 'y');
    slab(B, 'concrete', '#8a867c', 15, 15, lx, BOT, lz, .6); walls.push(...ringWalls(ngon(16, 7.6, lx, lz), BOT - .2, 4));
    for (let y = BOT + 14; y < D - 6; y += 14) { innerTube(B, 'concrete', y % 28 ? '#989488' : '#a8a498', 8.4, 13.6, lx, y + 7, lz, 24, 'y'); B.box('lamp', '#ffe2a0', .5, 1.2, .2, lx, y, lz - 8.2); B.box('lamp', '#ffe2a0', .5, 1.2, .2, lx, y, lz + 8.2); }
    for (let i = 0; i < 4; i++) B.cyl('paint', ['#d84a3a', '#e0a828', '#2f7fbf', '#3a9a5a'][i], .5, .5, 16, lx - 3 + i * 2, BOT, lz - 5.5, 10);
    for (const x of [-5.5, 5.5]) { B.box('metal', '#5a5e66', 1.6, 2.2, 1, lx + x, BOT, lz); B.box('lamp', '#7ae0a0', .9, .3, .1, lx + x, BOT + 1.6, lz + .52); }
    /* weather deck details, supply ship and helicopter */
    for (let i = 0; i < 16; i++) B.cyl('paint', i % 2 ? '#e0a828' : '#c23b2e', .55, .55, 1.3, -10 + (i % 8) * 1.3, D, 44 + Math.floor(i / 8) * 1.3, 12);
    for (const [x, z, a] of [[-48, 4, .5], [46, -10, 2.4]]) { const c = crane(22, 30, '#e8782a'); c.group.position.set(x, D, z); spin(c.top, t => { c.top.rotation.y = a + Math.sin(t * .15) * .8; }); group.add(c.group); }
    group.add(mover(ship(80, '#c8502a'), [[-700, 0, 190], [700, 0, 190], [700, 0, 420], [-700, 0, 420]], 6, 500));
    const h = helicopter(); group.add(spin(h, t => { const k = (Math.sin(t * .08) + 1) / 2; h.position.set(-40 - 260 * k, D + 26 + 90 * k, 40 + 180 * k); h.rotation.y = 2.2; }));
  },
  tick(walk) {
    if (walk.pos.y < -2) indoor(walk, {hemi: 1.6, sky: '#cfe8ff', ground: '#4a5a6a', fog: '#16323c', density: .006});
    const s = walk.sound; if (s.ctx && s.on && Math.random() < .03) s.burst(walk.pos.y > -2 ? 260 : 60, .5, 1.6, walk.pos.y > -2 ? .2 : .3);
  },
  cine: {c: [0, 20, 0], r: 280, h: 160}, droneFloor: 0,
  things: [
    {p: [-40, -31, D], label: ['乘腿内电梯下到海底（303米深）', 'Ride down the leg to the seabed (303 m deep)'], to: [-40, -40, BOT], yaw: 0, pitch: 0, ride: {at: [LEG[0], LEG[1]], yaw: 0, secs: 14, base: 0, note: ['真实电梯要9分多钟。高度是相对海面的米数。', 'The real lift takes over nine minutes. Height shown is relative to sea level.']}},
    {p: [-40, -36, BOT], label: ['回到甲板', 'Back to the deck'], to: [-40, -27, D], yaw: Math.PI, pitch: .1, ride: {at: [LEG[0], LEG[1]], yaw: 0, secs: 14}},
    {p: [-30, 26, D], label: ['上直升机坪', 'Up to the helideck'], to: [-40, 46, D + 25.4], yaw: 2.6, pitch: -.2, ride: {at: [-20, 50], yaw: 1.4, secs: 5, base: 0, note: ['高度是相对海面的米数。', 'Height above sea level.']}},
    {p: [-40, 40, D + 25.4], label: ['下到甲板', 'Down to the deck'], to: [-18, 14, D], yaw: 2.5, pitch: .1, ride: {at: [-20, 50], yaw: 1.4, secs: 5}},
  ],
  people: [{who: worker, n: 6, at: [-18, 16, 7], y: D}, {who: worker, n: 3, path: [[-20, 46], [40, 46], [40, 36], [-20, 36]], y: D}, {who: worker, n: 2, at: [-40, -40, 4], y: BOT, act: 'idle'}],
  guide: guide(false), hello: ['系好安全带！', 'Clip on!'], chat: [['风大的时候甲板上要扶好。', 'Hold the rail when the wind picks up.'], ['脚下的混凝土腿有三百米长。', 'The concrete legs below us are 300 m long.'], ...CHAT], visitor: one(worker, {female: false}),
  stops: [
    stop(-18, 14, [12, 120, -8], ['生产甲板', 'Production deck'], ['井架顶端离海底472米。', 'The derrick tip is 472 m above the seabed.'], 0, D),
    stop(-30, -40 + 10, [-40, 0, -40], ['电梯腿', 'The lift leg'], ['这条腿里有电梯和输气立管。', 'This leg holds the lift and the gas risers.'], 0, D),
    stop(20, 46, [120, 60, -50], ['火炬臂', 'Flare boom'], ['多余的气体在远离生活区处烧掉。', 'Surplus gas burns off far from the living quarters.'], 1, D),
    stop(-38, -40, [-46, BOT + 1, -40], ['海底舱室', 'Chamber at the seabed'], ['头顶是三百米海水。舱室布置是想象的。', '300 m of sea stands around you. The chamber layout is imagined.'], 3, BOT),
  ],
  roles: [inspector([[0, 22, D], [30, 46, D], [-28, 0, D]]), work(['焊接检验员', 'Weld inspector'], ['检查管线焊口。', 'Check the pipe welds.'], one(worker, {female: true}), ['焊口', 'Welds'], [[-16, 6, D], [0, 12.5, D], [16, 12.5, D]], ['检查', 'Check'], 'kneel', ['全部合格（模拟）。', 'All passed (simulated).'], 'knock')],
  real: ['总高、水深、混凝土腿、电梯时间和拖航年份来自公开资料。甲板布置和海底舱室是示意。', 'Height, water depth, legs, lift time and tow date follow public sources. Deck layout and seabed chamber are illustrative.'],
});
