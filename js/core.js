// Shared helpers, saved settings and asset loading
const V3=THREE.Vector3,Q4=THREE.Quaternion,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,D2R=Math.PI/180,TAU=Math.PI*2;
const wrap=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI};
const $=s=>document.querySelector(s);
const TEST=new URLSearchParams(location.search).get('t');
const DEF={sens:1.2,zoom:1,fov:90,vol:60,q:1,enemy:'#ff5a1f',raw:1,vm:1,knife:'fly',cm:1,fps:0,name:'',level:1,mode:'own',prim:'ak',sec:'usp',kfin:1,gfin:0,cr:0,cx:1,map:0,to:7,hs:0,
  xs:0,cs:3,cg:0,ct:2,cd:0,cds:3,ca:100,co:1,cot:1,cc:'#3dff7a',
  bh:1,ch:0,wj:0,sp:1,dn:1,kc:1,xv:1};
const S={...DEF};try{Object.assign(S,JSON.parse(localStorage.getItem('peek')||'{}'))}catch(e){}
// the gap used to be counted differently
if(localStorage.getItem('peek')&&!/"xv"/.test(localStorage.getItem('peek')))S.cg=clamp(Math.round(((+S.cg+1)*1.2-4)*2)/2,-4,20);
if(!['own','pistol','snipe','mix'].includes(S.mode))S.mode='own';
const save=()=>{try{localStorage.setItem('peek',JSON.stringify(S))}catch(e){}};
const bytes=n=>{const s=atob(ASSETS[n]),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b};
const mime=n=>'image/webp';
// A busy computer can fail to decode a picture once. Try again before giving up (three.js uses this too).
const _cib=window.createImageBitmap.bind(window);window.createImageBitmap=async(...a)=>{for(let i=0;;i++)try{return await _cib(...a)}catch(e){if(i>4)throw e;await new Promise(r=>setTimeout(r,150<<i))}};
const texC={};
const tex=(n,srgb,rep)=>texC[n]||(texC[n]=(async()=>{const im=await createImageBitmap(new Blob([bytes(n)],{type:mime(n)}));const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);
  const t=new THREE.CanvasTexture(c);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.flipY=!!rep;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})());
const glb=n=>new Promise((y,x)=>new THREE.GLTFLoader().parse(bytes(n).buffer,'',y,x));
const pbr=async(n,rep,o={})=>{const[d,m,a]=await Promise.all([tex(n+'_d',true,rep),tex(n+'_n',false,rep),ASSETS[n+'_a']?tex(n+'_a',false,rep):null]);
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
const _d=new V3();
const clear=(a,b)=>{_d.subVectors(b,a);const l=_d.length();_d.multiplyScalar(1/l);return cast(a,_d,l)>=l-1e-3};
