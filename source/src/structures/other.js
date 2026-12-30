/* Channel Tunnel, Beijing Daxing airport, Derinkuyu underground city, Troll A platform. */
import * as THREE from 'three';
import {TAU, prism, ngon, rect, triGeo, rng, pane, loft, train, plane, mover} from '../lib/lib.js';

/* ---------- Channel Tunnel ---------- */
export const CT = {X: 15, R: 3.8, SR: 2.4, HALF: 250, Y: -40};
const tubeShell = (B, m, color, r, len, x, y, z, a0 = 0, a1 = TAU) => { const g = new THREE.CylinderGeometry(r, r, len, 32, 1, true, a0, a1 - a0); g.rotateX(Math.PI / 2); B.add(g, m, color, x, y, z); };
export const chunnel = {
  id: 'chunnel', name: ['英吉利海峡隧道', 'Channel Tunnel'], where: ['英国—法国 · 全长50.45公里 · 1994', 'England to France · 50.45 km · 1994'], icon: '🚄', group: 'tunnel',
  view: {target: [0, -30, 0], dist: 290, section: 260, az: .25},
  note: ['这里只做了约500米的代表性一段。', 'A representative slice about 500 m long.'],
  stages: [['海底勘探：找到白垩泥灰岩层', 'Survey the seabed: find the chalk marl'], ['盾构机先掘进服务隧道', 'Boring machines drive the service tunnel first'], ['掘进两条铁路隧道并拼装衬砌环', 'Bore both rail tunnels and fit lining rings'], ['开横通道和活塞风道', 'Cut cross-passages and relief ducts'], ['铺轨、接触网和冷却水管', 'Track, overhead wire and cooling pipes'], ['通车（1994）', 'Trains run (1994)']],
  info: {
    ground: [['白垩泥灰岩', 'Chalk marl'], ['这层岩石软硬适中、渗水少，最适合掘进。隧道平均在海床下约40米。', 'This layer is soft enough to bore yet lets little water through. The tunnels run about 40 m under the seabed on average.']],
    service: [['服务隧道（直径4.8米）', 'Service tunnel (4.8 m)'], ['在两条铁路隧道中间，用于通风、检修和紧急避难。', 'Between the rail tunnels, for ventilation, maintenance and as a safe refuge.']],
    rail: [['铁路隧道（直径7.6米）', 'Rail tunnels (7.6 m)'], ['两条单向隧道，相距30米。', 'One for each direction, 30 m apart.']],
    cross: [['横通道', 'Cross-passages'], ['每375米一条，连接铁路隧道和服务隧道，是逃生通道。', 'Every 375 m, linking each rail tunnel to the service tunnel: the escape route.']],
    duct: [['活塞风道', 'Piston relief ducts'], ['列车像活塞一样推着空气，跨过服务隧道的风道让压力从一边泄到另一边。', 'A train pushes air like a piston; these ducts over the service tunnel let the pressure into the other bore.']],
    track: [['轨道、接触网和冷却管', 'Track, wires and cooling'], ['列车散热很大，隧道里有冷冻水管降温。', 'Trains give off a lot of heat, so chilled-water pipes cool the tunnel.']],
    tbm: [['盾构机（TBM）', 'Tunnel boring machine'], ['旋转刀盘切削岩石，身后立即拼装衬砌环。', 'A rotating head cuts the rock while lining rings are built right behind it.']],
    sea: [['英吉利海峡', 'The sea above'], ['海底段约37.9公里。', 'About 37.9 km of the tunnel lies under the sea.']],
  },
  model(m) {
    const I = this.info, {X, R, SR, HALF, Y} = CT;
    m.part({k: 'ground', s: 0, info: I.ground}, B => { for (const [y0, h, c] of [[Y - 26, 14, '#b8b2a0'], [Y - 12, 24, '#d8d6c8'], [Y + 12, 18, '#e4e2d8'], [Y + 30, 10, '#a89a78']]) B.box('tuff', c, 90, h, HALF * 2, 0, y0, 0); });
    m.part({k: 'extra', s: 0, e: [0, 70, 0], info: I.sea}, (B, g) => { const q = new THREE.Mesh(new THREE.BoxGeometry(90, 38, HALF * 2), new THREE.MeshStandardMaterial({color: '#2f7aa0', transparent: true, opacity: .26, roughness: .1, depthWrite: false})); q.position.set(0, 19, 0); g.add(q); });
    for (const [x, r, s, info, id] of [[0, SR, 1, I.service, 'svc'], [-X, R, 2, I.rail, 'railL'], [X, R, 2, I.rail, 'railR']]) {
      m.part({k: 'structure', id, s, grow: [-HALF, HALF], axis: 'z', e: [x * 1.6, id === 'svc' ? 0 : 0, 0], info}, B => {
        for (let z = -HALF; z < HALF; z += 6) { tubeShell(B, 'concrete', '#c6c0b2', r + .35, 5.7, x, Y, z + 3); const ring = new THREE.TorusGeometry(r + .18, .2, 6, 32); B.add(ring, 'concrete', '#a8a294', x, Y, z); }
        B.box('concrete', '#8f8a80', r * 1.5, .5, HALF * 2, x, Y - r * .82, 0);
      });
    }
    m.part({k: 'structure', s: 3, e: [0, 26, 0], info: I.cross}, B => { for (const z of [-187.5, 187.5]) for (const s of [-1, 1]) { B.cyl('concrete', '#d0a860', 1.7, 1.7, X - R - SR, s * (SR + X - R) / 2, Y - (X - R - SR) / 2 - .6, z, 18, 0, 0, Math.PI / 2); B.box('paint', '#2f8a5a', .3, 2.3, 1.6, s * (X - R - .2), Y - 1.9, z); } });
    m.part({k: 'services', s: 3, e: [0, 48, 0], info: I.duct}, B => { for (const z of [-125, 125]) { let p = [-X, Y + R, z]; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI, q = [-X * Math.cos(a), Y + R + Math.sin(a) * 3.2, z]; B.beam('metal', '#c8632a', p, q, 1, 10); p = q; } } });
    m.part({k: 'services', s: 4, e: [0, -30, 0], info: I.track}, B => {
      for (const x of [-X, X]) {
        for (const dx of [-.72, .72]) B.box('metal', '#6a5a4a', .1, .18, HALF * 2, x + dx, Y - 2.6, 0);
        for (let z = -HALF; z < HALF; z += 1.4) B.box('concrete', '#6e6a62', 2.5, .14, .35, x, Y - 2.74, z);
        B.box('metal', '#c9a227', .05, .05, HALF * 2, x, Y + 2.7, 0); for (let z = -HALF + 6; z < HALF; z += 18) B.beam('metal', '#555', [x + 2.6, Y + 2.4, z], [x, Y + 2.7, z], .05, 4);
        for (const dx of [-2.9, -2.5]) B.cyl('paint', '#3a8ac0', .2, .2, HALF * 2, x + dx, Y + 1.2 - HALF, 0, 8, 0, Math.PI / 2);
      }
      for (let z = -HALF + 4; z < HALF; z += 12) for (const x of [-X, 0, X]) B.box('lamp', '#fff0c8', .3, .12, 1.4, x, Y + (x ? 3.45 : 2.05), z);
    });
    m.part({k: 'extra', s: 1, e: [0, 0, 60], info: I.tbm}, B => {
      const z = HALF + 4;
      B.cyl('paint', '#e0a828', R + .2, R + .2, 14, X, Y - 7, z + 6, 28, 0, Math.PI / 2); B.cyl('metal', '#6a7078', R + .35, R + .35, 1.2, X, Y - .6, z + 13.6, 28, 0, Math.PI / 2);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; B.beam('metal', '#c23b2e', [X, Y, z + 14.4], [X + Math.cos(a) * R, Y + Math.sin(a) * R, z + 14.4], .28, 6); for (let k = 1; k < 4; k++) B.ball('metal', '#2f3338', .32, X + Math.cos(a) * R * k / 4, Y + Math.sin(a) * R * k / 4, z + 14.6); }
    });
    m.part({k: 'extra', s: 5, e: [0, -8, 0], info: I.rail}, (B, g) => { const a = train(7, '#e8ecef', '#c9a227'), b = train(7, '#2f5f9a', '#e8ecef'); g.add(mover(a, [[X, Y - 2.9, -190], [X, Y - 2.9, 190]], 22, 0), mover(b, [[-X, Y - 2.9, 190], [-X, Y - 2.9, -190]], 22, 160)); });
  },
};

/* ---------- Beijing Daxing ---------- */
export const DX = {R: 170, ARM: 430, COL: 82, ARMS: [-90, -30, 30, 150, 210].map(d => d * Math.PI / 180)};
export const COLS = [...Array(8)].map((_, i) => { const a = i / 8 * TAU + Math.PI / 8; return [Math.cos(a) * DX.COL, Math.sin(a) * DX.COL]; });
export function roofY(x, z) {
  const r = Math.hypot(x, z); let y = 27 + 23 * Math.max(0, 1 - (r / DX.R) ** 2);
  for (const [cx, cz] of COLS) y -= 13 * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / 900);
  return y;
}
const nearArm = (a, w) => DX.ARMS.some(t => Math.abs(Math.atan2(Math.sin(a - t), Math.cos(a - t))) < w);
export const daxing = {
  id: 'daxing', name: ['北京大兴国际机场', 'Beijing Daxing Airport'], where: ['中国 北京 · 航站楼超70万平方米 · 2019', 'Beijing · terminal over 700,000 m² · 2019'], icon: '✈️', group: 'airport',
  view: {target: [0, 10, -60], dist: 1150, section: 420, az: .35, el: .85},
  stages: [['地下轨道车站与隔震层', 'Rail station below and isolation layer'], ['混凝土楼层', 'Concrete floors'], ['8根C形柱和钢网架屋顶', 'Eight C-shaped columns and the steel roof grid'], ['五条指廊', 'The five piers'], ['屋面、天窗和幕墙', 'Roof skin, skylights and glazing'], ['启用（2019年9月）', 'Opened (September 2019)']],
  info: {
    ground: [['机场场地', 'Airfield'], ['位于北京大兴与河北廊坊交界处。', 'On the border of Beijing’s Daxing district and Langfang in Hebei.']],
    rail: [['地下轨道车站', 'Rail station underneath'], ['高铁和地铁从航站楼下方穿过，地下车站约20万平方米。', 'High-speed and metro lines run right under the terminal; the stations cover about 200,000 m².']],
    iso: [['隔震支座', 'Base isolators'], ['橡胶支座把上部结构和振动隔开。数量和排列为示意。', 'Rubber bearings separate the building from shaking. Number and layout are illustrative.']],
    floor: [['航站楼楼层', 'Terminal floors'], ['出发和到达分层布置。', 'Departures and arrivals on separate levels.']],
    col: [['C形柱', 'C-shaped columns'], ['8根漏斗状的C形柱撑起屋顶，开口处让天光落进大厅。', 'Eight funnel-like C columns hold up the roof and pour daylight into the hall.']],
    roof: [['钢网架屋顶', 'Steel grid roof'], ['超过35万平方米的双曲钢网架，用了17万多根钢构件。', 'A curved steel grid over more than 350,000 m², with over 170,000 members.']],
    arm: [['五条指廊', 'Five piers'], ['放射状布置，从中心安检到最远登机口步行距离短。', 'Spread like a starfish so the walk from the centre to any gate stays short.']],
    plane: [['飞机与登机口', 'Aircraft and gates'], ['飞机沿指廊两侧停靠。', 'Aircraft park along both sides of each pier.']],
  },
  model(m) {
    const I = this.info, {R, ARM, ARMS} = DX;
    m.part({k: 'ground', s: 0, info: I.ground}, B => { B.cyl('asphalt', '#8a8e92', 620, 620, 1, 0, -16, 0, 60); });
    m.part({k: 'foundation', s: 0, e: [0, -60, 0], info: I.rail}, (B, g) => { for (const x of [-60, -30, 0, 30, 60]) { B.box('concrete', '#c4beb2', 9, 1.2, 320, x, -14, 0); for (const dx of [-7, 7]) B.box('metal', '#6a5a4a', .3, .4, 420, x + dx, -15, 0); } g.add(mover(train(5, '#f0f2f4', '#c23b2e'), [[15, -15, -200], [15, -15, 200]], 30)); });
    m.part({k: 'foundation', s: 0, e: [0, -30, 0], info: I.iso}, B => { for (let x = -126; x <= 126; x += 21) for (let z = -126; z <= 126; z += 21) if (Math.hypot(x, z) < R - 25) { B.cyl('soft', '#2a2c30', 2, 2, 2, x, -3, z, 12); B.cyl('metal', '#c8c8c8', 2.4, 2.4, .4, x, -1.4, z, 12); } });
    m.part({k: 'structure', s: 1, grow: [-1, 2], e: [0, -4, 0], info: I.floor}, B => prism(B, 'marble', '#e4e0d6', ngon(48, R), -1, 0));
    m.part({k: 'structure', s: 2, grow: [0, 52], e: [0, 60, 0], info: I.col}, B => {
      for (const [cx, cz] of COLS) {
        const open = Math.atan2(-cz, -cx), top = roofY(cx, cz), N = 28, rows = 8, pt = (i, j) => { const t = j / rows, a = open + .55 + i / N * (TAU - 1.1), r = 3.2 + 19 * t ** 2.6; const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; return [x, t < .999 ? t * (top + 1) + (roofY(x, z) - top - 1) * t ** 6 : roofY(x, z), z]; };
        const v = [];
        for (let i = 0; i < N; i++) for (let j = 0; j < rows; j++) { const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1); v.push(...a, ...b, ...c, ...a, ...c, ...d, ...a, ...c, ...b, ...a, ...d, ...c); }
        B.add(triGeo(v), 'soft', '#f2eee4', 0, 0, 0, 0, 0, 0, .02);
      }
    });
    m.part({k: 'shell', id: 'roof', s: 4, e: [0, 130, 0], info: I.roof}, (B, g) => {
      const NR = 24, NA = 144, P = (i, j) => { const r = 6 + i / NR * (R - 6), a = j / NA * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, roofY(x, z), z]; };
      const gv = [], tv = [];
      for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) {
        const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), mx = (a[0] + c[0]) / 2, mz = (a[2] + c[2]) / 2, an = Math.atan2(mz, mx), rr = Math.hypot(mx, mz);
        if (COLS.some(([cx, cz]) => Math.hypot(mx - cx, mz - cz) < 20)) continue;
        const sky = (nearArm(an, .045) && rr > 25) || rr < 24;
        (sky ? gv : tv).push(...a, ...c, ...b, ...a, ...d, ...c, ...a, ...b, ...c, ...a, ...c, ...d);
      }
      B.add(triGeo(tv), 'soft', '#e8dcc4', 0, 0, 0, 0, 0, 0, .02);
      const glass = new THREE.Mesh(triGeo(gv), new THREE.MeshStandardMaterial({color: '#cfe8f8', transparent: true, opacity: .3, roughness: .05, depthWrite: false})); g.add(glass);
    });
    m.part({k: 'structure', s: 2, grow: [20, 55], e: [0, 95, 0], info: I.roof}, B => {
      for (let j = 0; j < 36; j++) { const a = j / 36 * TAU; let p = null; for (let r = 24; r <= R; r += 9) { const x = Math.cos(a) * r, z = Math.sin(a) * r, q = [x, roofY(x, z) - .8, z]; if (p && !COLS.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 20)) B.beam('metal', '#c9ccd0', p, q, .28, 4); p = q; } }
      for (let r = 24; r <= R; r += 24) for (let j = 0; j < 72; j++) { const a = j / 72 * TAU, b = (j + 1) / 72 * TAU, p = [Math.cos(a) * r, 0, Math.sin(a) * r], q = [Math.cos(b) * r, 0, Math.sin(b) * r]; p[1] = roofY(p[0], p[2]) - .8; q[1] = roofY(q[0], q[2]) - .8; B.beam('metal', '#c9ccd0', p, q, .22, 4); }
    });
    m.part({k: 'shell', s: 4, e: [0, 30, 0], info: I.floor}, (B, g) => { for (let j = 0; j < 48; j++) { const a = (j + .5) / 48 * TAU; if (nearArm(a, .22)) continue; const x = Math.cos(a) * (R - 1), z = Math.sin(a) * (R - 1), w = TAU * R / 48; g.add(pane(w, 26.5, x, 0, z, Math.PI / 2 - a, '#a8d4ec', .2)); B.cyl('metal', '#e8eaec', .45, .45, 27, Math.cos(j / 48 * TAU) * (R - 1), 0, Math.sin(j / 48 * TAU) * (R - 1), 8); } });
    ARMS.forEach((a, k) => {
      const c = Math.cos(a), s = Math.sin(a), P = (u, v, y) => [c * u - s * v, y, s * u + c * v];
      m.part({k: 'structure', s: 3, grow: [-1, 30], e: [c * 90, 0, s * 90], info: I.arm}, B => { const pts = [[R - 8, -34], [ARM, -20], [ARM, 20], [R - 8, 34]].map(([u, v]) => { const p = P(u, v, 0); return [p[0], p[2]]; }); prism(B, 'marble', '#ded9ce', pts, -1.2, -.02); for (let u = R + 10; u < ARM; u += 26) for (const v of [-1, 1]) { const w = 34 - (u - R) / (ARM - R) * 14, p = P(u, v * (w - 1.5), 0); B.cyl('metal', '#e8eaec', .5, .5, 15, p[0], 0, p[2], 8); } });
      m.part({k: 'shell', s: 4, e: [c * 90, 70, s * 90], info: I.arm}, (B, g) => {
        const tv = [], gv = [], N = 12, S = 10;
        const pt = (i, j) => { const u = R - 12 + i / N * (ARM - R + 12), w = 34 - Math.max(0, u - R) / (ARM - R) * 14, f = j / S * 2 - 1; return P(u, f * (w + 2), 15 + 11 * (1 - f * f) * (w / 34) + Math.max(0, R + 25 - u) * .22); };
        for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)]; (j === 4 || j === 5 ? gv : tv).push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3], ...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2]); }
        B.add(triGeo(tv), 'soft', '#e2d4b8', 0, 0, 0, 0, 0, 0, .02);
        g.add(new THREE.Mesh(triGeo(gv), new THREE.MeshStandardMaterial({color: '#cfe8f8', transparent: true, opacity: .3, roughness: .05, depthWrite: false})));
        for (const v of [-1, 1]) { const p0 = P(R - 8, v * 34, 0), p1 = P(ARM, v * 20, 0); g.add(pane(Math.hypot(p1[0] - p0[0], p1[2] - p0[2]), 14.5, (p0[0] + p1[0]) / 2, 0, (p0[2] + p1[2]) / 2, Math.atan2(-(p1[2] - p0[2]), p1[0] - p0[0]), '#a8d4ec', .2)); }
        const e = P(ARM, 0, 0); g.add(pane(40, 14, e[0], 0, e[2], Math.PI / 2 - a, '#a8d4ec', .2));
      });
      m.part({k: 'extra', s: 5, e: [c * 160, 20, s * 160], info: I.plane, walkPlanes: true}, (B, g) => {
        for (const u of [250, 340]) for (const v of [-1, 1]) { const w = 34 - (u - R) / (ARM - R) * 14, p = plane(36, ['#c23b2e', '#1f5fbf', '#2f8a5a', '#d9a53c'][(k + (v > 0 ? 1 : 0)) % 4]); const q = P(u, v * (w + 24), 0); p.position.set(q[0], m.opts.walk ? -.1 : -15, q[2]); p.rotation.y = Math.atan2(s * v, -c * v); g.add(p); const b0 = P(u, v * w, 0), b1 = P(u, v * (w + 9), 0); const jy = m.opts.walk ? 4.3 : -10.6; B.beam('metal', '#c9ccd0', [b0[0], jy, b0[2]], [b1[0], jy, b1[2]], 1.5, 8); }
      });
    });
  },
};

/* ---------- Derinkuyu ---------- */
/* [x, z, w, d, floor, height, key]  — an illustrative layout, not a survey */
export const ROOMS = [
  [0, 4, 12, 10, -8, 3.4, 'entry'], [-18, 2, 14, 10, -8, 3, 'stable'], [17, 0, 12, 12, -8, 3.2, 'press'],
  [0, -26, 16, 12, -16, 3.4, 'kitchen'], [-20, -26, 12, 10, -16, 3, 'store'], [20, -26, 12, 12, -16, 3.2, 'school'],
  [0, 2, 16, 14, -26, 3.6, 'living'], [-22, 2, 12, 12, -26, 3, 'family'],
  [38, 2, 20, 9, -36, 4.4, 'church'], [38, 2, 8, 22, -36, 4.4, 'church2'],
];
export const derinkuyu = {
  id: 'derinkuyu', name: ['代林库尤地下城', 'Derinkuyu Underground City'], where: ['土耳其 卡帕多奇亚 · 深约85米', 'Cappadocia, Türkiye · about 85 m deep'], icon: '🕯️', group: 'under',
  view: {target: [0, -30, -8], dist: 165, section: 40, az: .12, el: .28},
  note: ['房间布局是示意，不是测绘。', 'The room layout is illustrative, not a survey.'],
  stages: [['弗里吉亚人开凿最早的地道（公元前8–7世纪）', 'Phrygians cut the first tunnels (8th–7th century BC)'], ['罗马与早期基督教时期扩建', 'Extended in Roman and early Christian times'], ['拜占庭时期成为多层城市（约780–1180大扩建）', 'A many-level city in Byzantine times (much enlarged c. 780–1180)'], ['石门、通风井与深井完善', 'Stone doors, air shafts and the deep well'], ['1963年被重新发现', 'Rediscovered in 1963']],
  info: {
    ground: [['凝灰岩', 'Tuff'], ['火山灰形成的软岩，好挖，暴露空气后又会变硬一些。', 'Soft rock made of volcanic ash: easy to carve, and it firms up in air.']],
    top: [['地下第一层：马厩和酒榨', 'Upper level: stables and wine press'], ['牲畜放在靠近地面的层。', 'Animals were kept near the surface.']],
    mid: [['厨房、储藏室与学校房间', 'Kitchen, stores and schoolroom'], ['拱顶房间常被认为是教会学校。', 'A barrel-vaulted room is often described as a religious school.']],
    low: [['居住层', 'Living level'], ['据估计最多可容纳约2万人连同牲畜和粮食，这是估计值，有争议。', 'It may have held up to about 20,000 people with livestock and food; that is an estimate and is debated.']],
    church: [['十字形教堂', 'Cross-shaped church'], ['深处的十字形礼拜堂。', 'A cross-shaped chapel deep down.']],
    shaft: [['通风井和水井', 'Air shaft and well'], ['中央竖井约3米×2.8米，把新鲜空气送到各层；另一口约55米的井取水。', 'A central shaft about 3 by 2.8 m brought air to each level; a 55 m shaft served as a well.']],
    door: [['滚石门', 'Rolling stone doors'], ['巨大的圆石从里面滚过来封住通道，每一层可以单独关闭。', 'Big stone discs rolled across passages from the inside; each floor could be sealed separately.']],
    stair: [['阶梯和通道', 'Stairs and passages'], ['又窄又低，敌人只能一个一个通过。', 'Narrow and low, so attackers could only come one at a time.']],
  },
  model(m) {
    const I = this.info;
    m.part({k: 'ground', s: 0, info: I.ground}, B => { B.box('tuff', '#d8c098', 90, 88, 62, 9, -90, -12); });
    m.part({k: 'extra', s: 4, e: [0, 30, 0], info: I.ground}, B => { const R = rng(3); for (let i = 0; i < 22; i++) { const x = R.range(-34, 34), z = R.range(-40, 16); if (Math.abs(x) < 7 && Math.abs(z - 8) < 10) continue; const h = R.range(2.6, 5); B.box('tuff', R.pick(['#e0c9a0', '#d0b488']), R.range(4, 7), h, R.range(4, 7), x, -2, z, R()); } });
    for (const [lv, s, info] of [[-8, 0, I.top], [-16, 1, I.mid], [-26, 2, I.low], [-36, 2, I.church]]) m.part({k: 'structure', s, grow: [lv - 1, lv + 5], e: [0, (lv + 20) * .9, 24], info}, B => {
      for (const [x, z, w, d, y, h, key] of ROOMS) if (y === lv) {
        B.box('tuff', '#b89468', w + 1.2, .6, d + 1.2, x, y - .6, z); B.box('tuff', '#c8a878', w, h, .5, x, y, z - d / 2 - .25);
        for (const sx of [-1, 1]) B.box('tuff', '#c2a070', .5, h, d, x + sx * (w / 2 + .25), y, z);
        for (const dx of [-w / 3, w / 3]) { B.box('lamp', '#ffb84a', .25, .35, .25, x + dx, y + 1.9, z - d / 2 + .1); }
        if (key === 'church') B.box('tuff', '#8a6a48', 2.4, 1.1, .9, x + 8, y, z);
        if (key === 'press') B.cyl('tuff', '#8a6a48', 2.4, 2.4, .9, x, y, z, 14);
        if (key === 'stable') for (let i = -2; i <= 2; i++) B.box('wood', '#7a5a38', .2, 1.1, 3, x + i * 2.4, y, z - 3);
        if (key === 'kitchen') for (let i = 0; i < 5; i++) B.jar('#a8603a', x - 5 + i * 1.6, y, z - 4, 1.8);
      }
    });
    m.part({k: 'services', s: 3, e: [34, 0, 24], info: I.shaft}, (B, g) => { for (const [sx, sz] of [[-1.5, -1.4], [1.5, -1.4], [1.5, 1.4], [-1.5, 1.4]]) B.box('metal', '#3a9ad0', .25, 85, .25, 11 + sx, -85, -12 + sz); for (let y = -80; y < 0; y += 8) B.box('metal', '#3a9ad0', 3.2, .2, 3, 11, y, -12); g.add(pane(3, 85, 11, -85, -12, 0, '#7ac4ea', .28)); B.box('glass', '#2a7aa0', 6, 1, 6, 11, -86, -12); });
    m.part({k: 'services', s: 1, e: [-36, 0, 24], info: I.stair}, B => { const seg = (a, b) => { const n = 24; for (let i = 0; i <= n; i++) { const t = i / n; B.box('tuff', '#8a6a48', 2, .3, 1.2, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - .3, a[2] + (b[2] - a[2]) * t); } }; seg([0, 0, 18], [0, -8, 8]); seg([-4, -8, -1], [-4, -16, -21]); seg([4, -16, -21], [4, -26, -5]); seg([8, -26, 2], [28, -36, 2]); });
    m.part({k: 'extra', s: 3, e: [0, 0, 40], info: I.door}, B => { for (const [x, y, z] of [[9, -8, 4], [11, -16, -23.6], [9, -26, 3.8]]) { B.cyl('rock', '#8a7a60', 1.3, 1.3, .55, x, y + 1.02, z, 18, 0, Math.PI / 2); B.cyl('rock', '#5a4a38', .18, .18, .7, x, y + .95, z, 8, 0, Math.PI / 2); } });
  },
};

/* ---------- Troll A ---------- */
export const TR = {SEA: -303, DECK: 32, L: 40};
export const legR = y => y < -250 ? 9 + (-250 - y) / 53 * 7 : y > -40 ? 9 - Math.max(0, y + 40) / 70 * 2.4 + 0 : 9;
export const troll = {
  id: 'troll', name: ['Troll A 海上平台', 'Troll A Platform'], where: ['挪威北海 · 总高472米 · 水深303米', 'Norwegian North Sea · 472 m tall · 303 m of water'], icon: '🛢️', group: 'offshore',
  view: {target: [0, -80, 0], dist: 850, section: 90, az: .6},
  stages: [['在干坞浇筑底座和裙板', 'Cast the base and skirts in a dry dock'], ['在峡湾里用滑模浇筑四条混凝土腿', 'Slip-form four concrete legs afloat in a fjord'], ['建造甲板模块', 'Build the deck modules'], ['合龙甲板，拖航到气田（1995年5月）', 'Join the deck and tow to the field (May 1995)'], ['下沉固定，接入油气管线', 'Sink, anchor and connect the pipelines']],
  info: {
    ground: [['海床', 'Seabed'], ['海底是软黏土，所以要靠很深的裙板“吸”在泥里。', 'Soft clay, so the platform has to grip it with deep skirts.']],
    base: [['吸力锚/裙板（约40米）', 'Suction skirts (about 40 m)'], ['抽水形成负压，把裙筒压进海床，像吸盘一样固定。', 'Pumping water out sucks the hollow skirts into the mud and holds them like suction cups.']],
    leg: [['四条混凝土腿', 'Four concrete legs'], ['壁厚超过1米，分段锥形，下端和上端放大。钢筋混凝土在海水里耐久。', 'Walls over 1 m thick, in conical sections that flare at top and bottom. Reinforced concrete lasts well in seawater.']],
    tie: [['连接框架', 'Chord shortener'], ['一个钢筋混凝土框把四条腿连在一起，减小波浪引起的晃动。位置高度为示意。', 'A reinforced-concrete box ties the legs together against wave shake. Its height here is illustrative.']],
    riser: [['立管和电梯', 'Risers and lift'], ['一条腿里有输气立管，还有一部电梯，从平台到海底要九分多钟。', 'One leg holds the gas risers and a lift that takes over nine minutes to reach the seabed.']],
    deck: [['生产甲板', 'Production deck'], ['处理井口来的天然气。设备布置为示意。', 'Processes gas from the wells. Equipment layout is illustrative.']],
    top: [['井架、火炬臂和直升机坪', 'Derrick, flare boom and helideck'], ['人员靠直升机往返。', 'Crews come and go by helicopter.']],
    sea: [['北海', 'The North Sea'], ['冬季浪高可超过十米。', 'Winter waves can top ten metres.']],
  },
  model(m) {
    const I = this.info, {SEA, DECK, L} = TR, legs = [[-L, -L], [L, -L], [L, L], [-L, L]];
    m.part({k: 'ground', s: 0, info: I.ground}, B => B.box('sand', '#8a7c5c', 260, 46, 260, 0, SEA - 46, 0));
    m.part({k: 'foundation', s: 0, e: [0, -70, 0], info: I.base}, B => { for (const [x, z] of legs) { B.cyl('concrete', '#a8a296', 22, 22, 8, x, SEA, z, 28); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; B.cyl('concrete', '#8f897e', 8.4, 8.4, 40, x + Math.cos(a) * 14, SEA - 38, z + Math.sin(a) * 14, 14); } } });
    legs.forEach(([x, z], k) => m.part({k: 'structure', id: 'leg' + k, s: 1, grow: [SEA, DECK], e: [x * .9, 0, z * .9], info: I.leg}, B => {
      const ys = [SEA + 8, -280, -250, -200, -140, -80, -40, 0, DECK - 2];
      for (let i = 0; i < ys.length - 1; i++) B.cyl('concrete', i % 2 ? '#c8c2b4' : '#bfb9ab', legR(ys[i + 1]), legR(ys[i]), ys[i + 1] - ys[i], x, ys[i], z, 28);
    }));
    m.part({k: 'structure', s: 1, grow: [-160, -140], e: [0, 60, 0], info: I.tie}, B => { for (let k = 0; k < 4; k++) { const [x, z] = legs[k], [x1, z1] = legs[(k + 1) % 4]; B.box('concrete', '#b0aa9c', Math.abs(x1 - x) || 7, 16, Math.abs(z1 - z) || 7, (x + x1) / 2, -154, (z + z1) / 2); } });
    m.part({k: 'services', s: 4, e: [-110, 0, -40], info: I.riser}, B => { const [x, z] = legs[0]; for (let i = 0; i < 4; i++) B.cyl('paint', ['#d84a3a', '#e0a828', '#2f7fbf', '#3a9a5a'][i], .9, .9, DECK - SEA - 6, x - 3 + i * 2, SEA + 6, z - 2, 8); B.box('paint', '#f2f0ea', 3, 4, 3, x, -120, z + 3); B.box('metal', '#888', .3, DECK - SEA, .3, x, SEA, z + 3); });
    m.part({k: 'shell', s: 3, e: [0, 80, 0], info: I.deck}, B => {
      B.box('paint', '#e0a828', 112, 4, 100, 0, DECK - 4, 0);
      for (const [x, z, w, h, d, c] of [[-30, -24, 34, 16, 30, '#d8d4cc'], [8, -28, 28, 11, 24, '#8fa0ae'], [34, 16, 26, 18, 28, '#c8502a'], [-36, 26, 24, 22, 26, '#f2f0ea'], [2, 30, 26, 9, 20, '#3a6a9a']]) { B.box('metal', c, w, h, d, x, DECK, z); B.box('metal', '#5a5e66', w + 2, .6, d + 2, x, DECK + h, z); }
      for (let i = 0; i < 6; i++) B.cyl('metal', '#c9d2d8', 2.6, 2.6, 12 + (i % 3) * 3, -6 + i * 6, DECK, 4, 14);
      for (let x = -50; x <= 50; x += 10) for (const z of [-2, 9]) B.cyl('metal', '#e0a828', .5, .5, 3, x, DECK, z, 8);
      for (const y of [DECK + 3, DECK + 4]) B.beam('metal', '#c23b2e', [-50, y, 3], [50, y, 3], .5, 6);
    });
    m.part({k: 'extra', s: 3, grow: [DECK, 169], e: [0, 160, 0], info: I.top}, B => {
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.beam('paint', '#c23b2e', [12 + sx * 9, DECK + 8, -8 + sz * 9], [12 + sx * 2, 165, -8 + sz * 2], .8, 6);
      for (let y = DECK + 8; y < 160; y += 10) { const k = y => 9 - (y - DECK - 8) / (165 - DECK - 8) * 7, a = k(y), b = k(y + 10); for (const s of [-1, 1]) { B.beam('paint', y % 20 < 10 ? '#f2f0ea' : '#c23b2e', [12 - a, y, -8 + s * a], [12 + b, y + 10, -8 + s * b], .35, 4); B.beam('paint', '#c23b2e', [12 + s * a, y, -8 - a], [12 + s * b, y + 10, -8 + b], .35, 4); } }
      B.box('metal', '#555', 5, 4, 5, 12, 165, -8);
      B.beam('paint', '#e0a828', [50, DECK + 2, -30], [118, DECK + 38, -52], .9, 6); B.ball('lamp', '#ffb030', 3.4, 120, DECK + 41, -53); B.ball('lamp', '#ff6020', 2, 122, DECK + 45, -54);
      B.cyl('metal', '#6a7078', 17, 17, 1.4, -40, DECK + 24, 40, 8); const t = new THREE.TorusGeometry(10, .5, 6, 32); t.rotateX(Math.PI / 2); B.add(t, 'paint', '#e8c43a', -40, DECK + 25.5, 40); B.box('plain', '#f2f0ea', 2, .12, 9, -43, DECK + 25.4, 40); B.box('plain', '#f2f0ea', 2, .12, 9, -37, DECK + 25.4, 40); B.box('plain', '#f2f0ea', 5, .12, 2, -40, DECK + 25.4, 40);
      B.beam('metal', '#888', [-40, DECK + 22, 34], [-40, DECK + 24, 40], 1, 6);
    });
  },
};
