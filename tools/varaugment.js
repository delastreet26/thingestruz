// variantes mejoradas de un nivel de la torre: añade UNA pieza nueva (o cambia una casilla) y se queda con las que siguen teniendo solución única,
// todas las piezas aportan (auditoría por pieza), y el nivel es más largo/difícil que el original.
//   FLOOR=245 node varaugment.js [segundos]   ->  /tmp/va_<planta>.json
const fs = require('fs'), path = require('path');
const { parseLevel } = require('./core.js');
const { nshort } = require('./genr.js');
const { insight } = require('./insight.js');
const { auditInst } = require('./instaudit.js');
const { audit } = require('./auditlib.js');
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const LEVELS = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const F = +process.env.FLOOR, base = LEVELS[F - 1], SEC = +process.argv[2] || 200;
const hasMag = /@/.test(base.map.join(''));
const PIECES = ['2', 'X', '=', 'I', 'F', '^', '>', 'v', '<'].concat(hasMag ? ['a', 'e'] : []);
const t0 = Date.now();
const b0 = insight(base), n0 = nshort(base, 300000);
const res = [];
console.log('planta', F, base.name, 'base: pasos', n0 && n0.len, 'ajá', b0 && b0.aha, 'esfuerzo', b0 && Math.round(b0.effortRatio));
const tries = [];
for (const ch of PIECES) {
  for (let y = 0; y < base.map.length; y++) {
    for (let x = 0; x < base.map[y].length; x++) {
      const c = base.map[y][x];
      if (c !== '.' && c !== '#') continue;
      tries.push({ ch, x, y });
    }
  }
}
// nueva mecánica en PAREJA: interruptor + compuerta, llave + candado, o dos portales
const cells = []; base.map.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '.' || r[x] === '#') cells.push({ x, y }); });
if (cells.length <= 34) for (const [a, b] of [['o', 'G'], ['C', 'L'], ['P', 'P']]) for (let i = 0; i < cells.length; i++) for (let j = 0; j < cells.length; j++) { if (i === j || (a === b && j < i)) continue; tries.push({ ch: a, x: cells[i].x, y: cells[i].y, ch2: b, x2: cells[j].x, y2: cells[j].y }); }
tries.sort(() => Math.random() - 0.5);
for (const t of tries) {
  if (Date.now() - t0 > SEC * 1000) break;
  const d = JSON.parse(JSON.stringify(base));
  d.map[t.y] = d.map[t.y].slice(0, t.x) + t.ch + d.map[t.y].slice(t.x + 1);
  if (t.ch2) d.map[t.y2] = d.map[t.y2].slice(0, t.x2) + t.ch2 + d.map[t.y2].slice(t.x2 + 1);
  let L; try { L = parseLevel(d); } catch (e) { continue; }
  if (L.start < 0 || L.exit < 0) continue;
  if (typeof zapped === 'function' && zapped(L, L.init, L.start)) continue;
  const ns = nshort(d, 200000);
  if (!ns || ns.count !== 1 || ns.len < n0.len + 2) continue;
  if (audit(d).length) continue;
  if (auditInst(d, undefined, true).filter(s => /NO APORTA/.test(s)).length) continue;
  const ins = insight(d);
  if (!ins || ins.randomWin > 0.4 || ins.aha < Math.min(b0.aha, 80)) continue;
  res.push({ ch: t.ch + (t.ch2 || ''), x: t.x, y: t.y, len: ns.len, aha: ins.aha, traps: ins.trapSteps, effort: ins.effortRatio, azar: ins.randomWin, map: d.map });
  res.sort((a, b) => (b.aha - a.aha) || (b.effort - a.effort));
  fs.writeFileSync('/tmp/va_' + F + '.json', JSON.stringify(res.slice(0, 5)));
}
console.log('planta', F, 'variantes válidas', res.length);
for (const r of res.slice(0, 2)) console.log(r.ch, 'en', r.x + ',' + r.y, '| pasos', r.len, 'ajá', r.aha, 'trampas', r.traps, 'esf x' + Math.round(r.effort), 'azar', r.azar + '%');
