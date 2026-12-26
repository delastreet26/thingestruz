const {chromium}=require('playwright');const path=require('path');
// el calendario solo se comprueba con NO_DAY_LIMIT=false: se activa en la página de prueba

(async()=>{const b=await chromium.launch();const errs=[];
for(const [label,iso,exp] of [['antes del lanzamiento','2027-01-10T10:00:00',15],['día de lanzamiento','2027-01-18T09:00:00',15],['día 2','2027-01-19T09:00:00',16],['día 10','2027-01-27T23:30:00',24],['día 200','2027-08-05T09:00:00',199]]){
 const c=await b.newContext({viewport:{width:390,height:780}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.clock.install({time:new Date(iso)});
 await p.route('**/index.html',async r=>{const f=require('fs').readFileSync(path.resolve(__dirname,'../index.html'),'utf8').replace('const NO_DAY_LIMIT=true','const NO_DAY_LIMIT=false');await r.fulfill({body:f,contentType:'text/html'});});await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
 const r=await p.evaluate(()=>{for(let i=0;i<LEVELS.length;i++) save.done[lvKey(i)]={stars:1,best:9};persist();renderMap();updateFoot();return {open:openByDay(),foot:document.getElementById('mapFoot').textContent,isOpen14:isOpen(14),isOpen15:isOpen(15),isOpen24:isOpen(24)};});
 console.log(label,JSON.stringify(r),r.open===exp?'OK':'FALLA (esperaba '+exp+')');await c.close();}
console.log('errores',errs);await b.close();})();
