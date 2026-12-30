/* Ready-made bridges to start from. Deck joints every span/10; y = 0 is the road. */
export const PRESETS = [
  ['beam', ['梁桥', 'Girder']], ['pratt', ['普拉特桁架', 'Pratt truss']], ['warren', ['华伦桁架', 'Warren truss']],
  ['arch', ['拱桥', 'Arch']], ['suspension', ['悬索桥', 'Suspension']], ['stayed', ['斜拉桥', 'Cable-stayed']],
];
export function preset(id, span, mat = 'steel', sec = 'M') {
  const N = 10, dx = span / N, nodes = [], members = [];
  const node = (x, y, fix = 0) => { const i = nodes.findIndex(p => Math.hypot(p.x - x, p.y - y) < .2); if (i >= 0) { if (fix) nodes[i].fix = fix; return i; } return nodes.push({x, y, fix}) - 1; };
  const link = (i, j, m = mat, s = sec, deck) => { if (i !== j) members.push({i, j, mat: m, sec: s, ...(deck ? {deck: 1} : {})}); };
  const deck = [...Array(N + 1)].map((_, i) => node(i * dx, 0, i === 0 ? 2 : i === N ? 1 : 0));
  for (let i = 0; i < N; i++) link(deck[i], deck[i + 1], mat, id === 'suspension' || id === 'stayed' ? 'L' : sec, true);
  if (id === 'pratt' || id === 'warren') {
    const H = Math.max(4, span / 10);
    if (id === 'pratt') {
      const top = [...Array(N - 1)].map((_, i) => node((i + 1) * dx, H));
      for (let i = 0; i < top.length - 1; i++) link(top[i], top[i + 1]);
      link(deck[0], top[0]); link(deck[N], top[top.length - 1]);
      for (let i = 1; i < N; i++) link(deck[i], top[i - 1]);
      for (let i = 1; i < N / 2; i++) link(top[i - 1], deck[i + 1]);
      for (let i = N / 2 + 1; i < N; i++) link(top[i - 1], deck[i - 1]);
    } else {
      const top = [...Array(N)].map((_, i) => node((i + .5) * dx, H));
      for (let i = 0; i < N; i++) { link(deck[i], top[i]); link(top[i], deck[i + 1]); if (i) link(top[i - 1], top[i]); }
    }
  }
  if (id === 'arch') {
    const rise = Math.min(20, span / 5), at = i => -rise - 2 + rise * (1 - (2 * i / N - 1) ** 2);
    const arch = [...Array(N + 1)].map((_, i) => node(i * dx, at(i), i === 0 || i === N ? 2 : 0));
    for (let i = 0; i < N; i++) link(arch[i], arch[i + 1]);
    for (let i = 0; i <= N; i++) link(arch[i], deck[i]);
    nodes[deck[0]].fix = 1; nodes[deck[N]].fix = 1;
  }
  if (id === 'suspension') {
    const H = Math.max(8, span / 8);
    const base = [node(0, -12, 2), node(span, -12, 2)], top = [node(0, H), node(span, H)];
    link(base[0], deck[0], 'steel', 'L'); link(deck[0], top[0], 'steel', 'L'); link(base[1], deck[N], 'steel', 'L'); link(deck[N], top[1], 'steel', 'L');
    const cable = [...Array(N + 1)].map((_, i) => i === 0 ? top[0] : i === N ? top[1] : node(i * dx, 2.2 + (H - 2.2) * (2 * i / N - 1) ** 2));
    for (let i = 0; i < N; i++) link(cable[i], cable[i + 1], 'cable', 'L');
    for (let i = 1; i < N; i++) link(cable[i], deck[i], 'cable', 'S');
    for (const [s, x] of [[0, -span * .2], [1, span * 1.2]]) link(top[s], node(x, -6, 2), 'cable', 'L');
    nodes[deck[0]].fix = 0; nodes[deck[N]].fix = 1;
  }
  if (id === 'stayed') {
    const H = Math.max(10, span / 5);
    for (const [end, x, ids] of [[0, 0, [1, 2, 3, 4, 5]], [1, span, [9, 8, 7, 6, 5]]]) {
      const base = node(x, -12, 2), foot = deck[end ? N : 0], top = node(x, H);
      link(base, foot, 'concrete', 'L'); link(foot, top, 'concrete', 'L');
      ids.forEach(i => link(top, deck[i], 'cable', 'M'));
      link(top, node(x + (end ? 1 : -1) * span * .34, -6, 2), 'cable', 'L');
    }
    nodes[deck[0]].fix = 0; nodes[deck[N]].fix = 1;
  }
  return {span, nodes, members};
}
