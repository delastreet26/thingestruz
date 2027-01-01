// ¿la variante USA de verdad su mecánica? Se «neutralizan» TODAS las piezas de esa mecánica a la vez (portales, llave y cerradura…) y se compara la solución:
// si la solución única sigue siendo la misma, la mecánica no hacía falta.  (La auditoría pieza a pieza no lo detectaba: quitaba una sola pieza de cada pareja.)
//   node mechaudit.js            -> revisa las variantes con mecánica de index.html   ·   require('./mechaudit').mechUsed(def, 'portal')
const fs = require('fs'), path = require('path'); const { sol } = require('./auditlib.js');
const NEUTRAL = { portal: { P: '#' }, hielo: { '=': '.' }, interruptor: { o: '.', G: '.' }, llave: { C: '.', L: '.' }, bloque: { I: '.', F: '.' }, puente: { I: '.', '~': '.' }, balsa: { b: '.', '~': '.' },
  flechas: { '>': '.', '<': '.', '^': '.', v: '.' }, doble: { '2': '.' }, pilar: { X: '.' }, viento: { V: '#' }, palanca: { K: '#', Z: '#' }, espejo: { K: '#', Z: '#', M: '#', N: '#' }, iman: { '@': '#', a: '.', e: '.' } };
function neutral(def, mech) { const d = JSON.parse(JSON.stringify(def)), m = NEUTRAL[mech]; d.map = d.map.map(r => r.split('').map(c => m[c] || c).join(''));
  if (mech === 'viento') delete d.fan; if (mech === 'palanca' || mech === 'espejo') { delete d.em; delete d.lever; } return d; }
// imanes: al menos un vuelo de 2 o más casillas (si solo te quedas pegado al imán no se ve ningún efecto de atracción/repulsión)
function flightsOK(def, solDigits) { const { parseLevel, tryMove } = require('./core.js'); const L = parseLevel(def); const W = L.w || L.W || def.map[0].length; let s = L.init, far = 0;
  for (const ch of solDigits) { const r = tryMove(L, s, +ch); if (!r) return false; for (const e of r.ev) if (e.k === 'carry' && e.mag) { const a = e.from, b = e.to; if (Math.abs((a % W) - (b % W)) + Math.abs(((a / W) | 0) - ((b / W) | 0)) >= 2) far++; } s = r.s; }
  return far >= 1; }
function mechUsed(def, mech, solDigits) { const base = sol(def); if (base === null) return false; const n = sol(neutral(def, mech)); if (n === base) return false; if (mech === 'iman' && solDigits && !flightsOK(def, solDigits)) return false; return true; }
module.exports = { mechUsed, neutral, NEUTRAL, flightsOK };
if (require.main === module) {
  const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8'); const LEVELS = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
  const V = JSON.parse(html.match(/const VARIANTS=(\{.*?\});\n/)[1]); const bad = [], byM = {}; let n = 0;
  for (const [nm, vs] of Object.entries(V)) { const base = LEVELS.find(l => l.name === nm); for (const v of vs) { if (!NEUTRAL[v.k]) continue; n++;
    const d = Object.assign({}, base, { map: v.map }); if (v.em) d.em = v.em; if (v.fan) d.fan = v.fan; if (!mechUsed(d, v.k, v.sol)) { bad.push(nm + '|' + v.k); byM[v.k] = (byM[v.k] || 0) + 1; } } }
  console.log('variantes con mecánica revisadas:', n, ' que NO usan su mecánica:', bad.length, JSON.stringify(byM)); fs.writeFileSync('/tmp/mech_bad.json', JSON.stringify(bad)); if (process.argv.includes('--show')) console.log(bad.join('\n'));
}
