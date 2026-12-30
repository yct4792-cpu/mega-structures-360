/* node tools/shots.mjs walk|mus ids…   one phone-size picture per scene into build/ */
import {open, sleep} from './browser.mjs';
const [mode, ...ids] = process.argv.slice(2);
const {b, p, errs, enter} = await open();
if (mode === 'home') await p.screenshot({path: 'build/home.png'});
for (const id of ids) {
  const before = errs.length; let info = '';
  try {
    if (mode === 'walk') { await enter(id, 3500); await p.evaluate(() => { window.__walk.q('.wtoast').hidden = true; }); info = await p.evaluate(() => { const w = window.__walk, i = w.renderer.info.render; return `calls ${i.calls} tris ${i.triangles} pos ${w.pos.x.toFixed(0)},${w.pos.y.toFixed(1)},${w.pos.z.toFixed(0)} npcs ${w.npcs.length}`; }); }
    else { await p.evaluate(i => window.openMuseum(i), id); await sleep(5000); info = await p.evaluate(() => { const i = window.__museum.R.info.render; return `calls ${i.calls} tris ${i.triangles}`; }); }
    await p.screenshot({path: `build/${mode}-${id}.png`});
  } catch (e) { info = 'FAILED ' + e.message.slice(0, 200); }
  console.log(id, info, errs.slice(before).join(' | ').slice(0, 600));
}
console.log(errs.length ? errs.slice(0, 5).join('\n') : 'no errors');
await b.close();
