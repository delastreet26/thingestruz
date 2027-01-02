// 👀 reproduce sola la solución de una variante y de una planta; ticks de revisión en el mapa (servidor en 8765)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 })).newPage();
  p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8765/index.html?lang=es'); await p.waitForTimeout(600); const o = {};
  await p.evaluate(() => { save.creator = true; save.vrev = { 'Primer paso|interruptor': 'fix', 'Primer paso|iman': 'del' }; persist(); startVariant(0, 'puente'); closeModal(); }); await p.waitForTimeout(400);
  o.botones = await p.evaluate(() => ({ watch: !document.getElementById('bWatch').hidden, clase: document.querySelector('.ctrls').className }));
  await p.screenshot({ path: '/tmp/watch_bar.png' });
  await p.click('#bWatch'); await p.waitForFunction(() => document.getElementById('modal').hidden === false, null, { timeout: 60000 }).catch(() => {});
  o.victoria = await p.evaluate(() => document.getElementById('card').innerText.split('\n')[0]);
  await p.evaluate(() => { closeModal(); startLevel(0); closeModal(); playing = true; }); await p.waitForTimeout(300); await p.click('#bWatch');
  await p.waitForFunction(() => document.getElementById('modal').hidden === false, null, { timeout: 60000 }).catch(() => {});
  o.plantaNormal = await p.evaluate(() => document.getElementById('card').innerText.split('\n')[0]);
  await p.evaluate(() => { closeModal(); show('map'); renderMap(); setTimeout(() => { document.querySelectorAll('#towerIn .row')[0].scrollIntoView({ block: 'center' }); document.getElementById('tower').scrollLeft = 120; }, 200); }); await p.waitForTimeout(800);
  await p.screenshot({ path: '/tmp/watch_map.png' });
  o.ticks = await p.evaluate(() => [...document.querySelectorAll('.vsq .rv')].map(e => e.className.replace('rv ', '') + ':' + e.textContent).join(' '));
  console.log(JSON.stringify(o), 'errores', errs); await b.close();
})();
