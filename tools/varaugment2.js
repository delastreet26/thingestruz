// variantes de niveles CLÁSICOS con una mecánica nueva (imanes sobre todo): coloca al azar un paquete de piezas nuevas y se queda con las variantes de
// solución única donde TODAS las piezas aportan (auditoría por pieza), más largas que el original.
//   FLOOR=12 node varaugment2.js [segundos]   ->  /tmp/vb_<planta>.json
const fs = require('fs'), path = require('path');
const { parseLevel } = require('./core.js');
const { nshort } = require('./genr.js');
const { insight } = require('./insight.js');
const { auditInst } = require('./instaudit.js');
const { audit } = require('./auditlib.js');
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const LEVELS = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const F = +process.env.FLOOR, base = LEVELS[F - 1], SEC = +process.argv[2] || 150;
const PACKS = [['@', 'a'], ['@', 'e'], ['@', 'a', 'e'], ['@', 'a', 'a'], ['@', 'e', 'e'], ['@', 'a', 'e', 'a'], ['@', '2'], ['@', 'a', 'X'], ['o', 'G'], ['C', 'L'], ['P', 'P'], ['o', 'G', '2'], ['P', 'P', '2']].concat(process.env.MAGONLY ? [] : []);
const free = [];
base.map.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '.' || r[x] === '#') free.push({ x, y }); });
const n0 = nshort(base, 300000), b0 = insight(base);
if (!n0 || !b0) { console.log('planta', F, 'base sin solución analizable'); process.exit(0); }
const res = [], t0 = Date.now(), seen = new Set();
let tries = 0;
while (Date.now() - t0 < SEC * 1000) {
  tries++;
  const pack = PACKS[Math.random() * PACKS.length | 0];
  if (free.length < pack.length) continue;
  const idx = new Set();
  while (idx.size < pack.length) idx.add(Math.random() * free.length | 0);
  const cells = [...idx];
  const d = JSON.parse(JSON.stringify(base));
  pack.forEach((ch, k) => { const c = free[cells[k]]; d.map[c.y] = d.map[c.y].slice(0, c.x) + ch + d.map[c.y].slice(c.x + 1); });
  const key = d.map.join('/');
  if (seen.has(key)) continue;
  seen.add(key);
  let L; try { L = parseLevel(d); } catch (e) { continue; }
  if (L.start < 0 || L.exit < 0) continue;
  if (typeof zapped === 'function' && zapped(L, L.init, L.start)) continue;
  const ns = nshort(d, 200000);
  if (!ns || ns.count !== 1 || ns.len < n0.len + 2) continue;
  if (audit(d).length) continue;
  if (auditInst(d, undefined, true).filter(s => /NO APORTA/.test(s)).length) continue;
  const ins = insight(d);
  if (!ins || ins.randomWin > 0.4 || ins.aha < Math.min(Math.max(b0.aha + 8, 60), 82)) continue;
  res.push({ pack: pack.join(''), len: ns.len, aha: ins.aha, traps: ins.trapSteps, effort: ins.effortRatio, azar: ins.randomWin, map: d.map, n0: n0.len, a0: b0.aha });
  res.sort((a, b) => (b.aha - a.aha) || (b.effort - a.effort));
  fs.writeFileSync('/tmp/vb_' + F + '.json', JSON.stringify(res.slice(0, 5)));
}
console.log('planta', F, base.name, 'base', n0.len + 'p ajá' + b0.aha, '| intentos', tries, 'variantes válidas', res.length);
for (const r of res.slice(0, 2)) console.log(' ', r.pack, '| pasos', r.len, 'ajá', r.aha, 'trampas', r.traps, 'esf x' + Math.round(r.effort), 'azar', r.azar + '%');
