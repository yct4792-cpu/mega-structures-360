/* node tools/stops.mjs id:stopIndex …  a picture from each tour stop */
import {open, sleep} from './browser.mjs';
const {b, p, errs, enter} = await open();
let cur = '';
for (const spec of process.argv.slice(2)) {
  const [id, i] = spec.split(':');
  if (id !== cur) { await enter(id, 2500); cur = id; }
  await p.evaluate(i => { const w = window.__walk; w.goStop(+i); w.q('.wtoast').hidden = true; }, i);
  await sleep(4500);
  await p.evaluate(() => { const w = window.__walk; w.q('.wtoast').hidden = true; w.q('.wcard').hidden = true; });
  await sleep(400);
  await p.screenshot({path: `build/s-${id}-${i}.png`});
  console.log(spec, await p.evaluate(() => { const w = window.__walk; return `${w.pos.x.toFixed(0)},${w.pos.y.toFixed(1)},${w.pos.z.toFixed(0)}`; }), errs.slice(-1)[0] || '');
}
await b.close();
