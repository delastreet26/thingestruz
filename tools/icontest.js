const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const c=await b.newContext({locale:process.env.L||'es',viewport:{width:390,height:780},deviceScaleFactor:2});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
// sheet of all icons, big
await p.evaluate(()=>{const d=document.createElement('div');d.id='sheet';d.setAttribute('data-notr-ic','');d.style.cssText='position:fixed;inset:0;z-index:99999;background:#10163a;display:grid;grid-template-columns:repeat(5,1fr);gap:10px;padding:14px;align-content:start';
 for(const k in ICON_GRID){const s=document.createElement('div');s.style.cssText='display:flex;flex-direction:column;align-items:center;color:#fff;font:10px monospace';const i=document.createElement('span');i.className='ic i-'+k;i.style.cssText='width:60px;height:60px;color:#FFC000';s.appendChild(i);s.appendChild(document.createTextNode(k));d.appendChild(s);}
 document.body.appendChild(d);});
await p.waitForTimeout(200);await p.screenshot({path:'/tmp/ic_sheet.png'});
await p.evaluate(()=>document.getElementById('sheet').remove());
await p.screenshot({path:'/tmp/ic_map.png'});
await p.evaluate(()=>{save.creator=true;save.seen=MECH.map(m=>m.k);persist();renderMap();startLevel(4);});await p.waitForTimeout(600);await p.screenshot({path:'/tmp/ic_game.png'});
await p.evaluate(()=>{closeModal();openSkin();});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/ic_skin.png'});
await p.evaluate(()=>{closeModal();openSaveBox();});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/ic_save.png'});
await p.evaluate(()=>{closeModal();openRank();});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/ic_rank.png'});
console.log('errores',errs);await b.close();})();
