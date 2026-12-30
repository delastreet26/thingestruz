// vagonetas con botones de color (una o dos vías), palancas y rayos opcionales:  CFG=c6 node cartgen2.js [segundos]   (configuraciones en cartgen2.json)
// cfg: {w,h,lines:[{len,stn:["0","1"]}],btn:["1","1"],nk,em:[],pieces:"",minl,maxl,aha,pv}
const fs=require('fs'),path=require('path');const {parseLevel}=require('./core.js');const {nshort,solveInfo}=require('./genr.js');const {insight}=require('./insight.js');const {audit}=require('./auditlib.js');const {auditInst}=require('./instaudit.js');
const C=JSON.parse(fs.readFileSync(path.resolve(__dirname,'cartgen2.json'),'utf8'))[process.env.CFG];if(!C){console.log('configuración desconocida');process.exit(1);}
const SEC=+process.argv[2]||200,W=C.w,H=C.h,PV=C.pv===undefined?.1:C.pv,NK=C.nk||0;
const rint=n=>Math.random()*n|0;const out=[];const t0=Date.now();let tries=0,uniq=0;const seen=new Set();
while(Date.now()-t0<SEC*1000){tries++;const m=Array.from({length:H},()=>Array.from({length:W},()=>Math.random()<PV?'#':'.'));const col={};let ok=true;const xs=[];
  for(const ln of C.lines){const len=ln.len||2;let x,y0,tr=0;do{x=rint(W);y0=rint(H-len-1);tr++;}while(tr<30&&(y0<0||xs.some(q=>Math.abs(q-x)<2)));if(y0<0||tr>=30){ok=false;break;}xs.push(x);
    m[y0][x]='U';for(let k=1;k<=len;k++)m[y0+k][x]='r';m[y0+len+1][x]='u';col[y0*W+x]=ln.stn[0];col[(y0+len+1)*W+x]=ln.stn[1];
    for(const yy of [y0,y0+len+1])for(const dx of [-1,1])if(x+dx>=0&&x+dx<W&&!xs.includes(x+dx))m[yy][x+dx]='.';}
  if(!ok)continue;
  const put=ch=>{for(let k=0;k<40;k++){const a=rint(W),b=rint(H);if(m[b][a]==='.'||m[b][a]==='#'){m[b][a]=ch;return true;}}return false;};
  ok=put('S')&&put('E');for(const b of C.btn||[])ok=ok&&put('B');for(let k=0;k<NK;k++)ok=ok&&put('K');for(const e of (C.em||[]))ok=ok&&put('Z');for(const ch of (C.pieces||''))ok=ok&&put(ch);
  if(!ok)continue;
  const map=m.map(r=>r.join(''));const kk=map.join('/');if(seen.has(kk))continue;seen.add(kk);
  const stn=[];const emL=[];let ei=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=map[y][x];if(c==='U'||c==='u')stn.push(col[y*W+x]||'0');if(c==='Z')emL.push('URDL'[rint(4)]+(C.em||[])[ei++]);}
  const def={name:'n',map,btn:C.btn||[],stn};if(NK)def.lever=Array.from({length:NK},(_,i)=>String(i+1));if(emL.length)def.em=emL;
  let L;try{L=parseLevel(def);}catch(e){continue;}if(L.start<0||L.exit<0)continue;
  if(Object.keys(L.bst).length!==(C.btn||[]).length)continue;
  const ns=nshort(def,150000);if(!ns||ns.count!==1||ns.len<(C.minl||10)||ns.len>(C.maxl||34))continue;uniq++;
  const ins=insight(def);if(!ins||ins.decorative.length||ins.randomWin>1||ins.aha<(C.aha||40)||(ins.trapSteps||0)<(C.traps||0)||(ins.effortRatio||0)<(C.effort||0))continue;const inf=solveInfo(def,150000);if(auditInst(def).length||audit(def).length)continue;
  out.push({map,btn:def.btn,stn,lever:def.lever,em:def.em,len:ns.len,aha:ins.aha,azar:ins.randomWin,sol:inf&&inf.path});out.sort((a,b)=>b.aha-a.aha||a.len-b.len);fs.writeFileSync('/tmp/cg_'+process.env.CFG+'.json',JSON.stringify(out.slice(0,8),null,1));}
console.log(process.env.CFG,'intentos',tries,'únicos',uniq,'aceptados',out.length);for(const v of out.slice(0,2))console.log(v.map.join('\n'),'\nbtn',JSON.stringify(v.btn),'stn',JSON.stringify(v.stn),'pasos',v.len,'ajá',v.aha,'\n');
