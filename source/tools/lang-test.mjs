import {open, sleep} from './browser.mjs';
const {b, p, errs} = await open();
const click = sel => p.evaluate(s => document.querySelector(s).click(), sel);
await p.evaluate(() => window.openLab()); await sleep(2000);
await click('.lab [data-a=lang]'); await sleep(1500); await p.screenshot({path: 'build/y-lab-en.png'});
/* build a bridge by hand: clear, add joints, join them, then test */
await click('[data-a=tab][data-v=bridge]'); await click('[data-a=clear]'); await sleep(800);
const taps = await p.evaluate(() => { const l = window.__lab, r = l.cv.getBoundingClientRect(), THREE = null; const scr = (x, y) => { const v = l.joints[0].q.position.clone().set(x, y, 0).project(l.cam); return [(v.x + 1) / 2 * r.width + r.left, (1 - v.y) / 2 * r.height + r.top]; }; return {a: scr(0, 0), m: scr(30, 9), c: scr(60, 0)}; });
await p.touchscreen.tap(...taps.m); await sleep(600);
await click('[data-k=tool][data-v=link]'); await sleep(600);
const t2 = await p.evaluate(() => { const l = window.__lab, r = l.cv.getBoundingClientRect(); return l.b.design.nodes.map(n => { const v = l.joints[0].q.position.clone().set(n.x, n.y, 0).project(l.cam); return [(v.x + 1) / 2 * r.width + r.left, (1 - v.y) / 2 * r.height + r.top]; }); });
for (const [i, j] of [[0, 2], [2, 1], [0, 1]]) { await p.touchscreen.tap(...t2[i]); await sleep(300); await p.touchscreen.tap(...t2[j]); await sleep(700); }
console.log('members', await p.evaluate(() => window.__lab.b.design.members.length));
await click('[data-a=truck][data-v="1"]'); await sleep(6000); await p.screenshot({path: 'build/y-own-bridge.png'});
await p.evaluate(() => window.__lab.destroy()); await p.evaluate(() => window.openMuseum('troll')); await sleep(1500); await click('.mus [data-a=lang]'); await sleep(800); await p.screenshot({path: 'build/y-mus-en.png'});
console.log(errs.slice(0, 5).join('\n') || 'no errors');
await b.close();
