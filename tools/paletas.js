// compara paletas de la interfaz (solo UI; el muñeco y las baldosas no cambian) sobre el mapa real
const {chromium}=require('playwright');
const V={
 'Actual':{},
 'A · Papel y tinta':{'--bg':'#f1e6d0','--panel':'#e3d3b3','--line':'#2b2118','--fg':'#2b2118','--muted':'#7a6648','--coral':'#c8452d','--coral-d':'#7d2a1a','--gold':'#e0a21a','--mint':'#2f8f83','--danger':'#b3261e','--stage':'#e9dcc0'},
 'B · Verde de consola':{'--bg':'#0f1f12','--panel':'#1a3320','--line':'#06110a','--fg':'#d7f0c2','--muted':'#7fa874','--coral':'#9bd24a','--coral-d':'#4f7d1f','--gold':'#e6e26a','--mint':'#6fd6a8','--danger':'#e0603a','--stage':'#142a19'},
 'C · Mar y sal':{'--bg':'#0b2a33','--panel':'#12414d','--line':'#05161b','--fg':'#f3efe4','--muted':'#8fb6bd','--coral':'#ff8f5a','--coral-d':'#b24e25','--gold':'#ffd166','--mint':'#7ee0c3','--danger':'#ff5a5f','--stage':'#0e3641'}};
(async()=>{const b=await chromium.launch();const out=[];
for(const [n,vars] of Object.entries(V)){const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(700);
 await p.evaluate(v=>{for(const k in v) document.documentElement.style.setProperty(k,v[k]); save.creator=true;persist();renderMap();},vars);
 await p.waitForTimeout(500);const f='/tmp/pal_'+out.length+'.png';await p.screenshot({path:f});out.push([n,f]);await p.context().close();}
await b.close();console.log(JSON.stringify(out));})();
