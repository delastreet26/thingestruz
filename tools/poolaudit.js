// audita los niveles candidatos de nuevos/*.json que aún no están en la torre: única, piezas que aportan, ajá, trampas, esfuerzo, tamaño
const fs=require('fs'),path=require('path');const {parseLevel}=require('./core.js');const {nshort}=require('./genr.js');const {insight}=require('./insight.js');const {auditInst}=require('./instaudit.js');const {audit}=require('./auditlib.js');
const root=path.resolve(__dirname,'..');const rows=[];
for(const f of fs.readdirSync(path.join(root,'nuevos')).filter(f=>f.endsWith('.json'))){ let d; try{d=JSON.parse(fs.readFileSync(path.join(root,'nuevos',f),'utf8'));}catch(e){continue;} if(d.en_la_torre) continue;
  for(const n of (d.niveles||[])){ if(n.bad) continue; const def=Object.assign({name:n.id,map:n.map},n.extra||{}); let L; try{L=parseLevel(def);}catch(e){continue;} if(L.start<0||L.exit<0) continue; if(typeof zapped==='function'&&zapped(L,L.init,L.start)) continue;
    const ns=nshort(def,300000); if(!ns||ns.count!==1) continue; const bad=auditInst(def,undefined,true).concat(audit(def)); const ins=insight(def); if(!ins) continue;
    rows.push({f,id:n.id,name:n.name,w:Math.max(...n.map.map(r=>r.length)),h:n.map.length,len:ns.len,aha:ins.aha,tr:ins.trapSteps,ef:ins.effortRatio,az:ins.randomWin,bad:bad.length,badTxt:bad.join(' ')}); } }
rows.sort((a,b)=>(a.bad-b.bad)||(b.aha-a.aha)||(b.ef-a.ef));
for(const r of rows) console.log((r.f.replace('.json','')+':'+r.id).padEnd(26),r.name.padEnd(24),r.w+'x'+r.h,'pasos',String(r.len).padStart(2),'ajá',r.aha,'tr',r.tr,'esf x'+Math.round(r.ef),'azar',r.az,r.bad?('| AUDIT: '+r.badTxt):'| limpio');
