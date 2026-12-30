/* Golden Gate Bridge and Three Gorges Dam. Metres; main dimensions true, details simplified. */
import * as THREE from 'three';
import {TAU, V, prism, rect, triGeo, slab, rng, pane} from '../lib/lib.js';

/* ---------- Golden Gate ---------- */
export const GG = {T: 640, END: 983, AN: 1110, HALF: 1368, DECK: 75, TOP: 227, Z: 13.7, RED: '#c0452c'};
export function cableY(x) {
  const a = Math.abs(x);
  if (a <= GG.T) return GG.DECK + 4 + (GG.TOP - GG.DECK - 4) * (a / GG.T) ** 2;
  if (a <= GG.END) { const k = (a - GG.T) / (GG.END - GG.T); return GG.TOP + (GG.DECK + 3 - GG.TOP) * k - 22 * 4 * k * (1 - k) * .55; }
  return GG.DECK + 3 - (a - GG.END) / (GG.AN - GG.END) * 40;
}
const LEG = [[-30, 75, 10, 14], [75, 116, 8.6, 11], [116, 154, 7.6, 10], [154, 191, 6.6, 9], [191, 227, 5.8, 8]];
export const ggb = {
  id: 'ggb', name: ['金门大桥', 'Golden Gate Bridge'], where: ['美国 旧金山 · 主跨1280米 · 1937', 'San Francisco · 1,280 m main span · 1937'], icon: '🌉', group: 'bridge',
  view: {target: [0, 80, 0], dist: 1650, section: 30, az: .85},
  stages: [['建桥墩和锚碇（1933起）', 'Piers and anchorages (from 1933)'], ['竖起两座桥塔', 'Raise the two towers'], ['空中纺主缆（约6个月）', 'Spin the main cables (about 6 months)'], ['挂吊索，从桥塔向两边拼桁架', 'Hang suspenders, build the truss out from the towers'], ['铺桥面，通车（1937）', 'Lay the road, open (1937)']],
  info: {
    ground: [['金门海峡', 'Golden Gate strait'], ['潮流急、多雾多风，在这里建深水桥墩很难。', 'Strong tides, fog and wind make deep-water piers hard to build here.']],
    foundation: [['桥墩和锚碇', 'Piers and anchorages'], ['每个锚碇约重6万吨，把主缆的巨大拉力传进大地。', 'Each anchorage weighs about 60,000 tons and holds the cables’ huge pull.']],
    tower: [['桥塔（高227米）', 'Towers (227 m above water)'], ['钢制空心格构，主要受压，把缆索的力竖直送到桥墩。“国际橙”颜色在雾里很醒目。', 'Hollow steel cells, mostly in compression, carry the cable force down to the piers. “International Orange” shows up in fog.']],
    cable: [['主缆（直径0.92米）', 'Main cables (0.92 m thick)'], ['每根主缆由27,572根钢丝组成，分成61束。钢丝只受拉力。', 'Each cable is 27,572 steel wires in 61 strands, working purely in tension.']],
    sample: [['放大的主缆截面', 'Enlarged cable section'], ['这是放大约30倍的示意：61束钢丝压紧后外面缠丝包裹。', 'About 30 times enlarged: 61 strands squeezed together and wrapped.']],
    deck: [['吊索和加劲桁架', 'Suspenders and stiffening truss'], ['每隔约15米一对吊索，桥面下的桁架让桥在风中不过度扭动。', 'A pair of suspenders about every 15 m; the truss under the road stops the deck twisting in wind.']],
    road: [['桥面', 'Roadway'], ['六车道加两侧人行道，离水面约75米，桥下净空67米。', 'Six lanes and two walkways about 75 m above the water; 67 m clearance below.']],
  },
  model(m) {
    const I = this.info, {T, END, AN, HALF, DECK, Z, RED} = GG;
    for (const s of [-1, 1]) {
      m.part({k: 'foundation', s: 0, e: [s * 80, -60, 0], info: I.foundation}, B => {
        B.box('concrete', '#b6b0a4', 30, 44, 55, s * T, -30, 0); B.box('concrete', '#c4beb2', 24, 4, 46, s * T, 14, 0);
        B.box('concrete', '#b6b0a4', 70, 62, 48, s * AN, -10, 0); B.box('concrete', '#c4beb2', 50, 14, 40, s * (AN - 6), 52, 0);
        for (const x of [END, END + 45]) B.box('concrete', '#bdb7aa', 9, DECK - 2, 30, s * x, -5, 0);
        for (const x of [1180, 1250, 1320]) B.box('paint', RED, 5, DECK + 4, 24, s * x, -5, 0);
      });
      m.part({k: 'structure', id: 'tower' + s, s: 1, grow: [-30, 227], e: [s * 140, 40, 0], info: I.tower}, B => {
        for (const z of [-Z - 2.5, Z + 2.5]) for (const [y0, y1, w, d] of LEG) { B.box('paint', RED, w, y1 - y0, d * .55, s * T, y0, z); for (const dx of [-w * .3, w * .3]) B.box('paint', '#a83a24', w * .14, y1 - y0, d * .58, s * T + dx, y0, z); }
        for (const [y, h] of [[108, 9], [146, 9], [183, 8.5], [217, 10]]) { B.box('paint', RED, 6, h, Z * 2 + 2, s * T, y, 0); B.box('paint', '#a83a24', 6.4, h * .25, Z * 2 + 2, s * T, y + h * .38, 0); }
        for (const [y0, y1] of [[5, 35], [35, 66]]) for (const z of [-1, 1]) B.beam('paint', RED, [s * T, y0, -Z * z], [s * T, y1, Z * z], 1.1, 5);
        for (const z of [-Z - 2.5, Z + 2.5]) { B.box('paint', '#a83a24', 7, 3, 5, s * T, 227, z); B.ball('lamp', '#ff5040', .8, s * T, 232, z); }
      });
    }
    m.part({k: 'structure', s: 2, grow: [40, 227], e: [0, 120, 0], info: I.cable}, B => {
      for (const z of [-Z, Z]) { let px = -AN, py = cableY(-AN); for (let x = -AN + 20; x <= AN + .1; x += 20) { B.beam('paint', RED, [px, py, z], [x, cableY(x), z], .5, 8); px = x; py = cableY(x); } }
    });
    m.part({k: 'structure', s: 3, grow: [-END, END], axis: 'x', e: [0, 45, 0], info: I.deck}, B => {
      for (let x = -END + 8; x < END; x += 15.2) if (Math.abs(Math.abs(x) - T) > 8) for (const z of [-Z, Z]) B.cyl('metal', '#c85a40', .09, .09, cableY(x) - DECK + 1, x, DECK - 1, z, 5);
    });
    m.part({k: 'structure', s: 3, grow: [-END, END], axis: 'x', e: [0, -55, 0], info: I.deck}, B => {
      for (const z of [-Z, Z]) for (const y of [DECK - 1.4, DECK - 9]) B.box('paint', RED, END * 2, .9, .9, 0, y, z);
      let i = 0; for (let x = -END; x < END - 1; x += 15.2, i++) { const x1 = Math.min(END, x + 15.2); for (const z of [-Z, Z]) { B.beam('paint', RED, [x, DECK - 8.6, z], [x, DECK - 1, z], .3, 4); B.beam('paint', RED, [x, i % 2 ? DECK - 1 : DECK - 8.6, z], [x1, i % 2 ? DECK - 8.6 : DECK - 1, z], .3, 4); } B.beam('paint', '#a83a24', [x, DECK - 1.5, -Z], [x, DECK - 1.5, Z], .35, 4); if (i % 2) B.beam('paint', '#a83a24', [x, DECK - 9, -Z], [x1, DECK - 9, Z], .22, 4); }
    });
    m.part({k: 'shell', id: 'road', s: 4, grow: [-HALF, HALF], axis: 'x', e: [0, 12, 80], info: I.road}, B => {
      slab(B, 'asphalt', '#4e5258', HALF * 2, 19, 0, DECK, 0, .5, 80);
      for (const z of [-11.6, 11.6]) slab(B, 'concrete', '#c4beb4', HALF * 2, 4.2, 0, DECK + .1, z, .6, 80);
      for (let x = -HALF + 5; x < HALF; x += 12) for (const z of [-6, -3, 3, 6]) B.box('plain', '#eee8d8', 4, .03, .16, x, DECK, z);
      B.box('plain', '#e8c43a', HALF * 2, .9, .25, 0, DECK, 0);
      for (const z of [-13.6, 13.6]) { B.box('paint', RED, HALF * 2, .18, .22, 0, DECK + 1.35, z); for (let x = -HALF + 2; x < HALF; x += 4) B.box('paint', RED, .14, 1.3, .14, x, DECK + .1, z); }
      for (let x = -950; x <= 950; x += 50) for (const z of [-10, 10]) { B.cyl('paint', RED, .14, .2, 8, x, DECK, z, 6); B.box('lamp', '#ffe2a0', 1, .5, 1, x, DECK + 8, z); }
    });
    m.part({k: 'extra', s: 2, museumOnly: true, e: [0, 60, 40], info: I.sample}, B => {
      const d = 4.2; let n = 0;
      for (let q = -4; q <= 4; q++) for (let r = Math.max(-4, -q - 4); r <= Math.min(4, -q + 4); r++) { const y = 150 + (r + q / 2) * d * 1.16, z = 95 + q * d; const len = 62 + ((n * 7) % 5) * 5; B.cyl('metal', n % 2 ? '#c9d2d8' : '#aab4bd', d * .5, d * .5, len, 0, y - len / 2, z, 10, 0, 0, Math.PI / 2); n++; }
      for (const x of [-22, -12]) { const ring = new THREE.TorusGeometry(21, 1.5, 8, 36); ring.rotateY(Math.PI / 2); B.add(ring, 'paint', RED, x, 150, 95); }
      B.beam('metal', '#888', [0, DECK + 12, 16], [0, 130, 88], .6, 6);
    });
  },
};

/* ---------- Three Gorges ---------- */
export const TG = {H: 181, UP: 171, DOWN: 62, HALF: 1154, SPILL: 241, U: 38.3};
export const UNITS = [...Array(14)].map((_, i) => 260 + TG.U * (i + .5)).concat([...Array(12)].map((_, i) => -(260 + TG.U * (i + .5))));
const SEC = [[0, 0], [118, 0], [40, 150], [40, 181], [0, 181]];   /* cross-section (z, y): upstream face at z=0 */
export function damBlock(B, x0, x1, color = '#c9c3b6', sec = SEC) {
  const v = [], n = sec.length;
  for (let i = 0; i < n; i++) { const [z0, y0] = sec[i], [z1, y1] = sec[(i + 1) % n]; v.push(x0, y0, z0, x1, y0, z0, x1, y1, z1, x0, y0, z0, x1, y1, z1, x0, y1, z1); }
  const T = THREE.ShapeUtils.triangulateShape(sec.map(([z, y]) => new THREE.Vector2(z, y)), []);
  for (const [i, j, k] of T) for (const [x, flip] of [[x0, false], [x1, true]]) { const p = [sec[i], sec[j], sec[k]].map(([z, y]) => [x, y, z]); if (flip) p.reverse(); v.push(...p.flat()); }
  /* make every triangle face outwards */
  const cz = sec.reduce((a, p) => a + p[0], 0) / n, cy = sec.reduce((a, p) => a + p[1], 0) / n, cx = (x0 + x1) / 2;
  for (let t = 0; t < v.length; t += 9) {
    const a = V(v[t], v[t + 1], v[t + 2]), b = V(v[t + 3], v[t + 4], v[t + 5]), c = V(v[t + 6], v[t + 7], v[t + 8]);
    const nr = b.clone().sub(a).cross(c.clone().sub(a)), out = a.clone().add(b).add(c).divideScalar(3).sub(V(cx, cy, cz));
    if (nr.dot(out) < 0) { v.splice(t + 3, 6, c.x, c.y, c.z, b.x, b.y, b.z); }
  }
  return B.add(triGeo(v), 'concrete', color, 0, 0, 0, 0, 0, 0, .05);
}
export const gorges = {
  id: 'gorges', name: ['三峡大坝', 'Three Gorges Dam'], where: ['中国 湖北宜昌 · 长约2.3公里 · 2.25万兆瓦', 'Yichang, China · about 2.3 km · 22,500 MW'], icon: '🌊', group: 'dam',
  view: {target: [120, 80, 60], dist: 2100, section: 1500, az: .55},
  stages: [['导流和基坑开挖（1994起）', 'Diversion and excavation (from 1994)'], ['浇筑左侧坝段和泄洪坝段', 'Pour the north and spillway blocks'], ['浇筑右侧坝段', 'Pour the south blocks'], ['安装引水钢管和机组（2003首台发电）', 'Penstocks and turbines (first power 2003)'], ['船闸与升船机', 'Ship locks and ship lift'], ['水库蓄水到175米（2010）', 'Reservoir filled to 175 m (2010)']],
  info: {
    ground: [['长江河谷', 'Yangtze valley'], ['坝基是坚硬的花岗岩。', 'The dam sits on sound granite.']],
    body: [['混凝土重力坝', 'Concrete gravity dam'], ['靠自身重量抵住上游水压：坝底约115米厚，坝顶约40米，坝高181米。', 'Its own weight holds back the water: about 115 m thick at the base, 40 m at the crest, 181 m high.']],
    spill: [['泄洪坝段', 'Spillway'], ['中间的表孔和深孔在洪水时泄水，设计泄洪能力每秒11.6万立方米。孔口数量与位置为示意。', 'Gates and deep outlets in the middle pass floods, up to about 116,000 m³ a second by design. Opening layout is illustrative.']],
    pen: [['引水压力钢管', 'Penstocks'], ['水从上游进入大钢管，向下冲到水轮机。水头约80米。', 'Water drops through huge steel pipes onto the turbines, with a head of about 80 m.']],
    gen: [['水轮发电机组', 'Turbines and generators'], ['32台700兆瓦主机组（左岸14、右岸12、地下6）加2台50兆瓦电源机组，总计2.25万兆瓦。', '32 main units of 700 MW (14 north, 12 south, 6 underground) plus two of 50 MW: 22,500 MW.']],
    under: [['右岸地下电站', 'Underground power station'], ['6台机组藏在右岸山体里。', 'Six units hidden inside the south-bank mountain.']],
    lock: [['双线五级船闸和升船机', 'Five-step locks and ship lift'], ['万吨级船队走船闸约4小时；3000吨级船舶可乘升船机垂直升降113米。', 'Big convoys take about 4 hours through the locks; ships up to 3,000 t can ride the lift 113 m straight up.']],
    water: [['水库', 'Reservoir'], ['正常蓄水位175米，回水长达数百公里。', 'Normal pool level is 175 m, backing up for hundreds of kilometres.']],
  },
  model(m) {
    const I = this.info, {H, UP, DOWN, HALF, SPILL} = TG;
    m.part({k: 'ground', s: 0, info: I.ground}, B => {
      B.box('rock', '#8f8a7c', 3100, 40, 800, 0, -42, 80);
      const R = rng(8); for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const x = s * R.range(s > 0 ? 1500 : 1220, 2000), z = R.range(-500, 700), h = R.range(90, 300); B.cone('rock', R.pick(['#5d7a48', '#6c8552', '#4f6c40']), R.range(150, 320), h, x, -20, z, 7); }
      B.cone('rock', '#647f4c', 260, 215, -1330, -20, 120, 8);
    });
    for (const [x0, x1, s, spill] of [[SPILL, 800, 1], [800, HALF, 1], [-SPILL, SPILL, 1, true], [-720, -SPILL, 2], [-HALF, -720, 2]]) {
      m.part({k: 'structure', s, grow: [0, H], e: [(x0 + x1) / 2 * .28, 0, 0], info: spill ? I.spill : I.body}, B => {
        const n = Math.ceil((x1 - x0) / 48), w = (x1 - x0) / n;
        for (let i = 0; i < n; i++) damBlock(B, x0 + i * w + .4, x0 + (i + 1) * w - .4, i % 2 ? '#c9c3b6' : '#c1bbae', spill ? [[0, 0], [118, 0], [62, 55], [40, 150], [40, 156], [0, 156], [0, 181 - 181 + 156]].slice(0, 6) : SEC);
        if (spill) {
          for (let x = x0; x <= x1 + .1; x += (x1 - x0) / 22) { B.box('concrete', '#d4cec0', 6, 29, 46, x, 152, 20); B.box('concrete', '#bdb7aa', 6, 60, 40, x, 40, 62); }
          B.box('concrete', '#b8b2a6', x1 - x0, 3.5, 24, 0, H - 3.5, 14);
          for (let i = 0; i < 22; i++) { const x = x0 + (i + .5) * (x1 - x0) / 22; B.box('paint', '#b8442c', 15, 20, 1.5, x, 155, 3); }
          for (let i = 0; i < 23; i++) { const x = x0 + (i + .5) * (x1 - x0) / 23; B.box('metal', '#3a4046', 8, 10, 6, x, 82, 70, 0); }
        } else {
          B.box('asphalt', '#63666c', x1 - x0, .3, 17, (x0 + x1) / 2, H, 15);
          for (let x = x0 + 10; x < x1; x += 38) { B.box('paint', '#e8e4d8', .4, 1.2, 40, x, H, 20); B.cyl('metal', '#555', .15, .2, 8, x, H, 37, 6); B.box('lamp', '#ffe2a0', 1, .4, 1, x, H + 8, 37); }
          B.box('metal', '#c9d2d8', x1 - x0, 1, .3, (x0 + x1) / 2, H, 39.6); B.box('concrete', '#d4cec0', x1 - x0, 1.2, .8, (x0 + x1) / 2, H, .5);
        }
      });
    }
    for (const side of [1, -1]) {
      const units = UNITS.filter(x => Math.sign(x) === side), x0 = Math.min(...units) - 19, x1 = Math.max(...units) + 19;
      m.part({k: 'services', s: 3, grow: [40, 130], e: [side * 40, 110, 0], info: I.pen}, B => { for (const x of units) { B.beam('metal', '#c8632a', [x, 108, -3], [x, 108, 30], 6.2, 12); B.beam('metal', '#c8632a', [x, 108, 30], [x, 57, 116], 6.2, 12); B.beam('metal', '#c8632a', [x, 57, 116], [x, 57, 138], 6.2, 12); B.box('metal', '#4a5058', 16, 22, 2, x, 98, -2); } });
      m.part({k: 'services', s: 3, grow: [20, 110], e: [side * 40, 60, 160], info: I.gen}, B => { for (const x of units) { const tor = new THREE.TorusGeometry(10, 3.6, 10, 24); tor.rotateX(Math.PI / 2); B.add(tor, 'metal', '#3a6a9a', x, 55, 140); B.cyl('metal', '#8a929a', 2.4, 2.4, 14, x, 58, 140, 10); B.cyl('paint', '#c23b2e', 10.5, 11, 1.3, x, 72, 140, 32); B.cyl('paint', '#d8d4cc', 6, 9, 1, x, 73.3, 140, 32); B.cyl('metal', '#8a929a', 1.6, 1.6, 1.6, x, 74.3, 140, 16); B.cyl('metal', '#3a6a9a', 6, 3, 18, x, 36, 140, 12); } });
      m.part({k: 'shell', s: 3, e: [side * 40, 0, 300], info: I.gen}, B => {
        const cx = (x0 + x1) / 2, w = x1 - x0;
        B.box('concrete', '#c4beb2', w, 68, 3, cx, 4, 118); B.box('concrete', '#d4cec0', w, 82, 3, cx, 4, 166); B.box('metal', '#8fa0ae', w + 4, 3, 54, cx, 86, 142);
        for (let x = x0; x <= x1 + .1; x += TG.U) { B.box('concrete', '#e2dccc', 5, 82, 5, x, 4, 167); }
        B.box('glass', '#7a98b0', w - 2, 9, 1, cx, 72, 167.8);
        for (const x of [x0, x1]) B.box('concrete', '#cfc9ba', 3, 82, 50, x, 4, 142);
      });
    }
    m.part({k: 'services', id: 'under', s: 3, e: [-260, 40, 80], info: I.under}, B => { for (let i = 0; i < 6; i++) { const x = -1250 - (i % 6) * 28; B.cyl('paint', '#c23b2e', 9, 9, 5, x, 66, 120, 20); B.beam('metal', '#c8632a', [x, 108, -20], [x, 57, 116], 5, 10); } B.box('concrete', '#8a8478', 180, 2, 50, -1320, 52, 120); });
    m.part({k: 'extra', s: 4, grow: [40, 185], e: [220, 0, 0], info: I.lock}, B => {
      for (const x of [1230, 1310]) for (let i = 0; i < 5; i++) { const z = -330 + i * 290, y = 175 - 22.6 * (i + 1); for (const dx of [-21, 21]) B.box('concrete', '#c4beb2', 8, y + 34, 284, x + dx, -4, z + 142); B.box('concrete', '#b0aa9e', 34, y + 4, 284, x, -4, z + 142); B.box('glass', '#2f6a86', 34, 14, 282, x, y, z + 142); B.box('paint', '#8a3a2a', 36, 26, 4, x, y + 2, z); }
      for (const dx of [-16, 16]) for (const dz of [-48, 48]) B.box('concrete', '#d4cec0', 12, 150, 24, 1000 + dx * 1.6, 45, 40 + dz);
      for (const dz of [-48, 48]) B.box('concrete', '#c4beb2', 52, 8, 24, 1000, 195, 40 + dz);
    });
    m.part({k: 'extra', s: 5, grow: [60, 172], e: [0, 0, -220], info: I.water}, (B, g) => {
      const water = (w, d, x, y, z, c, o) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, 2, d), new THREE.MeshStandardMaterial({color: c, transparent: true, opacity: o, roughness: .12, metalness: .3, depthWrite: false})); q.position.set(x, y - 1, z); q.userData.ghost = true; g.add(q); };
      water(2400, 420, 0, UP, -212, '#2f7088', .82); water(2400, 360, 0, DOWN, 350, '#4a7a6a', .88);
    });
  },
};
/* white water leaving the deep outlets */
export function jets(group, n = 9) {
  const N = 1600, pos = new Float32Array(N * 3), r = rng(5), seed = [...Array(N)].map(() => [Math.floor(r() * n), r(), r() - .5, r() - .5]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({color: '#f4f8fa', size: 5, transparent: true, opacity: .75, depthWrite: false}));
  p.frustumCulled = false; p.userData.ghost = true;
  p.userData.update = t => { for (let i = 0; i < N; i++) { const [k, ph, a, b] = seed[i], s = (ph + t * .5) % 1; pos[i * 3] = -200 + k * 400 / (n - 1) + a * (6 + s * 22); pos[i * 3 + 1] = Math.max(TG.DOWN + Math.abs(b) * 8, 86 + 40 * s - 95 * s * s + b * s * 14); pos[i * 3 + 2] = 72 + s * 175; } g.attributes.position.needsUpdate = true; };
  p.userData.update(0); group.add(p); return p;
}
