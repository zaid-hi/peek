// Twin karambits: a pair of small fixed blades, one in each hand. The right one has black scales, the left one a green cord wrap.
// The right hand goes through the normal knife code. This file adds the left one: its own clips (written as if for a right hand, then mirrored), its own fingers, blur, trail, and the opponent's left hand.
KNAME.dua='Twin Karambits';KAT.dua=[-.021,-.002,.011];KAT.dul=[.021,-.002,.011];
CLIPS.dua=(()=>{const K=CLIPS.kar,k0=K.idle,li=(a=0,b=1,e)=>kp([.158,-.078,-.365],[.46,.84,.16],[-.58,.1,-.81],a,0,b,e),L0=li(),R0=[...k0];R0[0]=.158;R0[1]=-.056;
 // a clip made from another: starts dl later, ends in this hand's rest, d long in all, moved by m
 const from=(c,rest,o={})=>{const{dl=0,d=c.d,m=[0,0,0],...x}=o,k=c.K.map((q,i)=>{const near=Math.hypot(q[0]-k0[0],q[1]-k0[1],q[2]-k0[2])<.022,r=[...q];if(near)for(let j=0;j<7;j++)r[j]=rest[j];else for(let j=0;j<3;j++)r[j]+=m[j];return[c.T[i]+(i?dl:0),r]});
   if(dl)k.splice(1,0,[dl,[...k[0][1]]]);if(k[k.length-1][0]<d-1e-6)k.push([d,[...k[k.length-1][1]]]);const w=clip(d,k);for(const n of['cut','ev','hit','roll'])if(c[n])w[n]=n==='ev'?c.ev.map(e=>[e[0]+dl,e[1]]):n==='cut'?c.cut.map(e=>e+dl):c[n]+(n==='hit'?dl:0);return Object.assign(w,x)};
 // the hand that waits pulls back a little and guards
 const guard=(rest,d)=>{const g=[...rest],h=[...rest];g[0]+=.03;g[1]-=.03;g[2]+=.04;h[0]+=.034;h[1]-=.028;h[2]+=.036;return clip(d,[[0,rest],[.09,g],[.24,h],[d,rest]])};
 const pair=(R,L,ev)=>{R.L=L;R.ev=ev||[...(R.ev||[]),...(L.ev||[])].sort((a,b)=>a[0]-b[0]);if(!R.ev.length)delete R.ev;return R},[c0,c1,c2]=K.cuts;
 const gl=guard(R0,.5);gl.cut=c0.cut;gl.hit=c0.hit;gl.roll=-c0.roll;gl.only=1;
 const both=from(c2,R0,{d:.62}),bl=from(c0,L0,{dl:.05,d:.62,m:[0,-.035,.03]});
 return{idle:R0,rest:L0,
  // right, left, then both across each other
  cuts:[pair(from(c0,R0),guard(L0,.5)),pair(gl,from(c0,L0)),pair(both,bl)],
  stab:pair(from(K.stab,R0,{d:1.08,m:[.012,0,0]}),from(K.stab,L0,{dl:.035,d:1.08,m:[.012,-.03,.015]})),
  draw:[pair(from(K.draw[0],R0,{d:.9}),from(K.draw[0],L0,{dl:.1,d:.9})),pair(from(K.draw[1],R0,{d:1.1,m:[.035,0,0]}),from(K.draw[1],L0,{dl:.08,d:1.1,m:[.045,-.03,.02]}))],
  look:[pair(from(K.look[0],R0,{d:3.9,m:[.012,.0,0]}),from(K.look[0],L0,{dl:.2,d:3.9,m:[.022,-.03,.01]})),pair(from(K.look[1],R0,{d:4.1,m:[.016,.0,0]}),from(K.look[0],L0,{dl:.12,d:4.1,m:[.022,-.03,.01]}))]}})();
{const md=Knife.model;Knife.model=function(k,m){if(k!=='dua'&&k!=='dul')return md.call(this,k,m);
  // one slab of steel from the ring to the tip; the grip curves with it
  const g=new THREE.Group(),w=new THREE.Group(),all=new THREE.Group();g.name=k;w.name='sp';w.position.set(0,.044,0);all.position.y=-.044;w.add(all);g.add(w);
  const H=[[-6,32],[-9.5,18],[-9,4],[-11,-12],[-13.5,-28],[-14,-44],[-11,-54],[2,-55],[13.5,-52],[12,-43],[8.5,-33],[9.5,-20],[7,-8],[8.5,4],[7.5,18],[6.5,32]],s=this.shape(H,72);all.add(this.plate(s,-2.3,2.3,m.steel,.5));
  // the ring
  const r=new THREE.Shape();r.absarc(0,44,16.6,0,TAU);this.hole(r,0,44,11);all.add(this.plate(r,-2.5,2.5,m.steel,.9));
  if(k==='dua'){const q=this.shape([[-4.5,24],[-7.6,14],[-7.2,2],[-9.2,-12],[-11.6,-28],[-12,-43],[-2,-46],[9.6,-44],[6.6,-33],[7.6,-20],[5.2,-8],[6.6,4],[5.6,15],[4.4,24]],60);for(const z of[1,-1])all.add(z>0?this.plate(q,2.2,7.4,m.g10,1.7):this.plate(q,-7.4,-2.2,m.g10,1.7));
   // two torx screws through the scales
   for(const[f,y]of[[-1,13],[-2,-31]])all.add(this.pin(f,y,3,14.9,m.steel),this.pin(f,y,1.5,15.1,m.plainDark))}
  else{// cord: one long strand wound round the tang, crossing over itself on both faces
   const N=1500,T=17,p=[],e=[[24,-1,5.4],[12,-.8,7.3],[0,-.7,7.6],[-14,-1.4,8.6],[-28,-2.3,9.6],[-44,-1,11.8]],at=y=>{let i=0;while(i<e.length-2&&y<e[i+1][0])i++;const u=clamp((e[i][0]-y)/(e[i][0]-e[i+1][0]),0,1);return[lerp(e[i][1],e[i+1][1],u),lerp(e[i][2],e[i+1][2],u)]};
   for(const h of[0,PI]){const q=[];for(let i=0;i<=240;i++){const u=i/240,a=u*T*TAU*.5+h,y=24-u*68,[c,b]=at(y),X=Math.cos(a),Z=Math.sin(a);q.push(new V3((3.7+.7*Math.cos(a*2+h))*Math.sign(X)*Math.abs(X)**.6/1000,(y+Math.sin(a*2)*.7)/1000,-(c+b*Math.sign(Z)*Math.abs(Z)**.75)/1000))}all.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),MOB?260:420,.00165,6),m.cord))}
   // a second, flatter layer underneath so no steel shows between the strands
   const l=this.shape([[-5.5,25],[-7.4,12],[-7.2,0],[-9,-14],[-10.8,-28],[-11.6,-45],[9.6,-45],[6.2,-28],[6.2,-14],[5.8,0],[5.4,12],[4,25]],50);all.add(this.plate(l,-3.9,3.9,m.cordk,1.1))}
  // blade: broad at the root with a thumb notch on the back, then a hooked point. Flat bevel to just past the middle
  const st=[],n=44;for(let i=0;i<=n;i++){const u=i/n,an=u*1.28,R=76,cx=R-11,cy=-52,o=[cx-Math.cos(an)*R,cy-Math.sin(an)*R],d=[Math.cos(an),Math.sin(an)],wd=(26+4*Math.sin(Math.min(1,u*2.6)*PI))*(1-u**2.1)+.2,no=u>.02&&u<.13?1.7*Math.sin((u-.02)/.11*PI):0,a=q=>[o[0]+d[0]*q,o[1]+d[1]*q];st.push([a(no),a(lerp(no,wd,u<.06?.98:.5)),a(wd)])}
  all.add(this.blade(st,4.2,.68,m));g.userData={sp:w,tip:[.0445,-.1685],base:[.005,-.1],at:w};return g};
 const mt=Knife.mats;Knife.mats=function(u='me',gh=0){const m=mt.call(this,u,gh);if(m.cord)return m;const T=gh?{transparent:true,opacity:.2,depthWrite:false}:{};m.cord=new THREE.MeshStandardMaterial({color:'#4d5a3a',metalness:0,roughness:.86,...T});m.cordk=new THREE.MeshStandardMaterial({color:'#1b2015',metalness:0,roughness:.95,...T});return m};
 // pictures show the pair, crossed. Everywhere else each hand gets its own
 const kg=Kit.gun;Kit.gun=function(k,u='me'){if(k!=='dua'||u!=='pic')return kg.call(this,k,u);const a=Knife.make('dua',u),b=Knife.make('dul',u);b.position.set(-.012,-.012,-.074);b.scale.z=-1;b.traverse(o=>{if(o.isMesh)o.material=o.material});a.add(b);return a};
 const cl=DODGE.cloud;DODGE.cloud=function(k){const c=cl.call(this,k);if(k==='dua')c.ring=true;return c}}
const DUA={o:null,
 st(){if(this.o)return this.o;const f=()=>new Float32Array(PN);return this.o={p:f(),n:f(),n2:f(),o0:f(),v0:f(),pp:f(),pv:f(),q:f(),ot:9,ow:42,on:0,D:Object.assign(Object.create(DODGE),{n:f(),n3:f(),n4:f(),cap:null})}},
 rest(){return CLIPS.dua.rest},
 // the same way of flowing from one move into the next as the right hand has (View.play)
 play(c,f){const s=this.st(),{p,o0:o,v0:v,n2:n}=s;if(!f||!s.on){s.ot=9;return}sample(c.L,0,n);let g=0;for(let j=3;j<7;j++)g+=p[j]*n[j];g=g<0?-1:1;for(let j=0;j<PN;j++){const q=j>2&&j<7?p[j]*g:p[j];o[j]=ANG.includes(j)?wrap(q-n[j]):q-n[j];v[j]=clamp(s.pv[j]*(j>2&&j<7?g:1),-40,40)*.6}s.ot=0;s.ow=4.2/f},
 mir(p,o){o.set(p);for(const j of[0,4,5,14,18])o[j]=-p[j];return o},
 // pose (as for a right hand) to a place in the view
 put(V,p,P,Q){const m=this.mir(p,this.mp||(this.mp=new Float32Array(PN)));Q.set(m[3],m[4],m[5],m[6]).normalize().premultiply(V.lqa);P.set(m[0],m[1],m[2]).add(V.loff);return m},
 at(V,g,m,P,Q){const n=V.name;V.name='dul';V.place(g,m,P,Q);V.name=n},
 hand(V,dt){const s=this.st(),c=V.clip,{p,n,n2,pp,pv}=s;if(dt>.05)dt=.05;if(V.stop>0)dt*=.06;
  if(c&&c.L){sample(c.L,V.ct,n);for(let i=0;i<3;i++){sample(c.L,V.ct-.018-.016*i,n2);n[10+i]=n2[10+i]}}else n.set(this.rest());
  pp.set(p);p.set(n);if(!s.on){s.on=1;pp.set(p);s.ot=9}s.ot+=dt;s.bl=0;if(s.ot<.6){const W=s.ow,t=s.ot,e=Math.exp(-W*t);s.bl=1;for(let j=0;j<PN;j++)p[j]+=(s.o0[j]+(s.v0[j]+W*s.o0[j])*t)*e;const l=Math.hypot(p[3],p[4],p[5],p[6])||1;for(let j=3;j<7;j++)p[j]/=l}
  if(dt>1e-5)for(let j=0;j<PN;j++){const d=p[j]-pp[j];pv[j]=(ANG.includes(j)?wrap(d):d)/dt}
  const rate=s.rate=Math.max(Math.abs(pv[7]),Math.abs(pv[17])),rl=clamp((rate-6)/16,0,1)*.22,ph=p[7]+p[17],lo=clamp(1.1-p[10],0,1),P=s.P||(s.P=new V3()),Q=s.Q||(s.Q=new Q4()),m=this.put(V,p,P,Q),g=V.k.dul;this.at(V,g,m,P,Q);
  const x=(X,Y,Z)=>new V3(X,Y,Z).applyQuaternion(Q),fc=[0,1,2,3].map(i=>p[9+i]+Math.sin(ph-.7*i)*rl*lo);fc.push(p[13]+Math.cos(ph)*rl*.6*lo);
  // fingers are kept clear of the steel in a mirror, where this hand is a right one
  const mv=v=>new V3(-v.x,v.y,v.z),mq=q=>new Q4(q.x,-q.y,-q.z,q.w);
  return{hand:P.clone(),gF:x(0,0,-1),gA:x(0,-1,0),fc,k:1,dodge:(w,q,fc)=>s.D.run(V,V.hd.R,p,mv(P),mq(Q),mv(w),mq(q),fc,dt,c&&c.L,V.ct),elbow:new V3(-.9,-1,.35)}},
 // blur and trail, after the right hand has done its own
 after(V,dt){const s=this.st(),c=V.clip,G=V.gh.dul,L=c&&c.L,f=L&&dt>0?clamp((s.rate-9)/12,0,1):0,rf=V.gh.dua.some(g=>g.visible);
  for(let i=0;i<G.length;i++){const g=G[i];g.visible=f>.02&&+S.q>0;if(!g.visible){if(g.parent)V.root.remove(g);continue}if(!g.parent)V.root.add(g);const q=s.q;sample(L,Math.max(0,V.ct-(i+1)*.0024),q);if(s.bl)for(let j=0;j<PN;j++)q[j]+=s.p[j]-s.n[j];this.at(V,g,this.put(V,q,_p2,_q2),_p2,_q2);if(!rf){const mm=Knife.mc['me'+(i+1)],op=f*.3*(1-i/(GHOSTS+.5));for(const k in mm)mm[k].opacity=op}}
  const T=V.tr,t2=V.tr2,st=TRL.style(),[sd,fd]=st?TRL.T[st]||TRL.T[0]:[.0028,.07],cu=L&&L.cut;if(c&&c.only&&c.cut)T.visible=false;
  t2.visible=!!cu&&st!==5&&V.ct>cu[0]&&V.ct<cu[1]+fd;if(!t2.visible)return;t2.material=T.material;
  const A=t2.geometry.attributes.position,U=V.k.dul.userData,q=s.q,le=Math.min(V.ct,cu[1]),fa=st===2?1:1-clamp((V.ct-cu[1])/fd,0,1),N=V.tn;
  if(st){const u=T.material.uniforms.f;if(c.only)u.value=1-clamp((V.ct-cu[1])/fd,0,1)}
  for(let i=0;i<N;i++){sample(L,le-i*Math.min(sd*fa,(le-cu[0])/(N-1)),q);if(s.bl)for(let j=0;j<PN;j++)q[j]+=s.p[j]-s.n[j];this.at(V,this.gx||(this.gx=Object.assign(new THREE.Group(),{userData:{sp:new THREE.Group(),at:V.k.dul.userData.at}})),this.put(V,q,_p2,_q2),_p2,_q2);
   for(let j=0;j<2;j++){const e=j?U.tip:U.base;_a.set(0,e[1],-e[0]).applyAxisAngle(_X,q[7]).add(U.at.position).applyQuaternion(this.gx.quaternion).add(this.gx.position);A.setXYZ(i*2+j,_a.x,_a.y,_a.z)}}
  A.needsUpdate=true;const W2=t2.geometry.attributes.ln;if(W2){const o=A.array;let d=0;for(let i=N-1;i>=0;i--){const e=i*6+3;if(i<N-1)d+=Math.hypot(o[e]-o[e+6],o[e+1]-o[e+7],o[e+2]-o[e+8]);W2.array[i*2]=W2.array[i*2+1]=d}W2.needsUpdate=true}}};
{const P=View.prototype,b=P.build,sh=P.show,pl=P.play,ar=P.arms,kn=P.knife;
 P.build=function(){DUA.sparks();b.call(this);const g=this.k.dul=Knife.make('dul');g.visible=false;this.root.add(g);this.gh.dul=[];for(let i=0;i<GHOSTS;i++){const q=Knife.make('dul','me',i+1);q.visible=false;this.root.add(q);this.gh.dul.push(q)}
  this.tr2=new THREE.Mesh(this.tr.geometry.clone(),this.tr.material);this.tr2.frustumCulled=false;this.tr2.visible=false;this.root.add(this.tr2)};
 P.show=function(k){DUA.st().on=0;sh.call(this,k);this.tr2.visible=false;this.k.dul.visible=k==='dua'};
 P.play=function(c,f=.1){if(this.name==='dua'&&c.L)DUA.play(c,f);return pl.call(this,c,f)};
 P.arms=function(R,L){if(this.name==='dua')L=DUA.hand(this,this.ddt||0);return ar.call(this,R,L)};
 P.knife=function(a,dt,G,w){this.ddt=dt;kn.call(this,a,dt,G,w);if(this.name==='dua')DUA.after(this,dt)};
 // sparks and flames come off the blade that is swinging
 DUA.sparks=()=>{const bi=TRL.bits;TRL.bits=function(V,s,dt,cut){return bi.call(this,V.name==='dua'&&V.clip&&V.clip.only?{name:V.name,tr:V.tr2}:V,s,dt,cut)}}}
// the opponent: the second knife in the left hand. Every second slash is the left one's, the third and the stab are both
{const P=Soldier.prototype,sg=P.setGun,hk=P.holdK,di=P.die,dr=P.drop;
 P.setGun=function(k){const was=this.gk;sg.call(this,k);if(k===was)return;if(k==='dua'&&!this.gl){const g=this.gl=Kit.gun('dul','foe');g.scale.setScalar(1.2);g.traverse(m=>{if(m.isMesh)m.castShadow=true});this.gun2=new THREE.Group();this.gun2.add(g);this.root.add(this.gun2)}if(this.gun2)this.gun2.visible=k==='dua'};
 P.holdK=function(o,a,eye,fw,rt,up,m,v){const sl=this.sl||0,two=this.gk==='dua',mx=this.slm;if(two&&sl===1)this.sl=0;
  if(two&&sl===1){const t=this.slT;this.slT=9;hk.call(this,o,a,eye,fw,rt,up,m,v);this.slT=t;this.slm=mx}else hk.call(this,o,a,eye,fw,rt,up,m,v);this.sl=sl;if(!two)return;
  // the same swing in a mirror
  const u=clamp(this.slT/(sl>2?.55:.36),0,1),mix=this.slm2=lerp(this.slm2||0,u<.6&&sl>0?1:0,.35),sw=-Math.sin(this.ph*TAU)*m*Math.min(1,v/5),L=rt.clone().negate(),C=(x,y,z)=>eye.clone().addScaledVector(L,x).addScaledVector(up,y+Math.sin(a.pitch)*.25*mix).addScaledVector(fw,z),w=clamp(u*2.2,0,1),e=w*w*(3-2*w);
  const A=C(.25,-.46-this.swT*1.2,.28+sw*.2),B=sl===3?C(.12,-.28,.24+Math.sin(w*PI)*.26):sl===2?C(lerp(.3,-.05,e),lerp(.05,-.5,e),.26+Math.sin(e*PI)*.2):C(lerp(.42,-.32,e),-.2,.28+Math.sin(e*PI)*.3),g=A.lerp(B,mix);
  const U=up.clone().addScaledVector(fw,.35+mix*.9).addScaledVector(L,-.25),F=fw.clone().addScaledVector(L,-.35-mix*.5).addScaledVector(up,-.1),q=Knife.q(U.toArray(),F.toArray()),x=v=>new V3(...v).applyQuaternion(q);
  this.gun2.position.copy(this.root.worldToLocal(g.clone().add(x(KAT.dul))));this.gun2.quaternion.copy(q);o.L.hand=g;o.L.gF=x([0,0,-1]);o.L.gA=x([0,-1,0])};
 // dropped like the other one, a little to the side
 P.die=function(vel,hit,...r){di.call(this,vel,hit,...r);if(this.gk==='dua'&&this.gun2){const f=this.fall;f.gp2=this.gun2.getWorldPosition(new V3());f.gv2=vel.clone().multiplyScalar(.5).addScaledVector(hit,.7);f.gv2.y=1.5;f.gr2=new THREE.Euler().setFromQuaternion(this.gun2.quaternion,'YXZ')}};
 P.drop=function(dt){dr.call(this,dt);const f=this.fall;if(!f||!f.gp2)return;f.gv2.y-=13*dt;f.gp2.addScaledVector(f.gv2,dt);const gy=.03+lift(f.gp2.x,f.gp2.z);if(f.gp2.y<gy&&f.gp2.y>gy-.5||f.gp2.y<.03){f.gp2.y=Math.max(.03,f.gp2.y>gy-.5?gy:.03);f.gv2.set(0,0,0);f.gr2.z=PI/2;f.gr2.x=0}else f.gr2.z-=dt*4;this.gun2.position.copy(f.gp2);this.gun2.quaternion.setFromEuler(f.gr2)}}
