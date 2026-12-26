const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const T=process.env.TOKEN;const base='http://127.0.0.1:8765/index.html';const errs=[];
async function run(label,url,pre){const c=await b.newContext({viewport:{width:390,height:780}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 if(pre) await p.addInitScript(pre);
 await p.goto(url);await p.waitForTimeout(500);
 for(let i=0;i<5;i++) await p.click('#logoTitle');await p.waitForTimeout(300);
 const r=await p.evaluate(()=>({owner:OWNER,creator:save.creator,abiertas:openByDay(),editor:!document.getElementById('bEdit').hidden,colores:!document.getElementById('bTheme').hidden,url:location.search}));
 console.log(label.padEnd(34),JSON.stringify(r));await c.close();}
await run('público (5 toques)',base);
await run('público (#creador)',base+'#creador');
await run('público con enlace equivocado',base+'?creador=nope');
await run('tú con el enlace secreto',base+'?creador='+T);
await run('público con save.creator guardado',base,()=>{localStorage.setItem('torre-baldosas-v2',JSON.stringify({creator:true,done:{}}));});
console.log('errores',errs);await b.close();})();
