const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:390,height:780}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.evaluate(()=>{save.creator=true;persist();renderMap();openEditor();ED.cells=edBlank(5,4);ED.w=5;ED.h=4;edDraw();});
const q=async(js)=>p.evaluate(js);
// 1 floor: lift refused
await q(()=>{ED.tool='Y';edPaint(1,1,true);});console.log('1 piso, ascensor:',await q(()=>ED.cells[1][1].c),'| mensaje:',await q(()=>document.getElementById('edMsg').textContent));
// two floors
await q(()=>{edFloors(1);});const rows=await q(()=>ED.cells.map(r=>r.map(c=>c.c).join('')));console.log('dos pisos:',JSON.stringify(rows));
await q(()=>{ED.tool='Y';edPaint(2,1,true);});
console.log('ascensor en piso 1 (2,1) -> hueco en piso 2:',JSON.stringify(await q(()=>{const fl=edFloorRows();return {piso2fila:fl[1][0]+1,celdaArriba:ED.cells[1][2].c,celdaAbajo:ED.cells[fl[1][0]+1][2].c};})));
console.log('mensaje:',await q(()=>document.getElementById('edMsg').textContent));
// place a shaft on the lower floor -> car on the upper floor
await q(()=>{ED.tool='y';const fl=edFloorRows();edPaint(4,fl[1][0]+2,true);});
console.log('hueco abajo (4) -> cabina arriba:',JSON.stringify(await q(()=>{const fl=edFloorRows();return {abajo:ED.cells[fl[1][0]+2][4].c,arriba:ED.cells[2][4].c};})));
// erasing the lift clears its partner
await q(()=>{ED.tool='.';edPaint(2,1,true);});
console.log('borrar el ascensor -> el hueco desaparece:',JSON.stringify(await q(()=>{const fl=edFloorRows();return {arriba:ED.cells[1][2].c,abajo:ED.cells[fl[1][0]+1][2].c};})));
// validation passes with the pair created automatically
await q(()=>{ED.tool='S';edPaint(0,0,true);ED.tool='E';edPaint(3,0,true);});console.log('revisión:',await q(()=>edCheck()||'sin errores'));
// portals: two allowed, third refused
await q(()=>{ED.tool='P';edPaint(0,2,true);edPaint(1,2,true);edPaint(2,2,true);});
console.log('portales P colocados:',await q(()=>ED.cells.flat().filter(c=>c.c==='P').length),'| mensaje:',await q(()=>document.getElementById('edMsg').textContent));
await q(()=>{ED.tool='Q';edPaint(0,3,true);edPaint(1,3,true);edPaint(3,3,true);});
console.log('portales Q colocados:',await q(()=>ED.cells.flat().filter(c=>c.c==='Q').length));
// replacing one P frees a slot
await q(()=>{ED.tool='.';edPaint(0,2,true);ED.tool='P';edPaint(3,2,true);});console.log('tras borrar uno y poner otro, P =',await q(()=>ED.cells.flat().filter(c=>c.c==='P').length));
console.log('errores',errs);await b.close();})();
