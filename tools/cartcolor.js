// vagoneta con botón de color lejos de su estación:  W H node cartcolor.js [segundos]   (TAG para el archivo de salida)
const fs=require('fs');const {parseLevel}=require('./core.js');const {nshort,solveInfo}=require('./genr.js');const {insight}=require('./insight.js');
const SEC=+process.argv[2]||200,W=+process.env.W||5,H=+process.env.H||6,PV=+process.env.PV||.12,MINL=+process.env.MINL||10,MAXL=+process.env.MAXL||40,AHA=+process.env.AHA||45,TAG=process.env.TAG||'c';
const rint=n=>Math.random()*n|0;const out=[];const t0=Date.now();let tries=0,uniq=0;const seen=new Set();
while(Date.now()-t0<SEC*1000){tries++;const m=Array.from({length:H},()=>Array.from({length:W},()=>Math.random()<PV?'#':'.'));
  const len=2+rint(2); // rails between the two stations
  const x=rint(W),y0=rint(H-len-1);if(y0<0)continue;
  m[y0][x]='U';for(let k=1;k<=len;k++)m[y0+k][x]='r';m[y0+len+1][x]='u';
  const put=ch=>{for(let k=0;k<30;k++){const a=rint(W),b=rint(H);if(m[b][a]==='.'||m[b][a]==='#'){m[b][a]=ch;return;}}};
  // keep the neighbours of the stations walkable (a station needs two walkable neighbours)
  for(const yy of [y0,y0+len+1])for(const dx of [-1,1])if(x+dx>=0&&x+dx<W)m[yy][x+dx]='.';
  put('S');put('E');put('B');
  const map=m.map(r=>r.join(''));const col=Math.random()<.5?['1','0']:['0','1'];const kk=map.join('/')+col;if(seen.has(kk))continue;seen.add(kk);
  const def={name:'n',map,btn:['1'],stn:col};let L;try{L=parseLevel(def);}catch(e){continue;}if(L.start<0||L.exit<0)continue;
  if(L.bst[Object.keys(L.bst)[0]]===undefined)continue;
  const ns=nshort(def,150000);if(!ns||ns.count!==1||ns.len<MINL||ns.len>MAXL)continue;uniq++;
  const ins=insight(def);if(!ins||ins.decorative.length||ins.randomWin>1||ins.aha<AHA)continue;const inf=solveInfo(def,150000);
  out.push({map,btn:def.btn,stn:def.stn,len:ns.len,aha:ins.aha,azar:ins.randomWin,sol:inf&&inf.path});out.sort((a,b)=>b.aha-a.aha||a.len-b.len);fs.writeFileSync('/tmp/cc_'+TAG+'.json',JSON.stringify(out.slice(0,6),null,1));}
console.log(TAG,'intentos',tries,'únicos',uniq,'aceptados',out.length);for(const v of out.slice(0,2))console.log(v.map.join('\n'),'\nstn',JSON.stringify(v.stn),'pasos',v.len,'ajá',v.aha,'azar',v.azar+'%\n');
