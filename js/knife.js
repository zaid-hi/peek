// Three knives and their hand animation. A key is a moment in time: where the fist is, which way the index side of the fist points (U),
// which way the knuckles point (F), how the knife is turning, and where it is if it has left the hand. Everything between keys is a smooth curve.
// Fist frame: up = index side, forward = knuckles, left = palm. Knife parts turn about the left-right axis.

// Painted finishes, drawn by the graphics card from the object's own shape, so they need no pictures. One shared number switches them.
const FINS=['plain','fade','doppler','tiger','marble','emerald','ruby'];
const FINU={kme:{value:0},gme:{value:0},kfoe:{value:0},gfoe:{value:0}};
// cloudy noise that tiles, worked out once
const NOISE=(()=>{const N=256,d=new Uint8Array(N*N*4),r=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(91),L=[[12,.5],[24,.27],[48,.15],[96,.08]].map(([n,w])=>[n,w,Float32Array.from({length:n*n},r)]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(const[n,w,g]of L){const X=x/N*n,Y=y/N*n,i=Math.floor(X),j=Math.floor(Y),f=X-i,h=Y-j,u=f*f*(3-2*f),k=h*h*(3-2*h),q=(a,b)=>g[(b%n)*n+a%n];v+=w*lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),k)}const o=(y*N+x)*4;d[o]=d[o+1]=d[o+2]=v*255;d[o+3]=255}
  const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return{value:t}})();
const FIN_GLSL=`uniform int uF;uniform sampler2D uN;uniform vec4 uA,uB;uniform float uZ;varying vec3 vO;
float fb(vec3 p){return texture2D(uN,(p.zy+p.x*vec2(.37,.61))/12.).r;}
vec3 ff(vec3 p,float l){if(uF==1){vec3 a=vec3(.95,.52,.05),b=vec3(.86,.05,.26),c=vec3(.32,.04,.74),d=vec3(.04,.24,.8);return l<.38?mix(a,b,smoothstep(.0,.38,l)):l<.72?mix(b,c,smoothstep(.38,.72,l)):mix(c,d,smoothstep(.72,1.05,l));}
 vec3 w=p+vec3(0.,fb(p*.45)-.5,fb(p*.45+5.)-.5)*7.;
 if(uF==2){float n=fb(w*.42),m=fb(w*.36+4.);vec3 c=mix(vec3(.006,.008,.03),vec3(.02,.07,.62),smoothstep(.36,.64,n));return mix(c,vec3(.72,.03,.34),smoothstep(.5,.72,m)*smoothstep(.3,.6,n)*.9);}
 if(uF==3){float q=sin((p.y+p.z*.9)*1.9+(fb(p*.4)-.5)*13.);return mix(vec3(.16,.05,.01),vec3(.86,.47,.07),smoothstep(-.55,.6,q));}
 if(uF==4){float n=fb(w*.34+2.),m=fb(w*.34+7.);vec3 c=mix(vec3(.72,.015,.02),vec3(.95,.55,.03),smoothstep(.4,.62,n));return mix(c,vec3(.015,.09,.75),smoothstep(.46,.64,m));}
 vec3 g=uF==5?vec3(.0,.46,.15):vec3(.62,.004,.03);return g*mix(.3,1.25,smoothstep(.28,.72,fb(w*.4)));}
`;
// sc: how big the pattern is. l: which way it runs, as [per metre along y, per metre along z, start]
function coat(m,U,sc,l,o={}){const A=new THREE.Vector4(l[0],l[1],l[2],sc),B=new THREE.Vector4(o.met??1,o.rg??.2,o.k??1,o.lum??0),Z={value:o.mz??0};m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uF:U,uN:NOISE,uA:{value:A},uB:{value:B},uZ:Z});s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
    s.fragmentShader=FIN_GLSL+s.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
     if(uF>0){float fz=mix(1.,smoothstep(-.42,-.26,vO.z),uZ);float lm=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,ff(vO*uA.w,clamp(uA.z+vO.y*uA.x+vO.z*uA.y,0.,1.))*uB.z*mix(1.,clamp(lm*3.,.35,1.5),uB.w),fz);metalnessFactor=mix(metalnessFactor,uB.x,fz);roughnessFactor=mix(roughnessFactor,min(roughnessFactor,uB.y),fz);}`)};
  m.customProgramCacheKey=()=>'fin';return m}

const Knife={
 mc:{},
 // u: whose knife this is, 'me' or 'foe'. gh: see-through copy used for the blur on fast spins
 mats(u='me',gh=0){const id=u+gh;if(this.mc[id])return this.mc[id];const F=FINU['k'+u],L=[5,0,.5],M=(c,m,r,o={},f)=>{const x=new THREE.MeshPhysicalMaterial({color:c,metalness:m,roughness:r,...o,...(gh?{transparent:true,opacity:.2,depthWrite:false}:{})});return f?coat(x,F,46,L,f):x};
  return this.mc[id]={blade:M('#d5dade',1,.17,{vertexColors:true,side:2},{rg:.13,k:1.1}),steel:M('#aeb4b9',1,.28,{},{rg:.22}),dark:M('#2b2f34',.85,.42,{clearcoat:.4,clearcoatRoughness:.3},{rg:.24,met:.95}),plainDark:M('#1d2023',.8,.45),brass:M('#d89a3c',1,.28),grip:M('#17191b',.05,.72),rub:M('#23281f',0,.82)}},
 // s: list of [spine, grind line, edge], each a [forward, up] point in millimetres
 blade(s,t,tip,m){const p=[],c=[],n=[],a=new V3(),b=new V3(),nn=new V3(),K=new THREE.Color(),mm=v=>v/1000,tint=u=>K.set('#ffffff').lerp(new THREE.Color('#e0a24a'),clamp(1-Math.abs(u-.16)*9,0,.75)).lerp(new THREE.Color('#5b62c8'),clamp(1-Math.abs(u-.04)*9,0,.8));
  const quad=(A,B,C,D,u0,u1)=>{for(const[q,u]of[[A,u0],[B,u1],[C,u1],[A,u0],[C,u1],[D,u0]]){p.push(...q);tint(u);c.push(K.r,K.g,K.b)}a.set(...B).sub(new V3(...A));b.set(...C).sub(new V3(...A));nn.crossVectors(a,b).normalize();for(let i=0;i<6;i++)n.push(nn.x,nn.y,nn.z)};
  const N=s.length-1,pt=(q,x)=>[x,mm(q[1]),-mm(q[0])],th=i=>mm(t)/2*(1-tip*(i/N)**3);
  for(let i=0;i<N;i++){const A=s[i],B=s[i+1],u=i/N,v=(i+1)/N,x=th(i),y=th(i+1);
   for(const k of[1,-1]){const f=(a,b,c,d)=>k>0?quad(a,b,c,d,u,v):quad(d,c,b,a,v,u);const g=(P,Q,X,Y)=>f(pt(A[P],k*x*X),pt(B[P],k*y*X),pt(B[Q],k*y*Y),pt(A[Q],k*x*Y));g(0,1,1,1);g(1,2,1,.04)}
   quad(pt(A[0],x),pt(A[0],-x),pt(B[0],-y),pt(B[0],y),u,v)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return new THREE.Mesh(g,m.blade)},
 // flat plate from an outline in (forward, up) millimetres, x0..x1 thick
 plate(sh,x0,x1,m,bv=.5){const g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.05,x1-x0-2*bv),bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:2,curveSegments:10});g.translate(0,0,x0+bv);g.scale(.001,.001,.001);g.rotateY(Math.PI/2);return new THREE.Mesh(g,m)},
 pin(f,u,r,w,m){const g=new THREE.CylinderGeometry(r/1000,r/1000,w/1000,18);g.rotateZ(Math.PI/2);const q=new THREE.Mesh(g,m);q.position.set(0,u/1000,-f/1000);return q},
 round(x0,y0,x1,y1,r){const s=new THREE.Shape();s.moveTo(x0+r,y0);s.lineTo(x1-r,y0);s.quadraticCurveTo(x1,y0,x1,y0+r);s.lineTo(x1,y1-r);s.quadraticCurveTo(x1,y1,x1-r,y1);s.lineTo(x0+r,y1);s.quadraticCurveTo(x0,y1,x0,y1-r);s.lineTo(x0,y0+r);s.quadraticCurveTo(x0,y0,x0+r,y0);return s},
 make(k,u='me',gh=0){const m=this.mats(u,gh),g=new THREE.Group();g.name=k;
  if(k==='fly'){const handle=(d)=>{const h=new THREE.Group(),s=this.round(-5.6,-118,5.6,6,4);for(let i=0;i<6;i++){const y=-102+i*17,o=new THREE.Path();o.absellipse(0,y,2.7,5.4,0,TAU);s.holes.push(o)}
     h.add(this.plate(s,-5.6,-2.4,m.dark),this.plate(s,2.4,5.6,m.dark));const b=this.round(d>0?-5.4:2.6,-117,d>0?-2.6:5.4,-14,1);h.add(this.plate(b,-2.6,2.6,m.steel,.2));h.add(this.pin(0,0,2.5,13,m.brass),this.pin(0,-112,1.7,12.4,m.brass));return h};
   const A=handle(1);A.position.set(0,.06,.0062);const bl=new THREE.Group();bl.name='bl';bl.position.copy(A.position);
   const st=[],L=112;for(let i=0;i<=22;i++){const u=i/22,y=-4+u*L,sp=u<.55?-7:-7+(u-.55)**1.35*52,ed=u<.12?16.5:u<.62?19.5:19.5-(u-.62)**2.1*47;const S=Math.min(sp,ed);st.push([[S,y],[lerp(S,ed,u<.12?.98:.45),y],[ed,y]])}
   bl.add(this.blade(st,3.4,.75,m));const B=handle(-1);B.name='B';B.position.set(0,0,-.0124);bl.add(B);g.add(A,bl);g.userData={bl,B,tip:[-.004,.105],base:[-.012,.01],at:bl}}
  else if(k==='kar'){const s=new THREE.Shape();// handle: index ring on top, swelling to the pinky end
   s.moveTo(-7,32);s.bezierCurveTo(-10,18,-9,4,-12,-12);s.bezierCurveTo(-14,-26,-13,-38,-10,-50);s.lineTo(13,-50);s.bezierCurveTo(11,-42,8,-38,9,-30);s.bezierCurveTo(12,-22,7,-16,8,-8);s.bezierCurveTo(11,2,7,10,7,17);s.bezierCurveTo(8,24,8,28,7,32);
   const w=new THREE.Group();w.name='sp';w.position.set(0,.044,0);const all=new THREE.Group();all.position.y=-.044;w.add(all);
   const core=this.plate(s,-2.2,2.2,m.steel,.3),a=this.plate(s,2.2,7,m.grip,1.5),b=this.plate(s,-7,-2.2,m.grip,1.5);a.scale.set(1,.93,.9);b.scale.set(1,.93,.9);a.position.y=b.position.y=-.001;all.add(core,a,b);
   for(const y of[18,-10,-36])all.add(this.pin(-1.5,y,2.1,14.6,m.brass));
   const r=new THREE.Shape();r.absarc(0,44,16.5,0,TAU);const h=new THREE.Path();h.absarc(0,44,11,0,TAU);r.holes.push(h);all.add(this.plate(r,-2.7,2.7,m.steel,1));
   const st=[];for(let i=0;i<=26;i++){const u=i/26,an=u*1.5,R=70,cx=R-9,cy=-48,o=[cx-Math.cos(an)*R,cy-Math.sin(an)*R],wd=(u<.08?25:27)*(1-u**1.9)+.2,d=[Math.cos(an),Math.sin(an)];const e=k=>[o[0]+d[0]*wd*k,o[1]+d[1]*wd*k];st.push([e(0),e(.5),e(1)])}
   all.add(this.blade(st,4,.7,m));g.add(w);g.userData={sp:w,tip:[.052,-.16],base:[.005,-.1],at:w}}
  else{// bayonet: ribbed oval grip, crossguard with a ring, long clip-point blade with a sawback
   const w=new THREE.Group();w.name='sp';w.position.set(0,.0495,.028);const all=new THREE.Group();all.position.set(0,-.0495,-.028);w.add(all);
   const gr=[];for(let i=0;i<=44;i++){const u=i/44,y=-66+u*112,e=Math.max(0,Math.abs(u-.5)*2-.86)/.14,rib=(i%4<2?0:-.9)*(u>.06&&u<.94?1:0);gr.push(new THREE.Vector2((9.6+Math.sin(u*PI)*1.2+rib-e*1.5)/1000,y/1000))}
   const gg=new THREE.LatheGeometry(gr,28);gg.scale(.86,1,1.32);all.add(new THREE.Mesh(gg,m.rub));
   const pc=new THREE.CylinderGeometry(.0112,.0122,.011,24);pc.scale(.9,1,1.32);const pm=new THREE.Mesh(pc,m.plainDark);pm.position.y=-.071;all.add(pm,this.pin(0,-71,3,23,m.steel));
   const sg=this.round(-27,46,21,53,2.6);all.add(this.plate(sg,-7.5,7.5,m.dark,1.6));const rg=new THREE.Shape();rg.absarc(-28,49.5,9.5,0,TAU);const rh=new THREE.Path();rh.absarc(-28,49.5,6,0,TAU);rg.holes.push(rh);all.add(this.plate(rg,-3.4,3.4,m.dark,1));
   const st=[],L=158,sp=u=>u<.66?-13:-13+Math.pow((u-.66)/.34,1.35)*21.5,ed=u=>u<.74?14:14-Math.pow((u-.74)/.26,2)*5.5;for(let i=0;i<=60;i++){const u=i/60,y=53+u*L,saw=u>.1&&u<.56?(i%2?2.6:0):0,S=Math.min(sp(u)+saw,ed(u));st.push([[S,y],[lerp(S,ed(u),u<.05?.98:.52),y],[ed(u),y]])}
   all.add(this.blade(st,4.6,.72,m));const fu=this.round(-7.2,60,-3.2,142,1.9);all.add(this.plate(fu,-2.36,2.36,m.plainDark,.1));
   g.add(w);g.userData={sp:w,tip:[.034,.156],base:[.032,.01],at:w}}
  g.traverse(o=>{if(o.isMesh){o.castShadow=!gh;o.renderOrder=gh?3:0}});return g},
 set(g,p){const u=g.userData;if(u.bl){u.bl.rotation.x=p[7];u.B.rotation.x=p[8]}else u.sp.rotation.x=p[7]},
 // fist frame from index direction and knuckle direction
 q(U,F){const y=new V3(...U).normalize(),z=new V3(...F).multiplyScalar(-1);z.addScaledVector(y,-z.dot(y)).normalize();return new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(y,z),y,z))}};
// pose numbers: 0-2 place, 3-6 turn, 7 first knife angle, 8 second knife angle, 9-12 finger curl, 13 thumb,
// 14-16 how far the knife is from the hand, 17 whole-knife flip, 18 whole-knife twist, 19-21 other hand
const PN=22,GRIP=[1.18,1.32,1.36,1.4,1.15],GRIPB=[1.0,1.08,1.1,1.14,1.05];
const kp=(P,U,F,a=0,b=0,c=1,e={})=>{const q=Knife.q(U,F),f=Array.isArray(c)?c:c===2?GRIPB:GRIP;return[...P,q.x,q.y,q.z,q.w,a,b,...f,...(e.o||[0,0,0]),e.s||0,e.r||0,...(e.l||[0,0,0])]};
const clip=(d,keys,o={})=>{const T=keys.map(k=>k[0]),K=keys.map(k=>k[1]);for(let i=1;i<K.length;i++){let s=0;for(let j=3;j<7;j++)s+=K[i][j]*K[i-1][j];if(s<0){K[i]=[...K[i]];for(let j=3;j<7;j++)K[i][j]*=-1}}
 // tangents limited so a held pose stays held
 const M=K.map((k,i)=>k.map((v,j)=>{if(!i||i===K.length-1)return 0;const a=(v-K[i-1][j])/(T[i]-T[i-1]),b=(K[i+1][j]-v)/(T[i+1]-T[i]);return a*b<=0?0:2*a*b/(a+b)}));return{d,T,K,M,...o}};
const sample=(c,t,o)=>{const{T,K,M}=c,n=T.length-1;if(t<=T[0])t=T[0];if(t>=T[n])t=T[n];let i=0;while(i<n-1&&t>T[i+1])i++;const h=T[i+1]-T[i],u=(t-T[i])/h,u2=u*u,u3=u2*u,a=2*u3-3*u2+1,b=u3-2*u2+u,e=3*u2-2*u3,f=u3-u2;for(let j=0;j<PN;j++)o[j]=a*K[i][j]+b*h*M[i][j]+e*K[i+1][j]+f*h*M[i+1][j];const l=Math.hypot(o[3],o[4],o[5],o[6])||1;for(let j=3;j<7;j++)o[j]/=l;return o};
const PI=Math.PI;
const CLIPS=(()=>{const loose=[.75,.35,.3,.35,.6],open=[.8,.15,.12,.2,.5],wide=[.35,.05,.05,.1,.15],wait=[.55,.3,.25,.3,.4],G3=[1.0,1.08,1.1,1.14,1.05];
 const f0=[.135,-.125,-.36],fu=[-.42,.85,-.34],ff=[-.35,-.25,-.9],FI=(a=0,b=0,c=1,e)=>kp(f0,fu,ff,a,b,c,e);
 const k0=[.15,-.052,-.38],ku=[.42,.85,.22],kf=[-.62,.12,-.8],KI=(a=0,c=1,e)=>kp(k0,ku,kf,a,0,c,e);
 const b0=[.135,-.135,-.365],bu=[-.46,.84,-.28],bf=[-.4,-.22,-.88],BI=(a=0,c=2,e)=>kp(b0,bu,bf,a,0,c,e);
 // slashes share their path; only how the blade leads differs
 const cut=(I,kar)=>{const z=kar?.45:0,g=kar===2?2:1;if(kar===2)kar=0;const U=(x,y,q)=>kar?[.42+x*.2,.9,.32+q*.15]:[x,y,q],Z=kar?.45:0,L=(x,y,z)=>({l:[x,y,z]});return[
  clip(.5,[[0,I()],[.045,kp([.225,-.05,-.31],U(.45,.75,-.3),[-.5,.1,-1],0,0,g,L(.02,.015,-.02))],[.09,kp([.07,kar?.02:-.075,-.42],U(-.12,.85,-.8),[-1,0,-.25+Z],0,0,g)],[.14,kp([-.06,kar?.015:-.09,-.4],U(-.85,.5,-.45),[-.75,-.1,.6],0,0,g,L(-.05,-.04,.06))],[.2,kp([-.115,kar?-.01:-.13,-.36],U(-1,.2,-.15),[-.3,-.15,1],0,0,g,L(-.07,-.05,.08))],[.27,kp([-.11,kar?-.015:-.135,-.355],U(-1,.25,-.15),[-.3,-.15,1],0,0,g,L(-.06,-.05,.07))],[.5,I()]],{cut:[.03,.19],hit:.085,roll:.5}),
  clip(.5,[[0,I()],[.055,kp([-.1,kar?-0.060:-.07,-.36],[-.85,.5,-.2],[.1,.2,-1],kar?PI:0,0,g,L(-.06,-.03,.05))],[.1,kp([.05,kar?-0.065:-.075,-.42],[.0,.85,-.8],[1,.1,-.1],kar?PI:0,0,g)],[.15,kp([.16,kar?-0.080:-.09,-.4],[.7,.6,-.5],[.75,-.1,.65],kar?PI:0,0,g,L(.03,.02,-.03))],[.21,kp([.2,kar?-0.120:-.13,-.37],[.9,.45,-.2],[.3,-.3,.95],kar?PI:0,0,g,L(.04,.02,-.04))],[.28,kp([.195,kar?-0.125:-.135,-.365],[.85,.5,-.2],[.3,-.3,.95],kar?PI:0,0,g,L(.03,.02,-.03))],[.5,I(kar?TAU:0)]],{cut:[.035,.2],hit:.09,roll:-.5}),
  clip(.55,[[0,I()],[.065,kp([.17,.065,-.3],U(.3,.9,.25),[-.2,.35,-1],0,0,g,L(.02,.03,-.03))],[.115,kp([.06,kar?.05:-.02,-.42],U(-.3,.85,-.6),[-.5,-.9,-.5],0,0,g)],[.165,kp([-.05,kar?-.02:-.1,-.41],U(-.75,.15,-.7),[-.4,-1,-.05],0,0,g,L(-.05,-.06,.06))],[.23,kp([-.08,kar?-.05:-.13,-.38],U(-.9,-.12,-.4),[-.2,-1,.2],0,0,g,L(-.06,-.07,.08))],[.3,kp([-.075,kar?-.05:-.13,-.375],U(-.9,-.05,-.4),[-.2,-1,.2],0,0,g,L(-.05,-.06,.07))],[.55,I()]],{cut:[.05,.22],hit:.105,roll:.35})]};
 const up=[.15,.97,.1],uf=[-.62,0,-.78];// open palm towards the player, for spins and tosses
 const fly={idle:FI(),cuts:cut(FI,0),
  stab:clip(1,[[0,FI()],[.09,kp([.2,-.1,-.25],[-.12,.3,-1],[-.35,-1,-.2],0,0,1,{l:[.03,.03,-.06]})],[.155,kp([.055,-.105,-.5],[-.2,.5,-1],[-.75,-.6,-.2],0,0,1,{l:[-.05,-.03,.08]})],[.27,kp([.05,-.11,-.49],[-.22,.45,-1],[-1,-.15,.1],0,0,1,{l:[-.05,-.03,.07]})],[.42,kp([.13,-.11,-.36],[-.25,.6,-.75],[-.45,-.6,-.6],0,0,1)],[.55,kp([.14,-.1,-.36],[-.1,.95,-.3],[-.4,-.2,-.9],-PI*.9,PI*.5,loose)],[.7,kp([.135,-.105,-.36],[-.25,.95,-.2],[-.4,-.2,-.9],-PI*1.8,PI*.2,loose)],[.8,kp([.135,-.12,-.36],fu,ff,-TAU,0,1)],[1,FI(-TAU)]],{cut:[.1,.2],hit:.14,roll:.15,ev:[[.5,'flip'],[.79,'snap']]}),
  draw:[
   clip(.78,[[0,kp([.17,-.33,-.3],[.1,.8,.5],[-.5,-.1,-.9],-PI,PI,loose)],[.13,kp([.15,-.13,-.34],[.2,.95,.1],[-.7,.1,-.7],-PI*.95,PI,loose)],[.25,kp([.12,-.075,-.37],[-.5,.85,-.1],[-.8,-.3,-.5],-PI*.1,PI*1.05,loose)],[.36,kp([.13,-.085,-.37],[.25,.95,-.1],[-.4,.1,-.9],PI*.35,PI*.75,loose)],[.5,kp([.135,-.105,-.36],[-.55,.8,-.25],[-.4,-.3,-.8],PI*.02,PI*.12,loose)],[.57,kp([.135,-.13,-.36],fu,ff,0,0,1)],[.78,FI()]],{ev:[[.1,'snap'],[.24,'flip'],[.55,'snap']]}),
   // thrown up closed, opens in the air
   clip(.92,[[0,kp([.16,-.35,-.31],[.1,.9,.2],uf,-PI,PI,open,{s:-TAU*1.1})],[.15,kp([.14,-.17,-.35],up,uf,-PI,PI,open,{o:[0,.05,0],s:-TAU*.85})],[.34,kp([.125,-.14,-.36],up,uf,-PI*.75,PI*.9,wide,{o:[0,.125,0],s:-TAU*.42})],[.52,kp([.125,-.11,-.36],[0,.97,0],uf,-PI*.2,PI*.45,open,{o:[0,.015,0],s:-TAU*.04})],[.6,kp([.13,-.135,-.36],[-.3,.9,-.2],[-.45,-.15,-.85],0,.12,1)],[.67,kp([.135,-.14,-.36],fu,ff,0,0,1)],[.92,FI()]],{ev:[[.12,'toss'],[.36,'flip'],[.58,'snap']]})],
  look:[
   clip(3.7,[[0,FI()],[.22,kp([.11,-.085,-.36],[.1,1,-.1],[-.6,0,-.8],0,0,loose)],[.4,kp([.1,-.06,-.37],[-.5,.85,-.1],[-.8,-.3,-.5],-PI*.9,PI*.75,loose)],[.56,kp([.1,-.065,-.37],[.25,.95,-.1],[-.5,.1,-.85],-PI*1.6,PI*1.1,loose)],[.74,kp([.09,-.055,-.37],[-.5,.85,-.1],[-.8,-.3,-.5],-PI*2.6,PI*.7,loose)],[.92,kp([.09,-.06,-.37],[.2,.95,-.1],[-.5,.1,-.85],-PI*3.6,PI*.25,loose)],[1.05,kp([.09,-.08,-.37],[-.2,1,0],[-.7,-.1,-.7],-PI*4,0,1)],
    [1.4,kp([.055,-.105,-.33],[-.75,.65,-.05],[-.55,-.6,-.6],-PI*4,0,1,{l:[.03,.02,-.02]})],[2.05,kp([.05,-.1,-.325],[-.8,.6,.1],[-.6,-.75,-.3],-PI*4,0,1,{l:[.03,.02,-.02]})],[2.4,kp([.07,-.095,-.34],[-.35,.93,.05],[.1,.1,-1],-PI*4,0,1)],
    [2.62,kp([.1,-.07,-.36],[.2,.95,-.1],[-.5,.1,-.85],-PI*3.4,PI*.5,loose)],[2.82,kp([.11,-.06,-.37],[-.5,.85,-.1],[-.8,-.3,-.5],-PI*2.3,PI*.9,loose)],[3.02,kp([.12,-.075,-.37],[.15,.95,-.1],[-.5,.1,-.85],-PI*1.2,PI*.5,loose)],[3.2,kp([.13,-.09,-.36],[-.5,.8,-.25],[-.4,-.3,-.8],-PI*.15,PI*.1,loose)],[3.28,kp([.135,-.13,-.36],fu,ff,0,0,1)],[3.7,FI()]],{ev:[[.38,'flip'],[.72,'flip'],[1.03,'snap'],[2.6,'flip'],[2.95,'flip'],[3.26,'snap']]}),
   // aerial, then a fan
   clip(3.8,[[0,FI()],[.2,kp([.11,-.1,-.36],[.1,1,-.05],uf,0,0,loose)],[.38,kp([.105,-.075,-.37],[-.45,.88,-.1],[-.8,-.25,-.55],-PI*.95,PI*.75,loose)],[.55,kp([.105,-.08,-.37],[.2,.97,-.05],[-.55,.05,-.8],-PI*1.8,PI*.2,loose)],[.63,kp([.105,-.1,-.365],up,uf,-TAU,0,1)],
    [.8,kp([.105,-.155,-.355],up,uf,-TAU,0,loose)],[.92,kp([.105,-.095,-.36],up,uf,-TAU*1.08,.1,wide,{o:[0,.03,0],s:-TAU*.12})],[1.16,kp([.105,-.165,-.36],[.35,.9,.25],uf,-TAU*1.5,PI*.5,wait,{o:[0,.165,0],s:-TAU*.62,l:[.02,.02,-.03]})],[1.4,kp([.105,-.115,-.36],up,uf,-TAU*1.95,.15,open,{o:[0,.012,0],s:-TAU})],[1.47,kp([.105,-.175,-.355],up,uf,-TAU*2,0,1,{s:-TAU})],[1.58,kp([.1,-.125,-.35],up,uf,-TAU*2,0,1,{s:-TAU})],
    [1.8,kp([.06,-.09,-.33],[-.55,.83,.05],[-.85,-.4,-.35],-TAU*2,0,1,{s:-TAU,l:[.03,.03,-.03]})],[2.25,kp([.055,-.085,-.325],[-.7,.7,.12],[-.7,-.65,-.3],-TAU*2,0,1,{s:-TAU,l:[.03,.03,-.03]})],
    [2.5,kp([.1,-.08,-.36],[.1,1,0],uf,-TAU*1.9,0,loose,{s:-TAU})],[2.66,kp([.1,-.065,-.37],[-.3,.95,-.1],[-.75,-.15,-.65],-TAU*1.55,PI*.8,loose,{s:-TAU})],[2.82,kp([.105,-.07,-.37],[.2,.97,-.05],[-.55,.05,-.8],-TAU*1.0,PI*1.1,loose,{s:-TAU})],[2.98,kp([.11,-.065,-.37],[-.35,.93,-.1],[-.75,-.2,-.6],-TAU*.5,PI*.75,loose,{s:-TAU})],[3.16,kp([.125,-.085,-.365],[.05,.98,-.15],[-.45,0,-.88],-TAU*.06,PI*.15,loose,{s:-TAU})],[3.24,kp([.135,-.135,-.36],fu,ff,0,0,1,{s:-TAU})],[3.8,FI(0,0,1,{s:-TAU})]],{ev:[[.34,'flip'],[.61,'snap'],[.88,'toss'],[1.16,'flip'],[1.44,'snap'],[2.6,'flip'],[2.8,'flip'],[2.98,'flip'],[3.22,'snap']]})]};
 const kar={idle:KI(),cuts:cut(KI,1),
  stab:clip(1,[[0,KI()],[.1,kp([.19,.055,-.27],[.35,.85,.3],[-.4,.35,-1],0,0,1,{l:[.03,.03,-.06]})],[.165,kp([.085,.045,-.46],[.45,.7,.6],[-.75,-.25,-.6],0,0,1,{l:[-.05,-.03,.08]})],[.28,kp([.075,.03,-.455],[.4,.65,.65],[-.85,-.3,-.35],0,0,1,{l:[-.05,-.03,.07]})],[.45,kp([.12,-0.065,-.36],[.2,.95,.1],[-.6,-.1,-.8],0,0,open)],[.68,kp([.125,-0.055,-.36],[.3,.95,.1],[-.6,-.1,-.8],TAU*.62,0,open)],[.84,kp([.152,-.06,-.38],ku,kf,TAU,0,1)],[1,KI(TAU)]],{cut:[.1,.24],hit:.15,roll:.15,ev:[[.46,'spin'],[.84,'snap']]}),
  draw:[
   clip(.75,[[0,kp([.17,-.34,-.3],[.2,.9,.3],[-.5,-.3,-.8],-TAU*1.25,0,open)],[.16,kp([.13,-.1,-.35],[-.1,.98,.1],[-.6,0,-.8],-TAU*.95,0,open)],[.36,kp([.12,-0.040,-.36],[.35,.93,.05],[-.65,-.05,-.75],-TAU*.36,0,open)],[.52,kp([.152,-.064,-.38],ku,kf,0,0,1)],[.75,KI()]],{ev:[[.06,'spin'],[.5,'snap']]}),
   // two full turns around the finger while the hand sweeps across
   clip(1.02,[[0,kp([.19,-.34,-.3],[.3,.9,.2],[-.5,-.2,-.8],-TAU*2.6,0,open)],[.17,kp([.15,-.1,-.35],[.25,.95,.05],[-.6,0,-.8],-TAU*2.2,0,open)],[.4,kp([.06,-.03,-.36],[-.35,.93,.05],[-.85,-.1,-.5],-TAU*1.3,0,open,{l:[-.03,-.02,.03]})],[.62,kp([.11,-.03,-.365],[.3,.95,.1],[-.65,.05,-.75],-TAU*.42,0,open)],[.76,kp([.155,-.068,-.38],ku,kf,0,0,1)],[1.02,KI()]],{ev:[[.06,'spin'],[.36,'spin'],[.74,'snap']]})],
  look:[
   clip(3.6,[[0,KI()],[.25,kp([.1,-0.040,-.36],[.15,.98,.1],[-.75,0,-.65],0,0,open)],[.62,kp([.09,-0.025,-.36],[.3,.95,.1],[-.7,-.05,-.7],TAU*1.05,0,open)],[.98,kp([.1,-0.035,-.36],[.1,.98,.1],[-.75,0,-.65],TAU*2,0,open)],[1.12,kp([.09,-0.055,-.36],[.2,.95,.1],[-.7,-.05,-.7],TAU*2,0,1)],
    [1.5,kp([.085,.03,-.35],[.55,.83,-.05],[-.75,.5,-.3],TAU*2,0,1,{l:[.03,.03,-.03]})],[2.1,kp([.08,.035,-.345],[.3,.95,.05],[-.95,.3,.05],TAU*2,0,1,{l:[.03,.03,-.03]})],[2.4,kp([.08,-0.030,-.35],[.1,.98,.1],[-.75,0,-.65],TAU*2,0,open)],[2.75,kp([.1,-0.025,-.36],[.3,.95,.1],[-.7,-.05,-.7],TAU,0,open)],[3.1,kp([.12,-0.045,-.36],[.15,.98,.1],[-.7,-.05,-.7],0,0,open)],[3.22,kp([.152,-.064,-.38],ku,kf,0,0,1)],[3.6,KI()]],{ev:[[.22,'spin'],[.6,'spin'],[1.1,'snap'],[2.38,'spin'],[2.75,'spin'],[3.2,'snap']]}),
   // long spin, thrown up, caught by the ring, shown, spun back
   clip(4,[[0,KI()],[.2,kp([.1,-.045,-.36],up,uf,0,0,open)],[.5,kp([.07,-.02,-.36],[-.1,.98,.1],[-.8,0,-.6],TAU*1.4,0,open)],[.8,kp([.095,-.03,-.36],[.25,.95,.1],[-.65,0,-.75],TAU*3,0,open)],[.92,kp([.1,-.085,-.355],up,uf,TAU*3,0,loose)],[1.04,kp([.1,-.03,-.36],up,uf,TAU*3,0,wide,{o:[0,.03,0],s:TAU*.1})],[1.3,kp([.1,-.115,-.36],[.35,.9,.25],uf,TAU*3,0,wait,{o:[0,.17,0],s:TAU*1.05,l:[.02,.02,-.03]})],[1.55,kp([.1,-.07,-.36],up,uf,TAU*3,0,open,{o:[0,.012,0],s:TAU*2})],[1.64,kp([.1,-.135,-.355],up,uf,TAU*3,0,1,{s:TAU*2})],[1.76,kp([.1,-.085,-.355],up,uf,TAU*3,0,1,{s:TAU*2})],
    [2,kp([.08,.02,-.345],[.5,.85,0],[-.8,.45,-.3],TAU*3,0,1,{s:TAU*2,l:[.03,.03,-.03]})],[2.5,kp([.075,.025,-.34],[.2,.97,.08],[-.97,.2,.1],TAU*3,0,1,{s:TAU*2,l:[.03,.03,-.03]})],[2.75,kp([.09,-.03,-.355],up,uf,TAU*3,0,open,{s:TAU*2})],[3.05,kp([.1,-.02,-.36],[.35,.93,.1],[-.65,0,-.75],TAU*1.7,0,open,{s:TAU*2})],[3.35,kp([.125,-.04,-.365],[.15,.98,.1],[-.65,0,-.75],TAU*.15,0,open,{s:TAU*2})],[3.47,kp([.153,-.066,-.38],ku,kf,0,0,1,{s:TAU*2})],[4,KI(0,1,{s:TAU*2})]],{ev:[[.18,'spin'],[.5,'spin'],[.78,'snap'],[1,'toss'],[1.58,'snap'],[2.73,'spin'],[3.05,'spin'],[3.45,'snap']]})]};
 const bay={idle:BI(),cuts:cut(BI,2),
  stab:clip(1.05,[[0,BI()],[.09,kp([.2,-.1,-.25],[-.12,.3,-1],[-.35,-1,-.2],0,0,2,{l:[.03,.03,-.06]})],[.155,kp([.055,-.105,-.48],[-.2,.5,-1],[-.75,-.6,-.2],0,0,2,{l:[-.05,-.03,.08]})],[.27,kp([.05,-.11,-.47],[-.22,.45,-1],[-1,-.15,.1],0,0,2,{l:[-.05,-.03,.07]})],[.44,kp([.12,-.1,-.36],[0,.95,-.2],[-.5,-.1,-.85],TAU*.08,0,open)],[.64,kp([.125,-.09,-.36],[.1,.97,0],[-.55,0,-.8],TAU*.7,0,open)],[.79,kp([.138,-.14,-.365],bu,bf,TAU,0,2)],[1.05,BI(TAU)]],{cut:[.1,.2],hit:.14,roll:.15,ev:[[.46,'spin'],[.78,'snap']]}),
  draw:[
   // the classic: spinning on the finger all the way up
   clip(1,[[0,kp([.17,-.36,-.31],[.1,.95,.2],uf,-TAU*2.2,0,open)],[.16,kp([.14,-.15,-.35],up,uf,-TAU*1.75,0,open)],[.36,kp([.115,-.1,-.36],[-.15,.97,.05],[-.75,-.05,-.65],-TAU*.95,0,open,{o:[0,.014,0],l:[-.02,-.01,.02]})],[.56,kp([.12,-.1,-.36],[.15,.97,0],[-.55,0,-.82],-TAU*.22,0,open,{o:[0,.012,0]})],[.67,kp([.137,-.148,-.36],bu,bf,0,0,2)],[1,BI()]],{ev:[[.05,'spin'],[.34,'spin'],[.65,'snap']]}),
   // thrown up with a twist
   clip(1,[[0,kp([.16,-.36,-.31],up,uf,-TAU*1.5,0,open,{r:-PI})],[.15,kp([.13,-.19,-.35],up,uf,-TAU*1.2,0,wide,{o:[0,.04,0],r:-PI*.9})],[.38,kp([.12,-.17,-.36],up,uf,-TAU*.6,0,wide,{o:[0,.12,0],r:-PI*.4,l:[.02,.02,-.02]})],[.58,kp([.12,-.125,-.36],up,uf,-TAU*.07,0,open,{o:[0,.012,0]})],[.68,kp([.13,-.165,-.355],[-.2,.95,-.1],[-.5,-.1,-.86],0,0,2)],[1,BI()]],{ev:[[.12,'toss'],[.38,'spin'],[.63,'snap']]})],
  look:[
   clip(4.2,[[0,BI()],[.34,kp([.05,-.115,-.345],[-.72,.69,-.05],[-.6,-.6,-.52],0,0,2,{l:[.03,.03,-.03]})],[.9,kp([.045,-.105,-.335],[-.66,.72,.2],[-.75,-.62,.12],0,0,2,{l:[.03,.03,-.03]})],[1.18,kp([.1,-.1,-.36],up,uf,.2,0,open)],[1.5,kp([.09,-.085,-.36],[-.1,.98,.05],[-.75,0,-.65],TAU*1.15,0,open)],[1.82,kp([.1,-.09,-.36],[.2,.97,.05],[-.6,0,-.8],TAU*2.5,0,open)],[2,kp([.105,-.135,-.355],up,uf,TAU*3,0,2)],
    [2.16,kp([.105,-.175,-.35],up,uf,TAU*3,0,loose)],[2.28,kp([.105,-.11,-.36],up,uf,TAU*3.12,0,wide,{o:[0,.03,0]})],[2.54,kp([.105,-.185,-.36],[.35,.9,.25],uf,TAU*3.95,0,wait,{o:[0,.16,0],r:PI,l:[.02,.02,-.03]})],[2.8,kp([.105,-.13,-.36],up,uf,TAU*4.93,0,open,{o:[0,.012,0],r:TAU})],[2.88,kp([.105,-.205,-.35],up,uf,TAU*5,0,2,{r:TAU})],[3,kp([.105,-.15,-.355],up,uf,TAU*5,0,2,{r:TAU})],[3.25,kp([.1,-.1,-.36],[.35,.92,.1],[-.2,.15,-.95],TAU*5,0,2,{r:TAU})],[3.6,kp([.1,-.1,-.355],[.15,.98,.1],[.1,.1,-1],TAU*5,0,2,{r:TAU})],[4.2,BI(TAU*5,2,{r:TAU})]],{ev:[[1.16,'spin'],[1.5,'spin'],[1.98,'snap'],[2.24,'toss'],[2.5,'spin'],[2.84,'snap']]}),
   // over to a reverse grip, a slow turn, then a flip back
   clip(4,[[0,BI()],[.22,kp([.11,-.1,-.36],up,uf,0,0,open)],[.46,kp([.1,-.07,-.36],up,uf,-TAU*.56,0,open,{o:[0,.01,0]})],[.58,kp([.1,-.05,-.36],[.2,.97,.1],[-.7,.05,-.7],-PI,0,2)],[1,kp([.085,.0,-.345],[.5,.85,0],[-.8,.45,-.3],-PI,0,2,{l:[.03,.03,-.03]})],[1.5,kp([.08,.005,-.34],[.15,.97,.1],[-.97,.2,.12],-PI,0,2,{l:[.03,.03,-.03]})],[1.76,kp([.1,-.05,-.36],up,uf,-PI,0,open)],[2.02,kp([.09,-.075,-.36],[-.15,.98,.05],[-.75,0,-.65],-TAU*1.35,0,open)],[2.3,kp([.095,-.08,-.36],[.2,.97,.05],[-.6,0,-.8],-TAU*2.6,0,open)],[2.5,kp([.1,-.135,-.355],up,uf,-TAU*3,0,2)],[2.66,kp([.1,-.16,-.35],up,uf,-TAU*3,0,loose)],[2.78,kp([.1,-.13,-.36],up,uf,-TAU*3,0,wide,{o:[0,.03,0],r:.5})],[2.98,kp([.1,-.14,-.36],up,uf,-TAU*3,0,wide,{o:[0,.09,0],r:TAU*1.05,l:[.02,.02,-.03]})],[3.18,kp([.1,-.13,-.36],up,uf,-TAU*3,0,open,{o:[0,.01,0],r:TAU*1.95})],[3.26,kp([.105,-.17,-.355],up,uf,-TAU*3,0,2,{r:TAU*2})],[4,BI(-TAU*3,2,{r:TAU*2})]],{ev:[[.24,'spin'],[.56,'snap'],[1.76,'spin'],[2.05,'spin'],[2.3,'spin'],[2.48,'snap'],[2.74,'toss'],[3.22,'snap']]})]};
 return{fly,kar,bay}})();
// where the knife sits in the fist
const KAT={fly:[-.022,.0,.012],kar:[-.022,-.002,.012],bay:[-.024,0,.013]};
const KNAME={fly:'Butterfly',kar:'Karambit',bay:'Bayonet'};
