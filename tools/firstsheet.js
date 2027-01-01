// hoja de contacto de los «Primer paso con …»: dibuja el mejor candidato de cada mecánica con el motor real (servidor en el puerto 8765)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const names = ['doble','hielo','bloque','puente','balsa','llave','interruptor','palanca','viento','portal','flechas','iman','pilar','trampilla','ascensor','espejo'];
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 1 })).newPage();
  await p.goto('http://localhost:8765/index.html?lang=es'); await p.waitForTimeout(600);
  const out = [];
  for (const n of names) { const f = '/tmp/p1/' + n + '.json'; if (!fs.existsSync(f)) continue; const g = JSON.parse(fs.readFileSync(f, 'utf8')); if (!g.length) continue; const d = Object.assign({ tip: '' }, g[+(process.env.K || 0)].def, { name: 'Primer paso · ' + n });
    await p.evaluate(d => { save.seen = (save.seen || []).concat(['x']); TEST = d; TEST_BIOME = 0; startLevel(-1); closeModal(); }, d); await p.waitForTimeout(500);
    await p.screenshot({ path: '/tmp/p1/s_' + n + '.png', clip: { x: 0, y: 150, width: 360, height: 330 } }); out.push(n); }
  await b.close(); console.log(out.join(','));
})();
