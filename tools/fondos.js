const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{save.creator=true;for(let i=0;i<170;i++) save.done[lvKey(i)]={stars:3,gems:0};persist();renderMap();});
let i=0;for(const z of [0,1,2,3,4,5,8,11]){
 await p.evaluate(z=>{const b=[...document.querySelectorAll('#towerIn .band')].find(x=>+x.dataset.z===z); b.scrollIntoView({block:'center'});},z);
 await p.waitForTimeout(1600);await p.screenshot({path:'/tmp/fz_'+(i++)+'.png'});}
console.log('errores',errs);await b.close();})();
