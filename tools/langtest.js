const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];
// detection by phone language
for(const [loc,exp] of [['es-MX','es'],['es','es'],['en-GB','en'],['fr-FR','en'],['ja-JP','en'],['pt-BR','en']]){
 const c=await b.newContext({locale:loc,viewport:{width:390,height:780}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(500);
 const got=await p.evaluate(()=>[LANG,document.querySelector('#bGo')?.textContent,document.documentElement.lang]);console.log(loc,'→',got[0],exp===got[0]?'OK':'FALLA',JSON.stringify(got[1]).slice(0,40));await c.close();}
// switch language from the chip
const c=await b.newContext({locale:'es-ES',viewport:{width:390,height:780},deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.click('#bLang');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/lang_modal.png'});
await p.click('[data-a="en"]');await p.waitForTimeout(1200);console.log('tras elegir English:',await p.evaluate(()=>LANG+' | '+document.querySelector('#bGo').textContent.trim()+' | '+localStorage.getItem('thingestruz-lang')));
await p.screenshot({path:'/tmp/en_map.png'});
await p.evaluate(()=>{save.creator=true;save.seen=MECH.map(m=>m.k);persist();renderMap();startLevel(0);});await p.waitForTimeout(700);await p.screenshot({path:'/tmp/en_game.png'});
const sol=await p.evaluate(()=>SOLS[LEVELS[0].name]);const keys={U:'ArrowUp',R:'ArrowRight',D:'ArrowDown',L:'ArrowLeft'};
for(const ch of sol){await p.keyboard.press(keys[ch]);await p.waitForTimeout(350);}
await p.waitForSelector('[data-a="story"]',{timeout:8000});await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/en_win.png'});
await p.evaluate(()=>{closeModal();openSkin();});await p.waitForTimeout(400);await p.screenshot({path:'/tmp/en_skin.png'});
console.log('errores',errs);await b.close();})();
