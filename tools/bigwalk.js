// diseño CONSTRUCTIVO de niveles grandes: primero se inventa un recorrido que pisa todo (con saltos por portal), luego se dibuja el mapa a su alrededor
// y se comprueba que la solución es única, que ninguna pieza es decorativa y que el azar no gana.   CFG=reloj node bigwalk.js [segundos]
const fs=require('fs'),path=require('path');const {parseLevel}=require('./core.js');const {nshort,solveInfo,evKinds}=require('./genr.js');const {insight}=require('./insight.js');
const CFGS=JSON.parse(fs.readFileSync(path.resolve(__dirname,'bigwalk.json'),'utf8'));const CF=CFGS[process.env.CFG];if(!CF){console.log('configuración desconocida');process.exit(1);}
const SEC=+process.argv[2]||280,W=CF.w,H=CF.h;const wall=new Set((CF.walls||[]).map(([y,x])=>y*W+x));
const portals={};(CF.portals||[]).forEach(([a,b,ch])=>{portals[a[0]*W+a[1]]={twin:b[0]*W+b[1],ch};portals[b[0]*W+b[1]]={twin:a[0]*W+a[1],ch};});
const DX=[0,1,0,-1],DY=[-1,0,1,0];const ARR='^>v<';
const rint=n=>Math.random()*n|0;const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rint(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const free=c=>!wall.has(c)&&!portals[c];
function walk(){ const cells=[];for(let c=0;c<W*H;c++)if(free(c)&&(!CF.sArea||CF.sArea(c%W,c/W|0)))cells.push(c);
  const S=cells[rint(cells.length)];const cap=new Uint8Array(W*H).fill(1);const D=CF.doubles||0;for(let k=0;k<D;k++){const c=rint(W*H);if(free(c))cap[c]=2;}
  const use=new Uint8Array(W*H);use[S]=1;const path=[S],via=[-1];let nodes=0;const N=CF.n[0]+rint(CF.n[1]-CF.n[0]+1);
  const dfs=(cur)=>{ if(++nodes>6000) return false; if(path.length>=N){ // choose the exit
      for(const d of shuffle([0,1,2,3])){const x=(cur%W)+DX[d],y=(cur/W|0)+DY[d];if(x<0||y<0||x>=W||y>=H)continue;const e=y*W+x;if(free(e)&&!use[e]&&(!CF.eArea||CF.eArea(x,y))){path.E=e;return true;}} }
    if(path.length>=N+4) return false;
    for(const d of shuffle([0,1,2,3])){ const x=(cur%W)+DX[d],y=(cur/W|0)+DY[d]; if(x<0||y<0||x>=W||y>=H)continue; let n=y*W+x,vp=-1;
      if(wall.has(n))continue; if(portals[n]){ vp=n; const t=portals[n].twin; const lx=(t%W)+DX[d],ly=(t/W|0)+DY[d]; if(lx<0||ly<0||lx>=W||ly>=H)continue; n=ly*W+lx; if(!free(n))continue; }
      if(use[n]>=cap[n]) continue; if(n===cur) continue;
      use[n]++;path.push(n);via.push(vp);const prevE=path.E; if(dfs(n)) return true; path.pop();via.pop();use[n]--; }
    return false; };
  if(!dfs(S)) return null; return {path,via,use,cap,S}; }
function draw(g){ const m=Array.from({length:H},()=>Array(W).fill('#'));
  for(const c of Object.keys(portals)) m[c/W|0][c%W]=portals[c].ch; const {path,via,use}=g;
  path.forEach((c,i)=>{m[c/W|0][c%W]=use[c]>=2?'2':'.';});
  m[g.S/W|0][g.S%W]='S'; const E=path.E; m[E/W|0][E%W]='E';
  const idx=path.map((_,i)=>i); const feat=CF.features||{};
  if(feat.key){ const i=1+rint(path.length>>1),j=i+4+rint(path.length-i-5>0?path.length-i-5:1); if(j>=path.length) return null; const a=path[i],b=path[j]; if(use[a]>=2||use[b]>=2||a===b)return null; m[a/W|0][a%W]='C';m[b/W|0][b%W]='L'; }
  if(feat.gate){ const i=1+rint(path.length>>1); const a=path[i]; if(use[a]>=2)return null; m[a/W|0][a%W]='o'; const gs=feat.gate; for(let k=0;k<gs;k++){const j=i+3+rint(path.length-i-3>0?path.length-i-3:1); if(j>=path.length)return null; const b=path[j]; if(use[b]>=2||m[b/W|0][b%W]!=='.')continue; m[b/W|0][b%W]='G';} }
  if(feat.arrows){ const cand=[]; for(let i=1;i<path.length-1;i++){ if(via[i]>=0||via[i+1]>=0) continue; const c=path[i],p=path[i-1],q=path[i+1]; const dx1=(c%W)-(p%W),dy1=(c/W|0)-(p/W|0),dx2=(q%W)-(c%W),dy2=(q/W|0)-(c/W|0); if(dx1===dx2&&dy1===dy2&&use[c]===1&&m[c/W|0][c%W]==='.'){const d=DX.findIndex((v,k)=>v===dx1&&DY[k]===dy1);cand.push([c,d]);} } shuffle(cand); cand.slice(0,feat.arrows).forEach(([c,d])=>{m[c/W|0][c%W]=ARR[d];}); }
  return m.map(r=>r.join('')); }
const {shortest}=require('./insight.js'); const shortestP=d=>{const p=shortest(d);return p?p.join(''):null;};
const out=[];const t0=Date.now();let tries=0,walks=0,uniq=0;const seen=new Set();
while(Date.now()-t0<SEC*1000){ tries++; const g=walk(); if(!g) continue; walks++; let map=draw(g); if(!map) continue; const kk=map.join('/'); if(seen.has(kk)) continue; seen.add(kk);
  let def=Object.assign({name:'n'},{map}); let L; try{L=parseLevel(def);}catch(e){continue;}
  if(CF.prune){ // quita las flechas que no cambian nada (misma solución única sin ellas) y exige que queden al menos minArrows
    const base=shortestP(def); if(!base) continue; let cur=map.map(r=>r.split(''));
    cur.forEach((r,y)=>r.forEach((c,x)=>{ if('^>v<'.includes(c)){ const t=cur.map(q=>q.slice()); t[y][x]='.'; const d2={name:'n',map:t.map(q=>q.join(''))}; try{ const q=nshort(d2,200000); if(q&&q.count===1){ const p2=shortestP(d2); if(p2&&p2===base) cur=t; } }catch(e){} } }));
    const m2=cur.map(r=>r.join('')); if(m2.join('').split('').filter(c=>'^>v<'.includes(c)).length<(CF.minArrows||3)) continue; def=Object.assign({name:'n'},{map:m2}); map=m2; }
  const ns=nshort(def,250000); if(!ns||ns.count!==1||ns.len<(CF.min||20)||ns.len>(CF.max||44)) continue; uniq++;
  const inf=solveInfo(def,250000); if(!inf||!inf.path) continue; if(CF.portalUsed!==false&&!evKinds(def,inf.path).has('portal')) continue;
  const ins=insight(def); if(!ins||ins.decorative.length||ins.randomWin>1||ins.aha<(CF.aha||70)) continue; { const {auditInst}=require('./instaudit.js'); const bad=auditInst(def,undefined,true).filter(x=>/NO APORTA/.test(x)); if(bad.length) continue; }
  out.push({map,len:ns.len,aha:ins.aha,effort:ins.effortRatio,azar:ins.randomWin,trampas:ins.trapSteps,sol:inf.path});
  out.sort((a,b)=>b.aha-a.aha||b.len-a.len); fs.writeFileSync('/tmp/bw_'+process.env.CFG+'.json',JSON.stringify(out.slice(0,6),null,1)); }
console.log(process.env.CFG,'intentos',tries,'recorridos',walks,'únicos en rango',uniq,'| aceptados',out.length);
for(const v of out.slice(0,2)){console.log(v.map.join('\n'));console.log('pasos',v.len,'ajá',v.aha,'esfuerzo x'+v.effort,'azar',v.azar+'%','trampas',v.trampas,'\n');}
