/* open the built page in headless chromium at phone size; shared by the test tools.
   On Mac or Windows set CHROME to your installed Chrome's program file. */
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
const NM = process.env.NODE_MODULES || path.resolve('node_modules');
const require = createRequire(NM + '/');
const chromium = (await import(require.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(require.resolve('puppeteer-core'))).default;
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function open() {
  const app = JSON.parse(fs.readFileSync('app.json', 'utf8'));
  const b = await puppeteer.launch({executablePath: process.env.CHROME || await chromium.executablePath(), args: [...(process.env.CHROME ? [] : chromium.args), '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'], headless: true, protocolTimeout: 900000});
  const p = await b.newPage(), errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_TUNNEL|GPU stall/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await p.setViewport({width: 390, height: 780, hasTouch: true, isMobile: true});
  await p.goto('file://' + path.resolve(`dist/${app.file}.html`)); await sleep(1200);
  fs.mkdirSync('build', {recursive: true});
  const enter = async (id, ms = 2000) => { await p.evaluate(i => window.enter(i), id); await p.waitForFunction(() => { const l = document.querySelector('.wload'); return l && (l.hidden || /无法|could not/.test(l.textContent)); }, {timeout: 300000}); await sleep(ms); };
  return {b, p, errs, enter, ids: (process.env.IDS || '').split(',').filter(Boolean).length ? process.env.IDS.split(',') : await p.evaluate(() => window.SITE_IDS)};
}
