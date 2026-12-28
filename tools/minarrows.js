// flechas redundantes: quita cada flecha por separado y mira si el nivel sigue teniendo la misma solución única.  node minarrows.js A [B] [--fix]
const fs=require('fs');const {parseLevel}=require('./core.js');const {nshort}=require('./genr.js');const {shortest}=require('./insight.js');
const html=fs.readFileSync(require('path').resolve(__dirname,'../index.html'),'utf8');
const LEVELS=eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const A=+process.argv[2],B=+process.argv[3]||A,FIX=process.argv.includes('--fix');
const same=(def,base)=>{const ns=nshort(def,200000);if(!ns||ns.count!==1)return false;const p=shortest(def);return p&&p.join('')===base;};
for(let n=A;n<=B;n++){const def=JSON.parse(JSON.stringify(LEVELS[n-1]));const cells=[];def.map.forEach((r,y)=>[...r].forEach((c,x)=>{if('^>v<'.includes(c))cells.push([y,x,c]);}));if(!cells.length)continue;
  const base=shortest(def).join('');let cur=def.map.map(r=>r.split(''));const removed=[];
  // greedy: remove arrows one by one while the level stays identical (same unique solution)
  for(const [y,x,c] of cells){const t=cur.map(r=>r.slice());t[y][x]='.';const d=Object.assign({},def,{map:t.map(r=>r.join(''))});let ok=false;try{ok=same(d,base);}catch(e){}if(ok){cur=t;removed.push([y,x,c]);}}
  console.log(String(n).padStart(3),def.name.padEnd(22),'flechas',cells.length,'| sobran',removed.length,'| quedan',cells.length-removed.length);
  if(removed.length&&(process.env.SHOW||FIX)){console.log(cur.map(r=>r.join('')).join('\n'));}
  if(FIX&&removed.length){fs.writeFileSync('/tmp/minarrows_'+n+'.json',JSON.stringify(cur.map(r=>r.join(''))));} }
