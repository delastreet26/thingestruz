// tráiler vertical 9:16 (~34 s): LANG_REEL=en|es node trailer.js  -> reels/trailer-<lang>.mp4 (con música propia)
const {chromium}=require('playwright');const path=require('path'),fs=require('fs'),cp=require('child_process');
const LANG=process.env.LANG_REEL||'en';
const TX={en:{h1:'STEP ON EVERY TILE',h2:'THEN FIND THE EXIT',h3:'SOUNDS EASY?',
  ice:'SLIPPERY ICE',fire:'FIRE VS ICE',ray:'LASERS',fan:'WIND',portal:'PORTALS',raft:'RAFTS',cart:'MINE CARTS',mirror:'MIRRORS',
  o1:'199 FLOORS',o2:'ONE RULE',o3:'PLAY FREE',sub:'new mechanics every zone'},
 es:{h1:'PISA TODAS LAS BALDOSAS',h2:'Y ENCUENTRA LA SALIDA',h3:'¿FÁCIL?',
  ice:'HIELO RESBALADIZO',fire:'FUEGO Y HIELO',ray:'RAYOS',fan:'VIENTO',portal:'PORTALES',raft:'BALSAS',cart:'VAGONETAS',mirror:'ESPEJOS',
  o1:'199 PLANTAS',o2:'UNA REGLA',o3:'JUEGA GRATIS',sub:'mecánicas nuevas en cada zona'}}[LANG];
const URL_TXT='delastreet26.github.io/thingestruz';
const out=path.resolve(__dirname,'../reels');fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();const tmp=fs.mkdtempSync('/tmp/trl-');
const c=await b.newContext({viewport:{width:360,height:640},deviceScaleFactor:1,locale:LANG,recordVideo:{dir:tmp,size:{width:360,height:640}}});const p=await c.newPage();
await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?lang='+LANG);await p.waitForTimeout(500);
await p.evaluate(()=>{save.creator=true;save.seen=MECH.map(m=>m.k);persist();renderMap();
  const st=document.createElement('style');st.textContent='@keyframes pop{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.15);opacity:1}100%{transform:scale(1);opacity:1}}@keyframes flash{0%{opacity:.9}100%{opacity:0}}.tcap{position:fixed;left:0;right:0;z-index:99999;text-align:center;font:400 21px/1.25 "Press Start 2P",monospace;color:#FFC000;text-shadow:3px 3px 0 #0b0f2a,-2px -2px 0 #0b0f2a,2px -2px 0 #0b0f2a,-2px 2px 0 #0b0f2a;padding:0 10px;animation:pop .35s ease-out both}.tfull{position:fixed;inset:0;z-index:99998;background:#0b0f2a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;text-align:center}.tflash{position:fixed;inset:0;z-index:100000;background:#fff;pointer-events:none;animation:flash .25s ease-out both}';document.head.appendChild(st);
  window.$cap=(txt,top,col)=>{document.querySelectorAll('.tcap').forEach(e=>e.remove());const d=document.createElement('div');d.className='tcap';d.setAttribute('data-notr','');d.style.top=top+'px';if(col)d.style.color=col;d.textContent=txt;document.body.appendChild(d);};
  window.$full=(html)=>{document.querySelectorAll('.tfull').forEach(e=>e.remove());const d=document.createElement('div');d.className='tfull';d.setAttribute('data-notr','');d.innerHTML=html;document.body.appendChild(d);};
  window.$flash=()=>{const d=document.createElement('div');d.className='tflash';document.body.appendChild(d);setTimeout(()=>d.remove(),300);};});
// pick one representative floor per mechanic: the first floor of the kind
const pick=await p.evaluate(()=>{const f=re=>LEVELS.findIndex(l=>re.test(l.map.join('')));return {ice:5,fire:16,ray:f(/Z/),fan:f(/V/),portal:f(/[PQ]/),raft:f(/b/),cart:f(/U/),mirror:f(/[MN]/)};});
console.log(JSON.stringify(pick));
const keys={U:'ArrowUp',R:'ArrowRight',D:'ArrowDown',L:'ArrowLeft'};
const W=ms=>p.waitForTimeout(ms);
// --- hook ---
const brand='<div style="font:400 24px/1 \'Press Start 2P\',monospace;color:#FFC000;text-shadow:3px 3px 0 #000">THING<span style="color:#00C8FF">ESTRUZ!</span></div>';
await p.evaluate(h=>$full(h),brand);await W(900);
await p.evaluate(t=>$full('<div class="tcap" style="position:static">'+t+'</div>'),TX.h1);await W(1500);
await p.evaluate(t=>$full('<div class="tcap" style="position:static;color:#00C8FF">'+t+'</div>'),TX.h2);await W(1500);
await p.evaluate(t=>$full('<div class="tcap" style="position:static;color:#FF5A3C;font-size:30px">'+t+'</div>'),TX.h3);await W(1400);
// --- floor 1 played for real ---
await p.evaluate(()=>{$flash();document.querySelectorAll('.tfull').forEach(e=>e.remove());startLevel(0);closeModal();});await W(500);
const s1=await p.evaluate(()=>SOLS[LEVELS[0].name]);for(const ch of s1){await p.keyboard.press(keys[ch]);await W(300);}await W(500);
// --- montage ---
for(const k of ['ice','fire','ray','fan','portal','raft','cart','mirror']){
  const idx=pick[k]; if(idx<0) continue;
  await p.evaluate(([i,t])=>{$flash();closeModal();startLevel(i);closeModal();$cap(t,96);},[idx,TX[k]]);await W(450);
  const sol=await p.evaluate(i=>SOLS[LEVELS[i].name],idx);const K=Math.min(sol.length,14);
  for(let i=0;i<K;i++){await p.keyboard.press(keys[sol[i]]);await W(210);}
  await W(250);
}
// --- outro ---
await p.evaluate(([a,b,c,u,sub])=>{$flash();$full('<div style="font:400 24px/1 \'Press Start 2P\',monospace;color:#FFC000;text-shadow:3px 3px 0 #000">THING<span style="color:#00C8FF">ESTRUZ!</span></div><div class="tcap" style="position:static;font-size:19px">'+a+'<br>'+b+'</div><div style="font:400 9px/1.6 \'Press Start 2P\',monospace;color:#fff">'+sub+'</div><div class="tcap" style="position:static;color:#00C8FF;font-size:22px;animation-delay:.3s">'+c+'</div><div style="font:400 8px/1.6 \'Press Start 2P\',monospace;color:#00C8FF">'+u+'</div>');},[TX.o1,TX.o2,TX.o3,URL_TXT,TX.sub]);await W(3600);
const v=p.video();await c.close();const src=await v.path();await b.close();
const raw=path.join(tmp,'raw.mp4');
cp.execSync(`ffmpeg -y -loglevel error -ss 0.7 -i ${src} -vf "scale=1080:1920:flags=bicubic,fps=30" -c:v libx264 -pix_fmt yuv420p -crf 19 ${raw}`);
const dur=+cp.execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${raw}`).toString();
cp.execSync(`python3 ${path.resolve(__dirname,'trailer_music.py')} ${tmp}/m.wav ${dur.toFixed(1)}`);
const dst=path.join(out,`trailer-${LANG}.mp4`);
cp.execSync(`ffmpeg -y -loglevel error -i ${raw} -i ${tmp}/m.wav -c:v copy -c:a aac -b:a 160k -shortest ${dst}`);
console.log(dst,dur.toFixed(1)+'s');})();
