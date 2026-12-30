/* The browsing pages: list, one structure, world map, height comparison, timeline, data check, quiz. */
import {feature} from 'topojson-client';
import landTopo from 'world-atlas/land-110m.json';
import {esc, P, T1, lang, store} from './util.js';
import {CATALOG, BY_ID, CATS, L, FLAGSHIPS} from './catalog/index.js';

const LAND = feature(landTopo, landTopo.objects.land);
const COL = {tower: '#0f62c4', mast: '#6a4ac8', bridge: '#c8452a', tunnel: '#7a5ac0', dam: '#12877a', airport: '#3f8a3a', under: '#a8741c', sea: '#1a78a8', ancient: '#b06a20', culture: '#c0397a', science: '#3a4aa8'};
const fmt = v => Math.abs(v) >= 10000 ? v.toLocaleString('en-US') : String(v);
const year = d => d.ylabel ? P(d.ylabel) : d.y < 0 ? T1(`公元前 ${-d.y} 年左右`, `about ${-d.y} BC`) : String(d.y);
const height = d => d.f.find(f => f[0] === 'h')?.[1];
const fig = ([k, v]) => { const [zh, en, unit] = L[k], u = unit ? ' ' + unit : ''; return [P([zh, en]), (k === 'start' || k === 'handover' ? String(v) : fmt(v)) + u]; };
const headline = d => { const [k, v] = fig(d.f[0]); return `${k} ${v}`; };
const icon = d => CATS[d.c][2];
const two = p => lang() === 'bi' ? `${esc(p[0])}<small>${esc(p[1])}</small>` : esc(P(p));
export const state = {tab: 'list', cat: '', q: '', sort: 'pick', id: null, region: 0, pick: null, quiz: null, score: [0, 0]};
const seen = () => new Set(store.get('seen', []));
export const markSeen = id => { const s = seen(); s.add(id); store.set('seen', [...s]); };

function filtered() {
  const q = state.q.trim().toLowerCase();
  const list = CATALOG.filter(d => (!state.cat || d.c === state.cat) && (!q || [...d.n, ...d.p].join(' ').toLowerCase().includes(q)));
  if (state.sort === 'tall') list.sort((a, b) => (height(b) || 0) - (height(a) || 0));
  if (state.sort === 'new') list.sort((a, b) => b.y - a.y);
  if (state.sort === 'old') list.sort((a, b) => a.y - b.y);
  if (state.sort === 'pick') list.sort((a, b) => (FLAGSHIPS.includes(b.id) ? 1 : 0) - (FLAGSHIPS.includes(a.id) ? 1 : 0));
  return list;
}
const card = d => `<button type="button" class="place" data-id="${d.id}"><span class="ph" style="background:${COL[d.c]}18">${icon(d)}</span><span class="pt"><b>${two(d.n)}</b><small>${esc(P(d.p))} · ${esc(year(d))}</small><small class="fig">${esc(headline(d))}</small></span>${FLAGSHIPS.includes(d.id) ? `<em>${T1('可进室内', 'Interiors')}</em>` : ''}</button>`;
const cards = () => { const l = filtered(); return l.length ? l.map(card).join('') : `<p class="muted">${T1('没有找到。换个词试试。', 'Nothing found. Try another word.')}</p>`; };

function listPage() {
  const n = seen().size;
  return `<section class="hero"><h1>${lang() === 'en' ? 'Mega Structures 360' : '超级建筑'}${lang() === 'bi' ? '<small>Mega Structures 360</small>' : ''}</h1>
    <p>${T1('100 个世界级工程：看介绍、查数据来源、绕着走一圈、透视和看施工，再自己当工程师。', '100 great works: read the story, check the figures and their sources, walk around, see inside, watch them rise, then be the engineer.')}</p>
    <p class="muted">${T1(`你已经看过 ${n} / 100 个`, `You have opened ${n} of 100`)}</p><div class="prog"><i style="width:${n}%"></i></div></section>
    <button type="button" class="labcard" data-lab="1"><span>🏗️</span><span><b>${T1('工程师实验室', 'Engineer lab')}</b><small>${T1('设计高楼和桥梁，用风、地震和荷载来考验它', 'Design towers and bridges, then test them with wind, quakes and loads')}</small></span><i>›</i></button>
    <input type="search" id="q" value="${esc(state.q)}" placeholder="${T1('搜名字或国家…', 'Search name or country…')}" autocomplete="off">
    <div class="chips"><button type="button" data-cat="" aria-pressed="${!state.cat}">${T1('全部', 'All')} 100</button>${Object.entries(CATS).map(([k, c]) => `<button type="button" data-cat="${k}" aria-pressed="${state.cat === k}">${c[2]} ${esc(P(c))} ${CATALOG.filter(d => d.c === k).length}</button>`).join('')}</div>
    <div class="chips sort">${[['pick', ['精选优先', 'Featured']], ['tall', ['最高', 'Tallest']], ['new', ['最新', 'Newest']], ['old', ['最古老', 'Oldest']]].map(([k, t]) => `<button type="button" data-sort="${k}" aria-pressed="${state.sort === k}">${esc(P(t))}</button>`).join('')}</div>
    <div class="places" id="cards">${cards()}</div>`;
}

export function detailPage(id) {
  const d = BY_ID[id], all = filtered(), i = all.findIndex(x => x.id === id), list = i < 0 ? CATALOG : all, j = list.findIndex(x => x.id === id);
  const prev = list[(j - 1 + list.length) % list.length], next = list[(j + 1) % list.length];
  const flag = FLAGSHIPS.includes(id);
  return `<article class="detail"><button type="button" class="back" data-back="1">‹ ${T1('返回', 'Back')}</button>
    <div class="dhead" style="background:linear-gradient(135deg,${COL[d.c]},${COL[d.c]}bb)"><span>${icon(d)}</span><h1>${two(d.n)}</h1><p>${esc(P(d.p))} · ${esc(year(d))} · ${esc(P(CATS[d.c]))}</p></div>
    <div class="row go">${id === 'iss' ? '' : `<button type="button" class="pri" data-walk="${id}">🚶 ${flag ? T1('走进去', 'Walk in') : T1('实地走走', 'Walk around')}</button>`}<button type="button" data-mus="${id}">🔍 ${T1('3D透视·剖面·施工', '3D: X-ray · build')}</button></div>
    ${id === 'iss' ? `<p class="muted">${T1('空间站在轨道上，没有地面可走，请用 3D 模型观看。', 'The station is in orbit with no ground to walk on; use the 3D view.')}</p>` : ''}
    <p class="intro">${esc(P(d.i))}</p>
    <h2>${T1('工程看点', 'What makes it work')}</h2><ol class="hl">${d.e.map(x => `<li>${esc(P(x))}</li>`).join('')}</ol>
    <h2>${T1('核对过的数据', 'Checked figures')}</h2><table class="figs">${d.f.map(f => { const [k, v] = fig(f); return `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`; }).join('')}</table>
    ${d.note ? `<p class="note">⚠️ ${esc(P(d.note))}</p>` : ''}
    <p class="muted">${T1('来源页面写着（我们的摘录）：', 'What the source page said (our note): ')}<span class="ev">${esc(d.ev)}</span></p>
    <p><a class="ext" href="${d.s}" target="_blank" rel="noopener">📖 ${T1('打开数据来源', 'Open the source')}</a><a class="ext" href="https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(d.n[1])}&title=Special:MediaSearch&type=image" target="_blank" rel="noopener">📷 ${T1('看实景照片', 'See real photos')}</a></p>
    <div class="row nav"><button type="button" data-id="${prev.id}">‹ ${esc(P(prev.n))}</button><button type="button" data-id="${next.id}">${esc(P(next.n))} ›</button></div></article>`;
}

/* ---------- world map ---------- */
const REGIONS = [{n: ['全世界', 'World'], b: [-170, 180, -58, 84]}, {n: ['亚洲', 'Asia'], b: [55, 150, -12, 56]}, {n: ['东南亚', 'SE Asia'], b: [96, 125, -10, 22]}, {n: ['欧洲', 'Europe'], b: [-12, 45, 34, 72]}, {n: ['中东·非洲', 'Mid East'], b: [-12, 62, 8, 46]}, {n: ['美洲', 'Americas'], b: [-130, -40, -20, 58]}];
function mapPage() {
  return `<h2>${T1('世界地图', 'World map')}</h2><div class="chips">${REGIONS.map((r, i) => `<button type="button" data-region="${i}" aria-pressed="${state.region === i}">${esc(P(r.n))}</button>`).join('')}</div>
    <canvas id="map" aria-label="${T1('工程分布地图', 'Map of the structures')}"></canvas><p class="muted">${T1('点一个圆点看名字；位置为大致示意。空间站不在地图上。', 'Tap a dot for its name. Positions are approximate. The space station is not on the map.')}</p>
    <div class="places" id="near">${state.pick ? card(BY_ID[state.pick]) : ''}</div>`;
}
export function drawMap() {
  const c = document.getElementById('map'); if (!c) return;
  const [w0, e0, s0, n0] = REGIONS[state.region].b, W = c.clientWidth, H = Math.round(Math.min(W * Math.max(.56, (n0 - s0) / (e0 - w0) * 1.1), 620)), dpr = Math.min(2, devicePixelRatio || 1);
  c.style.height = H + 'px'; c.width = W * dpr; c.height = H * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr);
  const k = Math.min(W / (e0 - w0), H / (n0 - s0)), ox = (W - (e0 - w0) * k) / 2, oy = (H - (n0 - s0) * k) / 2;
  const X = lon => ox + (lon - w0) * k, Y = lat => oy + (n0 - lat) * k;
  g.fillStyle = '#cfe6f6'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#eef0e0'; g.strokeStyle = '#a8b498'; g.lineWidth = .8;
  for (const f of LAND.features) for (const poly of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) { for (const shift of [-360, 0, 360]) { g.beginPath(); for (const ring of poly) { let last = null; ring.forEach(([lon, lat], i) => { let v = lon; if (last !== null) v += Math.round((last - v) / 360) * 360; last = v; if (i) g.lineTo(X(v + shift), Y(lat)); else g.moveTo(X(v + shift), Y(lat)); }); } g.fill(); g.stroke(); } }
  c._pins = [];
  for (const d of CATALOG) {
    if (!d.ll) continue; const x = X(d.ll[1]), y = Y(d.ll[0]); if (x < -5 || x > W + 5 || y < -5 || y > H + 5) continue;
    c._pins.push([x, y, d.id]);
    g.beginPath(); g.arc(x, y, d.id === state.pick ? 8 : state.region ? 5 : 3.5, 0, Math.PI * 2); g.fillStyle = COL[d.c]; g.fill(); g.lineWidth = d.id === state.pick ? 2.5 : 1; g.strokeStyle = '#fff'; g.stroke();
  }
  c.onclick = e => {
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 26 ** 2; for (const [px, py, id] of c._pins) { const q = (px - x) ** 2 + (py - y) ** 2; if (q < bd) { bd = q; best = id; } }
    if (best) { state.pick = best; document.getElementById('near').innerHTML = card(BY_ID[best]); drawMap(); }
  };
}

/* ---------- heights ---------- */
function tallPage() {
  const list = CATALOG.filter(height).sort((a, b) => height(b) - height(a)), max = height(list[0]);
  return `<h2>${T1('谁更高？', 'How tall?')}</h2><p class="muted">${T1('只比有“高度”数据的项目（水坝是坝高）。条形长度按真实比例。', 'Only items with a checked height (dams show dam height). Bars are to scale.')}</p>
    <div class="bars">${list.map((d, i) => `<button type="button" data-id="${d.id}"><span class="bn">${i + 1}. ${esc(P(d.n))}</span><span class="bt"><i style="width:${Math.max(1, height(d) / max * 100)}%;background:${COL[d.c]}"></i></span><span class="bv">${fmt(height(d))} m</span></button>`).join('')}</div>`;
}
/* ---------- timeline ---------- */
const ERAS = [[-10000, ['古代', 'Ancient world']], [600, ['中世纪到近代', 'Middle ages to 1800']], [1800, ['工业时代', 'Industrial age']], [1945, ['战后', 'After 1945']], [2000, ['21世纪', 'This century']], [2015, ['近十年左右', 'The last decade or so']]];
function timePage() {
  const list = [...CATALOG].sort((a, b) => a.y - b.y);
  return `<h2>${T1('时间线', 'Timeline')}</h2>${ERAS.map(([from, n], i) => { const to = ERAS[i + 1]?.[0] ?? 1e9, l = list.filter(d => d.y >= from && d.y < to); return `<h3 class="era">${esc(P(n))} <small>${l.length}</small></h3><div class="tl">${l.map(d => `<button type="button" data-id="${d.id}"><b>${esc(year(d))}</b><span>${icon(d)} ${esc(P(d.n))}</span></button>`).join('')}</div>`; }).join('')}`;
}
/* ---------- data check ---------- */
function proofPage() {
  const figs = CATALOG.reduce((n, d) => n + d.f.length, 0), pages = new Set(CATALOG.map(d => d.s)).size, notes = CATALOG.filter(d => d.note);
  return `<h2>${T1('数据核对', 'How the data was checked')}</h2>
    <div class="stats"><div><b>${CATALOG.length}</b><small>${T1('个工程', 'structures')}</small></div><div><b>${figs}</b><small>${T1('个数字', 'figures')}</small></div><div><b>${pages}</b><small>${T1('个来源页面', 'source pages')}</small></div></div>
    <ul class="hl">
      <li>${T1('2026年12月逐页读取来源，摘录页面上的数字；每个条目都能点开来源。', 'Source pages were read in December 2026 and their figures noted; every entry links to its page.')}</li>
      <li>${T1('打包前用程序比对：页面上显示的每个数字都要能在摘录里找到（个别是由摘录数字相加或取中值，已注明）。', 'Before packing, a script compares every figure shown with the noted text (a few are sums or midpoints of the noted numbers).')}</li>
      <li>${T1('主要来源是维基百科，少数是行业网站。它们是二手资料，不等于官方测量。', 'Sources are mostly Wikipedia, a few trade sites. These are secondary sources, not official surveys.')}</li>
      <li>${T1('介绍和看点是用自己的话写的常识性说明，没有逐句核对。', 'Introductions and highlights are written in our own words from general knowledge and were not checked sentence by sentence.')}</li>
      <li>${T1('3D 模型只按主要尺寸和公开描述搭建；未核实的次要尺寸按比例估计，环境多为示意。', '3D models follow main dimensions and public descriptions; minor unchecked sizes are estimated in proportion and surroundings are indicative.')}</li>
    </ul>
    <h3>${T1('资料之间不一致的地方', 'Where sources disagree')}</h3><ul class="hl">${notes.map(d => `<li><button type="button" class="lnk" data-id="${d.id}">${esc(P(d.n))}</button>：${esc(P(d.note))}</li>`).join('')}</ul>
    <h3>${T1('全部数据', 'All figures')}</h3>${CATALOG.map(d => `<details><summary>${icon(d)} ${esc(P(d.n))}</summary><p>${d.f.map(f => fig(f).map(esc).join(' ')).join(' · ')}<br><a class="ext" href="${d.s}" target="_blank" rel="noopener">${T1('来源', 'Source')}</a></p></details>`).join('')}`;
}
/* ---------- quiz ---------- */
function makeQuiz() {
  const r = n => Math.floor(Math.random() * n);
  if (Math.random() < .55) {
    const l = CATALOG.filter(height); let a = l[r(l.length)], b = a; while (b === a || height(b) === height(a)) b = l[r(l.length)];
    return {q: ['哪一个更高？', 'Which is taller?'], a, b, right: height(a) > height(b) ? a.id : b.id, why: d => `${fmt(height(d))} m`};
  }
  const l = CATALOG.filter(d => !d.ylabel); let a = l[r(l.length)], b = a; while (b === a || b.y === a.y) b = l[r(l.length)];
  return {q: ['哪一个更早？', 'Which came first?'], a, b, right: a.y < b.y ? a.id : b.id, why: year};
}
function quizPage() {
  const z = state.quiz ||= makeQuiz(), done = z.answer;
  return `<h2>${T1('小测验', 'Quiz')}</h2><p class="muted">${T1(`答对 ${state.score[0]} / ${state.score[1]}`, `Score ${state.score[0]} / ${state.score[1]}`)}</p><p class="qq">${esc(P(z.q))}</p>
    <div class="quiz">${[z.a, z.b].map(d => `<button type="button" data-ans="${d.id}" class="${done ? (d.id === z.right ? 'ok' : d.id === done ? 'no' : '') : ''}"><span>${icon(d)}</span><b>${esc(P(d.n))}</b><small>${esc(P(d.p))}</small>${done ? `<em>${esc(z.why(d))}</em>` : ''}</button>`).join('')}</div>
    ${done ? `<p class="qq">${done === z.right ? T1('✅ 答对了！', '✅ Correct!') : T1('❌ 不对哦', '❌ Not quite')}</p><div class="row"><button type="button" data-id="${z.right}">${T1('了解答案这个工程', 'Read about the answer')}</button><button type="button" class="pri" data-next="1">${T1('下一题', 'Next')}</button></div>` : ''}`;
}
export function answer(id) { const z = state.quiz; if (!z || z.answer) return; z.answer = id; state.score[1]++; if (id === z.right) state.score[0]++; }

export const TABS = [['list', '🏗️', ['工程', 'List']], ['map', '🗺️', ['地图', 'Map']], ['tall', '📏', ['比高', 'Heights']], ['time', '🕰️', ['时间', 'Timeline']], ['quiz', '❓', ['测验', 'Quiz']], ['proof', '✅', ['核对', 'Proof']]];
export const PAGES = {list: listPage, map: mapPage, tall: tallPage, time: timePage, quiz: quizPage, proof: proofPage};
export {cards};
