// simula el iPhone con la barra de inicio: SAB=34 SAT=47 node safearea.js  (Chromium no define env(), así que se fuerzan las variables)
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'es'});const p=await c.newPage();
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(700);
const sab=process.env.SAB||'34px',sat=process.env.SAT||'47px';
const shoot=async(name,withInset)=>{ await p.evaluate(([a,t,w])=>{document.documentElement.style.setProperty('--sab',w?a:'0px');document.documentElement.style.setProperty('--sat',w?t:'0px');},[sab,sat,withInset]);await p.waitForTimeout(300);await p.screenshot({path:'/tmp/sa_'+name+'.png'});};
await shoot('map_sin',false);await shoot('map_con',true);
await p.evaluate(()=>{save.seen=MECH.map(m=>m.k);persist();startLevel(4);closeModal();});await p.waitForTimeout(500);
await shoot('game_sin',false);await shoot('game_con',true);
const r=await p.evaluate(()=>{const b=document.getElementById('bUndo').getBoundingClientRect();return {bottom:Math.round(b.bottom),h:innerHeight};});console.log('botón Atrás: borde inferior',r.bottom,'de',r.h);
await b.close();})();
