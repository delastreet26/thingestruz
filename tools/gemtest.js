// gemas nuevas: sobre el agua (w) y ocultas en hielo (H): dibujo y cuenta (servidor en 8765)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 })).newPage();
  p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8765/index.html?lang=es'); await p.waitForTimeout(600);
  await p.evaluate(() => { save.creator = true; persist(); TEST = { name: 'gemas', tip: '', map: ['S.b~w~.E', '........', 'S=HX....'.replace('S', '.')] }; TEST_BIOME = 3; startLevel(-1); closeModal(); }); await p.waitForTimeout(500);
  const o = await p.evaluate(() => ({ total: L.gemsTotal, fg: L.fg, fgs: L.fgs }));
  await p.screenshot({ path: '/tmp/gemtest.png', clip: { x: 0, y: 150, width: 360, height: 300 } });
  await p.evaluate(() => { openEditor(); document.querySelector('[data-cat="gemas"], #edCats button') && 0; }); await p.waitForTimeout(300);
  o.herramientas = await p.evaluate(() => ED_TOOLS.filter(t => 'wH$hRg'.includes(t.c)).map(t => t.c + ':' + t.n).join(' | '));
  console.log(JSON.stringify(o), 'errores', errs); await b.close();
})();
