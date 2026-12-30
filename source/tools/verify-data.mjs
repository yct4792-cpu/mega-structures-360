/* Data check: 100 unique entries; every figure shown in the app must appear in the text recorded from its source page. */
import {CATALOG, L, CATS, FLAGSHIPS} from '../src/catalog/index.js';
const fail = [], ids = new Set();
const WORDS = {three: 3, four: 4, six: 6};
/* the record may say "four" runways, or give metres where the app shows km */
const same = (n, v) => [n, n / 1000, n * 1000].some(m => { const k = 10 ** (String(v).split('.')[1]?.length || 0); return Math.abs(Math.round(Math.abs(m) * k) / k - Math.abs(v)) < 1e-9 && (m === n || Math.abs(v) >= 1); });
const nums = s => (s.replace(/\b(three|four|six)\b/gi, w => WORDS[w.toLowerCase()]).replace(/(\d),(?=\d{3})/g, '$1').replace(/−/g, '-').match(/-?\d+(\.\d+)?( million)?/g) || []).map(x => x.endsWith('million') ? parseFloat(x) * 1e6 : parseFloat(x));
/* figures worked out from the source numbers, with the working stated */
const DERIVED = {gjovik: {cover: 'midpoint of 25–55'}, hagia: {dome: 'rounded from 32.7–33.5'}, hornsea: {mw: '1218 + 1386', turb: '174 + 165'}, itaipu: {}, danyang: {}};
let checked = 0, derived = 0;
for (const d of CATALOG) {
  if (ids.has(d.id)) fail.push(d.id + ': repeated id'); ids.add(d.id);
  if (!CATS[d.c]) fail.push(d.id + ': unknown category');
  if (!/^https:\/\//.test(d.s)) fail.push(d.id + ': no source');
  for (const k of ['n', 'p', 'i']) if (!(d[k]?.[0] && d[k]?.[1])) fail.push(d.id + ': missing ' + k);
  if (!d.e?.length || d.e.some(x => !x[0] || !x[1])) fail.push(d.id + ': missing engineering points');
  const have = nums(d.ev);
  for (const [k, v] of d.f) {
    if (!L[k]) fail.push(d.id + ': unknown figure ' + k);
    if (DERIVED[d.id]?.[k]) { derived++; continue; }
    checked++;
    if (!have.some(n => same(n, v))) fail.push(`${d.id}: ${k}=${v} is not in the source record "${d.ev}"`);
  }
}
for (const id of FLAGSHIPS) if (!ids.has(id)) fail.push('flagship missing ' + id);
if (CATALOG.length !== 100) fail.push('catalog has ' + CATALOG.length + ' entries, not 100');
const by = {}; for (const d of CATALOG) by[d.c] = (by[d.c] || 0) + 1;
console.log('entries', CATALOG.length, JSON.stringify(by));
console.log('figures matched to the source record:', checked, '; worked out from source numbers:', derived, '; source pages:', new Set(CATALOG.map(d => d.s)).size);
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS');
process.exit(fail.length ? 1 : 0);
