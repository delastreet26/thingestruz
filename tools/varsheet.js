// hoja de contacto de las variantes de una planta:  N=1 node varsheet.js  -> /tmp/vs_N.png (servidor en 8765)
const { chromium } = require('playwright'); const N = +process.env.N || 1;
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 360, height: 640 } })).newPage();
  await p.goto('http://localhost:8765/index.html?lang=es'); await p.waitForTimeout(600);
  const ks = await p.evaluate(n => varsOf(n - 1).map(v => v.k), N); const shots = [];
  for (const k of ks) { await p.evaluate(([n, k]) => { closeModal(); startVariant(n - 1, k); closeModal(); }, [N, k]); await p.waitForTimeout(450); await p.screenshot({ path: `/tmp/vs_${k}.png`, clip: { x: 0, y: 130, width: 360, height: 360 } }); shots.push(k); }
  await b.close(); require('fs').writeFileSync('/tmp/vs_list.json', JSON.stringify(shots));
})();
