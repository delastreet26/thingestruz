// plantillas con comodines para imanes y mezclas:  TPL=t1 node tplgen.js [segundos]   (plantillas en tplgen.json)
// tpl: {map:[...], wild:{"?":"..ae#","!":".."}, extra:{...}, need:"a", minl,maxl,aha,traps,ignore}
const fs=require('fs'),path=require('path');const {parseLevel}=require('./core.js');const {nshort,solveInfo}=require('./genr.js');const {insight}=require('./insight.js');const {audit}=require('./auditlib.js');const {auditInst}=require('./instaudit.js');
const T=JSON.parse(fs.readFileSync(path.resolve(__dirname,'tplgen.json'),'utf8'))[process.env.TPL];if(!T){console.log('plantilla desconocida');process.exit(1);}
const SEC=+process.argv[2]||200,wild=T.wild||{"?":"..ae#"};const rint=n=>Math.random()*n|0;const out=[];const t0=Date.now();let tries=0,uniq=0;const seen=new Set();
while(Date.now()-t0<SEC*1000){tries++;
  const map=T.map.map(r=>[...r].map(c=>wild[c]?wild[c][rint(wild[c].length)]:c).join(''));const all=map.join('');
  if(T.need&&![...T.need].every(c=>all.includes(c)))continue;const kk=map.join('/');if(seen.has(kk))continue;seen.add(kk);
  const def=Object.assign({name:'n',map},T.extra||{});let L;try{L=parseLevel(def);}catch(e){continue;}if(L.start<0||L.exit<0)continue;if(typeof zapped==='function'&&zapped(L,L.init,L.start))continue;
  const ns=nshort(def,150000);if(!ns||ns.count!==1||ns.len<(T.minl||8)||ns.len>(T.maxl||36))continue;uniq++;
  const ins=insight(def);if(!ins||ins.decorative.some(c=>!(T.ignore||'').includes(c))||ins.randomWin>1||ins.aha<(T.aha||40)||(ins.trapSteps||0)<(T.traps||0))continue;const inf=solveInfo(def,150000);if(auditInst(def).length||audit(def).length)continue;
  out.push(Object.assign({map,len:ns.len,aha:ins.aha,azar:ins.randomWin,trampas:ins.trapSteps,sol:inf&&inf.path},T.extra||{}));out.sort((a,b)=>b.aha-a.aha||a.len-b.len);fs.writeFileSync('/tmp/tp_'+process.env.TPL+'.json',JSON.stringify(out.slice(0,8),null,1));}
console.log(process.env.TPL,'intentos',tries,'únicos',uniq,'aceptados',out.length);for(const v of out.slice(0,2))console.log(v.map.join('\n'),'\npasos',v.len,'ajá',v.aha,'trampas',v.trampas,'azar',v.azar+'%\n');
