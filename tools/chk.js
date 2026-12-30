// informe rápido de uno o varios niveles escritos a mano:  node chk.js '<json>' ['<json>' ...]   o   node chk.js archivo.json  (array)
const fs=require('fs');const {parseLevel}=require('./core.js');const {nshort,solveInfo}=require('./genr.js');const {insight}=require('./insight.js');const {sol}=require('./auditlib.js');const {auditInst}=require('./instaudit.js');
let defs=process.argv.slice(2).map(a=>a.trim().startsWith('{')?JSON.parse(a):JSON.parse(fs.readFileSync(a,'utf8'))).flat();
defs.forEach((d,i)=>{ let L; try{L=parseLevel(d);}catch(e){console.log(i,'ERROR',e.message);return;} const z=typeof zapped==='function'&&zapped(L,L.init,L.start);
  const ns=nshort(d,300000); if(!ns){console.log(i,d.name||'',z?'EMPIEZA ZAPEADO':'','sin solución');return;}
  const ins=insight(d); const bad=ns.count===1?auditInst(d):[];
  console.log(i,(d.name||'').padEnd(14),z?'ZAP! ':'',ns.count===1?'ÚNICA':'caminos '+ns.count,'pasos',ns.len,'| ajá',ins&&ins.aha,'trampas',ins&&ins.trapSteps,'esf x'+(ins&&ins.effortRatio),'azar',ins&&ins.randomWin+'%','| sin aportar:',bad.join(' ')||'—'); });
