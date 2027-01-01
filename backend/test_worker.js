// prueba del Worker con una base de datos SQLite en memoria que imita a D1:  node test_worker.js
const fs = require('fs'); const { DatabaseSync } = require('node:sqlite');
(async () => {
  const { handle } = await import('./worker.js');
  const sql = new DatabaseSync(':memory:'); sql.exec(fs.readFileSync(__dirname + '/schema.sql', 'utf8'));
  const stmt = q => { let a = []; const o = { bind: (...x) => { a = x; return o; }, run: async () => { sql.prepare(q).run(...a); return {}; }, all: async () => ({ results: sql.prepare(q).all(...a) }), first: async () => sql.prepare(q).get(...a) || null, _run: () => sql.prepare(q).run(...a) }; return o; };
  const env = { DB: { prepare: stmt, batch: async l => { l.forEach(s => s._run()); } }, ADMIN_TOKEN: 'secreto', ALLOWED_ORIGIN: 'https://delastreet26.github.io' };
  const call = (m, p, b, h) => handle(new Request('https://api.test' + p, { method: m, headers: Object.assign({ 'content-type': 'application/json', Origin: 'https://delastreet26.github.io', 'CF-Connecting-IP': '1.2.3.' + (Math.random() * 250 | 0) }, h), body: b ? JSON.stringify(b) : undefined }), env).then(async r => ({ s: r.status, j: await r.json().catch(() => null), h: r.headers }));
  let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FALLA', m); } };
  ok((await call('GET', '/health')).j.ok, 'health');
  let r = await call('POST', '/score', { pid: 'abcdefgh1', nick: 'Ana<b>', cc: 'ES', floor: 10, stars: 25, tt: 300, nt: 10, skin: { top: 1, mid: 2, bot: 3 } }); ok(r.s === 200, 'score ' + r.s);
  r = await call('POST', '/score', { pid: 'abcdefgh1', nick: 'Ana', cc: 'ES', floor: 5, stars: 10 }); ok(r.j.kept, 'no baja la marca');
  r = await call('POST', '/score', { pid: 'abcdefgh2', nick: 'Bo', cc: 'xx', floor: 3, stars: 999 }); ok(r.s === 400, 'estrellas imposibles ' + r.s);
  r = await call('POST', '/score', { pid: 'abcdefgh3', nick: 'Cy', cc: 'FR', floor: 12, stars: 20 });
  r = await call('GET', '/top?n=10'); ok(r.j.length === 2 && r.j[0].nick === 'Cy' && r.j[1].nick === 'Ana' && !/[<>]/.test(r.j[1].nick), 'top ordenado y limpio ' + JSON.stringify(r.j.map(x => x.nick)));
  r = await call('POST', '/events', { v: '1.0', l: 'es', s: 'sess1', e: [{ ev: 'level_start', lvl: 'Huecos' }, { ev: 'level_win', lvl: 'Huecos', n: 15, n2: 40 }, { ev: 'hack', lvl: 'x' }, { ev: 'hint', lvl: 'Huecos' }, { ev: 'level_start', lvl: 'Huecos' }, { ev: 'level_start', lvl: 'Huecos' }] }); ok(r.j.n === 5, 'eventos válidos ' + r.j.n);
  r = await call('POST', '/error', { v: '1.0', msg: 'x is not a function', src: 'index.html:10' }); ok(r.s === 200, 'error');
  r = await call('POST', '/feedback', { v: '1.0', lvl: 'Huecos', kind: 'idea', msg: 'Más niveles de hielo' }); ok(r.s === 200, 'feedback');
  r = await call('POST', '/feedback', { msg: 'a' }); ok(r.s === 400, 'feedback vacío');
  r = await call('GET', '/admin/summary'); ok(r.s === 401, 'admin sin clave');
  r = await call('GET', '/admin/summary?days=7', null, { Authorization: 'Bearer secreto' }); ok(r.s === 200 && r.j.levels[0].lvl === 'Huecos' && r.j.levels[0].victorias === 1 && r.j.hints[0].pistas === 1 && r.j.feedback.length === 1 && r.j.ranking.n === 2, 'resumen ' + JSON.stringify(r.j).slice(0, 300));
  r = await call('POST', '/events', { e: [] }, { Origin: 'https://malo.example' }); ok(r.h.get('Access-Control-Allow-Origin') === 'https://delastreet26.github.io', 'CORS bloquea otros orígenes');
  r = await handle(new Request('https://api.test/events', { method: 'POST', body: 'x'.repeat(30000) }), env); ok(r.status === 413, 'tamaño');
  r = await call('POST', '/events', { v: '1.0', l: 'es', s: 's2', a: 'anon1234abcd', e: [{ ev: 'session' }, { ev: 'install' }] });
  sql.prepare("INSERT INTO events(ts,day,ev,lvl,n,n2,ver,lang,sid,aid) VALUES(?,?,?,?,?,?,?,?,?,?)").run(1, new Date(Date.now() - 864e5).toISOString().slice(0, 10), 'session', '', 0, 0, '1.0', 'es', 'x', 'anon1234abcd'); // el mismo móvil ayer: era su primera visita
  sql.prepare("INSERT INTO events(ts,day,ev,lvl,n,n2,ver,lang,sid,aid) VALUES(?,?,?,?,?,?,?,?,?,?)").run(1, new Date(Date.now() - 864e5).toISOString().slice(0, 10), 'session', '', 0, 0, '1.0', 'es', 'y', 'otro9999zzzz');
  r = await call('GET', '/admin/summary?days=7', null, { Authorization: 'Bearer secreto' });
  ok(r.j.dau.some(d => d.activos >= 1) && r.j.instalados === 1, 'activos e instalados ' + JSON.stringify(r.j.dau));
  const ayer = r.j.retention.find(x => x.nuevos === 2); ok(ayer && ayer.vuelven_d1 === 1, 'retención D1 ' + JSON.stringify(r.j.retention));
  for (let i = 0; i < 12; i++) r = await handle(new Request('https://api.test/feedback', { method: 'POST', headers: { 'CF-Connecting-IP': '9.9.9.9' }, body: JSON.stringify({ msg: 'hola hola' }) }), env); ok(r.status === 429, 'límite de ritmo');
  console.log(bad ? 'FALLOS ' + bad : 'worker: todo correcto');
})();
