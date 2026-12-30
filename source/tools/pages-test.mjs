/* the browsing pages: every tab, search, filter, a detail page, the quiz, narrow phones */
import {open, sleep} from './browser.mjs';
const {b, p, errs} = await open();
const shot = n => p.screenshot({path: `build/p-${n}.png`});
const click = s => p.click(s).then(() => sleep(350));
const over = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const report = async n => console.log(n, 'overflow', await over(), await p.evaluate(() => document.querySelector('#view').innerText.length));
await shot('list');
await report('list');
await p.type('#q', 'malaysia');
await sleep(300);
console.log('search malaysia ->', await p.$$eval('#cards .place', l => l.map(x => x.dataset.id).join(' ')));
await p.evaluate(() => { const q = document.querySelector('#q'); q.value = ''; q.dispatchEvent(new Event('input', {bubbles: true})); });
await click('[data-cat="bridge"]');
console.log('bridges', (await p.$$('#cards .place')).length);
await click('[data-cat=""]');
await click('[data-sort="tall"]');
console.log('tallest', await p.$eval('#cards .place', e => e.dataset.id));
await click('#cards .place');
await shot('detail');
await report('detail');
await p.screenshot({path: 'build/p-detail-full.png', fullPage: true});
console.log('links', await p.$$eval('.ext', l => l.map(a => a.href.slice(0, 60)).join(' ')));
await click('.row.nav button:last-child');
console.log('next ->', await p.$eval('.dhead h1', e => e.innerText.replace('\n', ' ')));
await click('[data-back]');
for (const t of ['map', 'tall', 'time', 'quiz', 'proof']) {
  await click(`[data-tab="${t}"]`);
  await sleep(600);
  await shot(t);
  await report(t);
}
await click('[data-tab="map"]');
await click('[data-region="2"]');
const pin = await p.evaluate(() => { const c = document.querySelector('#map'), r = c.getBoundingClientRect(), q = c._pins.find(x => x[2] === 'penang1'); return q ? [r.x + q[0], r.y + q[1]] : null; });
if (pin) await p.mouse.click(...pin);
await sleep(400);
await shot('map-pick');
console.log('picked', await p.$eval('#near', e => e.innerText.slice(0, 60).replace(/\n/g, ' ')));
await click('[data-tab="quiz"]');
await click('[data-ans]');
await shot('quiz-answer');
console.log('quiz', await p.$eval('.quiz', e => e.innerText.replace(/\n/g, ' ').slice(0, 100)));
await click('[data-lang="en"]');
await click('[data-tab="list"]');
await shot('list-en');
await report('list en');
await p.setViewport({width: 320, height: 640, hasTouch: true, isMobile: true});
for (const t of ['list', 'map', 'tall', 'time', 'quiz', 'proof']) {
  await p.evaluate(x => window.showTab(x), t);
  await sleep(300);
  await report('320 ' + t);
}
await p.evaluate(() => window.openPage('penang2'));
await sleep(300);
await report('320 detail');
await shot('detail-320');
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
