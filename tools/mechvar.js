// Variantes de un nivel clásico con una mecánica nueva: parte del mapa original, lo amplía (filas/columnas), coloca las piezas de la mecánica y se queda con
// los tableros donde TODAS las piezas aportan, la solución mínima es única y el nivel es más difícil que el original (más pasos, más decisiones, menos azar).
//   node mechvar.js N mecánica [segundos]  ->  /tmp/mv/N_mecánica.json
const fs = require('fs'), path = require('path');
const core = require('./core.js'); const { parseLevel } = core;
const { nshort } = require('./genr.js'); const { insight, shortest } = require('./insight.js'); const { mechUsed, NEUTRAL } = require('./mechaudit.js'); const { auditInst } = require('./instaudit.js');
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const LEVELS = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const R = n => Math.random() * n | 0, pick = a => a[R(a.length)], DIRS = ['U', 'R', 'D', 'L'];
const MECH = {
  doble: { p: ['2'], n: [1, 3] }, hielo: { p: ['='], n: [2, 5] }, bloque: { p: ['I', 'F'], each: 1 }, puente: { p: ['I'], water: 1, n: [1, 2] }, balsa: { p: ['b'], water: 1, n: [1, 1] },
  llave: { p: ['C', 'L'], each: 1 }, interruptor: { p: ['o', 'G'], each: 1 }, palanca: { p: ['K', 'Z'], each: 1, ray: 1 }, viento: { p: ['V'], each: 1, fan: 1 },
  portal: { p: ['P', 'P'], each: 1 }, espejo: { p: ['Z', 'M', 'K'], each: 1, ray: 1, mirror: 1 }, flechas: { p: ['>', '<', '^', 'v'], n: [2, 4] }, iman: { p: ['@', 'a'], each: 1, more: ['a', 'e'] }, pilar: { p: ['X'], n: [1, 3] },
  imanes2: { p: ['@', 'a', 'a'], each: 1 }, llaves2: { p: ['C', 'L', 'C', 'L'], each: 1 }, portales2: { p: ['P', 'P', 'P', 'P'], each: 1 },
};
const has = (d, cs) => cs.some(c => d.map.join('').includes(c));
function make(base, m) {
  let g = base.map.map(r => r.replace(/\$/g, '.').split('')); // sin gemas en la variante
  const padN = R(3), padE = R(3), padS = R(3), padW = R(2);
  for (let i = 0; i < padN; i++) g.unshift(Array(g[0].length).fill('.')); for (let i = 0; i < padS; i++) g.push(Array(g[0].length).fill('.'));
  g = g.map(r => [...Array(padW).fill('.'), ...r, ...Array(padE).fill('.')]);
  const H = g.length, W = g[0].length, oldCell = (x, y) => y >= padN && y < H - padS && x >= padW && x < W - padE;
  const free = () => { for (let t = 0; t < 60; t++) { const x = R(W), y = R(H); if (g[y][x] === '.') return [x, y]; } return null; };
  for (let i = 0, k = R(3); i < k; i++) { const c = free(); if (c && !oldCell(c[0], c[1])) g[c[1]][c[0]] = '#'; }        // huecos solo en la parte nueva
  if (m.water) { const y = R(H), x0 = R(W - 1), w = 2 + R(2); for (let x = x0; x < Math.min(W, x0 + w); x++) if (g[y][x] === '.') g[y][x] = '~'; }
  const list = []; if (m.each) list.push(...m.p); else { const n = m.n[0] + R(m.n[1] - m.n[0] + 1); for (let i = 0; i < n; i++) list.push(pick(m.p)); }
  for (const c of list) { const f = free(); if (!f) return null; g[f[1]][f[0]] = c; }
  if (m.mirror) g.forEach(r => r.forEach((c, x) => { if (c === 'M' && Math.random() < .5) r[x] = 'N'; }));
  const def = Object.assign({}, base, { map: g.map(r => r.join('')) }); delete def.par;
  if (m.ray) { if (base.em) return null; def.em = []; g.forEach(r => r.forEach(c => { if (c === 'Z') def.em.push(pick(DIRS) + (Math.random() < .7 ? '0' : '2')); })); }
  if (m.fan) { if (base.fan) return null; def.fan = []; g.forEach(r => r.forEach(c => { if (c === 'V') def.fan.push(pick(DIRS) + '2'); })); }
  return def;
}
const N = +process.argv[2], mech = process.argv[3], SEC = +process.argv[4] || 20, base = LEVELS[N - 1], m = MECH[mech];
if (!m || base.map.includes('-'.repeat(3)) || base.map.some(r => /^-+$/.test(r))) { process.exit(0); }
const b0 = nshort(base, 60000), bi = insight(base); if (!b0 || !bi) process.exit(0);
const good = [], seen = new Set(), t0 = Date.now(); let tries = 0;
while (Date.now() - t0 < SEC * 1000) {
  tries++; const d = make(base, m); if (!d) continue; const key = d.map.join('/') + JSON.stringify(d.em || '') + JSON.stringify(d.fan || ''); if (seen.has(key)) continue; seen.add(key);
  let L; try { L = parseLevel(d); } catch (e) { continue; } if (L.start < 0 || L.exit < 0) continue;
  if (typeof core.zapped === 'function' && core.zapped(L, L.init, L.start)) continue;
  if (d.map.length > 9 || d.map[0].length > 8) continue;
  const ns = nshort(d, 50000); if (!ns || ns.count !== 1) continue;
  const RELAX = !!process.env.RELAX; // jefes: ya son muy difíciles; basta con más pasos y el mismo nivel de «ajá»
  if (ns.len < (RELAX ? b0.len + 4 : Math.max(b0.len + 5, Math.round(b0.len * 1.5))) || ns.len > Math.max(36, b0.len * 3)) continue;
  if (auditInst(d).length) continue;
  const ins = insight(d); if (!ins || ins.randomWin > 35 || ins.aha < (RELAX ? Math.min(bi.aha, 80) : Math.max(bi.aha, 20)) || ins.effortRatio < (RELAX ? bi.effortRatio * 0.3 : bi.effortRatio)) continue;
  if (NEUTRAL[mech] && !mechUsed(d, mech, shortest(d).join(''))) continue; // la mecánica tiene que usarse de verdad (y los imanes volar ≥2 casillas)
  good.push({ def: d, len: ns.len, aha: ins.aha, azar: ins.randomWin, effort: ins.effortRatio, trampas: ins.trapSteps });
  good.sort((p, q) => q.aha - p.aha || q.effort - p.effort); good.length = Math.min(good.length, 4);
}
const OUT = process.env.OUTDIR || '/tmp/mv'; fs.mkdirSync(OUT, { recursive: true }); if (good.length) fs.writeFileSync(OUT + '/' + N + '_' + mech + '.json', JSON.stringify({ base: { len: b0.len, aha: bi.aha, effort: bi.effortRatio }, good }));
console.log(N, base.name.padEnd(18), mech.padEnd(11), 'intentos', tries, 'buenos', good.length, good[0] ? ('orig ' + b0.len + '→' + good[0].len + ' pasos, ajá ' + bi.aha + '→' + good[0].aha + ', azar ' + good[0].azar + '%') : '');
