// Thingestruz! — API (Cloudflare Worker + D1).  Rutas:
//   GET  /top?n=50          ranking público
//   POST /score             marca del jugador (validada)
//   POST /events            lote de eventos anónimos
//   POST /error             error de JavaScript (muestreado por el cliente)
//   POST /feedback          comentario del jugador
//   GET  /admin/summary     resumen para el dueño (cabecera Authorization: Bearer <ADMIN_TOKEN>)
//   GET  /health
// Sin IP, sin cookies, sin correos. Límite de tamaño y de ritmo por instalación (pid/sid) y por IP solo en memoria del Worker.
const MAX_FLOORS = 400, COUNTRIES = /^[A-Z]{2}$/;
const EVENTS = new Set(['session', 'level_start', 'level_win', 'level_quit', 'level_fail', 'hint', 'undo', 'restart', 'variant_start', 'variant_win', 'variant_unlock', 'install', 'share', 'skin', 'lang', 'rank_join', 'update']);
const cors = (env, req) => { const o = req.headers.get('Origin') || ''; const ok = !o || o === env.ALLOWED_ORIGIN || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
  return { 'Access-Control-Allow-Origin': ok ? (o || '*') : env.ALLOWED_ORIGIN, 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'content-type,authorization', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' }; };
const json = (o, status, h) => new Response(JSON.stringify(o), { status: status || 200, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, h) });
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const int = (v, lo, hi) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo; };
const day = t => new Date(t).toISOString().slice(0, 10);
const HITS = new Map(); // limitador sencillo por clave, en memoria del aislado (no persiste)
function limited(key, max, ms) { const now = Date.now(), a = (HITS.get(key) || []).filter(t => now - t < ms); if (a.length >= max) { HITS.set(key, a); return true; } a.push(now); HITS.set(key, a); if (HITS.size > 5000) HITS.clear(); return false; }
async function body(req, max) { const t = await req.text(); if (t.length > max) throw new Error('big'); return JSON.parse(t); }

export async function handle(req, env) {
  const url = new URL(req.url), H = cors(env, req), path = url.pathname.replace(/\/+$/, '') || '/';
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: H });
  try {
    if (path === '/health') return json({ ok: true, t: Date.now() }, 200, H);
    const ip = req.headers.get('CF-Connecting-IP') || 'x';
    if (req.method === 'GET' && path === '/top') {
      const n = int(url.searchParams.get('n') || 50, 1, 100);
      const { results } = await env.DB.prepare('SELECT nick,cc,floor,stars,pts,tt,nt,skin,updated AS t FROM ranking WHERE nick<>\'\' ORDER BY pts DESC, tt ASC LIMIT ?').bind(n).all();
      return json(results.map(r => Object.assign(r, { skin: (() => { try { return JSON.parse(r.skin); } catch (e) { return {}; } })() })), 200, Object.assign({ 'cache-control': 'public, max-age=30' }, H));
    }
    if (req.method === 'POST' && path === '/score') {
      if (limited('s' + ip, 30, 60000)) return json({ error: 'rate' }, 429, H);
      const b = await body(req, 2000), pid = clean(b.pid, 40); if (pid.length < 8) return json({ error: 'pid' }, 400, H);
      const floor = int(b.floor, 0, MAX_FLOORS), stars = int(b.stars, 0, floor * 3 + 3 * 50), nick = clean(b.nick, 14), cc = COUNTRIES.test(b.cc || '') ? b.cc : '';
      if (stars > floor * 3 + 60) return json({ error: 'implausible' }, 400, H);       // demasiadas estrellas para esa planta
      const pts = floor * 1000 + stars, sk = b.skin || {}, skin = JSON.stringify({ top: int(sk.top, 0, 99), mid: int(sk.mid, 0, 99), bot: int(sk.bot, 0, 99) });
      const old = await env.DB.prepare('SELECT pts FROM ranking WHERE pid=?').bind(pid).first();
      if (old && pts < old.pts) { await env.DB.prepare('UPDATE ranking SET nick=?,cc=?,skin=?,updated=? WHERE pid=?').bind(nick, cc, skin, Date.now(), pid).run(); return json({ ok: true, kept: true }, 200, H); }
      await env.DB.prepare('INSERT INTO ranking(pid,nick,cc,floor,stars,pts,tt,nt,skin,updated) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(pid) DO UPDATE SET nick=excluded.nick,cc=excluded.cc,floor=excluded.floor,stars=excluded.stars,pts=excluded.pts,tt=excluded.tt,nt=excluded.nt,skin=excluded.skin,updated=excluded.updated')
        .bind(pid, nick, cc, floor, stars, pts, int(b.tt, 0, 1e7), int(b.nt, 0, 1e4), skin, Date.now()).run();
      return json({ ok: true }, 200, H);
    }
    if (req.method === 'POST' && path === '/events') {
      if (limited('e' + ip, 60, 60000)) return json({ error: 'rate' }, 429, H);
      const b = await body(req, 20000), list = Array.isArray(b.e) ? b.e.slice(0, 50) : [], ver = clean(b.v, 12), lang = clean(b.l, 5), sid = clean(b.s, 16), aid = clean(b.a, 20), now = Date.now(), st = [];
      for (const e of list) { if (!e || !EVENTS.has(e.ev)) continue; st.push(env.DB.prepare('INSERT INTO events(ts,day,ev,lvl,n,n2,ver,lang,sid,aid) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(now, day(now), e.ev, clean(e.lvl, 60), int(e.n, 0, 1e7), int(e.n2, 0, 1e7), ver, lang, sid, aid)); }
      if (st.length) await env.DB.batch(st);
      return json({ ok: true, n: st.length }, 200, H);
    }
    if (req.method === 'POST' && path === '/error') {
      if (limited('r' + ip, 10, 60000)) return json({ error: 'rate' }, 429, H);
      const b = await body(req, 4000);
      await env.DB.prepare('INSERT INTO errors(ts,ver,msg,src,ua) VALUES(?,?,?,?,?)').bind(Date.now(), clean(b.v, 12), clean(b.msg, 300), clean(b.src, 200), clean(req.headers.get('User-Agent'), 160)).run();
      return json({ ok: true }, 200, H);
    }
    if (req.method === 'POST' && path === '/feedback') {
      if (limited('f' + ip, 5, 600000)) return json({ error: 'rate' }, 429, H);
      const b = await body(req, 3000), msg = clean(b.msg, 1000); if (msg.length < 3) return json({ error: 'empty' }, 400, H);
      await env.DB.prepare('INSERT INTO feedback(ts,ver,lvl,kind,msg) VALUES(?,?,?,?,?)').bind(Date.now(), clean(b.v, 12), clean(b.lvl, 60), ['idea', 'fallo', 'nivel', 'otro'].includes(b.kind) ? b.kind : 'otro', msg).run();
      return json({ ok: true }, 200, H);
    }
    if (req.method === 'GET' && path === '/admin/summary') {
      const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
      if (!env.ADMIN_TOKEN || tok !== env.ADMIN_TOKEN) { if (limited('a' + ip, 10, 60000)) return json({ error: 'rate' }, 429, H); return json({ error: 'auth' }, 401, H); }
      const days = int(url.searchParams.get('days') || 14, 1, 90), since = day(Date.now() - days * 864e5), q = (sql, ...a) => env.DB.prepare(sql).bind(...a).all().then(r => r.results);
      const [perDay, levels, hints, variants, errors, feedback, vers, langs, board, dau, retention, installs] = await Promise.all([
        q("SELECT day, COUNT(DISTINCT sid) AS jugadores, SUM(ev='level_win') AS victorias, SUM(ev='level_start') AS empezadas FROM events WHERE day>=? GROUP BY day ORDER BY day", since),
        q("SELECT lvl, SUM(ev='level_start') AS empezadas, SUM(ev='level_win') AS victorias, SUM(ev='level_quit') AS abandonos, ROUND(AVG(CASE WHEN ev='level_win' THEN n END),1) AS pasos_medios, ROUND(AVG(CASE WHEN ev='level_win' THEN n2 END),0) AS seg_medios FROM events WHERE day>=? AND ev IN ('level_start','level_win','level_quit') AND lvl<>'' GROUP BY lvl HAVING empezadas>=3 ORDER BY (1.0*SUM(ev='level_win')/MAX(1,SUM(ev='level_start'))) ASC LIMIT 40", since),
        q("SELECT lvl, COUNT(*) AS pistas FROM events WHERE day>=? AND ev='hint' GROUP BY lvl ORDER BY pistas DESC LIMIT 15", since),
        q("SELECT lvl, SUM(ev='variant_start') AS empezadas, SUM(ev='variant_win') AS victorias FROM events WHERE day>=? AND ev IN ('variant_start','variant_win') GROUP BY lvl ORDER BY empezadas DESC LIMIT 20", since),
        q('SELECT ts,ver,msg,src,ua FROM errors ORDER BY id DESC LIMIT 30'),
        q('SELECT ts,ver,lvl,kind,msg FROM feedback ORDER BY id DESC LIMIT 50'),
        q('SELECT ver, COUNT(DISTINCT sid) AS sesiones FROM events WHERE day>=? GROUP BY ver ORDER BY sesiones DESC', since),
        q('SELECT lang, COUNT(DISTINCT sid) AS sesiones FROM events WHERE day>=? GROUP BY lang ORDER BY sesiones DESC', since),
        q('SELECT COUNT(*) AS n, MAX(floor) AS max_planta FROM ranking'),
        q("SELECT day, COUNT(DISTINCT aid) AS activos FROM events WHERE day>=? AND aid<>'' GROUP BY day ORDER BY day", since),
        q("WITH first AS (SELECT aid, MIN(day) AS d0 FROM events WHERE aid<>'' GROUP BY aid) SELECT f.d0 AS dia, COUNT(*) AS nuevos, SUM(EXISTS(SELECT 1 FROM events e WHERE e.aid=f.aid AND e.day=date(f.d0,'+1 day'))) AS vuelven_d1, SUM(EXISTS(SELECT 1 FROM events e WHERE e.aid=f.aid AND e.day=date(f.d0,'+7 day'))) AS vuelven_d7 FROM first f WHERE f.d0>=? GROUP BY f.d0 ORDER BY f.d0", since),
        q("SELECT COUNT(DISTINCT aid) AS instalados FROM events WHERE ev='install' AND aid<>''")]);
      return json({ desde: since, perDay, levels, hints, variants, errors, feedback, vers, langs, ranking: board[0], dau, retention, instalados: installs[0].instalados }, 200, H);
    }
    return json({ error: 'not_found' }, 404, H);
  } catch (e) { return json({ error: e && e.message === 'big' ? 'too_big' : 'bad_request' }, e && e.message === 'big' ? 413 : 400, H); }
}
export default { fetch: handle, async scheduled(_e, env) { // limpieza opcional (cron): quita eventos de más de 120 días
  await env.DB.prepare('DELETE FROM events WHERE ts<?').bind(Date.now() - 120 * 864e5).run(); await env.DB.prepare('DELETE FROM errors WHERE ts<?').bind(Date.now() - 60 * 864e5).run(); } };
