// mete en VARIANTS (index.html) las mejores variantes con mecánica de /tmp/mv: hasta MAX mecánicas por planta, ordenadas por «ajá»
//   MAX=6 node mergemech.js
const fs = require('fs'), path = require('path');
const { shortest } = require('./insight.js'); const { mechUsed, NEUTRAL } = require('./mechaudit.js');
const p = path.resolve(__dirname, '../index.html'); let html = fs.readFileSync(p, 'utf8');
const LEVELS = eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const V = JSON.parse(html.match(/const VARIANTS=(\{.*?\});\n/)[1]); const MAX = +process.env.MAX || 6; let add = 0;
const by = {};
for (const f of fs.readdirSync(process.env.MVDIR || '/tmp/mv').filter(f => f.endsWith('.json') && !(process.env.SKIP || '').split(',').some(s => s && f.endsWith('_' + s + '.json')))) { const [n, m] = f.slice(0, -5).split('_'); const d = JSON.parse(fs.readFileSync((process.env.MVDIR || '/tmp/mv') + '/' + f, 'utf8')); (by[n] = by[n] || []).push({ m, c: d.good[0] }); }
for (const n of Object.keys(by)) {
  const base = LEVELS[n - 1]; const list = by[n].sort((a, b) => b.c.aha - a.c.aha).slice(0, MAX);
  for (const { m, c } of list) {
    if ((V[base.name] || []).some(q => q.k === m)) continue;
    const sol = shortest(c.def).join(''); if (NEUTRAL[m] && !mechUsed(c.def, m, sol)) { console.log('descartada (no usa su mecánica):', n, m); continue; } const e = { k: m, id: n + m, map: c.def.map, sol }; if (c.def.em) e.em = c.def.em; if (c.def.fan) e.fan = c.def.fan;
    (V[base.name] = V[base.name] || []).push(e); add++;
  }
}
html = html.replace(/const VARIANTS=\{.*?\};\n/, () => 'const VARIANTS=' + JSON.stringify(V) + ';\n'); fs.writeFileSync(p, html);
console.log('añadidas', add, 'variantes; plantas con variantes:', Object.keys(V).length);
