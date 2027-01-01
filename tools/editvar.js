// botón ✏️ Editar al probar una planta/variante (modo creador): abre el Taller con ese nivel y «Copiar texto» da el JSON (servidor en 8765)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; const ctx = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, permissions: ['clipboard-read', 'clipboard-write'] }); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8765/index.html?lang=es'); await p.waitForTimeout(600);
  const o = {};
  await p.evaluate(() => { save.creator = false; persist(); startVariant(0, 'hielo'); }); await p.waitForTimeout(400);
  o.ocultoSinCreador = await p.evaluate(() => document.getElementById('bEditLv').hidden);
  await p.evaluate(() => { save.creator = true; persist(); startVariant(0, 'hielo'); }); await p.waitForTimeout(500);
  o.visibleCreador = await p.evaluate(() => !document.getElementById('bEditLv').hidden);
  await p.screenshot({ path: '/tmp/editvar_juego.png' });
  await p.click('#bEditLv'); await p.waitForTimeout(500);
  o.taller = await p.evaluate(() => !document.getElementById('editScreen').hidden);
  await p.screenshot({ path: '/tmp/editvar_taller.png' });
  await p.evaluate(() => { document.getElementById('edCopy').click(); }); await p.waitForTimeout(400);
  const txt = await p.evaluate(() => navigator.clipboard.readText().catch(() => '')); let j = null; try { j = JSON.parse(txt); } catch (e) {}
  o.texto = j && { src: j.src, name: j.name, filas: j.map.length, em: !!j.em, fan: !!j.fan };
  await p.evaluate(() => { openEditor && 0; }); // planta normal
  await p.evaluate(() => { show('map'); startLevel(5); closeModal(); playing = true; }); await p.waitForTimeout(400); await p.click('#bEditLv'); await p.waitForTimeout(400);
  o.plantaNormal = await p.evaluate(() => ED && ED.name);
  console.log(JSON.stringify(o), 'errores', errs); await b.close();
})();
