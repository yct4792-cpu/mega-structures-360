import {towerModel, runTower, Bridge} from '../src/lab/physics.js';
import {preset, PRESETS} from '../src/lab/presets.js';
for (const d of [{floors: 20, sys: 'frame'}, {floors: 50, sys: 'core'}, {floors: 80, sys: 'outrig'}, {floors: 120, sys: 'tube', width: 50}, {floors: 120, sys: 'frame', width: 30}, {floors: 100, sys: 'outrig', mat: 'steel'}, {floors: 40, sys: 'core', mat: 'timber'}]) {
  const m = towerModel({floors: 40, width: 40, shape: 'box', mat: 'rc', damper: 'none', found: 'piles', amount: 1, ...d});
  for (const test of [{kind: 'wind', wind: 40}, {kind: 'quake', pga: .25}]) {
    const r = runTower(m, test);
    console.log(JSON.stringify(d), test.kind, 'T', m.T.toFixed(2), 'drift', r.worst.drift.toFixed(5), 'top', r.worst.top.toFixed(2), 'mg', (r.worst.acc / 9.81 * 1000).toFixed(0), 'util', Math.max(...r.worst.util).toFixed(2), 'res', r.resonance.toFixed(2), 'level', r.verdict.level, r.verdict.checks.map(c => c.value).join(' '), 'cost', m.cost.toFixed(0));
  }
}
for (const span of [30, 60, 120]) for (const [id] of PRESETS) for (const test of [{kind: 'truck', count: 1}, {kind: 'truck', count: 3}, {kind: 'wind', wind: 45}, {kind: 'quake', pga: .3}]) {
  const b = new Bridge(preset(id, span, 'steel', 'M'));
  const u = b.begin(test); if (!u) { console.log(span, id, test.kind, 'cannot stand'); continue; }
  let r, broke = 0; for (let t = 0; t < b.dur; t += .02) { r = b.step(); broke += r.broke?.length || 0; if (r.collapsed) break; }
  console.log(span, id.padEnd(8), test.kind, test.count || '', 'maxutil', Math.max(...b.peak.util).toFixed(2), 'defl', (b.peak.defl * 1000).toFixed(0), 'mm broke', broke, r.collapsed ? 'COLLAPSED' : '', 'cost', b.cost.toFixed(0), 'f', (b.wn / 6.28).toFixed(2));
}
