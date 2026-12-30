/* Engineer lab: design a tower or a bridge, then load it with wind, quakes and traffic. Simplified physics. */
import * as THREE from 'three';
import {esc, P, T1, lang, setLang} from '../util.js';
import {setNight, winClone, mat} from '../kit.js';
import {truck, built, clamp, sea, rng} from '../lib/lib.js';
import {towerModel, runTower, Bridge, BMAT, TMAT, TSYS, SHAPES, FH, G} from './physics.js';
import {preset, PRESETS} from './presets.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const L = (zh, en) => esc(T1(zh, en));
const heat = u => { const c = new THREE.Color(); u = clamp(u, 0, 1); return c.setHSL(u < .6 ? .58 - .4 * (u / .6) : .18 - .18 * ((u - .6) / .4), .75, .52); };
const seg = (key, opts, cur) => `<div class="seg">${Object.entries(opts).map(([v, n]) => `<button type="button" data-a="set" data-k="${key}" data-v="${v}" aria-pressed="${v === String(cur)}">${esc(P(n))}</button>`).join('')}</div>`;
const slider = (key, label, min, max, step, val, unit) => `<label>${label} <b data-out="${key}">${val}${unit}</b><input type="range" data-k="${key}" data-u="${unit}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const MARK = [['❌', '不通过', 'Fails'], ['⚠️', '勉强', 'Marginal'], ['✅', '通过', 'Passes']];

export class Lab {
  constructor({onClose}) {
    this.onClose = onClose; this.tab = 'tower';
    this.t = {floors: 50, width: 36, amount: 1, shape: 'box', sys: 'core', mat: 'rc', damper: 'none', found: 'piles', wind: 35, pga: .25};
    this.b = {span: 60, mat: 'steel', sec: 'M', tool: 'view', wind: 35, pga: .3, design: preset('pratt', 60)};
    this.xray = false;
  }
  mount(holder) {
    const el = this.el = document.createElement('div'); el.className = 'mus lab';
    el.innerHTML = `<div class="bar"><button type="button" data-a="close">‹</button><div class="bart"><b>${L('工程师实验室', 'Engineer lab')}</b><small>${L('简化模型，只供学习，不能用于真实设计', 'Simplified models for learning, not for real design')}</small></div></div>
      <div class="mcv"><div class="lhud"></div><div class="mtools"><button type="button" data-a="xray" aria-pressed="false">🩻</button><button type="button" data-a="spin" aria-pressed="false">🎬</button><button type="button" data-a="lang">中/EN</button></div></div>
      <div class="mpanel"><div class="mtabs"><button type="button" data-a="tab" data-v="tower"></button><button type="button" data-a="tab" data-v="bridge"></button></div><div class="mctl"></div><div class="minfo"></div></div>`;
    this.titles();
    holder.appendChild(el);
    el.addEventListener('click', e => this.click(e)); el.addEventListener('input', e => this.input(e));
    const wrap = el.querySelector('.mcv');
    const R = this.R = new THREE.WebGLRenderer({antialias: true, alpha: true, logarithmicDepthBuffer: true});
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; wrap.prepend(R.domElement);
    const scene = this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(35, 1, 1, 20000);
    scene.add(new THREE.HemisphereLight('#e8f4ff', '#b09a78', 1.8));
    const sun = this.sun = new THREE.DirectionalLight('#fff2da', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); scene.add(sun, sun.target);
    const pm = new THREE.PMREMGenerator(R), env = new THREE.Scene(); env.background = new THREE.Color('#a8c8ea'); this.envTex = pm.fromScene(env).texture; scene.environment = this.envTex; pm.dispose();
    this.world = new THREE.Group(); scene.add(this.world);
    this.cv = R.domElement; this.bindCanvas();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(wrap); this.resize();
    this.setTab('tower');
    let last = performance.now();
    const loop = now => { this.raf = requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000); last = now; if (document.hidden) return; this.tick(dt); R.render(scene, this.cam); };
    this.raf = requestAnimationFrame(loop);
  }
  titles() {
    this.el.querySelector('.bart').innerHTML = `<b>${L('工程师实验室', 'Engineer lab')}</b><small>${L('简化模型，只供学习，不能用于真实设计', 'Simplified models for learning, not for real design')}</small>`;
    this.el.querySelector('[data-v=tower]').textContent = '🏢 ' + T1('设计高楼', 'Tower'); this.el.querySelector('[data-v=bridge]').textContent = '🌉 ' + T1('建造桥梁', 'Bridge');
  }
  clearWorld() {
    this.world.traverse(o => { o.geometry?.dispose(); if (o.userData.own) o.material.dispose(); }); this.world.clear(); this.run = null; this.fall = null;
    this.el.querySelector('.lhud').innerHTML = '';
  }
  setTab(tab) {
    this.tab = tab; this.el.querySelectorAll('[data-a=tab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === tab)));
    this.clearWorld(); this.yawOff = 0; this.zoomK = 1; this.panY = 0;
    if (tab === 'tower') { this.towerUI(); this.buildTower(); } else { this.bridgeUI(); this.buildBridge(); }
  }

  /* ====================== tower ====================== */
  towerUI() {
    const t = this.t;
    this.el.querySelector('.mctl').innerHTML = `
      ${slider('floors', L('层数', 'Floors'), 10, 150, 1, t.floors, '')}
      ${slider('width', L('底部宽度', 'Base width'), 20, 70, 1, t.width, ' m')}
      <h4>${L('外形', 'Shape')}</h4>${seg('shape', Object.fromEntries(Object.entries(SHAPES).map(([k, v]) => [k, v.name])), t.shape)}
      <h4>${L('抗侧力体系', 'Structural system')}</h4>${seg('sys', Object.fromEntries(Object.entries(TSYS).map(([k, v]) => [k, v.name])), t.sys)}<p class="muted">${esc(P(TSYS[t.sys].note))}</p>
      <h4>${L('材料', 'Material')}</h4>${seg('mat', Object.fromEntries(Object.entries(TMAT).map(([k, v]) => [k, v.name])), t.mat)}
      ${slider('amount', L('结构用量', 'Amount of structure'), .7, 2.5, .1, t.amount, '×')}
      <h4>${L('阻尼器与基础', 'Damper and foundation')}</h4>${seg('damper', {none: ['无阻尼器', 'No damper'], tmd: ['调谐质量阻尼器', 'Tuned mass damper']}, t.damper)}${seg('found', {raft: ['浅筏基', 'Raft'], piles: ['桩基', 'Piles']}, t.found)}
      <h4>${L('测试', 'Test it')}</h4>
      ${slider('wind', L('风速', 'Wind speed'), 10, 75, 1, t.wind, ' m/s')}<div class="seg"><button type="button" class="pri" data-a="wind">🌬️ ${L('吹风测试', 'Wind test')}</button></div>
      ${slider('pga', L('地震强度（峰值加速度）', 'Quake strength (peak ground acceleration)'), .05, .8, .05, t.pga, ' g')}<div class="seg"><button type="button" class="pri" data-a="quake">🌋 ${L('地震测试', 'Quake test')}</button></div>`;
    this.el.querySelector('.minfo').innerHTML = `<p class="muted">${L('模型：把楼简化成一根分段的悬臂梁，风力和地震波随时间作用。结果只看趋势，不代表任何规范。', 'Model: the tower is simplified to a segmented cantilever, shaken by wind and quake over time. Read the trends; this is no design code.')}</p>`;
  }
  buildTower() {
    this.clearWorld();
    const t = this.t, m = this.model = towerModel(t), {seg: segs, h, N, H} = m, W = this.world;
    this.ground = built(B => {
      const s = Math.max(500, H * 2.5);
      B.box('grass', '#86a066', s, 2, s, 0, -2, 0); B.box('concrete', '#c8c2b4', t.width * 2.4, .6, t.width * 2.4, 0, -.2, 0);
      const R = rng(9); for (let i = 0; i < 40; i++) { const a = R() * Math.PI * 2, d = R.range(t.width * 2.2, t.width * 2.2 + 260), hh = R.range(8, 42); B.box('office', R.pick(['#d9d2c4', '#c4ccd4', '#e2d8c8']), R.range(14, 28), hh, R.range(14, 28), Math.cos(a) * d, 0, Math.sin(a) * d - 60); }
      if (t.found === 'piles') for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) B.cyl('concrete', '#9a948a', 1, 1, 30, x * t.width / 4.4, -32, z * t.width / 4.4, 8);
    }); W.add(this.ground);
    const round = t.shape === 'round';
    this.segs = segs.map((s, i) => {
      const g = new THREE.Group(), B = s.B, floors = Math.max(1, Math.round(h / FH));
      const skinMat = winClone(mat('facade')), skin = new THREE.Mesh(round ? new THREE.CylinderGeometry(B / 2, B / 2, h - .3, 32, 1, true) : new THREE.BoxGeometry(B, h - .3, B), skinMat);
      const n = skin.geometry.attributes.position.count, col = new Float32Array(n * 3); for (let k = 0; k < n * 3; k += 3) col.set([.66, .78, .9], k); skin.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const uv = skin.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * (round ? Math.PI * B : B) / 24, (uv.getY(k) * h + s.z0) / 24);
      skin.position.y = h / 2; skin.userData.own = true; skin.castShadow = true; g.add(skin);
      g.add(built(Bd => {
        for (let f = 0; f < floors; f++) round ? Bd.cyl('concrete', '#e0dcd0', B / 2 - .2, B / 2 - .2, .3, 0, f * h / floors, 0, 32) : Bd.box('concrete', '#e0dcd0', B - .4, .3, B - .4, 0, f * h / floors, 0);
        const half = B / 2 + .05;
        if (t.sys !== 'frame' && t.sys !== 'tube') { const c = B * .34; Bd.box('concrete', t.mat === 'steel' ? '#8a9aac' : t.mat === 'timber' ? '#b8864a' : '#a8a296', c, h - .2, c, 0, 0, 0); }
        const colr = t.mat === 'steel' ? '#4a6a8a' : t.mat === 'timber' ? '#9a6a38' : '#8a847a', th = .35 + s.A / B / 10;
        const corners = round ? [...Array(12)].map((_, k) => [Math.cos(k / 12 * Math.PI * 2) * half, Math.sin(k / 12 * Math.PI * 2) * half]) : [[-half, -half], [0, -half], [half, -half], [half, 0], [half, half], [0, half], [-half, half], [-half, 0]];
        for (const [x, z] of corners) Bd.beam('paint', colr, [x, 0, z], [x, h, z], th, 6);
        for (let k = 0; k < corners.length; k++) { const a = corners[k], b = corners[(k + 1) % corners.length]; Bd.beam('paint', colr, [a[0], h - .2, a[1]], [b[0], h - .2, b[1]], th * .6, 4); if (t.sys === 'tube') { const up = (k + i) % 2; Bd.beam('paint', '#d8632a', [a[0], up ? 0 : h, a[1]], [b[0], up ? h : 0, b[1]], th * 1.1, 5); } }
        if (t.sys === 'outrig' && i % Math.max(3, Math.round(N / 3)) === Math.max(2, Math.round(N / 3)) - 1) for (const [x, z] of corners) Bd.beam('paint', '#d8632a', [x * .25, 0, z * .25], [x, h, z], th * 1.6, 5);
      }));
      g.position.y = i * h; W.add(g); return {g, skin, skinMat};
    });
    if (t.damper === 'tmd') { this.ball = new THREE.Mesh(new THREE.SphereGeometry(t.width * .12, 20, 14), new THREE.MeshStandardMaterial({color: '#e8b82a', metalness: .7, roughness: .3, emissive: '#5a4000'})); this.ball.userData.own = true; this.ball.position.set(0, h * .4, 0); this.segs[N - 1].g.add(this.ball); } else this.ball = null;
    this.applyXray();
    const pos = new Float32Array(600 * 6), r = rng(4); for (let i = 0; i < 600; i++) { const x = r.range(-H, H), y = r.range(2, H * 1.15), z = r.range(-t.width, t.width); pos.set([x, y, z, x + H * .025, y, z], i * 6); }
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); this.streaks = new THREE.LineSegments(wg, new THREE.LineBasicMaterial({color: '#ffffff', transparent: true, opacity: .8})); this.streaks.userData.own = true; this.streaks.visible = false; this.streaks.frustumCulled = false; W.add(this.streaks);
    this.stats();
    this.frameShadow(Math.max(H, t.width * 3) * .75, H / 2);
  }
  stats() {
    const m = this.model;
    this.el.querySelector('.lhud').innerHTML = `<div class="chip">${L('高', 'Height')} <b>${m.H} m</b></div><div class="chip">${L('自振周期', 'Period')} <b>${m.T.toFixed(1)} s</b></div><div class="chip">${L('重量', 'Weight')} <b>${(m.mass / 1e6).toFixed(0)} kt</b></div><div class="chip">${L('造价指数', 'Cost index')} <b>${m.cost.toFixed(0)}</b></div>`;
  }
  testTower(kind) {
    this.buildTower();
    const test = {kind, wind: this.t.wind, pga: this.t.pga}, r = runTower(this.model, test);
    const scale = clamp(this.model.H * .045 / Math.max(r.worst.top, .01), 1, 60);
    this.run = {kind: 'tower', test, r, i: 0, scale, speed: kind === 'wind' ? 1.6 : 1};
    this.streaks.visible = kind === 'wind';
    this.el.querySelector('.lhud').insertAdjacentHTML('beforeend', `<div class="chip warn">${L('晃动放大', 'Sway shown')} ×${scale.toFixed(0)}</div>`);
    this.el.querySelector('.minfo').innerHTML = `<p>⏳ ${L('正在测试…', 'Testing…')}</p><canvas class="chart" width="640" height="200"></canvas>`;
    this.el.querySelector('.mcv').scrollIntoView({block: 'nearest'});
  }
  chart(upto) {
    const c = this.el.querySelector('.chart'); if (!c) return; const g = c.getContext('2d'), {r} = this.run, fr = r.frames, max = Math.max(r.worst.top, .001), N = this.model.N - 1;
    g.clearRect(0, 0, 640, 200); g.strokeStyle = '#d8e2ec'; g.beginPath(); g.moveTo(0, 100); g.lineTo(640, 100); g.stroke();
    for (const [key, col] of [['u', '#0f62c4'], ['c', '#e8782a']]) { if (key === 'c' && r.eq) continue; g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= upto && i < fr.length; i++) { const x = i / (fr.length - 1) * 640, y = 100 - fr[i][key][N] / max * 82; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.fillStyle = '#5a6b7c'; g.font = '20px sans-serif'; g.fillText(`${T1('顶部位移', 'Top movement')} ±${max < 1 ? (max * 100).toFixed(0) + ' cm' : max.toFixed(2) + ' m'}`, 8, 22);
    if (!r.eq) { g.fillStyle = '#0f62c4'; g.fillText(T1('顺风', 'along wind'), 470, 22); g.fillStyle = '#e8782a'; g.fillText(T1('横风', 'across'), 570, 22); }
  }
  results(v) {
    const names = [['倒塌！', 'Collapse!'], ['不合格', 'Not good enough'], ['勉强合格', 'Marginal'], ['通过', 'Passed']];
    this.el.querySelector('.minfo').innerHTML = `<div class="verdict v${v.level + 1}">${esc(P(names[v.level + 1]))}</div>${v.checks.map(c => `<div class="chk"><span>${MARK[c.ok][0]}</span><b>${esc(P(c.name))}</b><i>${esc(c.value)}</i>${c.tip ? `<small>${esc(P(c.tip))}</small>` : ''}</div>`).join('')}<canvas class="chart" width="640" height="200"></canvas><p class="muted">${L('这是简化计算，判定线是为教学设的，不是任何国家规范。', 'A simplified calculation; the pass lines are set for teaching, not taken from any design code.')}</p>`;
    this.chart(1e9);
    this.el.querySelector('.minfo').scrollIntoView({block: 'start', behavior: 'smooth'});
  }
  towerTick(dt) {
    const run = this.run, m = this.model, {N, h, H} = m;
    if (this.streaks.visible) { const p = this.streaks.geometry.attributes.position, a = p.array, v = this.t.wind * 2.2 * dt; for (let i = 0; i < a.length; i += 6) { a[i] += v; a[i + 3] += v; if (a[i] > H) { a[i] -= 2 * H; a[i + 3] -= 2 * H; } } p.needsUpdate = true; }
    if (!run) return;
    const fr = run.r.frames, v = run.r.verdict;
    run.i += dt * run.speed / run.r.dt;
    const i = Math.min(fr.length - 1, Math.floor(run.i)), f = fr[i], s = run.scale, gx = f.ground * s;
    this.ground.position.x = gx;
    if (v.collapse && !this.fall && run.i > fr.length * (run.r.eq ? .32 : .4)) this.startFall(v.failAt);
    const prog = run.i / fr.length;
    this.segs.forEach((sg, k) => {
      if (this.fall && k >= this.fall.from) return;
      const u = f.u[k], below = k ? f.u[k - 1] : 0, c = f.c[k], cb = k ? f.c[k - 1] : 0;
      sg.g.position.set(gx + below * s, k * h, cb * s); sg.g.rotation.set(Math.atan((c - cb) * s / h), 0, -Math.atan((u - below) * s / h));
      sg.skinMat.color.copy(heat(run.r.worst.util[k] * clamp(prog * 3, 0, 1))).lerp(new THREE.Color('#ffffff'), .25);
    });
    if (this.ball) this.ball.position.x = clamp(f.damper * s, -m.seg[N - 1].B * .3, m.seg[N - 1].B * .3);
    if (this.fall) this.fallStep(dt);
    if (Math.floor(run.i) % 6 === 0) this.chart(i);
    if (!run.done && run.i >= fr.length - 1 + (this.fall ? 100 : 0)) { run.done = true; this.streaks.visible = false; this.results(v); }
  }
  startFall(from) {
    const h = this.model.h, parts = this.segs.slice(from), pivot = V3(this.segs[from].g.position.x + this.model.seg[from].B / 2, from * h, 0);
    this.fall = {from, pivot, ang: 0, w: .04, rest: parts.map(p => p.g.position.clone()), parts, t: 0};
    const n = 500, pos = new Float32Array(n * 3), r = rng(6), vel = [...Array(n)].map(() => [r.range(-22, 34), r.range(0, 16), r.range(-22, 22)]);
    for (let i = 0; i < n; i++) pos.set([pivot.x + r.range(-10, 10), pivot.y + r.range(-5, 5), r.range(-10, 10)], i * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(g, new THREE.PointsMaterial({color: '#b8ac98', size: this.model.seg[0].B * .14, transparent: true, opacity: .7, depthWrite: false})); dust.userData.own = true; this.world.add(dust); this.fall.dust = dust; this.fall.vel = vel;
  }
  fallStep(dt) {
    const F = this.fall; F.t += dt; F.w += dt * (.12 + .5 * Math.sin(Math.min(F.ang, 1.4))); F.ang = Math.min(1.9, F.ang + F.w * dt);
    const c = Math.cos(F.ang), s = Math.sin(F.ang), sink = F.t * F.t * 2.5;
    F.parts.forEach((p, i) => { const r = F.rest[i], x = r.x - F.pivot.x, y = r.y - F.pivot.y, gap = i * F.ang * 1.2; p.g.position.set(F.pivot.x + x * c + y * s + gap, Math.max(1 + (i % 3) * 2, F.pivot.y - x * s + y * c - sink * (.4 + (i % 4) * .2)), r.z + Math.sin(i * 7.3) * F.ang * 5); p.g.rotation.set(Math.sin(i * 3.1) * F.ang * .2, 0, -F.ang * (1 + Math.sin(i * 5.7) * .12)); });
    const p = F.dust.geometry.attributes.position; for (let i = 0; i < F.vel.length; i++) { const v = F.vel[i]; v[1] -= 6 * dt; p.array[i * 3] += v[0] * dt; p.array[i * 3 + 1] = Math.max(.5, p.array[i * 3 + 1] + v[1] * dt); p.array[i * 3 + 2] += v[2] * dt; v[0] *= .99; v[2] *= .99; } p.needsUpdate = true;
  }
  applyXray() {
    if (this.tab !== 'tower' || !this.segs) return;
    for (const s of this.segs) { const m = s.skinMat; m.transparent = this.xray; m.opacity = this.xray ? .14 : 1; m.depthWrite = !this.xray; m.side = this.xray ? THREE.DoubleSide : THREE.FrontSide; m.needsUpdate = true; }
  }

  /* ====================== bridge ====================== */
  bridgeUI() {
    const b = this.b;
    this.el.querySelector('.mctl').innerHTML = `
      <h4>${L('跨度', 'Span')}</h4>${seg('span', {30: ['30米', '30 m'], 60: ['60米', '60 m'], 120: ['120米', '120 m']}, b.span)}
      <h4>${L('从一种桥型开始', 'Start from a type')}</h4><div class="seg">${PRESETS.map(([id, n]) => `<button type="button" data-a="preset" data-v="${id}">${esc(P(n))}</button>`).join('')}<button type="button" data-a="clear">${L('清空重来', 'Clear')}</button></div>
      <h4>${L('动手改', 'Edit it yourself')}</h4>${seg('tool', {view: ['👆 看', '👆 Look'], node: ['⊕ 加节点', '⊕ Joint'], link: ['／ 连杆件', '／ Member'], del: ['✂ 删除', '✂ Delete'], fix: ['▲ 支座', '▲ Support']}, b.tool)}
      <p class="muted toolhint"></p>
      <h4>${L('新杆件的材料和粗细', 'Material and size for members')}</h4>${seg('mat', Object.fromEntries(Object.entries(BMAT).map(([k, v]) => [k, v.name])), b.mat)}${seg('sec', {S: ['细', 'Thin'], M: ['中', 'Medium'], L: ['粗', 'Heavy']}, b.sec)}<div class="seg"><button type="button" data-a="repaint">${L('全部换成这个材料和粗细（钢缆除外）', 'Apply to all members (cables kept)')}</button></div>
      <h4>${L('测试', 'Test it')}</h4><div class="seg"><button type="button" class="pri" data-a="truck" data-v="1">🚚 ${L('一辆40吨货车', 'One 40 t truck')}</button><button type="button" class="pri" data-a="truck" data-v="3">🚚🚚🚚 ${L('车队', 'Convoy')}</button></div>
      ${slider('wind', L('风速', 'Wind speed'), 10, 75, 1, b.wind, ' m/s')}<div class="seg"><button type="button" class="pri" data-a="bwind">🌬️ ${L('吹风测试', 'Wind test')}</button></div>
      ${slider('pga', L('地震强度', 'Quake strength'), .05, .8, .05, b.pga, ' g')}<div class="seg"><button type="button" class="pri" data-a="bquake">🌋 ${L('地震测试', 'Quake test')}</button><button type="button" data-a="reset">↺ ${L('复原', 'Reset')}</button></div>`;
    this.hint();
  }
  hint() {
    const h = {view: ['拖动可稍微转动视角，双指缩放。', 'Drag to turn a little; pinch to zoom.'], node: ['点网格上的任意位置放一个节点。', 'Tap anywhere on the grid to place a joint.'], link: ['先点一个节点，再点另一个，连成杆件。', 'Tap one joint, then another, to join them.'], del: ['点杆件或节点删除。', 'Tap a member or joint to remove it.'], fix: ['点节点切换：固定支座 → 滑动支座 → 无。', 'Tap a joint to cycle: fixed support, sliding support, none.']}[this.b.tool];
    const e = this.el.querySelector('.toolhint'); if (e) e.textContent = P(h);
  }
  buildBridge(message) {
    this.clearWorld();
    const {design: d} = this.b, span = d.span, W = this.world, br = this.bridge = new Bridge(d);
    W.add(built(B => {
      const deep = 20;
      for (const s of [-1, 1]) { const x = s < 0 ? -span * .25 : span * 1.25; B.box('rock', '#9a8c74', span * .5, deep - 12.4, 34, x, -deep, 0); B.box('rock', '#a89a80', span * .5 - 1.2, 11.4, 30, x - s * .6, -12.4, 0); B.box('asphalt', '#55585e', span * .5 - 1.2, .3, 10, x - s * .6, -1.3, 0); B.box('grass', '#86a066', span * .5 - 1.2, .2, 10.2, x - s * .6, -1.2, -10); }
      B.box('rock', '#8a7c64', span * 2.4, 3, 60, span / 2, -deep - 3, 0);
      for (const p of d.nodes) if (p.fix && p.y < -2) for (const z of [-5, 5]) B.box('concrete', '#b8b2a6', 3, p.y + deep, 3, p.x, -deep, z);
    }));
    const water = sea(span * 2.4, 56, -18.5, '#2f7f96', span / 2, 0, .5); water.userData.own = true; W.add(water);
    /* grid for editing */
    const step = span / 20, gp = [];
    for (let x = 0; x <= span + .1; x += step) for (let y = -step * Math.floor(14 / step); y <= Math.max(18, span / 4); y += step) gp.push(x, y, 0);
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
    this.grid = new THREE.Points(gg, new THREE.PointsMaterial({color: '#2a4a6a', size: 3, sizeAttenuation: false, transparent: true, opacity: .45})); this.grid.userData.own = true; this.grid.visible = this.b.tool !== 'view'; W.add(this.grid);
    const cyl = new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, .5, 0);
    this.mems = br.el.map(e => { const m = new THREE.MeshStandardMaterial({color: e.m.color, roughness: .5, metalness: .25}); const list = [-5, 5].map(z => { const q = new THREE.Mesh(cyl.clone(), m); q.userData.own = true; q.userData.z = z; q.castShadow = true; W.add(q); return q; }); return {list, m, r: Math.max(e.b / 2, .12) * (span > 90 ? 1.5 : 1)}; });
    this.cross = br.el.filter(e => e.deck).map(e => { const q = new THREE.Mesh(new THREE.BoxGeometry(1, .5, 9.6), new THREE.MeshStandardMaterial({color: '#5a5e66', roughness: .9})); q.userData.own = true; q.castShadow = q.receiveShadow = true; W.add(q); return {q, idx: br.el.indexOf(e)}; });
    this.joints = d.nodes.map((p, k) => { const q = new THREE.Mesh(new THREE.SphereGeometry(Math.max(.35, span / 130), 12, 8), new THREE.MeshStandardMaterial({color: p.fix ? '#e8b82a' : '#2a3a4a', roughness: .4})); q.userData.own = true; W.add(q); const struts = new THREE.Mesh(cyl.clone(), new THREE.MeshStandardMaterial({color: '#6a7480'})); struts.userData.own = true; W.add(struts); let sup = null; if (p.fix) { sup = new THREE.Mesh(new THREE.ConeGeometry(span / 60 + .4, span / 50 + .8, p.fix === 2 ? 4 : 16), new THREE.MeshStandardMaterial({color: '#e8b82a'})); sup.userData.own = true; sup.position.set(p.x, p.y - span / 100 - .5, 5.2); W.add(sup); } return {q, struts, k}; });
    cyl.dispose();
    this.trucks = [0, 1, 2].map(i => { const t = truck(['#c8502a', '#2f6a9a', '#3a8a5a'][i]); t.visible = false; t.rotation.y = Math.PI / 2; t.scale.setScalar(1.05); W.add(t); return t; });
    this.drawBridge(new Float64Array(3 * d.nodes.length), null, 1);
    this.el.querySelector('.lhud').innerHTML = `<div class="chip">${L('跨度', 'Span')} <b>${span} m</b></div><div class="chip">${L('钢材等自重', 'Structure')} <b>${(br.weight * 2 / 1000).toFixed(0)} t</b></div><div class="chip">${L('造价指数', 'Cost index')} <b>${br.cost.toFixed(0)}</b></div>${message ? `<div class="chip warn">${message}</div>` : ''}`;
    this.frameShadow(span * .9, 0);
    this.el.querySelector('.minfo').innerHTML = `<p class="muted">${L('模型：二维框架有限元，逐步计算受力；超过强度或压屈的杆件会断开。颜色从蓝到红表示受力占强度的比例。钢缆默认预张紧。', 'Model: a 2D frame analysis stepped through time. Members past their strength or buckling load break. Blue to red shows how close each is to its limit. Cables are pre-tensioned.')}</p>`;
  }
  /* put every member where the joint positions say */
  drawBridge(u, forces, scale, verlet) {
    const {design: d} = this.b, br = this.bridge, span = d.span;
    const at = k => { if (verlet) return verlet.p[k]; const p = d.nodes[k], f = v => { const a = Math.abs(v); return Math.sign(v) * (a + Math.min(a * (scale - 1), span * .03)); }; return V3(p.x + f(u[3 * k]), p.y + f(u[3 * k + 1]), 0); };
    const P0 = d.nodes.map((_, k) => at(k)); this.P0 = P0;
    const up = V3(0, 1, 0), dir = V3(0, 0, 0);
    br.el.forEach((e, i) => {
      const m = this.mems[i], a = P0[e.i], b = P0[e.j]; dir.subVectors(b, a); const len = dir.length() || .001; dir.normalize();
      const gone = br.broken.has(i);
      for (const q of m.list) { q.position.set(a.x, a.y, q.userData.z); q.quaternion.setFromUnitVectors(up, dir); q.scale.set(m.r, len * (gone ? .42 : 1), m.r); }
      if (forces) m.m.color.copy(gone ? new THREE.Color('#6a1010') : heat(forces[i].util)); else m.m.color.set(e.m.color);
    });
    for (const c of this.cross) { const e = br.el[c.idx], a = P0[e.i], b = P0[e.j], len = a.distanceTo(b); c.q.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, 0); c.q.rotation.z = Math.atan((b.y - a.y) / (b.x - a.x || .001)); c.q.scale.x = Math.min(len, e.L * 1.1); c.q.visible = !br.broken.has(c.idx); }
    for (const j of this.joints) { const p = P0[j.k]; j.q.position.set(p.x, p.y, 5); j.struts.position.set(p.x, p.y, -5); j.struts.rotation.set(Math.PI / 2, 0, 0); j.struts.scale.set(.14, br.used[j.k] ? 10 : .01, .14); }
  }
  deckY(x) { for (const e of this.bridge.el) { if (!e.deck || this.bridge.broken.has(e.idx ?? -1)) continue; const a = this.P0[e.i], b = this.P0[e.j], lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x); if (x >= lo && x < hi) return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x); } return x < 0 || x > this.b.design.span ? -1 : null; }
  testBridge(test) {
    this.b.tool = 'view'; this.el.querySelectorAll('[data-k=tool]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === 'view')));
    this.buildBridge();
    const br = this.bridge;
    if (!this.b.design.members.some(e => e.deck)) return this.say(L('还没有桥面：请从一种桥型开始，或把节点连在路面高度上。', 'There is no road yet: start from a type, or join joints at road level.'));
    const u = br.begin(test);
    if (!u) return this.say(L('结构不稳定，站不起来：检查是否每一部分都连到支座上。', 'The structure is unstable: check every part is connected to a support.'));
    let peak = 0; for (let k = 1; k < u.length; k += 3) peak = Math.max(peak, Math.abs(u[k]));
    this.run = {kind: 'bridge', test, acc: 0, scale: clamp(br.m.span * .012 / Math.max(peak, .002), 1, 60), log: [], broke: 0};
    this.el.querySelector('.lhud').insertAdjacentHTML('beforeend', `<div class="chip warn">${L('变形放大', 'Deflection shown')} ×${this.run.scale.toFixed(0)}</div>`);
    this.say('⏳ ' + L('正在测试…', 'Testing…'));
  }
  say(html) { this.el.querySelector('.minfo').innerHTML = `<p>${html}</p>`; this.el.querySelector('.minfo').scrollIntoView({block: 'nearest', behavior: 'smooth'}); }
  bridgeTick(dt) {
    const run = this.run, br = this.bridge;
    if (this.fall) return this.verletStep(dt);
    if (!run || run.done) return;
    run.acc += dt; let out = null;
    let n = 0; while (run.acc >= .02 && n++ < 6) { run.acc -= .02; out = br.step(); for (const x of out.broke || []) { run.broke++; if (!run.first) run.first = {...x, t: br.t, e: br.el[x.i]}; } if (out.collapsed) break; }
    run.acc = Math.min(run.acc, .05);
    if (!out) return;
    this.drawBridge(out.u, out.forces, run.scale);
    (out.trucks || []).forEach((x, i) => { const t = this.trucks[i]; if (!t) return; const y = this.deckY(x - 3); t.visible = x > -br.m.span * .3 && x < br.m.span * 1.25 && y !== null; if (t.visible) t.position.set(x - 3, y + .25, 0); });
    if (run.test.kind === 'quake') this.world.position.x = br.eq.disp(Math.min(br.t, br.eq.dur)) * 3;
    if (out.collapsed) { this.startVerlet(out); this.bridgeResult(true); }
    else if (br.t >= br.dur) { run.done = true; this.world.position.x = 0; this.bridgeResult(false); }
  }
  bridgeResult(collapsed) {
    const br = this.bridge, run = this.run;
    const um = Math.max(...br.peak.util), dr = br.peak.defl / br.m.span;
    const chk = [[collapsed || run.broke ? 0 : um < .6 ? 2 : um < 1 ? 1 : 0, ['杆件受力（最大）', 'Highest member stress'], um > 1.5 ? '>150%' : `${Math.round(um * 100)}%`, ['加粗、换材料，或改桥型。', 'Use heavier members, another material, or another type.']],
      [collapsed ? 0 : dr < 1 / 500 ? 2 : dr < 1 / 250 ? 1 : 0, ['最大下挠', 'Largest sag'], collapsed ? '—' : `${(br.peak.defl * 100).toFixed(1)} cm (1/${Math.round(1 / Math.max(dr, 1e-6))})`, ['太软：增加结构高度（桁架更高、拱更高、缆更粗）。', 'Too soft: make it deeper (taller truss or arch, thicker cables).']],
      [run.broke ? 0 : 2, ['断裂的杆件', 'Members broken'], String(run.broke), ['看红色断口是从哪里开始的。', 'See where the breaking started.']]];
    const level = collapsed ? -1 : Math.min(...chk.map(c => c[0]));
    const names = [['桥塌了！', 'It collapsed!'], ['不合格', 'Not good enough'], ['勉强合格', 'Marginal'], ['通过', 'Passed']];
    const f = run.first;
    this.el.querySelector('.minfo').innerHTML = `<div class="verdict v${level + 1}">${esc(P(names[level + 1]))}</div>${chk.map(([ok, n, v, tip]) => `<div class="chk"><span>${MARK[ok][0]}</span><b>${esc(P(n))}</b><i>${esc(v)}</i>${ok < 2 ? `<small>${esc(P(tip))}</small>` : ''}</div>`).join('')}
      ${f ? `<p>${L('第一根坏掉的杆件', 'First member to fail')}: <b>${esc(P(BMAT[f.e.mat].name))}</b>, ${f.buckle ? L('受压失稳（压屈）', 'buckled in compression') : f.N > 0 ? L('拉断', 'torn in tension') : L('压弯超过强度', 'crushed or bent past strength')}, t=${f.t.toFixed(1)} s</p>` : ''}
      <p>${L('自振频率', 'Natural frequency')} ${(br.wn / 6.283).toFixed(2)} Hz · ${L('造价指数', 'Cost index')} ${br.cost.toFixed(0)}</p><p class="muted">${L('简化的二维计算，不含扭转和颤振细节，不能用于真实设计。', 'A simplified 2D calculation without twisting or true flutter. Not for real design.')}</p>`;
    this.el.querySelector('.minfo').scrollIntoView({block: 'start', behavior: 'smooth'});
  }
  startVerlet(out) {
    const br = this.bridge, p = this.P0.map(v => v.clone()), old = p.map(v => v.clone().add(V3(0, .02, 0)));
    const free = br.m.nodes.map(n => !n.fix), links = br.el.map((e, i) => br.broken.has(i) ? null : {i: e.i, j: e.j, L: p[e.i].distanceTo(p[e.j]), cable: e.m.cable}).filter(Boolean);
    this.fall = {p, old, free, links, t: 0}; this.run.done = true; this.world.position.x = 0;
  }
  verletStep(dt) {
    const F = this.fall; F.t += dt; if (F.t > 9) return;
    const h = Math.min(dt, .033);
    F.p.forEach((q, k) => { if (!F.free[k]) return; const o = F.old[k], vx = (q.x - o.x) * .99, vy = (q.y - o.y) * .99; o.copy(q); q.x += vx; q.y += vy - G * h * h; if (q.y < -18) { q.y = -18; o.x = q.x; } });
    for (let it = 0; it < 5; it++) for (const l of F.links) { const a = F.p[l.i], b = F.p[l.j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6; if (l.cable && d < l.L) continue; const wa = F.free[l.i] ? 1 : 0, wb = F.free[l.j] ? 1 : 0; if (!wa && !wb) continue; const k = (d - l.L) / d / (wa + wb) * .9; a.x += dx * k * wa; a.y += dy * k * wa; b.x -= dx * k * wb; b.y -= dy * k * wb; }
    this.drawBridge(null, this.bridge.lastForces, 1, F);
    for (const t of this.trucks) if (t.visible) { F.vt = (F.vt || 0) + G * dt * .34; t.position.y = Math.max(-17.6, t.position.y - F.vt * dt); if (t.position.y > -17.6) t.rotation.x += dt * .5; }
  }
  /* a tap on the grid while editing */
  edit(cx, cy) {
    const b = this.b, d = b.design, r = this.cv.getBoundingClientRect();
    const scr = p => { const v = V3(p.x, p.y, 0).add(this.world.position).project(this.cam); return [(v.x + 1) / 2 * r.width + r.left, (1 - v.y) / 2 * r.height + r.top]; };
    let near = -1, nd = 26; d.nodes.forEach((p, k) => { const [x, y] = scr(p), q = Math.hypot(x - cx, y - cy); if (q < nd) { nd = q; near = k; } });
    if (b.tool === 'node') {
      const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1), this.cam);
      const hit = ray.ray.intersectPlane(new THREE.Plane(V3(0, 0, 1), 0), V3(0, 0, 0)); if (!hit) return;
      const s = d.span / 20, x = clamp(Math.round(hit.x / s) * s, 0, d.span), y = clamp(Math.round(hit.y / s) * s, -14, Math.max(18, d.span / 4));
      if (!d.nodes.some(p => Math.hypot(p.x - x, p.y - y) < .2)) { d.nodes.push({x, y, fix: 0}); this.buildBridge(L('节点已添加', 'Joint added')); }
    } else if (b.tool === 'link') {
      if (near < 0) return;
      if (this.pick === undefined || this.pick === near) { this.pick = near; this.joints[near].q.material.color.set('#20c060'); this.joints[near].q.scale.setScalar(1.8); return; }
      const i = this.pick, j = near; delete this.pick;
      if (!d.members.some(m => m.i === i && m.j === j || m.i === j && m.j === i)) { const road = Math.abs(d.nodes[i].y) < .2 && Math.abs(d.nodes[j].y) < .2; d.members.push({i, j, mat: b.mat, sec: b.sec, ...(road && b.mat !== 'cable' ? {deck: 1} : {})}); }
      this.buildBridge();
    } else if (b.tool === 'fix') {
      if (near < 0) return; const p = d.nodes[near]; p.fix = p.fix === 2 ? 1 : p.fix === 1 ? 0 : 2; this.buildBridge([L('已取消支座', 'Support removed'), L('滑动支座', 'Sliding support'), L('固定支座', 'Fixed support')][p.fix]);
    } else if (b.tool === 'del') {
      if (near >= 0 && nd < 16) { d.members = d.members.filter(m => m.i !== near && m.j !== near).map(m => ({...m, i: m.i - (m.i > near), j: m.j - (m.j > near)})); d.nodes.splice(near, 1); return this.buildBridge(); }
      let best = -1, bd = 22;
      d.members.forEach((m, i) => { const [ax, ay] = scr(d.nodes[m.i]), [bx, by] = scr(d.nodes[m.j]), t = clamp(((cx - ax) * (bx - ax) + (cy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1), 0, 1), q = Math.hypot(ax + (bx - ax) * t - cx, ay + (by - ay) * t - cy); if (q < bd) { bd = q; best = i; } });
      if (best >= 0) { d.members.splice(best, 1); this.buildBridge(); }
    }
  }

  /* ====================== shared ====================== */
  frameShadow(r, y) {
    const c = this.tab === 'tower' ? V3(0, y, 0) : V3(this.b.design.span / 2, 0, 0), s = this.sun;
    s.target.position.copy(c); s.position.copy(c).add(V3(.4, .75, .55).normalize().multiplyScalar(r * 3));
    Object.assign(s.shadow.camera, {left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 6}); s.shadow.camera.updateProjectionMatrix(); s.shadow.bias = -.0006; s.shadow.normalBias = r / 500;
  }
  tick(dt) {
    this.time = (this.time || 0) + dt;
    const c = this.cam, asp = c.aspect, tan = Math.tan(c.fov * Math.PI / 360);
    if (this.spinning) this.yawOff += dt * .25;
    if (this.tab === 'tower') {
      this.towerTick(dt);
      const H = this.model.H, d = Math.max(H * .66 / tan, this.model.d.width * 2.4 / tan / asp) * this.zoomK, a = .35 + this.yawOff;
      c.position.set(Math.sin(a) * d, H * .55 + this.panY, Math.cos(a) * d); c.lookAt(0, H * .48 + this.panY, 0);
    } else {
      this.bridgeTick(dt);
      const span = this.b.design.span, d = span * .66 / tan / asp * this.zoomK, a = this.b.tool !== 'view' ? 0 : this.yawOff + (this.run ? .28 : .12), e = this.b.tool !== 'view' ? 0 : .16;
      const cy = 1 + this.panY;
      c.position.set(span / 2 + Math.sin(a) * Math.cos(e) * d, cy + Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d); c.lookAt(span / 2, cy, 0);
    }
  }
  bindCanvas() {
    const cv = this.cv, pts = new Map(); let pinch = 0;
    cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (_) {} pts.set(e.pointerId, {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now()}); this.spinning = false; this.el.querySelector('[data-a=spin]').setAttribute('aria-pressed', 'false'); pinch = 0; });
    cv.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) this.zoomK = clamp(this.zoomK * pinch / d, .25, 2.5); pinch = d; return; } this.yawOff -= dx * .006; this.panY += dy * (this.tab === 'tower' ? this.model.H / 500 : this.b.design.span / 500) * this.zoomK; });
    const up = e => { const p = pts.get(e.pointerId); if (!p) return; pts.delete(e.pointerId); pinch = 0; if (e.type === 'pointerup' && this.tab === 'bridge' && this.b.tool !== 'view' && performance.now() - p.t < 400 && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 9) this.edit(e.clientX, e.clientY); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); this.zoomK = clamp(this.zoomK * Math.exp(e.deltaY * .001), .25, 2.5); }, {passive: false});
  }
  click(e) {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const a = el.dataset.a, v = el.dataset.v, k = el.dataset.k, b = this.b;
    if (a === 'close') { this.destroy(); this.onClose?.(); }
    else if (a === 'tab') this.setTab(v);
    else if (a === 'lang') { setLang(lang() === 'en' ? 'zh' : 'en'); this.titles(); this.setTab(this.tab); }
    else if (a === 'xray') { this.xray = !this.xray; el.setAttribute('aria-pressed', String(this.xray)); this.applyXray(); }
    else if (a === 'spin') { this.spinning = !this.spinning; el.setAttribute('aria-pressed', String(this.spinning)); }
    else if (a === 'set') {
      this.el.querySelectorAll(`[data-a=set][data-k=${k}]`).forEach(x => x.setAttribute('aria-pressed', String(x === el)));
      if (this.tab === 'tower') { this.t[k] = v; if (k === 'sys') this.el.querySelector('[data-k=sys]').parentElement.nextElementSibling.textContent = P(TSYS[v].note); this.buildTower(); }
      else if (k === 'span') { b.span = +v; b.design = preset(b.last || 'pratt', b.span); delete this.pick; this.yawOff = 0; this.panY = 0; this.zoomK = 1; this.buildBridge(); }
      else if (k === 'tool') { b.tool = v; delete this.pick; this.yawOff = 0; this.panY = 0; this.zoomK = 1; this.hint(); this.buildBridge(); }
      else b[k] = v;
    }
    else if (a === 'wind' || a === 'quake') this.testTower(a);
    else if (a === 'preset') { b.last = v; b.design = preset(v, b.span); delete this.pick; this.buildBridge(); }
    else if (a === 'clear') { b.design = {span: b.span, nodes: [{x: 0, y: 0, fix: 2}, {x: b.span, y: 0, fix: 1}], members: []}; b.tool = 'node'; this.bridgeUI(); this.buildBridge(); }
    else if (a === 'repaint') { for (const m of b.design.members) if (m.mat !== 'cable' && b.mat !== 'cable') { m.mat = b.mat; m.sec = b.sec; } this.buildBridge(L('已更换', 'Changed')); }
    else if (a === 'truck') this.testBridge({kind: 'truck', count: +v});
    else if (a === 'bwind') this.testBridge({kind: 'wind', wind: b.wind});
    else if (a === 'bquake') this.testBridge({kind: 'quake', pga: b.pga});
    else if (a === 'reset') { this.world.position.x = 0; this.buildBridge(); }
  }
  input(e) {
    const k = e.target.dataset.k; if (!k) return;
    const v = +e.target.value, obj = this.tab === 'tower' ? this.t : this.b;
    obj[k] = v; this.el.querySelector(`[data-out=${k}]`).textContent = v + e.target.dataset.u;
    if (this.tab === 'tower' && !['wind', 'pga'].includes(k)) { clearTimeout(this.rebuild); this.rebuild = setTimeout(() => this.buildTower(), 120); }
  }
  resize() { const w = this.el.querySelector('.mcv').clientWidth, h = this.el.querySelector('.mcv').clientHeight; if (!w || !h) return; this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  destroy() {
    cancelAnimationFrame(this.raf); clearTimeout(this.rebuild); this.ro.disconnect(); this.clearWorld(); setNight(0); this.envTex.dispose(); this.R.dispose(); this.R.forceContextLoss(); this.el.remove();
  }
}
