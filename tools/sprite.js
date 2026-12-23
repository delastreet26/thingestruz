// guarda el muñeco (aspecto por defecto) como PNG transparente en /tmp/brand/hero.png
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(700);
const u=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=24;miniSprite(c,()=>drawPlayer(4,5,2,0,false,{top:0,mid:0,bot:0}));return c.toDataURL();});
require('fs').writeFileSync('/tmp/brand/hero.png',Buffer.from(u.split(',')[1],'base64'));await b.close();console.log('ok');})();
