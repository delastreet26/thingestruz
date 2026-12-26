// busca dónde poner gemas escondidas ($) en una planta sin cambiar su solución mínima:  node gemfind.js N [maxDelta]
// prueba cada hueco '#' del mapa y cada casilla de un borde nuevo; una gema es buena si (1) la solución sin gemas no cambia (misma longitud, única)
// y (2) coger todas obliga a un rodeo razonable (delta pasos más).
const fs=require('fs');const {parseLevel,tryMove}=require('./core.js');const {nshort}=require('./genr.js');
const html=fs.readFileSync(require('path').resolve(__dirname,'../index.html'),'utf8');
const LEVELS=eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const key=s=>s.p+'|'+s.keys+'|'+s.ph+'|'+s.gems+'|'+s.ice.join(',')+'|'+s.sw+'|'+(s.fp?s.fp.join(',')+JSON.stringify(s.fu):'')+'|'+Buffer.from(s.r).toString('latin1')+Buffer.from(s.type).toString('latin1');
function best(def,allGems,cap=300000){const L=parseLevel(def);const seen=new Set([key(L.init)]);let fr=[[L.init,'']];
  while(fr.length){const nx=[];for(const [s,p] of fr)for(let d=0;d<4;d++){const r=tryMove(L,s,d);if(!r||r.s.dead)continue;
    if(r.s.win){if(!allGems||r.s.gems===L.gemsTotal)return p+'URDL'[d];continue;}const k=key(r.s);if(seen.has(k))continue;seen.add(k);if(seen.size>cap)return null;nx.push([r.s,p+'URDL'[d]]);}fr=nx;}return null;}
const N=+process.argv[2], MAXD=+process.argv[3]||14; const def=LEVELS[N-1];
const baseSol=best(def,false), baseNs=nshort(def,300000);
console.log(N,def.name,'base',baseSol.length,'caminos',baseNs.count);
// candidate maps: original + 1-cell border of '#' on each side
const variants=[];
const m0=def.map.map(r=>r.split(''));
const H=m0.length,W=m0[0].length;
const ext=(side)=>{let m=m0.map(r=>r.slice());if(side==='top')m.unshift(Array(W).fill('#'));if(side==='bottom')m.push(Array(W).fill('#'));if(side==='left')m=m.map(r=>['#',...r]);if(side==='right')m=m.map(r=>[...r,'#']);return m;};
for(const side of ['none','top','bottom','left','right']) variants.push([side,side==='none'?m0.map(r=>r.slice()):ext(side)]);
const singles=[];
for(const [side,m] of variants){ for(let y=0;y<m.length;y++)for(let x=0;x<m[0].length;x++){ if(m[y][x]!=='#') continue;
  const mm=m.map(r=>r.slice());mm[y][x]='$';const d2=Object.assign({},def,{map:mm.map(r=>r.join(''))});
  let ns;try{ns=nshort(d2,300000);}catch(e){continue;} if(!ns||ns.len!==baseSol.length||ns.count!==1) continue;
  const g=best(d2,true); if(!g) continue; const delta=g.length-baseSol.length; if(delta<1||delta>MAXD) continue;
  singles.push({side,x,y,delta,map:d2.map,sol:g}); } }
singles.sort((a,b)=>a.delta-b.delta);
console.log('candidatas',singles.length);
for(const s of singles.slice(0,12)){console.log('lado',s.side,'('+s.x+','+s.y+') +'+s.delta+' pasos');console.log(s.map.join('\n'));}
fs.writeFileSync('gemfind_'+N+'.json',JSON.stringify(singles));
