// diseña niveles grandes a partir de un esqueleto:  SK=reloj node bigdesign.js [segundos]   (esqueletos en bigsk.json)
// '?' = casilla al azar del alfabeto del esqueleto. Exige: solución única, longitud en rango, un portal usado, ninguna pieza decorativa,
// azar < 1 % y nota de ajá ≥ 70. Escribe los mejores en /tmp/big_<SK>.json
const fs=require('fs'),path=require('path');const {parseLevel}=require('./core.js');const {nshort,solveInfo,evKinds}=require('./genr.js');const {insight}=require('./insight.js');
const SK=JSON.parse(fs.readFileSync(path.resolve(__dirname,'bigsk.json'),'utf8'))[process.env.SK];if(!SK){console.log('esqueleto desconocido');process.exit(1);}
const SEC=+process.argv[2]||280;const out=[];const t0=Date.now();let tries=0,parsed=0,uniq=0,aborted=0;const seen=new Set();
while(Date.now()-t0<SEC*1000){ tries++;
  const alpha=SK.alpha; const map=SK.map.map(r=>[...r].map(c=>c==='?'?alpha[Math.random()*alpha.length|0]:c).join(''));const kk=map.join('/');if(seen.has(kk))continue;seen.add(kk);
  const def=Object.assign({name:'n'},SK.extra||{},{map});let L;try{L=parseLevel(def);}catch(e){continue;}if(L.start<0||L.exit<0)continue;parsed++;
  const ns=nshort(def,250000); if(ns===null){aborted++;continue;} if(!ns||ns.count!==1||ns.len<SK.min||ns.len>SK.max)continue; uniq++;
  const inf=solveInfo(def,250000);if(!inf||!inf.path)continue; if(SK.need!==false&&!evKinds(def,inf.path).has(SK.need||'portal'))continue;
  const ins=insight(def);if(!ins||(SK.strict?ins.decorative.length:ins.decorative.some(c=>c!=='X'))||ins.randomWin>1||ins.aha<(SK.aha||70))continue;
  out.push({map,len:ns.len,aha:ins.aha,effort:ins.effortRatio,azar:ins.randomWin,trampas:ins.trapSteps,sol:inf.path});
  out.sort((a,b)=>b.aha-a.aha||b.len-a.len);fs.writeFileSync('/tmp/big_'+process.env.SK+'.json',JSON.stringify(out.slice(0,6),null,1)); }
console.log(process.env.SK,'intentos',tries,'válidos de forma',parsed,'únicos en rango',uniq,'abortados por tamaño',aborted,'| aceptados',out.length);
for(const v of out.slice(0,2)){console.log(v.map.join('\n'));console.log('pasos',v.len,'ajá',v.aha,'esfuerzo x'+v.effort,'azar',v.azar+'%','trampas',v.trampas,'\n');}
