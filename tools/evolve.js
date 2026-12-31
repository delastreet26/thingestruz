// rehace un nivel mutándolo (mover piezas, abrir/cerrar huecos, girar rayos…) hasta que: solución única, longitud en rango, cada pieza de mecanismo aporta (auditoría por instancia),
// ajá/trampas/esfuerzo mínimos.   FLOOR=221 [FILE=x.json] MINL= MAXL= AHA= TRAPS= EFFORT= node evolve.js [segundos]   -> /tmp/ev_<planta>.json
const fs=require('fs'),path=require('path');const {parseLevel}=require('./core.js');const {nshort,solveInfo}=require('./genr.js');const {insight}=require('./insight.js');const {audit}=require('./auditlib.js');const {auditInst}=require('./instaudit.js');
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');const LEVELS=eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const base=process.env.FILE?JSON.parse(fs.readFileSync(process.env.FILE,'utf8')):LEVELS[+process.env.FLOOR-1];const TAG=process.env.FLOOR||path.basename(process.env.FILE||'x','.json');
let SEC=+process.argv[2]||240,MINL=+process.env.MINL||0,MAXL=+process.env.MAXL||99,AHA=+process.env.AHA||60,TRAPS=+process.env.TRAPS||7,EFFORT=+process.env.EFFORT||12;
// AUTO=1: variante MEJORADA de un nivel bueno: más larga, y al menos igual de ingeniosa
if(process.env.AUTO){ const bi=insight(base), bn=nshort(base,300000); MINL=bn.len+2; MAXL=bn.len+12; AHA=Math.min(bi.aha,82); TRAPS=Math.max(6,bi.trapSteps-1); EFFORT=Math.min(60,Math.max(8,bi.effortRatio*0.6)); }
const ARR={Z:'em',V:'fan',K:'lever',B:'btn',U:'stn',u:'stn',J:'jn'};const FIXED=new Set('-YyTPQ'.split('')); // pisos, ascensores, escotillas y portales no se mueven
const MOVABLE=new Set('ZKVMNB@aeIFLCoG2=XU'.split('').filter(c=>c!=='U'));
const rint=n=>Math.random()*n|0;
function toGrid(def){ const grid=def.map.map(r=>r.split('')); const attrs={}; const cnt={}; def.map.forEach((row,y)=>{ for(let x=0;x<row.length;x++){ const c=row[x],a=ARR[c]; if(a&&def[a]){ cnt[a]=cnt[a]||0; attrs[y+','+x]=def[a][cnt[a]++]; } } }); return {grid,attrs}; }
function toDef(g,tpl){ const d=JSON.parse(JSON.stringify(tpl)); d.map=g.grid.map(r=>r.join('')); const lists={}; d.map.forEach((row,y)=>{ for(let x=0;x<row.length;x++){ const a=ARR[row[x]]; if(a&&tpl[a]){ (lists[a]=lists[a]||[]).push(g.attrs[y+','+x]); } } }); for(const a of Object.values(ARR)) if(tpl[a]) d[a]=lists[a]||[]; return d; }
function mutate(g){ const n={grid:g.grid.map(r=>r.slice()),attrs:Object.assign({},g.attrs)}; const H=n.grid.length,W=n.grid[0].length; const k=1+rint(2);
  for(let t=0;t<k;t++){ const op=rint(10);
    const cell=()=>[rint(H),rint(W)]; const free=ch=>ch==='.'||ch==='#';
    if(op<=3){ // mover una pieza a una casilla libre
      for(let z=0;z<30;z++){ const [y,x]=cell(),c=n.grid[y][x]; if(!MOVABLE.has(c)&&c!=='S'&&c!=='E') continue; for(let q=0;q<30;q++){ const [y2,x2]=cell(),c2=n.grid[y2][x2]; if(!free(c2)||n.grid[y2][x2]==='-') continue; n.grid[y2][x2]=c; n.grid[y][x]='#'; const a=n.attrs[y+','+x]; if(a!==undefined){ delete n.attrs[y+','+x]; n.attrs[y2+','+x2]=a; } break; } break; }
    } else if(op<=5){ const [y,x]=cell(),c=n.grid[y][x]; if(c==='.')n.grid[y][x]='#'; else if(c==='#')n.grid[y][x]='.'; }
    else if(op===6){ const [y,x]=cell(),[y2,x2]=cell(),a=n.grid[y][x],b=n.grid[y2][x2]; if(!FIXED.has(a)&&!FIXED.has(b)&&!n.attrs[y+','+x]&&!n.attrs[y2+','+x2]){ n.grid[y][x]=b; n.grid[y2][x2]=a; } }
    else if(op===7){ const ks=Object.keys(n.attrs).filter(q=>/^[URDL]/.test(String(n.attrs[q]))); if(ks.length){ const q=ks[rint(ks.length)]; n.attrs[q]='URDL'[rint(4)]+String(n.attrs[q]).slice(1); } } // girar un rayo/ventilador
    else if(op===8){ const ks=Object.keys(n.attrs).filter(q=>/^[URDL][pqrsPQRSxX012]/.test(String(n.attrs[q]))); if(ks.length){ const q=ks[rint(ks.length)],v=String(n.attrs[q]); const gs=[...new Set(ks.map(z=>String(n.attrs[z])[1]))]; n.attrs[q]=v[0]+gs[rint(gs.length)]+v.slice(2); } }
    else { const ks=Object.keys(n.attrs).filter(q=>/^[1-4]$/.test(String(n.attrs[q]))); if(ks.length>1){ const a=ks[rint(ks.length)],b=ks[rint(ks.length)],t=n.attrs[a]; n.attrs[a]=n.attrs[b]; n.attrs[b]=t; } } }
  return n; }
function minRemain(L){ const {tryMove,remaining}=require('./core.js'); const key=s=>s.p+'|'+s.keys+'|'+s.ph+'|'+s.gems+'|'+s.ice.join(',')+'|'+s.sw+'|'+Buffer.from(s.r).toString('latin1')+Buffer.from(s.type).toString('latin1');
  const seen=new Set([key(L.init)]); let fr=[L.init],best=remaining(L.init); for(let depth=0;fr.length&&depth<80&&seen.size<40000;depth++){ const nx=[]; for(const st of fr) for(let d=0;d<4;d++){ const r=tryMove(L,st,d); if(!r||r.s.dead) continue; const k=key(r.s); if(seen.has(k)) continue; seen.add(k); const rem=remaining(r.s); if(rem<best) best=rem; nx.push(r.s); } fr=nx; } return best; }
function cost(def){ let L; try{ L=parseLevel(def); }catch(e){ return {c:1e7}; } if(L.start<0||L.exit<0) return {c:1e7}; if(typeof zapped==='function'&&zapped(L,L.init,L.start)) return {c:1e6};
  const ns=nshort(def,90000); if(!ns) return {c:1e4+25*minRemain(L)}; let c=0; if(ns.count!==1) c+=300+Math.min(ns.count,500)/2; const lo=MINL-ns.len,hi=ns.len-MAXL; if(lo>0) c+=40*lo; if(hi>0) c+=40*hi;
  if(c>0) return {c,len:ns.len};
  const fl=audit(def).length+auditInst(def).length; c+=120*fl; const ins=insight(def); if(!ins) return {c:1e5};
  c+=Math.max(0,AHA-ins.aha)+12*Math.max(0,TRAPS-(ins.trapSteps||0))+Math.max(0,EFFORT-(ins.effortRatio||0))/3+(ins.randomWin>0.5?40:0);
  return {c,len:ns.len,fl,aha:ins.aha,traps:ins.trapSteps,effort:ins.effortRatio,azar:ins.randomWin}; }
const t0=Date.now(),found=[],tpl=base;let cur=toGrid(base),curC=cost(base),it=0,restarts=0,best={c:1e9};
const b0=curC;console.log('planta',TAG,base.name,'inicio: coste',Math.round(b0.c),'pasos',b0.len,'piezas que no aportan',b0.fl);
while(Date.now()-t0<SEC*1000&&found.length<2){ it++; const cand=mutate(cur); const d=toDef(cand,tpl); const r=cost(d);
  if(r.c<best.c){ best=r; best.d=d; if(process.env.DEBUG) console.log('mejor',Math.round(r.c),JSON.stringify({len:r.len,fl:r.fl,aha:r.aha,traps:r.traps,effort:r.effort,azar:r.azar})); }
  { const T=+process.env.TEMP||25; const dlt=r.c-curC.c; if(dlt<=0||(r.c<1e6&&Math.random()<Math.exp(-dlt/T))){ cur=cand; curC=r; } }
  if(r.c===0&&!found.some(f=>f.map.join('')===d.map.join(''))){ found.push(d); fs.writeFileSync('/tmp/ev_'+TAG+'.json',JSON.stringify(found.map(x=>Object.assign({},x,{_len:r.len,_aha:r.aha,_traps:r.traps,_effort:r.effort}))));cur=toGrid(base);curC=cost(base);restarts++; }
  if(it%4000===0&&curC.c>=1e6){ cur=toGrid(base); curC=cost(base); } }
console.log('planta',TAG,'iteraciones',it,'encontrados',found.length);for(const f of found.slice(0,1))console.log(f.map.join('\n'));
