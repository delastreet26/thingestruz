// auditoría por INSTANCIA: quita cada pieza de mecanismo una a una y comprueba si la solución más corta cambia (si no cambia y sigue siendo única, la pieza no aporta nada).
// piezas que no son baldosa: rayo Z, palanca K, ventilador V, espejos M/N, botón de vía B, imán @; baldosas de polaridad a/e (se queda baldosa normal).
const fs=require('fs'),path=require('path');const {sol}=require('./auditlib.js');
const NEUT={Z:'#',K:'#',V:'#',M:'#',N:'#',B:'#','@':'#',a:'.',e:'.'};
const TILE={I:'.',F:'.',L:'.',C:'.',o:'.',G:'.','=':'.','2':'.'}; // piezas que son baldosa: se comparan con -1 paso de margen (solo con --weak)
const ARR={Z:'em',K:'lever',V:'fan',B:'btn'};
function instances(def,weak){ const out=[],cnt={}; def.map.forEach((row,y)=>{ for(let x=0;x<row.length;x++){ const c=row[x]; if(!NEUT[c]&&!(weak&&TILE[c])) continue; cnt[c]=(cnt[c]||0); out.push({c,x,y,k:cnt[c]++}); } }); return out; }
function without(def,inst){ const d=JSON.parse(JSON.stringify(def)); const r=d.map[inst.y]; d.map[inst.y]=r.slice(0,inst.x)+(NEUT[inst.c]||TILE[inst.c])+r.slice(inst.x+1);
  const a=ARR[inst.c]; if(a&&d[a]) d[a].splice(inst.k,1); if(inst.c==='B'&&d.stn&&false) {} ; return d; }
const plen=p=>p===null?null:String(p).split('#')[0].length;
function auditInst(def,base,weak){ if(base===undefined) base=sol(def); if(base===null) return []; const bad=[], L0=plen(base);
  for(const inst of instances(def,weak)){ const e=without(def,inst); const r=sol(e); if(r===base) bad.push(inst.c+'@('+inst.x+','+inst.y+') NO APORTA'); else if(weak&&r!==null&&Math.abs(plen(r)-L0)<=1) bad.push(inst.c+'@('+inst.x+','+inst.y+') débil (±'+Math.abs(plen(r)-L0)+')'); } return bad; }
module.exports={auditInst,without,instances};
if(require.main===module){
  const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');const LEVELS=eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
  const A=+process.argv[2]||1,B=+process.argv[3]||LEVELS.length;const flagged=[];let n=0;
  for(let i=A-1;i<B;i++){const d=LEVELS[i];if(!d.map.join('').match(/[ZKVMNB@aeIFLCoG=2]/))continue;n++;const pr=auditInst(d,undefined,process.argv.includes('--weak'));if(pr.length)flagged.push((i+1)+' '+d.name+': '+pr.join(' '));}
  console.log('niveles revisados:',n);console.log(flagged.length?('PIEZAS QUE NO APORTAN ('+flagged.length+' niveles):\n  '+flagged.join('\n  ')):'ninguna');
}
