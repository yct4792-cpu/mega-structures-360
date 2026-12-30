/* The pages, and the three places you can go: walk in, the engineering museum, the engineer lab. */
import {$, $$, esc, P, T1, lang, setLang} from './util.js';
import {Walk} from './walk/walk.js';
import {SITES} from './sites/index.js';
import {genericSite} from './sites/generic.js';
import {DEFS} from './catalog/defs.js';
import {state, PAGES, TABS, detailPage, cards, drawMap, answer, markSeen} from './pages.js';
import {Museum} from './museum/museum.js';
import {Lab} from './lab/lab.js';

const stage = $('#stage');
let walk = null, museum = null, lab = null, back = 0, listAt = 0;

function render() {
  document.documentElement.lang = lang() === 'en' ? 'en' : 'zh-CN';
  const view = $('#view');
  view.innerHTML = state.id ? detailPage(state.id) : `<nav class="tabs">${TABS.map(([id, ic, n]) => `<button type="button" data-tab="${id}" aria-pressed="${state.tab === id}"><span>${ic}</span>${esc(P(n))}</button>`).join('')}</nav>${PAGES[state.tab]()}
    <details class="about"><summary>${T1('关于与素材来源', 'About and credits')}</summary><p>${T1('这是手机浏览器里实时绘制的 3D 画面，不是实景照片。模型和内部做了简化；实验室的计算是简化模型，不能用于真实设计。', 'Real-time 3D drawn in your browser, not photography. Models and interiors are simplified. The lab uses simplified physics and must not be used for real design.')}</p><p style="white-space:pre-wrap;font-size:12px">${esc(window.CREDITS || '')}</p></details>`;
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang())));
  if (!state.id && state.tab === 'map') drawMap();
}
function open(id) { if (!state.id) listAt = scrollY; state.id = id; markSeen(id); render(); scrollTo(0, 0); }
function close() { state.id = null; render(); scrollTo(0, listAt); }

function leave() { walk = museum = lab = null; stage.hidden = true; stage.className = 'stage'; document.body.classList.remove('away'); render(); scrollTo(0, back); }
function away(cls) {
  if (stage.hidden) back = scrollY;
  walk?.destroy(); museum?.destroy(); lab?.destroy(); walk = museum = lab = null;
  stage.hidden = false; stage.className = 'stage ' + cls; document.body.classList.add('away'); scrollTo(0, 0);
}
const siteFor = id => SITES[id] || genericSite(DEFS[id]);
export function enter(id) {
  away('walking'); markSeen(id);
  const w = walk = window.__walk = new Walk(siteFor(id));
  w.mount(stage, {onClose: () => { if (walk === w) leave(); }});
}
function openMuseum(id) {
  away('full'); markSeen(id);
  museum = window.__museum = new Museum(DEFS[id], {onClose: leave, onWalk: () => { museum = null; enter(id); }});
  museum.mount(stage);
}
function openLab() { away('full'); lab = window.__lab = new Lab({onClose: leave}); lab.mount(stage); }

$('#view').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = b.dataset;
  if (k.walk) enter(k.walk);
  else if (k.mus) openMuseum(k.mus);
  else if (k.lab) openLab();
  else if (k.back) close();
  else if (k.id) open(k.id);
  else if (k.tab) { state.tab = k.tab; render(); }
  else if (k.cat !== undefined) { state.cat = k.cat; render(); }
  else if (k.sort) { state.sort = k.sort; render(); }
  else if (k.region !== undefined) { state.region = +k.region; render(); }
  else if (k.ans) { answer(k.ans); render(); }
  else if (k.next) { state.quiz = null; render(); }
});
$('#view').addEventListener('input', e => { if (e.target.id === 'q') { state.q = e.target.value; $('#cards').innerHTML = cards(); } });
$$('header [data-lang]').forEach(b => b.onclick = () => { setLang(b.dataset.lang); render(); });
addEventListener('resize', () => { if (stage.hidden && !state.id && state.tab === 'map') drawMap(); });
Object.assign(window, {enter, openMuseum, openLab, openPage: open, IDS: Object.keys(DEFS), SITE_IDS: Object.keys(SITES), DEFS, siteFor, showTab: t => { state.id = null; state.tab = t; render(); }});
render();
