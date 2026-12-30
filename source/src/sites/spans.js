/* Walk-in scenes: Golden Gate Bridge and Three Gorges Dam. */
import * as THREE from 'three';
import {stop, site, one, work} from './util.js';
import {worker, tourist, guide, CHAT, HELLO, inspector, surveyor, ringWalls, indoor, rumble} from './shared.js';
import {buildStructure} from '../lib/model.js';
import {ghost, slab, ngon, rect, pane, rail, city, traffic, ship, sea, mover, car, truck, built, spin, helicopter} from '../lib/lib.js';
import {ggb, gorges, GG, TG, UNITS, jets} from '../structures/bridgedam.js';

export const ggbSite = site({
  title: ggb.name, when: ['75米高的桥面与227米塔顶', 'The deck 75 m up, and the 227 m tower top'],
  hour: 16.8, weather: ['clear', 'fog', 'cloudy', 'rain'], fog: .00022, shadow: 60, limit: 1420,
  ground: {none: true, y: -40}, surface: 'metal', deck: 'stone', env: {birds: true, city: true, wind: .3},
  spawn: [566, 11.6, Math.PI / 2, 75], pitch: .2, lamps: [], floor: [],
  build({B, group, walk}) {
    const walls = walk.site.walls = [];
    const {root, parts} = buildStructure(ggb, {walk: true, skip: p => p.museumOnly || p.k === 'ground'});
    for (const g of parts) if (g.userData.part.id !== 'road') ghost(g);
    group.add(root);
    for (const z of [-13.75, 13.75, -9.6, 9.6]) walls.push([-GG.HALF, z, GG.HALF, z, GG.DECK - .2, 2.6]);
    for (const z of [-9.6, 9.6]) { B.box('paint', GG.RED, GG.HALF * 2, .14, .18, 0, GG.DECK + 1, z); for (let x = -GG.HALF + 3; x < GG.HALF; x += 6) B.box('paint', GG.RED, .14, 1, .14, x, GG.DECK, z); }
    for (const x of [-GG.T, GG.T]) for (const s of [-1, 1]) walls.push(...ringWalls(rect(10.6, 7.8, x, s * 16.2), GG.DECK - .2, 3));
    walls.push([-GG.HALF, -14, -GG.HALF, 14, GG.DECK - .2, 3], [GG.HALF, -14, GG.HALF, 14, GG.DECK - .2, 3]);
    /* platform on top of the south tower */
    B.box('metal', '#b8442c', 11, .5, 36, GG.T, 231.4, 0); walls.push(...rail(B, group, rect(10.4, 35.4, GG.T, 0), 231.9, {h: 1.3, closed: true, glass: false, step: 3}));
    /* headlands, the city, the strait and ships */
    const land = built(L => {
      for (const s of [-1, 1]) {
        L.taper('grass', s > 0 ? '#8a9a62' : '#7a8c52', 1500, 114, 1300, 1150, 950, s * 2140, -40, 0);
        for (let i = 0; i < 9; i++) L.cone('grass', ['#6f8448', '#8a9458'][i % 2], 170 + i * 14, 70 + (i * 47) % 140, s * (1500 + (i * 137) % 800), 60, (i % 2 ? 1 : -1) * (170 + (i * 89) % 420), 7);
      }
    }, {ghosted: true});
    group.add(land);
    city(group, {r0: 1600, r1: 2700, n: 420, hMax: 100, seed: 31, y: 74, keep: (x, z) => x > 1560 && Math.abs(z) > 40});
    group.add(sea(12000, 12000, 0, '#2c6478'));
    traffic(group, [[-GG.HALF, 75.12, -6], [GG.HALF, 75.12, -6], [GG.HALF, 75.12, -3], [-GG.HALF, 75.12, -3]], 34, 17, 4);
    traffic(group, [[GG.HALF, 75.12, 6], [-GG.HALF, 75.12, 6], [-GG.HALF, 75.12, 3], [GG.HALF, 75.12, 3]], 34, 17, 9);
    for (const [x, dir, off] of [[-180, 1, 0], [260, -1, 900]]) { const sh = ship(130, dir > 0 ? '#a8392f' : '#2f4a6a'); group.add(mover(sh, [[x, 2, -1400 * dir], [x, 2, 1400 * dir]], 9, off)); }
    const h = helicopter('#f2f0ea'); group.add(spin(h, t => { h.position.set(Math.cos(t * .1) * 900, 300, Math.sin(t * .1) * 500); h.rotation.y = -t * .1; }));
  },
  tick(walk) { const s = walk.sound; if (s.ctx && walk.pos.y < 120 && Math.random() < .02 && s.on) s.burst(180 + Math.random() * 200, .6, .7, .12); if (s.ctx && Math.random() < .0008 && s.on) s.horn(walk.pos.x + 200, 20, 300); },
  cine: {c: [0, 110, 0], r: 1100, h: 450}, droneFloor: 0,
  things: [
    {p: [628, 11.6, 75], label: ['乘塔内电梯到塔顶（227米）', 'Ride up to the tower top (227 m)'], to: [640, 0, 231.9], yaw: Math.PI / 2, pitch: -.3, ride: {at: [652, 24], yaw: 1.2, secs: 9, base: 0, note: ['真实桥塔里只有很小的检修电梯，不对游客开放；这里是想象的观光梯。', 'The real towers have only a tiny service lift, closed to visitors. This view lift is imagined.']}},
    {p: [640, 6, 231.9], label: ['回到桥面', 'Back to the deck'], to: [625, 11.6, 75], yaw: Math.PI / 2, pitch: .2, ride: {at: [652, 24], yaw: 1.2, secs: 9}},
  ],
  people: [
    {who: tourist, n: 6, path: [[560, 11.2], [380, 11.2], [380, 12.2], [560, 12.2]], y: 75}, {who: tourist, n: 6, at: [540, 11.5, 2], y: 75}, {who: tourist, n: 3, path: [[-60, -11.6], [120, -11.6]], y: 75},
    {who: worker, n: 3, at: [600, 11.5, 2], y: 75, act: 'idle'}, {who: worker, n: 2, at: [640, -6, 2], y: 231.9, act: 'idle'},
  ],
  guide: guide(), hello: HELLO, chat: [['今天雾来得快。', 'The fog is coming in fast.'], ['脚下的桥面在风里会轻轻移动。', 'The deck moves a little in the wind.'], ...CHAT], visitor: one(tourist, {female: true}),
  stops: [
    stop(566, 11.6, [640, 200, 0], ['南塔下', 'Under the south tower'], ['钢塔高出水面227米。抬头看主缆怎样越过塔顶。', 'The steel tower stands 227 m above the water. See the cables pass over the top.'], 0, 75),
    stop(120, 11.6, [0, 90, -10], ['跨中', 'Mid-span'], ['主缆在这里几乎贴近桥面。主跨1280米。', 'Here the cables dip almost to the road. The main span is 1,280 m.'], 0, 75),
    stop(-640, 11.6, [-640, 200, 0], ['北塔', 'North tower'], ['两端的锚碇各重约6万吨，拉住主缆。', 'An anchorage of about 60,000 tons at each end holds the cables.'], 0, 75),
    stop(640, 12, [-200, 60, 0], ['塔顶俯瞰', 'From the tower top'], ['沿主缆看向另一座塔。', 'Look along the cables to the other tower.'], 3, 231.9),
  ],
  roles: [inspector([[600, 11.6, 75], [500, 11.6, 75], [420, 11.6, 75]]), work(['油漆维护工', 'Bridge painter'], ['给护栏补上“国际橙”。', 'Touch up the International Orange.'], one(worker, {female: false}), ['补漆', 'Patches'], [[540, 12.8, 75], [520, 12.8, 75], [500, 12.8, 75]], ['刷漆', 'Paint'], 'sweep', ['护栏焕然一新！', 'Good as new!'], 'knock')],
  real: ['跨度、塔高、主缆数据来自大桥管理局公开资料。塔顶平台和观光梯是想象的；两岸地形和城市只是示意。', 'Span, tower and cable figures follow the bridge district’s published data. The tower-top platform and view lift are imagined; shores and city are schematic.'],
});

const HX = 290;
export const gorgesSite = site({
  title: gorges.name, when: ['181米高的坝顶与发电机厅', 'The crest and the generator hall'],
  hour: 10.5, fog: .00018, shadow: 60, limit: 1180,
  ground: {none: true, y: -60}, surface: 'stone', deck: 'stone', env: {birds: true, wind: .2},
  spawn: [258, 37, 1.15, 181], pitch: -.2, lamps: [], glow: [[285, 142, 72], [330, 142, 72], [430, 142, 72], [560, 142, 72]], floor: [],
  build({B, group, walk}) {
    const walls = walk.site.walls = [];
    const {root} = buildStructure(gorges, {walk: true}); ghost(root); group.add(root); jets(group);
    group.add(sea(5000, 2600, TG.UP + .4, '#2f7088', 0, -1300, .5));
    slab(B, 'asphalt', '#6a6e74', TG.HALF * 2, 40, 0, TG.H + .08, 20, .5);
    for (const z of [.7, 39.3]) walls.push([-TG.HALF, z, TG.HALF, z, TG.H - .2, 3]);
    B.box('concrete', '#d4cec0', TG.HALF * 2, 1.15, .6, 0, TG.H, .7);
    for (const y of [.6, 1.15]) B.box('metal', '#c9d2d8', TG.HALF * 2, .08, .12, 0, TG.H + y, 39.3); for (let x = -TG.HALF + 2; x < TG.HALF; x += 4) B.box('metal', '#c9d2d8', .1, 1.15, .1, x, TG.H, 39.3);
    walls.push([-1150, 0, -1150, 40, TG.H - .2, 3], [1150, 0, 1150, 40, TG.H - .2, 3]);
    for (let x = -900; x < 900; x += 190) { B.box('paint', '#e0a828', 12, 9, 7, x, TG.H, 8); B.box('paint', '#c8902a', 16, 2, 9, x, TG.H + 9, 8); }
    /* the generator hall floor, with the machine tops standing on it */
    const x0 = 262, x1 = 790;
    slab(B, 'marble', '#d9d4c8', x1 - x0, 45, (x0 + x1) / 2, 72, 142, .5);
    walls.push([x0, 120, x1, 120, 71.8, 4], [x0, 164, x1, 164, 71.8, 4], [x0, 120, x0, 164, 71.8, 4], [x1, 120, x1, 164, 71.8, 4]);
    for (const x of UNITS.filter(u => u > 0)) { walls.push(...ringWalls(ngon(20, 11.6, x, 140), 71.8, 3)); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; B.box('paint', '#e8c43a', 3.4, .12, .5, x + Math.cos(a) * 12.2, 72, 140 + Math.sin(a) * 12.2, -a + Math.PI / 2); } }
    for (let x = x0 + 8; x < x1; x += 20) for (const z of [128, 154]) B.box('lamp', '#fff4dc', 7, .25, 1, x, 85.4, z);
    const beam = built(C => { C.box('paint', '#e0a828', 4, 3, 46, 0, 80.5, 142); C.box('metal', '#333', .2, 5, .2, 0, 75.8, 130); C.box('paint', '#c8502a', 2, 1, 2, 0, 75, 130); }, {ghosted: true}); group.add(mover(beam, [[x0 + 12, 0, 0], [x1 - 12, 0, 0]], 3, 0)); beam.userData.update = t => { beam.position.x = x0 + 12 + (x1 - x0 - 24) * (.5 - .5 * Math.cos(t * .05)); };
    group.add(mover(ship(95), [[1270, 174, -900], [1270, 174, -340]], 4, 0));
    group.add(mover(ship(80, '#2f4a6a'), [[-500, TG.UP + 1, -500], [600, TG.UP + 1, -420], [600, TG.UP + 1, -700], [-500, TG.UP + 1, -700]], 6, 0));
    for (let i = 0; i < 5; i++) group.add(mover(i % 2 ? truck('#c8502a') : car('#2f6f9f'), [[-1100, TG.H + .1, 27], [1100, TG.H + .1, 27], [1100, TG.H + .1, 33], [-1100, TG.H + .1, 33]], 12, i * 870));
  },
  tick(walk) {
    const p = walk.pos; if (p.y < 110 && p.z > 116) indoor(walk, {hemi: 2.1, fog: '#c9c4b8', density: .002, sun: .2});
    const s = walk.sound; if (s.ctx && s.on && Math.random() < .03) { if (p.y < 110) s.burst(70, .6, .9, .25); else if (Math.abs(p.x) < 420) s.burst(500, .3, 1.2, .1); }
  },
  cine: {c: [0, 100, 90], r: 1000, h: 420}, droneFloor: 60,
  things: [
    {p: [285, 36, 181], label: ['下到发电机厅', 'Down to the generator hall'], to: [HX + 6, 159, 72], yaw: -Math.PI / 2, pitch: .04, ride: {at: [270, 182], yaw: Math.PI / 2, secs: 8, note: ['坝内真实电梯是封闭的；这里沿下游面下降让你看清大坝有多高。', 'Real lifts run inside the dam. This one rides down the downstream face so you can see its height.']}},
    {p: [HX + 2, 160, 72], label: ['回到坝顶', 'Back to the crest'], to: [285, 30, 181], yaw: 2.45, pitch: -.1, ride: {at: [270, 182], yaw: Math.PI / 2, secs: 8}},
  ],
  people: [
    {who: tourist, n: 8, at: [250, 30, 8], y: 181}, {who: tourist, n: 3, path: [[260, 36], [120, 36]], y: 181}, {who: worker, n: 4, at: [320, 34, 6], y: 181},
    {who: worker, n: 6, at: [320, 158, 4], y: 72}, {who: worker, n: 3, path: [[300, 160], [480, 160]], y: 72},
  ],
  guide: guide(false), hello: HELLO, chat: [['下游水雾好大！', 'What a spray downstream!'], ['每台主机组有700兆瓦。', 'Each main unit gives 700 MW.'], ...CHAT], visitor: one(tourist, {female: true}),
  stops: [
    stop(246, 36, [0, 70, 160], ['泄洪坝段', 'By the spillway'], ['看深孔喷出的水舌冲向下游。坝顶海拔185米。', 'Watch water leap from the deep outlets. The crest is 185 m above sea level.'], 0, 181),
    stop(340, 6, [300, 150, -400], ['水库一侧', 'Reservoir side'], ['上游水位约175米，水压全部由坝体自重抵住。', 'Water stands near 175 m; the dam’s own weight holds it.'], 0, 181),
    stop(300, 158, [UNITS[2], 76, 140], ['发电机厅', 'Generator hall'], ['红色圆盖下面是发电机，再往下是水轮机。', 'Under each red cap sits a generator, with the turbine below.'], 0, 72),
  ],
  roles: [inspector([[300, 34, 181], [380, 34, 181], [460, 34, 181]]), surveyor([[300, 126, 72], [340, 160, 72], [380, 126, 72]])],
  real: ['尺寸、机组和水位数字来自公开资料。孔口排布、厂房内部和沿坝面的电梯是示意或想象。', 'Dimensions, units and water levels follow public sources. Outlet layout, hall interior and the face lift are illustrative or imagined.'],
});
