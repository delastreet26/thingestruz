// graba un vídeo vertical (9:16) resolviendo una planta: N=15 LANG=es CAP="texto" node reel.js  -> reels/planta-N-es.mp4
const {chromium}=require('playwright');const path=require('path'),fs=require('fs'),cp=require('child_process');
const N=+process.env.N||15, LANG=process.env.LANG_REEL||'es', STEP=+process.env.STEP||430;
const out=path.resolve(__dirname,'../reels');fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();const tmp=fs.mkdtempSync('/tmp/reel-');
const c=await b.newContext({viewport:{width:360,height:640},deviceScaleFactor:1,locale:LANG,recordVideo:{dir:tmp,size:{width:360,height:640}}});const p=await c.newPage();
await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?lang='+LANG);await p.waitForTimeout(600);
await p.evaluate(n=>{save.creator=true;save.seen=MECH.map(m=>m.k);persist();renderMap();startLevel(n-1);closeModal();},N);await p.waitForTimeout(500);
const T=LANG==='es'?{top:'¿Sabrías resolverla?',end:'Juega gratis',steps:'pasos'}:{top:'Can you solve it?',end:'Play free',steps:'steps'};
const sol=await p.evaluate(n=>SOLS[LEVELS[n-1].name],N);
await p.evaluate(([t,sub])=>{const d=document.createElement('div');d.id='cap';d.setAttribute('data-notr','');d.style.cssText='position:fixed;left:0;right:0;bottom:70px;z-index:99999;text-align:center;font:700 22px/1.2 "Press Start 2P",monospace;color:#FFC000;text-shadow:3px 3px 0 #0b0f2a,-2px -2px 0 #0b0f2a,2px -2px 0 #0b0f2a,-2px 2px 0 #0b0f2a;padding:0 12px';d.innerHTML=t+'<div style="font-size:11px;color:#fff;margin-top:10px">'+sub+'</div>';document.body.appendChild(d);},[T.top,'THINGESTRUZ!']);
await p.waitForTimeout(2200);await p.evaluate(()=>{document.getElementById('cap').style.opacity=0.0;});
const keys={U:'ArrowUp',R:'ArrowRight',D:'ArrowDown',L:'ArrowLeft'};
for(const ch of sol){await p.keyboard.press(keys[ch]);await p.waitForTimeout(STEP);}
await p.waitForTimeout(1800);
await p.evaluate(([t,u])=>{const e=document.createElement('div');e.setAttribute('data-notr','');e.style.cssText='position:fixed;inset:0;z-index:999999;background:#0b0f2a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;font-family:"Press Start 2P",monospace';
 e.innerHTML='<div style="font-size:26px;color:#FFC000;text-shadow:3px 3px 0 #000">THING<span style="color:#00C8FF">ESTRUZ!</span></div><div style="font-size:14px;color:#fff">'+t+'</div><div style="font-size:8px;color:#00C8FF;line-height:1.6">'+u+'</div>';document.body.appendChild(e);},[T.end,'delastreet26.github.io/thingestruz']);
await p.waitForTimeout(2600);
const v=p.video();await c.close();const src=await v.path();await b.close();
const dst=path.join(out,`planta-${N}-${LANG}.mp4`);
cp.execSync(`ffmpeg -y -loglevel error -i ${src} -vf "scale=1080:1920:flags=bicubic,fps=30" -c:v libx264 -pix_fmt yuv420p -crf 20 ${dst}`);
console.log(dst,sol.length+' '+T.steps);})();
