/* node tools/check.mjs   (IDS=a,b for some scenes; run about 12 at a time)
   One line per scene: PASS, or what is broken. It plays every role to the end, visits every tour stop, uses every
   lift/post, presses the buttons the way a finger would, and saves build/<id>.png for the contact sheet. */
import {open, sleep} from './browser.mjs';
const {b, p, errs, enter, ids} = await open();
const tap = async sel => { const r = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, b.width]; }, sel); if (!r || !r[2]) return false; await p.touchscreen.tap(r[0], r[1]); await sleep(700); return true; };
for (const id of ids) {
  const before = errs.length, bad = [];
  try {
    await enter(id);
    await p.evaluate(() => { window.__walk.q('.wtoast').hidden = true; });
    await p.screenshot({path: `build/${id}.png`});
    /* walking with the joystick */
    const at = () => p.evaluate(() => [window.__walk.pos.x, window.__walk.pos.z]);
    const a = await at(), st = await p.evaluate(() => { const r = document.querySelector('.wstick').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    const t = await p.touchscreen.touchStart(...st); for (let i = 1; i <= 5; i++) { await t.move(st[0], st[1] - 12 * i); await sleep(80); } await sleep(2500); await t.end();
    const c = await at(); if (Math.hypot(c[0] - a[0], c[1] - a[1]) < .5) bad.push('joystick did not move you (blocked at the start?)');
    /* roles, tour stops, lifts and posts */
    bad.push(...await p.evaluate(async () => {
      const w = window.__walk, nap = ms => new Promise(r => setTimeout(r, ms)), bad = [];
      const go = async (x, z, y) => { w.auto = null; w.pos.set(x, w.standY(x, z, y), z); w.vy = 0; await nap(450); };
      const press = async () => { for (let i = 0; i < 6; i++) { const a = w.nearAction(); if (a) { a.do(); return true; } await nap(250); } return false; };
      for (const r of w.site.roles || []) {
        w.setRole(r); const t = w.task;
        for (let i = 0; t && i < t.n + 1 && w.task === t; i++) {
          if (t.type === 'carry') { await go(...t.from); if (!await press()) bad.push('cannot pick up: ' + r.name[1]); await go(...t.to); if (!await press()) bad.push('cannot put down: ' + r.name[1]); }
          else if (t.type === 'talk') { const m = w.npcs.find(x => !t.met.has(x) && x !== w.guide); if (m) w.talk(m); }
          else { await go(...t.spots[t.i]); if (t.type === 'use') await press(); else { await nap(300); w.nearAction(); await nap(200); } }
        }
        if (t && w.task === t) bad.push('role never finishes: ' + r.name[1] + ' ' + t.i + '/' + t.n);
      }
      w.setRole(null);
      for (let i = 0; i < w.stops.length; i++) { w.goStop(i); await nap(900); const s = w.stops[i], y = w.standY(s.p[0], s.p[1], s.p[2]); if (Math.hypot(w.pos.x - s.p[0], w.pos.z - s.p[1]) > 2.5) bad.push('stop ' + (i + 1) + ' not reached'); if (s.p[2] !== undefined && Math.abs(y - s.p[2]) > 2.5) bad.push('stop ' + (i + 1) + ' on the wrong floor'); }
      for (const h of [...w.things]) { await go(h.p[0], h.p[1], h.p[2]); const a = w.nearAction(); if (!a || a.label[0] !== h.label[0]) bad.push('button not offered: ' + h.label[1]); else { a.do(); await nap(900); for (let k = 0; k < 600 && w.ride; k++) await nap(250); await nap(600); if (h.to && Math.hypot(w.pos.x - h.to[0], w.pos.z - h.to[1]) > 2.5) bad.push('lift missed: ' + h.label[1]); } }
      w.closeSheet(); w.q('.wcard').hidden = true; await go(w.spawn[0], w.spawn[1], w.spawn[3]);
      return bad;
    }));
    /* buttons */
    await p.evaluate(() => { const w = window.__walk, f = w.frame.bind(w); w._y0 = w._hi = w.pos.y; w.frame = dt => { f(dt); w._hi = Math.max(w._hi, w.pos.y); }; });
    await tap('.walk [data-a=jump]'); await sleep(900); if (await p.evaluate(() => window.__walk._hi - window.__walk._y0) < .3) bad.push('jump did nothing');
    await tap('.walk [data-a=view]'); if (!await p.evaluate(() => window.__walk.third)) bad.push('view button'); await tap('.walk [data-a=view]');
    for (const k of ['time', 'weather', 'role', 'guide', 'info']) { if (!await tap(`.walk .wtools [data-a=${k}]`) || await p.evaluate(() => document.querySelector('.wsheet').hidden)) bad.push('panel does not open: ' + k); await p.evaluate(() => window.__walk.closeSheet()); }
    await tap('.walk [data-a=full]');
    if (!await p.evaluate(() => { const r = document.querySelector('.walk').getBoundingClientRect(); return r.width >= innerWidth && r.height >= innerHeight; })) bad.push('Expand does not fill the screen');
    if (await p.evaluate(() => !!document.elementFromPoint(innerWidth - 36, innerHeight - 36)?.closest('button'))) bad.push('a button covers the bottom-right corner');
    await tap('.walk [data-a=close]'); await tap('.walk [data-a=close]');
    if (await p.evaluate(() => !!document.querySelector('.walk'))) bad.push('Close does not close');
  } catch (e) { bad.push('crashed: ' + e.message.slice(0, 120)); }
  bad.push(...errs.slice(before));
  console.log(id.padEnd(14), bad.length ? 'FAIL  ' + [...new Set(bad)].join('; ') : 'PASS');
}
await b.close();
