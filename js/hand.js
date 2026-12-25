// First-person gloves and sleeves. The mesh comes from tools/make_hands.py; the arms are still solved by the soldier rig and these follow it.
const HX=new V3(1,0,0),HY=new V3(0,1,0);
const Hands={
  // cloth weave: r height, g thread colour. Knit on the left half of the tile's meaning is left to the scale it is used at
  weave(){const N=128,d=new Uint8Array(N*N*4),T=8;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*T,v=y/N*T,tw=(Math.floor(u)+Math.floor(v))&1,a=Math.sin(((u%1)+(v%1))*PI*2)*.12,h=tw?Math.sin((u%1)*PI)*(.72+.28*Math.sin((v%1)*PI)):Math.sin((v%1)*PI)*(.72+.28*Math.sin((u%1)*PI)),i=(y*N+x)*4;d[i]=clamp(h+a*.5,0,1)*255;d[i+1]=(.62+.38*h)*255;d[i+2]=128;d[i+3]=255}
    const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t},
  async load(){const s=atob(HANDZ),z=new Uint8Array(s.length);for(let i=0;i<s.length;i++)z[i]=s.charCodeAt(i);const b=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(),{n,t}=HANDM;let o=0;
    const P=new Int16Array(b,o,n*3);o+=n*6;const T=new Uint16Array(b,o,t*3);o+=t*6;const M=new Int8Array(b,o,n*3);o+=n*3;const C=new Uint8Array(b,o,n*3);o+=n*3;const J=new Uint8Array(b,o,n*4);o+=n*4;const W=new Uint8Array(b,o,n*4);
    const m=this.mat();this.geo={};for(const sd of'LR'){const f=sd==='L'?1:-1,g=new THREE.BufferGeometry(),p=new Float32Array(n*3),q=new Float32Array(n*3),k=new Uint8Array(n*4),a=new Uint8Array(n),ix=new Uint16Array(T);
      for(let i=0;i<n;i++){for(let j=0;j<3;j++){p[i*3+j]=P[i*3+j]/1e5*(j?1:f);q[i*3+j]=M[i*3+j]/127*(j?1:f)}const w=Math.round(C[i*3]/60);if(w>1)k[i*4+w-1]=255;k[i*4]=C[i*3+2];a[i]=C[i*3+1]}
      if(f<0)for(let i=0;i<ix.length;i+=3){const e=ix[i];ix[i]=ix[i+1];ix[i+1]=e}
      g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('hm',new THREE.BufferAttribute(k,4,true));g.setAttribute('ha',new THREE.BufferAttribute(a,1,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(J,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4,true));g.setIndex(new THREE.BufferAttribute(ix,1));this.geo[sd]=g}
    this.m=m},
  mat(){const m=new THREE.MeshStandardMaterial({color:'#fff',roughness:.9,metalness:0}),wv={value:this.weave()};m.onBeforeCompile=s=>{s.uniforms.uN=NOISE;s.uniforms.uV=wv;
      s.vertexShader='attribute vec4 hm;attribute float ha;varying vec4 vM;varying float vA;varying vec3 vO,vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vB=normal;vM=hm;vA=ha;');
      s.fragmentShader=`uniform sampler2D uN,uV;varying vec4 vM;varying float vA;varying vec3 vO,vB;float hH,hR;
vec4 tri(sampler2D t,float k,vec3 b){return texture(t,vO.zy*k)*b.x+texture(t,vO.xz*k)*b.y+texture(t,vO.xy*k)*b.z;}
`+s.fragmentShader.replace('#include <map_fragment>',`
 {vec3 b=pow(abs(normalize(vB)),vec3(4.));b/=b.x+b.y+b.z;vec4 r=smoothstep(.38,.62,vM);r.x=smoothstep(.485,.515,vM.x);float big=tri(uN,9.,b).r,fine=tri(uN,55.,b).r;
  vec4 kn=tri(uV,105.,b),tw=tri(uV,72.,b);
  vec3 cl=vec3(.036,.038,.036)*kn.g*mix(.88,1.12,big);float h=kn.r*.00022;hR=.93;
  float gr=tri(uN,150.,b).r;vec3 le=vec3(.092,.083,.064)*mix(.7,1.25,big)*mix(.86,1.12,gr);le=mix(le,vec3(.04,.036,.03),smoothstep(.5,.72,big)*.6);cl=mix(cl,le,r.x);h=mix(h,gr*.00012+fine*.0001,r.x);hR=mix(hR,.66,r.x);
  cl=mix(cl,vec3(.017)*mix(.8,1.3,fine),r.y);h=mix(h,fine*.00005,r.y);hR=mix(hR,.66,r.y);
  cl=mix(cl,vec3(.02,.02,.019)*tw.g,r.z);h=mix(h,tw.r*.0003,r.z);hR=mix(hR,.85,r.z);
  vec3 sv=vec3(.135,.125,.082)*mix(.72,1.0,tw.g)*mix(.8,1.18,big);cl=mix(cl,sv,r.w);h=mix(h,tw.r*.00026,r.w);hR=mix(hR,.95,r.w);
  // the join between two materials is a sewn edge
  vec4 e=vM*(1.-vM)*4.;float ed=max(1.-smoothstep(.0,.07,abs(vM.x-.5)),max(e.y,e.z));cl*=1.-.45*ed*step(.2,ed);h-=ed*.0004;
  cl=mix(cl,vec3(.30,.25,.17),.035*smoothstep(.3,.8,big)*(1.-r.w));
  diffuseColor.rgb=cl*mix(.38,1.,vA);hH=h;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=hR;')
       .replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec2 dh=vec2(dFdx(hH),dFdy(hH));vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 g=sign(dt)*(dh.x*r1+dh.y*r2);normal=normalize(abs(dt)*normal-g*1.6);}`)
       .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=mix(.45,1.,vA);reflectedLight.indirectSpecular*=vA;')};m.customProgramCacheKey=()=>'hand';return m}};
class Hand{
  constructor(s,root){this.s=s;this.f=s==='L'?1:-1;const B=this.B=[];for(let i=0;i<17;i++){const b=new THREE.Bone();root.add(b);B.push(b)}
    const mm=v=>new V3(v[0]*this.f/1000,v[1]/1000,v[2]/1000),j=HANDM.j;this.J=j.map(f=>f.map(mm));this.fo=mm(HANDM.f);const at=[new V3(),this.fo];for(const f of this.J)at.push(...f);
    const me=this.me=new THREE.SkinnedMesh(Hands.geo[s],Hands.m);me.frustumCulled=false;me.castShadow=me.receiveShadow=true;root.add(me);me.bind(new THREE.Skeleton(B,at.map(p=>new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z))),new THREE.Matrix4());
    this.d=this.J.map(f=>[f[1].clone().sub(f[0]),f[2].clone().sub(f[1])]);this.a=new Float32Array(15)}
  // w wrist, q hand turn, e forearm turn, cu four finger curls and the thumb, tr: first finger on the trigger
  set(w,q,e,cu,th,cv=CURL,tr=0){const B=this.B,f=this.f,Q=_hq,R=_hr;B[0].position.copy(w);B[0].quaternion.copy(q);B[1].position.copy(this.fo).applyQuaternion(q).add(w);B[1].quaternion.copy(e);
    for(let i=0;i<4;i++){const c=cu[i],p=_hp.copy(this.J[i][0]).applyQuaternion(q).add(w),un=_hs.setFromAxisAngle(HX,HANDM.sp[i]*clamp(c*1.1,0,1));for(let j=0;j<3;j++){Q.copy(q).multiply(R.setFromAxisAngle(HY,f*(tr&&!i?lerp(TRIG[j],cv[j],(c-.45)/.55):c*cv[j]))).multiply(un);const b=B[2+i*3+j];b.position.copy(p);b.quaternion.copy(Q);if(j<2)p.add(_hv.copy(this.d[i][j]).applyQuaternion(Q))}}
    const p=_hp.copy(this.J[4][0]).applyQuaternion(q).add(w);Q.copy(q);for(let j=0;j<3;j++){const t=th[j];Q.multiply(R.setFromEuler(_he.set(t[0],f*t[1],f*t[2])));const b=B[14+j];b.position.copy(p);b.quaternion.copy(Q);if(j<2)p.add(_hv.copy(this.d[4][j]).applyQuaternion(Q))}}
}
const CURL=[.62,1.35,1.9],FIST=[1.05,2.2,2.95],GRIPC=[.36,1.8,2.85],TRIG=[.12,.5,1.35],_hq=new Q4(),_hr=new Q4(),_hs=new Q4(),_hp=new V3(),_hv=new V3(),_he=new THREE.Euler();
// thumb: three joints, each [towards the little finger, towards the palm, roll]. Wrapped round a handguard, and round a grip
const THUMB={L:[[-.1,.1,0],[.05,.1,0],[.1,.1,0]],R:[[-.36,.02,0],[-.12,.06,0],[-.1,.08,0]],P:[[-.05,.5,0],[0,.4,0],[0,.35,0]],K:[[-.36,.4,0],[-.1,.75,0],[0,.75,0]]};
