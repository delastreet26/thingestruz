// repara una planta con piezas decorativas: node repair.js N [segundos]  (mutaciones aleatorias del mapa)
// válido = solución mínima única, longitud parecida, ninguna pieza decorativa, mismas gemas (con solución para todas)
const fs=require('fs');const {parseLevel,tryMove}=require('./core.js');const {nshort}=require('./genr.js');
const html=fs.readFileSync(require('path').resolve(__dirname,'../index.html'),'utf8');
const LEVELS=eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const NEUT={X:'#','2':'.',V:'#','~':'#','=':'.',b:'#',K:'#',C:'.',L:'.',o:'.',G:'.',F:'.',I:'.',U:'u',B:'.',Z:'#',M:'#',N:'#',P:'#',Q:'#',T:'.','^':'.','>':'.','v':'.','<':'.'};
const key=s=>s.p+'|'+s.keys+'|'+s.ph+'|'+s.gems+'|'+s.ice.join(',')+'|'+s.sw+'|'+(s.fp?s.fp.join(',')+JSON.stringify(s.fu):'')+'|'+Buffer.from(s.r).toString('latin1')+Buffer.from(s.type).toString('latin1');
function shortest(def,all){const L=parseLevel(def);const seen=new Set([key(L.init)]);let fr=[[L.init,'']];
  while(fr.length){const nx=[];for(const [s,p] of fr)for(let d=0;d<4;d++){const r=tryMove(L,s,d);if(!r||r.s.dead)continue;if(r.s.win){if(!all||r.s.gems===L.gemsTotal)return p+'URDL'[d];continue;}const k=key(r.s);if(seen.has(k))continue;seen.add(k);if(seen.size>120000)return '?';nx.push([r.s,p+'URDL'[d]]);}fr=nx;}return null;}
function decorative(def,base){const out=[];for(const ch of new Set(def.map.join(''))){if(NEUT[ch]==null)continue;const d=Object.assign({},def,{map:def.map.map(r=>r.split(ch).join(NEUT[ch]))});let p;try{p=shortest(d,false);}catch(e){continue;}if(p===base)out.push(ch);}return out;}
const N=+process.argv[2],SEC=+process.argv[3]||240;const def=process.env.LEVELFILE?JSON.parse(fs.readFileSync(process.env.LEVELFILE,'utf8'))[0]:LEVELS[N-1];const base0=shortest(def,false)||('x'.repeat(+process.env.BASELEN||20));const g0=parseLevel(def).gemsTotal;
const H=def.map.length,W=def.map[0].length;const FIX=new Set(['S','E']);
console.log(N,def.name,'base',base0.length,'gemas',g0,'decorativas ahora:',(typeof base0==='string'&&base0[0]!=='x')?(decorative(def,base0).join(',')||'—'):'(nivel sin solución con la regla actual)');
const t0=Date.now();let tried=0,found=[];const seenMaps=new Set();
function mutate(map){const m=map.map(r=>r.split(''));const k=1+(Math.random()*3|0);
  for(let i=0;i<k;i++){const x=Math.random()*W|0,y=Math.random()*H|0,x2=Math.random()*W|0,y2=Math.random()*H|0;const a=m[y][x],b=m[y2][x2];
    const r=Math.random();
    if(r<.6){ if(FIX.has(a)||FIX.has(b)) continue; m[y][x]=b;m[y2][x2]=a; }            // swap two cells
    else { if(FIX.has(a)||/[\$CLGoI~F2=X]/.test(a)) continue; m[y][x]=(a==='.'?'#':'.'); } } // toggle floor/hole
  return m.map(r=>r.join(''));}
while(Date.now()-t0<SEC*1000){ const map=mutate(def.map); const kk=map.join('/'); if(seenMaps.has(kk)||kk===def.map.join('/')) continue; seenMaps.add(kk); tried++;
  const d=Object.assign({},def,{map}); let L;try{L=parseLevel(d);}catch(e){continue;} if(L.start<0||L.exit<0||L.gemsTotal!==g0) continue;
  const ns=nshort(d,60000); if(!ns||ns.count!==1||ns.len<base0.length-(+process.env.LOWER||3)||ns.len>base0.length+(+process.env.UPPER||7)) continue;
  const sol=shortest(d,false); if(!sol||sol==='?') continue; if(decorative(d,sol).filter(c=>!(process.env.IGNORE||'').includes(c)).length) continue;
  if(g0){const ga=shortest(d,true); if(!ga||ga==='?'||ga.length>ns.len+10) continue;}
  found.push({map,len:ns.len,sol}); console.log('\nOK len',ns.len+(g0?' (con gemas '+shortest(d,true).length+')':''));console.log(map.join('\n')); if(found.length>=6) break; }
console.log('\nintentos',tried,'válidas',found.length);
fs.writeFileSync('repair_'+N+'.json',JSON.stringify(found));
