// quita, una a una, las piezas de mecanismo que no aportan (auditoría por instancia) mientras el nivel siga teniendo solución única.  node cleanlevels.js 222 224 226 ...
const fs=require('fs'),path=require('path');const {parseLevel}=require('./core.js');const {nshort}=require('./genr.js');const {insight}=require('./insight.js');const {sol}=require('./auditlib.js');const {auditInst,without,instances}=require('./instaudit.js');
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');const LEVELS=eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const out={};
for(const f of process.argv.slice(2).map(Number)){ let d=JSON.parse(JSON.stringify(LEVELS[f-1])); const removed=[];
  for(let g=0;g<12;g++){ const base=sol(d); const bad=auditInst(d,base); if(!bad.length) break; const m=bad[0].match(/^(.)@\((\d+),(\d+)\)/); const c=m[1],x=+m[2],y=+m[3];
    const inst=instances(d).find(q=>q.c===c&&q.x===x&&q.y===y); const e=without(d,inst); const ns=nshort(e,150000); if(!ns||ns.count!==1) break; d=e; removed.push(c+'('+x+','+y+')'); }
  let ins=null,L=null; try{ ins=insight(d); }catch(e){}
  const ns=nshort(d,150000); console.log(f,d.name,'| quitadas:',removed.join(' ')||'—','| pasos',ns?ns.len:'?','| ajá',ins?ins.aha:'?','| esfuerzo x'+(ins?ins.effortRatio:'?'),'| quedan sin aportar:',auditInst(d).length);
  out[f]=d; }
fs.writeFileSync('/tmp/cleaned.json',JSON.stringify(out));
