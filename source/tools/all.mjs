/* node tools/all.mjs mus|walk [ids…]  — open every structure, record errors and take a small picture */
import {open, sleep} from './browser.mjs';
import fs from 'fs';
const [mode, ...only] = process.argv.slice(2);
let {b, p, errs, enter} = await open();
const ids = only.length ? only : await p.evaluate(() => window.IDS);
fs.mkdirSync('build/all', {recursive: true});
const bad = [];
if (mode === 'walk') { await p.setViewport({width: 300, height: 600, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); await sleep(200); }
for (const id of ids) {
  const before = errs.length; let info = '';
  try {
    if (mode === 'walk') {
      if (await p.evaluate(i => window.DEFS[i].noWalk, id)) continue;
      await enter(id, 300);
      info = await p.evaluate(() => { const w = window.__walk; w.q('.wtoast').hidden = true; const sp = w.spawn; return `pos ${w.pos.x.toFixed(0)},${w.pos.y.toFixed(1)},${w.pos.z.toFixed(0)} want-y ${sp[3] ?? 0} tris ${w.renderer.info.render.triangles}`; });
      const y = +info.split(',')[1], want = +info.match(/want-y (-?[\d.]+)/)[1]; if (Math.abs(y - want) > 3) bad.push(`${id}: stands at ${y}, expected ${want}`);
    } else {
      await p.evaluate(i => window.openMuseum(i), id); await sleep(1500);
      info = await p.evaluate(() => { const m = window.__museum, i = m.R.info.render; let nan = 0; m.root.traverse(o => { if (o.isMesh) { const a = o.geometry.attributes.position.array; for (let k = 0; k < a.length; k += 7) if (!Number.isFinite(a[k])) { nan++; break; } } }); const z = m.core.getSize(m.cam.position.clone()); return `parts ${m.parts.length} size ${z.x.toFixed(0)}x${z.y.toFixed(0)}x${z.z.toFixed(0)} tris ${i.triangles} calls ${i.calls} nan ${nan}`; });
      if (!/nan 0$/.test(info)) bad.push(id + ': bad geometry');
    }
    await p.screenshot({path: `build/all/${mode}-${id}.png`});
  } catch (e) { info = 'FAILED ' + e.message.slice(0, 160); bad.push(id + ': ' + info); }
  if (errs.length > before) bad.push(id + ': ' + errs.slice(before).join(' | ').slice(0, 300));
  console.log(id, info);
}
console.log(bad.length ? 'PROBLEMS\n' + bad.join('\n') : 'ALL OK ' + ids.length);
await b.close();
