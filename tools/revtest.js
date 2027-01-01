// marcas de revisión de variantes (modo creador): ficha, pantalla de victoria y copia desde Info (servidor en 8765)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; const p = await (await (b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, permissions: ['clipboard-read', 'clipboard-write'] }))).newPage();
  p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8765/index.html?lang=es'); await p.waitForTimeout(600); const o = {};
  await p.evaluate(() => { save.creator = false; save.vrev = {}; for (let i = 0; i < 8; i++) save.done[LEVELS[i].name] = { stars: 3, best: 9, gems: 0 }; persist(); varCard(0, 'hielo'); }); await p.waitForTimeout(200);
  o.sinCreador = await p.evaluate(() => !!document.querySelector('.revRow'));
  await p.evaluate(() => { closeModal(); save.creator = true; persist(); varCard(0, 'hielo'); }); await p.waitForTimeout(200);
  o.conCreador = await p.evaluate(() => !!document.querySelector('.revRow'));
  await p.click('.revRow button[data-r="fix"]'); o.marca = await p.evaluate(() => JSON.stringify(save.vrev));
  await p.click('.revRow button[data-r="fix"]'); o.quitaMarca = await p.evaluate(() => JSON.stringify(save.vrev));
  await p.click('.revRow button[data-r="del"]');
  await p.evaluate(() => { closeModal(); document.getElementById('bInfo').click(); }); await p.waitForTimeout(200); await p.click('#revCopy'); await p.waitForTimeout(200);
  o.copiado = await p.evaluate(() => navigator.clipboard.readText());
  console.log(JSON.stringify(o), 'errores', errs); await b.close();
})();
