// aplica a VARIANTS un nivel editado por el dueño (texto de «📋 Copiar texto»; el nombre es «Planta · mecánica»):
//   node applyedit.js '<json>' [--force]
const fs = require('fs'), path = require('path'); const { parseLevel } = require('./core.js'); const { nshort } = require('./genr.js'); const { shortest, insight } = require('./insight.js'); const { mechUsed, NEUTRAL } = require('./mechaudit.js'); const { auditInst } = require('./instaudit.js');
const p = path.resolve(__dirname, '../index.html'); let html = fs.readFileSync(p, 'utf8'); const LEVELS = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]); const V = JSON.parse(html.match(/const VARIANTS=(\{.*?\});\n/)[1]);
const d = JSON.parse(process.argv[2]); const m = (d.src && d.src.k) ? [0, d.src.planta, d.src.k] : String(d.name).match(/^(.+?) · (.+)$/); if (!m) { console.log('el nombre debe ser «Planta · variante»'); process.exit(1); }
let [, bn, k] = m; if (d.src && d.src.planta && d.src.k) { bn = d.src.planta; k = d.src.k; }
 const base = LEVELS.find(l => l.name === bn); if (!base) { console.log('no encuentro la planta', bn); process.exit(1); }
let isNew = false; if (!(V[bn] || []).some(v => v.k === k)) { if (!NEUTRAL[k] && !'bcm'.includes(k)) { console.log('variante desconocida', bn, k); process.exit(1); } (V[bn] = V[bn] || []).push({ k, id: (LEVELS.indexOf(base) + 1) + k, map: [], sol: '' }); isNew = true; }
const def = Object.assign({}, base, { map: d.map }); delete def.par; delete def.name; def.name = bn; if (d.em) def.em = d.em; else delete def.em; if (d.fan) def.fan = d.fan; else delete def.fan; if (d.lever) def.lever = d.lever;
const L = parseLevel(def), ns = nshort(def, 200000), rep = [];
rep.push('pasos ' + (ns && ns.len), ns && ns.count === 1 ? 'solución ÚNICA' : 'caminos mínimos: ' + (ns && ns.count), 'gemas ' + L.gemsTotal);
const sol = ns ? shortest(def).join('') : ''; const ins = insight(def); rep.push('ajá ' + (ins && ins.aha), 'azar ' + (ins && ins.randomWin) + '%');
const usa = NEUTRAL[k] ? mechUsed(def, k, sol) : true; rep.push(usa ? 'usa su mecánica' : 'NO USA su mecánica'); const sin = ns && ns.count === 1 ? auditInst(def) : []; rep.push('piezas sin aportar: ' + (sin.join(' ') || '—'));
console.log(bn + ' · ' + k + (isNew ? ' (NUEVA)' : '') + ': ' + rep.join(' | '));
if (!ns || (!process.argv.includes('--force') && (ns.count !== 1 || !usa))) { console.log('NO aplicado (usa --force para forzar)'); process.exit(2); }
const e = V[bn].find(v => v.k === k); e.map = def.map; e.sol = sol; if (def.em) e.em = def.em; else delete e.em; if (def.fan) e.fan = def.fan; else delete e.fan; e.edit = 1;
html = html.replace(/const VARIANTS=\{.*?\};\n/, () => 'const VARIANTS=' + JSON.stringify(V) + ';\n'); fs.writeFileSync(p, html); console.log('aplicado: solución', sol.length, 'pasos');
