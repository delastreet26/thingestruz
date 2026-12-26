const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const keys={U:'ArrowUp',R:'ArrowRight',D:'ArrowDown',L:'ArrowLeft'};
for(const lang of ['es','en']){
 const c=await b.newContext({viewport:{width:390,height:780},locale:lang});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?lang='+lang);await p.waitForTimeout(500);
 await p.evaluate(()=>{save.creator=true;save.seen=MECH.map(m=>m.k);persist();});
 const bosses=await p.evaluate(()=>LEVELS.map((_,i)=>i).filter(isBoss).length);
 // 1) perfect run on floor 10
 await p.evaluate(()=>{startLevel(9);closeModal();});await p.waitForTimeout(300);
 const sol=await p.evaluate(()=>SOLS[LEVELS[9].name]);for(const ch of sol){await p.keyboard.press(keys[ch]);await p.waitForTimeout(250);}
 await p.waitForSelector('.mgLine',{timeout:6000});await p.waitForTimeout(1500);
 const t1=await p.evaluate(()=>({line:document.querySelector('.mgLine').textContent,mg:doneOf(9).mg,total:gemsTotal(),wallet:gemWallet()}));
 await p.screenshot({path:'/tmp/mg_'+lang+'.png'});
 // 2) floor 20, win with a detour: no gem
 await p.evaluate(()=>{closeModal();startLevel(19);closeModal();});await p.waitForTimeout(300);
 const info=await p.evaluate(()=>({max:masteryMax(19)}));
 // 3) export/import keeps it
 const code=await p.evaluate(()=>exportSave());
 await p.evaluate(()=>{delete save.done[lvKey(9)];persist();});
 const before=await p.evaluate(()=>gemsTotal());
 await p.evaluate(c=>importSave(c),code);
 const after=await p.evaluate(()=>({mg:doneOf(9).mg,total:gemsTotal()}));
 console.log(lang,'jefes',bosses,JSON.stringify(t1),'| max planta 20:',info.max,'| import:',before,'->',JSON.stringify(after));
 await c.close();}
console.log('errores',errs);await b.close();})();
