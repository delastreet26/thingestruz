// celdas para climbvar.js: pasada por mecánica (para cubrir primero todas las plantas), solo plantas de un piso y tamaño ≤ 8×7:  node climb_cells.js > /tmp/cells3.txt
const fs = require('fs'), path = require('path'); const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const L = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]); const V = JSON.parse(html.match(/const VARIANTS=(\{.*?\});\n/)[1]);
const dir = path.resolve(__dirname, '../variantes-mec'); const files = new Set(fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5).replace('_', ' ')));
const tf = path.join(dir, 'intentadas3.txt'); const tried = new Set(fs.existsSync(tf) ? fs.readFileSync(tf, 'utf8').split('\n') : []);
const ORDER = ['hielo', 'interruptor', 'llave', 'portal', 'puente', 'bloque', 'balsa', 'iman', 'doble', 'flechas', 'viento', 'palanca', 'espejo']; const out = [];
for (const m of ORDER) for (let i = 0; i < L.length; i++) { const l = L[i], n = i + 1; if (l.map.some(r => /^-+$/.test(r)) || l.map.length > 8 || l.map[0].length > 7) continue;
  if ((V[l.name] || []).some(v => v.k === m) || files.has(n + ' ' + m) || tried.has(n + ' ' + m)) continue; if ((m === 'palanca' || m === 'espejo') && l.em) continue; if (m === 'viento' && l.fan) continue; out.push(n + ' ' + m + ' 60'); }
console.log(out.join('\n'));
