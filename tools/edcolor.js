// palancas numeradas y botones/estaciones de color: ida y vuelta por el editor y comprobaciones
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:390,height:780}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.evaluate(()=>{save.creator=true;persist();renderMap();openEditor();});
const r=await p.evaluate(()=>{
  const out={};
  const d1={name:'a',tip:'',map:['S.K.K','.....','..V..','....E'],fan:['Ux'],lever:['1','2']};
  edFromDef(d1);const b1=edToDef();out.levers=JSON.stringify([b1.lever,b1.fan,b1.map])===JSON.stringify([d1.lever,d1.fan,d1.map]);out.l_check=edCheck()||'ok';
  const d2={name:'b',tip:'',map:['S.B..','.....','Urru.','....E'],btn:['1'],stn:['1','0']};
  edFromDef(d2);const b2=edToDef();out.carts=JSON.stringify([b2.btn,b2.stn,b2.map])===JSON.stringify([d2.btn,d2.stn,d2.map]);out.c_check=edCheck()||'ok';
  const d3={name:'c',tip:'',map:['S.B..','.....','Urru.','....E'],btn:['1'],stn:['0','0']};
  edFromDef(d3);out.sincolor=edCheck()||'ok';
  const d4={name:'d',tip:'',map:['S.K.K','.....','..V..','....E'],fan:['U2'],lever:['1','2']};edFromDef(d4);out.lever_sin_efecto=edCheck()||'ok';
  return out;});
console.log(JSON.stringify(r,null,1));
// opciones del editor: palanca numerada
await p.evaluate(()=>{ED.cells=edBlank(5,3);ED.w=5;ED.h=3;ED.cat='luz';ED.tool='K';ED.opt['K']='c2';edPaint(1,1,true);ED.opt['K']='c1';ED.tool='K';edPaint(3,1,true);});
console.log('palancas pintadas g:',JSON.stringify(await p.evaluate(()=>ED.cells[1].map(c=>c.c+':'+c.g))));
console.log('errores',errs);await b.close();})();
