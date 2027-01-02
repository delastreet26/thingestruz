// modo creador: todas las variantes visibles y abiertas, y «Siguiente ▶» pasa a la siguiente variante de la torre (servidor en 8765)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 })).newPage();
  p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8765/index.html?lang=es'); await p.waitForTimeout(600); const o = {};
  o.usuario = await p.evaluate(() => { save.creator = false; save.done = {}; persist(); renderMap(); return document.querySelectorAll('.vsq').length; });
  o.creador = await p.evaluate(() => { save.creator = true; persist(); renderMap(); const q = [...document.querySelectorAll('.vsq')]; return { cuadrados: q.length, bloqueados: q.filter(e => e.classList.contains('lock')).length }; });
  o.ancho = await p.evaluate(() => document.getElementById('towerIn').scrollWidth);
  await p.evaluate(() => { startVariant(0, 'hielo'); closeModal(); }); await p.waitForTimeout(300);
  o.enJuego = await p.evaluate(() => VP.k + '@' + VP.i);
  await p.evaluate(() => { varPlayWin(); }); await p.waitForTimeout(300);
  await p.click('.revRow .rvNext'); await p.waitForTimeout(500);
  o.siguiente = await p.evaluate(() => VP ? VP.k + '@' + VP.i : null);
  o.orden = await p.evaluate(() => JSON.stringify(nextVariantAfter(0, 'hielo')));
  o.final = await p.evaluate(() => { const last = LEVELS.length - 1; const v = varsOf(last); return JSON.stringify(nextVariantAfter(last, v[v.length - 1].k)); });
  console.log(JSON.stringify(o), 'errores', errs); await b.close();
})();
