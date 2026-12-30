// variantes y niveles candidatos cuyo personaje EMPIEZA dentro de un rayo (no se deben ofrecer).  node zapvariants.js [--fix]
const fs=require('fs'),path=require('path');require('./core.js');const {parseLevel}=require('./core.js');
const root=path.resolve(__dirname,'..');const FIX=process.argv.includes('--fix');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');const LEVELS=eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const votes=(()=>{try{return fs.readFileSync(path.join(root,'variantes/votos.json'),'utf8');}catch(e){return '';}})();
const bad=(def)=>{try{const L=parseLevel(def);return L.start>=0&&zapped(L,L.init,L.start);}catch(e){return false;}};
let total=0,flagged=0,already=0;const list=[],voted=[];
for(const f of fs.readdirSync(path.join(root,'variantes')).filter(f=>/^planta-\d+\.json$/.test(f))){
  const p=path.join(root,'variantes',f),d=JSON.parse(fs.readFileSync(p,'utf8'));const base=LEVELS[d.n-1];if(!base||!(base.em&&base.em.length))continue;let ch=false;
  for(const k of ['b','c','m']) (d[k]||[]).forEach((v,i)=>{ total++; if(bad(Object.assign({},base,{map:v.map}))){ const id=d.n+k+(i+1); flagged++; list.push(id); if(v.bad) already++; if(votes.includes('"'+id+'"')||votes.includes(id+' ')||votes.includes(id+'\n')) voted.push(id); if(FIX&&!v.bad){ v.bad=1; v.why='empieza dentro de un rayo'; ch=true; } } });
  if(FIX&&ch) fs.writeFileSync(p,JSON.stringify(d));
}
console.log('variantes con rayos revisadas:',total,'| empiezan dentro de un rayo:',flagged,'(ya marcadas como malas:',already+')');console.log('ids:',list.join(' '));if(voted.length)console.log('OJO, con voto del dueño:',voted.join(' '));
// niveles candidatos fuera de la torre
for(const f of fs.readdirSync(path.join(root,'nuevos')).filter(f=>f.endsWith('.json'))){ let d; try{d=JSON.parse(fs.readFileSync(path.join(root,'nuevos',f),'utf8'));}catch(e){continue;} if(d.en_la_torre) continue;
  for(const n of (d.niveles||[])){ if(n.bad) continue; const def=Object.assign({name:n.id,map:n.map},n.extra||{}); if(bad(def)) console.log('candidato que empieza en un rayo:',f,n.id,n.name); } }
