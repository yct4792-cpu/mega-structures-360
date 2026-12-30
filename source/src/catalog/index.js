import towers from './data-towers.js';
import spans from './data-spans.js';
import infra from './data-infra.js';
import heritage from './data-heritage.js';
export {L, CATS} from './labels.js';
export const CATALOG = [...towers, ...spans, ...infra, ...heritage];
export const BY_ID = Object.fromEntries(CATALOG.map(d => [d.id, d]));
export const FLAGSHIPS = ['klcc', 'merdeka', 'burj', 'ggb', 'gorges', 'chunnel', 'daxing', 'derinkuyu', 'troll'];
