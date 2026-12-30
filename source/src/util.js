/* small helpers shared by the page and the walk engine */
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
/* settings are saved under the app's own id (app.json -> id) */
const KEY = (window.APP_ID || 'walk3d') + '.';
const mem = {};
export const store = {
  get(k, d) { try { const v = localStorage.getItem(KEY + k); return v === null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} },
};
/* every visible text is a [中文, English] pair */
let LANG = store.get('lang', 'bi');
export const lang = () => LANG;
export const setLang = l => { LANG = l; store.set('lang', l); };
export const T1 = (zh, en) => LANG === 'en' ? en : zh;
export const P = ([zh, en]) => LANG === 'en' ? en : zh;
