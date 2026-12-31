// probador de niveles: informe de calidad de un rango de plantas de la torre.   node probar.js A B [--json]
// por planta: pasos, ajá, trampas, esfuerzo, azar, piezas que no aportan (estricto) y piezas débiles, palanca cerca del inicio, inicio zapeado, tamaño de casilla en el móvil,
// y un veredicto con lo que habría que mejorar. Al final: ¿sube la dificultad dentro de cada zona?
const fs = require('fs'), path = require('path');
const { parseLevel } = require('./core.js');
const { nshort } = require('./genr.js');
const { insight } = require('./insight.js');
const { auditInst } = require('./instaudit.js');
const { audit } = require('./auditlib.js');
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const LEVELS = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const A = +process.argv[2] || 1, B = +process.argv[3] || LEVELS.length, asJson = process.argv.includes('--json');
const tilePx = (w, h) => { const dpr = 3, W = 358 * dpr, H = 586 * dpr, pad = 4 * dpr; const s = Math.min((W - pad * 2) / (w * 16 + 8), (H - pad * 2) / (h * 16 + 14)); return Math.round((s >= 2 ? Math.floor(s * 4) / 4 : s) * 16 / dpr); };
const rows = [];
for (let i = A - 1; i < B; i++) {
  const d = LEVELS[i], r = { f: i + 1, name: d.name, flags: [], notes: [] };
  let L; try { L = parseLevel(d); } catch (e) { r.flags.push('NO SE PUEDE CARGAR'); rows.push(r); continue; }
  const w = Math.max(...d.map.map(x => x.length)), h = d.map.length; r.size = w + 'x' + h; r.px = tilePx(w, h);
  if (typeof zapped === 'function' && zapped(L, L.init, L.start)) r.flags.push('EMPIEZA DENTRO DE UN RAYO');
  const ns = nshort(d, 300000);
  if (!ns) { r.flags.push('SIN SOLUCIÓN'); rows.push(r); continue; }
  r.len = ns.len; r.count = ns.count; if (ns.count !== 1) r.flags.push('VARIOS CAMINOS MÍNIMOS (' + ns.count + ')');
  const ins = insight(d); if (ins) { r.aha = ins.aha; r.traps = ins.trapSteps; r.effort = Math.round(ins.effortRatio); r.azar = ins.randomWin; }
  const bad = ns.count === 1 ? auditInst(d, undefined, true).concat(audit(d)) : [];
  const useless = bad.filter(x => /NO APORTA|^rayo|^ventilador|^palanca/.test(x)), weak = bad.filter(x => /débil/.test(x));
  if (useless.length) r.flags.push('PIEZA QUE NO APORTA: ' + useless.join(' '));
  if (weak.length) r.notes.push('piezas débiles: ' + weak.join(' '));
  // palanca pegada al inicio
  let S = null; const K = []; d.map.forEach((row, y) => { for (let x = 0; x < row.length; x++) { if (row[x] === 'S') S = [x, y]; if (row[x] === 'K') K.push([x, y]); } });
  if (S && K.length) { const dist = Math.min(...K.map(k => Math.abs(k[0] - S[0]) + Math.abs(k[1] - S[1]))); if (dist <= 2) r.flags.push('PALANCA A ' + dist + ' CASILLAS DEL INICIO'); }
  if (r.aha !== undefined) {
    if (r.effort < 10 && r.aha < 75) r.flags.push('FÁCIL (esfuerzo ×' + r.effort + ', ajá ' + r.aha + ')');
    if (r.traps < 7) r.flags.push('POCAS TRAMPAS (' + r.traps + ')');
    if (r.azar > 0.6) r.flags.push('SE ACIERTA AL AZAR (' + r.azar + '%)');
  }
  if (r.px < 30) r.flags.push('CASILLA PEQUEÑA (' + r.px + ' px)');
  rows.push(r);
}
if (asJson) { console.log(JSON.stringify(rows)); process.exit(0); }
let bien = 0;
for (const r of rows) {
  if (!r.flags.length) bien++;
  console.log(('-' + r.f).padEnd(5), r.name.padEnd(30), (r.size || '').padEnd(5), 'pasos', String(r.len || '?').padStart(2), 'ajá', String(r.aha === undefined ? '?' : r.aha).padStart(2), 'tr', String(r.traps === undefined ? '?' : r.traps).padStart(2), 'esf ×' + String(r.effort === undefined ? '?' : r.effort).padEnd(4), r.flags.length ? '⚠ ' + r.flags.join(' | ') : '✓');
  if (r.notes.length) console.log('      ·', r.notes.join('; '));
}
console.log('\nPlantas revisadas:', rows.length, '| sin ningún aviso:', bien, '| con avisos:', rows.length - bien);
// ¿sube la dificultad dentro de cada zona (de 10 en 10)? compara el esfuerzo medio de la primera y la segunda mitad
const zones = {}; rows.forEach(r => { if (r.effort === undefined) return; const z = Math.floor((r.f - 1) / 10); (zones[z] = zones[z] || []).push(r); });
for (const z of Object.keys(zones)) { const a = zones[z]; if (a.length < 6) continue; const m = a.length >> 1; const avg = x => x.reduce((s, q) => s + Math.log10(q.effort + 1), 0) / x.length;
  const f = avg(a.slice(0, m)), g = avg(a.slice(m)); if (g < f) console.log('Zona', z, ': la segunda mitad es MÁS FÁCIL que la primera (esfuerzo log ' + g.toFixed(2) + ' < ' + f.toFixed(2) + '): reordenar o endurecer el final.'); }
