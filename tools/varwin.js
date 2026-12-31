// pantalla de victoria de una variante (c de la planta -9 con las 3 estrellas) y mapa con estrellas
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 })).newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?lang=es'); await p.waitForTimeout(600);
  await p.evaluate(() => { for (let i = 0; i < 9; i++) save.done[LEVELS[i].name] = { stars: 3, best: 12, gems: 0 }; save.vdone = {}; save.vbuy = {}; persist(); startVariant(2, 'c'); });
  await p.waitForTimeout(700);
  const sol = await p.evaluate(() => VP.sol); const K = { U: 'ArrowUp', R: 'ArrowRight', D: 'ArrowDown', L: 'ArrowLeft' };
  for (const ch of sol) { await p.waitForFunction(() => !anim && !falling, null, { timeout: 12000 }).catch(() => {}); await p.keyboard.press(K[ch]); await p.waitForTimeout(150); }
  await p.waitForTimeout(1600);
  console.log(await p.evaluate(() => JSON.stringify({ vdone: save.vdone, card: document.getElementById('card').innerText.replace(/\n+/g, ' | ') })));
  await p.screenshot({ path: '/tmp/varwin_modal.png' });
  await p.evaluate(() => { closeModal(); show('map'); renderMap(); document.querySelectorAll('#towerIn .row')[2].scrollIntoView({ block: 'center' }); document.getElementById('tower').scrollLeft = 999; });
  await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/varwin_map.png' });
  console.log('errores', errs); await b.close();
})();
