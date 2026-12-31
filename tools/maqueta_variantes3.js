// maqueta 3 (NO toca el juego): versión más elegante. Línea fina con un punto en el borde de la planta, cuadraditos con relieve de píxel-art y el requisito en letra pequeña debajo.
//   node maqueta_variantes3.js -> /tmp/maq3_a.png, /tmp/maq3_b.png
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
      .vlk{position:absolute;top:40px;height:2px;z-index:1;border-radius:1px}
      .vlk.lock{background:#4a4375}.vlk.open{background:linear-gradient(90deg,#f6c94c,#f6c94c 70%,#8a6d2a);box-shadow:0 0 6px rgba(246,201,76,.45)}.vlk.done{background:#3fcf9f}
      .vdot{position:absolute;top:37px;width:8px;height:8px;margin-left:-4px;border-radius:50%;z-index:2}
      .vdot.lock{background:#4a4375}.vdot.open{background:#f6c94c;box-shadow:0 0 6px rgba(246,201,76,.7)}.vdot.done{background:#3fcf9f}
      .vsq{position:absolute;top:26px;width:30px;height:30px;margin-left:-15px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-family:var(--pix);font-size:12px;z-index:3}
      .vsq.lock{background:#3b3560;color:#8f88b8;box-shadow:inset 0 2px 0 #4c4578,inset 0 -3px 0 #241f3d,0 0 0 2px #120d24}
      .vsq.open{background:#f6c94c;color:#3a2605;box-shadow:inset 0 2px 0 #ffe79a,inset 0 -3px 0 #b8892a,0 0 0 2px #120d24,0 0 12px rgba(246,201,76,.35)}
      .vsq.done{background:#4fe0b0;color:#0b3a2c;box-shadow:inset 0 2px 0 #9af3d4,inset 0 -3px 0 #2a9a77,0 0 0 2px #120d24}
      .vsq .k{position:absolute;right:-5px;top:-7px;font-size:9px;filter:drop-shadow(0 1px 0 #120d24)}
      .vrq{position:absolute;top:62px;width:56px;margin-left:-28px;text-align:center;font-family:var(--body);font-weight:600;font-size:9px;letter-spacing:.3px;color:#8f88b8;z-index:3;white-space:nowrap}
      .vrq.open{color:#f6c94c}.vrq.done{color:#3fcf9f}
      .legend{position:fixed;left:10px;right:10px;bottom:8px;z-index:20;background:rgba(18,13,36,.92);border:2px solid #2a2346;border-radius:10px;padding:6px 10px;font-size:10.5px;color:#a9a2d0;line-height:1.5;text-align:center}
      .legend b{color:#f6c94c;font-weight:600}
    `;
    document.head.appendChild(css);
    const V = {
      2: [['b', 'done', 'superada']],
      3: [['b', 'open', '3 💎'], ['c', 'lock', '★★★']],
      4: [['b', 'lock', '4 💎']],
      5: [['b', 'open', '3 💎'], ['c', 'lock', '★★★'], ['m', 'lock', '7 días']],
      6: [['c', 'lock', '★★★']],
      7: [['b', 'lock', '5 💎'], ['m', 'lock', '5 días']],
      8: [['b', 'lock', '5 💎']],
      9: [['b', 'lock', '6 💎'], ['c', 'lock', '★★★']]
    };
    document.querySelectorAll('#towerIn .row').forEach(row => {
      const n = row.querySelector('.node'); if (!n) return;
      const W = row.clientWidth;
      const x = parseFloat(n.style.left); const nx = 15 + (x - 22) * (28 / 56); n.style.left = nx + '%';
      const label = parseInt((n.textContent.match(/\d+/) || [0])[0], 10);
      const v = V[label]; if (!v) return;
      const x0 = W * nx / 100 + 33;
      const start = Math.max(W * 0.56, x0 + 38); const xs = v.map((_, i) => start + i * 46);
      const st = v.some(q => q[1] === 'open') ? 'open' : v.every(q => q[1] === 'done') ? 'done' : 'lock';
      const line = document.createElement('div'); line.className = 'vlk ' + st; line.style.left = x0 + 'px'; line.style.width = (xs[xs.length - 1] - x0) + 'px'; row.appendChild(line);
      const dot = document.createElement('div'); dot.className = 'vdot ' + st; dot.style.left = x0 + 'px'; row.appendChild(dot);
      v.forEach(([k, s, req], i) => {
        const d = document.createElement('div'); d.className = 'vsq ' + s; d.style.left = xs[i] + 'px';
        d.innerHTML = k + (s === 'lock' ? '<span class="k">🔒</span>' : s === 'done' ? '<span class="k">★</span>' : ''); row.appendChild(d);
        const r = document.createElement('div'); r.className = 'vrq ' + s; r.style.left = xs[i] + 'px'; r.textContent = req; row.appendChild(r);
      });
    });
    const lg = document.createElement('div'); lg.className = 'legend';
    lg.innerHTML = '<b>b</b> más difícil · <b>c</b> giro · <b>m</b> pieza nueva';
    document.body.appendChild(lg);
  });
  const scroll = n => p.evaluate(n => { const rows = [...document.querySelectorAll('#towerIn .row')]; const r = rows.find(x => (x.textContent.match(/\d+/) || [0])[0] === String(n)) || rows[n - 1]; r.scrollIntoView({ block: 'center' }); }, n);
  await scroll(6); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/maq3_a.png' });
  await scroll(3); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/maq3_b.png' });
  await b.close();
})();
