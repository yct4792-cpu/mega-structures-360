/* Walk-in scene for any catalogue structure: the model itself is what you stand on and walk round. */
import {stop, site, one} from './util.js';
import {tourist, guide, CHAT, HELLO, indoor} from './shared.js';
import {buildStructure} from '../lib/model.js';
import {sea} from '../lib/lib.js';

export function genericSite(def) {
  const d = def.catalog, w = def.walkSpec, r = w.r, top = w.top;
  const sp = w.spawn || [0, Math.max(r * 1.9, 60), 0];
  const y0 = sp[3] ?? 0, eye = Math.atan2(top * .45 - y0, Math.hypot(sp[0], sp[1]));
  const spots = w.stops || [[sp[0], sp[1]], [r * 1.7, r * .5], [-r * 1.4, -r * 1.1]];
  const limit = Math.max(r * 2.4, 700, Math.hypot(sp[0], sp[1]) * 1.3);
  return site({
    title: def.name, when: def.where,
    hour: 10.5, weather: w.inside ? ['clear'] : ['clear', 'cloudy', 'rain', 'fog'], fog: w.inside ? .0004 : Math.min(.00035, .5 / Math.max(1200, r * 9)),
    shadow: Math.max(45, Math.min(130, r)), limit, ground: {none: true, y: -130}, fall: -110, floor: [], lamps: [],
    surface: 'stone', deck: 'stone', env: {birds: !w.inside, city: d.c === 'tower' || d.c === 'mast', wind: w.inside ? 0 : .25},
    spawn: [sp[0], sp[1], sp[2] ?? Math.atan2(sp[0], sp[1]), y0], pitch: w.inside || w.deck ? 0 : Math.max(-.2, Math.min(.5, eye)),
    build({group, walk}) {
      const {root} = buildStructure(def, {walk: true});
      group.add(root);
      if (!w.inside && !w.deck && !root.children.some(g => g.userData.part.k === 'ground')) group.add(sea(limit * 4, limit * 4, -1));
      walk.site.walls = [[-limit, -limit, limit, -limit, -120, 900], [limit, -limit, limit, limit, -120, 900], [limit, limit, -limit, limit, -120, 900], [-limit, limit, -limit, -limit, -120, 900]];
    },
    tick: w.inside ? walk => indoor(walk, {hemi: 2.1, fog: '#c8c0b0', density: .0015, sun: .8}) : undefined,
    cine: {c: [0, top * .4, 0], r: Math.max(r * 2, top * 1.6), h: Math.max(top * .6, 30)}, droneFloor: 0,
    people: [{who: tourist, n: 4, at: [sp[0] - Math.sin(sp[2] || 0) * 7, sp[1] - Math.cos(sp[2] || 0) * 7, 3], y: y0}],
    guide: guide(), hello: HELLO, chat: [[d.i[0].split('。')[0] + '。', d.i[1].split('. ')[0] + '.'], ...CHAT], visitor: one(tourist, {female: true}),
    stops: spots.map((s, i) => stop(s[0], s[1], [0, Math.min(top * .45, y0 + top * .3), 0], i ? [`看点 ${i}`, `Highlight ${i}`] : d.n, i ? d.e[(i - 1) % d.e.length] : d.i, 0, s[2] ?? y0)),
    roles: [],
    real: ['数据见详情页，每项都附来源。模型按主要尺寸和公开描述建成，不是照片或测绘；环境、人物与内部多为示意。', 'Figures are on the detail page, each with its source. The model follows main dimensions and public descriptions; it is not a photo or a survey, and surroundings, people and interiors are mostly imagined.'],
  });
}
