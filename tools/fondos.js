// capturas del mapa en varias zonas (cabecera + fondo) y de una planta en juego
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{save.creator=true;for(let i=0;i<199;i++) save.done[lvKey(i)]={stars:3,gems:0};persist();renderMap();});await p.waitForTimeout(500);
const zs=(process.env.ZS||'0,3,6,8,9,12,13,17,18,19,11,15').split(',').map(Number);let i=0;
for(const z of zs){
 await p.evaluate(z=>{const b=[...document.querySelectorAll('#towerIn .band')].find(x=>+x.dataset.z===z);document.getElementById('tower').scrollTop=b.offsetTop-60;},z);
 await p.waitForTimeout(2300);await p.screenshot({path:'/tmp/fz_'+(i++)+'.png'});}
console.log('errores',errs);await b.close();})();
