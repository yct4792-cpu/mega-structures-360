/* Walk-in scenes: the three towers. */
import {stop, site, one} from './util.js';
import {worker, tourist, guide, CHAT, HELLO, inspector, surveyor, ringWalls} from './shared.js';
import {exterior} from '../lib/model.js';
import {prism, ngon, rect, pane, rail, city, road, traffic, sea, crane, excavator, helicopter, spin, built} from '../lib/lib.js';
import {burj, merdeka, klcc, wingPts, wingShape, DIR, merdekaRing, starPts, PX} from '../structures/towers.js';

/* a glazed entrance hall with lift doors, open toward the visitor (+z) */
function lobby(B, group, cz, walls) {
  B.box('marble', '#e8e2d4', 24, .12, 16, 0, -.1, cz);
  for (const x of [-11.5, -4, 4, 11.5]) for (const z of [cz - 7.6, cz + 7.6]) B.cyl('metal', '#c9ced4', .32, .32, 7.6, x, 0, z, 12);
  B.box('metal', '#e8eaec', 25, .7, 17, 0, 7.6, cz); B.box('lamp', '#fff2d0', 18, .08, 1, 0, 7.55, cz - 3); B.box('lamp', '#fff2d0', 18, .08, 1, 0, 7.55, cz + 3);
  B.box('marble', '#c9bfae', 24, 7.6, .6, 0, 0, cz - 8);
  for (const x of [-5, 0, 5]) { B.box('metal', '#8a9096', 2.6, 3.4, .2, x, 0, cz - 7.65); B.box('metal', '#b8bec4', 1.2, 3.1, .22, x - .62, 0, cz - 7.6); B.box('metal', '#b8bec4', 1.2, 3.1, .22, x + .62, 0, cz - 7.6); B.box('lamp', '#ffd27a', .8, .22, .1, x, 3.55, cz - 7.62); }
  for (const x of [-12, 12]) { group.add(pane(16, 7.4, x, 0, cz, Math.PI / 2)); walls.push([x, cz - 8, x, cz + 8, -.2, 3]); }
}
/* a viewing floor high up: slab, glass all round, ceiling ring of light */
function deck(B, group, walls, y, R, core, {roof = true, color = '#d8d2c4'} = {}) {
  prism(B, 'marble', color, ngon(32, R), y - .8, y);
  walls.push(...rail(B, group, ngon(24, R - .6), y, {h: 3.6, closed: true, step: 4}));
  if (core) B.cyl('marble', '#a89a84', core, core, 6, 0, y, 0, 16);
  if (roof) { for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; B.beam('metal', '#e8eaec', [Math.cos(a) * (core || 3), y + 5.4, Math.sin(a) * (core || 3)], [Math.cos(a) * (R - .6), y + 3.8, Math.sin(a) * (R - .6)], .12, 4); if (i % 3 === 0) B.box('lamp', '#fff2d0', .6, .08, .6, Math.cos(a) * R * .65, y + 4.5, Math.sin(a) * R * .65); } }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2; B.cyl('metal', '#3a4046', .12, .16, 1.1, Math.cos(a) * (R - 2.4), y, Math.sin(a) * (R - 2.4), 8); B.box('metal', '#3a4046', .6, .3, .4, Math.cos(a) * (R - 2.4), y + 1.1, Math.sin(a) * (R - 2.4), -a); }
}
function streets(B, group, extra, {half = 190, n = 26}) {
  const loop = [[-half, .1, -half], [half, .1, -half], [half, .1, half], [-half, .1, half]];
  for (let i = 0; i < 4; i++) { const a = loop[i], b = loop[(i + 1) % 4]; road(B, [a[0], a[2]], [b[0], b[2]], .02, 16); }
  traffic(extra, loop, n);
  for (let i = 0; i < 4; i++) for (let k = -half + 30; k < half; k += 45) { const [a, b] = [loop[i], loop[(i + 1) % 4]], t = (k + half) / (2 * half), x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, out = 1.06; B.cyl('metal', '#4a5058', .12, .18, 7, x * out, 0, z * out, 6); B.box('lamp', '#ffe2a0', .9, .3, .9, x * out, 7, z * out); }
}
const plaza = (B, w, d, z, color) => B.box('marble', color, w, .1, d, 0, -.12, z);
const LIFT_UP = ['乘观光梯上', 'Take the view lift to'];

export const burjSite = site({
  title: burj.name, when: ['地面广场、452米与555米观景层', 'Plaza, and viewing floors at 452 m and 555 m'],
  hour: 16.6, weather: ['clear', 'cloudy', 'sand', 'fog'], fog: .00009, shadow: 70, limit: 260,
  ground: {mat: 'sand', color: '#d9c49a', y: -.14, size: 9000}, surface: 'stone', deck: 'stone', env: {birds: true, city: true},
  spawn: [0, 150, 0], pitch: .62, lamps: [[-10, 132], [10, 132], [-24, 108], [24, 108]], glow: [[0, 96, 0], [0, 20, 452], [0, 12, 555]],
  floor: [], plants: [{k: 'palm', n: 26, area: [-44, 122, 14, 40]}, {k: 'palm', n: 26, area: [44, 122, 14, 40]}, {k: 'palm', n: 30, c: [0, 0], r0: 95, r1: 130}],
  walls: [],
  build({B, group, walk}) {
    const walls = walk.site.walls = [];
    exterior(burj, group, {gaps: [[450.8, 457.6], [553.8, 560.6]]});
    for (const w of [0, 1, 2]) { const q = wingShape(1, w); walls.push(...ringWalls(wingPts(DIR[w], q.L + .6, q.W + 1.2))); }
    plaza(B, 70, 90, 118, '#d8cdb8'); lobby(B, group, 96, walls);
    deck(B, group, walls, 452, 34, 8.5); deck(B, group, walls, 555, 19, 5.5);
    /* rest of the world */
    city(group, {r0: 300, r1: 2600, n: 520, hMax: 150, sand: true, keep: (x, z) => !(x < -60 && x > -420 && z > -40 && z < 260)});
    group.add(sea(240, 190, .06, '#2f8aa0', -200, 100, .5));
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; B.cyl('lamp', '#cfefff', .15, .5, 6 + 9 * Math.abs(Math.sin(i * 1.7)), -200 + Math.cos(a) * 55, 0, 100 + Math.sin(a) * 40, 6); }
    streets(B, group, group, {half: 215, n: 34});
    const h = helicopter(); group.add(spin(h, t => { h.position.set(Math.cos(t * .12) * 340, 390 + Math.sin(t * .3) * 20, Math.sin(t * .12) * 340); h.rotation.y = -t * .12; }));
  },
  cine: {c: [0, 360, 0], r: 900, h: 700}, droneFloor: 0,
  things: [
    {p: [0, 91, 0], label: [LIFT_UP[0] + '124层（452米）', LIFT_UP[1] + ' level 124 (452 m)'], to: [0, 22, 452], yaw: 0, pitch: -.16, ride: {at: [-52, 30], yaw: 2.09}},
    {p: [-7, 17, 452], label: ['再上148层（555米）', 'Up to level 148 (555 m)'], to: [0, 12, 555], yaw: 0, pitch: -.2, ride: {at: [-42, 24], yaw: 2.09, secs: 7}},
    {p: [0, 26, 452], label: ['乘梯回地面', 'Ride back down'], to: [0, 100, 0], yaw: 0, pitch: .5, ride: {at: [-52, 30], yaw: 2.09}},
    {p: [0, 14, 555], label: ['乘梯回地面', 'Ride back down'], to: [0, 100, 0], yaw: 0, pitch: .5, ride: {at: [-42, 24], yaw: 2.09}},
  ],
  people: [
    {who: tourist, n: 8, at: [0, 122, 20]}, {who: tourist, n: 3, path: [[-25, 140], [25, 140], [25, 112], [-25, 112]]}, {who: tourist, n: 3, at: [0, 95, 6], act: 'idle'},
    {who: tourist, n: 7, at: [8, 22, 8], y: 452, act: 'idle'}, {who: tourist, n: 3, at: [0, 13, 4], y: 555, act: 'idle'}, {who: worker, n: 3, at: [-40, 96, 8]},
  ],
  guide: guide(), hello: HELLO, chat: CHAT, visitor: one(tourist, {female: false}),
  stops: [
    stop(0, 140, [0, 300, 0], ['世界最高建筑', 'The tallest building'], ['抬头看：828米。三翼的平面像沙漠里的蜘蛛兰。', 'Look up: 828 m. The three-winged plan echoes a desert spider lily.'], 0, 0),
    stop(0, 99, [0, 3, 88], ['入口大厅与电梯', 'Entrance hall and lifts'], ['走到电梯门前按“乘观光梯”。真实的高速电梯每秒约10米。', 'Walk to the lift doors and press the lift button. The real lifts run at about 10 m/s.'], 1, 0),
    stop(0, 28, [-120, 300, 240], ['124层观景台', 'Level 124 deck'], ['离地452米。注意玻璃外的退台和远处的喷泉湖。', '452 m up. Notice the setbacks below and the fountain lake.'], 0, 452),
    stop(0, 15, [0, 420, 300], ['148层天空层', 'Level 148, Sky'], ['约555米。楼在强风中顶部可摆动约1.5米。', 'About 555 m. In strong wind the top can sway about 1.5 m.'], 0, 555),
  ],
  roles: [inspector([[0, 130], [30, 110], [-30, 110]]), surveyor([[20, 8, 452], [-20, 8, 452], [0, -24, 452]])],
  real: ['高度、楼层、观景台高度和桩基数字来自公开资料；外形是简化的，大厅、观光梯和周边城市是想象布置。', 'Heights, floors, deck levels and pile figures follow public sources. The shape is simplified; the hall, see-through lift and surrounding city are imagined.'],
});

export const merdekaSite = site({
  title: merdeka.name, when: ['地面广场与约500米观景层', 'Plaza and the viewing floor at about 500 m'],
  hour: 9.5, fog: .0001, shadow: 70, limit: 240,
  ground: {mat: 'grass', color: '#7e9a5c', y: -.14, size: 9000}, surface: 'stone', deck: 'stone', env: {birds: true, city: true},
  spawn: [0, 125, 0], pitch: .66, lamps: [[-10, 108], [10, 108]], glow: [[0, 62, 0], [0, 20, 500]],
  floor: [], plants: [{k: 'jungle', n: 40, c: [0, 0], r0: 75, r1: 150, keep: (x, z) => Math.abs(x) > 22 || z < 40}, {k: 'palm', n: 24, area: [-34, 92, 9, 30]}, {k: 'palm', n: 24, area: [34, 92, 9, 30]}],
  build({B, group, walk}) {
    const walls = walk.site.walls = [];
    exterior(merdeka, group, {gaps: [[498.6, 507]]});
    walls.push(...ringWalls(merdekaRing(1, 1.03)));
    plaza(B, 46, 90, 95, '#cfc4ae'); lobby(B, group, 62, walls);
    deck(B, group, walls, 500, 28, 12);
    city(group, {r0: 240, r1: 2400, n: 520, hMax: 130, seed: 11});
    /* the historic stadium next door, as a ring of seats */
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; B.box('concrete', '#d8d2c4', 9, 7, 3, -150 + Math.cos(a) * 52, 0, 40 + Math.sin(a) * 38, -a + Math.PI / 2); B.box('concrete', '#c0502c', 9, 1, 6, -150 + Math.cos(a) * 49, 3, 40 + Math.sin(a) * 36, -a + Math.PI / 2); }
    B.box('grass', '#5c8a3a', 62, .1, 44, -150, -.08, 40);
    streets(B, group, group, {half: 185, n: 30});
  },
  cine: {c: [0, 300, 0], r: 750, h: 600}, droneFloor: 0,
  things: [
    {p: [0, 57, 0], label: ['乘观光梯上116层（约500米）', 'Take the view lift to level 116 (about 500 m)'], to: [0, 20, 500], yaw: 0, pitch: -.18, ride: {at: [52, 34], yaw: -2.15}},
    {p: [0, 23, 500], label: ['乘梯回地面', 'Ride back down'], to: [0, 68, 0], yaw: 0, pitch: .6, ride: {at: [52, 34], yaw: -2.15}},
  ],
  people: [
    {who: tourist, n: 9, at: [0, 96, 18]}, {who: tourist, n: 2, path: [[-18, 112], [18, 112], [18, 76], [-18, 76]]}, {who: tourist, n: 3, at: [0, 60, 5], act: 'idle'},
    {who: tourist, n: 7, at: [0, 20, 6], y: 500, act: 'idle'}, {who: worker, n: 2, at: [-30, 60, 6]},
  ],
  guide: guide(false), hello: HELLO, chat: CHAT, visitor: one(tourist, {female: true}),
  stops: [
    stop(0, 112, [0, 260, 0], ['678.9米', '678.9 m'], ['世界第二高楼，2023年建成。钻石形切面会随天光变化。', 'The world’s second-tallest building, completed in 2023. Its facets change with the sky.'], 0, 0),
    stop(0, 66, [0, 3, 54], ['入口大厅', 'Entrance hall'], ['到电梯门前乘观光梯。', 'Go to the lift doors for the view lift.'], 3, 0),
    stop(0, 24, [200, 420, 200], ['116层观景', 'Level 116 view'], ['约500米高处俯瞰吉隆坡（城市为示意）。', 'Kuala Lumpur from about 500 m (the city shown is schematic).'], 1, 500),
  ],
  roles: [inspector([[0, 104], [22, 86], [-22, 86]]), surveyor([[20, 6, 500], [-20, 6, 500], [0, -22, 500]])],
  real: ['总高、楼层、尖塔和结构体系来自公开资料。观景层高度资料有500米与519米两种说法。外形、大厅、电梯和周边为简化或想象。', 'Height, floors, spire and structural system follow public sources; sources give the deck as either 500 m or 519 m. Shape, hall, lift and surroundings are simplified or imagined.'],
});

const TOWER_FLOOR = starPts(22.5);
export const klccSite = site({
  title: klcc.name, when: ['KLCC公园、41层天桥与86层', 'KLCC park, the level 41 sky bridge and level 86'],
  hour: 17.3, fog: .00012, shadow: 70, limit: 280,
  ground: {mat: 'grass', color: '#7f9c58', y: -.14, size: 9000}, surface: 'grass', deck: 'stone', env: {birds: true, city: true},
  spawn: [0, 150, 0], pitch: .5, lamps: [[-14, 126], [14, 126], [-30, 60], [30, 60]], glow: [[0, 0, 170], [-PX, 0, 170], [PX, 0, 170], [PX, 0, 370]],
  floor: [['flower', 160, 70, [.7, 1.1]]],
  plants: [{k: 'tree', n: 34, area: [-105, 110, 45, 70]}, {k: 'tree', n: 34, area: [105, 110, 45, 70]}, {k: 'palm', n: 30, area: [0, 46, 95, 9]}, {k: 'jungle', n: 30, c: [0, 0], r0: 120, r1: 175}],
  build({B, group, walk}) {
    const walls = walk.site.walls = [];
    exterior(klcc, group, {gaps: [[169.4, 178.8], [368, 374.6]]});
    for (const s of [-1, 1]) walls.push(...ringWalls(starPts(24.6, s * PX)), ...ringWalls(ngon(16, 12, s * PX, -30)));
    B.box('marble', '#d5c9b2', 24, .1, 150, 0, -.12, 80); B.box('marble', '#cabda4', 180, .1, 34, 0, -.12, 26);
    lobby(B, group, 34, walls);
    /* lake and fountains of the park */
    group.add(sea(96, 46, .05, '#2f7f96', -62, 104, .4), sea(96, 46, .05, '#2f7f96', 62, 104, .4));
    for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) B.cyl('lamp', '#d8f2ff', .1, .4, 3 + 6 * Math.abs(Math.sin(i * 1.3)), s * 62 + (i - 5.5) * 6.5, 0, 104 + Math.sin(i) * 6, 6); walls.push(...rail(B, group, rect(97, 47, s * 62, 104), 0, {h: .9, closed: true, glass: false, step: 5})); }
    /* sky bridge floor and its two walls */
    B.box('marble', '#cfc6b2', 62, .35, 6, 0, 169.7, 0);
    for (const z of [-2.95, 2.95]) { walls.push([-31, z, 31, z, 169.8, 3.4]); B.box('metal', '#8a929a', 60, .08, .08, 0, 171.15, z * .99); }
    for (let x = -28; x <= 28; x += 8) B.box('lamp', '#fff2d0', 1.6, .06, .5, x, 173.9, 0);
    /* a floor in each tower at bridge level, glazed all round except toward the bridge */
    for (const s of [-1, 1]) {
      prism(B, 'marble', '#d8cfba', starPts(23.4, s * PX), 169.2, 170.02);
      const open = ([x, z]) => -s * (x - s * PX) > 14 && Math.abs(z) < 4.2, ring = starPts(22.5, s * PX), i0 = ring.findIndex((p, i) => !open(p) && open(ring[(i + ring.length - 1) % ring.length]));
      const line = [...ring.slice(i0), ...ring.slice(0, i0)].filter(p => !open(p));
      walls.push(...rail(B, group, line, 170, {h: 3.6, step: 4}));
      walls.push([line[0][0], line[0][1], s * 31, line[0][1] > 0 ? 2.95 : -2.95, 169.8, 3.4], [line[line.length - 1][0], line[line.length - 1][1], s * 31, line[line.length - 1][1] > 0 ? 2.95 : -2.95, 169.8, 3.4]);
      B.box('marble', '#a89a80', 11, 6, 11, s * PX, 170, 0);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; B.box('lamp', '#fff2d0', 1.4, .08, 1.4, s * PX + Math.cos(a) * 12, 176.4, Math.sin(a) * 12); }
    }
    /* level 86, in the second tower */
    prism(B, 'marble', '#d8cfba', starPts(17.6, PX), 369.2, 370);
    walls.push(...rail(B, group, starPts(16.8, PX), 370, {h: 3.6, closed: true, step: 4}));
    B.box('marble', '#a89a80', 8, 4.4, 8, PX, 370, 0);
    city(group, {r0: 260, r1: 2400, n: 520, hMax: 140, seed: 23, keep: (x, z) => z < 60 || Math.abs(x) > 190});
    const loop = [[-190, .1, -90], [190, .1, -90], [190, .1, 190], [-190, .1, 190]];
    for (let i = 0; i < 4; i++) { const a = loop[i], b = loop[(i + 1) % 4]; road(B, [a[0], a[2]], [b[0], b[2]], .02, 14); }
    traffic(group, loop, 30);
    const c = crane(150, 45); c.group.position.set(-215, 0, -175); spin(c.top, t => { c.top.rotation.y = t * .1; }); group.add(c.group);
    const e = excavator(); e.position.set(-198, 0, -160); group.add(spin(e, () => {}));
  },
  cine: {c: [0, 210, 0], r: 520, h: 420}, droneFloor: 0,
  things: [
    {p: [0, 29, 0], label: ['乘观光梯到41层天桥（170米）', 'Take the view lift to the level 41 sky bridge (170 m)'], to: [-PX + 16, 6, 170], yaw: -Math.PI / 2, pitch: -.06, ride: {at: [0, 30], yaw: Math.PI, secs: 9}},
    {p: [PX - 13, 9, 170], label: ['再上86层（370米）', 'On up to level 86 (370 m)'], to: [PX, 11, 370], yaw: Math.PI / 2, pitch: -.2, ride: {at: [PX, 36], yaw: Math.PI, base: 0, secs: 8}},
    {p: [-PX + 13, 9, 170], label: ['乘梯回公园', 'Ride down to the park'], to: [0, 42, 0], yaw: 0, pitch: .5, ride: {at: [0, 30], yaw: Math.PI}},
    {p: [PX - 11, 6, 370], label: ['乘梯回公园', 'Ride down to the park'], to: [0, 42, 0], yaw: 0, pitch: .5, ride: {at: [PX, 30], yaw: Math.PI}},
  ],
  people: [
    {who: tourist, n: 9, at: [0, 130, 12]}, {who: tourist, n: 3, path: [[-8, 145], [8, 145], [8, 55], [-8, 55]]}, {who: tourist, n: 4, at: [30, 26, 12]},
    {who: tourist, n: 3, path: [[-26, -1.4], [26, -1.4], [26, 1.4], [-26, 1.4]], y: 170}, {who: tourist, n: 4, at: [-PX, 14, 4], y: 170, act: 'idle'}, {who: tourist, n: 4, at: [PX, 12.5, 3], y: 370, act: 'idle'},
  ],
  guide: guide(), hello: HELLO, chat: CHAT, visitor: one(tourist, {female: false}),
  stops: [
    stop(0, 140, [0, 200, 0], ['双峰塔', 'The twin towers'], ['451.9米，曾是世界最高建筑。八角星平面是它的标志。', '451.9 m, once the world’s tallest. The eight-pointed-star plan is its signature.'], 0, 0),
    stop(0, 40, [0, 170, 0], ['天桥下方', 'Under the sky bridge'], ['抬头看：两条斜腿从29层撑起天桥，两端能滑动。', 'Look up: two angled legs from level 29 carry the bridge, whose ends can slide.'], 0, 0),
    stop(0, 0, [60, 150, 140], ['走在天桥上', 'On the sky bridge'], ['离地170米、长58.4米，两层。可以从这头走到另一座塔。', '170 m up, 58.4 m long, two storeys. Walk across to the other tower.'], 0, 170),
    stop(PX - 10, 9, [PX - 200, 260, 120], ['86层观景', 'Level 86'], ['370米，可以看到另一座塔的尖塔和整个KLCC公园。', '370 m: see the other tower’s pinnacle and the whole park.'], 0, 370),
  ],
  roles: [inspector([[0, 120], [34, 60], [-34, 60]]), surveyor([[-20, 0, 170], [0, 0, 170], [20, 0, 170]])],
  real: ['高度、天桥、86层与桩基数字来自公开资料。立面与室内是简化的；大厅和观光梯是想象的（真实参观路线在楼内电梯）。', 'Heights, bridge, level 86 and foundation figures follow public sources. Skin and interiors are simplified; the hall and see-through lift are imagined (real visits use internal lifts).'],
});
