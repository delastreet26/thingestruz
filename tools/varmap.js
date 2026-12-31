// variantes en el mapa: ramas, estados, ficha, desbloqueo con gemas, jugar la solución de una variante y guardado.   (servidor en el puerto 8765)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const c = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 });
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?lang=es');
  await p.waitForTimeout(700);
  const out = {};
  // 1) sin plantas hechas: no hay ramas
  out.sinHechas = await p.evaluate(() => { renderMap(); return document.querySelectorAll('.vsq').length; });
  // 2) con las 6 primeras hechas (la 5 con 2 estrellas)
  await p.evaluate(() => { for (let i = 0; i < 6; i++) save.done[LEVELS[i].name] = { stars: i === 4 ? 2 : 3, best: 12, gems: 0 }; save.vbuy = {}; save.vdone = {}; save.spent = 0; persist(); renderMap(); });
  out.cuadrados = await p.evaluate(() => [...document.querySelectorAll('.vsq')].map(e => e.textContent.replace('🔒', '').replace('★', '') + ':' + e.className.replace('vsq ', '')).join(' '));
  out.ramasPor = await p.evaluate(() => [...document.querySelectorAll('.row')].filter(r => r.querySelector('.vsq')).length);
  // 3) los cuadrados quedan dentro de la pantalla
  out.fuera = await p.evaluate(() => { const t = document.getElementById('towerIn'), R = t.getBoundingClientRect(); return [...document.querySelectorAll('.vsq')].filter(e => e.getBoundingClientRect().right > R.right - 2).length; });
  // 4) el camino de puntitos pasa por el centro de cada botón
  out.camino = await p.evaluate(() => { drawPath(); const pl = document.querySelector('#pathSvg polyline'); const pts = pl.getAttribute('points').split(' ').map(q => q.split(',').map(Number)); const r0 = document.getElementById('towerIn').getBoundingClientRect();
    const nodes = [...document.querySelectorAll('.node')].map(n => { const r = n.getBoundingClientRect(); return [Math.round(r.left + r.width / 2 - r0.left), Math.round(r.top + r.height / 2 - r0.top)]; });
    return pts.every((q, i) => Math.abs(q[0] - nodes[i][0]) <= 1 && Math.abs(q[1] - nodes[i][1]) <= 1) && pts.length === nodes.length; });
  // 5) ficha de una variante de gemas (planta 3, b) con pocas gemas y con gemas
  await p.evaluate(() => { varCard(2, 'b'); });
  out.fichaTexto = await p.evaluate(() => document.getElementById('card').innerText.replace(/\n+/g, ' | '));
  await p.evaluate(() => { closeModal(); });
  await p.evaluate(() => { save.done[LEVELS[3].name] = { stars: 3, best: 10, gems: 9 }; persist(); });
  out.gemas = await p.evaluate(() => gemWallet());
  await p.evaluate(() => { varCard(2, 'b'); });
  out.botonesConGemas = await p.evaluate(() => [...document.querySelectorAll('#card [data-a]')].map(x => x.textContent).join(','));
  await p.click('#card [data-a="buy"]');
  await p.waitForTimeout(400);
  out.tras = await p.evaluate(() => ({ gastadas: save.spent, comprada: !!save.vbuy['Huecos|b'], botones: [...document.querySelectorAll('#card [data-a]')].map(x => x.textContent).join(',') }));
  // 6) jugar la solución de la variante 3b y comprobar que se guarda
  await p.click('#card [data-a="play"]');
  await p.waitForTimeout(800);
  const sol = await p.evaluate(() => VP && VP.sol);
  out.enJuego = await p.evaluate(() => ({ vp: !!VP, badge: document.getElementById('badge').textContent, lbl: document.getElementById('biomeLbl').textContent }));
  const K = { U: 'ArrowUp', R: 'ArrowRight', D: 'ArrowDown', L: 'ArrowLeft' };
  for (const ch of sol) { await p.waitForFunction(() => !anim && !falling && document.getElementById('modal').hidden, null, { timeout: 12000 }).catch(() => {}); await p.keyboard.press(K[ch]); await p.waitForTimeout(150); }
  await p.waitForTimeout(1500);
  out.victoria = await p.evaluate(() => ({ modal: !document.getElementById('modal').hidden, texto: document.getElementById('card').innerText.split('\n')[0], guardado: JSON.stringify(save.vdone) }));
  await p.evaluate(() => { closeModal(); show('map'); renderMap(); });
  out.estadoTras = await p.evaluate(() => [...document.querySelectorAll('.vsq')].filter(e => e.getAttribute('aria-label').includes('-3')).map(e => e.textContent.replace('🔒', '').replace('★', '') + ':' + e.className.replace('vsq ', '')).join(' '));
  // 7) código de guardado con variantes (exportar e importar)
  out.guardadoCodigo = await p.evaluate(async () => { const code = await exportSave(); const antes = JSON.stringify(save.vdone); save.vdone = {}; save.vbuy = {}; await importSave(code); return { ok: JSON.stringify(save.vdone) === antes, vbuy: JSON.stringify(save.vbuy) }; });
  // capturas
  await p.evaluate(() => { for (let i = 6; i < 9; i++) save.done[LEVELS[i].name] = { stars: 3, best: 12, gems: 0 }; persist(); renderMap(); const rows = [...document.querySelectorAll('#towerIn .row')]; rows[5].scrollIntoView({ block: 'center' }); });
  await p.waitForTimeout(500);
  await p.screenshot({ path: '/tmp/varmap_mapa.png' });
  await p.evaluate(() => { document.getElementById('tower').scrollLeft = 999; });
  await p.waitForTimeout(300);
  await p.screenshot({ path: '/tmp/varmap_mapa_der.png' });
  await p.evaluate(() => { document.getElementById('tower').scrollLeft = 0; });
  await p.evaluate(() => { varCard(7, 'b'); });
  await p.waitForTimeout(300);
  await p.screenshot({ path: '/tmp/varmap_ficha.png' });
  console.log(JSON.stringify(out, null, 1));
  console.log('errores', errs);
  await b.close();
})();
