/* Engineering museum: orbit a structure; X-ray, exploded view, cross-section and construction film. */
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {esc, P, T1, lang, setLang} from '../util.js';
import {buildStructure} from '../lib/model.js';
import {crane, excavator, truck, clamp} from '../lib/lib.js';
import {winClone, setNight} from '../kit.js';
import {jets} from '../structures/bridgedam.js';
import {backdrop} from '../catalog/backdrop.js';

const XRAY = {gorges: p => p.k === 'structure' || p.k === 'shell' || p.k === 'ground', chunnel: p => p.k === 'structure' || p.k === 'ground', troll: p => p.k === 'structure' || p.k === 'ground', derinkuyu: p => p.k === 'ground', daxing: p => p.k === 'shell' || p.k === 'ground' || p.id === 'roof'};
const xrayDefault = p => p.k === 'shell' || p.k === 'ground';
const CRANES = {burj: [[58, 22], [-55, 40]], merdeka: [[46, 10], [-40, -30]], klcc: [[-52, 40], [52, -40]], ggb: [[-640, 45], [640, -45]], gorges: [[-500, 190], [130, 190], [620, 190]], daxing: [[-190, 120], [180, -130]]};
const MODES = [['view', ['外观', 'Exterior']], ['xray', ['X光透视', 'X-ray']], ['explode', ['爆炸图', 'Exploded']], ['section', ['剖面', 'Section']], ['build', ['施工过程', 'Build it']]];
const START = {chunnel: 'section', derinkuyu: 'xray'};

export class Museum {
  constructor(def, {onClose, onWalk}) { this.def = def; this.onClose = onClose; this.onWalk = onWalk; this.mode = def.start || START[def.id] || 'view'; this.k = {explode: .7, section: def.id === 'chunnel' ? .55 : .5, axis: 'z', build: def.stages.length}; this.sel = null; }

  mount(holder) {
    const el = this.el = document.createElement('div'); el.className = 'mus';
    el.innerHTML = `<div class="bar"><button type="button" data-a="close">‹</button><div class="bart"></div><button type="button" data-a="walk" class="pri"></button></div>
      <div class="mcv"><div class="mtools"><button type="button" data-a="cine" aria-pressed="false">🎬</button><button type="button" data-a="night" aria-pressed="false">🌙</button><button type="button" data-a="home">⌂</button><button type="button" data-a="lang">中/EN</button></div></div>
      <div class="mpanel"><div class="mtabs"></div><div class="mctl"></div><div class="minfo"></div></div>`;
    holder.appendChild(el);
    el.addEventListener('click', e => this.click(e)); el.addEventListener('input', e => this.input(e));
    const wrap = el.querySelector('.mcv');
    const R = this.R = new THREE.WebGLRenderer({antialias: true, alpha: true, logarithmicDepthBuffer: true, preserveDrawingBuffer: false});
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); R.localClippingEnabled = true; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping;
    wrap.prepend(R.domElement);
    const scene = this.scene = new THREE.Scene(), cam = this.cam = new THREE.PerspectiveCamera(42, 1, 1, 30000);
    this.controls = new OrbitControls(cam, R.domElement); this.controls.enableDamping = true; this.controls.zoomSpeed = 1.2;
    this.hemi = new THREE.HemisphereLight('#e8f4ff', '#b09a78', 1.7); scene.add(this.hemi);
    const sun = this.sun = new THREE.DirectionalLight('#fff2da', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); scene.add(sun, sun.target);
    /* a simple sky to mirror in the glass */
    const env = new THREE.Scene(), sky = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 16), new THREE.ShaderMaterial({side: THREE.BackSide, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ float y = normalize(d).y; vec3 c = y > 0. ? mix(vec3(.82,.89,.95), vec3(.22,.46,.82), sqrt(y)) : mix(vec3(.75,.72,.66), vec3(.35,.32,.28), -y); gl_FragColor = vec4(c,1.); }'})); env.add(sky);
    const pm = new THREE.PMREMGenerator(R); this.envTex = pm.fromScene(env).texture; scene.environment = this.envTex; pm.dispose();

    const {root, parts} = buildStructure(this.def); this.root = root; this.parts = parts; scene.add(root);
    for (const g of parts) {
      const p = g.userData.part; p.meshes = []; p.base = g.position.clone();
      g.traverse(o => { if (o.isMesh) { const m = winClone(o.material); o.material = m; o.userData.base = {side: m.side, transparent: m.transparent, opacity: m.opacity, depthWrite: m.depthWrite}; p.meshes.push(o); } });
    }
    this.updates = []; root.traverse(o => { if (o.userData.update) this.updates.push(o.userData.update); });
    if (this.def.id === 'gorges') { this.jets = jets(root); this.updates.push(this.jets.userData.update); }
    this.box = new THREE.Box3().setFromObject(root);
    this.backdrop = backdrop(this.def.id); if (this.backdrop) { scene.add(this.backdrop); this.backdrop.traverse(o => { if (o.userData.update) this.updates.push(o.userData.update); }); }
    this.core = new THREE.Box3(); for (const g of parts) if (g.userData.part.k !== 'ground') this.core.expandByObject(g); if (this.core.isEmpty()) this.core.copy(this.box);
    if (this.def.noWalk) this.el.querySelector('[data-a=walk]').hidden = true;
    this.ghostMat = new THREE.MeshBasicMaterial({color: '#5aa8e0', transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide});
    this.lineMat = new THREE.LineBasicMaterial({color: '#1f6fb0', transparent: true, opacity: .35});
    /* machines for the construction film */
    const wr = this.def.walkSpec?.r, spots = CRANES[this.def.id] || (this.def.cranes && wr ? [[wr * .9, wr * .5], [-wr * .8, -wr * .6]] : []);
    this.cranes = spots.map(([x, z]) => { const c = crane(100, this.def.id === 'gorges' || this.def.id === 'ggb' ? 70 : 45); c.group.position.set(x, 0, z); c.group.visible = false; scene.add(c.group); return c; });
    this.diggers = new THREE.Group(); scene.add(this.diggers); this.diggers.visible = false;
    if (['burj', 'merdeka', 'klcc', 'daxing'].includes(this.def.id)) for (let i = 0; i < 4; i++) { const d = excavator(); d.scale.setScalar(2.4); const a = i * 1.7 + .4, r = this.def.id === 'daxing' ? 210 : 72; d.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); d.rotation.y = -a; this.diggers.add(d); const t = truck('#c8502a', '#8a7a60'); t.scale.setScalar(2); t.position.set(Math.cos(a + .45) * r, 0, Math.sin(a + .45) * r); t.rotation.y = -a; this.diggers.add(t); }

    this.ray = new THREE.Raycaster(); let down = null;
    R.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, e.timeStamp]; this.cine = false; el.querySelector('[data-a=cine]').setAttribute('aria-pressed', 'false'); });
    R.domElement.addEventListener('pointerup', e => { if (down && e.timeStamp - down[2] < 450 && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8) this.pick(e.clientX, e.clientY); down = null; });
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(wrap); this.resize();
    this.home(); this.labels(); this.apply();
    let last = performance.now(); this.t = 0;
    const loop = now => {
      this.raf = requestAnimationFrame(loop); if (document.hidden) { last = now; return; }
      const dt = Math.min(.1, (now - last) / 1000); last = now; this.t += dt;
      if (this.playing) { this.k.build = Math.min(this.def.stages.length, this.k.build + dt * .38); if (this.k.build >= this.def.stages.length) { this.playing = false; this.controlsUI(); } this.apply(); }
      if (this.cine) this.fly();
      for (const u of this.updates) u(this.t, dt);
      for (const c of this.cranes) c.top.rotation.y = this.t * .25 + c.group.position.x;
      this.diggers.children.forEach((d, i) => d.userData.work?.(this.t + i));
      this.controls.update(); R.render(scene, cam);
    };
    this.raf = requestAnimationFrame(loop);
  }
  labels() {
    const el = this.el, d = this.def;
    el.querySelector('.bart').innerHTML = `<b>${esc(P(d.name))}</b><small>${esc(P(d.where))}</small>`;
    el.querySelector('[data-a=walk]').innerHTML = `🚶 ${T1('走进去', 'Walk in')}`;
    el.querySelector('[data-a=cine]').title = T1('电影镜头', 'Cinematic camera');
    el.querySelector('.mtabs').innerHTML = MODES.map(([id, n]) => `<button type="button" data-a="mode" data-v="${id}" aria-pressed="${id === this.mode}">${esc(P(n))}</button>`).join('');
    this.controlsUI(); this.info();
  }
  controlsUI() {
    const c = this.el.querySelector('.mctl'), k = this.k, N = this.def.stages.length;
    if (this.mode === 'view') c.innerHTML = `<p>${T1('单指旋转，双指缩放和平移。点任意部件看它的工程作用。', 'Drag to turn, pinch to zoom and move. Tap any part to learn what it does.')}</p>`;
    if (this.mode === 'xray') c.innerHTML = `<p>${T1('外皮变透明，里面的核心、结构、管线和基础都看得见。彩色管是电梯或管道（示意位置）。', 'The skin turns see-through to show core, structure, services and foundations. Coloured pipes are lifts or services, placed illustratively.')}</p>`;
    if (this.mode === 'explode') c.innerHTML = `<label>${T1('拆开程度', 'Pull apart')}<input type="range" data-k="explode" min="0" max="1" step="0.01" value="${k.explode}"></label>`;
    if (this.mode === 'section') c.innerHTML = `<label>${T1('切面位置', 'Cut position')}<input type="range" data-k="section" min="0.01" max="1" step="0.005" value="${k.section}"></label><div class="seg">${[['z', ['纵切', 'Front cut']], ['x', ['侧切', 'Side cut']], ['y', ['横切', 'Level cut']]].map(([a, n]) => `<button type="button" data-a="axis" data-v="${a}" aria-pressed="${k.axis === a}">${esc(P(n))}</button>`).join('')}</div>`;
    if (this.mode === 'build') { const i = Math.min(N - 1, Math.floor(k.build - 1e-3)); c.innerHTML = `<div class="seg"><button type="button" data-a="play" class="pri">${this.playing ? '⏸ ' + T1('暂停', 'Pause') : '▶ ' + T1('播放施工', 'Play')}</button></div><label><input type="range" data-k="build" min="0" max="${N}" step="0.01" value="${k.build}" aria-label="${T1('施工进度', 'Progress')}"></label><p class="stage-now"><b>${Math.max(0, i) + 1}/${N}</b> ${esc(P(this.def.stages[Math.max(0, i)]))}</p><p class="muted">${T1('施工动画是简化示意，先后和时间只表示大致顺序。', 'A simplified film: it shows the rough order of work, not a real schedule.')}</p>`; }
  }
  info(part) {
    if (part !== undefined) this.sel = part;
    const box = this.el.querySelector('.minfo'), p = this.sel;
    const c = this.def.catalog;
    box.innerHTML = p?.info ? `<h4>${esc(P(p.info[0]))}</h4><p>${esc(P(p.info[1]))}</p>` : `${c ? `<p>${esc(P(c.i))}</p>` : ''}<h4>${T1('工程要点', 'Engineering notes')}</h4>${Object.values(this.def.info).map(([t, d]) => `<details><summary>${esc(P(t))}</summary><p>${esc(P(d))}</p></details>`).join('')}${this.def.note ? `<p class="muted">${esc(P(this.def.note))}</p>` : ''}<p class="muted">${T1('模型按主要尺寸简化建成，不是测绘图；内部布置多为示意。', 'Models are built to the main dimensions but simplified; interior layouts are largely illustrative.')}</p>`;
  }
  home() {
    const asp = this.cam.aspect || .8;
    let v = this.def.view;
    if (v.auto && !v.dist) {
      /* frame the structure itself, leaving its surroundings around the edge */
      const c = this.core.getCenter(new THREE.Vector3()), z = this.core.getSize(new THREE.Vector3());
      const a0 = v.az ?? .55, wide = z.x * Math.abs(Math.cos(a0)) + z.z * Math.abs(Math.sin(a0));
      /* long bridges and dams are looked at along their length, like a photograph taken from one end */
      const long = z.x > 3.2 * Math.max(z.z, z.y);
      v = this.auto = {...v, az: long ? 1.05 : v.az, target: [c.x, Math.max(0, c.y), c.z], dist: long ? z.x * .42 : Math.max(z.y * 1.5, wide * 1.5, 40)};
    } else this.auto = v;
    const d = v.dist * clamp(.8 / asp, 1, 1.7), az = v.az ?? .45, el = v.el ?? .22;
    this.controls.target.set(...v.target);
    this.cam.position.set(v.target[0] + Math.sin(az) * Math.cos(el) * d, v.target[1] + Math.sin(el) * d, v.target[2] + Math.cos(az) * Math.cos(el) * d);
    this.cam.near = d / 600; this.cam.updateProjectionMatrix(); this.controls.maxDistance = d * 3; this.controls.minDistance = d * .03;
    const s = this.box.getSize(new THREE.Vector3()), r = clamp(Math.max(s.x, s.y, s.z) * .65, 80, 1700), c = this.box.getCenter(new THREE.Vector3()), sun = this.sun;
    sun.target.position.copy(c); sun.position.copy(c).add(new THREE.Vector3(.55, .8, .45).normalize().multiplyScalar(r * 2.5));
    Object.assign(sun.shadow.camera, {left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 5}); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006; sun.shadow.normalBias = r / 700;
    this.base = {d, az, el};
  }
  fly() {
    const t = this.t * .11, v = this.auto, {d, az, el} = this.base;
    const dist = d * (.72 + .3 * Math.sin(t * .9)), a = az + t, e = el + .16 * (1 + Math.sin(t * .63));
    this.cam.position.set(v.target[0] + Math.sin(a) * Math.cos(e) * dist, v.target[1] + Math.sin(e) * dist, v.target[2] + Math.cos(a) * Math.cos(e) * dist);
  }
  /* put every part where the current mode wants it */
  apply() {
    const {mode, k, def} = this, ghostRule = def.xray || XRAY[def.id] || xrayDefault, size = this.box.getSize(new THREE.Vector3());
    let cut = null;
    if (mode === 'section') { const a = k.axis, lo = this.box.min[a], hi = this.box.max[a]; const n = new THREE.Vector3(); n[a] = -1; cut = new THREE.Plane(n, lo + (hi - lo) * k.section + .001); }
    let top = 0, digging = false;
    for (const g of this.parts) {
      const p = g.userData.part; let show = true, clip = cut ? [cut] : null;
      g.position.copy(p.base);
      if (mode === 'explode') g.position.add(new THREE.Vector3(...p.e).multiplyScalar(k.explode));
      if (mode === 'build') {
        const q = clamp(k.build - p.s, 0, 1); show = q > 0 || p.k === 'ground';
        if (show && q < 1 && p.k !== 'ground') {
          if (p.grow) { const a = p.axis || 'y', [lo, hi] = p.grow, h = lo + (hi - lo) * q, n = new THREE.Vector3(); n[a] = -1; clip = [new THREE.Plane(n, h)]; if (a === 'y') top = Math.max(top, h); else top = Math.max(top, p.grow[0] > 0 ? p.grow[0] : def.id === 'ggb' ? 80 : 15); }
          else g.position.y += (1 - q) ** 2 * Math.min(90, size.y * .2 + 12);
        }
      }
      g.visible = show;
      const ghosted = mode === 'xray' && ghostRule(p), thin = mode === 'build' && p.k === 'ground' && k.build < 2.2;
      for (const o of p.meshes) {
        const m = o.material, b = o.userData.base;
        m.clippingPlanes = clip; m.clipShadows = true;
        const see = ghosted || thin;
        m.transparent = see || b.transparent; m.opacity = see ? (ghosted ? (p.k === 'ground' ? .06 : .09) : .3) : b.opacity; m.depthWrite = see ? false : b.depthWrite;
        m.side = clip ? THREE.DoubleSide : b.side; o.castShadow = !see && !b.transparent && mode !== 'xray'; o.renderOrder = see ? 2 : 0;
        m.needsUpdate = true;
        if (ghosted && p.k !== 'ground' && !o.userData.edges) { o.userData.edges = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 28), this.lineMat); o.add(o.userData.edges); }
        if (o.userData.edges) o.userData.edges.visible = ghosted;
      }
    }
    const building = mode === 'build' && k.build < def.stages.length - .6 && k.build > .02;
    for (const c of this.cranes) { c.group.visible = building && top > 2; const H = Math.max(30, top + (def.id === 'ggb' ? 25 : 35)); c.group.children[0].scale.y = H / 100; c.top.position.y = H; }
    this.diggers.visible = building && k.build < 2;
    if (this.backdrop) this.backdrop.visible = mode === 'view';
    if (this.jets) this.jets.visible = mode !== 'build' || k.build >= def.stages.length - .2;
  }
  pick(x, y) {
    const r = this.R.domElement.getBoundingClientRect(), v = new THREE.Vector2((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1);
    this.ray.setFromCamera(v, this.cam);
    const ghostRule = this.def.xray || XRAY[this.def.id] || xrayDefault;
    for (const hit of this.ray.intersectObject(this.root, true)) {
      if (!hit.object.isMesh) continue;
      let o = hit.object; while (o && !o.userData.part) o = o.parent; if (!o || !o.visible) continue;
      const p = o.userData.part; if (p.k === 'ground' || this.mode === 'xray' && ghostRule(p)) continue;
      const planes = hit.object.material.clippingPlanes; if (planes?.some(pl => pl.distanceToPoint(hit.point) < 0)) continue;
      this.info(p); this.el.querySelector('.minfo').scrollIntoView({block: 'nearest', behavior: 'smooth'}); return;
    }
    this.info(null);
  }
  click(e) {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a, v = b.dataset.v;
    if (a === 'close') { this.destroy(); this.onClose?.(); }
    else if (a === 'walk') { this.destroy(); this.onWalk?.(); }
    else if (a === 'mode') { this.mode = v; this.playing = false; if (v === 'build') { this.k.build = 0; this.playing = true; } this.el.querySelectorAll('[data-a=mode]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === v))); this.controlsUI(); this.apply(); }
    else if (a === 'axis') { this.k.axis = v; this.controlsUI(); this.apply(); }
    else if (a === 'play') { if (this.k.build >= this.def.stages.length) this.k.build = 0; this.playing = !this.playing; this.controlsUI(); }
    else if (a === 'cine') { this.cine = !this.cine; this.t = 0; b.setAttribute('aria-pressed', String(this.cine)); if (!this.cine) this.home(); }
    else if (a === 'night') { this.night = !this.night; b.setAttribute('aria-pressed', String(this.night)); this.hemi.intensity = this.night ? .55 : 1.7; this.sun.intensity = this.night ? .35 : 2.4; this.sun.color.set(this.night ? '#a8c0ff' : '#fff2da'); this.scene.environmentIntensity = this.night ? .25 : 1; this.el.classList.toggle('night', this.night); setNight(this.night ? 1 : 0); }
    else if (a === 'lang') { setLang(lang() === 'en' ? 'zh' : 'en'); this.labels(); }
    else if (a === 'home') { this.cine = false; this.el.querySelector('[data-a=cine]').setAttribute('aria-pressed', 'false'); this.home(); }
  }
  input(e) {
    const k = e.target.dataset.k; if (!k) return;
    this.k[k] = +e.target.value;
    if (k === 'build') { this.playing = false; const N = this.def.stages.length, i = clamp(Math.floor(this.k.build - 1e-3), 0, N - 1); this.el.querySelector('.stage-now').innerHTML = `<b>${i + 1}/${N}</b> ${esc(P(this.def.stages[i]))}`; this.el.querySelector('[data-a=play]').textContent = '▶ ' + T1('播放施工', 'Play'); }
    this.apply();
  }
  resize() {
    const w = this.el.querySelector('.mcv').clientWidth, h = this.el.querySelector('.mcv').clientHeight; if (!w || !h) return;
    this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  }
  destroy() {
    cancelAnimationFrame(this.raf); this.ro.disconnect(); this.controls.dispose(); setNight(0);
    this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const g of this.parts) for (const o of g.userData.part.meshes) o.material.dispose();
    this.envTex.dispose(); this.R.dispose(); this.R.forceContextLoss(); this.el.remove();
  }
}
