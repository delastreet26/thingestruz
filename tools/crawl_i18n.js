// recorre las pantallas con el idioma indicado y lista los textos que siguen en español (sin traducir)
// uso: LANG=en node crawl_i18n.js
const {chromium}=require('playwright');const path=require('path');
const LANG=process.env.LANG_TEST||'en';
const ES=/[áéíóúñ¿¡ÁÉÍÓÚÑ]|\b(el|la|los|las|de|del|que|con|para|por|una|un|tu|tus|se|te|no|es|en|al|más|hay|solo|puedes|baldosa|planta|plantas|pasos|racha|días|gemas|toca|elige|abre|pisa|cada|sobre|desde|hasta)\b/i;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:780},locale:LANG});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?lang='+LANG);await p.waitForTimeout(900);
const found=new Map(); 
const scan=async(tag)=>{ const r=await p.evaluate((src)=>{const re=new RegExp(src,'i');const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const e=n.parentElement;if(!e||e.closest('script,style,textarea,#editScreen,[data-notr]'))continue;const t=n.nodeValue.trim();if(t.length>1&&/[A-Za-zÀ-ÿ]{2}/.test(t))out.push(t);}
  for(const e of document.querySelectorAll('[aria-label],[title],[placeholder]')){ if(e.closest('#editScreen,[data-notr]'))continue; for(const a of ['aria-label','title','placeholder']){const v=e.getAttribute(a);if(v&&/[A-Za-zÀ-ÿ]{2}/.test(v))out.push('@'+a+': '+v);} } return out;},ES.source);
  for(const t0 of r){ const t=t0.replace(/-?\d+/g,'N'); if(!found.has(t)) found.set(t,tag); } };
await scan('inicio');
// map in several states
await p.evaluate(()=>{save.creator=true;persist();renderMap();});await p.waitForTimeout(400);await scan('mapa creador');
await p.evaluate(()=>{save.creator=false;for(let i=0;i<12;i++) save.done[lvKey(i)]={stars:3,gems:i%2,best:20};persist();renderMap();});await p.waitForTimeout(400);await scan('mapa progreso');
// modals
for(const [tag,js] of [
 ['idioma','openLang()'],['skin','openSkin()'],['ranking','openRank()'],['guardar','openSaveBox()'],['instalar','openInstall()']]){
 await p.evaluate(js);await p.waitForTimeout(500);await scan(tag);await p.evaluate(()=>closeModal());}
for(const plat of ['ios','android']){ await p.evaluate(plat=>{INST.evt=null;INST.ios=()=>plat==='ios';INST.android=()=>plat==='android';openInstall();},plat);await p.waitForTimeout(300);await scan('instalar '+plat);await p.evaluate(()=>closeModal()); }
// skin modal: every item of every part
await p.evaluate(()=>{save.creator=true;persist();});
const nsk=await p.evaluate(()=>({top:SKIN.top.length,mid:SKIN.mid.length,bot:SKIN.bot.length}));
await p.evaluate(()=>openSkin());await p.waitForTimeout(300);
for(const part of ['top','mid','bot']) for(let k=0;k<nsk[part];k++){ await p.evaluate(([part,k])=>{skinPreview[part]=k; document.querySelector('.skinRow[data-p=\"'+part+'\"] [data-d=\"1\"]').click(); document.querySelector('.skinRow[data-p=\"'+part+'\"] [data-d=\"-1\"]').click();},[part,k]);await p.waitForTimeout(30);await scan('skin '+part+k);}
await p.evaluate(()=>closeModal());
// intros
const nm=await p.evaluate(()=>MECH.length);
for(let k=0;k<nm;k++){ await p.evaluate(k=>{closeModal();showIntro(MECH[k]);},k);await p.waitForTimeout(80);await scan('intro '+k);}
await p.evaluate(()=>closeModal());
// every level: name, tip, hud
const nl=await p.evaluate(()=>LEVELS.length);
await p.evaluate(()=>{save.seen=MECH.map(m=>m.k);persist();});
for(let i=0;i<nl;i+=1){ await p.evaluate(i=>{startLevel(i);closeModal();},i);await p.waitForTimeout(25);await scan('planta '+(i+1)); }
// in-game: blocked messages, death modals, stuck, hint, timeout, win
await p.evaluate(()=>{startLevel(0);closeModal();});
const whys=await p.evaluate(()=>Object.keys(WHY));
for(const w of whys){ await p.evaluate(w=>{setTip(WHY[w],true);},w);await p.waitForTimeout(40);await scan('why '+w);}
const deaths=await p.evaluate(()=>Object.keys(DEATH));
for(const d of deaths){ await p.evaluate(d=>{over=false;loseFall(d);},d);await p.waitForTimeout(80);await scan('muerte '+d);await p.evaluate(()=>{closeModal();over=false;});}
await p.evaluate(()=>{over=false;timeOut();});await p.waitForTimeout(80);await scan('tiempo');await p.evaluate(()=>{closeModal();over=false;});
await p.evaluate(()=>{startLevel(9);closeModal();});await p.waitForTimeout(100);
await p.evaluate(()=>{try{showHint();}catch(e){}});await p.waitForTimeout(200);await scan('pista');await p.evaluate(()=>closeModal());
// win modal (play the solution)
await p.evaluate(()=>{startLevel(0);closeModal();});await p.waitForTimeout(300);
const sol=await p.evaluate(()=>SOLS[LEVELS[0].name]);const keys={U:'ArrowUp',R:'ArrowRight',D:'ArrowDown',L:'ArrowLeft'};
for(const ch of sol){await p.keyboard.press(keys[ch]);await p.waitForTimeout(350);}
await p.waitForSelector('[data-a="story"]',{timeout:8000}).catch(()=>{});await p.waitForTimeout(800);await scan('victoria');
await p.evaluate(()=>{toast('Resultado copiado. ¡Pégalo en tu chat!');});await scan('toast');
require('fs').writeFileSync('/tmp/crawl_'+LANG+'.json',JSON.stringify([...found.entries()]));console.log(found.size,'textos; errores',errs);
await b.close();})();
