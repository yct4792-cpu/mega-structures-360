import {Bridge} from '../src/lab/physics.js';
import {preset} from '../src/lab/presets.js';
for (const [span, id, test] of [[30, 'stayed', {kind: 'truck', count: 1}], [60, 'stayed', {kind: 'truck', count: 3}], [60, 'suspension', {kind: 'truck', count: 3}], [60,'stayed',{kind:'quake',pga:.3}]]) {
  const b = new Bridge(preset(id, span, 'steel', 'M')); b.begin(test); let n = 0;
  for (let t = 0; t < b.dur && n < 3; t += .02) { const r = b.step(); for (const x of r.broke || []) { const e = b.el[x.i]; const p = b.m.nodes[e.i], q = b.m.nodes[e.j]; console.log(id, span, 't', b.t.toFixed(2), e.mat, e.sec, `(${p.x},${p.y})-(${q.x},${q.y})`, 'N', (x.N / 1e6).toFixed(2), 'M', (r.forces[x.i].M/1e6).toFixed(2), 'util', r.forces[x.i].util.toFixed(2)); n++; } if (r.collapsed) break; }
}
