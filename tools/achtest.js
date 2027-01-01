// logros: sello por mecánica, aviso al ganar y ventana de logros (servidor en 8765)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 })).newPage();
  p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8765/index.html?lang=es'); await p.waitForTimeout(600);
  const o = {};
  o.lista = await p.evaluate(() => achList().length);
  o.antes = await p.evaluate(() => (save.ach || []).length);
  await p.evaluate(() => { save.vdone = { 'Primer paso|hielo': { stars: 3, best: 9 }, 'Rodeo|hielo': { stars: 3, best: 9 }, 'Huecos|hielo': { stars: 2, best: 9 } }; persist(); achCheck(); });
  await p.waitForTimeout(1800); o.toast = await p.evaluate(() => document.getElementById('toast').textContent); o.ganados = await p.evaluate(() => save.ach);
  await p.evaluate(() => document.getElementById('bAch').click()); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/ach.png' });
  o.ingles = await p.evaluate(() => 1);
  console.log(JSON.stringify(o), 'errores', errs); await b.close();
})();
