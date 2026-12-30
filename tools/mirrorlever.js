// niveles con espejos y rayos, por construcción: se inventa un recorrido que pisa todo, y alrededor (en los huecos) se ponen emisores y espejos al azar;
// después se comprueba solución única, que ninguna pieza sea decorativa (cada espejo debe ser imprescindible) y azar bajo.   CFG=m2 node mirrorwalk.js [segundos]
const fs=require('fs'),path=require('path');const {parseLevel}=require('./core.js');const {nshort,solveInfo}=require('./genr.js');const {insight}=require('./insight.js');const {audit}=require('./auditlib.js');const {auditInst}=require('./instaudit.js');
const CFS={l4b:{emit:1,mir:2,w:6,h:7,n:[20,28]},l4c:{emit:1,mir:1,w:5,h:7,n:[18,26]},l4:{emit:1,mir:1,w:5,h:6,n:[13,19]},l4m:{emit:1,mir:2,w:5,h:6,n:[13,19]},m2:{emit:1,mir:1},m3:{emit:1,mir:2},m5:{emit:1,mir:3},m9:{emit:2,mir:3},m2b:{emit:1,mir:1,w:6,h:6,n:[16,24]},m3b:{emit:1,mir:2,w:6,h:6,n:[16,24]}};
const CF=CFS[process.env.CFG];const SEC=+process.argv[2]||280,W=CF.w||5,H=CF.h||5,NR=CF.n||[12,18];
const DX=[0,1,0,-1],DY=[-1,0,1,0],rint=n=>Math.random()*n|0;const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rint(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
function walk(){const S=rint(W*H),use=new Uint8Array(W*H);use[S]=1;const path=[S];let nodes=0,E=-1;const N=NR[0]+rint(NR[1]-NR[0]+1);
  const dfs=cur=>{if(++nodes>5000)return false;if(path.length>=N){for(const d of shuffle([0,1,2,3])){const x=cur%W+DX[d],y=(cur/W|0)+DY[d];if(x<0||y<0||x>=W||y>=H)continue;const e=y*W+x;if(!use[e]){E=e;return true;}}}
    if(path.length>=N+3)return false;for(const d of shuffle([0,1,2,3])){const x=cur%W+DX[d],y=(cur/W|0)+DY[d];if(x<0||y<0||x>=W||y>=H)continue;const n=y*W+x;if(use[n])continue;use[n]=1;path.push(n);if(dfs(n))return true;path.pop();use[n]=0;}return false;};
  if(!dfs(S))return null;return {S,E,path,use};}
const out=[];const t0=Date.now();let tries=0,walks=0,placed=0,uniq=0;const seen=new Set();
while(Date.now()-t0<SEC*1000){tries++;const g=walk();if(!g)continue;walks++;
  const void_=[];for(let c=0;c<W*H;c++)if(!g.use[c]&&c!==g.E)void_.push(c);if(void_.length<CF.emit+CF.mir+1)continue;
  for(let r=0;r<40;r++){const cells=shuffle(void_.slice());const m=Array.from({length:H},()=>Array(W).fill('#'));g.path.forEach(c=>{m[c/W|0][c%W]='.';});m[g.S/W|0][g.S%W]='S';m[g.E/W|0][g.E%W]='E';
    const em=[];for(let k=0;k<CF.emit;k++){const c=cells.pop();m[c/W|0][c%W]='Z';em.push('URDL'[rint(4)]+'p');}
    for(let k=0;k<CF.mir;k++){const c=cells.pop();m[c/W|0][c%W]=Math.random()<.5?'M':'N';}
    {const c=cells.pop();m[c/W|0][c%W]='K';}const map=m.map(x=>x.join(''));const kk=map.join('/')+em;if(seen.has(kk))continue;seen.add(kk);placed++;
    const def={name:'n',map,em,lever:['1']};let L;try{L=parseLevel(def);}catch(e){continue;}
    const ns=nshort(def,200000);if(!ns||ns.count!==1||ns.len<12||ns.len>40)continue;uniq++;
    const ins=insight(def);if(!ins||ins.decorative.length||ins.randomWin>1||ins.aha<50)continue;const inf=solveInfo(def,200000);if(auditInst(def).length||audit(def).length)continue;
    out.push({map,em,len:ns.len,aha:ins.aha,effort:ins.effortRatio,azar:ins.randomWin,trampas:ins.trapSteps,sol:inf&&inf.path});out.sort((a,b)=>b.aha-a.aha||b.len-a.len);fs.writeFileSync('/tmp/mk_'+process.env.CFG+'.json',JSON.stringify(out.slice(0,6),null,1));}}
console.log(process.env.CFG,'recorridos',walks,'colocaciones',placed,'únicos',uniq,'| aceptados',out.length);
for(const v of out.slice(0,2)){console.log(v.map.join('\n'),'\nem',JSON.stringify(v.em),'| pasos',v.len,'ajá',v.aha,'azar',v.azar+'%','\n');}
