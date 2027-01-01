// «Primer paso» con cada mecánica: busca tableros pequeños (S arriba a la izquierda, E abajo a la izquierda, como el original) donde la pieza nueva es
// imprescindible: solución única, todas las piezas aportan (auditoría por pieza), no empieza dentro de un rayo.
//   node firststep.js [mecánica|all] [segundos]   ->  /tmp/p1/<mecánica>.json  (las mejores)
const fs = require('fs');
const core = require('./core.js'); const { parseLevel } = core;
const { nshort } = require('./genr.js'); const { insight } = require('./insight.js'); const { auditInst } = require('./instaudit.js');
const R = n => Math.random() * n | 0, pick = a => a[R(a.length)];
const DIRS = ['U', 'R', 'D', 'L'];
// cada mecánica: piezas a colocar al azar (o la función que arma el nivel)
const MECH = {
  doble:    { pieces: ['2'], n: [1, 2] },
  hielo:    { pieces: ['='], n: [1, 3] },
  bloque:   { pieces: ['I', 'F'], n: [1, 1], each: true },
  puente:   { pieces: ['I'], water: true },
  balsa:    { pieces: ['b'], water: true, wn: [1, 2] },
  llave:    { pieces: ['C', 'L'], each: true },
  interruptor: { pieces: ['o', 'G'], each: true },
  palanca:  { pieces: ['K', 'Z'], each: true, ray: true },
  viento:   { pieces: ['V'], each: true, fan: true },
  portal:   { pieces: ['P', 'P'], each: true },
  flechas:  { pieces: ['>', '<', '^', 'v'], n: [1, 3] },
  iman:     { pieces: ['@', 'a'], each: true },
  pilar:    { pieces: ['X'], n: [1, 2] },
  espejo:   { pieces: ['Z', 'M', 'K'], each: true, ray: true },
  trampilla: { floors: 2, pieces: ['T'] },
  ascensor: { floors: 2, pieces: ['Y'] },
};
function build(m) {
  const W = 3 + R(3), H = 3 + R(3), g = Array.from({ length: H }, () => Array(W).fill('.'));
  g[0][0] = 'S'; g[H - 1][0] = 'E';
  const free = () => { for (let t = 0; t < 40; t++) { const x = R(W), y = R(H); if (g[y][x] === '.') return [x, y]; } return null; };
  const holes = 1 + R(3); for (let i = 0; i < holes; i++) { const c = free(); if (c) g[c[1]][c[0]] = '#'; }
  const def = { name: 'x', map: null };
  if (m.water) { const y = 1 + R(H - 2); for (let x = 0; x < W; x++) if (g[y][x] === '.' || g[y][x] === '#') g[y][x] = '~'; }
  const n = m.n ? m.n[0] + R(m.n[1] - m.n[0] + 1) : 1; const list = [];
  if (m.each) list.push(...m.pieces); else for (let i = 0; i < n; i++) list.push(pick(m.pieces));
  for (const p of list) { const c = free(); if (!c) return null; g[c[1]][c[0]] = p; }
  if (m.wn) { /* balsa: ya hay agua en una fila completa */ }
  const rows = g.map(r => r.join(''));
  if (m.ray) { const em = []; g.forEach(r => r.forEach(c => { if (c === 'Z') em.push(pick(DIRS) + (Math.random() < .7 ? '0' : '2')); })); def.em = em; }
  if (m.fan) { const fan = []; g.forEach(r => r.forEach(c => { if (c === 'V') fan.push(pick(DIRS) + '2'); })); def.fan = fan; }
  def.map = rows; return def;
}
function buildFloors(m) {
  const W = 3 + R(2), H = 2 + R(2); const mk = () => Array.from({ length: H }, () => Array(W).fill('.'));
  const a = mk(), b = mk(); a[0][0] = 'S'; b[H - 1][0] = 'E';
  const put = (g, ch) => { for (let t = 0; t < 40; t++) { const x = R(W), y = R(H); if (g[y][x] === '.') { g[y][x] = ch; return true; } } return false; };
  for (let i = 0; i < R(3); i++) { put(a, '#'); put(b, '#'); }
  if (m.pieces[0] === 'T') { if (!put(a, 'T')) return null; } else { if (!put(a, 'Y') || !put(b, 'y')) return null; }
  return { name: 'x', map: a.map(r => r.join('')).concat(['-'.repeat(W)], b.map(r => r.join(''))) };
}
function search(name, sec) {
  const m = MECH[name], good = [], seen = new Set(), t0 = Date.now(); let tries = 0;
  while (Date.now() - t0 < sec * 1000) {
    tries++; const d = m.floors ? buildFloors(m) : build(m); if (!d) continue; const key = d.map.join('/') + JSON.stringify(d.em || '') + JSON.stringify(d.fan || ''); if (seen.has(key)) continue; seen.add(key);
    let L; try { L = parseLevel(d); } catch (e) { continue; } if (L.start < 0 || L.exit < 0) continue;
    if (typeof core.zapped === 'function' && core.zapped(L, L.init, L.start)) continue;
    const ns = nshort(d, 40000); if (!ns || ns.count !== 1 || ns.len < 6 || ns.len > 12) continue;
    if (auditInst(d).length) continue;
    const ins = insight(d); if (!ins || ins.randomWin > 70) continue;
    good.push({ def: d, len: ns.len, aha: ins.aha, azar: ins.randomWin, trampas: ins.trapSteps, effort: ins.effortRatio });
    good.sort((p, q) => q.aha - p.aha || q.effort - p.effort); good.length = Math.min(good.length, 6);
  }
  console.log(name.padEnd(12), 'intentos', tries, 'buenos', good.length, good.slice(0, 2).map(g => g.len + ' pasos, ajá ' + g.aha + ', azar ' + g.azar + '%').join(' | '));
  fs.mkdirSync('/tmp/p1', { recursive: true }); fs.writeFileSync('/tmp/p1/' + name + '.json', JSON.stringify(good));
}
const which = process.argv[2] || 'all', sec = +process.argv[3] || 40;
for (const k of (which === 'all' ? Object.keys(MECH) : [which])) search(k, sec);
