/* node tools/modes.mjs id:mode:value …  pictures of the museum modes */
import {open, sleep} from './browser.mjs';
const {b, p, errs} = await open();
for (const spec of process.argv.slice(2)) {
  const [id, mode, val] = spec.split(':'); const before = errs.length;
  await p.evaluate(i => window.openMuseum(i), id); await sleep(1500);
  await p.evaluate((mode, val) => { const m = window.__museum; m.el.querySelector(`[data-a=mode][data-v=${mode}]`).click(); if (val) { m.playing = false; m.k[mode] = +val; m.controlsUI(); m.apply(); } }, mode, val);
  await sleep(2500);
  await p.screenshot({path: `build/m-${id}-${mode}.png`});
  console.log(spec, errs.slice(before).join(' | ').slice(0, 500) || 'ok');
}
await b.close();
