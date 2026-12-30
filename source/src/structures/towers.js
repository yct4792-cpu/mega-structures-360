/* Burj Khalifa, Merdeka 118 and the Petronas Twin Towers: true heights, simplified shapes. */
import * as THREE from 'three';
import {TAU, prism, loft, ngon, rect, rng, triGeo, pane} from '../lib/lib.js';

const inGaps = (y0, y1, gaps = []) => { let list = [[y0, y1]]; for (const [a, b] of gaps) list = list.flatMap(([p, q]) => b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]].filter(([x, y]) => y - x > .3)); return list; };

/* ---------- Burj Khalifa ---------- */
export const DIR = [Math.PI / 2, Math.PI / 2 + TAU / 3, Math.PI / 2 + 2 * TAU / 3];   /* wing directions in plan (x, z) */
const TIER = 585 / 27;
export function wingShape(y, w) {
  const i = Math.floor(y / TIER), n = Math.floor((i + 2 - w) / 3);
  return {L: Math.max(9, 72 - n * 7), W: Math.max(11, 25 - n * 1.5)};
}
export function wingPts(a, L, W) {
  const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [c * u - s * v, s * u + c * v], h = W / 2, pts = [P(0, -h)];
  for (let k = 0; k <= 8; k++) { const t = -Math.PI / 2 + k / 8 * Math.PI; pts.push(P(L - h + Math.cos(t) * h, Math.sin(t) * h)); }
  pts.push(P(0, h));
  return pts.reverse();
}
export const burj = {
  id: 'burj', name: ['哈利法塔', 'Burj Khalifa'], where: ['阿联酋 迪拜 · 828 米 · 2010', 'Dubai, UAE · 828 m · 2010'], icon: '🏙️', group: 'tower',
  view: {target: [0, 380, 0], dist: 1180, section: 90},
  stages: [['打桩（2004）', 'Piling (2004)'], ['浇筑筏板基础', 'Raft foundation'], ['核心筒和三翼升到约150米', 'Core and three wings to about 150 m'], ['升到约370米', 'Up to about 370 m'], ['混凝土结构到约585米', 'Concrete structure to about 585 m'], ['顶部钢结构与尖塔', 'Steel top and spire'], ['幕墙完工，启用（2010）', 'Cladding done, opened (2010)']],
  info: {
    ground: [['场地', 'Site'], ['迪拜的沙层和软弱岩层，地下水位高且含盐。', 'Sand and weak rock with a high, salty water table.']],
    foundation: [['筏板和桩基', 'Raft and piles'], ['192 根直径1.5米、长约43米的桩托住厚筏板，靠桩身摩擦力承重。', '192 piles, 1.5 m wide and about 43 m long, carry a thick raft mainly by friction along their sides.']],
    core: [['扶壁核心筒', 'Buttressed core'], ['六边形中央核心筒抗扭，三个翼楼像扶壁一样互相撑住，这就是“扶壁核心”体系。', 'A hexagonal core resists twisting; the three wings brace it like buttresses.']],
    structure: [['楼板和翼墙', 'Floors and wing walls'], ['钢筋混凝土楼板把风力传给翼墙和核心筒。全楼约用33万立方米混凝土。', 'Reinforced concrete floors pass wind forces to the walls and core. About 330,000 m³ of concrete in all.']],
    services: [['电梯和机电', 'Lifts and building services'], ['电梯井集中在核心筒内；每隔一段有设备层。位置为示意。', 'Lift shafts sit inside the core, with plant floors at intervals. Positions are illustrative.']],
    shell: [['玻璃幕墙与退台', 'Glass skin and setbacks'], ['27 次螺旋退台让风无法形成整齐的旋涡，减小摇摆。', '27 spiralling setbacks stop wind from shedding in step, which cuts sway.']],
    spire: [['钢尖塔', 'Steel spire'], ['顶部约242米是尖塔，用超过4000吨钢。', 'The top 242 m or so is spire, using more than 4,000 t of steel.']],
  },
  model(m) {
    const I = this.info, gaps = m.opts.gaps;
    m.part({k: 'ground', s: 0, info: I.ground}, B => B.cyl('sand', '#d9c49a', 130, 130, 1.2, 0, -5, 0, 48));
    m.part({k: 'foundation', s: 0, e: [0, -90, 0], info: I.foundation}, B => {
      let n = 0;
      for (const [u, v] of [...Array(64)].map((_, i) => [8 + (i % 16) * 5, ((i >> 4) - 1.5) * 8])) for (const a of DIR) if (n < 192) { B.cyl('concrete', '#a9a398', .75, .75, 43, Math.cos(a) * u - Math.sin(a) * v, -51.7, Math.sin(a) * u + Math.cos(a) * v, 8); n++; }
    });
    m.part({k: 'foundation', s: 1, e: [0, -40, 0], info: I.foundation}, B => { for (const a of DIR) prism(B, 'concrete', '#bdb7aa', wingPts(a, 92, 36), -8.7, -5); prism(B, 'concrete', '#bdb7aa', ngon(6, 30), -8.7, -5); });
    const bands = [[0, 150, 2], [150, 370, 3], [370, 585, 4]];
    bands.forEach(([b0, b1, s], bi) => {
      m.part({k: 'core', s, grow: [b0, b1], e: [0, bi * 45, 0], info: I.core}, B => { for (const [y0, y1] of inGaps(b0 ? b0 : -5, b1, gaps)) prism(B, 'concrete', '#c8c0b0', ngon(6, b0 < 370 ? 12 : 8), y0, y1); });
      m.part({k: 'structure', s, grow: [b0, b1], e: [0, bi * 90 + 40, 0], info: I.structure}, B => {
        for (let y = b0 + TIER / 3; y < b1; y += TIER / 3) { if (inGaps(y - 1, y + 1, gaps).length !== 1) continue; DIR.forEach((a, w) => { const q = wingShape(y, w); prism(B, 'concrete', '#d6d0c4', wingPts(a, q.L - 1.2, q.W - 2.4), y - .5, y); }); }
      });
      m.part({k: 'services', s, grow: [b0, b1], e: [90, bi * 45, 0], info: I.services}, B => {
        ['#d84a3a', '#2f7fbf', '#e0a828', '#3a9a5a', '#8a4ab0', '#d84a3a'].forEach((c, i) => { const a = i / 6 * TAU; B.cyl('paint', c, 1.4, 1.4, b1 - b0, Math.cos(a) * 6, b0, Math.sin(a) * 6, 8); });
        for (let y = b0 + 70; y < b1; y += 110) if (inGaps(y, y + 6, gaps).length === 1) B.cyl('metal', '#5a5e66', 15, 15, 5, 0, y, 0, 6);
      });
      DIR.forEach((a, w) => m.part({k: 'shell', s: s + (s === 4 ? 2 : 1), e: [Math.cos(a) * 110, 0, Math.sin(a) * 110], info: I.shell}, B => {
        for (let i = 0; i < 27; i++) {
          const t0 = Math.max(b0, i * TIER), t1 = Math.min(b1, (i + 1) * TIER); if (t1 - t0 < .3) continue;
          const q = wingShape(t0 + .1, w), pts = wingPts(a, q.L, q.W);
          for (const [y0, y1] of inGaps(t0, t1, gaps)) { loft(B, 'facade', '#a9c4da', pts, y0, pts, y1); for (const f of [-.33, 0, .33]) { const c = Math.cos(a), sn = Math.sin(a), u = q.L - q.W / 2 + Math.cos(f * 2.4) * q.W / 2, v = Math.sin(f * 2.4) * q.W / 2; B.box('metal', '#e6ebf0', .5, y1 - y0, .5, c * u - sn * v, y0, sn * u + c * v); } }
          if (inGaps(t1 - 1, t1 + 1, gaps).length === 1) prism(B, 'metal', '#dfe5ea', wingPts(a, q.L + .5, q.W + 1), t1 - .5, t1 + .3);
        }
      }));
    });
    m.part({k: 'structure', s: 5, grow: [585, 740], e: [0, 330, 0], info: I.spire}, B => { let y = 585, r = 7.5; while (y < 740) { const h = Math.min(31, 740 - y); if (inGaps(y, y + h, gaps).length === 1) B.cyl('steelglass', '#cfdbe6', r * .82, r, h, 0, y, 0, 12); y += h; r *= .82; } });
    m.part({k: 'structure', s: 5, grow: [740, 828], e: [0, 420, 0], info: I.spire}, B => { B.cyl('metal', '#d8dde2', 1.3, 2.4, 40, 0, 740, 0, 8); B.cyl('metal', '#d8dde2', .5, 1.3, 30, 0, 780, 0, 8); B.cyl('metal', '#c23b2e', .15, .5, 18, 0, 810, 0, 6); });
  },
};

/* ---------- Merdeka 118 ---------- */
export const mr = y => y < 500 ? 37 - 17 * (y / 500) : 20 - 9 * ((y - 500) / 30);
export function merdekaRing(y, k = 1) {
  const t = Math.abs(((y / 130) % 1) * 2 - 1);
  return Array.from({length: 8}, (_, i) => { const a = -i / 8 * TAU + Math.PI / 8, r = mr(Math.min(y, 530)) * k * (i % 2 ? .9 + .22 * t : 1.12 - .22 * t); return [Math.cos(a) * r, Math.sin(a) * r]; });
}
export const merdeka = {
  id: 'merdeka', name: ['默迪卡118', 'Merdeka 118'], where: ['马来西亚 吉隆坡 · 678.9 米 · 2023 建成', 'Kuala Lumpur · 678.9 m · completed 2023'], icon: '💎', group: 'tower',
  view: {target: [0, 320, 0], dist: 980, section: 60},
  stages: [['开挖圆形围堰（2015）', 'Circular cofferdam dig (2015)'], ['筏板与桩基', 'Raft and piles'], ['核心筒和巨柱到约200米', 'Core and mega columns to about 200 m'], ['到约400米，安装伸臂桁架', 'To about 400 m, outriggers in'], ['混凝土封顶（2020）', 'Concrete core topped out (2020)'], ['尖塔安装（2022）', 'Spire finished (2022)'], ['幕墙完工（2023）', 'Cladding complete (2023)']],
  info: {
    ground: [['吉隆坡市中心', 'Central Kuala Lumpur'], ['紧邻独立体育场的历史场地。', 'Next to the historic Stadium Merdeka.']],
    foundation: [['圆形围堰、筏板与桩', 'Cofferdam, raft and piles'], ['圆形挡土墙靠“环向受压”自己撑住，不需要横撑。筏板和桩的尺寸为示意。', 'The circular retaining wall holds itself by hoop compression, with no struts. Raft and pile sizes here are illustrative.']],
    core: [['混凝土核心筒', 'Concrete core'], ['高性能混凝土核心筒承担大部分风力和地震力。', 'A high-performance concrete core takes most wind and quake forces.']],
    structure: [['巨柱与伸臂桁架', 'Mega columns and outriggers'], ['三组三层高的伸臂桁架把核心筒和外围巨柱连起来，像张开手臂站稳。', 'Three sets of 3-storey outriggers tie the core to the big outer columns, like bracing with outstretched arms.']],
    services: [['电梯和机电', 'Lifts and services'], ['位置为示意。', 'Positions are illustrative.']],
    shell: [['钻石切面幕墙', 'Faceted glass skin'], ['三角切面的灵感来自马来西亚传统图案。', 'The triangular facets draw on Malaysian patterns.']],
    spire: [['尖塔', 'Spire'], ['约160米的尖塔用三维空间桁架，占总高近四分之一。', 'A spire of about 160 m with a 3D space-truss frame, almost a quarter of the height.']],
  },
  model(m) {
    const I = this.info, gaps = m.opts.gaps;
    m.part({k: 'ground', s: 0, info: I.ground}, B => B.cyl('dirt', '#b89a78', 85, 85, 1, 0, -6, 0, 40));
    m.part({k: 'foundation', s: 0, e: [0, -80, 0], info: I.foundation}, B => { for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; B.box('concrete', '#a9a398', 9.6, 28, 1.6, Math.cos(a) * 62, -34, Math.sin(a) * 62, -a + Math.PI / 2); } for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (i * i + j * j <= 18) B.cyl('concrete', '#9a948a', 1.1, 1.1, 36, i * 9, -70, j * 9, 8); });
    m.part({k: 'foundation', s: 1, e: [0, -36, 0], info: I.foundation}, B => B.box('concrete', '#bdb7aa', 82, 5, 82, 0, -34, 0, Math.PI / 4));
    const bands = [[0, 200, 2], [200, 400, 3], [400, 505, 4]];
    bands.forEach(([b0, b1, s], bi) => {
      m.part({k: 'core', s, grow: [b0, b1], e: [0, bi * 40, 0], info: I.core}, B => { for (const [y0, y1] of inGaps(b0 ? b0 : -29, b1, gaps)) { const w = b0 < 200 ? 22 : 17; prism(B, 'concrete', '#c8c0b0', rect(w, w), y0, y1); } });
      m.part({k: 'structure', s, grow: [b0, b1], e: [0, bi * 80 + 30, 0], info: I.structure}, B => {
        for (let i = 0; i < 8; i++) for (let y = b0; y < b1; y += 25) { const y1 = Math.min(b1, y + 25); if (inGaps(y, y1, gaps).length !== 1) continue; const p = merdekaRing(y, .8)[i], q = merdekaRing(y1, .8)[i]; B.beam('concrete', '#8fa0b0', [p[0], y, p[1]], [q[0], y1, q[1]], 1.7 - y / 500, 8); }
        for (let y = b0 + 8; y < b1; y += 8.4) if (inGaps(y - 1, y + 1, gaps).length === 1) prism(B, 'concrete', '#d6d0c4', merdekaRing(y, .9), y - .35, y);
        for (const oy of [150, 300, 420]) if (oy >= b0 && oy < b1) { const ring = merdekaRing(oy, .8); for (let i = 0; i < 8; i++) { const p = ring[i], q = ring[(i + 1) % 8], c = [Math.sign(p[0]) * 9, Math.sign(p[1]) * 9]; B.beam('paint', '#d8632a', [c[0], oy, c[1]], [p[0], oy + 13, p[1]], .9, 6); B.beam('paint', '#d8632a', [c[0], oy + 13, c[1]], [p[0], oy, p[1]], .9, 6); B.beam('paint', '#d8632a', [p[0], oy, p[1]], [q[0], oy + 13, q[1]], .6, 5); B.beam('paint', '#d8632a', [p[0], oy + 13, p[1]], [q[0], oy + 13, q[1]], .6, 5); } }
      });
      m.part({k: 'services', s, grow: [b0, b1], e: [-80, bi * 40, 0], info: I.services}, B => { ['#d84a3a', '#2f7fbf', '#e0a828', '#3a9a5a'].forEach((c, i) => B.cyl('paint', c, 1.8, 1.8, b1 - b0, (i % 2 ? 5 : -5), b0, (i > 1 ? 5 : -5), 8)); });
      m.part({k: 'shell', s: s + (s === 4 ? 2 : 1), e: [70 + bi * 12, bi * 40, 30], info: I.shell}, B => {
        const R = rng(19 + bi);
        for (let y = b0; y < b1 - .1; y += 26) for (const [y0, y1] of inGaps(y, Math.min(b1, y + 26), gaps)) {
          const lo = merdekaRing(y0), hi = merdekaRing(y1);
          for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, a = [lo[i][0], y0, lo[i][1]], b = [lo[j][0], y0, lo[j][1]], c = [hi[j][0], y1, hi[j][1]], d = [hi[i][0], y1, hi[i][1]]; const flip = (i + Math.floor(y / 26)) % 2; const tris = flip ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]; for (const t of tris) B.add(triGeo(t.flat()), 'facade', R.pick(['#8fb0cc', '#a8c6dd', '#7597b8', '#bcd4e4']), 0, 0, 0, 0, 0, 0, .02); B.beam('metal', '#e6ebf0', flip ? a : b, flip ? c : d, .28, 4); B.beam('metal', '#e6ebf0', a, d, .25, 4); }
        }
      });
    });
    m.part({k: 'shell', s: 5, grow: [505, 600], e: [0, 260, 0], info: I.spire}, B => {
      const R = (y, k) => ngon(8, 15.5 * (1 - (y - 505) / 120) + 2, 0, 0, k);
      for (let y = 505; y < 600; y += 19) for (const [y0, y1] of inGaps(y, Math.min(600, y + 19), gaps)) loft(B, 'facade', (y / 19 | 0) % 2 ? '#a8c6dd' : '#8fb0cc', R(y0, (y0 - 505) / 60), y0, R(y1, (y1 - 505) / 60), y1);
      if (inGaps(504, 506, gaps).length) prism(B, 'metal', '#e6ebf0', merdekaRing(505, 1.02), 504, 505.4);
    });
    m.part({k: 'structure', s: 5, grow: [600, 679], e: [0, 340, 0], info: I.spire}, B => { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; B.beam('metal', '#dfe5ea', [Math.cos(a) * 3.6, 598, Math.sin(a) * 3.6], [Math.cos(a) * .6, 668, Math.sin(a) * .6], .45, 6); } for (let y = 600; y < 664; y += 7) { const r = 3.6 - (y - 598) / 70 * 3, r2 = 3.6 - (y - 591) / 70 * 3; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, b = (i + 1) / 3 * TAU; B.beam('metal', '#c9d2d8', [Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(b) * r2, y + 7, Math.sin(b) * r2], .2, 4); } } B.cyl('metal', '#e8edf2', .2, .7, 11, 0, 668, 0, 6); });
  },
};

/* ---------- Petronas Twin Towers (KLCC) ---------- */
export function starPts(R, cx = 0, cz = 0) {
  const pts = [];
  for (let k = 0; k < 8; k++) { const a = -k * TAU / 8; for (const [d, r] of [[0, 1], [-10, .84], [-16, .9], [-22.5, .93], [-29, .9], [-35, .84]]) { const t = a + d * Math.PI / 180; pts.push([cx + Math.cos(t) * R * r, cz + Math.sin(t) * R * r]); } }
  return pts;
}
const PT = [[0, 250, 23.5], [250, 300, 21], [300, 340, 17.5], [340, 375, 14], [375, 405, 9.5]];
export const PX = 52;
export const klcc = {
  id: 'klcc', name: ['国油双峰塔', 'Petronas Twin Towers'], where: ['马来西亚 吉隆坡 KLCC · 451.9 米 · 1998', 'KLCC, Kuala Lumpur · 451.9 m · 1998'], icon: '🕌', group: 'tower',
  view: {target: [0, 180, 0], dist: 720, section: 90},
  stages: [['打下摩擦桩', 'Friction piles'], ['4.6米厚筏板', '4.6 m thick raft'], ['核心筒和超级柱到约170米', 'Cores and super columns to about 170 m'], ['吊装天桥（1995）', 'Sky bridge lifted (1995)'], ['到约375米', 'Up to about 375 m'], ['安装尖塔', 'Pinnacles fitted'], ['完工（1998）', 'Complete (1998)']],
  info: {
    ground: [['KLCC 场地', 'KLCC site'], ['原址地下是软硬不均的石灰岩，整座楼因此挪了约61米到软岩上。', 'Uneven limestone below meant the whole site was moved about 61 m onto softer, more even rock.']],
    foundation: [['摩擦桩与筏板', 'Friction piles and raft'], ['每塔一块约4.6米厚、3.25万吨的筏板，下面是104根深60到114米的桩。', 'Each tower sits on a raft about 4.6 m thick (32,500 t) over 104 piles 60 to 114 m deep.']],
    core: [['中央核心筒', 'Central core'], ['约23米见方的混凝土核心筒，是“筒中筒”的内筒。', 'A concrete core about 23 m square: the inner tube of a tube-in-tube frame.']],
    structure: [['16根超级柱与环梁', '16 super columns and ring beams'], ['外圈16根高强混凝土柱用环梁连成外筒。', 'An outer ring of 16 high-strength concrete columns, tied by ring beams.']],
    services: [['双层电梯', 'Double-deck lifts'], ['每塔38部电梯，主电梯是上下两层轿厢。位置为示意。', '38 lifts per tower; the main ones have two cabs stacked. Positions illustrative.']],
    shell: [['八角星立面', 'Eight-pointed star skin'], ['两个正方形交叠成八角星，内角加圆弧，灵感来自伊斯兰几何。不锈钢遮阳线条环绕。', 'Two squares overlap into an 8-point star with curved infills, from Islamic geometry, ringed by stainless steel sunshades.']],
    bridge: [['空中天桥', 'Sky bridge'], ['41、42层，离地170米，长58.4米，重750吨；两端可滑动，让双塔能各自摇摆。', 'Levels 41 and 42, 170 m up, 58.4 m long, 750 t. Sliding ends let the towers sway independently.']],
    spire: [['尖塔', 'Pinnacle'], ['屋顶405.5米以上是约46米的尖塔。', 'About 46 m of pinnacle above the 405.5 m roof.']],
  },
  model(m) {
    const I = this.info, gaps = m.opts.gaps;
    m.part({k: 'ground', s: 0, info: I.ground}, B => B.box('dirt', '#b89a78', 190, 1, 130, 0, -6.2, -8));
    for (const side of [-1, 1]) {
      const cx = side * PX;
      m.part({k: 'foundation', s: 0, e: [side * 30, -90, 0], info: I.foundation}, B => { const R = rng(side + 5); for (let n = 0; n < 104; n++) { const r = 30 * Math.sqrt((n + .5) / 104), a = n * 2.39996, len = R.range(60, 114); B.cyl('concrete', '#a9a398', .7, .7, len, cx + Math.cos(a) * r, -9.6 - len, Math.sin(a) * r, 7); } });
      m.part({k: 'foundation', s: 1, e: [side * 30, -36, 0], info: I.foundation}, B => B.cyl('concrete', '#bdb7aa', 33, 33, 4.6, cx, -9.6, 0, 32));
      for (const [b0, b1, s, bi] of [[0, 170, 2, 0], [170, 375, 4, 1]]) {
        m.part({k: 'core', s, grow: [b0, b1], e: [side * 40, bi * 40, 0], info: I.core}, B => { for (const [y0, y1] of inGaps(b0 ? b0 : -5, b1, gaps)) { if (y0 < 345) prism(B, 'concrete', '#c8c0b0', rect(14, 14, cx), y0, Math.min(y1, 345)); if (y1 > 345) prism(B, 'concrete', '#c8c0b0', rect(9, 9, cx), Math.max(345, y0), y1); } });
        m.part({k: 'structure', s, grow: [b0, b1], e: [side * 40, bi * 70 + 30, 0], info: I.structure}, B => {
          for (const [t0, t1, R] of PT) { const a0 = Math.max(b0, t0), a1 = Math.min(b1, t1); if (a1 <= a0) continue;
            for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = cx + Math.cos(a) * R * .76, z = Math.sin(a) * R * .76; for (const [y0, y1] of inGaps(a0, a1, gaps)) B.cyl('concrete', '#9fb0bc', 1.15 - a0 / 700, 1.2 - a0 / 700, y1 - y0, x, y0, z, 8); }
            for (let y = a0 + 8; y <= a1; y += 8) if (inGaps(y - 1, y + 1, gaps).length === 1) prism(B, 'concrete', '#d6d0c4', ngon(16, R * .82, cx), y - .35, y);
          }
        });
        m.part({k: 'services', s, grow: [b0, b1], e: [side * 110, bi * 40, 0], info: I.services}, B => { ['#d84a3a', '#2f7fbf', '#e0a828', '#3a9a5a'].forEach((c, i) => B.cyl('paint', c, 1.3, 1.3, b1 - b0, cx + (i % 2 ? 3.5 : -3.5), b0, (i > 1 ? 3.5 : -3.5), 8)); });
      }
      for (const [b0, b1, s, bi] of [[0, 170, 3, 0], [170, 300, 5, 1], [300, 405, 6, 2]]) m.part({k: 'shell', s, e: [side * 55, bi * 55, 65], info: I.shell}, B => {
        for (const [t0, t1, R] of PT) { const a0 = Math.max(b0, t0), a1 = Math.min(b1, t1); if (a1 <= a0) continue;
          const pts = starPts(R, cx);
          for (const [y0, y1] of inGaps(a0, a1, gaps)) { loft(B, 'steelglass', '#c3ced8', pts, y0, pts, y1); for (let y = y0 + 4; y < y1 - 1; y += 8) loft(B, 'metal', '#eef2f5', starPts(R * 1.045, cx), y, starPts(R * 1.045, cx), y + .7); }
          if (a1 === t1 && inGaps(t1 - 1, t1 + 1, gaps).length === 1) prism(B, 'metal', '#e4e9ee', starPts(R * 1.06, cx), t1 - .6, t1 + .5);
        }
      });
      m.part({k: 'shell', s: 5, grow: [405, 452], e: [side * 55, 200, 65], info: I.spire}, B => {
        [[405, 8, 7], [412, 6.6, 5], [418, 5, 5], [424, 3.6, 4]].forEach(([y, r, h]) => { B.cyl('steelglass', '#d8e0e8', r * .8, r, h, cx, y, 0, 16); B.cyl('metal', '#eef2f5', r * .95, r * .95, .6, cx, y + h - .3, 0, 16); });
        B.cyl('metal', '#dfe5ea', .5, 1.5, 14, cx, 428, 0, 10); B.ball('metal', '#eef2f5', 2, cx, 438, 0); B.cyl('metal', '#eef2f5', .12, .4, 12, cx, 440, 0, 6);
      });
      /* the lower "bustle" tower behind each one */
      m.part({k: 'shell', s: 3, e: [side * 30, 0, -70], info: I.shell}, B => { for (let y = 0; y < 170; y += 8) { B.cyl('steelglass', '#c3ced8', 11, 11, 7.4, cx, y, -30, 20); B.cyl('metal', '#eef2f5', 11.5, 11.5, .6, cx, y + 7.4, -30, 20); } B.cone('metal', '#dfe5ea', 9, 8, cx, 170, -30, 20); });
    }
    m.part({k: 'extra', s: 3, e: [0, 0, 90], info: I.bridge}, (B, g) => {
      const w = PX - 20;
      B.box('metal', '#aab4bd', w * 2, .8, 6.4, 0, 169.2, 0); B.box('metal', '#aab4bd', w * 2, .5, 6.4, 0, 174, 0); B.box('metal', '#dfe5ea', w * 2, .7, 6.8, 0, 178.4, 0);
      for (let x = -w; x <= w; x += 4) for (const z of [-3.1, 3.1]) B.box('metal', '#e8edf2', .22, 9.2, .22, x, 170, z);
      for (const z of [-3.15, 3.15]) { g.add(pane(w * 2, 3.8, 0, 170.1, z, 0, '#cfe8f4', .14)); g.add(pane(w * 2, 3.8, 0, 174.5, z, 0, '#cfe8f4', .14)); }
      for (const s of [-1, 1]) for (const z of [-2.6, 2.6]) B.beam('metal', '#dfe5ea', [s * (PX - 17), 120, z], [s * 3, 168.6, z], .75, 8);
      B.box('metal', '#c9d2d8', 8, 1.4, 6, 0, 167.6, 0);
    });
  },
};
