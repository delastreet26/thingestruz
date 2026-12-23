const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:2})).newPage();
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.evaluate(()=>{save.seen=[];persist();renderMap();startLevel(0);});await p.waitForTimeout(500);
const el=await p.$('#demoCv');
for(let i=0;i<6;i++){await el.screenshot({path:'/tmp/demo_'+i+'.png'});await p.waitForTimeout(330);}
await b.close();})();
