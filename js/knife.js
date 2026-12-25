// Two knives and their hand animation. A key is a moment in time: where the fist is, which way the index side of the fist points (U),
// which way the knuckles point (F), plus how the knife itself is turning. Everything between keys is a smooth curve.
// Fist frame: up = index side, forward = knuckles, left = palm. Knife parts turn about the left-right axis.
const Knife={
 mats(){if(this.m)return this.m;const M=(c,m,r,o={})=>new THREE.MeshPhysicalMaterial({color:c,metalness:m,roughness:r,...o});
  return this.m={blade:M('#d5dade',1,.2,{vertexColors:true,side:2}),steel:M('#aeb4b9',1,.3),dark:M('#2b2f34',.85,.42,{clearcoat:.4,clearcoatRoughness:.3}),brass:M('#d89a3c',1,.28),grip:M('#17191b',.05,.72)}},
 // s: list of [spine, grind line, edge], each a [forward, up] point in millimetres
 blade(s,t,tip){const p=[],c=[],n=[],a=new V3(),b=new V3(),nn=new V3(),K=new THREE.Color(),mm=v=>v/1000,tint=u=>K.set('#ffffff').lerp(new THREE.Color('#e0a24a'),clamp(1-Math.abs(u-.16)*9,0,.75)).lerp(new THREE.Color('#5b62c8'),clamp(1-Math.abs(u-.04)*9,0,.8));
  const quad=(A,B,C,D,u0,u1)=>{for(const[q,u]of[[A,u0],[B,u1],[C,u1],[A,u0],[C,u1],[D,u0]]){p.push(...q);tint(u);c.push(K.r,K.g,K.b)}a.set(...B).sub(new V3(...A));b.set(...C).sub(new V3(...A));nn.crossVectors(a,b).normalize();for(let i=0;i<6;i++)n.push(nn.x,nn.y,nn.z)};
  const N=s.length-1,pt=(q,x)=>[x,mm(q[1]),-mm(q[0])],th=i=>mm(t)/2*(1-tip*(i/N)**3);
  for(let i=0;i<N;i++){const A=s[i],B=s[i+1],u=i/N,v=(i+1)/N,x=th(i),y=th(i+1);
   for(const k of[1,-1]){const f=(a,b,c,d)=>k>0?quad(a,b,c,d,u,v):quad(d,c,b,a,v,u);const g=(P,Q,X,Y)=>f(pt(A[P],k*x*X),pt(B[P],k*y*X),pt(B[Q],k*y*Y),pt(A[Q],k*x*Y));g(0,1,1,1);g(1,2,1,.04)}
   quad(pt(A[0],x),pt(A[0],-x),pt(B[0],-y),pt(B[0],y),u,v)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return new THREE.Mesh(g,this.mats().blade)},
 // flat plate from an outline in (forward, up) millimetres, x0..x1 thick
 plate(sh,x0,x1,m,bv=.5){const g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.05,x1-x0-2*bv),bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:2,curveSegments:10});g.translate(0,0,x0+bv);g.scale(.001,.001,.001);g.rotateY(Math.PI/2);return new THREE.Mesh(g,m)},
 pin(f,u,r,w,m){const g=new THREE.CylinderGeometry(r/1000,r/1000,w/1000,18);g.rotateZ(Math.PI/2);const q=new THREE.Mesh(g,m);q.position.set(0,u/1000,-f/1000);return q},
 round(x0,y0,x1,y1,r){const s=new THREE.Shape();s.moveTo(x0+r,y0);s.lineTo(x1-r,y0);s.quadraticCurveTo(x1,y0,x1,y0+r);s.lineTo(x1,y1-r);s.quadraticCurveTo(x1,y1,x1-r,y1);s.lineTo(x0+r,y1);s.quadraticCurveTo(x0,y1,x0,y1-r);s.lineTo(x0,y0+r);s.quadraticCurveTo(x0,y0,x0+r,y0);return s},
 make(k){const m=this.mats(),g=new THREE.Group();g.name=k;
  if(k==='fly'){const handle=(d)=>{const h=new THREE.Group(),s=this.round(-5.6,-118,5.6,6,4);for(let i=0;i<6;i++){const y=-102+i*17,o=new THREE.Path();o.absellipse(0,y,2.7,5.4,0,TAU);s.holes.push(o)}
     h.add(this.plate(s,-5.6,-2.4,m.dark),this.plate(s,2.4,5.6,m.dark));const b=this.round(d>0?-5.4:2.6,-117,d>0?-2.6:5.4,-14,1);h.add(this.plate(b,-2.6,2.6,m.steel,.2));h.add(this.pin(0,0,2.5,13,m.brass),this.pin(0,-112,1.7,12.4,m.brass));return h};
   const A=handle(1);A.position.set(0,.06,.0062);const bl=new THREE.Group();bl.name='bl';bl.position.copy(A.position);
   const st=[],L=112;for(let i=0;i<=22;i++){const u=i/22,y=-4+u*L,sp=u<.55?-7:-7+(u-.55)**1.35*52,ed=u<.12?16.5:u<.62?19.5:19.5-(u-.62)**2.1*47;const S=Math.min(sp,ed);st.push([[S,y],[lerp(S,ed,u<.12?.98:.45),y],[ed,y]])}
   bl.add(this.blade(st,3.4,.75));const B=handle(-1);B.name='B';B.position.set(0,0,-.0124);bl.add(B);g.add(A,bl);g.userData={bl,B,tip:[-.004,.105],base:[-.012,.01],at:bl}}
  else{const s=new THREE.Shape();// handle: index ring on top, swelling to the pinky end
   s.moveTo(-7,32);s.bezierCurveTo(-10,18,-9,4,-12,-12);s.bezierCurveTo(-14,-26,-13,-38,-10,-50);s.lineTo(13,-50);s.bezierCurveTo(11,-42,8,-38,9,-30);s.bezierCurveTo(12,-22,7,-16,8,-8);s.bezierCurveTo(11,2,7,10,7,17);s.bezierCurveTo(8,24,8,28,7,32);
   const w=new THREE.Group();w.name='sp';w.position.set(0,.044,0);const all=new THREE.Group();all.position.y=-.044;w.add(all);
   const core=this.plate(s,-2.2,2.2,m.steel,.3),a=this.plate(s,2.2,7,m.grip,1.5),b=this.plate(s,-7,-2.2,m.grip,1.5);a.scale.set(1,.93,.9);b.scale.set(1,.93,.9);a.position.y=b.position.y=-.001;all.add(core,a,b);
   for(const y of[18,-10,-36])all.add(this.pin(-1.5,y,2.1,14.6,m.brass));
   const r=new THREE.Shape();r.absarc(0,44,16.5,0,TAU);const h=new THREE.Path();h.absarc(0,44,11,0,TAU);r.holes.push(h);all.add(this.plate(r,-2.7,2.7,m.steel,1));
   const st=[];for(let i=0;i<=26;i++){const u=i/26,an=u*1.5,R=70,cx=R-9,cy=-48,o=[cx-Math.cos(an)*R,cy-Math.sin(an)*R],wd=(u<.08?25:27)*(1-u**1.9)+.2,d=[Math.cos(an),Math.sin(an)];const e=k=>[o[0]+d[0]*wd*k,o[1]+d[1]*wd*k];st.push([e(0),e(.5),e(1)])}
   all.add(this.blade(st,4,.7));g.add(w);g.userData={sp:w,tip:[.052,-.16],base:[.005,-.1],at:w}}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g},
 set(g,p){const u=g.userData;if(u.bl){u.bl.rotation.x=p[7];u.B.rotation.x=p[8]}else u.sp.rotation.x=p[7]},
 // fist frame from index direction and knuckle direction
 q(U,F){const y=new V3(...U).normalize(),z=new V3(...F).multiplyScalar(-1);z.addScaledVector(y,-z.dot(y)).normalize();return new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(y,z),y,z))}};
// pose numbers: 0-2 place, 3-6 turn, 7 first knife angle, 8 second knife angle, 9-12 finger curl, 13 thumb
const GRIP=[1.18,1.32,1.36,1.4,1.15];
const kp=(P,U,F,a=0,b=0,c=1)=>{const q=Knife.q(U,F),f=Array.isArray(c)?c:GRIP;return[...P,q.x,q.y,q.z,q.w,a,b,...f]};
const clip=(d,keys,o={})=>{const T=keys.map(k=>k[0]),K=keys.map(k=>k[1]);for(let i=1;i<K.length;i++){let s=0;for(let j=3;j<7;j++)s+=K[i][j]*K[i-1][j];if(s<0){K[i]=[...K[i]];for(let j=3;j<7;j++)K[i][j]*=-1}}
 // tangents limited so a held pose stays held
 const M=K.map((k,i)=>k.map((v,j)=>{if(!i||i===K.length-1)return 0;const a=(v-K[i-1][j])/(T[i]-T[i-1]),b=(K[i+1][j]-v)/(T[i+1]-T[i]);return a*b<=0?0:2*a*b/(a+b)}));return{d,T,K,M,...o}};
const sample=(c,t,o)=>{const{T,K,M}=c,n=T.length-1;if(t<=T[0])t=T[0];if(t>=T[n])t=T[n];let i=0;while(i<n-1&&t>T[i+1])i++;const h=T[i+1]-T[i],u=(t-T[i])/h,u2=u*u,u3=u2*u,a=2*u3-3*u2+1,b=u3-2*u2+u,e=3*u2-2*u3,f=u3-u2;for(let j=0;j<14;j++)o[j]=a*K[i][j]+b*h*M[i][j]+e*K[i+1][j]+f*h*M[i+1][j];const l=Math.hypot(o[3],o[4],o[5],o[6])||1;for(let j=3;j<7;j++)o[j]/=l;return o};
const PI=Math.PI;
const CLIPS=(()=>{const loose=[.75,.35,.3,.35,.6],open=[.8,.15,.12,.2,.5];
 const f0=[.135,-.125,-.36],fu=[-.42,.85,-.34],ff=[-.35,-.25,-.9],FI=(a=0,b=0,c=1)=>kp(f0,fu,ff,a,b,c);
 const k0=[.15,-.052,-.38],ku=[.42,.85,.22],kf=[-.62,.12,-.8],KI=(a=0,c=1)=>kp(k0,ku,kf,a,0,c);
 // slashes share their path; only how the blade leads differs
 const cut=(I,kar)=>{const z=kar?.45:0;const U=(x,y,q)=>kar?[.42+x*.2,.9,.32+q*.15]:[x,y,q];return[
  clip(.5,[[0,I()],[.045,kp([.225,-.05,-.31],U(.45,.75,-.3),[-.5,.1,-1])],[.09,kp([.07,kar?.02:-.075,-.42],U(-.12,.85,-.8),[-1,0,-.25+z])],[.14,kp([-.06,kar?.015:-.09,-.4],U(-.85,.5,-.45),[-.75,-.1,.6])],[.2,kp([-.115,kar?-.01:-.13,-.36],U(-1,.2,-.15),[-.3,-.15,1])],[.27,kp([-.11,kar?-.015:-.135,-.355],U(-1,.25,-.15),[-.3,-.15,1])],[.5,I()]],{cut:[.03,.19],hit:.085,roll:.5}),
  clip(.5,[[0,I()],[.055,kp([-.1,kar?-0.060:-.07,-.36],[-.85,.5,-.2],[.1,.2,-1],kar?PI:0)],[.1,kp([.05,kar?-0.065:-.075,-.42],[.0,.85,-.8],[1,.1,-.1],kar?PI:0)],[.15,kp([.16,kar?-0.080:-.09,-.4],[.7,.6,-.5],[.75,-.1,.65],kar?PI:0)],[.21,kp([.2,kar?-0.120:-.13,-.37],[.9,.45,-.2],[.3,-.3,.95],kar?PI:0)],[.28,kp([.195,kar?-0.125:-.135,-.365],[.85,.5,-.2],[.3,-.3,.95],kar?PI:0)],[.5,I(kar?TAU:0)]],{cut:[.035,.2],hit:.09,roll:-.5}),
  clip(.55,[[0,I()],[.065,kp([.17,.065,-.3],U(.3,.9,.25),[-.2,.35,-1])],[.115,kp([.06,kar?.05:-.02,-.42],U(-.3,.85,-.6),[-.5,-.9,-.5])],[.165,kp([-.05,kar?-.02:-.1,-.41],U(-.75,.15,-.7),[-.4,-1,-.05])],[.23,kp([-.08,kar?-.05:-.13,-.38],U(-.9,-.12,-.4),[-.2,-1,.2])],[.3,kp([-.075,kar?-.05:-.13,-.375],U(-.9,-.05,-.4),[-.2,-1,.2])],[.55,I()]],{cut:[.05,.22],hit:.105,roll:.35})]};
 const fly={idle:FI(),cuts:cut(FI,0),
  stab:clip(1,[[0,FI()],[.09,kp([.2,-.1,-.25],[-.12,.3,-1],[-.35,-1,-.2])],[.155,kp([.055,-.105,-.5],[-.2,.5,-1],[-.75,-.6,-.2])],[.27,kp([.05,-.11,-.49],[-.22,.45,-1],[-1,-.15,.1])],[.42,kp([.13,-.11,-.36],[-.25,.6,-.75],[-.45,-.6,-.6],0,0,1)],[.55,kp([.14,-.1,-.36],[-.1,.95,-.3],[-.4,-.2,-.9],-PI*.9,PI*.5,loose)],[.7,kp([.135,-.105,-.36],[-.25,.95,-.2],[-.4,-.2,-.9],-PI*1.8,PI*.2,loose)],[.8,kp([.135,-.12,-.36],fu,ff,-TAU,0,1)],[1,FI(-TAU)]],{cut:[.1,.2],hit:.14,roll:.15,ev:[[.5,'flip'],[.79,'snap']]}),
  draw:clip(.78,[[0,kp([.17,-.33,-.3],[.1,.8,.5],[-.5,-.1,-.9],-PI,PI,loose)],[.13,kp([.15,-.13,-.34],[.2,.95,.1],[-.7,.1,-.7],-PI*.95,PI,loose)],[.25,kp([.12,-.075,-.37],[-.5,.85,-.1],[-.8,-.3,-.5],-PI*.1,PI*1.05,loose)],[.36,kp([.13,-.085,-.37],[.25,.95,-.1],[-.4,.1,-.9],PI*.35,PI*.75,loose)],[.5,kp([.135,-.105,-.36],[-.55,.8,-.25],[-.4,-.3,-.8],PI*.02,PI*.12,loose)],[.57,kp([.135,-.13,-.36],fu,ff,0,0,1)],[.78,FI()]],{ev:[[.1,'snap'],[.24,'flip'],[.55,'snap']]}),
  look:clip(3.7,[[0,FI()],[.22,kp([.11,-.085,-.36],[.1,1,-.1],[-.6,0,-.8],0,0,loose)],[.4,kp([.1,-.06,-.37],[-.5,.85,-.1],[-.8,-.3,-.5],-PI*.9,PI*.75,loose)],[.56,kp([.1,-.065,-.37],[.25,.95,-.1],[-.5,.1,-.85],-PI*1.6,PI*1.1,loose)],[.74,kp([.09,-.055,-.37],[-.5,.85,-.1],[-.8,-.3,-.5],-PI*2.6,PI*.7,loose)],[.92,kp([.09,-.06,-.37],[.2,.95,-.1],[-.5,.1,-.85],-PI*3.6,PI*.25,loose)],[1.05,kp([.09,-.08,-.37],[-.2,1,0],[-.7,-.1,-.7],-PI*4,0,1)],
    [1.4,kp([.055,-.105,-.33],[-.75,.65,-.05],[-.55,-.6,-.6],-PI*4,0,1)],[2.05,kp([.05,-.1,-.325],[-.8,.6,.1],[-.6,-.75,-.3],-PI*4,0,1)],[2.4,kp([.07,-.095,-.34],[-.35,.93,.05],[.1,.1,-1],-PI*4,0,1)],
    [2.62,kp([.1,-.07,-.36],[.2,.95,-.1],[-.5,.1,-.85],-PI*3.4,PI*.5,loose)],[2.82,kp([.11,-.06,-.37],[-.5,.85,-.1],[-.8,-.3,-.5],-PI*2.3,PI*.9,loose)],[3.02,kp([.12,-.075,-.37],[.15,.95,-.1],[-.5,.1,-.85],-PI*1.2,PI*.5,loose)],[3.2,kp([.13,-.09,-.36],[-.5,.8,-.25],[-.4,-.3,-.8],-PI*.15,PI*.1,loose)],[3.28,kp([.135,-.13,-.36],fu,ff,0,0,1)],[3.7,FI()]],{ev:[[.38,'flip'],[.72,'flip'],[1.03,'snap'],[2.6,'flip'],[2.95,'flip'],[3.26,'snap']]})};
 const kar={idle:KI(),cuts:cut(KI,1),
  stab:clip(1,[[0,KI()],[.1,kp([.19,.055,-.27],[.35,.85,.3],[-.4,.35,-1])],[.165,kp([.085,.045,-.46],[.45,.7,.6],[-.75,-.25,-.6])],[.28,kp([.075,.03,-.455],[.4,.65,.65],[-.85,-.3,-.35])],[.45,kp([.12,-0.065,-.36],[.2,.95,.1],[-.6,-.1,-.8],0,0,open)],[.68,kp([.125,-0.055,-.36],[.3,.95,.1],[-.6,-.1,-.8],TAU*.62,0,open)],[.84,kp([.152,-.06,-.38],ku,kf,TAU,0,1)],[1,KI(TAU)]],{cut:[.1,.24],hit:.15,roll:.15,ev:[[.46,'spin'],[.84,'snap']]}),
  draw:clip(.75,[[0,kp([.17,-.34,-.3],[.2,.9,.3],[-.5,-.3,-.8],-TAU*1.25,0,open)],[.16,kp([.13,-.1,-.35],[-.1,.98,.1],[-.6,0,-.8],-TAU*.95,0,open)],[.36,kp([.12,-0.040,-.36],[.35,.93,.05],[-.65,-.05,-.75],-TAU*.36,0,open)],[.52,kp([.152,-.064,-.38],ku,kf,0,0,1)],[.75,KI()]],{ev:[[.06,'spin'],[.5,'snap']]}),
  look:clip(3.6,[[0,KI()],[.25,kp([.1,-0.040,-.36],[.15,.98,.1],[-.75,0,-.65],0,0,open)],[.62,kp([.09,-0.025,-.36],[.3,.95,.1],[-.7,-.05,-.7],TAU*1.05,0,open)],[.98,kp([.1,-0.035,-.36],[.1,.98,.1],[-.75,0,-.65],TAU*2,0,open)],[1.12,kp([.09,-0.055,-.36],[.2,.95,.1],[-.7,-.05,-.7],TAU*2,0,1)],
    [1.5,kp([.085,.03,-.35],[.55,.83,-.05],[-.75,.5,-.3],TAU*2,0,1)],[2.1,kp([.08,.035,-.345],[.3,.95,.05],[-.95,.3,.05],TAU*2,0,1)],[2.4,kp([.08,-0.030,-.35],[.1,.98,.1],[-.75,0,-.65],TAU*2,0,open)],[2.75,kp([.1,-0.025,-.36],[.3,.95,.1],[-.7,-.05,-.7],TAU,0,open)],[3.1,kp([.12,-0.045,-.36],[.15,.98,.1],[-.7,-.05,-.7],0,0,open)],[3.22,kp([.152,-.064,-.38],ku,kf,0,0,1)],[3.6,KI()]],{ev:[[.22,'spin'],[.6,'spin'],[1.1,'snap'],[2.38,'spin'],[2.75,'spin'],[3.2,'snap']]})};
 return{fly,kar}})();
// where the knife sits in the fist
const KAT={fly:[-.022,.0,.012],kar:[-.022,-.002,.012]};
// a spring: moves towards its target with a little follow-through
class Spr{constructor(w,z){this.w=w;this.z=z;this.x=this.v=0}to(t,dt){let n=Math.ceil(dt*240)||1;const h=dt/n;while(n--){this.v+=((t-this.x)*this.w*this.w-2*this.z*this.w*this.v)*h;this.x+=this.v*h}return this.x}}
