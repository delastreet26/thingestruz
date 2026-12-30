// girar y voltear el tablero en el editor: la solución más corta debe ser igual antes y después
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:390,height:780}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.evaluate(()=>{save.creator=true;persist();renderMap();openEditor();});
const r=await p.evaluate(()=>{
  const out={checked:0,bad:[],skipped:0,multi:0,tested:{}};
  const want=/[JVWZMN^>v<Uu=IFo]/;
  for(let i=0;i<LEVELS.length;i++){ const l=LEVELS[i]; if(l.brake) continue;
    const all=l.map.join(''); if(all.includes('-')){ out.multi++; continue; }
    if(!(want.test(all)||i%12===0)) continue;
    edFromDef(l); const d0=edToDef(); const n0=edBfs(d0,60000); if(typeof n0!=='number'){ out.skipped++; continue; }
    for(const k of ['rot','fh','fv','rot','rot']){ edTransform(k); if(ED.cells.length!==ED.h) out.bad.push('tamaño'); if(/[VWJ]/.test(all)&&k!=='rot'&&false) continue; const d=edToDef(); const n=edBfs(d,60000); out.checked++; out.tested[k]=(out.tested[k]||0)+1;
      if(n!==n0){ out.bad.push((i+1)+':'+l.name+':'+k+':'+n0+'→'+n); break; } }
  }
  return out;});
console.log(JSON.stringify(r));console.log('errores',errs);await b.close();})();
