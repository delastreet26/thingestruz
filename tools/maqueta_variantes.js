// maqueta (NO toca el juego): dibuja sobre el mapa real las chapitas de variantes b, c, m junto a cada planta y una ficha con lo que pide cada una para desbloquearse.
//   node maqueta_variantes.js   ->  /tmp/maq_mapa.png, /tmp/maq_ficha.png, /tmp/maq_sheet.png   (servidor en el puerto 8765)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 });
  const p = await c.newPage();
  await p.goto('http://localhost:8765/index.html?lang=es');
  await p.waitForTimeout(800);
  await p.evaluate(() => {
    // primeras 6 plantas hechas, la 7 en curso
    for (let i = 0; i < 6; i++) { save.done[LEVELS[i].name] = { stars: i === 4 ? 2 : 3, steps: 12, gems: 0 }; }
    persist(); renderMap();
  });
  await p.waitForTimeout(500);
  await p.evaluate(() => {
    const css = document.createElement('style');
    css.textContent = `
      .vchips{position:absolute;top:2px;display:flex;flex-direction:column;gap:3px;z-index:3}
      .vchip{width:26px;height:22px;border-radius:7px;border:2px solid #0b0817;font-family:var(--pix);font-size:11px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 #0b0817;position:relative}
      .vchip.lock{background:#2a2540;color:#8d86b3}
      .vchip.open{background:#ffd75e;color:#1b0d06}
      .vchip.done{background:#5ef2c5;color:#0b2a22}
      .vchip small{position:absolute;right:-5px;bottom:-6px;font-size:9px}
      .vchip.m{outline:0}
      .legend{position:fixed;left:8px;right:8px;bottom:8px;z-index:20;background:#1d1636;border:3px solid #0b0817;border-radius:12px;padding:8px 10px;font-size:12px;color:#d9d3f0;line-height:1.5}
      .legend b{color:#ffd75e}
      .card{position:fixed;left:10px;right:10px;top:70px;z-index:30;background:#1d1636;border:4px solid #0b0817;border-radius:14px;padding:12px;color:#fff;box-shadow:0 6px 0 #0b0817}
      .card h3{margin:0 0 2px;font-family:var(--pix);font-size:13px;color:#ffd75e;font-weight:400}
      .card .sub{font-size:12px;color:#9a93bd;margin-bottom:8px}
      .vrow{display:flex;align-items:center;gap:8px;padding:8px;border-radius:10px;background:#2a2148;margin-bottom:6px}
      .vrow .tag{flex:none;width:34px;height:30px;border-radius:8px;border:2px solid #0b0817;font-family:var(--pix);font-size:13px;display:flex;align-items:center;justify-content:center}
      .vrow .tag.lock{background:#2a2540;color:#8d86b3}.vrow .tag.open{background:#ffd75e;color:#1b0d06}.vrow .tag.done{background:#5ef2c5;color:#0b2a22}
      .vrow .t{flex:1;font-size:13px;line-height:1.3}.vrow .t i{display:block;font-style:normal;color:#9a93bd;font-size:11px}
      .vrow .go{flex:none;padding:6px 8px;border-radius:8px;border:3px solid #0b0817;background:#ffd75e;color:#1b0d06;font-family:var(--pix);font-size:10px}
      .vrow .go.off{background:#3a3158;color:#8d86b3}
      .bar{height:8px;border-radius:4px;background:#0b0817;margin-top:4px;overflow:hidden}.bar i{display:block;height:100%;background:#5ef2c5}
    `;
    document.head.appendChild(css);
    // qué variantes tiene cada planta en la maqueta: [letra, estado]
    const V = { 3: [['b', 'done']], 4: [['b', 'open'], ['c', 'lock']], 5: [['b', 'open'], ['c', 'lock'], ['m', 'lock']], 6: [['b', 'lock'], ['c', 'lock']], 7: [['b', 'lock']], 8: [['m', 'lock']], 9: [['b', 'lock'], ['c', 'lock']] };
    document.querySelectorAll('#towerIn .row').forEach((row, idx) => {
      const n = row.querySelector('.node'); if (!n) return;
      const label = parseInt((n.textContent.match(/\d+/) || [0])[0], 10);
      const v = V[label]; if (!v) return;
      const x = parseFloat(n.style.left); const right = x >= 50 ? false : true; // a la izquierda del botón si está a la derecha
      const box = document.createElement('div'); box.className = 'vchips';
      box.style.left = 'calc(' + n.style.left + ' ' + (x >= 50 ? '- 66px' : '+ 40px') + ')';
      v.forEach(([k, st]) => { const d = document.createElement('div'); d.className = 'vchip ' + st + ' ' + k; d.innerHTML = k + (st === 'lock' ? '<small>🔒</small>' : st === 'done' ? '<small>★</small>' : ''); box.appendChild(d); });
      row.appendChild(box);
    });
    const lg = document.createElement('div'); lg.className = 'legend';
    lg.innerHTML = '<b>b</b> más difícil · <b>c</b> giro · <b>m</b> pieza nueva<br>🔒 pide algo · amarillo: lista para jugar · verde: superada';
    document.body.appendChild(lg);
  });
  // desplazar el mapa hasta las plantas 3-9
  await p.evaluate(() => {
    const rows = [...document.querySelectorAll('#towerIn .row')];
    const r = rows.find(x => (x.textContent.match(/\d+/) || [0])[0] === '6') || rows[5];
    r.scrollIntoView({ block: 'center' });
  });
  await p.waitForTimeout(400);
  await p.screenshot({ path: '/tmp/maq_mapa.png' });
  // ficha de la planta 5
  await p.evaluate(() => {
    document.querySelector('.legend').remove();
    const card = document.createElement('div'); card.className = 'card';
    card.innerHTML = `<h3>PLANTA -5 · EL DESTELLO</h3><div class="sub">Superada con ★★☆ · 14 pasos · te quedan 1 estrella y 2 gemas por coger</div>
      <div class="vrow"><div class="tag open">5b</div><div class="t">Más difícil, mismas piezas<i>Pide: 3 💎 (tienes 5) · lista</i></div><div class="go">JUGAR</div></div>
      <div class="vrow"><div class="tag lock">5c</div><div class="t">Giro: otra entrada y otra salida<i>Pide: planta -5 con ★★★ (te falta 1 ★)</i><div class="bar"><i style="width:66%"></i></div></div><div class="go off">🔒</div></div>
      <div class="vrow"><div class="tag lock">5m</div><div class="t">Una pieza nueva: hielo<i>Pide: racha de 7 días (llevas 3)</i><div class="bar"><i style="width:43%"></i></div></div><div class="go off">🔒</div></div>
      <div class="sub" style="margin-top:8px">Otras formas de desbloquear: superar la zona entera · reunir 10 💎 de un color · haber terminado la variante anterior</div>`;
    document.body.appendChild(card);
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: '/tmp/maq_ficha.png' });
  await b.close();
})();
