// estadísticas, errores, comentarios y ventana Info del juego contra un Worker simulado (servidor en el puerto 8765)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [], got = { events: [], error: [], feedback: [] };
  const p = await (await b.newContext({ viewport: { width: 360, height: 640 } })).newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.route('https://api.test/**', async r => { const u = new URL(r.request().url()); const k = u.pathname.slice(1); if (got[k]) got[k].push(JSON.parse(r.request().postData() || '{}'));
    await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true}' }); });
  await p.goto('http://localhost:8765/index.html?lang=es'); await p.waitForTimeout(600);
  const out = {};
  out.sinApi = await p.evaluate(() => { STATS.ev('level_start', 'x'); return STATS.q.length; });            // API vacía: no se envía nada
  out.sinPermiso = await p.evaluate(() => { NET.API_URL = 'https://api.test'; STATS.q = []; STATS.ev('level_start', 'x'); return STATS.q.length + ':' + STATS.aid(); });   // sin aceptar: no se envía nada ni hay código
  await p.evaluate(() => { save.consentAsked = false; askConsent(); }); await p.waitForTimeout(200);
  out.pregunta = await p.evaluate(() => document.getElementById('card').innerText.split('\n')[0]);
  await p.click('#card [data-a="yes"]'); await p.waitForTimeout(200);
  out.conPermiso = await p.evaluate(() => ({ stats: save.stats, aid: STATS.aid().length }));
  await p.evaluate(() => { STATS.q = []; startLevel(0); });
  await p.waitForTimeout(300);
  const sol = await p.evaluate(() => SOLS[LEVELS[0].name]); const K = { U: 'ArrowUp', R: 'ArrowRight', D: 'ArrowDown', L: 'ArrowLeft' };
  await p.keyboard.press(K[sol[0]]); await p.waitForTimeout(250);
  await p.evaluate(() => { moves = 3; document.getElementById('bMap').click(); });                                       // abandonar → level_quit
  await p.evaluate(() => { startLevel(0); }); await p.waitForTimeout(300);
  await p.keyboard.press(K[sol[0]]); await p.waitForTimeout(250); await p.evaluate(() => document.getElementById('bUndo').click()); await p.waitForTimeout(100);
  for (const ch of sol) { await p.waitForFunction(() => !anim && !falling && document.getElementById('modal').hidden, null, { timeout: 8000 }).catch(() => {}); await p.keyboard.press(K[ch]); await p.waitForTimeout(150); }
  await p.waitForTimeout(800);
  await p.evaluate(() => STATS.flush()); await p.waitForTimeout(300);
  out.eventos = got.events.flatMap(x => x.e.map(e => e.ev)).join(',');
  out.meta = got.events[0] && { v: got.events[0].v, l: got.events[0].l, sid: !!got.events[0].s, aid: !!got.events[0].a };
  out.sinGuardarSid = await p.evaluate(() => !JSON.stringify(save).includes(STATS.sid));
  // error de JavaScript
  await p.evaluate(() => { setTimeout(() => { throw new Error('prueba'); }, 0); }); await p.waitForTimeout(300);
  out.error = got.error.length && got.error[0].msg;
  // optar por no enviar
  await p.evaluate(() => { closeModal(); show('map'); renderMap(); document.getElementById('bInfo').click(); }); await p.waitForTimeout(200);
  await p.click('#stOn'); out.aidBorrado = await p.evaluate(() => !save.aid); const n0 = got.events.length; await p.evaluate(() => { STATS.ev('hint', 'x'); STATS.flush(); }); await p.waitForTimeout(200);
  out.desactivado = { stats: await p.evaluate(() => save.stats), enviado: got.events.length - n0 };
  await p.click('#stOn'); await p.waitForTimeout(100);
  await p.fill('#fbMsg', 'Me encanta, más hielo'); await p.click('#fbSend'); await p.waitForTimeout(300);
  out.feedback = got.feedback[0];
  console.log(JSON.stringify(out, null, 1)); console.log('errores', errs);
  await b.close();
})();
