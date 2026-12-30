/* A structure is a list of named parts. The same parts drive the walk-in exterior, X-ray, exploded view,
   cross-section and the construction film. */
import * as THREE from 'three';
import {Builder} from '../kit.js';
import {ghost} from './lib.js';

/* kinds: ground, foundation, structure, core, services, shell, extra */
export function buildStructure(def, opts = {}) {
  const root = new THREE.Group(), parts = [];
  const m = {
    opts,
    part(meta, fn) {
      if (opts.skip?.(meta)) return null;
      const g = new THREE.Group(); g.userData.part = {k: 'structure', s: 0, e: [0, 0, 0], ...meta};
      const B = new Builder(); fn(B, g); B.finish(g); root.add(g); parts.push(g); return g;
    },
  };
  def.model(m, opts);
  return {root, parts};
}
/* the finished exterior, seen from the walk-in world: scenery only */
export function exterior(def, group, opts = {}) {
  const {root} = buildStructure(def, {walk: true, ...opts, skip: p => (p.k === 'ground' && !opts.keepGround) || (p.k === 'foundation' && !opts.keepBase) || p.museumOnly || opts.drop?.(p)});
  ghost(root); root.traverse(o => { if (o.isMesh && opts.noShadow) o.castShadow = false; });
  group.add(root); return root;
}
