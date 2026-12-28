const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:390,height:780}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.evaluate(()=>{save.seen=MECH.map(m=>m.k);persist();startLevel(2);closeModal();});await p.waitForTimeout(500);
const sol=await p.evaluate(()=>SOLS[LEVELS[2].name]);const K={U:'ArrowUp',R:'ArrowRight',D:'ArrowDown',L:'ArrowLeft'};
await p.waitForTimeout(1500); // pensando sin mover: no cuenta
await p.keyboard.press(K[sol[0]]);await p.waitForTimeout(3000); // 3 s pensando tras el primer paso
for(const ch of sol.slice(1)){await p.keyboard.press(K[ch]);await p.waitForTimeout(300);}
await p.waitForSelector('[data-a=\"story\"]',{timeout:8000});await p.waitForTimeout(500);
const r=await p.evaluate(()=>({t:doneOf(2).t,a:doneOf(2).a,hud:document.body.innerText.includes('⏱'),entry:NET.entry(),code:null}));
console.log('tiempo guardado (s):',r.t,'intentos:',r.a,'¿se ve el reloj en pantalla?',r.hud,'| ranking tt/nt:',r.entry.tt,r.entry.nt);
const code=await p.evaluate(()=>exportSave());await p.evaluate(()=>{delete save.done[lvKey(2)];persist();});await p.evaluate(c=>importSave(c),code);
console.log('tras exportar e importar:',await p.evaluate(()=>JSON.stringify({t:doneOf(2).t,a:doneOf(2).a})));
// segunda vez con pista: no mejora el tiempo
await p.evaluate(()=>{startLevel(2);closeModal();});await p.waitForTimeout(300);
console.log('errores',errs);await b.close();})();
