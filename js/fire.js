// The molotov: bottle, hands, flight, and the fire it leaves. Rules follow CS:GO, one unit there is U metres here.
// Flight, spread and damage use only sums, products and square roots on a shared seed, so both players of a duel get the same fire.
const FIRE={
 far:675*U,lob:202.5*U,own:1.25,up:10,grav:320*U,bounce:.45,fuse:2,// throw speeds, share of your own speed added, degrees added when aiming level
 slope:.866,air:128*U,r:2*U,// steepest floor it breaks on (30 degrees), how high above ground an air burst still lights it, bottle size
 max:13,range:118*U,gap:38*U,depth:4,turn:.7071,grow:1.83,life:7.03,// flames, how far from the middle, how far apart, generations, 45 degree turns, seconds to full size, seconds alight
 step:.2,ramp:[2,2,2,3,3,3,4,4,4,5,5,6,6,7,7],full:8,// health lost per fifth of a second: 12 in the first second, 63 in three, then 40 a second. A little hotter at the start than CS:GO, so running through costs something here
 reach:.8,high:1.3};// how close to a flame the middle of a body burns, and how far above it your feet are safe
const mulb=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const inBox=(x,y,z,r=0)=>{for(const b of BOX)if(x>b.a[0]-r&&x<b.b[0]+r&&y>b.a[1]&&y<b.b[1]&&z>b.a[2]-r&&z<b.b[2]+r)return true;return false};
const _f=new V3(),_g=new V3(),_fdn=new V3(0,-1,0),_fq=new Q4(),_fq2=new Q4();
// first solid thing a small ball meets on its way. Fills sw with the side it touched
const sw={ax:0,s:0};
function sweep(p,d,max,r){let best=max;sw.s=0;for(const b of BOX){let t0=0,t1=best,ax=-1,sg=0;for(let i=0;i<3;i++){const O=i===0?p.x:i===1?p.y:p.z,D=i===0?d.x:i===1?d.y:d.z,A=b.a[i]-r,B=b.b[i]+r;if(Math.abs(D)<1e-9){if(O<=A||O>=B){t0=1;t1=0;break}continue}let n=(A-O)/D,f=(B-O)/D,s=-1;if(n>f){const q=n;n=f;f=q;s=1}if(n>t0||n>-1e-7&&n===t0&&ax<0){t0=n;ax=i;sg=s}if(f<t1)t1=f;if(t0>t1)break}if(t0<=t1&&t0<best&&ax>=0){best=t0;sw.ax=ax;sw.s=sg}}return best}
// height of the floor under a point, or null
const floorAt=(x,y,z,max)=>{_g.set(x,y,z);const d=cast(_g,_fdn,max);return d<max?y-d:null};
const free2=(ax,ay,az,bx,by,bz)=>{_f.set(ax,ay,az);_g.set(bx-ax,by-ay,bz-az);const l=_g.length();if(l<1e-6)return true;_g.multiplyScalar(1/l);return cast(_f,_g,l)>=l-1e-4};

/* ---------- where the flames go ---------- */
// the whole fire is worked out the moment the bottle breaks: a list of [x, y, z, seconds until it lights, room around it]
function spread(p,v,seed){const r=mulb(seed),F=FIRE,o=[],D=[],K=[];let l=Math.sqrt(v.x*v.x+v.z*v.z);const tx=l>.3?v.x/l:0,tz=l>.3?v.z/l:0;
  // flames never hang over an edge: how far the floor stays level
  const room=(x,y,z)=>{let m=.68;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]])for(const d of[.22,.36,.52,.68]){if(d>=m)break;const X=x+a*d,Z=z+b*d;if(inBox(X,y+.05,Z))break;const g=floorAt(X,y+.05,Z,.12);if(g===null){m=d;break}}return m};
  const any=()=>{let a,b,q;do{a=r()*2-1;b=r()*2-1;q=a*a+b*b}while(q>1||q<.01);q=Math.sqrt(q);return[a/q,b/q]};
  o.push([p.x,p.y,p.z,0,Math.max(.25,room(p.x,p.y,p.z))]);D.push(null);K.push(0);
  for(let n=0;n<520&&o.length<F.max;n++){const i=Math.floor(r()*o.length);if(K[i]>=F.depth)continue;const P=o[i];let d;
    // the first ones go any way but lean towards the throw, later ones turn at most 45 degrees from their parent
    if(!D[i]){d=any();if(d[0]*tx+d[1]*tz<-.2&&r()<.5)continue}else{let k=0;do d=any();while(d[0]*D[i][0]+d[1]*D[i][1]<F.turn&&++k<40)}
    const s=F.gap*(1+r()*.12),x=P[0]+d[0]*s,z=P[2]+d[1]*s,h=P[1]+.5,dx=x-p.x,dz=z-p.z;if(dx*dx+dz*dz>F.range*F.range||inBox(x,h,z,.2)||!free2(P[0],h,P[2],x,h,z))continue;
    const y=floorAt(x,h,z,F.air);if(y===null||inBox(x,y+.05,z,.16))continue;
    if(o.some(q=>{const a=q[0]-x,b=q[1]-y,c=q[2]-z;return a*a+b*b+c*c<F.gap*F.gap}))continue;const m=room(x,y,z);if(m<.25)continue;
    const c=o.length,t=c<6?c*.03:.15+(c-5)/(F.max-6)*(F.grow-.15);o.push([x,y,z,Math.max(t,P[3]+.08),m]);D.push(d);K.push(K[i]+1)}
  return o}

/* ---------- drawing ---------- */
// colour is added and alpha darkens what is behind, so fire, smoke and sparks go out in one draw
const BLEND={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation};
// kinds: 0 flame, 1 smoke, 2 ember, 3 the first burst, 4 burning drops
const FIRE_FS=`uniform sampler2D uN;uniform float uK;varying vec2 vU;varying vec4 vA;
 void main(){float x=vU.x,y=vU.y,f=vA.x,s=vA.y,k=vA.z,t=vA.w;vec3 c;float a;
  if(k<.5||k>2.5&&k<3.5){float b=step(.5,k),n=texture2D(uN,vec2(x*.11+s*7.3,y*.17-t*.42+s*3.)).r,m=texture2D(uN,vec2(x*.27-s*5.1,y*.4-t*.83)).r,q=n*.62+m*.38-.5;
   float v;if(b<.5){float X=abs(x+q*1.7*y),u=max(0.,.3-y)*3.33;v=(1.-smoothstep(0.,mix(.95,.32,y),X))*1.45*(1.-y*.6)+q*3.4*(.4+y)-y*.4-u*u*(.25+x*x*1.6);v*=smoothstep(1.,.55,abs(x))*smoothstep(1.,.8,y);}
   else{float r=length(vec2(x,y*2.-1.));v=(1.05-r)*1.7+q*3.4*r;v*=smoothstep(1.,.75,r);}
   float e=smoothstep(.08,1.15,v)*(b>.5?1.:smoothstep(0.,.16,y));
   c=mix(vec3(.9,.07,.005),vec3(1.,.21,.012),smoothstep(.05,.5,e));c=mix(c,vec3(1.,.43,.06),smoothstep(.5,1.,e)*(1.-y*.6));c*=e*(.62+e*uK)*f;a=e*(b>.5?.3:.42)*f;}
  else if(k<1.5){float r=length(vec2(x,y*2.-1.)),n=texture2D(uN,vec2(x*.12+s*4.,y*.16-t*.06)).r;a=smoothstep(1.,.15,r)*smoothstep(.28,.72,n)*f;c=vec3(.045,.038,.034)*a;}
  else{float r=length(vec2(x,y*2.-1.));a=0.;c=vec3(1.,.42,.09)*smoothstep(1.,.1,r)*f*7.;}
  gl_FragColor=vec4(c,a);}`;
const FIRE_VS=`attribute vec4 aP,aB;attribute vec3 aC;uniform float uT;varying vec2 vU;varying vec4 vA;
 void main(){float t=uT-aB.x,e=aB.y-uT,k=aB.z,s=aP.w,w=aB.w,f=1.;vU=position.xy;vec3 p=aP.xyz,q=p;gl_Position=vec4(2.,2.,2.,1.);vA=vec4(0.);
  if(t<0.||e<0.)return;
  vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),C=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);float x=position.x,y=position.y;
  if(k<.5){float g=smoothstep(0.,.3,t)*smoothstep(0.,.9,e);f=smoothstep(0.,.18,t)*smoothstep(0.,.5,e);float h=aC.x*g*(.86+.1*sin(t*9.+s*50.)+.07*sin(t*23.+s*90.))*(1.+.35*smoothstep(.45,.0,t));
   q=p+R*(x*w*(.65+.35*g)+sin(t*2.7+s*40.)*.1*y*y)+normalize(mix(vec3(0.,1.,0.),C,.28))*(y*h);q.y-=.03;}
  else if(k<1.5){float c=fract(t*(.3+.1*s)+s);f=sin(c*3.1416)*smoothstep(.2,1.4,t)*smoothstep(0.,.8,e)*.55;float z=w*(.55+c*1.1);q=p+vec3(sin(s*30.+c*2.)*.22,.75+c*1.75,cos(s*47.+c*2.)*.22)+R*x*z+C*(y*2.-1.)*z;}
  else if(k<2.5){float c=fract(t*(.45+.5*s)+s*7.);f=(1.-c)*step(.15,t)*smoothstep(0.,.5,e);float z=w*(1.-c*.5);q=p+vec3(sin(c*5.+s*60.)*.25,c*1.9+.1,cos(c*4.+s*80.)*.25)+R*x*z+C*(y*2.-1.)*z;}
  else if(k<3.5){float c=t/(aB.y-aB.x);f=(1.-c)*(1.-c)*1.15;float z=w*(.35+.75*sqrt(c));q=p+vec3(0.,.2+c*.55,0.)+R*x*z+C*(y*2.-1.)*z;}
  else{f=smoothstep(0.,.25,e);q=p+aC*t-vec3(0.,4.1*t*t,0.);q.y=max(q.y,p.y+.01);q+=R*x*w+C*(y*2.-1.)*w;}
  vec4 v=viewMatrix*vec4(q,1.);float d=-v.z;f*=k>1.5&&k<2.5||k>3.5?1.:smoothstep(.3,1.1,-(viewMatrix*vec4(p,1.)).z);if(f<=.002)return;
  vA=vec4(f,s,k,uT);gl_Position=projectionMatrix*v;}`;
// burnt floor and the glow on it, one flat square per flame
const DECAL_VS=`attribute vec4 aP,aB;uniform float uT;varying vec2 vU;varying vec4 vA;void main(){float t=uT-aB.x;vU=position.xy;vA=vec4(smoothstep(0.,1.2,t),smoothstep(0.,.35,t)*smoothstep(-.4,.9,aB.y-uT)*(.85+.1*sin(uT*13.+aB.z*40.)+.08*sin(uT*29.+aB.z*70.)),aB.z,uT);
  gl_Position=t<0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(aP.xyz+vec3(position.x*aP.w,.006,position.y*aP.w),1.);}`;
const DECAL_FS=`uniform sampler2D uN;varying vec2 vU;varying vec4 vA;void main(){float r=length(vU),n=texture2D(uN,vU*.16+vA.z*9.).r,m=texture2D(uN,vU*.21+vA.z*5.-vec2(0.,vA.w*.13)).r;
  float a=smoothstep(1.,.3,r+(n-.5)*.75)*.6*vA.x*(.7+n*.5);a*=smoothstep(1.,.86,r);float g=smoothstep(1.,.1,r)*vA.y;float h=smoothstep(.56,.68,m)*smoothstep(.95,.3,r)*vA.y;
  gl_FragColor=vec4(vec3(1.,.3,.05)*g*g*.42+vec3(1.,.36,.05)*h*1.5,a);}`;
// a small flame on its own: the rag, the lighter. uS: width, height, brightness. uL: which way it is blown
const WICK_VS='uniform float uT;uniform vec3 uS,uL;varying vec2 vU;varying vec4 vA;void main(){vU=position.xy;vec3 p=(modelMatrix*vec4(0.,0.,0.,1.)).xyz,R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);float y=position.y,s=length(modelMatrix[0].xyz);vec3 L=uL*y*y+vec3(0.,1.,0.);vA=vec4(uS.z,.37,0.,uT*1.5);gl_Position=projectionMatrix*viewMatrix*vec4(p+R*position.x*uS.x*s+L*(y-.12)*uS.y*s*(.9+.12*sin(uT*17.)+.08*sin(uT*31.)),1.);}';
const QUAD=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);return g})();
const wick=(w,h,k=1)=>{const m=new THREE.Mesh(QUAD,new THREE.ShaderMaterial({...BLEND,uniforms:{uN:NOISE,uT:MOL.clock,uK:{value:1.5},uS:{value:new V3(w,h,k)},uL:{value:new V3()}},vertexShader:WICK_VS,fragmentShader:FIRE_FS}));m.frustumCulled=false;m.renderOrder=6;m.name='wick';
  // body.js switches shadows on for everything it holds, and a flame must not cast a square one
  Object.defineProperty(m,'castShadow',{get:()=>false,set(){}});return m};

/* ---------- the bottle ---------- */
const MOL={
 clock:{value:0},mats:null,
 mat(){if(this.mats)return this.mats;const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#d9cba6';x.fillRect(0,0,256,128);x.strokeStyle='#8c2f1d';x.lineWidth=5;x.strokeRect(-9,8,274,112);x.fillStyle='#8c2f1d';for(let i=0;i<4;i++){x.beginPath();x.moveTo(i*64+32,28);x.lineTo(i*64+50,62);x.lineTo(i*64+32,98);x.lineTo(i*64+14,62);x.fill()}for(let i=0;i<260;i++){x.fillStyle=`rgba(70,50,25,${Math.random()*.16})`;x.fillRect(Math.random()*256,Math.random()*128,Math.random()*22,1+Math.random()*5)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  return this.mats={glass:new THREE.MeshPhysicalMaterial({color:'#3f6127',metalness:0,roughness:.06,clearcoat:1,clearcoatRoughness:.04,transparent:true,opacity:.6,depthWrite:false,envMapIntensity:1.5}),fuel:new THREE.MeshStandardMaterial({color:'#a8641a',roughness:.25,emissive:'#3a1a04',emissiveIntensity:.5}),rag:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:2}),label:new THREE.MeshStandardMaterial({map:t,roughness:.8}),steel:new THREE.MeshStandardMaterial({color:'#b9bec4',metalness:1,roughness:.28})}},
 lathe(l,m,n=26){return new THREE.Mesh(new THREE.LatheGeometry(l.map(([r,y])=>new THREE.Vector2(r/1000,y/1000)),n),m)},
 // cloth pushed into the neck and hanging over the side, black at the burning end
 cloth(m){const N=16,W=5,p=[],c=[],id=[],K=new THREE.Color(),path=new THREE.CatmullRomCurve3([[0,116,0],[0,142,0],[3,160,1],[14,168,2],[23,154,2],[25,132,1],[27,112,-2]].map(a=>new V3(a[0]/1000,a[1]/1000,a[2]/1000)));
  for(let i=0;i<=N;i++){const u=i/N,q=path.getPoint(u),t=path.getTangent(u),h=.0065+.0085*Math.min(1,u*1.7);for(let j=0;j<=W;j++){const k=j/W*2-1,f=Math.sin(k*5+u*7)*.0028*(.5+u);p.push(q.x+t.y*f,q.y-t.x*f,q.z+k*h);const b=clamp(1-Math.abs(u-.52)*3.2,0,1);K.set('#cfc3a8').lerp(new THREE.Color('#1a120c'),b*.95).multiplyScalar(.9+.1*Math.sin(j*3));c.push(K.r,K.g,K.b)}}
  for(let i=0;i<N;i++)for(let j=0;j<W;j++){const a=i*(W+1)+j;id.push(a,a+1,a+W+2,a,a+W+2,a+W+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(id);g.computeVertexNormals();return new THREE.Mesh(g,m)},
 make(gh){const g=new THREE.Group(),w=new THREE.Group();g.name='mol';w.name='sp';g.add(w);g.userData={sp:w,tip:[0,.16],base:[0,.02],at:w};if(gh)return g;const m=this.mat();
  const fuel=this.lathe([[0,-71],[27,-71],[28.5,-66],[28.5,38],[0,38]],m.fuel),gl=this.lathe([[0,-72],[26,-75],[30,-72],[31,-66],[31,42],[29.5,54],[24,68],[16,82],[13,93],[12.4,128],[14.6,129],[14.8,137],[12.6,139],[10.6,138],[10.6,120]],m.glass,30),la=this.lathe([[31.3,-42],[31.3,14]],m.label,30);
  gl.renderOrder=2;fuel.castShadow=la.castShadow=true;const f=wick(.021,.085);f.position.set(.012,.166,0);w.add(fuel,la,this.cloth(m.rag),gl,f);g.userData.wick=f;g.traverse(o=>{if(o.isMesh)o.receiveShadow=o!==f});return g},
 lighter(){const g=new THREE.Group(),m=this.mat(),b=new THREE.Mesh(new THREE.BoxGeometry(.013,.036,.022),m.steel),h=new THREE.Mesh(new THREE.CylinderGeometry(.0045,.0045,.009,10),m.steel),f=wick(.007,.03);b.position.y=-.01;h.position.y=.0125;f.position.y=.017;g.add(b,h,f);g.userData.wick=f;g.visible=false;return g},
 // a: who throws, far: left click. pos and vel are what both players' games start from
 throwOf(a,far){const F=FIRE,p=(a.pitch/D2R+(90-Math.abs(a.pitch/D2R))*F.up/90)*D2R,c=Math.cos(p),d=new V3(-Math.sin(a.yaw)*c,Math.sin(p),-Math.cos(a.yaw)*c),o=a.eye();if(!far)o.y-=12*U;const l=sweep(o,d,22*U,F.r);
  return{pos:o.addScaledVector(d,Math.max(0,l-6*U)),vel:d.multiplyScalar(far?F.far:F.lob).addScaledVector(a.v,F.own),seed:1+Math.floor(Math.random()*2e9)}},
 // first person: the flame leans with the hand, the lighter sits in the left one, and the bottle is gone once it is thrown
 hand(V,G,dt){const c=V.clip,C=V.kn,dr=C.draw.includes(c),u=G.userData.wick.material.uniforms;if(dr)this.gone=false;if((C.stab===c||C.cuts.includes(c))&&V.ct>=c.hit)this.gone=true;G.visible=!this.gone;
  const lit=dr?clamp((V.ct-c.lit)/.22,0,1):1;u.uS.value.z=.8*lit;u.uS.value.y=.085*(.4+.6*lit);const L=this.lt||(this.lt=(()=>{const q=this.lighter();V.root.add(q);return q})()),near=dr&&V.ct<c.lit+.55;L.visible=near;
  if(near){const B=V.rig.B;V.rig.root.updateMatrixWorld(true);B.L_Finger11.getWorldPosition(L.position);B.L_Finger02.getWorldPosition(_f);L.position.lerp(_f,.5);L.position.y+=.022;L.rotation.set(0,.5,-.18);const q=L.userData.wick.material.uniforms.uS.value;q.z=clamp((V.ct-c.lit+.17)/.05,0,1)*clamp((c.lit+.25-V.ct)/.08,0,1)}
  G.updateMatrixWorld(true);G.userData.wick.getWorldPosition(_f);const l=this.lp||(this.lp=_f.clone());if(dt>1e-4){const k=1-Math.exp(-dt*14);for(const i of'xyz')u.uL.value[i]+=(clamp(-(_f[i]-l[i])/dt*.55,-.9,.9)-u.uL.value[i])*k;l.copy(_f)}},
 // light from the rag on the hands: call after fx.hands with the first-person light
 glow(V,l){if(V.name!=='mol'||this.gone)return;const u=V.cur.userData.wick;u.getWorldPosition(l.position);l.intensity=u.material.uniforms.uS.value.z*(.16+.03*Math.sin(this.clock.value*19)+.02*Math.sin(this.clock.value*33))}};
{const mk=Knife.make;Knife.make=function(k,u='me',gh=0){return k==='mol'?MOL.make(gh):mk.call(this,k,u,gh)};
 // while the button is down the throw waits at the top. V.held is set by main.js
 const vs0=View.prototype.show;View.prototype.show=function(k){vs0.call(this,k);if(k!=='mol'&&MOL.lt)MOL.lt.visible=false};const vk=View.prototype.knife;View.prototype.knife=function(a,dt,G,w){const c=this.kn===CLIPS.mol?this.clip:null;if(c&&c.hold&&this.held&&this.ct<=c.hold&&this.ct+dt>c.hold)this.ct=c.hold-dt;vk.call(this,a,dt,G,w);if(this.kn===CLIPS.mol)MOL.hand(this,G,dt)}}
KAT.mol=[-.042,-.01,.02];
CLIPS.mol=(()=>{const G=[.74,.8,.83,.86,.62],open=[.3,.12,.1,.15,.1],hold=[.6,.5,.48,.5,.4],m0=[.155,-.165,-.4],mu=[-.2,.96,-.1],mf=[-.5,-.12,-.86],I=(e)=>kp(m0,mu,mf,0,0,G,e),up=[.04,1,.02],uf=[-.62,0,-.78];
 const far=clip(1,[[0,I()],[.16,kp([.19,-.09,-.33],[.05,.98,.15],[-.3,.05,-.95],0,0,G,{l:[.04,.05,-.03]})],[.34,kp([.2,-.045,-.31],[.3,.88,.34],[-.15,.35,-.95],0,0,G,{l:[.12,.17,-.12]})],[.42,kp([.202,-.042,-.307],[.31,.87,.36],[-.15,.36,-.94],0,0,G,{l:[.12,.17,-.12]})],[.47,kp([.18,.05,-.36],[.1,.9,-.35],[-.3,-.35,-.9],0,0,G,{l:[.05,.08,-.03]})],[.52,kp([.1,.0,-.5],[-.1,.45,-.9],[-.35,-.9,-.4],0,0,open,{l:[-.03,-.02,.05]})],[.62,kp([.0,-.17,-.45],[-.35,-.1,-.95],[-.4,-1,.1],0,0,open,{l:[-.05,-.05,.07]})],[1,kp([.1,-.42,-.32],[-.2,.6,-.7],[-.5,-.6,-.6],0,0,hold)]],{hold:.42,hit:.52,roll:.5,ev:[[.05,'slosh']]});
 const lob=clip(1,[[0,I()],[.18,kp([.165,-.18,-.385],[-.02,.98,.1],[-.45,-.05,-.9],0,0,G,{l:[.03,.02,-.02]})],[.34,kp([.17,-.19,-.375],[.06,.96,.2],[-.4,.25,-.9],0,0,G,{l:[.06,.06,-.04]})],[.42,kp([.17,-.192,-.373],[.065,.955,.21],[-.4,.26,-.9],0,0,G,{l:[.06,.06,-.04]})],[.47,kp([.155,-.195,-.39],[-.05,.97,.0],[-.45,.05,-.9],0,0,G)],[.52,kp([.135,-.12,-.47],[-.05,.95,-.3],[-.5,.2,-.85],0,0,open)],[.62,kp([.12,-.055,-.47],[.05,.95,-.05],[-.45,.45,-.8],0,0,open)],[1,kp([.15,-.42,-.32],[-.1,.9,-.2],[-.5,-.2,-.85],0,0,hold)]],{hold:.42,hit:.52,roll:.12,ev:[[.05,'slosh']]});
 // the left hand comes up with a lighter and touches the rag
 const lr=[.315,.205,-.03];
 return{idle:I(),cuts:[far,far,far],stab:lob,draw:[
  clip(1.1,[[0,kp([.19,-.43,-.32],[.1,.95,.25],[-.45,-.1,-.88],0,0,G)],[.2,kp([.13,-.215,-.375],[.12,.98,-.05],[-.55,-.1,-.8],0,0,G,{l:[.12,.1,-.02]})],[.34,kp([.12,-.2,-.38],[.14,.98,-.05],[-.57,-.1,-.8],0,0,G,{l:lr})],[.6,kp([.12,-.2,-.38],[.14,.98,-.05],[-.57,-.1,-.8],0,0,G,{l:lr})],[.78,kp([.15,-.15,-.4],[-.12,.98,-.05],mf,0,0,G,{l:[.08,.06,.02]})],[1.1,I()]],{lit:.52,ev:[[.06,'slosh'],[.4,'light']]}),
  // tossed up once, caught, then lit
  clip(1.35,[[0,kp([.17,-.44,-.32],up,uf,0,0,open,{s:-TAU*.9})],[.14,kp([.13,-.27,-.37],up,uf,0,0,open,{o:[0,.05,0],s:-TAU*.75})],[.32,kp([.125,-.25,-.38],up,uf,0,0,open,{o:[0,.17,0],s:-TAU*.36})],[.5,kp([.125,-.225,-.38],up,uf,0,0,open,{o:[0,.015,0],s:-TAU*.02,l:[.12,.1,-.02]})],[.58,kp([.125,-.235,-.38],[.14,.98,-.05],[-.57,-.1,-.8],0,0,G,{l:lr})],[.68,kp([.12,-.2,-.38],[.14,.98,-.05],[-.57,-.1,-.8],0,0,G,{l:lr})],[.86,kp([.12,-.2,-.38],[.14,.98,-.05],[-.57,-.1,-.8],0,0,G,{l:lr})],[1.04,kp([.15,-.15,-.4],[-.12,.98,-.05],mf,0,0,G,{l:[.08,.06,.02]})],[1.35,I()]],{lit:.78,ev:[[.1,'toss'],[.56,'snap'],[.66,'light']]})],
 look:[
  // tilted to the light, turned round to read the label, a small shake
  clip(3.4,[[0,I()],[.4,kp([.075,-.115,-.36],[-.42,.9,.1],[-.75,-.3,-.6],0,0,G,{l:[.04,.03,-.03]})],[.95,kp([.06,-.1,-.35],[-.62,.78,.05],[-.75,-.55,-.35],0,0,G,{l:[.04,.03,-.03]})],[1.5,kp([.065,-.105,-.35],[-.2,.97,.1],[-.95,-.15,.25],0,0,G,{l:[.04,.03,-.03]})],[1.9,kp([.08,-.11,-.355],[.25,.96,.1],[-.8,.2,-.5],0,0,G)],[2.1,kp([.095,-.09,-.36],[.35,.93,.05],[-.7,.2,-.65],0,0,G)],[2.24,kp([.09,-.125,-.36],[.2,.97,.05],[-.7,.1,-.7],0,0,G)],[2.38,kp([.095,-.095,-.36],[.33,.93,.05],[-.7,.2,-.65],0,0,G)],[2.55,kp([.1,-.12,-.365],[.15,.98,.02],[-.65,.05,-.75],0,0,G)],[3.4,I()]],{ev:[[.42,'slosh'],[2.08,'slosh'],[2.36,'slosh']]}),
  // thrown up burning for one full turn, caught, then spun on the palm
  clip(3.3,[[0,I()],[.22,kp([.12,-.2,-.37],up,uf,0,0,G)],[.34,kp([.12,-.245,-.37],up,uf,0,0,hold)],[.44,kp([.12,-.165,-.375],up,uf,0,0,open,{o:[0,.03,0],s:-.25})],[.74,kp([.12,-.25,-.38],[.2,.96,.15],uf,0,0,open,{o:[0,.2,0],s:-TAU*.52,l:[.03,.03,-.03]})],[1.02,kp([.12,-.185,-.375],up,uf,0,0,open,{o:[0,.014,0],s:-TAU*.98})],[1.1,kp([.12,-.26,-.37],up,uf,0,0,G,{s:-TAU})],[1.26,kp([.12,-.19,-.37],up,uf,0,0,G,{s:-TAU})],[1.5,kp([.1,-.17,-.365],up,uf,0,0,open,{s:-TAU})],[1.95,kp([.1,-.15,-.365],up,uf,0,0,open,{o:[0,.012,0],s:-TAU,r:TAU*.95,l:[.03,.03,-.03]})],[2.35,kp([.1,-.16,-.365],up,uf,0,0,open,{o:[0,.006,0],s:-TAU,r:TAU*1.95})],[2.5,kp([.115,-.185,-.37],up,uf,0,0,G,{s:-TAU,r:TAU*2})],[3.3,I({s:-TAU,r:TAU*2})]],{ev:[[.38,'toss'],[1.07,'snap'],[1.48,'spin'],[2.46,'snap']]})]}})();

/* ---------- bottles in the air and fires on the ground ---------- */
const FN=130,FS=2;// pictures per fire, fires at once (one bottle each)
class Fires{
  constructor(scene){this.t=0;this.acc=0;this.id=0;this.fire=[];this.vic={};this.onBurst=null;this.fi=0;this.from=new V3();
    const inst=(n,o)=>{const g=new THREE.InstancedBufferGeometry();g.index=QUAD.index;g.setAttribute('position',QUAD.attributes.position);for(const k in o)g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(n*o[k]),o[k]));g.instanceCount=n;return g},U_={uN:NOISE,uT:MOL.clock,uK:{value:.95}};
    this.fg=inst(FN*FS,{aP:4,aB:4,aC:3});this.fm=new THREE.Mesh(this.fg,new THREE.ShaderMaterial({...BLEND,uniforms:U_,vertexShader:FIRE_VS,fragmentShader:FIRE_FS}));this.fm.renderOrder=5;
    const dg=inst(FIRE.max*FS,{aP:4,aB:3});dg.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));this.dg=dg;this.dm=new THREE.Mesh(dg,new THREE.ShaderMaterial({...BLEND,uniforms:U_,vertexShader:DECAL_VS,fragmentShader:DECAL_FS,side:2,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));this.dm.renderOrder=1;
    const s=new THREE.BufferGeometry();s.setAttribute('position',new THREE.Float32BufferAttribute([-.02,-.008,.002,.018,-.012,-.002,.004,.02,.003],3));s.computeVertexNormals();this.SN=22;this.sm=new THREE.InstancedMesh(s,new THREE.MeshStandardMaterial({color:'#7f9a55',roughness:.08,metalness:.25,side:2,transparent:true,opacity:.75}),this.SN*FS);this.sh=[];for(let i=0;i<this.SN*FS;i++)this.sh.push({p:new V3(),v:new V3(),r:new THREE.Euler(),w:new V3(),k:1,y:0,on:0});
    for(const m of[this.fm,this.dm,this.sm]){m.frustumCulled=false;m.visible=false;scene.add(m)}
    this.lamp=new THREE.PointLight('#ff8636',0,9,1.8);scene.add(this.lamp);
    this.bot=[];for(let i=0;i<FS+1;i++){const g=MOL.make(0);g.visible=false;scene.add(g);g.scale.setScalar(1.15);g.userData.wick.material.uniforms.uS.value.set(.045,.2,1.5);this.bot.push({g,on:0,p:new V3(),q:new V3(),v:new V3()})}this.m4=new THREE.Matrix4();this.wipe()}
  // late: seconds this throw is already old, for one that came over the internet
  throwIt(pos,vel,owner,seed=1,late=0){const b=this.bot.find(b=>!b.on)||this.bot[0];b.on=1;b.t=0;b.p.copy(pos);b.q.copy(pos);b.v.copy(vel);b.dir={x:vel.x,z:vel.z};b.owner=owner;b.seed=seed;b.id=++this.id;b.g.visible=true;b.spin=0;b.yaw=Math.atan2(vel.x,vel.z);b.rate=9+Math.min(9,vel.length()*.5);for(let n=Math.round(Math.min(late,.5)/TICK);n-->0&&b.on;)this.fly(b);return b.id}
  fly(b){const F=FIRE;b.q.copy(b.p);b.t+=TICK;b.v.y-=F.grav*TICK/2;let left=TICK;
    for(let n=0;n<4&&left>1e-7;n++){const v=b.v.length();if(v<1e-4)break;_f.copy(b.v).multiplyScalar(1/v);const L=v*left,d=sweep(b.p,_f,L,F.r);b.p.addScaledVector(_f,Math.max(0,d-1e-4));if(!sw.s||d>=L)break;left-=d/v;
      if(sw.ax===1&&sw.s>0){this.burst(b,b.p.y-F.r);return}
      // it loses more than half its speed on every wall
      b.v.setComponent(sw.ax,-b.v.getComponent(sw.ax));b.v.multiplyScalar(F.bounce);b.rate*=-.6;if(v>1.5&&SFX.clang)SFX.clang(b.p)}
    b.v.y-=F.grav*TICK/2;
    if(b.t>=F.fuse-1e-6){const y=floorAt(b.p.x,b.p.y,b.p.z,F.air);this.burst(b,y)}}
  // y: the floor it lights, or null when it went off too high
  burst(b,y){b.on=0;b.g.visible=false;const p=b.p.clone(),lit=y!==null,T=this.t,i=this.fi=(this.fi+1)%FS,B=i*FN,A=this.fg.attributes,r=mulb(b.seed^0x5bd1e995);let n=B;
    const put=(x,y,z,s,t0,t1,k,w,a=0,c=0,d=0)=>{if(n>=B+FN)return;A.aP.setXYZW(n,x,y,z,s);A.aB.setXYZW(n,t0,t1,k,w);A.aC.setXYZ(n,a,c,d);n++};
    for(let j=B;j<B+FN;j++)A.aB.setXYZW(j,1e9,0,0,0);
    let f=null;if(lit){p.y=y;
      // broken with its middle inside a wall or a crate: light the floor beside it, or it would burn people on both sides
      for(const b of BOX)if(p.x>b.a[0]&&p.x<b.b[0]&&p.z>b.a[2]&&p.z<b.b[2]&&y+.3>b.a[1]&&y+.3<b.b[1]){const e=[p.x-b.a[0],b.b[0]-p.x,p.z-b.a[2],b.b[2]-p.z],m=e.indexOf(Math.min(...e));if(m<2)p.x=m?b.b[0]+.1:b.a[0]-.1;else p.z=m>2?b.b[2]+.1:b.a[2]-.1}
      const P=spread(p,b.dir,b.seed);f={id:b.id,owner:b.owner,t0:T,end:T+FIRE.life,pts:P,c:new V3(),on:1};for(const q of P){f.c.x+=q[0]/P.length;f.c.y+=q[1]/P.length;f.c.z+=q[2]/P.length}
      // smoke covers the most screen and costs the most, so only every second point smokes
      for(let j=0;j<P.length;j+=2){const q=P[j];put(q[0],q[1],q[2],r(),T+q[3],f.end,1,.72)}
      // several flames round each point, none of them through a wall or over an edge
      for(const q of P){const m=Math.min(.52,q[4]);for(let j=0;j<4;j++){let x=q[0],z=q[2];if(j){const a=(j+r()*.7)/3*TAU,d=m*(.55+r()*.45),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(!inBox(X,q[1]+.3,Z,.05)&&free2(x,q[1]+.3,z,X,q[1]+.3,Z)){x=X;z=Z}}put(x,q[1],z,r(),T+q[3]+r()*.15,f.end-r()*.5,0,.4+r()*.2,j?.6+r()*.45:1+r()*.4)}
        for(let j=0;j<2;j++)put(q[0]+(r()-.5)*.6,q[1],q[2]+(r()-.5)*.6,r(),T+q[3],f.end,2,.007+r()*.007)}
      const D=this.dg.attributes;for(let j=0;j<FIRE.max;j++){const q=P[j],k=i*FIRE.max+j;if(q){D.aP.setXYZW(k,q[0],q[1]+j*.0004,q[2],q[4]);D.aB.setXYZ(k,T+q[3],f.end,r())}else D.aB.setXYZ(k,1e9,0,0)}D.aP.needsUpdate=D.aB.needsUpdate=true;this.dm.visible=true;const o=this.fire[i];if(o&&o.on)this.out(o);this.fire[i]=f}
    put(p.x,p.y,p.z,r(),T,T+.42,3,1.15);for(let j=0;j<18;j++){const a=r()*TAU,v=1.2+r()*2.8;put(p.x,p.y+.04,p.z,r(),T,T+.3+r()*.5,4,.012+r()*.014,Math.cos(a)*v,1+r()*3,Math.sin(a)*v)}
    for(const k in A)if(k!=='position')A[k].needsUpdate=true;this.fm.visible=true;
    for(let j=0;j<this.SN;j++){const q=this.sh[i*this.SN+j],a=r()*TAU,v=.6+r()*2.4;q.p.copy(p);q.p.y+=.06;q.v.set(Math.cos(a)*v+b.v.x*.08,.8+r()*2.4,Math.sin(a)*v+b.v.z*.08);q.r.set(r()*6,r()*6,r()*6);q.w.set(r()*20-10,r()*20-10,r()*20-10);q.k=.6+r()*1.1;q.y=lit?y:-9;q.on=1}this.sT=0;this.sm.visible=true;
    if(SFX.glass)SFX.glass(p);if(f&&SFX.burn)SFX.burn(f.id,p,true);if(this.onBurst)this.onBurst(p,b.owner,lit,b.id)}
  out(f){f.on=0;if(SFX.burn)SFX.burn(f.id,f.c,false)}
  // game time: call with the same step as everything else
  tick(dt){this.acc+=dt;while(this.acc>=TICK-1e-9){this.acc-=TICK;this.t+=TICK;for(const b of this.bot)if(b.on)this.fly(b);for(const f of this.fire)if(f&&f.on&&this.t>=f.end)this.out(f)}}
  // the flame touching somebody standing at x,y,z, or null. Never through a wall or from another level
  touch(x,y,z){for(const f of this.fire)if(f&&f.on)for(const p of f.pts){if(this.t<f.t0+p[3])continue;const a=x-p[0],b=z-p[2],d=y-p[1];if(a*a+b*b>FIRE.reach*FIRE.reach||d>FIRE.high||d<-1.5)continue;if(free2(p[0],p[1]+.3,p[2],x,clamp(p[1]+.3,y+.1,y+1.5),z)){this.by=f.owner;return p}}return null}
  // health lost in this step. who: one name for each body, they burn separately. Two fires on one spot do not add up
  damage(x,y,z,dt,who='me'){const s=this.vic[who]||(this.vic[who]={k:0,n:0}),F=FIRE,p=this.fire.some(f=>f&&f.on)&&this.touch(x,y,z);let d=0;if(p){this.from.set(p[0],p[1],p[2]);s.c=0;s.k+=dt;while(s.k>=F.step-1e-6){s.k-=F.step;d+=s.n<F.ramp.length?F.ramp[s.n]:F.full;s.n++}s.n=Math.min(s.n,F.ramp.length)}
    // out of it the burn eases off as fast as it built up
    else if(s.n){s.c=(s.c||0)+dt;if(s.c>=F.step){s.c-=F.step;s.n--;s.k=0}}else s.k=0;return d}
  // for the computer opponent: how deep a spot is inside a fire in metres, counting flames still to come. 0 is safe
  near(x,z,m=1.25){let r=0;for(const f of this.fire)if(f&&f.on){/* nowhere near it: done */let q=f.ext;if(!q||q[4]!==f.pts.length){q=f.ext=[1e9,-1e9,1e9,-1e9,f.pts.length];for(const p of f.pts){q[0]=Math.min(q[0],p[0]);q[1]=Math.max(q[1],p[0]);q[2]=Math.min(q[2],p[2]);q[3]=Math.max(q[3],p[2])}}if(x<q[0]-m||x>q[1]+m||z<q[2]-m||z>q[3]+m)continue;for(const p of f.pts){const a=x-p[0],b=z-p[2],d=m-Math.sqrt(a*a+b*b);if(d>r)r=d}}return r}
  // every picture. k: how far between two game steps
  draw(dt,k=1){const T=MOL.clock.value=this.t+k*TICK;
    for(const b of this.bot)if(b.on){b.spin+=b.rate*dt;b.g.position.lerpVectors(b.q,b.p,k);_fq.setFromAxisAngle(_Y,b.yaw);_fq2.setFromAxisAngle(_X,b.spin+.4);b.g.quaternion.copy(_fq).multiply(_fq2);const l=b.g.userData.wick.material.uniforms.uL.value;l.copy(b.v).multiplyScalar(-.16);l.y*=.6}
    let L=0,best=null;for(const f of this.fire)if(f&&f.on){const q=Math.min(1,(T-f.t0)/.5)*clamp((f.end-T)/.9,0,1);if(q>L){L=q;best=f}}
    if(best){const e=Math.max(0,1-(T-best.t0)*3.5);this.lamp.position.set(best.c.x,best.c.y+.8,best.c.z);this.lamp.intensity=(L*(9+2.2*Math.sin(T*11)+1.6*Math.sin(T*27.3)+1.2*Math.sin(T*47))+e*26)}else this.lamp.intensity=0;
    this.fm.visible=!!best||this.sT<1;
    if(this.sm.visible&&this.sT<2.2){this.sT+=dt;for(let i=0;i<this.sh.length;i++){const q=this.sh[i];if(q.on){q.v.y-=9.8*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<q.y+.004){q.p.y=q.y+.004;if(q.v.y<-.9){q.v.y*=-.3;q.v.x*=.55;q.v.z*=.55;q.w.multiplyScalar(.5)}else{q.v.set(0,0,0);q.w.set(0,0,0);q.r.x=1.57;q.r.y=0;q.on=0}}q.r.x+=q.w.x*dt;q.r.y+=q.w.y*dt;q.r.z+=q.w.z*dt}_f.setScalar(q.k);this.sm.setMatrixAt(i,this.m4.compose(q.p,_fq.setFromEuler(q.r),_f))}this.sm.instanceMatrix.needsUpdate=true}}
  // clears everything, for a new round. warm(): shows it all once so nothing is prepared mid-fight
  wipe(){for(const f of this.fire)if(f&&f.on)this.out(f);this.fire=[];this.vic={};this.t=this.acc=0;this.sT=9;for(const b of this.bot){b.on=0;b.g.visible=false}for(const q of this.sh){q.on=0;q.k=0;q.p.set(0,-50,0)}for(let i=0;i<FN*FS;i++)this.fg.attributes.aB.setXYZW(i,1e9,0,0,0);for(let i=0;i<FIRE.max*FS;i++)this.dg.attributes.aB.setXYZ(i,1e9,0,0);this.fg.attributes.aB.needsUpdate=this.dg.attributes.aB.needsUpdate=true;this.fm.visible=this.dm.visible=this.sm.visible=false;this.lamp.intensity=0}
  warm(){this.fm.visible=this.dm.visible=this.sm.visible=true;for(const b of this.bot)b.g.visible=true}
}
