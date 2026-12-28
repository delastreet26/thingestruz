// revisión completa de un nivel editado a mano:  node review.js nivel.json   (el JSON es un objeto o una lista con un nivel)
const fs=require('fs');const {parseLevel,tryMove}=require('./core.js');const {nshort}=require('./genr.js');const {insight,shortest}=require('./insight.js');
let def=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));if(Array.isArray(def))def=def[0];
let L;try{L=parseLevel(def);}catch(e){console.log('ERROR de forma:',e.message);process.exit(1);}
console.log('«'+def.name+'» · tamaño',L.W+'x'+L.H,'· gemas',L.gemsTotal);
const key=s=>s.p+'|'+s.keys+'|'+s.ph+'|'+s.gems+'|'+s.ice.join(',')+'|'+s.sw+'|'+(s.fp?s.fp.join(',')+JSON.stringify(s.fu):'')+'|'+Buffer.from(s.r).toString('latin1')+Buffer.from(s.type).toString('latin1');
const best=(d,pred,cap=600000)=>{const L2=parseLevel(d);const seen=new Set([key(L2.init)]);let fr=[[L2.init,0]];while(fr.length){const nx=[];for(const [s,k] of fr)for(let e=0;e<4;e++){const q=tryMove(L2,s,e);if(!q||q.s.dead)continue;if(q.s.win){if(pred(q.s,L2))return k+1;continue;}const kk=key(q.s);if(seen.has(kk))continue;seen.add(kk);if(seen.size>cap)return -1;nx.push([q.s,k+1]);}fr=nx;}return null;};
const ns=nshort(def,600000);
if(!ns){console.log('SIN SOLUCIÓN (o demasiado grande para comprobarlo).');process.exit(0);}
console.log('caminos mínimos:',ns.count,ns.count===1?'(solución única ✔)':'(NO es única ✘)','· longitud',ns.len);
const p=shortest(def);const base=p.join('');console.log('solución:',p.map(d=>'URDL'[d]).join(''));
const ins=insight(def);console.log('nota de ajá',ins.aha,'· esfuerzo intuitivo x'+ins.effortRatio,'· azar',ins.randomWin+'%','· trampas',ins.trapSteps,'· retrocesos',ins.retreats);
if(L.gemsTotal){const g0=best(def,s=>s.gems===0),gA=best(def,(s,l)=>s.gems===l.gemsTotal);console.log('gemas: ganar sin ninguna →',g0===null?'IMPOSIBLE ✘ (hay una gema obligatoria)':g0+' pasos ✔','· con todas →',gA===null?'IMPOSIBLE ✘':gA+' pasos'+(gA===ns.len?' (no obliga a rodeo)':' (+'+(gA-ns.len)+' de rodeo)'));}
const NEUT={X:'#','2':'.','=':'.',h:'.',I:'.',F:'.',L:'.',C:'.',o:'.',G:'.',K:'#',Z:'#',V:'#','~':'#',b:'#',P:'#',Q:'#',U:'u',B:'.','^':'.','>':'.','v':'.','<':'.',M:'#',N:'#',T:'.',Y:'.'};
const rows=[];for(const ch of new Set(def.map.join(''))){if(NEUT[ch]==null)continue;const d=Object.assign({},def,{map:def.map.map(r=>r.split(ch).join(NEUT[ch]))});if(ch==='V'){d.fan=undefined;}if(ch==='Z'){d.em=undefined;}let q;try{q=shortest(d);}catch(e){q=undefined;}
  rows.push([ch,q===undefined?'error al comprobar':q===null?'sin quitarla no hay solución (imprescindible)':q.join('')===base?'LA MISMA solución → sobra o es un paso obligado':'cambia a '+q.length+' pasos (imprescindible)']);}
console.log('piezas:');rows.forEach(([c,t])=>console.log('  '+c+' → '+t));
