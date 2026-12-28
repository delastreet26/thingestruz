const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:360,height:640},deviceScaleFactor:3});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.evaluate(()=>{save.seen=MECH.map(m=>m.k);persist();TEST={name:'prueba',tip:'',map:['.....','=....','S==#E','.....','~..=.'].map(r=>r),par:30};TEST_BIOME=8;startLevel(-1);closeModal();});
await p.waitForTimeout(900);
console.log('previsiones:',JSON.stringify(await p.evaluate(()=>slideInfo.map(s=>({d:s.d,celdas:s.cells.length,mortal:s.bad})))));
await p.screenshot({path:'/tmp/slide_a.png',clip:{x:0,y:90,width:360,height:330}});
// water case
await p.evaluate(()=>{TEST={name:'agua',tip:'',map:['.....','S==~E','.....'],par:30};startLevel(-1);closeModal();});await p.waitForTimeout(700);
console.log('agua:',JSON.stringify(await p.evaluate(()=>slideInfo.map(s=>({d:s.d,celdas:s.cells.length,mortal:s.bad})))));
await p.screenshot({path:'/tmp/slide_b.png',clip:{x:0,y:90,width:360,height:330}});
console.log('errores',errs);await b.close();})();
