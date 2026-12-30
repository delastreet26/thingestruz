// ¿cada palanca, rayo o ventilador por grupo cambia de verdad la solución? Quita el efecto de UNA pieza cada vez y compara.
const {solveInfo,nshort}=require('./genr.js');
const sol0=d=>{try{const r=solveInfo(d,200000);return r&&r.path!==undefined?r.path:null;}catch(e){return null;}};
// «igual» = misma solución más corta Y sigue siendo única (si al quitar la pieza aparecen caminos equivalentes, la pieza sí cerraba alternativas)
const sol=d=>{const p=sol0(d);if(p===null)return null;try{const ns=nshort(d,200000);return ns&&ns.count===1?p:p+'#'+(ns?ns.count:'?');}catch(e){return p;}};
function audit(d,base){ const problems=[]; if(base===undefined) base=sol(d); if(base===null) return problems;
  (d.em||[]).forEach((g,k)=>{ if(!/[pqrsPQRSxX01]/.test(g[1]))return; const e=JSON.parse(JSON.stringify(d)); e.em[k]=g[0]+'z'; if(sol(e)===base) problems.push('rayo '+(k+1)+' ('+g+')'); });
  (d.fan||[]).forEach((g,k)=>{ if(!/[pqrsPQRSxX01]/.test(g[1]))return; const e=JSON.parse(JSON.stringify(d)); e.fan[k]=g[0]+'z'+g.slice(2); if(sol(e)===base) problems.push('ventilador '+(k+1)+' ('+g+')'); });
  const used=new Set(((d.em||[]).concat(d.fan||[])).map(g=>String(g)[1]).join('').replace(/[pP]/g,'1').replace(/[qQ]/g,'2').replace(/[rR]/g,'3').replace(/[sS]/g,'4').replace(/[xX]/g,'12'));
  const free=['1','2','3','4'].find(c=>!used.has(c));
  if(d.lever&&free) d.lever.forEach((id,j)=>{ const e=JSON.parse(JSON.stringify(d)); e.lever[j]=free; if(sol(e)===base) problems.push('palanca '+(j+1)); });
  return problems; }
module.exports={audit,sol};
