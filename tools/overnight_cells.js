// lista de celdas «planta mecánica segundos» que aún faltan (plantas de un solo piso), de las más pequeñas a las más grandes:  node overnight_cells.js > /tmp/cells.txt
const fs = require('fs'), path = require('path'); const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const L = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]); const V = JSON.parse(html.match(/const VARIANTS=(\{.*?\});\n/)[1]);
const M = ['doble', 'hielo', 'bloque', 'puente', 'balsa', 'llave', 'interruptor', 'palanca', 'viento', 'portal', 'flechas', 'iman', 'espejo'];
const done = new Set(fs.existsSync(path.resolve(__dirname, '../variantes-mec')) ? fs.readdirSync(path.resolve(__dirname, '../variantes-mec')).map(f => f.replace('.json', '').replace('_', ' ')) : []);
const RETRY = +process.env.RETRY_MIN_SZ || 0; const triedFile = RETRY ? 'intentadas2.txt' : 'intentadas.txt';
const tried = new Set(fs.existsSync(path.resolve(__dirname, '../variantes-mec/' + triedFile)) ? fs.readFileSync(path.resolve(__dirname, '../variantes-mec/' + triedFile), 'utf8').split('\n') : []);
const cells = [];
L.forEach((l, i) => { const n = i + 1; if (l.map.some(r => /^-+$/.test(r))) return; const sz = l.map.length * l.map[0].length; const have = (V[l.name] || []).map(x => x.k);
  for (const m of M) { if (have.includes(m) || done.has(n + ' ' + m) || tried.has(n + ' ' + m) || (RETRY && sz < RETRY)) continue; if (m === 'palanca' && l.em) continue; if (m === 'espejo' && l.em) continue; if (m === 'viento' && l.fan) continue;
    cells.push({ n, m, sz, s: sz <= 20 ? 30 : sz <= 30 ? 40 : 55 }); } });
cells.sort((a, b) => a.sz - b.sz || a.n - b.n); console.log(cells.map(c => c.n + ' ' + c.m + ' ' + c.s).join('\n'));
