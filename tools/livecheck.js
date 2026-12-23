const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('requestfailed',r=>errs.push('fallo '+r.url().slice(0,80)));
await p.goto(process.env.URL||'https://delastreet26.github.io/thingestruz/');await p.waitForTimeout(2500);
const info=await p.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();return {title:document.title,niveles:LEVELS.length,sw:!!reg,url:gameUrl(),og:document.querySelector('meta[property="og:image"]').content};});
console.log(JSON.stringify(info));await p.screenshot({path:'/tmp/live.png'});console.log('errores',errs);await b.close();})();
