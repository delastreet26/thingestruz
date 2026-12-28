const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:390,height:780}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.evaluate(()=>{save.creator=true;persist();renderMap();openEditor();ED.cells=edBlank(5,5);ED.w=5;ED.h=5;ED.grp='2';edDraw();});
const q=js=>p.evaluate(js);
await q(()=>{ED.tool='S';edPaint(0,4,true);ED.tool='E';edPaint(4,4,true);ED.tool='Z';ED.grp='2';edPaint(2,0,true);ED.tool='K';edPaint(2,3,true);});
console.log('1) Z en «Siempre» + palanca → aviso:',await q(()=>document.getElementById('edMsg').textContent.slice(0,90)));
console.log('   revisión:',await q(()=>edCheck()||'sin errores').then(s=>String(s).slice(0,100)));
// change the emitter to A: select Z, pick A, tap the emitter
await q(()=>{ED.tool='Z';ED.grp='0';edPaint(2,0,true);});
console.log('2) rayo cambiado a A → grupo:',await q(()=>ED.cells[0][2].g),'| revisión:',await q(()=>edCheck()||'sin errores'));
// engine behaviour: lever really switches the beam
const r=await q(()=>{const def=edToDef();const L=parseLevel(def);let s=L.init;const e0=beams(L,s).length;
  // walk to the lever (2,3) from (0,4): up to (0,3) then right (1,3) then right into K(2,3)
  let res=tryMove(L,s,0);s=res.s;res=tryMove(L,s,1);s=res.s;const ph0=s.ph;res=tryMove(L,s,1);const s2=res?res.s:s;return {ph0,ph1:s2.ph,rayosAntes:beams(L,s).length,rayosDespues:beams(L,s2).length,em:def.em};});
console.log('3) motor: fase',r.ph0,'→',r.ph1,'| rayos antes',r.rayosAntes,'después',r.rayosDespues,'| em',JSON.stringify(r.em));
console.log('errores',errs);await b.close();})();
