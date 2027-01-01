// quita de VARIANTS (index.html) las variantes con mecánica que no usan su mecánica (ver mechaudit.js)
const fs = require('fs'), path = require('path'); const { mechUsed, NEUTRAL } = require('./mechaudit.js');
const p = path.resolve(__dirname, '../index.html'); let html = fs.readFileSync(p, 'utf8'); const LEVELS = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const V = JSON.parse(html.match(/const VARIANTS=(\{.*?\});\n/)[1]); const out = []; let kept = 0;
for (const nm of Object.keys(V)) { const base = LEVELS.find(l => l.name === nm);
  V[nm] = V[nm].filter(v => { if (!NEUTRAL[v.k]) return true; const d = Object.assign({}, base, { map: v.map }); if (v.em) d.em = v.em; if (v.fan) d.fan = v.fan; const ok = mechUsed(d, v.k, v.sol); if (ok) kept++; else out.push(nm + '|' + v.k); return ok; });
  if (!V[nm].length) delete V[nm]; }
html = html.replace(/const VARIANTS=\{.*?\};\n/, () => 'const VARIANTS=' + JSON.stringify(V) + ';\n'); fs.writeFileSync(p, html);
console.log('se quedan', kept, 'con mecánica; quitadas', out.length + ':', out.join(', '));
