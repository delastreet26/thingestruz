// busca niveles NUEVOS desde cero con un conjunto de piezas fijas colocadas al azar:  TYPE=key node newlevel.js [segundos]
// requisitos: solución única, longitud en rango, ninguna pieza decorativa, el portal se usa en la solución, azar bajo, nota de ajá alta
const fs=require('fs'),path=require('path');const {parseLevel}=require('./core.js');const {nshort,solveInfo,evKinds}=require('./genr.js');const {insight}=require('./insight.js');
const SETS={
  key:{pieces:'PPCL',alpha:'...#',min:16,max:30},
  gate:{pieces:'PPoGG',alpha:'...#',min:16,max:30},
  keydouble:{pieces:'PPCL22',alpha:'...#',min:18,max:32},
  gatedouble:{pieces:'PPoG22',alpha:'...#',min:18,max:32},
  twokeys:{pieces:'PPQQCL',alpha:'...#',min:18,max:32},
  ice:{pieces:'PP====C L'.replace(' ',''),alpha:'...#X',min:16,max:30},
  bil:{pieces:'IFXX',alpha:'..XX=#',min:12,max:36,need:false,strict:true},
  two:{pieces:'IIFXX',alpha:'..XX#',min:14,max:38,need:false,strict:true},
  agua:{pieces:'I~~XX',alpha:'..XX#',min:12,max:36,need:false,strict:true},
  esquina:{pieces:'IIFXXX',alpha:'..X#',min:14,max:38,need:false,strict:true},
};
const T=process.env.TYPE||'key',SEC=+process.argv[2]||200,S=SETS[T];
const out=[];const t0=Date.now();let tries=0;const seen=new Set();
while(Date.now()-t0<SEC*1000){ tries++;
  const H=4+(Math.random()*3|0),W=4+(Math.random()*3|0); const g=Array.from({length:H},()=>Array(W).fill('?'));
  const cells=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)cells.push([y,x]);cells.sort(()=>Math.random()-.5);
  const pcs=['S','E',...S.pieces];let ok=true;for(const c of pcs){const p=cells.pop();g[p[0]][p[1]]=c;}
  const map=g.map(r=>r.map(c=>c==='?'?S.alpha[Math.random()*S.alpha.length|0]:c).join(''));const kk=map.join('/');if(seen.has(kk))continue;seen.add(kk);
  const def={name:'n',map};let L;try{L=parseLevel(def);}catch(e){continue;} if(L.start<0||L.exit<0) continue;
  const ns=nshort(def,80000);if(!ns||ns.count!==1||ns.len<S.min||ns.len>S.max) continue;
  const inf=solveInfo(def);if(!inf||!inf.path) continue; if(S.need!==false&&!evKinds(def,inf.path).has('portal')) continue;
  const ins=insight(def);if(!ins||ins.decorative.length||ins.randomWin>1||ins.aha<(S.aha||65)) continue;
  out.push({map,len:ns.len,aha:ins.aha,effort:ins.effortRatio,azar:ins.randomWin,trampas:ins.trapSteps,sol:inf.path});
  out.sort((a,b)=>b.aha-a.aha||b.len-a.len);
  fs.writeFileSync('/tmp/newlevel_'+T+'.json',JSON.stringify(out.slice(0,8),null,1)); }
console.log(T,'intentos',tries,'válidos',out.length);for(const v of out.slice(0,3)){console.log(v.map.join('\n'));console.log('pasos',v.len,'ajá',v.aha,'esfuerzo x'+v.effort,'azar',v.azar+'%','trampas',v.trampas,'\n');}
