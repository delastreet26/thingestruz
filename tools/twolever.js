// dos palancas numeradas que controlan un rayo (o ventilador) por separado o como interruptor conmutado:  GRP=x W H node twolever.js [segundos]
const fs=require('fs');const {parseLevel}=require('./core.js');const {nshort,solveInfo}=require('./genr.js');const {insight}=require('./insight.js');
const MINL=+process.env.MINL||10,MAXL=+process.env.MAXL||40,AHA=+process.env.AHA||50,NZ=+process.env.NZ||1,SEC=+process.argv[2]||200,W=+process.env.W||5,H=+process.env.H||6,GRP=process.env.GRP||'x',PV=+process.env.PV||.12;
const rint=n=>Math.random()*n|0;const out=[];const t0=Date.now();let tries=0,uniq=0;const seen=new Set();
while(Date.now()-t0<SEC*1000){tries++;const m=Array.from({length:H},()=>Array.from({length:W},()=>Math.random()<PV?'#':'.'));
  const put=ch=>{for(let k=0;k<30;k++){const x=rint(W),y=rint(H);if(m[y][x]==='.'){m[y][x]=ch;return;}}};
  put('S');put('E');put('K');put('K');for(let k=0;k<NZ;k++)put('Z');const extra=rint(2);for(let k=0;k<extra;k++)put('X');
  const map=m.map(r=>r.join(''));const kk=map.join('/')+GRP;if(seen.has(kk))continue;seen.add(kk);
  const g=GRP.length===1?GRP:GRP[rint(GRP.length)];
  const def={name:'n',map,lever:['1','2'],em:Array.from({length:NZ},(_,k)=>'URDL'[rint(4)]+(GRP.length===1?GRP:GRP[k%GRP.length]))};let L;try{L=parseLevel(def);}catch(e){continue;}if(L.start<0||L.exit<0)continue;
  const ns=nshort(def,150000);if(!ns||ns.count!==1||ns.len<MINL||ns.len>MAXL)continue;uniq++;
  const ins=insight(def);if(!ins||ins.decorative.length||ins.randomWin>1||ins.aha<AHA)continue;const inf=solveInfo(def,150000);
  out.push({map,lever:def.lever,em:def.em,len:ns.len,aha:ins.aha,azar:ins.randomWin,sol:inf&&inf.path});out.sort((a,b)=>b.aha-a.aha||b.len-a.len);fs.writeFileSync('/tmp/tl_'+(process.env.TAG||GRP)+'.json',JSON.stringify(out.slice(0,6),null,1));}
console.log(GRP,'intentos',tries,'únicos',uniq,'aceptados',out.length);for(const v of out.slice(0,2))console.log(v.map.join('\n'),'\nem',JSON.stringify(v.em),'pasos',v.len,'ajá',v.aha,'azar',v.azar+'%\n');
