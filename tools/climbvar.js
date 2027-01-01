// Variantes con mecánica para plantas MEDIANAS/GRANDES por escalada: parte del mapa original (con relleno), coloca las piezas de la mecánica y va mutando casillas
// mientras baja el nº de soluciones mínimas hasta que sea ÚNICA; después exige: más pasos que el original, «ajá» alto, la mecánica se usa de verdad y ninguna pieza sobra.
//   node climbvar.js N mecánica [segundos]  ->  OUTDIR/N_mecánica.json   (mismo formato que mechvar.js)
const fs = require('fs'), path = require('path');
const core = require('./core.js'); const { parseLevel } = core;
const { nshort } = require('./genr.js'); const { insight, shortest } = require('./insight.js'); const { auditInst } = require('./instaudit.js'); const { mechUsed, NEUTRAL } = require('./mechaudit.js');
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8'); const LEVELS = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const R = n => Math.random() * n | 0, pick = a => a[R(a.length)], DIRS = ['U', 'R', 'D', 'L'];
const PIECES = { doble: ['2'], hielo: ['=', '='], bloque: ['I', 'F'], puente: ['I', '~', '~'], balsa: ['b', '~', '~'], llave: ['C', 'L'], interruptor: ['o', 'G'], palanca: ['K', 'Z'], viento: ['V'], portal: ['P', 'P'], flechas: ['>', '<', 'v'], iman: ['@', 'a'], espejo: ['Z', 'M', 'K'] };
const N = +process.argv[2], mech = process.argv[3], SEC = +process.argv[4] || 60, base = LEVELS[N - 1], need = PIECES[mech];
if (!need || base.map.some(r => /^-+$/.test(r))) process.exit(0); if ((mech === 'palanca' || mech === 'espejo') && base.em) process.exit(0); if (mech === 'viento' && base.fan) process.exit(0);
const b0 = nshort(base, 120000), bi = insight(base); if (!b0 || !bi) process.exit(0);
const grow = () => { let g = base.map.map(r => r.replace(/\$/g, '.').split('')); const pn = R(2), ps = R(2), pe = R(2), pw = R(2);
  for (let i = 0; i < pn; i++) g.unshift(Array(g[0].length).fill('.')); for (let i = 0; i < ps; i++) g.push(Array(g[0].length).fill('.')); return g.map(r => [...Array(pw).fill('.'), ...r, ...Array(pe).fill('.')]); };
function start() { const g = grow(), H = g.length, W = g[0].length; const free = () => { for (let t = 0; t < 80; t++) { const x = R(W), y = R(H); if (g[y][x] === '.') return [x, y]; } return null; };
  for (let c of need) { const f = free(); if (!f) return null; if (c === 'M' && Math.random() < .5) c = 'N'; g[f[1]][f[0]] = c; } return g; }
const KEEP = new Set(['S', 'E', ...need]);
function mutate(g) { const h = g.map(r => r.slice()), H = h.length, W = h[0].length; const k = 1 + R(2);
  for (let i = 0; i < k; i++) { const x = R(W), y = R(H), c = h[y][x]; if (c === 'S' || c === 'E') continue; const r = Math.random();
    if (r < .4) { if (c === '.') h[y][x] = pick(['#', '.', need.includes('2') ? '2' : '#']); else if (c === '#') h[y][x] = '.'; }
    else if (r < .75) { const x2 = R(W), y2 = R(H), d = h[y2][x2]; if (d !== 'S' && d !== 'E') { h[y2][x2] = c; h[y][x] = d; } }      // mover/intercambiar
    else if (r < .9 && c === '.' && need.includes('=')) h[y][x] = '=';
    else if (r < 1 && (c === 'Z' || c === 'V')) { /* la dirección se sortea al construir */ } }
  return h; }
function def(g) { const d = Object.assign({}, base, { map: g.map(r => r.join('')) }); delete d.par; if (mech === 'palanca' || mech === 'espejo') { d.em = []; g.forEach(r => r.forEach(c => { if (c === 'Z') d.em.push(pick(DIRS) + (Math.random() < .7 ? '0' : '2')); })); }
  if (mech === 'viento') { d.fan = []; g.forEach(r => r.forEach(c => { if (c === 'V') d.fan.push(pick(DIRS) + '2'); })); } return d; }
const okPieces = g => { const f = g.flat(); const cnt = c => f.filter(x => x === c).length; for (const c of new Set(need)) if (cnt(c) < need.filter(x => x === c).length && !(c === 'M' && cnt('N') > 0)) return false; return g.length <= 9 && g[0].length <= 8; };
let cur = null, best = null, tries = 0, solved = 0; const t0 = Date.now();
while (Date.now() - t0 < SEC * 1000) {
  tries++; let g = cur ? mutate(cur.g) : start(); if (!g || !okPieces(g)) { if (cur && Math.random() < .3) cur = null; continue; }
  const d = def(g); let L; try { L = parseLevel(d); } catch (e) { continue; } if (L.start < 0 || L.exit < 0) continue; if (typeof core.zapped === 'function' && core.zapped(L, L.init, L.start)) continue;
  const ns = nshort(d, 60000); const f = ns ? ns.count : 1e6; if (!cur) { cur = { g, f }; } else if (f <= cur.f) cur = { g, f }; else if (Math.random() < .02) cur = null;
  if (!ns || ns.count !== 1) continue; solved++;
  if (ns.len < b0.len + 4 || ns.len > Math.max(40, b0.len * 3)) continue; if (auditInst(d).length) continue;
  const ins = insight(d); if (!ins || ins.randomWin > 35 || ins.aha < Math.min(bi.aha, 80)) continue; if (NEUTRAL[mech] && !mechUsed(d, mech, shortest(d).join(''))) continue;
  const v = ns.len + ins.aha / 10; if (!best || v > best.v) best = { d, v, len: ns.len, aha: ins.aha, azar: ins.randomWin, effort: ins.effortRatio };
}
const OUT = process.env.OUTDIR || '/tmp/mv'; fs.mkdirSync(OUT, { recursive: true });
if (best) fs.writeFileSync(OUT + '/' + N + '_' + mech + '.json', JSON.stringify({ base: { len: b0.len, aha: bi.aha }, good: [{ def: best.d, len: best.len, aha: best.aha, azar: best.azar, effort: best.effort }] }));
console.log(N, base.name.padEnd(18), mech.padEnd(11), 'intentos', tries, 'únicas', solved, best ? 'orig ' + b0.len + '→' + best.len + ' pasos, ajá ' + bi.aha + '→' + best.aha : 'nada');
