// auditoría de palancas, rayos y ventiladores de la torre: ¿cada uno cambia de verdad la solución?  node leveraudit.js [desde] [hasta]
const fs=require('fs'),path=require('path');const {audit,sol}=require('./auditlib.js');
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');const LEVELS=eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
const A=+process.argv[2]||1,B=+process.argv[3]||LEVELS.length;let n=0;const flagged=[];
for(let i=A-1;i<B;i++){const d=LEVELS[i];if(!d.lever&&!(d.em||[]).concat(d.fan||[]).some(g=>/[pqrsPQRSxX]/.test(String(g)[1])))continue;n++;const pr=audit(d);if(pr.length)flagged.push((i+1)+' '+d.name+': '+pr.join(', '));}
console.log('niveles con palancas numeradas o grupos nuevos revisados:',n);console.log(flagged.length?('SOSPECHOSOS ('+flagged.length+'):\n  '+flagged.join('\n  ')):'ninguno');
