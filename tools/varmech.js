// variantes con mecánica en el mapa: se ven tras superar la planta que introduce la mecánica; captura del mapa y de una ficha
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 })).newPage();
  p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8765/index.html?lang=es'); await p.waitForTimeout(600);
  const o = {};
  o.antes = await p.evaluate(() => { for (let i = 0; i < 3; i++) save.done[LEVELS[i].name] = { stars: 3, best: 9, gems: 0 }; persist(); renderMap(); return [...document.querySelectorAll('.vsq')].length; });
  o.conHielo = await p.evaluate(() => { for (let i = 0; i < 12; i++) save.done[LEVELS[i].name] = { stars: 3, best: 9, gems: 0 }; persist(); renderMap(); return [...document.querySelectorAll('.vsq')].map(e => e.textContent.replace(/[🔒★]/g, '')).join(' '); });
  o.ancho = await p.evaluate(() => document.getElementById('towerIn').scrollWidth);
  await p.evaluate(() => { const rows = [...document.querySelectorAll('#towerIn .row')]; rows[3].scrollIntoView({ block: 'center' }); document.getElementById('tower').scrollLeft = 260; });
  await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/varmech_mapa.png' });
  await p.evaluate(() => varCard(0, 'hielo')); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/varmech_ficha.png' });
  // jugar la variante de palanca y rayo de la planta 1 (lleva em) con el teclado
  await p.evaluate(() => { closeModal(); save.done[LEVELS[0].name] = { stars: 3, best: 6, gems: 0 }; persist(); startVariant(0, 'viento'); }); await p.waitForTimeout(500);
  const sol = await p.evaluate(() => VP.sol); const K = { U: 'ArrowUp', R: 'ArrowRight', D: 'ArrowDown', L: 'ArrowLeft' };
  for (const ch of sol) { await p.waitForFunction(() => !anim && !falling && document.getElementById('modal').hidden, null, { timeout: 12000 }).catch(() => {}); await p.keyboard.press(K[ch]); await p.waitForTimeout(150); }
  await p.waitForTimeout(1500);
  o.victoria = await p.evaluate(() => document.getElementById('card').innerText.split('\n')[0]);
  console.log(JSON.stringify(o, null, 1), 'errores', errs); await b.close();
})();
