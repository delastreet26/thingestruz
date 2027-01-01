// elige, de las variantes generadas (variantes/planta-NNN.json), la mejor de cada tipo para meterla en la torre: solución única,
// todas las piezas aportan (auditoría por pieza), no empieza en un rayo y la solución guardada se juega con el motor.
//   node pickvars.js A B  ->  /tmp/picked.json  { "<nombre>": [ {k,id,map,sol} ] }
const fs = require('fs'), path = require('path');
const { parseLevel, tryMove } = require('./core.js');
const { auditInst } = require('./instaudit.js');
const { nshort } = require('./genr.js');
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const LEVELS = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const A = +process.argv[2] || 221, B = +process.argv[3] || 295, out = {}; let tot = 0;
const HAVE = JSON.parse(html.match(/const VARIANTS=(\{.*?\});\n/)[1]); // solo se completan los tipos que aún faltan
function plays(def, sol) { const L = parseLevel(def); let s = L.init; for (const ch of sol) { const r = tryMove(L, s, +ch); if (!r || r.s.dead) return false; s = r.s; if (s.win) return true; } return !!s.win; }
for (let n = A; n <= B; n++) {
  const f = path.resolve(__dirname, '../variantes/planta-' + String(n).padStart(3, '0') + '.json'); if (!fs.existsSync(f)) continue;
  const d = JSON.parse(fs.readFileSync(f, 'utf8')), base = LEVELS[n - 1], res = [];
  for (const k of ['b', 'c', 'm']) {
    if ((HAVE[base.name] || []).some(q => q.k === k)) continue;
    const cands = (d[k] || []).filter(v => !v.bad).sort((p, q) => q.aha - p.aha || q.effort - p.effort).slice(0, 6);
    for (const v of cands) {
      const def = Object.assign({}, base, { map: v.map });
      let ok = false; try { const ns = nshort(def, 60000); ok = ns && ns.count === 1 && plays(def, v.sol) && auditInst(def).length === 0; } catch (e) { ok = false; }
      if (ok) { (out[base.name] = out[base.name] || []).push({ k, id: n + k, map: v.map, sol: v.sol, len: v.len, aha: v.aha }); tot++; break; }
    }
  }
}
fs.writeFileSync(process.env.OUT || '/tmp/picked.json', JSON.stringify(out));
console.log('plantas con variantes:', Object.keys(out).length, 'variantes:', tot);
for (const [nm, vs] of Object.entries(out)) console.log(nm, vs.map(v => v.k + '(' + v.len + ')').join(' '));
