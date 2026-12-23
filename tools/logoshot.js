const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,dpr,name] of [[390,3,'a'],[360,2,'b'],[320,2,'c']]){
 const p=await (await b.newContext({viewport:{width:w,height:700},deviceScaleFactor:dpr})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(900);
 const r=await p.evaluate(()=>{const c=document.getElementById('logoCv');return [c.width,c.height,c.style.width,document.getElementById('logoTitle').clientWidth]});console.log(w,dpr,JSON.stringify(r));
 await p.screenshot({path:'/tmp/logo_'+name+'.png',clip:{x:0,y:0,width:w,height:230}});}
console.log('errores',errs);await b.close();})();
