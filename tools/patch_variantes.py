# Parche de una sola vez (31-dic-2026): variantes b, c y m colgando de cada planta en el mapa (línea horizontal + cuadrado), con ficha, desbloqueo, juego y guardado.
import json, re

p = '/home/user/thingestruz/index.html'
s = open(p).read()


def rep(a, b, c=1):
    global s
    assert s.count(a) == c, (s.count(a), a[:80])
    s = s.replace(a, b)


# ---------- datos ----------
chosen = json.load(open('/tmp/variants_chosen.json'))
H = open(p).read()
LV = json.loads(re.search(r'const LEVELS = (\[[\s\S]*?\]);\n// LOGIC CORE', H).group(1))
V = {}
for n, vs in chosen.items():
    V[LV[int(n) - 1]['name']] = [{'k': v['k'], 'id': v['id'], 'map': v['map'], 'sol': v['sol']} for v in vs]
rep('const SOLS=', '// variantes b (más difícil), c (giro) y m (pieza nueva) de las primeras plantas: las que el dueño votó con corazón\nconst VARIANTS=' + json.dumps(V, ensure_ascii=False, separators=(',', ':')) + ';\nconst SOLS=')

# ---------- css ----------
css = """
.vlk{position:absolute;top:40px;height:2px;z-index:1;border-radius:1px}
.vlk.lock{background:#4a4375}.vlk.open{background:linear-gradient(90deg,#f6c94c,#f6c94c 70%,#8a6d2a);box-shadow:0 0 6px rgba(246,201,76,.45)}.vlk.done{background:#3fcf9f}
.vdot{position:absolute;top:37px;width:8px;height:8px;margin-left:-4px;border-radius:50%;z-index:2}
.vdot.lock{background:#4a4375}.vdot.open{background:#f6c94c;box-shadow:0 0 6px rgba(246,201,76,.7)}.vdot.done{background:#3fcf9f}
.vsq{position:absolute;top:26px;width:30px;height:30px;margin-left:-15px;padding:0;border:0;border-radius:7px;display:flex;align-items:center;justify-content:center;font-family:var(--pix);font-size:12px;z-index:3;cursor:pointer}
.vsq.lock{background:#3b3560;color:#8f88b8;box-shadow:inset 0 2px 0 #4c4578,inset 0 -3px 0 #241f3d,0 0 0 2px #120d24}
.vsq.open{background:#f6c94c;color:#3a2605;box-shadow:inset 0 2px 0 #ffe79a,inset 0 -3px 0 #b8892a,0 0 0 2px #120d24,0 0 12px rgba(246,201,76,.35)}
.vsq.done{background:#4fe0b0;color:#0b3a2c;box-shadow:inset 0 2px 0 #9af3d4,inset 0 -3px 0 #2a9a77,0 0 0 2px #120d24}
.vsq .k{position:absolute;right:-5px;top:-7px;font-size:9px;filter:drop-shadow(0 1px 0 #120d24)}
.vrq{position:absolute;top:62px;width:56px;margin-left:-28px;text-align:center;font-family:var(--body);font-weight:600;font-size:9px;letter-spacing:.3px;color:#8f88b8;z-index:3;white-space:nowrap;pointer-events:none}
.vrq.open,.vrq.afford{color:#f6c94c}.vrq.done{color:#3fcf9f}
.vreq{background:var(--u2);border-radius:10px;padding:8px 10px;margin:8px 0;font-size:14px;text-align:left}
.vreq .bar{height:8px;border-radius:4px;background:#0b0817;margin-top:6px;overflow:hidden}.vreq .bar i{display:block;height:100%;background:#5ef2c5}
.vreq.ok b{color:#5ef2c5}
"""
rep('.node .when{', css.strip() + '\n.node .when{')

# ---------- mapa: zigzag más estrecho y ramas ----------
rep('const X=[50,22,50,78];', 'const X=[29,15,29,43]; // the zigzag hugs the left so every floor can grow a branch of variants to its right')
rep('    row.appendChild(b); band.appendChild(row);\n  }\n  requestAnimationFrame(drawPath);', '    row.appendChild(b); band.appendChild(row);\n    if(d&&open&&varsOf(i).length) addVarBranch(row,i,X[i%4]);\n  }\n  requestAnimationFrame(drawPath);')

js = r"""
/* =====================================================================
   Variants: from each cleared floor a thin line runs right to small squares, one per variant (b harder, c twist, m new piece)
   ===================================================================== */
let VP=null; // variant being played: {i,k,key,sol}
const VAR_DESC={b:'Más difícil, mismas piezas',c:'Giro: otra entrada o salida',m:'Una pieza nueva'};
const varsOf=i=>(LEVELS[i]&&VARIANTS[LEVELS[i].name])||[];
const varKey=(i,k)=>LEVELS[i].name+'|'+k;
function varRule(i,k){ if(k==='b') return {t:'gems',n:2+Math.floor(i/6)}; if(k==='c') return {t:'stars'}; return {t:'streak',n:i<8?3:5}; }
function varStatus(i,k){
  const key=varKey(i,k), r=varRule(i,k), done=(save.vdone||{})[key]; let met=false, prog=0, label='', have='';
  if(r.t==='gems'){ met=!!(save.vbuy||{})[key]; label=r.n+' 💎'; prog=Math.min(1,gemWallet()/r.n); have='(tienes '+gemWallet()+')'; }
  else if(r.t==='stars'){ const d=doneOf(i), st=d?d.stars|0:0; met=st>=3; label='★★★'; prog=st/3; have='(tienes '+'★'.repeat(st)+'☆'.repeat(3-st)+')'; }
  else { const b=Math.max(save.best|0,streakNow()); met=b>=r.n; label=r.n+' días'; prog=Math.min(1,b/r.n); have='(tu mejor racha: '+b+')'; }
  return {key,r,done,met,prog,label,have,afford:r.t==='gems'&&!met&&gemWallet()>=r.n,state:done?'done':met?'open':'lock'};
}
function addVarBranch(row,i,nx){
  const vs=varsOf(i), st=vs.map(v=>varStatus(i,v.k));
  const gst=st.some(q=>q.state==='open')?'open':st.every(q=>q.state==='done')?'done':'lock';
  const start='max(56%, calc('+nx+'% + 71px))';
  const line=document.createElement('div'); line.className='vlk '+gst; line.style.left='calc('+nx+'% + 33px)';
  line.style.width='calc('+start+' + '+((vs.length-1)*46)+'px - '+nx+'% - 33px)'; row.appendChild(line);
  const dot=document.createElement('div'); dot.className='vdot '+gst; dot.style.left='calc('+nx+'% + 33px)'; row.appendChild(dot);
  vs.forEach((v,j)=>{ const q=st[j], x='calc('+start+' + '+(j*46)+'px)';
    const b=document.createElement('button'); b.type='button'; b.className='vsq '+q.state; b.style.left=x; b.setAttribute('aria-label','Variante '+v.k+' de la planta '+floorLabel(i));
    b.innerHTML=v.k+(q.state==='lock'?'<span class="k">🔒</span>':q.state==='done'?'<span class="k">★</span>':''); b.onclick=()=>varCard(i,v.k); row.appendChild(b);
    const t=document.createElement('div'); t.className='vrq '+(q.state==='done'?'done':q.state==='open'?'open':q.afford?'afford':''); t.style.left=x;
    t.textContent=q.state==='done'?'superada':q.label; row.appendChild(t); });
}
function varCard(i,k){
  const v=varsOf(i).find(q=>q.k===k); if(!v) return; const q=varStatus(i,k), r=q.r, base=LEVELS[i];
  const need=r.t==='gems'?'Pide: '+r.n+' 💎':r.t==='stars'?'Pide: ★★★ en la planta original':'Pide: una racha de '+r.n+' días';
  const bar='<div class="bar"><i style="width:'+Math.round(q.prog*100)+'%"></i></div>';
  const d=q.done;
  let btns;
  if(q.met||d) btns='<button type="button" class="primary" data-a="play">'+(d?'Repetir':'Jugar')+'</button>';
  else if(q.afford) btns='<button type="button" class="primary" data-a="buy">Desbloquear</button>';
  else btns='<button type="button" disabled>🔒</button>';
  modal('<h2>Variante '+v.k+'</h2><p class="sub"><span>Planta '+floorLabel(i)+'</span> · <span>'+escH(base.name)+'</span></p><p>'+VAR_DESC[k]+'</p>'
    +(d?'<p class="sub">'+'★'.repeat(d.stars)+'☆'.repeat(3-d.stars)+' · '+d.best+' pasos</p>':'')
    +(q.met||d?'':'<div class="vreq"><b>'+need+'</b> <span>'+q.have+'</span>'+bar+'</div>')
    +'<div class="btnrow"><button type="button" data-a="close">Cerrar</button>'+btns+'</div>',
    {play:()=>startVariant(i,k),buy:()=>{ if(gemWallet()<r.n) return; save.spent=(save.spent|0)+r.n; save.vbuy=save.vbuy||{}; save.vbuy[q.key]=1; persist(); sfx('star2'); renderMap(); toast(tx('¡Variante desbloqueada!')); setTimeout(()=>varCard(i,k),50); },close:()=>{}});
}
function startVariant(i,k){
  const v=varsOf(i).find(q=>q.k===k); if(!v) return; const base=LEVELS[i];
  const def=Object.assign({},base,{name:base.name+' · '+k,tip:VAR_DESC[k],map:v.map}); delete def.par;
  def._vp={i,k,key:varKey(i,k),sol:v.sol.split('').map(c=>'URDL'[+c]).join('')};
  TEST=def; TEST_BIOME=Math.min(BIOMES.length-1,Math.floor(i/10)); attemptsLevel=-99; startLevel(-1);
}
function varPlayWin(){
  const {i,k,key}=VP, s2=undos===0, s3=L.gemsTotal?S.gems===L.gemsTotal:attempts===1;
  const stars=Math.min(hintsUsed?2:3,1+(s2?1:0)+(s3?1:0)), prev=(save.vdone||{})[key];
  save.vdone=save.vdone||{}; save.vdone[key]={stars:Math.max(prev?prev.stars:0,stars),best:prev&&prev.best!=null?Math.min(prev.best,moves):moves};
  const d=today(); if(save.lastWinDay!==d){save.streak=(save.lastWinDay===d-1?save.streak:0)+1;save.lastWinDay=d;} save.best=Math.max(save.best|0,save.streak|0);
  persist();
  modal('<h2>Variante superada</h2><div class="stars" id="starRow"><span>⭐</span><span>⭐</span><span>⭐</span></div><p class="sub"><span>Planta '+floorLabel(i)+'</span> · '+k+'</p><p class="sub">'+moves+' pasos</p>'
    +'<div class="btn3"><button type="button" data-a="retry">Repetir</button><button type="button" class="primary" data-a="map">Mapa</button></div>',
    {retry:()=>startVariant(i,k),map:()=>{show('map');renderMap();}});
  [...document.querySelectorAll('#starRow span')].forEach((el,n)=>{ if(n<stars) setTimeout(()=>{el.classList.add('on');sfx('star'+n);},250+n*280); });
}
"""
rep('function drawPath(){', js.strip() + '\nfunction drawPath(){')

# ---------- guardado ----------
rep("let save={firstDay:today(),done:{},streak:0,lastWinDay:null,creator:false,sound:true,music:true,seen:[]};", "let save={firstDay:today(),done:{},streak:0,lastWinDay:null,creator:false,sound:true,music:true,seen:[],vbuy:{},vdone:{}};")
rep("function persist(){", "if(!save.vbuy) save.vbuy={}; if(!save.vdone) save.vdone={};\nfunction persist(){")
rep("const o={v:1,d,st:save.streak|0,", "const vd={}; LEVELS.forEach((l,i)=>varsOf(i).forEach(v=>{ const key=varKey(i,v.k), x=save.vdone[key], b=save.vbuy[key]; if(x||b) vd[nameHash(key)]=[x?x.stars|0:0,x&&x.best!=null?x.best|0:-1,b?1:0]; }));\n  const o={v:1,d,vd,st:save.streak|0,")
rep("  if((o.st|0)>(save.streak|0)){ save.streak=o.st|0; save.lastWinDay=o.lw; }", "  if(o.vd&&typeof o.vd==='object') LEVELS.forEach((l,i)=>varsOf(i).forEach(v=>{ const key=varKey(i,v.k), x=o.vd[nameHash(key)]; if(!Array.isArray(x)) return; const prev=save.vdone[key];\n    if(x[0]>0) save.vdone[key]={stars:Math.max(prev?prev.stars:0,Math.min(3,x[0]|0)),best:Math.min(prev&&prev.best!=null?prev.best:1e9,x[1]>=0?x[1]|0:1e9)}; if(x[2]) save.vbuy[key]=1; }));\n  if((o.st|0)>(save.streak|0)){ save.streak=o.st|0; save.lastWinDay=o.lw; }")

# ---------- jugar una variante (reutiliza la prueba del taller) ----------
rep("  cur=i; L=parseLevel(def); B=i<0?BIOMES[TEST_BIOME]:biomeOf(i);", "  VP=(i<0&&def._vp)?def._vp:null;\n  cur=i; L=parseLevel(def); B=i<0?BIOMES[TEST_BIOME]:biomeOf(i);")
rep("applyZoneChrome(i<0?0:Math.min(BIOMES.length-1,Math.floor(i/10)));", "applyZoneChrome(i<0?(VP?Math.min(BIOMES.length-1,Math.floor(VP.i/10)):0):Math.min(BIOMES.length-1,Math.floor(i/10)));")
rep("  $('badge').textContent=i<0?'✏️':floorLabel(i);", "  $('badge').textContent=i<0?(VP?floorLabel(VP.i).slice(1)+VP.k:'✏️'):floorLabel(i);")
rep("  $('biomeLbl').textContent=i<0?'TALLER · PRUEBA':'PLANTA '+floorLabel(i)+' · '+B.name;", "  $('biomeLbl').textContent=i<0?(VP?'PLANTA '+floorLabel(VP.i)+' · '+VP.k.toUpperCase():'TALLER · PRUEBA'):'PLANTA '+floorLabel(i)+' · '+B.name;")
rep("  $('bMap').textContent=i<0?'Editar':'Mapa';", "  $('bMap').textContent=i<0&&!VP?'Editar':'Mapa';")
rep("$('bMap').onclick=()=>{playing=false; if(cur<0){ if(VAR.on){ varMenu(); return; } openEditor();return;} show('map');renderMap();};", "$('bMap').onclick=()=>{playing=false; if(cur<0&&!VP){ if(VAR.on){ varMenu(); return; } openEditor();return;} show('map');renderMap();};")
rep("  if(cur<0&&VAR.on){ sfx('win'); varWin(); return; }", "  if(cur<0&&VAR.on){ sfx('win'); varWin(); return; }\n  if(cur<0&&VP){ sfx('win'); varPlayWin(); return; }")
rep("  const sol=cur>=0?SOLS[LEVELS[cur].name]:null, m=new Map();", "  const sol=cur>=0?SOLS[LEVELS[cur].name]:(VP?VP.sol:null), m=new Map();")
open(p, 'w').write(s)

# ---------- traducciones ----------
t = open('/home/user/thingestruz/lang/src/en_ui.py').read()
D = {
 "Variante b": "Variant b", "Variante c": "Variant c", "Variante m": "Variant m",
 "Más difícil, mismas piezas": "Harder, same pieces", "Giro: otra entrada o salida": "Twist: a different entrance or exit", "Una pieza nueva": "A new piece",
 "Jugar": "Play", "Desbloquear": "Unlock", "Cerrar": "Close", "superada": "cleared", "Variante superada": "Variant cleared", "¡Variante desbloqueada!": "Variant unlocked!",
 "Pide: ★★★ en la planta original": "Needs: ★★★ on the original floor",
}
add = ''.join('"%s":"%s",' % (a, b) for a, b in D.items())
t = t.replace('# ---- misc ----', add + '\n# ---- misc ----', 1)
rules = ''' (r"^Pide: (\\d+) 💎$", "Needs: $1 💎"),
 (r"^Pide: una racha de (\\d+) días$", "Needs: a streak of $1 days"),
 (r"^\\(tienes (\\d+)\\)$", "(you have $1)"),
 (r"^\\(tienes ([★☆]+)\\)$", "(you have $1)"),
 (r"^\\(tu mejor racha: (\\d+)\\)$", "(your best streak: $1)"),
 (r"^(\\d+) días$", "$1 days"),
 (r"^(\\d+) pasos$", "$1 steps"),
'''
t = t.replace('RULES = [\n', 'RULES = [\n' + rules, 1)
open('/home/user/thingestruz/lang/src/en_ui.py', 'w').write(t)
print('parche aplicado; variantes en', len(V), 'plantas')
