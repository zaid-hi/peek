// The small pictures on the Character page, taken from the game itself: it opens the game in a headless browser, puts each
// body on the figure of the menu and saves what the game draws as data/chars/<key>.webp (320x400, about 15 KB each: the cards are big now that there are few).
// After making them again, raise CHAR_PIC in js/chars.js so that nobody keeps an old one.
//   node tools/char_pics.cjs GAME_DIR [key…]        no key: every character that has none yet, ALL=1: every character
//   PLAYWRIGHT=path of playwright-core (it is not part of the game), OUT=another folder, SIDE=angle the camera stands at, SIZE=another size, e.g. 160x200
const path=require('path'),fs=require('fs');const{chromium}=require(process.env.PLAYWRIGHT||'playwright-core');
const root=path.resolve(process.argv[2]||'.'),out=process.env.OUT||path.join(root,'data/chars'),[W,H]=(process.env.SIZE||'320x400').split('x').map(Number),K=480/W;
const ARGS=['--allow-file-access-from-files','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'];
(async()=>{const b=await chromium.launch({args:ARGS});try{
  const c=await b.newContext({viewport:{width:W*K,height:H*K},deviceScaleFactor:1}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));
  await p.addInitScript(()=>{try{localStorage.setItem('peek',JSON.stringify({fps:0,vol:0,map:0,q:2}))}catch(e){}});
  await p.goto('file://'+root+'/index.html?t=1',{timeout:120000});await p.waitForFunction(()=>!document.body.classList.contains('loading')&&window.__g&&window.__g.foeS,{},{timeout:180000});
  await p.addStyleTag({content:'body>*:not(#c){visibility:hidden!important}'});
  // the camera: in front of the figure from the side nothing stands in, head to hip in the picture
  const side=await p.evaluate(ask=>{const g=__g,f=g.foe.p,R=g.R,draw=R.render.bind(R);let best=0,top=-1;
    for(let i=0;i<24;i++){const a=i*Math.PI/12,sx=Math.sin(a),cz=Math.cos(a),cam=new V3(f.x-sx*3.4,f.y+1.33,f.z-cz*3.4);let n=0;for(const y of[.5,.95,1.4,1.85])for(const r of[-.5,0,.5])if(clear(new V3(f.x+cz*r,f.y+y,f.z-sx*r),cam))n++;
      /* and the further away the wall behind, the calmer the picture */n+=Math.min(1,cast(new V3(f.x,f.y+1.3,f.z),new V3(sx,0,cz),30)/30);if(n>top){top=n;best=a}}
    const a=ask===null?best:ask,pos=[f.x-Math.sin(a)*3.4,f.y+1.33,f.z-Math.cos(a)*3.4],look=[f.x,f.y+1.31,f.z];
    R.render=(sc,cam)=>{if(sc===g.W.scene){cam.clearViewOffset();cam.position.set(...pos);cam.fov=20.5;cam.up.set(0,1,0);cam.lookAt(...look);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)}return draw(sc,cam)};
    g.foe.yaw=a+.5;g.foe.pitch=0;return a},process.env.SIDE?+process.env.SIDE:null);
  const all=await p.evaluate(()=>__g.CHAR.list.map(c=>c.k)),keys=process.argv.slice(3).length?process.argv.slice(3):all.filter(k=>process.env.ALL||!fs.existsSync(path.join(out,k+'.webp')));
  console.log('camera side',side.toFixed(2),'-',keys.length,'pictures to make');fs.mkdirSync(out,{recursive:true});let n=0;
  for(const k of keys){const ok=await p.evaluate(async k=>{const g=__g;await g.Kit.body(k);g.foeS.wear(k);for(let i=0;i<200&&g.foeS.ch!==k;i++)await new Promise(r=>setTimeout(r,50));for(let i=0;i<8;i++)await new Promise(r=>requestAnimationFrame(r));return g.foeS.ch===k},k);
    if(!ok){console.log('NOT MADE (the body did not arrive):',k);continue}await p.waitForTimeout(350);
    const png=(await p.screenshot({type:'png'})).toString('base64'),webp=await p.evaluate(async([s,w,h])=>{const i=await createImageBitmap(await(await fetch('data:image/png;base64,'+s)).blob(),{resizeWidth:w,resizeHeight:h,resizeQuality:'high'}),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/webp',.8).split(',')[1]},[png,W,H]);
    fs.writeFileSync(path.join(out,k+'.webp'),Buffer.from(webp,'base64'));n++}
  const kb=keys.reduce((s,k)=>s+(fs.existsSync(path.join(out,k+'.webp'))?fs.statSync(path.join(out,k+'.webp')).size:0),0)/1024;console.log(n,'pictures written to',out+':',kb.toFixed(0),'KB together')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
