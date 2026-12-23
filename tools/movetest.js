// prueba la entrada táctil: desliza en diagonal, desliza desde lejos, toca una baldosa vecina, y enseña el tutorial
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:780},hasTouch:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.evaluate(()=>{save.seen=[];persist();renderMap();startLevel(1);});await p.waitForTimeout(900);
await p.screenshot({path:'/tmp/tut1.png'});await p.waitForTimeout(1100);await p.screenshot({path:'/tmp/tut2.png'});
await p.click('#card [data-a="ok"]');await p.waitForTimeout(500);
const pos=()=>p.evaluate(()=>S.p);
const swipe=async(x0,y0,x1,y1)=>{await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move((x0+x1)/2,(y0+y1)/2,{steps:3});await p.mouse.move(x1,y1,{steps:3});await p.mouse.up();await p.waitForTimeout(500);};
console.log('inicio',await pos());
await swipe(300,600,360,630);console.log('diagonal abajo-derecha (60x30) →',await pos());   // lejos del muñeco, dominante horizontal: derecha
await swipe(100,300,110,380);console.log('casi vertical hacia abajo →',await pos());
const info=await p.evaluate(()=>{const r=cv.getBoundingClientRect();const [qx,qy]=cxy(S.p);return {x:r.left+(bx+(PADX+(qx+1)*CELL+8)*scale)/dpr,y:r.top+(by+(PADT+qy*CELL+8)*scale)/dpr,p:S.p};});
await p.mouse.click(info.x,info.y);await p.waitForTimeout(500);console.log('toque en la baldosa de la derecha →',await pos());
console.log('errores',errs);await b.close();})();
