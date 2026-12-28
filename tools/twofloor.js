// niveles de dos o tres pisos con escotillas y bloques de hielo:  CFG=t1 node twofloor.js [segundos]
// coloca las piezas al azar en pisos pequeños; exige solución única, ninguna pieza decorativa, azar bajo y ajá alto.
const fs=require('fs'),path=require('path');const {parseLevel}=require('./core.js');const {nshort,solveInfo}=require('./genr.js');const {insight}=require('./insight.js');
const CFS=JSON.parse(fs.readFileSync(path.resolve(__dirname,'twofloor.json'),'utf8'));const CF=CFS[process.env.CFG];if(!CF){console.log('configuración desconocida');process.exit(1);}
const SEC=+process.argv[2]||280,W=CF.w,floors=CF.floors;const rows=[];floors.forEach((n,i)=>{for(let k=0;k<n;k++)rows.push(i);if(i<floors.length-1)rows.push(-1);});const H=rows.length;
const rint=n=>Math.random()*n|0;const out=[];const t0=Date.now();let tries=0,parsed=0,uniq=0;const seen=new Set();
const cellsOf=(f)=>{const o=[];for(let y=0;y<H;y++)if(rows[y]===f)for(let x=0;x<W;x++)o.push(y*W+x);return o;};
while(Date.now()-t0<SEC*1000){tries++;const g=Array.from({length:H},(_,y)=>Array(W).fill(rows[y]===-1?'-':'?'));
  const free=new Set();for(let y=0;y<H;y++)if(rows[y]>=0)for(let x=0;x<W;x++)free.add(y*W+x);
  const put=(c,ch)=>{g[c/W|0][c%W]=ch;free.delete(c);};const pick=f=>{const cs=cellsOf(f).filter(c=>free.has(c));return cs.length?cs[rint(cs.length)]:null;};
  let ok=true;
  for(const [ch,f] of CF.fixed){const c=pick(f===-1?rint(floors.length):f);if(c===null){ok=false;break;}put(c,ch);}
  if(!ok)continue;
  for(const lf of (CF.lifts||[])){ // lift between floors lf=[f1,f2]: same column and same relative row
    const [f1,f2]=lf;const c1=pick(f1);if(c1===null){ok=false;break;}const rel=(c1/W|0)-cellsOf(f1)[0]/W|0, x=c1%W;const c2=cellsOf(f2)[0]+rel*W+x;if(!free.has(c2)){ok=false;break;}put(c1,'Y');put(c2,'y');}
  if(!ok)continue;
  const map=g.map(r=>r.map(c=>c==='?'?CF.alpha[rint(CF.alpha.length)]:c).join(''));const kk=map.join('/');if(seen.has(kk))continue;seen.add(kk);
  const def={name:'n',map};let L;try{L=parseLevel(def);}catch(e){continue;}if(L.start<0||L.exit<0)continue;parsed++;
  const ns=nshort(def,200000);if(!ns||ns.count!==1||ns.len<(CF.min||12)||ns.len>(CF.max||44))continue;uniq++;
  const ins=insight(def);if(!ins||ins.decorative.some(c=>!(CF.ignore||'').includes(c))||ins.randomWin>1||ins.aha<(CF.aha||50))continue;const inf=solveInfo(def,200000);
  out.push({map,len:ns.len,aha:ins.aha,effort:ins.effortRatio,azar:ins.randomWin,trampas:ins.trapSteps,sol:inf&&inf.path});out.sort((a,b)=>b.aha-a.aha||b.len-a.len);fs.writeFileSync('/tmp/tf_'+process.env.CFG+'.json',JSON.stringify(out.slice(0,6),null,1));}
console.log(process.env.CFG,'intentos',tries,'con forma válida',parsed,'únicos en rango',uniq,'| aceptados',out.length);
for(const v of out.slice(0,2)){console.log(v.map.join('\n'));console.log('pasos',v.len,'ajá',v.aha,'esfuerzo x'+v.effort,'azar',v.azar+'%','\n');}
