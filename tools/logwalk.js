// niveles con troncos rodantes de 2 casillas:  W H NL(troncos) NW(agua) node logwalk.js [segundos]
const fs=require('fs');const {parseLevel}=require('./core.js');const {nshort,solveInfo}=require('./genr.js');const {insight}=require('./insight.js');
const SEC=+process.argv[2]||200,W=+process.env.W||6,H=+process.env.H||5,NL=+process.env.NL||2,NW=process.env.NW===undefined?4:+process.env.NW,PV=+process.env.PV||.14;
const rint=n=>Math.random()*n|0;const out=[];const t0=Date.now();let tries=0,uniq=0;const seen=new Set();
while(Date.now()-t0<SEC*1000){tries++;const m=Array.from({length:H},()=>Array.from({length:W},()=>Math.random()<PV?'#':'.'));
  const put=(ch)=>{for(let k=0;k<30;k++){const x=rint(W),y=rint(H);if(m[y][x]==='.'){m[y][x]=ch;return;}}};
  put('S');put('E');
  if(process.env.BOTH){for(let q=0;q<60;q++){const x=1+rint(W-2),y=1+rint(H-2),da=rint(4),db=(da+(Math.random()<.5?1:3))%4,D=[[0,-1],[1,0],[0,1],[-1,0]];if(m[y][x]!=='.')continue;const in2=k=>{const X=x+2*D[k][0],Y=y+2*D[k][1];return X>=0&&Y>=0&&X<W&&Y<H&&m[Y][X]!=='#';};if(!in2(da)||!in2(db))continue;const ax=x+D[da][0],ay=y+D[da][1],bx=x+D[db][0],by=y+D[db][1];if(m[ay][ax]==='.'&&m[by][bx]==='.'){m[y][x]='t';m[ay][ax]='~';m[by][bx]='~';break;}}}else for(let k=0;k<NL;k++)put('t');
  for(let k=0;k<NW;k++)put('~');
  const map=m.map(r=>r.join(''));const kk=map.join('/');if(seen.has(kk))continue;seen.add(kk);
  const def={name:'n',map};let L;try{L=parseLevel(def);}catch(e){continue;}if(L.start<0||L.exit<0)continue;
  const ns=nshort(def,150000);if(!ns||ns.count!==1||ns.len<10||ns.len>45)continue;uniq++;
  const ins=insight(def);if(!ins||ins.decorative.length||ins.randomWin>1||ins.aha<45)continue;const inf=solveInfo(def,150000);if(!inf||!inf.path)continue;{const {tryMove}=require('./core.js');const T={LOGF:29};let st=L.init,fell=0,bridge=0;for(const ch of inf.path){const d='URDL'.includes(ch)?'URDL'.indexOf(ch):+ch;const r=tryMove(L,st,d);if(!r){fell=-99;break;}fell+=r.ev.filter(e=>e.k==='treefell').length;if(st.type[r.s.p]===T.LOGF||r.s.type[r.s.p]===T.LOGF)bridge++;st=r.s;}if(fell!==NL||!bridge)continue;}
  out.push({map,len:ns.len,aha:ins.aha,azar:ins.randomWin,sol:inf&&inf.path});out.sort((a,b)=>b.aha-a.aha||b.len-a.len);fs.writeFileSync('/tmp/lw.json',JSON.stringify(out.slice(0,6),null,1));}
console.log('intentos',tries,'únicos',uniq,'aceptados',out.length);for(const v of out.slice(0,3))console.log(v.map.join('\n'),'\npasos',v.len,'ajá',v.aha,'azar',v.azar+'%\n');
