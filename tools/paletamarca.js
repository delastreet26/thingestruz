const {chromium}=require('playwright');
const V={'Actual (violeta)':{}, 'Marca (azul noche, amarillo y cian)':{'--bg':'#0b0f1a','--panel':'#151c2e','--line':'#04060c','--fg':'#f3efe4','--muted':'#8d9ab8','--gold':'#ffc000','--mint':'#00c8ff','--stage':'#0f1626'}};
(async()=>{const b=await chromium.launch();let i=0;
for(const [n,vars] of Object.entries(V)){const p=await (await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:1})).newPage();
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
 await p.evaluate(v=>{for(const k in v) document.documentElement.style.setProperty(k,v[k]);save.creator=true;persist();renderMap();},vars);
 await p.waitForTimeout(400);await p.screenshot({path:'/tmp/pm_'+(i++)+'.png'});await p.context().close();}
await b.close();})();
