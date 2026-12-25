// First-person arms: the same soldier, live, with everything but the arms left out. Hands are solved onto the weapon every frame.
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
// a spring: moves towards its target with a little follow-through
class Spr{constructor(w,z){this.w=w;this.z=z;this.x=this.v=0}to(t,dt){let n=Math.ceil(dt*240)||1;const h=dt/n;while(n--){this.v+=((t-this.x)*this.w*this.w-2*this.z*this.w*this.v)*h;this.x+=this.v*h}return this.x}}
const ANG=[7,8,17,18],GHOSTS=7;
class View{
  constructor(){this.root=new THREE.Group();this.k={};this.t=0;const f=()=>new Float32Array(PN);this.p=f();this.n=f();this.n2=f();this.pp=f();this.o0=f();this.v0=f();this.pv=f();this.ot=9;this.ct=0;this.stop=0;this.lookT=9;this.shT=9;this.kr=0;this.kb=0;this.bw=0;this.heat=0;this.li=0;
    this.sx=new Spr(17,.62);this.sy=new Spr(17,.62);this.ln=new Spr(11,.6);this.fb=new Spr(11,.7);this.jy=new Spr(13,.55);this.kz=new Spr(34,.55);this.hx=new Spr(9,.5);this.hy=new Spr(9,.5);this.hz=new Spr(9,.5);this.tw=new Spr(20,.6)}
  build(){const r=this.rig=new Soldier(true);r.gun.visible=false;r.root.position.y=-1.62;this.root.add(r.root);
    for(const m of r.mesh){const g=m.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,n=g.attributes.position.count,ok=new Uint8Array(n),bn=m.skeleton.bones.map(b=>/Bip01_[LR]_(UpperArm|Forearm|Hand|Finger)/.test(b.name));
      for(let i=0;i<n;i++){let w=0;for(let j=0;j<4;j++)if(bn[si.getComponent(i,j)])w+=sw.getComponent(i,j);ok[i]=w>.55?1:0}
      const ix=g.index.array,out=[];for(let i=0;i<ix.length;i+=3)if(ok[ix[i]]&&ok[ix[i+1]]&&ok[ix[i+2]])out.push(ix[i],ix[i+1],ix[i+2]);m.visible=out.length>0;const h=new THREE.BufferGeometry();for(const a in g.attributes)h.setAttribute(a,g.attributes[a]);h.setIndex(out);m.geometry=h;m.castShadow=m.receiveShadow=true}
    for(const k in HOLD){const H=HOLD[k],G=new THREE.Group(),gun=Kit.gun(k);gun.position.set(...H.at);G.add(gun);const P={};gun.children.forEach(c=>P[c.name]=c);G.userData={P,gun,H};G.visible=false;this.root.add(G);this.k[k]=G}
    this.gh={};for(const k in CLIPS){const G=Knife.make(k);G.visible=false;this.root.add(G);this.k[k]=G;
      // faint copies drawn a few thousandths of a second behind: motion blur for fast spins
      this.gh[k]=[];for(let i=0;i<GHOSTS;i++){const g=Knife.make(k,'me',i+1);g.visible=false;this.root.add(g);this.gh[k].push(g)}}
    // the streak a blade leaves
    const N=this.tn=20,g=new THREE.BufferGeometry(),al=new Float32Array(N*2*4),id=[];for(let i=0;i<N;i++)for(let j=0;j<2;j++)al.set([1.5,1.44,1.32,j?(1-i/(N-1))**1.6*.4:0],(i*2+j)*4);for(let i=0;i<N-1;i++)id.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('color',new THREE.BufferAttribute(al,4));g.setIndex(id);this.tr=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending}));this.tr.frustumCulled=false;this.tr.visible=false;this.root.add(this.tr)}
  // torso once per weapon, arms every frame
  stance(){const long=this.cur&&!this.kn&&GUNS[this.name].c!=='pistol',f=eul(0,PI,0),o={L:{},R:{}};this.root.quaternion.identity();this.root.updateMatrixWorld(true);o.pel=new V3(0,-.72,.1);o.qp=f.clone();o.qc=this.qc=f.clone().multiply(eul(.1,long?-.6:this.kn?.1:0,0));o.qh=f.clone();o.eye=new V3(0,.01,-.09);
    for(const s of'LR'){o[s].hand=new V3(s==='R'?.2:-.2,-.4,-.3);o[s].elbow=new V3(s==='R'?.8:-.55,-1,.2)}this.rig.pose(o)}
  // two moves of each kind; never the same one three times running
  pick(a){this.li=this.li===undefined?0:Math.random()<.68?1-this.li:this.li;return a[this.li]}
  show(k){for(const n in this.k)this.k[n].visible=n===k;for(const n in this.gh)for(const g of this.gh[n]){g.visible=false;g.removeFromParent()}this.cur=this.k[k];this.name=k;this.kn=CLIPS[k]||null;this.stance();this.shT=0;this.lookT=9;this.tr.visible=false;this.kb=0;this.heat=0;if(this.kn){this.clip=null;this.ot=9;this.play(this.pick(this.kn.draw),0)}}
  // f: how quickly the old motion dies away. The hand keeps its speed and flows into the new move, so mashing keys never makes it jump
  play(c,f=.1){const p=this.p,o=this.o0,v=this.v0,n=this.n2;this.clip=c;this.ct=0;this.ei=0;if(!f){this.ot=9;return}
    sample(c,0,n);let s=0;for(let j=3;j<7;j++)s+=p[j]*n[j];s=s<0?-1:1;for(let j=0;j<PN;j++){const q=j>2&&j<7?p[j]*s:p[j];o[j]=ANG.includes(j)?wrap(q-n[j]):q-n[j];v[j]=clamp(this.pv[j]*(j>2&&j<7?s:1),-40,40)*.6}this.ot=0;this.ow=4.2/f}
  attack(k){if(this.kn)this.play(k>2?this.kn.stab:this.kn.cuts[k],.1)}
  look(){if(this.kn){if(this.kn.look.includes(this.clip)&&this.ct<this.clip.d*.22)return;this.play(this.pick(this.kn.look),.22)}else if(this.lookT>2.6){this.lookT=0;this.twirl=GUNS[this.name].c==='pistol'&&Math.random()<.5}}
  get busy(){return this.kn?this.clip&&!this.kn.look.includes(this.clip):this.lookT<2.6}
  landed(v){this.jy.v-=clamp(v*.09,0,.75)}
  fire(){const c=GUNS[this.name].c;this.kb=1;this.kr=Math.random()-.5;this.lookT=9;this.heat=Math.min(1.6,this.heat+(c==='sniper'?1:.14));this.kz.v+=c==='sniper'?1.5:c==='pistol'?(this.name==='deagle'?1.35:.85):c==='smg'?.38:.55}
  update(a,dt,mx,my,k=1){const want=a.kn?a.kk:a.g;if(this.name!==want)this.show(want);const G=this.cur;this.t+=dt;this.shT+=dt;this.heat=Math.max(0,this.heat-dt*.55);this.root.quaternion.identity();
    // everything that makes the weapon feel carried: mouse drag, strafe lean, run bob, jump and landing
    const sx=this.sx.to(clamp(-mx*.00024,-.034,.034),dt),sy=this.sy.to(clamp(my*.00024,-.03,.03),dt),c=Math.cos(a.yaw),s=Math.sin(a.yaw),lat=a.v.x*c-a.v.z*s,fwd=-a.v.x*s-a.v.z*c,ln=this.ln.to(clamp(lat/6,-1,1),dt),fb=this.fb.to(clamp(fwd/6,-1,1),dt),jy=this.jy.to(a.ground?0:clamp(-a.v.y*.0045,-.03,.035),dt);
    this.bw+=((a.ground?clamp(a.speed/5.5,0,1):0)-this.bw)*(1-Math.exp(-dt*9));const ph=lerp(a.pstep,a.step,k)*PI/1.85,b=this.bw*(+S.cm?1:.25),cr=ease(a.cr),bx=Math.sin(ph)*b,by=Math.cos(ph*2)*b,br=Math.sin(this.t*1.5);
    if(this.kn)this.knife(a,dt,G,{sx,sy,ln,fb,jy,bx,by,br,cr});else this.gun(a,dt,G,{sx,sy,ln,fb,jy,bx,by,br,cr})}
  gun(a,dt,G,w){const{P,gun,H}=G.userData,T=this.tr,c0=a.G.c,ps=c0==='pistol',sn=c0==='sniper';T.visible=false;this.lookT+=dt;this.kb*=Math.exp(-dt*(sn?5:15));const kz=this.kz.to(0,dt),k=this.kb;
    let x=w.sx+w.bx*.0065-w.ln*.007,y=w.sy-w.by*.0042+w.br*.0012+w.jy-w.cr*.006,z=k*(ps||sn?.03:.018)+kz*.6+w.fb*.012,rx=k*(ps?this.name==='deagle'?.2:.11:sn?.09:.012)-w.sy*.9+w.jy*1.4,ry=w.sx*1.3+w.bx*.006+this.kr*k*.012,rz=w.sx*1.5+this.kr*k*.03-w.ln*.055+w.bx*.012;
    // bring the weapon up with a little overshoot
    const du=clamp(this.shT/.5,0,1);if(du<1){const q=1-du,o=q*q*q*(1-du*2.2);y-=o*.24;rx-=o*.8;rz+=o*.35;x+=o*.03}
    let mL=0;const Lo=[0,0,0],Ro=[0,0,0];let spin=0,free=0;for(const n in P){P[n].position.copy(P[n].userData.home);P[n].visible=true}
    if(this.lookT<2.6&&a.relT<=0){const t=this.lookT;
      if(this.twirl){// spin it round the trigger finger, stop dead, show the side
        const u=ease(t/1.05);spin=-TAU*3*u;free=ease(t/.12)*(1-ease((t-.98)/.12));const i=ease(t/.25)*(1-ease((t-2.2)/.4)),j=ease((t-1.12)/.3)*(1-ease((t-2.15)/.4));y+=i*.035;x-=i*.045;rz+=j*.75;ry+=j*.55;rx+=j*.12+Math.sin(clamp((t-1.02)/.22,0,1)*PI)*.12;Lo[0]-=i*.09;Lo[1]-=i*.16;Lo[2]+=i*.06}
      else{const i=ease(t/.4)*(1-ease((t-2.15)/.45)),j=ease((t-1.1)/.45)*(1-ease((t-2.1)/.4));ry+=i*.62-j*.95;rz+=i*.42-j*1.05;rx+=i*.16-j*.05;x-=i*.07;y+=i*.02}}
    if(a.relT>0){const u=1-a.relT/a.G.rel,E=(p,q)=>ease((u-p)/(q-p)),tl=E(0,.16)*(1-E(.8,1));{const p9=this.name==='p90';rx+=tl*(ps?.3:p9?.22:.4);rz+=tl*(p9?.3:sn?.3:ps?-.5:-.62);y+=tl*(ps?.03:p9?.0:sn?.01:.075);x-=tl*(ps?.03:.045)}
      if(P.mag){const out=E(.14,.34),back=E(.42,.64),d=out-back,o=H.out;P.mag.position.x+=d*o[0];P.mag.position.y+=d*o[1];P.mag.position.z+=d*o[2];P.mag.visible=!(u>.35&&u<.41);const m=mL=E(0,.13)*(1-E(.66,.78));
        for(let i=0;i<3;i++)Lo[i]=(H.ML[i]-H.L[i])*m+d*o[i];const tap=Math.sin(clamp((u-.6)/.1,0,1)*PI);y+=tap*.008;rx+=tap*.03;
        if(u>.66){const c=Math.sin(clamp((u-.74)/.13,0,1)*PI);z+=c*.012;rx-=c*.03;if(H.CH){const m2=E(.67,.75)*(1-E(.87,.96));for(let i=0;i<3;i++)Lo[i]=lerp(Lo[i],H.CH[i]-H.L[i],m2);Lo[2]+=c*.045}else if(!ps){Ro[0]=c*.03;Ro[1]=c*.05;Ro[2]=-c*.09+c*c*.03}if(P.slide)P.slide.position.z+=u<.8?.03:c*.03}else if(P.slide&&a.ammo===0)P.slide.position.z+=.03}
      else{const c=clamp((u-.14)/.7,0,.999)*5%1,o=tl;P.slide.position.z+=o*.085;if(P.b2)P.b2.position.z+=o*.085;const on=E(.08,.16)*(1-E(.82,.9)),pu=Math.sin(c*PI);Ro[1]=on*(.075-pu*.05);Ro[2]=-.13*on;rx-=on*pu*.02}}
    else if(H.B&&a.gapT>0&&a.since>.22&&a.since<a.G.gap){const u=clamp((a.since-.22)/(a.G.gap-.32),0,1),lift=ease(Math.min(u,1-u)*5),pull=ease((u-.18)/.24)*(1-ease((u-.52)/.24));P.slide.position.z+=pull*.09;if(P.b2)P.b2.position.z+=pull*.09;for(let i=0;i<3;i++)Ro[i]=H.B[i]*lift;Ro[2]+=pull*.09;rz+=lift*.12;rx+=lift*.05+pull*.02;y-=lift*.012;z+=pull*.012}
    else if(P.slide&&ps){P.slide.position.z+=(a.since<.07?Math.sin(clamp(a.since/.07,0,1)*PI*.5+PI*.5):0)*.032;if(a.ammo===0)P.slide.position.z=P.slide.userData.home.z+.03}
    if(H.r){rx+=H.r[0];ry+=H.r[1];rz+=H.r[2]}const at=H.at,lx=ps?.02:.032,ly=ps?.02:.034;G.rotation.set(rx,ry,rz,'YXZ');_a.set(...at);_b.copy(_a).applyEuler(G.rotation);G.position.set(at[0]-_b.x+x+lx,at[1]-_b.y+y-ly,at[2]-_b.z+z);G.updateMatrix();gun.rotation.x=spin;
    const d=v=>new V3(...v).applyQuaternion(G.quaternion).normalize(),pt=(v,o)=>new V3(v[0]+o[0]+at[0],v[1]+o[1]+at[1],v[2]+o[2]+at[2]).applyMatrix4(G.matrix);
    this.arms({hand:pt(H.R,Ro),gF:d(H.Rf),gA:d(H.Ra),trig:1,fc:free>.01?[lerp(.45,.9,free),lerp(1,.2,free),lerp(1,.15,free),lerp(1,.2,free),lerp(1,.4,free)]:null,elbow:new V3(.8,-1,.2)},{hand:pt(H.L,Lo),gF:d(mL&&H.MLf?H.Lf.map((v,i)=>lerp(v,H.MLf[i],mL)):H.Lf),gA:d(mL&&H.MLa?H.La.map((v,i)=>lerp(v,H.MLa[i],mL)):H.La),elbow:new V3(-.55,-1,.1)})}
  arms(R,L){this.root.updateMatrixWorld(true);this.rig.arm('R',R,this.qc);this.rig.arm('L',L,this.qc)}
  // puts a knife where a pose says: turned about its own balance point, then moved off the hand if it is in the air
  place(G,p,P,Q){const u=G.userData,e=p[17],r=p[18];Knife.set(G,p);_q.setFromAxisAngle(_X,e).multiply(_r.setFromAxisAngle(_Y,r));_a.copy(u.at.position);_b.copy(_a).applyQuaternion(_q);const K=KAT[this.name];
    G.position.set(K[0]+p[14]+_a.x-_b.x,K[1]+p[15]+_a.y-_b.y,K[2]+p[16]+_a.z-_b.z).applyQuaternion(Q).add(P);G.quaternion.copy(Q).multiply(_q)}
  knife(a,dt,G,w){const C=this.kn,p=this.p,n=this.n,m2=this.n2;let c=this.clip;
    if(this.stop>0){this.stop-=dt;dt*=.06}
    if(c){this.ct+=dt;while(c.ev&&this.ei<c.ev.length&&this.ct>=c.ev[this.ei][0])SFX.knife(c.ev[this.ei++][1]);sample(c,this.ct,n);
      // fingers follow one after another instead of closing as a block
      sample(c,this.ct-.018,m2);n[10]=m2[10];sample(c,this.ct-.034,m2);n[11]=m2[11];sample(c,this.ct-.05,m2);n[12]=m2[12];
      if(this.ct>=c.d){this.clip=c=null;n.set(C.idle)}}else n.set(C.idle);
    this.pp.set(p);p.set(n);this.ot+=dt;let bl=0;
    if(this.ot<.6){const W=this.ow,t=this.ot,e=Math.exp(-W*t),o=this.o0,v=this.v0;bl=1;for(let j=0;j<PN;j++){this.n2[j]=(o[j]+(v[j]+W*o[j])*t)*e;p[j]+=this.n2[j]}const l=Math.hypot(p[3],p[4],p[5],p[6])||1;for(let j=3;j<7;j++)p[j]/=l}
    if(dt>1e-5)for(let j=0;j<PN;j++){const d=p[j]-this.pp[j];this.pv[j]=(ANG.includes(j)?wrap(d):d)/dt}
    // while the knife turns fast the fingers roll with it
    const rate=Math.max(Math.abs(this.pv[7]),Math.abs(this.pv[17])),rl=clamp((rate-6)/16,0,1)*.22,ph=p[7]+p[17],loose=clamp(1.1-p[10],0,1);
    // the carried motion fades while a swing is in charge
    const act=c&&c.cut?clamp(1-Math.abs(this.ct-.12)/.3,0,1):0,m=1-act*.75;_o.set(w.sx*1.15+(w.bx*.02-w.ln*.014)*m,w.sy-w.by*.0085*m+w.br*.0016+w.jy*1.3-w.cr*.01,(w.fb*.02+Math.cos(this.t*1.1)*.001)*m-w.bx*.012*m);
    const qa=eul(w.jy*2.2-w.sy*1.4-w.by*.018*m,w.sx*2+w.bx*.05*m,w.sx*2.2-w.ln*.13*m+w.br*.008),off=_o;
    const put=(p,P,Q)=>{Q.set(p[3],p[4],p[5],p[6]).normalize().premultiply(qa);P.set(p[0],p[1],p[2]).add(off)},P=_p,Q=_h;put(p,P,Q);this.place(G,p,P,Q);
    const x=(X,Y,Z)=>new V3(X,Y,Z).applyQuaternion(Q),fc=[p[9]+Math.sin(ph)*rl*loose,p[10]+Math.sin(ph-.7)*rl*loose,p[11]+Math.sin(ph-1.4)*rl*loose,p[12]+Math.sin(ph-2.1)*rl*loose,p[13]+Math.cos(ph)*rl*.6*loose];
    // the free hand drifts after the other one, balances the swing and pumps while running
    const hx=this.hx.to(p[19]-(p[0]-.13)*.12,dt),hy=this.hy.to(p[20]+(p[1]+.12)*.16,dt),hz=this.hz.to(p[21],dt),lf=clamp(Math.hypot(this.hx.v,this.hy.v,this.hz.v)*.5,0,.25);
    this.arms({hand:P.clone(),gF:x(0,0,-1),gA:x(0,-1,0),fc,elbow:new V3(.9,-1,.35)},{hand:new V3(-.23+hx-Math.max(0,-w.ln)*.01-w.bx*.014+w.sx*.6,-.31+hy+w.jy*1.6+w.by*.007+w.sy+w.br*.002,-.34+hz+w.bx*.05),gF:new V3(.35+hx*2,.25+hy*3,-.9).normalize(),gA:new V3(.25,-.95,-.15+hx).normalize(),fc:[.82-lf+w.br*.02,.92-lf*.8+w.br*.03,1-lf*.5+w.br*.02,1.02-lf*.3,.95-lf],elbow:new V3(-.7,-1,.2)});
    // blur
    const gh=this.gh[this.name],fast=c&&dt>0?clamp((rate-9)/12,0,1):0;for(let i=0;i<GHOSTS;i++){const g=gh[i];g.visible=fast>.02&&+S.q>0;if(!g.visible){if(g.parent)this.root.remove(g);continue}if(!g.parent)this.root.add(g);const q=this.gq||(this.gq=new Float32Array(PN));sample(c,Math.max(0,this.ct-(i+1)*.0024),q);if(bl){for(let j=0;j<PN;j++)q[j]+=p[j]-n[j]}put(q,_p2,_q2);this.place(g,q,_p2,_q2);const mm=Knife.mc['me'+(i+1)],op=fast*.3*(1-i/(GHOSTS+.5));for(const k in mm)mm[k].opacity=op}
    // streak: the same swing, sampled a few moments back
    const T=this.tr,cu=c&&c.cut;T.visible=!!cu&&this.ct>cu[0]&&this.ct<cu[1]+.07;if(T.visible){const A=T.geometry.attributes.position,q=this.gq||(this.gq=new Float32Array(PN)),U=G.userData,K=KAT[this.name],pv=U.at.position,lead=Math.min(this.ct,cu[1]);for(let i=0;i<this.tn;i++){const t=Math.max(cu[0],lead-i*.0042*(1-clamp((this.ct-cu[1])/.07,0,1)));sample(c,t,q);put(q,_p2,_q2);for(let j=0;j<2;j++){const e=j?U.tip:U.base;_a.set(0,e[1],-e[0]).applyAxisAngle(_X,q[7]).add(pv);_a.x+=K[0];_a.y+=K[1];_a.z+=K[2];_a.applyQuaternion(_q2).add(_p2);A.setXYZ(i*2+j,_a.x,_a.y,_a.z)}}A.needsUpdate=true}}
  muzzle(o=new V3()){const G=this.cur;G.updateWorldMatrix(true,true);return G.userData.gun?G.userData.gun.localToWorld(o.set(...G.userData.H.muzzle)):o.set(0,0,0)}
  port(){const G=this.cur;G.updateWorldMatrix(true,true);return G.userData.gun.localToWorld(new V3(...G.userData.H.port))}
}
const _X=new V3(1,0,0),_Y=new V3(0,1,0),_a=new V3(),_b=new V3(),_o=new V3(),_p=new V3(),_p2=new V3(),_q=new Q4(),_r=new Q4(),_h=new Q4(),_q2=new Q4();
