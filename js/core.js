// Shared helpers, saved settings and asset loading
const V3=THREE.Vector3,Q4=THREE.Quaternion,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,D2R=Math.PI/180,TAU=Math.PI*2;
const wrap=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI};
const $=s=>document.querySelector(s);
const TEST=new URLSearchParams(location.search).get('t');
// phones: on-screen controls and a much lighter picture. phone.html opens the game with ?touch=1
const MOB=/[?&]touch=1/.test(location.search);
const DEF={sens:1.2,zoom:1,fov:90,vol:60,q:1,enemy:'#ff5a1f',raw:1,vm:1,knife:'fly',cm:1,fps:0,name:'',level:1,mode:'own',gm:'duel',rm:'ffa',dk:20,hk:'duel',last:'',lsum:'',prim:'ak',sec:'usp',char:'soldier',kfin:1,kglow:0,kks:0,kct:0,ktr:0,keng:'',gfin:0,fanak:0,fanawp:0,cr:0,cx:0,cf:0,map:0,to:7,hs:0,ar:1,
  xs:0,cs:MOB?5:2.5,cg:-1,ct:2,cd:0,cds:3,ca:100,co:1,cot:1,cc:'#3dff7a',
  bh:1,ch:0,sp:1,dn:1,kc:1,xv:1,xst:1};
const S={...DEF};try{Object.assign(S,JSON.parse(localStorage.getItem('peek')||'{}'))}catch(e){}
// the crosshair a new player gets changed. Anyone with older saved settings keeps the look they had
try{const o=JSON.parse(localStorage.getItem('peek'));if(o&&!('cf'in o))Object.assign(S,{cs:3,cg:0,cx:1},o)}catch(e){}
// once for everyone: the crosshair stays still while shooting and moving, as in CS. Dynamic and Follow recoil can be switched on again
try{const o=JSON.parse(localStorage.getItem('peek'));if(o&&!o.xst)S.cx=S.cr=0}catch(e){}
// the gap used to be counted differently
try{const o=localStorage.getItem('peek');if(o&&!/"xv"/.test(o))S.cg=clamp(Math.round(((+S.cg+1)*1.2-4)*2)/2,-4,20)}catch(e){}
// nothing saved yet: a first visit. A browser that cannot save gets the usual menu
const NEW=(()=>{try{return!localStorage.getItem('peek')}catch(e){return false}})();
if(MOB)S.q=0;
if(!['own','pistol','snipe','mix'].includes(S.mode))S.mode='own';if(typeof Load!=='undefined'&&!Load.list.includes(+S.map))S.map=0;if(S.gm!=='dm')S.gm='duel';if(!['duel','ffa','team'].includes(S.hk))S.hk='duel';if(![10,20,30].includes(+S.dk))S.dk=20;
const save=()=>{try{localStorage.setItem('peek',JSON.stringify(S))}catch(e){}};
const bytes=n=>{const s=atob(ASSETS[n]),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b};
const mime=n=>'image/webp';
// A busy computer can fail to decode a picture once. Try again before giving up (three.js uses this too).
const _cib=window.createImageBitmap.bind(window);window.createImageBitmap=async(...a)=>{for(let i=0;;i++)try{return await _cib(...a)}catch(e){if(i>4)throw e;await new Promise(r=>setTimeout(r,150<<i))}};
// a phone opens three pictures at a time, keeps them small, and drops its own copy once the graphics chip has one
let turns=MOB?3:99;const inLine=[],turnIn=()=>turns>0?(turns--,null):new Promise(r=>inLine.push(r)),turnOut=()=>{const r=inLine.shift();if(r)r();else turns++};
const slim=t=>{if(MOB)t.onUpdate=()=>{const c=t.image;t.onUpdate=null;if(c&&c.getContext)setTimeout(()=>{c.width=c.height=1})};return t};
// Safari has no canvas filters, so do the sum by hand there
function tone(x,sat,br,draw){if('filter'in x){x.filter=`saturate(${sat}) brightness(${br})`;draw();x.filter='none';return}
  draw();const{width:w,height:h}=x.canvas,d=x.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const l=(p[i]*.213+p[i+1]*.715+p[i+2]*.072)*(1-sat);p[i]=(p[i]*sat+l)*br;p[i+1]=(p[i+1]*sat+l)*br;p[i+2]=(p[i+2]*sat+l)*br}x.putImageData(d,0,0)}
// the loading bar (index.html) moves on with every picture and model that is ready
const made={n:0,of:typeof Load!=='undefined'&&Load.count||Object.keys(window.ASSETS||{}).filter(k=>!k.endsWith('.snd')).length||1},loadUp=()=>{made.n++;if(window.LOADP&&made.n<=made.of/* later ones come while you play */)LOADP(.6+.32*Math.min(1,made.n/made.of))};
const texC={},here=n=>typeof Load==='undefined'?null:Load.asset(n);
// a picture out of its piece, onto a canvas
const pic=async n=>{await here(n);await turnIn();let im;try{im=await createImageBitmap(new Blob([bytes(n)],{type:mime(n)}))}finally{if(!im)turnOut()}const k=MOB?Math.min(1,(/^sky/.test(n)?2048:/_a$/.test(n)?256:512)/im.width):1,c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);if(MOB){im.close();/* two arenas share each sky photo *//* and a character that was put away can be wanted again */if(!/^sky|^ch_/.test(n))delete ASSETS[n]}turnOut();return c};
// relief that is still on its way is flat until it comes, then it is put into the same texture. One at a time, so a match does not stutter
let fineQ=Promise.resolve();const flat=()=>{const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=4;x.fillStyle='#8080ff';x.fillRect(0,0,4,4);return c},
 fine=(n,t)=>Load.asset(n,0).then(()=>fineQ=fineQ.then(async()=>{const c=await pic(n);t.dispose();t.image=c;slim(t);t.needsUpdate=true;await new Promise(r=>setTimeout(r,120))}).catch(()=>{}));
const tex=(n,srgb,rep)=>texC[n]||(texC[n]=(async()=>{const later=typeof Load!=='undefined'&&Load.later(n),t=new THREE.CanvasTexture(later?flat():await pic(n));if(later)fine(n,t);
  t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.flipY=!!rep;t.anisotropy=MOB?4:8;if(!later)slim(t);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;loadUp();return t})());
// Models are stored packed (tools/squeeze.py says how). This turns one back into an ordinary GLB.
async function unpack(b){const u=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()),n=new DataView(u.buffer).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(u.subarray(4,4+n))),L=j.buffers[0].byteLength,g=new ArrayBuffer(28+n+L),d=new DataView(g),B=28+n;let p=4+n;
  [0x46546C67,2,28+n+L,n,0x4E4F534A].forEach((v,i)=>d.setUint32(i*4,v,true));new Uint8Array(g,20,n).set(u.subarray(4,4+n));d.setUint32(20+n,L,true);d.setUint32(24+n,0x4E4942,true);
  for(const[k,o,c,w,lo,st]of j.z){const at=B+o;
    if(k==='r'){const q=new Uint8Array(g,at,c*w);for(let i=0;i<w;i++)for(let v=0;v<c;v++)q[v*w+i]=u[p++]}
    else if(k==='i'){const q=w===4?new Uint32Array(g,at,c):w===2?new Uint16Array(g,at,c):new Uint8Array(g,at,c);let a=0;for(let v=0;v<c;v++,p++){const z=(u[p]|u[p+c]<<8|u[p+2*c]<<16|u[p+3*c]<<24)>>>0;a+=z&1?-((z+1)/2):z/2;q[v]=a}p+=3*c}
    else{const q=new Float32Array(g,at,c*w);for(let i=0;i<w;i++){let a=0;for(let v=0;v<c;v++,p++){const z=u[p]|u[p+c]<<8;a+=z&1?-(z+1>>1):z>>1;const r=k==='q'?a&65535:a<<16>>16;q[v*w+i]=k==='q'?lo[i]+r*st[i]:r/1023}p+=c}
      if(k==='n')for(let v=0;v<c*3;v+=3){const l=1/(Math.hypot(q[v],q[v+1],q[v+2])||1);q[v]*=l;q[v+1]*=l;q[v+2]*=l}}}
  return g}
// all start straight away, so nothing waits for its turn
const packed={};for(const n in window.ASSETS||{})if(n.endsWith('.glb')){packed[n]=unpack(bytes(n));packed[n].catch(()=>{})}
const glb=async n=>{await here(n);const g=await(packed[n]||unpack(bytes(n)));delete packed[n];return new Promise((y,x)=>new THREE.GLTFLoader().parse(g,'',o=>{loadUp();y(o)},x))};
const pbr=async(n,rep,o={})=>{const[d,m,a]=await Promise.all([tex(n+'_d',true,rep),tex(n+'_n',false,rep),(typeof Load==='undefined'?ASSETS[n+'_a']:Load.has(n+'_a'))?tex(n+'_a',false,rep):null]);
  return new THREE.MeshStandardMaterial({map:d,normalMap:m,...(a?{roughnessMap:a,metalnessMap:a,metalness:1,roughness:1}:{roughness:.85}),...o})};
// Rays against the solid boxes of the current map. Returns distance or Infinity.
let BOX=[];const hitInfo={d:Infinity,b:null,ax:0,s:0};
function cast(o,d,max=1e9){let best=max;hitInfo.b=null;
  for(const b of BOX){let t0=0,t1=best,ax=-1,sg=0;
    for(let i=0;i<3;i++){const O=i===0?o.x:i===1?o.y:o.z,D=i===0?d.x:i===1?d.y:d.z;
      if(Math.abs(D)<1e-9){if(O<b.a[i]||O>b.b[i]){t0=1;t1=0;break}continue}
      let n=(b.a[i]-O)/D,f=(b.b[i]-O)/D,s=-1;if(n>f){const q=n;n=f;f=q;s=1}if(n>t0){t0=n;ax=i;sg=s}if(f<t1)t1=f;if(t0>t1)break}
    if(t0<=t1&&t0<best&&ax>=0){best=t0;hitInfo.b=b;hitInfo.ax=ax;hitInfo.s=sg}}
  hitInfo.d=best;return best}
// height of the ground you can walk on: raised decks and their steps. r: half the width of a body
const lift=(x,z,r=0)=>{let y=0;for(const b of BOX)if((b.k==='deck'||b.k==='step')&&b.b[1]>y&&x>b.a[0]-r&&x<b.b[0]+r&&z>b.a[2]-r&&z<b.b[2]+r)y=b.b[1];return y};
// the arenas you can pick, as they are saved and sent to a friend, and the deathmatch layout of one. Both come from the list in js/load.js, the only place an arena's number is written
const ARENAS=typeof Load==='undefined'?[0]:Load.list,arena=m=>ARENAS.includes(+m)?+m:0,bigOf=m=>Load.big(m);
const _d=new V3();
const clear=(a,b)=>{_d.subVectors(b,a);const l=_d.length();_d.multiplyScalar(1/l);return cast(a,_d,l)>=l-1e-3};
