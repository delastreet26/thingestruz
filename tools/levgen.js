// niveles con palancas numeradas, rayos/ventiladores por grupo y piezas sueltas. Configuraciones en levgen.json:  CFG=l1 node levgen.js [segundos]
// cfg: {w,h,floors?,nk (palancas),em:[grupos de rayos],fan:[grupos de ventiladores],pieces:"MIF",minl,maxl,aha,pv}
const fs=require('fs'),path=require('path');const {parseLevel}=require('./core.js');const {nshort,solveInfo}=require('./genr.js');const {insight}=require('./insight.js');const {audit}=require('./auditlib.js');const {auditInst}=require('./instaudit.js');
const C=JSON.parse(fs.readFileSync(path.resolve(__dirname,'levgen.json'),'utf8'))[process.env.CFG];if(!C){console.log('configuración desconocida');process.exit(1);}
const SEC=+process.argv[2]||200,W=C.w,floors=C.floors||[C.h],NK=C.nk===undefined?2:C.nk,PV=C.pv===undefined?.1:C.pv;
const rows=[];floors.forEach((n,i)=>{for(let k=0;k<n;k++)rows.push(i);if(i<floors.length-1)rows.push(-1);});const H=rows.length;
const rint=n=>Math.random()*n|0;const out=[];const t0=Date.now();let tries=0,uniq=0;const seen=new Set();
while(Date.now()-t0<SEC*1000){tries++;const m=Array.from({length:H},(_,y)=>Array.from({length:W},()=>rows[y]===-1?'-':(Math.random()<PV?'#':'.')));
  const put=(ch,f)=>{for(let k=0;k<40;k++){const x=rint(W),y=rint(H);if(rows[y]<0)continue;if(f!==undefined&&rows[y]!==f)continue;if(m[y][x]==='.'||m[y][x]==='#'){m[y][x]=ch;return [x,y];}}return null;};
  const f0=C.floors?0:undefined,f1=C.floors?floors.length-1:undefined;let ok=true;
  ok=ok&&put('S',f0)&&put('E',f1);
  for(let k=0;k<NK&&ok;k++)ok=!!put('K',C.leverFloor===undefined?undefined:C.leverFloor);
  const em=[],fan=[];
  for(const g of (C.em||[])){const p=put('Z',C.emFloor);if(!p){ok=false;break;}em.push(p);}
  for(const g of (C.fan||[])){const p=put('V',C.fanFloor);if(!p){ok=false;break;}fan.push(p);}
  for(const ch of (C.pieces||'')){if(!put(ch)){ok=false;break;}}
  if(C.hatch&&ok){const p=put('T',0);if(!p)ok=false;}
  if(!ok)continue;
  const map=m.map(r=>r.join(''));const kk=map.join('/');if(seen.has(kk))continue;seen.add(kk);
  // read order -> lists
  const emL=[],fanL=[];let ei=0,fi=0;for(const r of map)for(const c of r){if(c==='Z')emL.push('URDL'[rint(4)]+(C.em||[])[ei++]);if(c==='V')fanL.push('URDL'[rint(4)]+(C.fan||[])[fi++]);}
  const def={name:'n',map};if(NK)def.lever=Array.from({length:NK},(_,i)=>String(i+1));if(emL.length)def.em=emL;if(fanL.length)def.fan=fanL;
  let L;try{L=parseLevel(def);}catch(e){continue;}if(L.start<0||L.exit<0)continue;if(typeof zapped==='function'&&zapped(L,L.init,L.start))continue;
  const ns=nshort(def,150000);if(!ns||ns.count!==1||ns.len<(C.minl||10)||ns.len>(C.maxl||34))continue;uniq++;
  const ins=insight(def);if(!ins||ins.decorative.some(c=>!(C.ignore||'').includes(c))||ins.randomWin>1||ins.aha<(C.aha||45)||(ins.trapSteps||0)<(C.traps||0)||(ins.effortRatio||0)<(C.effort||0))continue;const inf=solveInfo(def,150000);if(C.audit!==false&&(audit(def).length||auditInst(def).length))continue;
  out.push({map,lever:def.lever,em:def.em,fan:def.fan,len:ns.len,aha:ins.aha,azar:ins.randomWin,sol:inf&&inf.path});out.sort((a,b)=>b.aha-a.aha||a.len-b.len);fs.writeFileSync('/tmp/lg_'+process.env.CFG+'.json',JSON.stringify(out.slice(0,8),null,1));}
console.log(process.env.CFG,'intentos',tries,'únicos',uniq,'aceptados',out.length);for(const v of out.slice(0,2))console.log(v.map.join('\n'),'\nem',JSON.stringify(v.em),'fan',JSON.stringify(v.fan),'pasos',v.len,'ajá',v.aha,'azar',v.azar+'%\n');
