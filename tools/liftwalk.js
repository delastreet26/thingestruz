// diseño CONSTRUCTIVO de niveles con ascensores (2 o 3 pisos):  CFG=lift1 node liftwalk.js [segundos]   (configuraciones en liftwalk.json)
// primero inventa un recorrido que pisa todo usando los ascensores, luego dibuja el mapa y comprueba solución única, piezas no decorativas y azar.
const fs=require('fs'),path=require('path');const {parseLevel}=require('./core.js');const {nshort,solveInfo}=require('./genr.js');const {insight}=require('./insight.js');
const CF=JSON.parse(fs.readFileSync(path.resolve(__dirname,'liftwalk.json'),'utf8'))[process.env.CFG];if(!CF){console.log('configuración desconocida');process.exit(1);}
const SEC=+process.argv[2]||280,W=CF.w,H=CF.h;const sepRows=new Set(CF.sep||[]);
const lifts=CF.lifts.map(([a,b,car])=>({a:a[0]*W+a[1],b:b[0]*W+b[1],car}));const liftCell=new Map();lifts.forEach((l,i)=>{liftCell.set(l.a,i);liftCell.set(l.b,i);});
const wall=new Set((CF.walls||[]).map(([y,x])=>y*W+x));
const portals={};(CF.portals||[]).forEach(([a,b,ch])=>{portals[a[0]*W+a[1]]={twin:b[0]*W+b[1],ch};portals[b[0]*W+b[1]]={twin:a[0]*W+a[1],ch};});
const DX=[0,1,0,-1],DY=[-1,0,1,0],rint=n=>Math.random()*n|0;const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rint(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const dirOf=(a,b)=>DX.findIndex((v,k)=>v===(b%W)-(a%W)&&DY[k]===((b/W|0)-(a/W|0)));
const isTile=c=>{const y=c/W|0;return !sepRows.has(y)&&!wall.has(c)&&!liftCell.has(c)&&!portals[c];};
function walk(){ const cand=[];for(let c=0;c<W*H;c++)if(isTile(c)&&(!CF.sArea||CF.sArea(c%W,c/W|0)))cand.push(c);
  const S=cand[rint(cand.length)];const cap=new Uint8Array(W*H).fill(1);for(let k=0;k<(CF.doubles||0);k++){const c=rint(W*H);if(isTile(c))cap[c]=2;}
  const use=new Uint8Array(W*H);use[S]=1;const car=lifts.map(l=>l.car==='a'?l.a:l.b);const N=CF.n[0]+rint(CF.n[1]-CF.n[0]+1);
  const path=[S],kind=['t'];let nodes=0,E=-1,rides=0;
  const adj=(c)=>{const o=[];for(let d=0;d<4;d++){const x=(c%W)+DX[d],y=(c/W|0)+DY[d];if(x<0||y<0||x>=W||y>=H||sepRows.has(y))continue;o.push(y*W+x);}return o;};

  const dfs=(cur,onLift)=>{ if(++nodes>8000)return false;
    const tilesDone=path.filter((c,i)=>!liftCell.has(c)).length;
    if(tilesDone>=N&&rides>=(CF.minRides||1)){ for(const e of shuffle(adj(cur))) if(isTile(e)&&!use[e]&&(!CF.eArea||CF.eArea(e%W,e/W|0))){E=e;return true;} }
    if(tilesDone>=N+4) return false;
    for(const n of shuffle(adj(cur))){
      if(liftCell.has(n)){ if(onLift) continue; const li=liftCell.get(n); if(car[li]!==n) continue; const mate=lifts[li].a===n?lifts[li].b:lifts[li].a;
        car[li]=mate;path.push(mate);kind.push('r');rides++; if(dfs(mate,true)) return true; rides--;path.pop();kind.pop();car[li]=n; continue; }
      if(portals[n]){ if(onLift) continue; const d=dirOf(cur,n),t=portals[n].twin,lx=(t%W)+DX[d],ly=(t/W|0)+DY[d]; if(lx<0||ly<0||lx>=W||ly>=H||sepRows.has(ly)) continue; const land=ly*W+lx; if(!isTile(land)||use[land]>=cap[land]) continue; use[land]++;path.push(land);kind.push('p'); if(dfs(land,false)) return true; path.pop();kind.pop();use[land]--; continue; }
      if(!isTile(n)||use[n]>=cap[n]) continue;
      use[n]++;path.push(n);kind.push('t'); if(dfs(n,false)) return true; path.pop();kind.pop();use[n]--; }
    return false; };
  if(!dfs(S,false)) return null; return {S,E,path,kind,use,cap}; }
function draw(g){ const m=Array.from({length:H},(_,y)=>Array(W).fill(sepRows.has(y)?'-':'#'));
  lifts.forEach(l=>{ const ca=l.car==='a'; m[l.a/W|0][l.a%W]=ca?'Y':'y'; m[l.b/W|0][l.b%W]=ca?'y':'Y'; });
  Object.keys(portals).forEach(c=>{m[c/W|0][c%W]=portals[c].ch;});
  g.path.forEach(c=>{ if(!liftCell.has(c)) m[c/W|0][c%W]=g.use[c]>=2?'2':'.'; });
  m[g.S/W|0][g.S%W]='S'; m[g.E/W|0][g.E%W]='E';
  const tiles=g.path.filter(c=>!liftCell.has(c));const feat=CF.features||{};
  if(feat.key){ const i=1+rint(tiles.length>>1),j=i+4+rint(Math.max(1,tiles.length-i-5)); if(j>=tiles.length)return null; const a=tiles[i],b=tiles[j]; if(a===b||g.use[a]>=2||g.use[b]>=2)return null; m[a/W|0][a%W]='C'; m[b/W|0][b%W]='L'; }
  if(feat.gate){ const i=1+rint(tiles.length>>1),a=tiles[i]; if(g.use[a]>=2)return null; m[a/W|0][a%W]='o'; const j=i+3+rint(Math.max(1,tiles.length-i-3)); if(j>=tiles.length)return null; const b=tiles[j]; if(g.use[b]>=2||m[b/W|0][b%W]!=='.')return null; m[b/W|0][b%W]='G'; }
  if(feat.arrows){ const cand=[]; for(let i=1;i<g.path.length-1;i++){ if(g.kind[i]!=='t'||g.kind[i+1]!=='t'||g.kind[i-1]==='r') continue; const c=g.path[i],pp=g.path[i-1],q=g.path[i+1]; if(liftCell.has(c)||liftCell.has(pp)||liftCell.has(q)) continue; const d1=dirOf(pp,c),d2=dirOf(c,q); if(d1>=0&&d1===d2&&g.use[c]===1&&m[c/W|0][c%W]==='.') cand.push([c,d1]); } shuffle(cand); cand.slice(0,feat.arrows).forEach(([c,d])=>{m[c/W|0][c%W]='^>v<'[d];}); }
  return m.map(r=>r.join('')); }
const out=[];const t0=Date.now();let tries=0,walks=0,uniq=0;const seen=new Set();
while(Date.now()-t0<SEC*1000){ tries++; const g=walk(); if(!g) continue; walks++; const map=draw(g); if(!map) continue; const kk=map.join('/'); if(seen.has(kk)) continue; seen.add(kk);
  const def={name:'n',map}; let L; try{L=parseLevel(def);}catch(e){continue;}
  const ns=nshort(def,300000); if(!ns||ns.count!==1||ns.len<(CF.min||14)||ns.len>(CF.max||46)) continue; uniq++;
  const inf=solveInfo(def,300000); if(!inf||!inf.path) continue;
  const ins=insight(def); if(!ins||ins.decorative.some(c=>!(CF.ignore||'').includes(c))||ins.randomWin>1||ins.aha<(CF.aha||55)) continue; { const {auditInst}=require('./instaudit.js'); const bad=auditInst(def,undefined,true).filter(x=>/NO APORTA/.test(x)); if(bad.length) continue; }
  out.push({map,len:ns.len,aha:ins.aha,effort:ins.effortRatio,azar:ins.randomWin,trampas:ins.trapSteps,sol:inf.path});
  out.sort((a,b)=>b.aha-a.aha||b.len-a.len); fs.writeFileSync('/tmp/lw_'+process.env.CFG+'.json',JSON.stringify(out.slice(0,6),null,1)); }
console.log(process.env.CFG,'intentos',tries,'recorridos',walks,'únicos en rango',uniq,'| aceptados',out.length);
for(const v of out.slice(0,2)){console.log(v.map.join('\n'));console.log('pasos',v.len,'ajá',v.aha,'esfuerzo x'+v.effort,'azar',v.azar+'%','trampas',v.trampas,'\n');}
