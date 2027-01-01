// comprueba todas las variantes de VARIANTS: la solución guardada gana, no empiezan dentro de un rayo y la solución mínima es única
const fs=require('fs'),path=require('path');const core=require('./core.js');const {parseLevel,tryMove}=core;const {nshort}=require('./genr.js');
const h=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
const LEVELS=eval(h.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);const V=JSON.parse(h.match(/const VARIANTS=(\{.*?\});\n/)[1]);
let n=0,bad=[];for(const [nm,vs] of Object.entries(V)){const base=LEVELS.find(l=>l.name===nm);if(!base){bad.push(nm+': sin planta');continue;}
 for(const v of vs){n++;const d=Object.assign({},base,{map:v.map}); if(v.em) d.em=v.em; if(v.fan) d.fan=v.fan;const L=parseLevel(d);let s=L.init;let ok=false;
  if(core.zapped&&core.zapped(L,L.init,L.start)){bad.push(v.id+' empieza en un rayo');continue;}
  for(const c of v.sol){const r=tryMove(L,s,+c);if(!r||r.s.dead)break;s=r.s;if(s.win){ok=true;break;}}
  if(!ok)bad.push(v.id+' la solución no gana');else if(!v.edit){const ns=nshort(d,60000);if(!ns||ns.count!==1||ns.len!==v.sol.length)bad.push(v.id+' no única/longitud '+(ns&&ns.count));}}}
console.log('variantes',n,'malas',bad.length,bad.slice(0,10));
