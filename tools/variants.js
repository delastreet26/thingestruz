// candidatas «b» (más difícil, mismas piezas) y «c» (giro: otra entrada/salida) de una planta, listas para el futuro:
//   node variants.js N [segundos]  ->  ../variantes/planta-NN.json  (no se tocan los niveles del juego)
const fs=require('fs'),path=require('path');const {parseLevel,tryMove}=require('./core.js');const {nshort}=require('./genr.js');const {insight,shortest,decorative}=require('./insight.js');
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
const LEVELS=eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const N=+process.argv[2],SEC=+process.argv[3]||180;const def=LEVELS[N-1];const base=insight(def);const bpath=shortest(def).join('');
const key2=s=>s.p+'|'+s.keys+'|'+s.ph+'|'+s.gems+'|'+s.ice.join(',')+'|'+s.sw+'|'+(s.fp?s.fp.join(',')+JSON.stringify(s.fu):'')+'|'+Buffer.from(s.r).toString('latin1')+Buffer.from(s.type).toString('latin1');
function allGems(d){const L=parseLevel(d);const seen=new Set([key2(L.init)]);let fr=[L.init];while(fr.length){const nx=[];for(const s of fr)for(let e=0;e<4;e++){const r=tryMove(L,s,e);if(!r||r.s.dead)continue;if(r.s.win){if(r.s.gems===L.gemsTotal)return true;continue;}const k=key2(r.s);if(seen.has(k))continue;seen.add(k);if(seen.size>300000)return false;nx.push(r.s);}fr=nx;}return false;}
function canSkipGems(d){const L=parseLevel(d);const seen=new Set([key2(L.init)]);let fr=[L.init];while(fr.length){const nx=[];for(const s of fr)for(let e=0;e<4;e++){const r=tryMove(L,s,e);if(!r||r.s.dead)continue;if(r.s.win){if(r.s.gems===0)return true;continue;}const k=key2(r.s);if(seen.has(k))continue;seen.add(k);if(seen.size>300000)return true;nx.push(r.s);}fr=nx;}return false;}
const g0=parseLevel(def).gemsTotal,H=def.map.length,W=def.map[0].length;
console.log(N,def.name,'base: pasos',base.len,'ajá',base.aha,'esfuerzo x'+base.effortRatio);
const mutate=(map,kind)=>{const m=map.map(r=>r.split(''));const k=1+(Math.random()*3|0);
  if(kind==='m'){ const fl=[];m.forEach((r,j)=>r.forEach((c,q)=>{if(c==='.')fl.push([j,q]);})); if(fl.length){const [j,q]=fl[Math.random()*fl.length|0]; m[j][q]=ADD[Math.random()*ADD.length|0];} }
  for(let i=0;i<k;i++){const x=Math.random()*W|0,y=Math.random()*H|0,x2=Math.random()*W|0,y2=Math.random()*H|0;const a=m[y][x],b=m[y2][x2];
    if(kind==='c'){ if(i===0||Math.random()<.5){ // move S or E to a free floor cell
        const sx=Math.random()<.5?'S':'E'; for(let t=0;t<30;t++){const xx=Math.random()*W|0,yy=Math.random()*H|0;if(m[yy][xx]==='.'){let fy=-1,fx=-1;m.forEach((r,j)=>r.forEach((c,q)=>{if(c===sx){fy=j;fx=q;}}));m[fy][fx]='.';m[yy][xx]=sx;break;}} continue; } }
    if(Math.random()<.6){ if(a==='S'||a==='E'||b==='S'||b==='E') continue; m[y][x]=b;m[y2][x2]=a; }
    else { if(!(a==='.'||a==='#')) continue; m[y][x]=a==='.'?'#':'.'; } }
  return m.map(r=>r.join(''));};
const FP=path.resolve(__dirname,'../variantes/planta-'+String(N).padStart(3,'0')+'.json');
const prev=fs.existsSync(FP)?JSON.parse(fs.readFileSync(FP,'utf8')):null;   // segunda ronda: se añaden al final, sin cambiar los números de las ya existentes
const out={b:[],c:[],m:[]};const ADD=['2','=','X'].filter(c=>!def.map.join('').includes(c));
const seen=new Set([def.map.join('/'),...(prev?['b','c','m'].flatMap(k=>(prev[k]||[]).map(v=>v.map.join('/'))):[])]);
const ham=(a,b)=>{let d=0;const x=a.join(''),y=b.join('');for(let i=0;i<Math.min(x.length,y.length);i++)if(x[i]!==y[i])d++;return d;};
const tooClose=(k,map)=>[...(prev?prev[k]||[]:[]),...out[k]].some(v=>ham(v.map,map)<=2);
const t0=Date.now();let tries=0;
const edit=(a,b)=>{let d=0;for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])d++;return d+Math.abs(a.length-b.length);};
while(Date.now()-t0<SEC*1000){ const r0=Math.random(); const kind=r0<.45?'b':(r0<.75||!ADD.length)?'c':'m'; const map=mutate(kind==='b'&&Math.random()<.5?(out.b[0]?out.b[Math.random()*out.b.length|0].map:def.map):def.map,kind); const kk=map.join('/'); if(seen.has(kk)) continue; seen.add(kk); tries++;
  const d=Object.assign({},def,{map}); let L; try{L=parseLevel(d);}catch(e){continue;} if(L.start<0||L.exit<0||L.gemsTotal!==g0) continue;
  const ns=nshort(d,60000); if(!ns||ns.count!==1) continue;
  if(kind==='b'&&(ns.len<base.len*1.1||ns.len>base.len*1.8)) continue; if((kind==='c'||kind==='m')&&(ns.len<base.len*.8||ns.len>base.len*1.5)) continue;
  { const Lz=parseLevel(d); if(Lz.start>=0&&zapped(Lz,Lz.init,Lz.start)) continue; } // never start inside a beam
  const ins=insight(d); if(!ins) continue; if(g0){ const ga=allGems(d); if(!ga) continue; if(!canSkipGems(d)) continue; } if(ins.decorative.some(c=>c!=='X')) continue; if(kind==='m'&&ins.decorative.some(c=>ADD.includes(c))) continue;
  if(kind==='b'&&!(ins.aha>=base.aha&&ins.effortRatio>=base.effortRatio*1.3)) continue;
  const sol=shortest(d).join('');
  if(kind==='c'&&!(ins.aha>=base.aha-5&&edit(sol,bpath)>=sol.length*.5&&ins.effortRatio>=Math.min(3,base.effortRatio))) continue;
  if(kind==='m'&&!(ins.aha>=base.aha&&edit(sol,bpath)>=sol.length*.3&&/[2=X]/.test(map.join('')))) continue;
  if(tooClose(kind,map)) continue;
  out[kind].push({r:prev?2:1,map,len:ns.len,aha:ins.aha,effort:ins.effortRatio,trampas:ins.trapSteps,azar:ins.randomWin,sol}); out[kind].sort((p,q)=>q.aha-p.aha||q.effort-p.effort); out[kind]=out[kind].slice(0,6);
}
console.log('intentos',tries,'b',out.b.length,'c',out.c.length,'m',out.m.length);
for(const k of ['b','c','m']) for(const v of out[k].slice(0,2)){console.log('\n'+N+k,'pasos',v.len,'ajá',v.aha,'esfuerzo x'+v.effort,'azar',v.azar+'%');console.log(v.map.join('\n'));}
fs.mkdirSync(path.resolve(__dirname,'../variantes'),{recursive:true});
const fin=prev?{...prev,b:(prev.b||[]).concat(out.b),c:(prev.c||[]).concat(out.c),m:(prev.m||[]).concat(out.m)}:{n:N,name:def.name,tip:def.tip,original:{map:def.map,len:base.len,aha:base.aha,effort:base.effortRatio},b:out.b,c:out.c,m:out.m};
fs.writeFileSync(FP,JSON.stringify(fin,null,1));
