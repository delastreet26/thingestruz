// «Señales de ajá» de una planta, medidas jugándola:  node insight.js A [B]
// No mide si el nivel es bonito: mide lo que se parece a una idea que hay que descubrir (el plan obvio falla, hay pasos que parecen mala idea, caminos señuelo…).
const fs=require('fs');const {parseLevel,tryMove}=require('./core.js');const {rnd}=require('./genr.js');
const NEUT={'@':'#',a:'.',e:'.',t:'#',X:'#','2':'.',V:'#','~':'#','=':'.',b:'#',K:'#',C:'.',L:'.',o:'.',G:'.',F:'.',I:'.',U:'u',B:'.',Z:'#',M:'#',N:'#',P:'#',Q:'#',T:'.','^':'.','>':'.','v':'.','<':'.'};
const key=s=>s.p+'|'+s.keys+'|'+s.ph+'|'+s.gems+'|'+s.ice.join(',')+'|'+s.sw+'|'+(s.fp?s.fp.join(',')+JSON.stringify(s.fu):'')+'|'+Buffer.from(s.r).toString('latin1')+Buffer.from(s.type).toString('latin1');
function shortest(def){const L=parseLevel(def);const seen=new Set([key(L.init)]);let fr=[[L.init,[]]];while(fr.length){const nx=[];for(const [s,p] of fr)for(let d=0;d<4;d++){const r=tryMove(L,s,d);if(!r||r.s.dead)continue;if(r.s.win)return p.concat(d);const k=key(r.s);if(seen.has(k))continue;seen.add(k);if(seen.size>200000)return null;nx.push([r.s,p.concat(d)]);}fr=nx;}return null;}
function decorative(def,base){const out=[];for(const ch of new Set(def.map.join(''))){if(NEUT[ch]==null)continue;const d=Object.assign({},def,{map:def.map.map(r=>r.split(ch).join(NEUT[ch]))});let p;try{p=shortest(d);}catch(e){continue;}if(p&&p.join('')===base.join(''))out.push(ch);}return out;}
function insight(def,opt={}){
  const L=parseLevel(def); const path=shortest(def); if(!path) return null;
  // winnable memo
  const memo=new Map(),on=new Set();let cap=0; function win(s){const k=key(s);if(memo.has(k))return memo.get(k);if(on.has(k))return false;if(++cap>250000)return false;on.add(k);let w=false;
    for(let d=0;d<4&&!w;d++){const r=tryMove(L,s,d);if(!r||r.s.dead)continue;if(r.s.win||win(r.s))w=true;}on.delete(k);memo.set(k,w);return w;}
  const ex=L.exit, W=L.W, dist=p=>Math.abs((p%W)-(ex%W))+Math.abs(((p/W)|0)-((ex/W)|0));
  let s=L.init, trapSteps=[], retreats=0, decoyMoves=0, forkSteps=0, prevD=dist(s.p), liveTotal=0;
  path.forEach((d,i)=>{let live=0,good=0,tot=0;for(let e=0;e<4;e++){const r=tryMove(L,s,e);if(!r)continue;tot++;if(r.s.dead)continue;live++;if(r.s.win||win(r.s))good++;}
    if(live>1) forkSteps++; if(good<live){trapSteps.push(i);decoyMoves+=live-good;} liveTotal+=live;
    const r=tryMove(L,s,d);s=r.s; if(!r.s.win){const nd=dist(s.p); if(nd>prevD&&i>0) retreats++; prevD=nd;} });
  // greedy agents
  const play=(score)=>{let t=L.init;const seen=new Set();for(let k=0;k<150;k++){let best=null,bs=1e9;for(let d=0;d<4;d++){const r=tryMove(L,t,d);if(!r||r.s.dead)continue;if(r.s.win)return true;const sc=score(r.s)+(seen.has(key(r.s))?1000:0)+Math.random()*.01;if(sc<bs){bs=sc;best=r.s;}}if(!best)return false;seen.add(key(best));t=best;}return false;};
  const g1=play(s2=>dist(s2.p)), g2=play(s2=>remaining(s2)*10+dist(s2.p)*.1);
  // effort: expansions a depth-first player needs when it follows an intuition (a: toward the exit, b: fewest onward moves, c: fewest remaining tiles); the best of the three
  const dfs=(score)=>{let n=0;const seen=new Set([key(L.init)]);const stack=[L.init];const go=(st)=>{ if(n>200000) return false; n++; const opts=[];for(let d=0;d<4;d++){const r=tryMove(L,st,d);if(!r||r.s.dead)continue;if(r.s.win)return true;opts.push([score(r.s,st),r.s]);}
      opts.sort((a,b)=>a[0]-b[0]); for(const [,t] of opts){const k=key(t);if(seen.has(k))continue;seen.add(k);if(go(t))return true;} return false;}; const ok=go(L.init); return ok?n:200000;};
  const onward=t=>{let c=0;for(let d=0;d<4;d++){const r=tryMove(L,t,d);if(r&&!r.s.dead)c++;}return c;};
  const effort=Math.min(dfs(s2=>dist(s2.p)),dfs(s2=>onward(s2)),dfs(s2=>remaining(s2)));
  const rw=rnd(def,600);
  const deco=decorative(def,path);
  let score=0; const ef=effort/path.length; score+=Math.min(40,Math.round(Math.log10(Math.max(1,ef))*20)); score+=Math.min(20,retreats*4); score+=Math.min(15,trapSteps.length*1.5); score+=15*(1-Math.min(1,rw*100/5)); score-=deco.filter(c=>c!=='X').length*12; if(path.length<10) score-=10;
  return {len:path.length,forks:forkSteps,trapSteps:trapSteps.length,firstTrap:trapSteps[0]??null,lastTrap:trapSteps.length?trapSteps[trapSteps.length-1]:null,decoyMoves,retreats,greedyExit:g1,greedyTiles:g2,randomWin:+(rw*100).toFixed(2),effort,effortRatio:+(effort/path.length).toFixed(1),decorative:deco,aha:Math.round(score)};
}
module.exports={insight,shortest,decorative};
if(require.main===module){
  const html=fs.readFileSync(require('path').resolve(__dirname,'../index.html'),'utf8');
  const LEVELS=eval(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\/ LOGIC CORE/)[1]);
  const A=+process.argv[2],B=+process.argv[3]||A; const rows=[];
  for(let n=A;n<=B;n++){const r=insight(LEVELS[n-1]); if(!r){console.log(n,'sin solución');continue;} rows.push([n,LEVELS[n-1].name,r]);
    console.log(String(n).padStart(3),LEVELS[n-1].name.padEnd(22),'ajá',String(r.aha).padStart(3),'| pasos',r.len,'| bifurc.',r.forks,'| trampas',r.trapSteps,'| señuelos',r.decoyMoves,'| retrocesos',r.retreats,'| esfuerzo intuitivo',r.effort,'(x'+r.effortRatio+')','| azar',r.randomWin+'%','| decor.',r.decorative.join('')||'—'); }
  fs.writeFileSync('insight_'+A+'_'+B+'.json',JSON.stringify(rows)); }
