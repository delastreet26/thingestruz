const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const keys={U:'ArrowUp',R:'ArrowRight',D:'ArrowDown',L:'ArrowLeft'};
const c=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(600);
await p.evaluate(()=>{save.creator=true;save.seen=MECH.map(m=>m.k);persist();renderMap();});await p.waitForTimeout(300);
console.log('botón visible:',await p.evaluate(()=>!document.getElementById('bVar').hidden));
await p.click('#bVar');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/var_form.png'});
await p.fill('#vTo','3');await p.fill('#vK','1');await p.click('[data-a="start"]');await p.waitForTimeout(1200);
let info=await p.evaluate(()=>({n:VAR.list.length,id:VAR.list[0]&&VAR.list[0].id,bar:!document.getElementById('varBar').hidden,txt:document.getElementById('varInfo').textContent}));console.log('lista',JSON.stringify(info));
await p.screenshot({path:'/tmp/var_play.png'});
// win the first one with its solution
const sol=await p.evaluate(()=>VAR.list[VAR.i].sol);for(const ch of sol){await p.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][+ch]);await p.waitForTimeout(260);}
await p.waitForSelector('[data-a="keep"]',{timeout:6000});await p.screenshot({path:'/tmp/var_win.png'});
await p.click('[data-a="keep"]');await p.waitForTimeout(900);
// discard second via bar
await p.click('#varBar [data-v="drop"]');await p.waitForTimeout(900);
// menu → copy text
await p.click('#varBar [data-v="menu"]');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/var_menu.png'});
const st=await p.evaluate(()=>({votes:VAR.votes,text:varText(),i:VAR.i,ls:localStorage.getItem('thingestruz-var')}));console.log(JSON.stringify(st));
console.log('errores',errs);await b.close();})();
