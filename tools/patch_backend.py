# Parche de una sola vez (1-ene-2027): estadísticas anónimas, informe de errores, comentarios, ventana «Info», aviso de versión nueva.
p = '/home/user/thingestruz/index.html'
s = open(p).read()


def rep(a, b, c=1):
    global s
    assert s.count(a) == c, (s.count(a), a[:70])
    s = s.replace(a, b)


mod = r"""
/* =====================================================================
   Behind the scenes: anonymous stats, error reports, feedback, version.
   Everything stays off until NET.API_URL is set. No IP, no e-mail, no name; the session id lives only in memory.
   ===================================================================== */
const GAME_VERSION='1.0.0';
const STATS={
  sid:Math.random().toString(36).slice(2,10), q:[], errs:0, key:'', t0:0, timer:0,
  on(){ return !!NET.API_URL&&save.stats!==false; },
  ev(ev,lvl,n,n2){ if(!this.on()) return; this.q.push({ev,lvl:lvl||'',n:n|0,n2:n2|0}); if(this.q.length>=20) this.flush(); else { clearTimeout(this.timer); this.timer=setTimeout(()=>this.flush(),15000); } },
  flush(){ if(!this.q.length||!this.on()) return; const e=this.q.splice(0,50);
    try{ fetch(NET.API_URL+'/events',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({v:GAME_VERSION,l:LANG,s:this.sid,e}),keepalive:true}).catch(()=>{}); }catch(err){} },
  lvl(){ if(cur>=0) return LEVELS[cur].name; return VP?LEVELS[VP.i].name+'|'+VP.k:''; },
  start(){ const k=this.lvl(); if(!k) return; this.t0=performance.now(); if(k===this.key) return; this.key=k; this.ev(VP?'variant_start':'level_start',k); },
  win(){ const k=this.lvl(); if(!k) return; this.ev(VP?'variant_win':'level_win',k,moves,Math.round(tPlay/1000)); this.key=''; },
  quit(){ const k=this.lvl(); if(!k||over||!moves) return; this.ev('level_quit',k,moves,Math.round((performance.now()-this.t0)/1000)); this.key=''; },
  error(msg,src){ if(!NET.API_URL||save.stats===false||this.errs>=3) return; this.errs++;
    try{ fetch(NET.API_URL+'/error',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({v:GAME_VERSION,msg:String(msg).slice(0,300),src:String(src||'').slice(0,200)}),keepalive:true}).catch(()=>{}); }catch(e){} }
};
addEventListener('error',e=>STATS.error(e.message,(e.filename||'').split('/').pop()+':'+e.lineno));
addEventListener('unhandledrejection',e=>STATS.error('promesa: '+((e.reason&&e.reason.message)||e.reason),''));
document.addEventListener('visibilitychange',()=>{ if(document.hidden) STATS.flush(); });
addEventListener('pagehide',()=>STATS.flush());
addEventListener('appinstalled',()=>STATS.ev('install'));
STATS.ev('session');

const PRIVACY_URL='privacidad.html';
function openInfo(){
  const can=!!NET.API_URL;
  modal(`<h2>ℹ️ Información</h2>
    <p class="sub">Thingestruz! · versión <span data-notr>${GAME_VERSION}</span></p>
    <label class="infoRow"><input type="checkbox" id="stOn" ${save.stats===false?'':'checked'}><span>Enviar estadísticas anónimas (qué plantas se atascan, errores). Sin nombre, sin correo, sin IP.</span></label>
    <p class="sub"><a href="${PRIVACY_URL}" target="_blank" rel="noopener">Política de privacidad</a></p>
    ${can?`<p class="sub" style="margin-top:8px">¿Una idea, un fallo o una planta que no te gusta? Cuéntanoslo:</p>
    <select id="fbKind"><option value="idea">Idea</option><option value="fallo">Fallo</option><option value="nivel">Una planta</option><option value="otro">Otro</option></select>
    <textarea class="share" id="fbMsg" maxlength="1000" style="height:80px;user-select:text;-webkit-user-select:text" placeholder="Escribe aquí (no pongas datos personales)"></textarea>
    <div class="btnrow"><button type="button" class="gold" id="fbSend">Enviar comentario</button></div>`:''}
    <div class="btnrow"><button type="button" class="primary" data-a="close">Cerrar</button></div>`,{close:()=>{}});
  $('stOn').onchange=e=>{ save.stats=e.target.checked; persist(); toast(e.target.checked?tx('Estadísticas anónimas activadas'):tx('Estadísticas anónimas desactivadas')); };
  const fb=$('fbSend'); if(fb) fb.onclick=async()=>{ const m=$('fbMsg').value.trim(); if(m.length<3){ toast(tx('Escribe algo primero')); return; }
    try{ const r=await fetch(NET.API_URL+'/feedback',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({v:GAME_VERSION,lvl:STATS.lvl(),kind:$('fbKind').value,msg:m})}); if(!r.ok) throw 0; $('fbMsg').value=''; toast(tx('¡Gracias! Lo hemos recibido')); }
    catch(e){ toast(tx('No se pudo enviar. Inténtalo más tarde')); } };
}
$('bInfo').addEventListener('click',openInfo);
function showUpdateBanner(){ if(document.getElementById('updBar')) return; const b=document.createElement('div'); b.id='updBar'; b.className='updBar';
  b.innerHTML='<span>'+tx('Hay una versión nueva')+'</span><button type="button">'+tx('Actualizar')+'</button>'; b.querySelector('button').onclick=()=>location.reload(); document.body.appendChild(b); }
"""
rep("NET.init();\n", "NET.init();\n" + mod, 1)

# botón Info
rep('        <button class="chip" id="bSave" type="button" aria-label="Copia de tu partida">💾 Partida</button>',
    '        <button class="chip" id="bSave" type="button" aria-label="Copia de tu partida">💾 Partida</button>\n        <button class="chip" id="bInfo" type="button" aria-label="Información y privacidad">ℹ️ Info</button>')
# css
rep('.vlk{position:absolute;', '.infoRow{display:flex;gap:10px;align-items:flex-start;text-align:left;font-size:13px;margin:8px 0}.infoRow input{width:22px;height:22px;flex:none;margin-top:2px}\n.updBar{position:fixed;left:10px;right:10px;bottom:10px;z-index:80;background:#1d1636;border:3px solid #f6c94c;border-radius:12px;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;gap:10px;color:#fff;font-size:14px}.updBar button{background:#f6c94c;color:#221;border:0;border-radius:8px;padding:8px 12px;font-weight:700}\n#fbKind{width:100%;padding:8px;border-radius:8px;margin:6px 0;background:var(--u2);color:inherit;border:2px solid #0b0817}\n.vlk{position:absolute;')

# ganchos
rep("  playing=true;\n", "  playing=true; STATS.start();\n", 1)
rep("  over=true; playing=false; MUS.stop(true);\n  if(cur<0&&VAR.on)", "  over=true; playing=false; MUS.stop(true); STATS.win();\n  if(cur<0&&VAR.on)")
rep("$('bMap').onclick=()=>{playing=false;", "$('bMap').onclick=()=>{ STATS.quit(); playing=false;")
rep("    if(d>=0){ hintsUsed++;", "    if(d>=0){ hintsUsed++; STATS.ev('hint',STATS.lvl());")
rep("    hintsUsed++;\n", "    hintsUsed++; STATS.ev('hint',STATS.lvl());\n")
rep("function restart(){ startLevel(cur); sfx('undo'); }", "function restart(){ STATS.ev('restart',STATS.lvl()); startLevel(cur); sfx('undo'); }")
# service worker: aviso de versión nueva
rep("  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{})); }",
    "  const had=!!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(had) showUpdateBanner(); });\n  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{})); }")
open(p, 'w').write(s)

# traducciones
t = open('/home/user/thingestruz/lang/src/en_ui.py').read()
D = {
 "ℹ️ Info": "ℹ️ Info", "ℹ️ Información": "ℹ️ Information",
 "Enviar estadísticas anónimas (qué plantas se atascan, errores). Sin nombre, sin correo, sin IP.": "Send anonymous stats (which floors get stuck, errors). No name, no e-mail, no IP.",
 "Política de privacidad": "Privacy policy",
 "¿Una idea, un fallo o una planta que no te gusta? Cuéntanoslo:": "An idea, a bug or a floor you don't like? Tell us:",
 "Idea": "Idea", "Fallo": "Bug", "Una planta": "A floor", "Otro": "Other",
 "Escribe aquí (no pongas datos personales)": "Write here (no personal data please)",
 "Enviar comentario": "Send comment",
 "Estadísticas anónimas activadas": "Anonymous stats on", "Estadísticas anónimas desactivadas": "Anonymous stats off",
 "Escribe algo primero": "Write something first", "¡Gracias! Lo hemos recibido": "Thanks! We got it", "No se pudo enviar. Inténtalo más tarde": "Couldn't send. Try again later",
 "Hay una versión nueva": "A new version is available", "Actualizar": "Update",
}
add = ''.join('"%s":"%s",' % (a, b) for a, b in D.items())
t = t.replace('# ---- misc ----', add + '\n# ---- misc ----', 1)
t = t.replace('RULES = [\n', 'RULES = [\n (r"^Thingestruz! · versión (.+)$", "Thingestruz! · version $1"),\n', 1)
open('/home/user/thingestruz/lang/src/en_ui.py', 'w').write(t)
print('ok')
