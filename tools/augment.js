// añade UNA pieza en cada casilla libre de un nivel base y se queda con las variantes de solución única donde todas las piezas aportan.
// node augment.js base.json M,N [minl]   -> lista ordenada por ajá/esfuerzo
const fs=require('fs');const {parseLevel}=require('./core.js');const {nshort}=require('./genr.js');const {insight}=require('./insight.js');const {auditInst}=require('./instaudit.js');const {audit}=require('./auditlib.js');
const base=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const pieces=(process.argv[3]||'M').split(',');const MINL=+process.argv[4]||0;const res=[];
for(const ch of pieces) for(let y=0;y<base.map.length;y++) for(let x=0;x<base.map[y].length;x++){ const c=base.map[y][x]; if(c!=='.'&&c!=='#') continue;
  const d=JSON.parse(JSON.stringify(base)); d.map[y]=d.map[y].slice(0,x)+ch+d.map[y].slice(x+1);
  let L; try{L=parseLevel(d);}catch(e){continue;} if(L.start<0||L.exit<0) continue; if(typeof zapped==='function'&&zapped(L,L.init,L.start)) continue;
  const ns=nshort(d,150000); if(!ns||ns.count!==1||ns.len<MINL) continue; if(auditInst(d).length||audit(d).length) continue;
  const ins=insight(d); if(!ins) continue; res.push({ch,x,y,len:ns.len,aha:ins.aha,traps:ins.trapSteps,effort:ins.effortRatio,azar:ins.randomWin,map:d.map}); }
res.sort((a,b)=>b.aha-a.aha||b.effort-a.effort);console.log(res.length,'variantes válidas');for(const r of res.slice(0,6)){console.log(r.ch,'en',r.x+','+r.y,'| pasos',r.len,'ajá',r.aha,'trampas',r.traps,'esf x'+r.effort,'azar',r.azar+'%');}
if(res[0]) fs.writeFileSync('/tmp/aug_best.json',JSON.stringify(res.slice(0,6)));
