/* Things every walk-in scene uses. */
import * as THREE from 'three';
import * as C from './costumes.js';
import {one, seek, work} from './util.js';

export const worker = r => ({...C.engineer(r), hat: 'hardhat', hatColor: r() < .5 ? '#e8c43a' : '#f2f0ea', top: r() < .6 ? '#e8782a' : '#d8e040'});
export const tourist = C.modern;
export const guide = (female = true) => ({who: one(C.engineer, {female, hat: 'hardhat', hatColor: '#f2f0ea'}), name: ['工程师向导小结（虚构）', 'Engineer guide (imagined)']});
export const CHAT = [['这个结构要同时扛住自重、风和地震。', 'This has to carry its own weight, wind and earthquakes.'], ['试试右上角的镜头按钮。', 'Try the camera button for another view.'], ['每个部件都有它的工作。', 'Every part has a job.'], ['工程师最怕的是想当然。', 'Engineers check rather than assume.']];
export const HELLO = ['你好！', 'Hello!'];
export const inspector = (spots, done = ['巡检完成，一切正常！', 'Inspection done: all clear!']) => seek(['结构巡检员', 'Structure inspector'], ['走到每个检查点看看。', 'Walk to each checkpoint.'], one(worker, {female: false}), ['检查点', 'Checkpoints'], spots, done);
export const surveyor = (spots) => work(['监测工程师', 'Monitoring engineer'], ['读取每个传感器的数据。', 'Read each sensor.'], one(worker, {female: true}), ['读数', 'Readings'], spots, ['读数', 'Take reading'], 'point', ['数据已记录（模拟）。', 'Readings logged (simulated).'], 'blip');
/* walls round a closed outline, for collision only */
export const ringWalls = (pts, y = -.5, h = 4) => pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return [p[0], p[1], q[0], q[1], y, h]; });
/* indoors or underground: even light, no sun, short dim fog */
export function indoor(walk, {hemi = 2, fog = '#3a3630', density = .004, sun = 0, sky = '#fff2dc', ground = '#8a7458'} = {}) {
  const a = walk.atm; a.hemi.intensity = hemi; a.hemi.color.set(sky); a.hemi.groundColor.set(ground); a.sun.intensity = sun;
  walk.scene.fog.color.set(fog); walk.scene.fog.density = density;
}
/* a positional rumble that follows a moving thing */
export function rumble(walk, obj, every = .22, gain = .5, freq = 120) {
  const s = walk.sound; if (!s.ctx || s.ctx.state !== 'running' || !s.on) return;
  if ((obj.userData.next || 0) > walk.t) return; obj.userData.next = walk.t + every;
  const v = obj.getWorldPosition(new THREE.Vector3()), d = v.distanceTo(walk.camera.position); if (d > 120) return;
  s.burst(freq * (.8 + Math.random() * .4), .8, every * 1.6, gain * Math.max(0, 1 - d / 120));
}
