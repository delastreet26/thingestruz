// vista previa para redes: banner de marca (brand/banner-base.jpg) con un tablero real dentro del marco
const {chromium}=require('playwright');const path=require('path');const {execFileSync}=require('child_process');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:780}});
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const N=+process.env.N||185;
const [img,w,h,stage]=await p.evaluate((N)=>{save.creator=true;save.seen=MECH.map(m=>m.k);persist();startLevel(N-1);const sv=[S,anim,falling,ghosts,parts,crumbles,flashes];S=L.init;anim=null;falling=null;ghosts=[];parts=[];crumbles=[];flashes=[];draw(performance.now());const u=off.toDataURL();[S,anim,falling,ghosts,parts,crumbles,flashes]=sv;return [u,off.width,off.height,B.stage];},N);
require('fs').writeFileSync('/tmp/board.png',Buffer.from(img.split(',')[1],'base64'));await b.close();console.log(w,h);
execFileSync('python3',['-c',`
from PIL import Image
base=Image.open('${path.resolve(__dirname,'../brand/banner-base.jpg')}').convert('RGB')
bd=Image.open('/tmp/board.png').convert('RGBA'); s=3
bd=bd.resize((bd.width*s,bd.height*s),Image.NEAREST)
cx,cy=877,315
base.paste(bd,(cx-bd.width//2,cy-bd.height//2),bd)
base.save('${path.resolve(__dirname,'../og.png')}')
`]);console.log('og.png listo');})();
