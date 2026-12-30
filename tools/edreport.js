// el informe del editor cuenta los caminos mínimos; la palanca está en la pestaña Vías
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:390,height:780}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.evaluate(()=>{save.creator=true;persist();renderMap();openEditor();});
const r=await p.evaluate(()=>{const out={};
  const d1={name:'Desvío viejo',tip:'',map:['oGGG.','...NE','..2$#','.K.$#','..SZ#'],em:['U0']};edFromDef(d1);out.original=edShortest(edToDef(),200000);
  const d2={name:'Desvío nuevo',tip:'',map:['oGGG.','.#.NE','..2$#','K..$#','#.SZ#'],em:['U0']};edFromDef(d2);out.corregido=edShortest(edToDef(),200000);
  out.vias=ED_CATS.find(c=>c[0]==='vias')[2];return out;});
console.log(JSON.stringify(r));
await p.evaluate(()=>{edFromDef({name:'Desvío viejo',tip:'',map:['oGGG.','...NE','..2$#','.K.$#','..SZ#'],em:['U0']});});
await p.click('#edSolve');await p.waitForTimeout(6000);console.log((await p.evaluate(()=>document.getElementById('edReport').innerText)).replace(/\n+/g,' | '));
console.log('errores',errs);await b.close();})();
