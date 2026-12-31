// maqueta 2 (NO toca el juego): de cada planta sale una línea horizontal hacia la derecha que enlaza con cuadrados de variantes (b, c, m).
// El zigzag de la torre se estrecha hacia la izquierda para dejar sitio a la derecha.   node maqueta_variantes2.js  -> /tmp/maq2_mapa.png
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 });
  const p = await c.newPage();
  await p.goto('http://localhost:8765/index.html?lang=es');
  await p.waitForTimeout(800);
  await p.evaluate(() => {
    for (let i = 0; i < 6; i++) { save.done[LEVELS[i].name] = { stars: i === 4 ? 2 : 3, steps: 12, gems: 0 }; }
    persist(); renderMap();
  });
  await p.waitForTimeout(500);
  await p.evaluate(() => {
    const css = document.createElement('style');
    css.textContent = `
      .vline{position:absolute;top:40px;height:4px;background:repeating-linear-gradient(90deg,#8d86b3 0 6px,transparent 6px 10px);z-index:1}
      .vline.on{background:repeating-linear-gradient(90deg,#ffd75e 0 6px,transparent 6px 10px)}
      .vsq{position:absolute;top:22px;width:40px;height:40px;margin-left:-20px;border-radius:9px;border:3px solid #0b0817;box-shadow:0 3px 0 #0b0817;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--pix);font-size:14px;z-index:2}
      .vsq.lock{background:#2a2540;color:#9a93c4}.vsq.open{background:#ffd75e;color:#1b0d06}.vsq.done{background:#5ef2c5;color:#0b2a22}
      .vsq em{font-style:normal;font-family:var(--body);font-weight:700;font-size:9px;line-height:1;margin-top:3px;letter-spacing:0}
      .vsq .k{position:absolute;right:-7px;top:-9px;font-size:11px}
      .legend{position:fixed;left:8px;right:8px;bottom:8px;z-index:20;background:#1d1636;border:3px solid #0b0817;border-radius:12px;padding:6px 10px;font-size:11px;color:#d9d3f0;line-height:1.5}
      .legend b{color:#ffd75e}
    `;
    document.head.appendChild(css);
    // variantes de la maqueta: [letra, estado, requisito corto]
    const V = {
      2: [['b', 'done', '★']],
      3: [['b', 'open', '3💎'], ['c', 'lock', '★★★']],
      4: [['b', 'lock', '4💎']],
      5: [['b', 'open', '3💎'], ['c', 'lock', '★★★'], ['m', 'lock', '7 días']],
      6: [['c', 'lock', '★★★']],
      7: [['b', 'lock', '5💎'], ['m', 'lock', '5 días']],
      8: [['b', 'lock', '5💎']],
      9: [['b', 'lock', '6💎'], ['c', 'lock', '★★★']]
    };
    document.querySelectorAll('#towerIn .row').forEach(row => {
      const n = row.querySelector('.node'); if (!n) return;
      const W = row.clientWidth;
      // estrechar el zigzag a la izquierda: 22% -> 15%, 50% -> 29%, 78% -> 43%
      const x = parseFloat(n.style.left); const nx = 15 + (x - 22) * (28 / 56); n.style.left = nx + '%';
      const label = parseInt((n.textContent.match(/\d+/) || [0])[0], 10);
      const v = V[label]; if (!v) return;
      const x0 = W * nx / 100 + 33;           // borde derecho del botón
      const xs = v.map((_, i) => W * 0.55 + i * 48); // cuadrados a la derecha, alineados en columnas
      const line = document.createElement('div'); line.className = 'vline' + (v.some(q => q[1] !== 'lock') ? ' on' : '');
      line.style.left = x0 + 'px'; line.style.width = (xs[xs.length - 1] - x0) + 'px'; row.appendChild(line);
      v.forEach(([k, st, req], i) => { const d = document.createElement('div'); d.className = 'vsq ' + st; d.style.left = xs[i] + 'px';
        d.innerHTML = k + '<em>' + req + '</em>' + (st === 'lock' ? '<span class="k">🔒</span>' : st === 'done' ? '<span class="k">★</span>' : ''); row.appendChild(d); });
    });
    const lg = document.createElement('div'); lg.className = 'legend';
    lg.innerHTML = '<b>b</b> más difícil · <b>c</b> giro · <b>m</b> pieza nueva · 🔒 lo que pide: gemas, estrellas o días de racha';
    document.body.appendChild(lg);
    const rows = [...document.querySelectorAll('#towerIn .row')];
    const r = rows.find(x => (x.textContent.match(/\d+/) || [0])[0] === '6') || rows[5]; r.scrollIntoView({ block: 'center' });
  });
  await p.waitForTimeout(500);
  await p.screenshot({ path: '/tmp/maq2_mapa.png' });
  // segunda captura: desplazada hacia las plantas más altas (2-5)
  await p.evaluate(() => { const rows = [...document.querySelectorAll('#towerIn .row')]; const r = rows.find(x => (x.textContent.match(/\d+/) || [0])[0] === '3') || rows[2]; r.scrollIntoView({ block: 'center' }); });
  await p.waitForTimeout(300);
  await p.screenshot({ path: '/tmp/maq2_mapa_b.png' });
  await b.close();
})();
