// Variantes de un JEFE con una mecánica nueva por «escalada»: parte del nivel original y muta (cambiar/añadir casillas) aceptando solo tableros
// con solución única, todas las piezas aportando y más pasos/decisiones que el original.  Un jefe ya es muy difícil: se busca MÁS pasos con el mismo «ajá».
//   node bossvar.js N mecánica [segundos]  ->  /tmp/mv/N_mecánica.json
const fs = require('fs'), path = require('path');
const core = require('./core.js'); const { parseLevel } = core;
const { nshort } = require('./genr.js'); const { insight } = require('./insight.js'); const { auditInst } = require('./instaudit.js');
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const LEVELS = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const R = n => Math.random() * n | 0, pick = a => a[R(a.length)], DIRS = ['U', 'R', 'D', 'L'];
const PIECES = { hielo: ['='], llave: ['C', 'L'], interruptor: ['o', 'G'], portal: ['P', 'P'], iman: ['@', 'a'], puente: ['I', '~'], balsa: ['b', '~'], bloque: ['I', 'F'], pilar: ['X'], doble: ['2'] };
const N = +process.argv[2], mech = process.argv[3], SEC = +process.argv[4] || 120, base = LEVELS[N - 1], need = PIECES[mech];
const b0 = nshort(base, 80000), bi = insight(base); if (!b0 || !bi || !need) process.exit(0);
const grow = (map, padN, padS, padE) => { let g = map.map(r => r.split('')); for (let i = 0; i < padN; i++) g.unshift(Array(g[0].length).fill('.')); for (let i = 0; i < padS; i++) g.push(Array(g[0].length).fill('.')); return g.map(r => [...r, ...Array(padE).fill('.')]); };
function start() { const g = grow(base.map.map(r => r.replace(/\$/g, '.')), R(2), R(2), R(2)); const H = g.length, W = g[0].length; const free = () => { for (let t = 0; t < 60; t++) { const x = R(W), y = R(H); if (g[y][x] === '.') return [x, y]; } return null; };
  for (const c of need) { const f = free(); if (!f) return null; g[f[1]][f[0]] = c; } return g; }
function mutate(g) { const h = g.map(r => r.slice()), H = h.length, W = h[0].length; const k = 1 + R(2);
  for (let i = 0; i < k; i++) { const x = R(W), y = R(H), c = h[y][x]; if ('SE'.includes(c)) continue;
    const r = Math.random(); if (r < .45 && c === '.') h[y][x] = pick(['#', '.', '2', ...need.slice(0, 1)]); else if (r < .7) h[y][x] = c === '#' ? '.' : c === '.' ? '#' : '.'; else { const x2 = R(W), y2 = R(H), d = h[y2][x2]; if (!'SE'.includes(d)) { h[y2][x2] = c; h[y][x] = d; } } }
  return h; }
const mk = g => { const d = Object.assign({}, base, { map: g.map(r => r.join('')) }); delete d.par; return d; };
const okNeed = g => need.every(c => g.flat().includes(c)) && (mech !== 'portal' || g.flat().filter(c => c === 'P').length === 2) && (!need.includes('~') || g.flat().includes('~'));
function score(d) { let L; try { L = parseLevel(d); } catch (e) { return null; } if (L.start < 0 || L.exit < 0) return null; if (typeof core.zapped === 'function' && core.zapped(L, L.init, L.start)) return null;
  const ns = nshort(d, 60000); if (!ns || ns.count !== 1) return null; if (auditInst(d).length) return null; const ins = insight(d); if (!ins) return null; return { ns, ins }; }
let cur = null, best = null, tries = 0; const t0 = Date.now();
while (Date.now() - t0 < SEC * 1000) {
  tries++; let g = cur ? mutate(cur.g) : start(); if (!g || !okNeed(g)) continue; const d = mk(g), s = score(d); if (!s) continue;
  const v = s.ns.len + s.ins.aha / 10; if (!cur || v >= cur.v) cur = { g, v, s }; if (s.ns.len >= b0.len + 4 && s.ins.aha >= Math.min(bi.aha, 80) && s.ins.randomWin <= 20 && (!best || v > best.v)) best = { g, v, s, d };
  if (!cur || Math.random() < 0.02) cur = null; // reinicios
}
if (best) { fs.mkdirSync('/tmp/mv', { recursive: true }); fs.writeFileSync('/tmp/mv/' + N + '_' + mech + '.json', JSON.stringify({ base: { len: b0.len, aha: bi.aha }, good: [{ def: best.d, len: best.s.ns.len, aha: best.s.ins.aha, azar: best.s.ins.randomWin, effort: best.s.ins.effortRatio }] })); }
console.log(N, base.name.padEnd(18), mech.padEnd(11), 'intentos', tries, best ? 'orig ' + b0.len + '→' + best.s.ns.len + ' pasos, ajá ' + bi.aha + '→' + best.s.ins.aha + ', azar ' + best.s.ins.randomWin + '%' : 'nada');
