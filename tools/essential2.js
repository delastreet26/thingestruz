// ¿Qué piezas de cada planta cambian de verdad la solución? Quita cada tipo de pieza y compara la solución más corta (texto).
// uso: node essential2.js A B   -> marca DECORATIVA si, sin la pieza, la misma secuencia sigue siendo la solución más corta
const fs=require('fs');const {parseLevel,tryMove}=require('./core.js');const {solveInfo,nshort}=require('./genr.js');
const html=fs.readFileSync(require('path').resolve(__dirname,'../index.html'),'utf8');
const LEVELS=eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const NEUT={X:'#','2':'.',V:'.','~':'#','=':'.',b:'#',K:'.',C:'.',L:'.',o:'.',G:'.',F:'.',I:'.',U:'u',B:'.',Z:'.',M:'.',N:'.',P:'.',Q:'.',T:'.','^':'.','>':'.','v':'.','<':'.'};
const A=+process.argv[2]||1,B=+process.argv[3]||A;
function shortest(def){const L=parseLevel(def);let s0=L.init;const key=s=>s.p+'|'+s.keys+'|'+s.ph+'|'+s.gems+'|'+s.ice.join(',')+'|'+s.sw+'|'+(s.fp?s.fp.join(',')+JSON.stringify(s.fu):'')+'|'+Buffer.from(s.r).toString('latin1')+Buffer.from(s.type).toString('latin1');
  const seen=new Set([key(s0)]);let fr=[[s0,'']];while(fr.length){const nx=[];for(const [s,p] of fr)for(let d=0;d<4;d++){const r=tryMove(L,s,d);if(!r||r.s.dead)continue;if(r.s.win)return p+'URDL'[d];const k=key(r.s);if(seen.has(k))continue;seen.add(k);if(seen.size>200000)return '?';nx.push([r.s,p+'URDL'[d]]);}fr=nx;}return null;}
for(let n=A;n<=B;n++){const def=LEVELS[n-1];const base=shortest(def);const used=[...new Set(def.map.join(''))].filter(c=>NEUT[c]!=null);const res=[];
  for(const ch of used){const d=JSON.parse(JSON.stringify(def));d.map=d.map.map(r=>r.split(ch).join(NEUT[ch]));let p;try{p=shortest(d);}catch(e){p='ERR';}
    res.push(ch+(p===base?':DECORATIVA':p===null?':sin-solución':p==='?'?':?':':cambia('+p.length+')'));}
  console.log(String(n).padStart(3),def.name.padEnd(22),base.length+'p',res.join('  '));}
