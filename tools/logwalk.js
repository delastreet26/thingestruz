// niveles con árboles caídos: recorrido + agua en medio + troncos en huecos.  node logwalk.js [segundos]
const fs=require('fs');const {parseLevel}=require('./core.js');const {nshort,solveInfo}=require('./genr.js');const {insight}=require('./insight.js');
const SEC=+process.argv[2]||200,W=+process.env.W||6,H=+process.env.H||5,NL=+process.env.NL||2,NW=+process.env.NW||3;
const rint=n=>Math.random()*n|0;const out=[];const t0=Date.now();let tries=0,uniq=0;const seen=new Set();
while(Date.now()-t0<SEC*1000){tries++;const m=Array.from({length:H},()=>Array.from({length:W},()=>Math.random()<.16?'#':'.'));
  const put=(ch)=>{for(let k=0;k<30;k++){const x=rint(W),y=rint(H);if(m[y][x]!=='S'&&m[y][x]!=='E'&&m[y][x]!=='t'&&m[y][x]!=='~'){m[y][x]=ch;return [x,y];}}};
  put('S');put('E');const logs=[];for(let k=0;k<NL;k++){put('t');}for(let k=0;k<NW;k++)put('~');
  const map=m.map(r=>r.join(''));const kk=map.join('/');if(seen.has(kk))continue;seen.add(kk);
  const lg=[];let nt=0;for(const r of map)for(const c of r)if(c==='t')lg.push('URDL'[rint(4)]);
  const def={name:'n',map,log:lg};let L;try{L=parseLevel(def);}catch(e){continue;}if(L.start<0||L.exit<0)continue;
  const ns=nshort(def,150000);if(!ns||ns.count!==1||ns.len<10||ns.len>40)continue;uniq++;
  const ins=insight(def);if(!ins||ins.decorative.length||ins.randomWin>1||ins.aha<45)continue;const inf=solveInfo(def,150000);
  out.push({map,log:lg,len:ns.len,aha:ins.aha,azar:ins.randomWin,sol:inf&&inf.path});out.sort((a,b)=>b.aha-a.aha||b.len-a.len);fs.writeFileSync('/tmp/lw.json',JSON.stringify(out.slice(0,6),null,1));}
console.log('intentos',tries,'únicos',uniq,'aceptados',out.length);for(const v of out.slice(0,3))console.log(v.map.join('\n'),'\nlog',JSON.stringify(v.log),'pasos',v.len,'ajá',v.aha,'azar',v.azar+'%\n');
