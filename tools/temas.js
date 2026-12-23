const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];let i=0;
for(const t of ['marca','violeta','mar']){const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'?tema='+t);await p.waitForTimeout(900);
 await p.evaluate(()=>{save.creator=true;persist();renderMap();});await p.waitForTimeout(500);await p.screenshot({path:'/tmp/th_'+(i++)+'.png'});await p.context().close();}
// the game screen with the default theme
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
await p.evaluate(()=>{save.creator=true;save.seen=MECH.map(m=>m.k);persist();renderMap();startLevel(194);});await p.waitForTimeout(800);await p.screenshot({path:'/tmp/th_game.png'});
// the button cycles themes
await p.evaluate(()=>{show('map');renderMap();});console.log('tema inicial',await p.evaluate(()=>THEME_KEY));await p.click('#bTheme');console.log('tras pulsar',await p.evaluate(()=>THEME_KEY));
console.log('errores',errs);await b.close();})();
