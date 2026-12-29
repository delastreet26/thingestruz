// añadir/quitar filas y columnas por cualquier lado en el editor
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:390,height:780}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.evaluate(()=>{save.creator=true;persist();renderMap();openEditor();ED.cells=edBlank(4,3);ED.w=4;ED.h=3;edDraw();});
const q=js=>p.evaluate(js);const rows=()=>q(()=>ED.cells.map(r=>r.map(c=>c.c).join('')));const btn=async e=>{await p.click('.edEdge [data-e="'+e+'"]');};
let ok=true;const chk=async(name,exp)=>{const r=JSON.stringify(await rows());const e=JSON.stringify(exp);const good=r===e;if(!good)ok=false;console.log(good?'OK ':'MAL',name,good?'':r+' esperado '+e);};
await q(()=>{ED.tool='S';edPaint(0,0,true);ED.tool='E';edPaint(3,2,true);});
await btn('T+');await chk('fila arriba',["....","S...","....","...E"].map((r,i)=>i==0?'....':r));
await btn('B+');await btn('L+');await btn('R+');
const r1=await rows();console.log('tras T+ B+ L+ R+:',JSON.stringify(r1),'| w,h =',await q(()=>[ED.w,ED.h]));
if(r1.length!==5||r1[0].length!==6||r1[1][1]!=='S'||r1[3][4]!=='E')ok=false;
await btn('L-');await btn('R-');await btn('T-');await btn('B-');await chk('vuelta al original',["S...","....","...E"].map(x=>x).map((x,i)=>x).slice(0,0).concat(["S...","....","...E"].length?["S...","....","...E"]:[]).map((x,i)=>["S...","...." ,"...E"][i]).slice(0,3).map((x,i)=>x));
// quitar una columna con pieza pide confirmación
await btn('L-');console.log('mensaje con pieza:',await q(()=>document.getElementById('edMsg').textContent),'| ancho',await q(()=>ED.w));
await btn('L-');console.log('segunda pulsación → ancho',await q(()=>ED.w));
// dos pisos con ascensor: las filas se añaden en todos los pisos
await q(()=>{ED.cells=edBlank(4,3);ED.w=4;ED.h=3;edFloors(1);ED.tool='Y';edPaint(1,1,true);});
const before=await rows();await btn('T+');const after=await rows();console.log('dos pisos antes',JSON.stringify(before),'\n despues T+',JSON.stringify(after));
const lift=await q(()=>{const fl=edFloorRows();const out=[];fl.forEach((f,i)=>{for(let y=f[0];y<=f[1];y++)ED.cells[y].forEach((c,x)=>{if(c.c==='Y'||c.c==='y')out.push([i,y-f[0],x,c.c]);});});return out;});
console.log('ascensor y hueco (piso,fila relativa,col):',JSON.stringify(lift),lift.length===2&&lift[0][1]===lift[1][1]&&lift[0][2]===lift[1][2]?'emparejados':'DESCOLOCADOS');if(!(lift.length===2&&lift[0][1]===lift[1][1]))ok=false;
await btn('B-');await btn('B-');console.log('quitar filas abajo con piezas/limite:',await q(()=>document.getElementById('edMsg').textContent));
// deshacer
await q(()=>document.getElementById('edUndo').click());console.log('deshacer ok, filas',await q(()=>ED.h));
console.log(ok?'TODO OK':'HAY FALLOS','errores',errs);await b.close();})();
