// maqueta 4 (NO toca el juego): idea del dueño — una cuerda/ascensor que baja por las plantas y las variantes son «puertas» de cada piso.
//   node maqueta_variantes4.js -> /tmp/maq4_a.png, /tmp/maq4_b.png   (servidor en el puerto 8765)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 })).newPage();
  await p.goto('http://localhost:8765/index.html?lang=es'); await p.waitForTimeout(800);
  await p.evaluate(() => { for (let i = 0; i < 7; i++) save.done[LEVELS[i].name] = { stars: i === 4 ? 2 : 3, best: 12, gems: 0 }; save.vdone = { 'Primer paso|c': { stars: 3, best: 7 }, 'Rodeo|c': { stars: 2, best: 11 } }; save.spent = 0; persist(); renderMap(); });
  await p.waitForTimeout(500);
  await p.evaluate(() => {
    const css = document.createElement('style');
    css.textContent = `
      #pathSvg,.vsq,.vlk,.vdot,.vrq{display:none!important}
      .node{margin-left:-33px!important;left:17%!important}
      .row::before{content:"";position:absolute;left:calc(17% - 3px);top:-2px;bottom:-2px;width:6px;background:repeating-linear-gradient(180deg,#6b5a3a 0 4px,#4a3d26 4px 8px);box-shadow:0 0 0 2px #1a1408;z-index:0}
      .row::after{content:"";position:absolute;left:calc(17% + 30px);top:41px;width:14px;height:6px;background:#3a2f1c;box-shadow:0 0 0 2px #1a1408;z-index:0}
      .dr{position:absolute;top:13px;width:32px;height:56px;margin-left:-16px;border-radius:14px 14px 3px 3px;z-index:3;padding:0;border:0;font-family:var(--pix);font-size:13px;display:flex;align-items:flex-start;justify-content:center;padding-top:8px}
      .dr::after{content:"";position:absolute;right:5px;top:30px;width:4px;height:4px;border-radius:50%;background:#1a1408}
      .dr.lock{background:#3b3560;color:#8f88b8;box-shadow:inset 0 0 0 3px #241f3d,0 0 0 2px #120d24}
      .dr.open{background:#f6c94c;color:#3a2605;box-shadow:inset 0 0 0 3px #b8892a,0 0 0 2px #120d24,0 0 14px rgba(246,201,76,.45)}
      .dr.done{background:#4fe0b0;color:#0b3a2c;box-shadow:inset 0 0 0 3px #2a9a77,0 0 0 2px #120d24}
      .dr .k{position:absolute;right:-6px;top:-8px;font-size:10px}
      .dq{position:absolute;top:74px;width:50px;margin-left:-25px;text-align:center;font-family:var(--body);font-weight:600;font-size:9px;color:#8f88b8;z-index:3;white-space:nowrap}
      .dq.open{color:#f6c94c}.dq.done{color:#3fcf9f}
      .corr{position:absolute;top:41px;height:6px;background:#3a2f1c;box-shadow:0 0 0 2px #1a1408;z-index:1}
    `;
    document.head.appendChild(css);
    const V = { 1: [['c', 'done', '★★★']], 2: [['c', 'done', '★★☆'], ['m', 'lock', '3 días']], 3: [['b', 'open', '3 💎'], ['c', 'lock', '★★★'], ['m', 'lock', '3 días']], 4: [['c', 'open', '★★★'], ['m', 'lock', '3 días']], 5: [['b', 'lock', '3 💎'], ['c', 'lock', '★★★']], 6: [['b', 'open', '3 💎'], ['c', 'lock', '★★★'], ['m', 'lock', '3 días']] };
    document.querySelectorAll('#towerIn .row').forEach(row => {
      const n = row.querySelector('.node'); if (!n) return; const lab = parseInt((n.textContent.match(/\d+/) || [0])[0], 10); const v = V[lab]; if (!v) return;
      const W = row.clientWidth, x0 = W * 0.17 + 44;
      const c = document.createElement('div'); c.className = 'corr'; c.style.left = x0 + 'px'; c.style.width = (30 + (v.length - 1) * 52 + 20) + "px"; row.appendChild(c);
      v.forEach(([k, st, rq], i) => { const x = x0 + 30 + i * 52;
        const d = document.createElement('button'); d.className = 'dr ' + st; d.style.left = x + 'px'; d.innerHTML = k + (st === 'lock' ? '<span class="k">🔒</span>' : st === 'done' ? '<span class="k">★</span>' : ''); row.appendChild(d);
        const q = document.createElement('div'); q.className = 'dq ' + st; q.style.left = x + 'px'; q.textContent = rq; row.appendChild(q); });
    });
    const tw = document.getElementById('tower'); tw.scrollTop = 0;
    const rows = [...document.querySelectorAll('#towerIn .row')]; rows[4].scrollIntoView({ block: 'center' });
  });
  await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/maq4_a.png' });
  await p.evaluate(() => { const rows = [...document.querySelectorAll('#towerIn .row')]; rows[1].scrollIntoView({ block: 'center' }); });
  await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/maq4_b.png' });
  await b.close();
})();
