// First-person arms: the same soldier, live, with everything but the arms left out. Hands are solved onto the weapon every frame.
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
// a spring: moves towards its target with a little follow-through
class Spr{constructor(w,z){this.w=w;this.z=z;this.x=this.v=0}to(t,dt,max=1/0){let n=Math.ceil(dt*240)||1;const h=dt/n;while(n--){this.v=clamp(this.v+((t-this.x)*this.w*this.w-2*this.z*this.w*this.v)*h,-max,max);this.x+=this.v*h}return this.x}}
const ANG=[7,8,17,18],GHOSTS=MOB?0:7;
// Where the guns sit on screen: lower right, like the CS default. Metres added to the gun's own `at` in body.js:
// x right, y up, z towards you, w turns the muzzle in towards the crosshair (radians). hold: normal. show: nearer the middle, for the loadout screen.
// Reloads and inspects drift SPOT.in of the way from hold to show, so big moves stay in the picture. A gun's own row wins over its class.
const SPOT={in:{rel:.45,look:.6},
 pistol:{hold:{x:.064,y:-.007,z:.038,w:.02},show:{x:.02,y:-.02,z:0,w:0}},
 deagle:{hold:{x:.072,y:-.009,z:.01,w:.02}},// not pulled as near as the others: its kick brings it close enough
 rifle:{hold:{x:.088,y:-.002,z:-.03,w:.01},show:{x:.032,y:-.034,z:0,w:0}},
 smg:{hold:{x:.072,y:-.01,z:0,w:.01},show:{x:.032,y:-.034,z:0,w:0}},
 sniper:{hold:{x:.08,y:-.02,z:0,w:.01},show:{x:.032,y:-.034,z:0,w:0}}};
// k: gun, u: 0 at the normal hold, 1 at the show spot
const _sp0={x:0,y:0,z:0,w:0},spot=(k,u)=>{const c=SPOT[GUNS[k].c],o=SPOT[k]||c,h=o.hold||c.hold,s=o.show||c.show;for(const i in _sp0)_sp0[i]=lerp(h[i],s[i],u);return _sp0};
class View{
  constructor(){this.root=new THREE.Group();this.k={};this.t=0;const f=()=>new Float32Array(PN);this.p=f();this.n=f();this.n2=f();this.pp=f();this.o0=f();this.v0=f();this.pv=f();this.ot=9;this.ct=0;this.stop=0;this.lookT=9;this.shT=9;this.bw=0;this.heat=0;this.li=0;
    this.sx=new Spr(17,.62);this.sy=new Spr(17,.62);this.ln=new Spr(11,.6);this.fb=new Spr(11,.7);this.jy=new Spr(13,.55);this.hx=new Spr(9,.5);this.hy=new Spr(9,.5);this.hz=new Spr(9,.5);this.si=new Spr(12,1);
    // kick: ks where each part of the motion was when the shot went off, kp where it is thrown to, kc where it is now: back, up, pitch, yaw, roll, camera pitch, yaw, roll, back
    this.ks=new Float32Array(9);this.kp=new Float32Array(9);this.kc=new Float32Array(9);this.kt=9;this.ej=0;this.punch={p:0,y:0,r:0,z:0};this.k6=new Float32Array(6);this.d6=new Float32Array(6)}
  build(){const r=this.rig=new Soldier(true);r.gun.visible=false;r.root.position.y=-1.62;this.root.add(r.root);
    for(const m of r.mesh){const g=m.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,n=g.attributes.position.count,ok=new Uint8Array(n),bn=m.skeleton.bones.map(b=>/Bip01_[LR]_UpperArm/.test(b.name));
      for(let i=0;i<n;i++){let w=0;for(let j=0;j<4;j++)if(bn[si.getComponent(i,j)])w+=sw.getComponent(i,j);ok[i]=w>.55?1:0}
      const ix=g.index.array,out=[];for(let i=0;i<ix.length;i+=3)if(ok[ix[i]]&&ok[ix[i+1]]&&ok[ix[i+2]])out.push(ix[i],ix[i+1],ix[i+2]);m.visible=out.length>0;const h=new THREE.BufferGeometry();for(const a in g.attributes)h.setAttribute(a,g.attributes[a]);h.setIndex(out);m.geometry=h;m.castShadow=m.receiveShadow=true}
    this.hd={L:new Hand('L',this.root),R:new Hand('R',this.root)};
    for(const k in HOLD){const H=HOLD[k],G=new THREE.Group(),gun=Kit.gun(k);gun.position.set(...H.at);G.add(gun);const P={};gun.children.forEach(c=>P[c.name]=c);G.userData={P,gun,H};G.visible=false;this.root.add(G);this.k[k]=G}
    this.gh={};for(const k in CLIPS){const G=Knife.make(k);G.visible=false;this.root.add(G);this.k[k]=G;
      // faint copies drawn a few thousandths of a second behind: motion blur for fast spins
      this.gh[k]=[];for(let i=0;i<GHOSTS;i++){const g=Knife.make(k,'me',i+1);g.visible=false;this.root.add(g);this.gh[k].push(g)}}
    // the streak a blade leaves
    const N=this.tn=30,g=new THREE.BufferGeometry(),al=new Float32Array(N*2*4),id=[];for(let i=0;i<N;i++)for(let j=0;j<2;j++)al.set([1.5,1.44,1.32,j?(1-i/(N-1))**1.6*.4:0],(i*2+j)*4);for(let i=0;i<N-1;i++)id.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('color',new THREE.BufferAttribute(al,4));g.setIndex(id);this.tr=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending}));this.tr.frustumCulled=false;this.tr.visible=false;this.root.add(this.tr)}
  // torso once per weapon, arms every frame
  stance(){const long=this.cur&&!this.kn&&GUNS[this.name].c!=='pistol',f=eul(0,PI,0),o={L:{},R:{}};this.root.quaternion.identity();this.root.updateMatrixWorld(true);o.pel=new V3(0,-.72,.1);o.qp=f.clone();o.qc=this.qc=f.clone().multiply(eul(.1,long?-.6:this.kn?.1:0,0));o.qh=f.clone();o.eye=new V3(this.cur&&!this.kn?spot(this.name,0).x-spot(this.name,1).x:0,.01,-.09);
    for(const s of'LR'){o[s].hand=new V3(s==='R'?.2:-.2,-.4,-.3);o[s].elbow=new V3(s==='R'?.8:-.55,-1,.2)}this.rig.pose(o)}
  // two moves of each kind; never the same one three times running. A third one is the rare one
  pick(a){if(REP.on)return REP.pick(a);if(a.length>2&&Math.random()<.12)return a[2];this.li=this.li===undefined?0:Math.random()<.68?1-this.li:this.li;return a[this.li]}
  show(k){for(const n in this.k)this.k[n].visible=n===k;for(const n in this.gh)for(const g of this.gh[n]){g.visible=false;g.removeFromParent()}this.cur=this.k[k];this.name=k;this.kn=CLIPS[k]||null;this.stance();this.shT=0;this.lookT=9;this.tr.visible=false;this.kt=9;this.ej=0;this.kc.fill(0);{const u=this.punch;u.p=u.y=u.r=u.z=0}this.heat=0;this.si.x=this.si.v=0;if(this.kn){this.clip=null;this.ot=9;this.play(this.pick(this.kn.draw),0)}}
  // f: how quickly the old motion dies away. The hand keeps its speed and flows into the new move, so mashing keys never makes it jump
  play(c,f=.1){const p=this.p,o=this.o0,v=this.v0,n=this.n2;this.clip=c;this.ct=0;this.ei=0;if(!f){this.ot=9;return}
    sample(c,0,n);let s=0;for(let j=3;j<7;j++)s+=p[j]*n[j];s=s<0?-1:1;for(let j=0;j<PN;j++){const q=j>2&&j<7?p[j]*s:p[j];o[j]=ANG.includes(j)?wrap(q-n[j]):q-n[j];v[j]=clamp(this.pv[j]*(j>2&&j<7?s:1),-40,40)*.6}this.ot=0;this.ow=4.2/f}
  attack(k){if(this.kn)this.play(k>2?this.kn.stab:this.kn.cuts[k],.1)}
  // every press starts again at once from wherever the hands are
  look(){if(this.kn){this.lr=1;const c=this.kn.look.includes(this.clip)&&this.clip,t=this.ct;this.play(lookPick(this,this.kn.look,c,t),lookBlend(c,t,.18))}else gunInspect.play(this)}
  // true only while something an inspect may not interrupt is going on: drawing, slashing
  get busy(){return this.kn?!!this.clip&&!this.kn.look.includes(this.clip):this.shT<(GUNS[this.name]?.draw??.4)*.85}
  landed(v){this.jy.v-=clamp(v*.09,0,.75)}
  // one shot: every part of the kick starts from wherever it is now, so a spray thumps instead of jumping
  // K: this bullet's own kick from sim.js. On pistols the picture jumps the same way the bullets will go: up by .055 of it, as in CS, sideways by half of that
  fire(K0){const c=GUNS[this.name].c,A=GA[this.name],K=A.k,C=A.c,p=this.kp,ps=c==='pistol',j=ps?1:.93+Math.random()*.14,sg=ps||Math.random()<.5?1:-1,q=ps?1:Math.random()*2-1;this.lookT=9;gunInspect.snap(this);this.heat=Math.min(1.6,this.heat+(c==='sniper'?1:.14));
    this.ks.set(this.kc);this.kt=this.kh=ps?K.a*.4:0;this.ej=1;p[0]=K.z*j;p[1]=K.y*j;p[2]=K.p*j;p[3]=K.w*q;p[4]=K.r*(ps?1:sg*(.5+Math.random()*.6));p[5]=C[0]*j;p[6]=C[1]*q;p[7]=C[2]*sg*(ps?1:.6+Math.random()*.4);p[8]=C[3];if(ps&&K0){p[5]=K0[1]*.055;p[6]=-K0[0]*.028}
    // most of the camera kick is there on the very frame of the shot, the rest a few ms later
    const P=this.punch;if(c!=='sniper')for(let i=5;i<9;i++)p[i]+=this.ks[i];const h=i=>c==='sniper'?lerp(this.ks[i],p[i],.65):p[i];P.p=h(5);P.y=h(6);P.r=h(7);P.z=h(8)}
  // where the kick is now. The camera part never touches where bullets go: main.js adds V.punch to the picture only
  recoil(dt){const t=this.kt+=dt,A=GA[this.name],c=this.kc,s=this.ks,p=this.kp;if(!A||t>2){c.fill(0)}else{const K=A.k,u=t/K.a,e=u<1?1-(1-u)**2.4:1,h=Math.max(0,t-K.a),b=settle(h,K.bw,K.bd),r=settle(h,K.rw,K.rd),v=settle(Math.max(0,t-.009),A.c[4],.75),g=Math.min(1,.65+t/.02);
    const sn=GUNS[this.name].c==='sniper',f=Math.exp(-A.c[4]*Math.max(0,t-this.kh));
    for(let i=0;i<9;i++)c[i]=i>4?sn?lerp(s[i],p[i],g)*(t<.009?1:v):p[i]*f:lerp(s[i],p[i],e)*(u<1?1:i?r:b)}
    const P=this.punch;P.p=c[5];P.y=c[6];P.r=c[7];P.z=c[8]}
  want(a){return a.kn===2&&a.gad?'g_'+a.gad:a.kn===2&&CLIPS.mol?'mol':a.kn?a.kk:a.g}
  // which of the moves of its kind is going on: 1, 2, 3, or 0 for none. Clips keep it
  get move(){const c=this.kn?this.clip:this.gi&&this.gi.on&&this.gi.k===this.name?this.gi.c:null;if(!c)return 0;for(const L of this.kn?[this.kn.draw,this.kn.look]:[GINS[this.name]||[]]){const i=L.indexOf(c);if(i>=0&&i<3)return i+1}return 0}
  update(a,dt,mx,my,k=1){const want=this.want(a);if(this.name!==want)this.show(want);const G=this.cur;this.t+=dt;this.shT+=dt;this.recoil(dt);this.heat=Math.max(0,this.heat-dt*.55);this.root.quaternion.identity();
    // everything that makes the weapon feel carried: mouse drag, strafe lean, run bob, jump and landing
    const sx=this.sx.to(clamp(-mx*.00024,-.034,.034),dt),sy=this.sy.to(clamp(my*.00024,-.03,.03),dt),c=Math.cos(a.yaw),s=Math.sin(a.yaw),lat=a.v.x*c-a.v.z*s,fwd=-a.v.x*s-a.v.z*c,ln=this.ln.to(clamp(lat/6,-1,1),dt),fb=this.fb.to(clamp(fwd/6,-1,1),dt),jy=this.jy.to(a.ground?0:clamp(-a.v.y*.0045,-.03,.035),dt);
    this.bw+=((a.ground?clamp(a.speed/5.5,0,1):0)-this.bw)*(1-Math.exp(-dt*9));const ph=lerp(a.pstep,a.step,k)*PI/1.85,b=this.bw*(+S.cm?1:.25),cr=ease(a.cr),bx=Math.sin(ph)*b,by=Math.cos(ph*2)*b,br=Math.sin(this.t*1.5);
    if(this.kn)this.knife(a,dt,G,{sx,sy,ln,fb,jy,bx,by,br,cr});else this[this.name.startsWith('g_')?'gadget':'gun'](a,dt,G,{sx,sy,ln,fb,jy,bx,by,br,cr})}
  // right hand works the bolt. b runs 0 to 1 over the whole cycle
  bolt(b,P,H,Ro){const B=BOLT[this.name],on=ease(b/BC[0])*(1-ease((b-BC[5]-.01)/(.98-BC[5]))),li=ease((b-BC[0])/(BC[1]-BC[0]))*(1-ease((b-BC[4])/(BC[5]-BC[4]))),pu=ease((b-BC[1]+.01)/(BC[2]-BC[1]))*(1-ease((b-BC[3])/(BC[4]-BC[3]))),tr=GA[this.name].s[0],an=li*B.up,s=Math.sin(an),c=Math.cos(an),K=B.k,dy=K[1]-B.cy;
    {const n='slide';P[n].rotation.z=an;P[n].position.x+=B.cy*s;P[n].position.y+=B.cy*(1-c);P[n].position.z+=pu*tr}
    Ro[0]=(K[0]*c-dy*s+B.g[0]-H.R[0])*on;Ro[1]=(B.cy+K[0]*s+dy*c+B.g[1]-H.R[1])*on;Ro[2]=(K[2]+pu*tr+B.g[2]-H.R[2])*on;this.bl=li;this.bp=pu;if(pu>.85&&this.ej===1&&fx){this.ej=0;fx.eject(this.port(),this.name)}return on}
  gun(a,dt,G,w){const{P,gun,H}=G.userData,T=this.tr,g=this.name,A=GA[g],c0=a.G.c,ps=c0==='pistol',sn=c0==='sniper',k=this.kc,kt=this.kt,tv=A.s[0];T.visible=false;
    // a shiver runs through the gun while the kick dies away, and the slide bumps it as it shuts
    const sh=kt<.3?A.k.sh*Math.exp(-kt*16)*Math.sin(kt*210):0,bu=!sn&&kt<.16?Math.sin(clamp((kt-A.s[3])/.045,0,1)*PI):0;
    let x=w.sx+w.bx*.0065-w.ln*.007+sh*.6,y=w.sy-w.by*.0042+w.br*.0012+w.jy-w.cr*.006+k[1]-Math.sin(k[2])*A.k.L+sh*.5,z=k[0]+w.fb*.012-bu*(ps?.002:.0015),rx=k[2]-w.sy*.9+w.jy*1.4-bu*(ps?.006:.004),ry=w.sx*1.3+w.bx*.006+k[3],rz=w.sx*1.5+k[4]-w.ln*.055+w.bx*.012+sh*3;
    let mL=0;const Lo=[0,0,0],Ro=[0,0,0];for(const n in P){P[n].position.copy(P[n].userData.home);P[n].rotation.set(0,0,0);P[n].visible=true}
    // q: left hand on the slide or handle. bo: right hand on the bolt. pl: how far the left hand has pulled
    let q=0,bo=0,pl=0;const o=this.k6,D=DRAW[g],du=this.shT/a.G.draw,Q=RKS[g]||NORK,lock=ps&&a.ammo===0;let sl=!sn&&tv?cycle(A.s,kt):0;if(lock&&kt>A.s[1])sl=1;
    if(du<1){keys(D.k,du,o);rx+=o[0];ry+=o[1];rz+=o[2];x+=o[3];y+=o[4];z+=o[5];if(D.c){const c=D.c;q=1-ease((du-c[2])/(c[3]-c[2]));pl=ease((du-c[0])/(c[1]-c[0]))*(1-clamp((du-c[2])/.05,0,1))}
      if(D.l){const u=1-ease((du-D.l[0])/(D.l[1]-D.l[0]));Lo[0]-=u*.12;Lo[1]-=u*.3;Lo[2]+=u*.1}if(D.b)bo=this.bolt((du-D.b[0])/(D.b[1]-D.b[0]),P,H,Ro)}
    if(a.relT>0){const u=1-a.relT/a.G.rel,r=RELO[g],E=(p,q)=>ease((u-p)/(q-p)),[o0,o1,i0,i1]=r.m,sec=(u-o0)*a.G.rel;keys(r.k,u,o);rx+=o[0];ry+=o[1];rz+=o[2];x+=o[3];y+=o[4];z+=o[5];
      // a fresh magazine comes up, stops at the well, then is driven home
      const up=E(i0,i0+(i1-i0)*.72),hm=ease((u-i0-(i1-i0)*.8)/((i1-i0)*.2)),d=u<i0?0:1-up*.86-hm*.14,O=H.out,M=P.mag,back=r.c?r.c[0]:r.r[0];mL=E(r.h[0],r.h[1]);const hd=u<i0?r.d?E(r.h[0],i0-.02):E(o0,(o1+i0)/2):d;
      if(u>=o0&&u<i0){M.visible=u<o1;if(r.d){M.position.y-=.12*sec+2.6*sec*sec;M.position.z-=.05*sec;M.rotation.x=sec*1.6}else{M.position.x+=hd*O[0];M.position.y+=hd*O[1];M.position.z+=hd*O[2]}}else if(u>=i0&&d>0){M.position.x+=d*O[0];M.position.y+=d*O[1];M.position.z+=d*O[2]}
      // once the left hand is on the slide or handle it goes home from there
      if(u>back)mL=r.c?u<r.c[1]?1:0:1-E(r.r[0],r.r[1]);for(let i=0;i<3;i++)Lo[i]=(H.ML[i]-H.L[i])*mL+hd*O[i];
      if(r.c){const c=r.c;q=E(c[0],c[1])*(1-E(c[3]+.01,c[4]));pl=E(c[1],c[2])*(1-clamp((u-c[3])/.025,0,1));if(sl)sl=u<c[3]?1:0;if(r.sl)pl=0}else{bo=this.bolt((u-r.b[0])/(r.b[1]-r.b[0]),P,H,Ro);rz+=this.bl*.1;z+=this.bp*.012}}
    else if(A.b&&a.gapT>0&&a.since<a.G.gap&&du>=1){const b=(a.since-A.b[0])/(A.b[1]-A.b[0]);if(b>0&&b<1){bo=this.bolt(b,P,H,Ro);rz+=this.bl*.13;rx+=this.bl*.045+this.bp*.02;y-=this.bl*.012;z+=this.bp*.014;x-=this.bl*.006}}
    // slide, bolt and loading handle, and the hand that pulls them
    if(P.slide&&!sn)P.slide.position.z+=Math.max(sl,Q.part==='slide'?pl:0)*tv;if(Q.part==='ch'&&P.ch)P.ch.position.z+=pl*Q.go;
    if(q>0){const S=RELO[g].sl&&a.relT>0?RELO[g].sl:Q.at;for(let i=0;i<3;i++)Lo[i]=lerp(Lo[i],S[i]-H.L[i],q);Lo[2]+=pl*Q.go*q}
    // inspect: added on top of everything above, so it can be cut short at any moment
    const gi=gunInspect.step(this,a,dt);if(gi){gunInspect.grip(H,rx,ry,rz,gi,_cg);x+=_cg.x;y+=_cg.y;z+=_cg.z;rx+=gi[3];ry+=gi[4];rz+=gi[5]}gunInspect.parts(this,gi,G,Lo,Ro);
    if(H.r){rx+=H.r[0];ry+=H.r[1];rz+=H.r[2]}
    // home by the time a reload ends
    const rl=a.relT>0?1-a.relT/a.G.rel:0,si=this.si.to(rl>0&&rl<.72?SPOT.in.rel:this.gi&&this.gi.c?SPOT.in.look:0,dt),at=H.at,O=spot(g,showing?1:si);ry+=O.w;G.rotation.set(rx,ry,rz,'YXZ');_a.set(...at);_b.copy(_a).applyEuler(G.rotation);G.position.set(at[0]-_b.x+x+O.x,at[1]-_b.y+y+O.y,at[2]-_b.z+z+O.z);G.updateMatrix();
    const d=v=>new V3(...v).applyQuaternion(G.quaternion).normalize(),pt=(v,o)=>new V3(v[0]+o[0]+at[0],v[1]+o[1]+at[1],v[2]+o[2]+at[2]).applyMatrix4(G.matrix);
    const mix=(A,B,m,C,q)=>A.map((v,i)=>{v=m&&B?lerp(v,B[i],m):v;return q?lerp(v,C[i],q):v}),B=BOLT[g],sq=kt<.14?.22*(1-kt/.14):0,flat=q>0&&RELO[g].sl&&a.relT>0?1-q*.75:1;
    // the left hand closes to fit its own handguard, and eases back to the ordinary grip when it goes to the magazine or a handle. fc: fingers, th: thumb, as in HOLD
    const mm=clamp(Math.max(mL,gi&&!H.MI?gi[19]:0),0,1),fit=(a,b,d)=>lerp(lerp(a??d,b??d,mm),d,q),lfc=flat<1?[flat,flat,flat,flat,flat]:H.fc||H.MLc?[0,1,2,3,4].map(i=>i>3?1:fit(H.fc?.[i],H.MLc?.[i],1)):null,lth=H.th||H.MLth?THUMB.L.map((t,j)=>t.map((v,i)=>fit(H.th?.[j][i],H.MLth?.[j][i],v))):null;
    // elbows give with the kick
    this.arms(...gunInspect.hands(this,gi,{hand:pt(H.R,[Ro[0]+.012*(1-bo),Ro[1],Ro[2]+.026*(1-bo)]),gF:d(mix(H.Rf,0,0,B&&B.f,bo)),gA:d(mix(H.Ra,0,0,B&&B.a,bo)),trig:1,fc:bo>.01?[lerp(.45,.95,bo),1,1,1,1]:sq?[.45+sq,1,1,1,1]:null,elbow:new V3(.8+k[0]*3,-1,.2+k[0]*2)},{rk:q,hand:pt(H.L,Lo),gF:d(mix(H.Lf,H.MLf,mm,Q.f,q)),gA:d(mix(H.La,H.MLa,mm,Q.a,q)),fc:lfc,th:lth,elbow:new V3(-.55-k[0]*3,-1,.1+k[0]*2)},G,w))}
  arms(R,L){this.root.updateMatrixWorld(true);this.rig.arm('R',R,this.qc);this.rig.arm('L',L,this.qc);this.glove('R',R);this.glove('L',L)}
  // the glove takes the wrist and forearm the rig solved, then closes its own fingers
  glove(s,h){const r=this.rig,M=r.LM[s],w=this.root.worldToLocal(r.wp(s+'_Hand')),q=qF(h.gF,h.gA),fq=h.k?wrist(q,M.fq.clone().multiply(M.hi)):M.fq.clone().multiply(M.hi),fc=h.fc,c=h.curl||1;if(h.dodge&&DODGE.on)h.dodge(w,q,fc);_gc[0]=(fc?fc[0]:h.trig?.45:1)*c;for(let i=1;i<4;i++)_gc[i]=(fc?fc[i]:1)*c;const T=h.th||THUMB[s];for(let j=0;j<3;j++)for(let i=0;i<2;i++)_gt[j][i]=h.k?THUMB.K[j][i]*fc[4]:h.rk?lerp(T[j][i],THUMB.P[j][i],h.rk):T[j][i];this.hd[s].set(w,q,fq,_gc,_gt,h.k?FIST:h.trig?GRIPC:CURL,h.trig,h.hook||0)}
  // puts a knife where a pose says: turned about its own balance point, then moved off the hand if it is in the air
  place(G,p,P,Q){const u=G.userData,e=p[17],r=p[18];Knife.set(G,p);_q.setFromAxisAngle(_X,e).multiply(_r.setFromAxisAngle(_Y,r));_a.copy(u.at.position);_b.copy(_a).applyQuaternion(_q);const K=KAT[this.name];
    G.position.set(K[0]+p[14]+_a.x-_b.x,K[1]+p[15]+_a.y-_b.y,K[2]+p[16]+_a.z-_b.z).applyQuaternion(Q).add(P);G.quaternion.copy(Q).multiply(_q)}
  knife(a,dt,G,w){const C=this.kn,p=this.p,n=this.n,m2=this.n2;let c=this.clip;
    if(this.stop>0){this.stop-=dt;dt*=.06}
    if(c){this.ct+=c.cut||!this.kn.look.includes(c)?dt:dt*lookRate(this,c,this.ct,dt);while(c.ev&&this.ei<c.ev.length&&this.ct>=c.ev[this.ei][0])SFX.knife(c.ev[this.ei++][1]);sample(c,this.ct,n);
      // fingers follow one after another instead of closing as a block
      sample(c,this.ct-.018,m2);n[10]=m2[10];sample(c,this.ct-.034,m2);n[11]=m2[11];sample(c,this.ct-.05,m2);n[12]=m2[12];
      if(this.ct>=c.d){this.clip=c=null;n.set(C.idle)}}else n.set(C.idle);
    this.pp.set(p);p.set(n);this.ot+=dt;let bl=0;
    if(this.ot<.6){const W=this.ow,t=this.ot,e=Math.exp(-W*t),o=this.o0,v=this.v0;bl=1;for(let j=0;j<PN;j++){this.n2[j]=(o[j]+(v[j]+W*o[j])*t)*e;p[j]+=this.n2[j]}const l=Math.hypot(p[3],p[4],p[5],p[6])||1;for(let j=3;j<7;j++)p[j]/=l}
    if(dt>1e-5)for(let j=0;j<PN;j++){const d=p[j]-this.pp[j];this.pv[j]=(ANG.includes(j)?wrap(d):d)/dt}
    // while the knife turns fast the fingers roll with it
    const rate=Math.max(Math.abs(this.pv[7]),Math.abs(this.pv[17]),Math.abs(this.pv[18])*.6,G.userData.fo?Math.abs(this.pv[8])*.7:0),rl=clamp((rate-6)/16,0,1)*.22,ph=p[7]+p[17],loose=clamp(1.1-p[10],0,1);
    // the carried motion fades while a swing is in charge
    const act=c&&c.cut?clamp(1-Math.abs(this.ct-.12)/.3,0,1):0,m=1-act*.75;_o.set(w.sx*1.15+(w.bx*.02-w.ln*.014)*m,w.sy-w.by*.0085*m+w.br*.0016+w.jy*1.3-w.cr*.01,(w.fb*.02+Math.cos(this.t*1.1)*.001)*m-w.bx*.012*m);
    const qa=eul(w.jy*2.2-w.sy*1.4-w.by*.018*m,w.sx*2+w.bx*.05*m,w.sx*2.2-w.ln*.13*m+w.br*.008),off=_o;
    this.lrate=rate;this.lqa=(this.lqa||new Q4()).copy(qa);this.loff=(this.loff||new V3()).copy(off);const put=(p,P,Q)=>{Q.set(p[3],p[4],p[5],p[6]).normalize().premultiply(qa);P.set(p[0],p[1],p[2]).add(off)},P=_p,Q=_h;put(p,P,Q);this.place(G,p,P,Q);(this.lh||(this.lh=new Q4())).copy(Q);
    const x=(X,Y,Z)=>new V3(X,Y,Z).applyQuaternion(Q),fc=[p[9]+Math.sin(ph)*rl*loose,p[10]+Math.sin(ph-.7)*rl*loose,p[11]+Math.sin(ph-1.4)*rl*loose,p[12]+Math.sin(ph-2.1)*rl*loose,p[13]+Math.cos(ph)*rl*.6*loose];
    // the free hand drifts after the other one, balances the swing and pumps while running
    const hx=this.hx.to(p[19]-(p[0]-.13)*.12,dt),hy=this.hy.to(p[20]+(p[1]+.12)*.16,dt),hz=this.hz.to(p[21],dt),lf=clamp(Math.hypot(this.hx.v,this.hy.v,this.hz.v)*.5,0,.25);
    this.arms({hand:P.clone(),gF:x(0,0,-1),gA:x(0,-1,0),fc,k:1,dodge:(w,q,fc)=>DODGE.run(this,this.hd.R,p,P,Q,w,q,fc,dt,c,this.ct),elbow:new V3(.9,-1,.35)},{hand:new V3(-.23+hx-Math.max(0,-w.ln)*.01-w.bx*.014+w.sx*.6,-.31+hy+w.jy*1.6+w.by*.007+w.sy+w.br*.002,-.34+hz+w.bx*.05),gF:new V3(.35+hx*2,.25+hy*3,-.9).normalize(),gA:new V3(.25,-.95,-.15+hx).normalize(),fc:[.82-lf+w.br*.02,.92-lf*.8+w.br*.03,1-lf*.5+w.br*.02,1.02-lf*.3,.95-lf],elbow:new V3(-.7,-1,.2)});
    // blur
    const gh=this.gh[this.name],fast=c&&dt>0?clamp((rate-9)/12,0,1):0;for(let i=0;i<GHOSTS;i++){const g=gh[i];g.visible=fast>.02&&+S.q>0;if(!g.visible){if(g.parent)this.root.remove(g);continue}if(!g.parent)this.root.add(g);const q=this.gq||(this.gq=new Float32Array(PN));sample(c,Math.max(0,this.ct-(i+1)*.0024),q);if(bl){for(let j=0;j<PN;j++)q[j]+=p[j]-n[j]}put(q,_p2,_q2);this.place(g,q,_p2,_q2);const mm=Knife.mc['me'+(i+1)],op=fast*.3*(1-i/(GHOSTS+.5));for(const k in mm)mm[k].opacity=op}
    // streak: the same swing, sampled a few moments back
    const T=this.tr,cu=c&&c.cut;T.visible=!!cu&&this.ct>cu[0]&&this.ct<cu[1]+.07;if(T.visible){const A=T.geometry.attributes.position,q=this.gq||(this.gq=new Float32Array(PN)),U=G.userData,K=KAT[this.name],pv=U.at.position,lead=Math.min(this.ct,cu[1]);for(let i=0;i<this.tn;i++){const t=Math.max(cu[0],lead-i*.0028*(1-clamp((this.ct-cu[1])/.07,0,1)));sample(c,t,q);put(q,_p2,_q2);for(let j=0;j<2;j++){const e=j?U.tip:U.base;_a.set(0,e[1],-e[0]).applyAxisAngle(_X,q[7]).add(pv);_a.x+=K[0];_a.y+=K[1];_a.z+=K[2];_a.applyQuaternion(_q2).add(_p2);A.setXYZ(i*2+j,_a.x,_a.y,_a.z)}}A.needsUpdate=true}}
  muzzle(o=new V3()){const G=this.cur;G.updateWorldMatrix(true,true);return G.userData.gun?G.userData.gun.localToWorld(o.set(...G.userData.H.muzzle)):o.set(0,0,0)}
  port(){const G=this.cur;G.updateWorldMatrix(true,true);return G.userData.gun.localToWorld(new V3(...G.userData.H.port))}
}
// The arm solver only knows where the shoulder is. A hand on a knife stays nearly in line with the arm, about 25 degrees at most: past that the forearm comes along (up to 55 where the elbow would otherwise rise above the hand, as in a stab), and its twist is shared the same way
const wrist=(q,e)=>{const r=q.clone().invert().multiply(e);if(r.w<0)r.set(-r.x,-r.y,-r.z,-r.w);const n=Math.hypot(r.z,r.w)||1,t=2*Math.atan2(r.z,r.w),tw=new Q4(0,0,r.z/n,r.w/n),sw=r.multiply(tw.invert()),a=2*Math.acos(clamp(sw.w,-1,1)),s=Math.hypot(sw.x,sw.y)||1,soft=(x,m,l)=>x<m?x:m+(l-m)*Math.tanh((x-m)/(l-m)),c=Math.sign(t)*soft(Math.abs(t),.6,1.2)/2,at=(m,l)=>{const b=soft(a,m,l)/2,k=Math.sin(b)/s;return q.clone().multiply(new Q4(sw.x*k,sw.y*k,0,Math.cos(b)))},o=at(.2,.45),up=ease(clamp((.02-new V3(0,0,1).applyQuaternion(o).y)/.3,0,1));return(up?at(.2+.3*up,.45+.57*up):o).multiply(new Q4(0,0,Math.sin(c),Math.cos(c)))};
const _gc=[1,1,1,1],_gt=[[0,0,0],[0,0,0],[0,0,0]],_X=new V3(1,0,0),_Y=new V3(0,1,0),_a=new V3(),_b=new V3(),_o=new V3(),_p=new V3(),_p2=new V3(),_q=new Q4(),_r=new Q4(),_h=new Q4(),_q2=new Q4();
