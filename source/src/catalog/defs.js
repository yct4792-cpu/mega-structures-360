/* one 3D definition per catalogue entry: the nine flagships plus the models in this folder */
import {burj, merdeka, klcc} from '../structures/towers.js';
import {ggb, gorges} from '../structures/bridgedam.js';
import {chunnel, daxing, derinkuyu, troll} from '../structures/other.js';
import {CATALOG} from './index.js';
import {makeDef} from './mlib.js';
import towers from './m-towers.js';
import spans from './m-spans.js';
import infra from './m-infra.js';
import heritage from './m-heritage.js';

const flag = {klcc, merdeka, burj, ggb, gorges, chunnel, daxing, derinkuyu, troll};
const specs = {...towers, ...spans, ...infra, ...heritage};
export const DEFS = {};
for (const d of CATALOG) {
  if (flag[d.id]) { flag[d.id].catalog = d; DEFS[d.id] = flag[d.id]; }
  else if (specs[d.id]) DEFS[d.id] = makeDef(d, specs[d.id]);
}
