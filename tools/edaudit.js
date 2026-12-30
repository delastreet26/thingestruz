// el informe del editor marca las piezas que no aportan (por instancia)
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:390,height:780}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.evaluate(()=>{save.creator=true;persist();renderMap();openEditor();});
// nivel con un rayo y una palanca que no hacen nada (el rayo choca con la palanca): el informe debe señalarlos
await p.evaluate(()=>{edFromDef({name:'x',tip:'',map:['ZK...','Z....','K.S..','.....','.E..#'],em:['Rp','Rq'],lever:['1','2']});});
await p.click('#edSolve');await p.waitForTimeout(9000);console.log((await p.evaluate(()=>document.getElementById('edReport').innerText)).replace(/\n+/g,' | '));
// nivel bueno (221 reparado): no debe marcar nada
await p.evaluate(()=>{edFromDef({name:'y',tip:'',map:['##...','Z....','K.S..','.....','EZ..K'],em:['Rp','Rq'],lever:['1','2']});});
await p.click('#edSolve');await p.waitForTimeout(12000);console.log((await p.evaluate(()=>document.getElementById('edReport').innerText)).replace(/\n+/g,' | '));
console.log('errores',errs);await b.close();})();
