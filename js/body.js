// The soldier, the guns and the first-person hands. Joints are solved every frame so both hands stay on the gun and feet stay planted.
const qF=(d,u)=>{const z=d.clone().normalize(),x=new V3().crossVectors(u,z).normalize(),y=new V3().crossVectors(z,x);return new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))};
const eul=(x,y,z,o='YXZ')=>new Q4().setFromEuler(new THREE.Euler(x,y,z,o));
// grips in gun space: right, up, towards the shooter
const HOLD={
 rifle:{R:[.012,-.046,.036],Rf:[.05,.1,-1],Ra:[0,-1,-.12],L:[.012,-.024,-.225],Lf:[.72,.25,-.62],La:[.66,.1,.75],muzzle:[0,.022,-.61],port:[.02,.045,-.07],at:[.082,-.128,-.27],body:[.06,-.115,-.27]},
 pistol:{R:[.012,-.012,.03],Rf:[.02,.02,-1],Ra:[0,-1,-.12],L:[-.024,-.03,.012],Lf:[.5,.1,-.86],La:[-.05,-1,-.1],muzzle:[0,.06,-.175],port:[.012,.075,-.04],at:[.07,-.12,-.37],body:[.0,-.075,-.44]},
 bolt:{R:[.012,-.012,.355],Rf:[.05,-.1,-1],Ra:[0,-1,-.4],L:[.012,-.032,.0],Lf:[.72,.25,-.62],La:[.66,.1,.75],muzzle:[0,.027,-.6],port:[.02,.05,.2],at:[.08,-.118,-.5],body:[.065,-.1,-.5]}};
const Kit={
 async load(){
  const wood=await pbr('rosewood_veneer1',true,{color:new THREE.Color(1.05,1.12,.86)});const S=(c,m,r)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});const rn=(await tex('hangar_concrete_floor_a',false,true));
  const mm={steel:S('#8b8f93',.85,.36),dark:S('#5a5d61',.75,.42),mag:S('#6c7075',.75,.38),sight:S('#0d0e0f',.4,.6),wood};mm.steel.roughnessMap=mm.dark.roughnessMap=mm.mag.roughnessMap=rn;for(const k of['steel','dark','mag'])mm[k].roughness*=1.5;
  const flat=(g,f)=>{g.updateMatrixWorld(true);const o={};g.traverse(m=>{if(!m.isMesh)return;const h=m.geometry.clone().applyMatrix4(m.matrixWorld);h.rotateY(Math.PI/2);const nm=m.material.name,k=new THREE.Mesh(h,f(nm));k.castShadow=k.receiveShadow=true;let n=m.name,p=m.parent;if(p&&p!==g)n=p.name;(o[n]=o[n]||new THREE.Group()).add(k)});return o};
  const R=flat((await glb('rifle.glb')).scene,n=>mm[n]||mm.steel),pm=await pbr('pistol'),P=flat((await glb('service_pistol.glb')).scene,()=>pm),bm=await pbr('bolt'),bx=await pbr('boltx'),gl=new THREE.MeshPhysicalMaterial({color:'#0a1418',metalness:.9,roughness:.08}),B=flat((await glb('bolt_action_rifle_7_62.glb')).scene,n=>n.includes('glass')?gl:n.includes('acces')?bx:bm);
  this.src={R,P,B};
  const mk=(l)=>{const g=new THREE.Group();for(const[n,o,p]of l){const q=new THREE.Group();q.name=n;if(p)q.position.set(...p);q.add(o);q.userData.home=q.position.clone();g.add(q)}return g};
  const rb=[];for(const k in R)rb.push([k,R[k],k==='mag'?[0,.012,.002]:null]);
  this.guns={rifle:mk(rb),
   pistol:mk([['frame',P.service_pistol_pistol_a],['slide',P.service_pistol_slide_a],['ham',P.service_pistol_hammer_a],['trig',P.service_pistol_trigger_a],['mag',P.service_pistol_magazine_loaded,MAGP]]),
   bolt:mk([['frame',B.bolt_action_rifle_7_62],['slide',B.bolt_action_rifle_7_62_bolt_a],['b2',B.bolt_action_rifle_7_62_bolt_b],['scope',B.bolt_action_rifle_7_62_scope],['trig',B.bolt_action_rifle_7_62_trigger],['wrap',B.bolt_action_rifle_7_62_wrap]])};
  this.sol=await glb('soldier.glb');
  const mt=async(n,o={})=>new THREE.MeshStandardMaterial({map:await tex('sol_'+n+'_d',true),normalMap:ASSETS['sol_'+n+'_n']?await tex('sol_'+n+'_n',false):null,roughness:.88,...o});
  this.sm={body:await mt('body'),head:await mt('head',{roughness:.62}),helmet:await mt('helmet'),equipment:await mt('equip')}},
 gun(k){return this.guns[k]?this.guns[k].clone():Knife.make(k)}};
const MAGP=[0,-.002,-.079];
const LIMBS=['UpperArm','Forearm','Hand','Thigh','Calf','Foot'];
class Soldier{
  // own: this one is only used to shape the first-person arms
  constructor(own){const g=this.g=THREE.SkeletonClone?THREE.SkeletonClone(Kit.sol.scene):cloneSkin(Kit.sol.scene),root=this.root=new THREE.Group();root.add(g);g.scale.multiplyScalar(.985);g.updateMatrixWorld(true);
    this.col={value:new THREE.Color(S.enemy)};this.glow={value:0};this.mats=[];
    const M={};for(const k in Kit.sm){const m=M[k]=Kit.sm[k].clone();if(!own)this.paint(m,k);this.mats.push(m)}
    const B=this.B={};g.traverse(o=>{if(o.isBone)B[o.name.replace(/^Bip01_?/,'')]=o;if(o.isMesh){this.mesh=this.mesh||[];this.mesh.push(o);o.material=M[o.material.name.replace('sm005_','')]||M.body;o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});
    const rq=this.rq={},rp=this.rp={};for(const k in B){rq[k]=B[k].getWorldQuaternion(new Q4());rp[k]=B[k].getWorldPosition(new V3())}
    const lim=s=>{const p=n=>rp[s+'_'+n],mk=(a,b,c)=>{const d1=b.clone().sub(a),d2=c.clone().sub(b),l1=d1.length(),l2=d2.length();d1.normalize();d2.normalize();const n=new V3().crossVectors(d1,d2).normalize();return{l1,l2,q1:qF(d1,n).invert(),q2:qF(d2,n).invert()}};
      const f1=p('Finger1'),f4=p('Finger4'),mid=f1.clone().add(f4).multiplyScalar(.5).sub(p('Hand'));return{arm:mk(p('UpperArm'),p('Forearm'),p('Hand')),leg:mk(p('Thigh'),p('Calf'),p('Foot')),hq:qF(mid,f4.clone().sub(f1)).invert(),ac:f4.clone().sub(f1).normalize(),grip:mid.length()}};
    this.LM={L:lim('L'),R:lim('R')};this.hipY=rp.Pelvis.y;this.ankY=rp.L_Foot.y;this.ph=0;this.lean=new V3();this.t=Math.random()*9;this.gun=new THREE.Group();root.add(this.gun);this.caps=[];this.fall=null;this.kick=0;this.gs={}}
  // camouflage takes the enemy colour, plus a bright edge so the outline always reads against the wall
  paint(m,k){const T=k==='head'?0:k==='body'?.5:.8;m.onBeforeCompile=s=>{s.uniforms.eC=this.col;s.uniforms.eG=this.glow;s.fragmentShader='uniform vec3 eC;uniform float eG;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     {float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb*.8,eC*(l*2.1+.02),${T.toFixed(2)});}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     {float f=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.6);totalEmissiveRadiance+=eC*(f*.5+eG);}`)};m.customProgramCacheKey=()=>'en'+k}
  set(n,q){const b=this.B[n];if(!b)return;const t=b.parent.getWorldQuaternion(new Q4());b.quaternion.copy(t.invert()).multiply(q);b.updateMatrixWorld(true)}
  wp(n){return this.B[n].getWorldPosition(new V3())}
  limb(s,kind,T,pole){const l=this.LM[s][kind],n=kind==='arm'?['UpperArm','Forearm']:['Thigh','Calf'],A=this.wp(s+'_'+n[0]),d=T.clone().sub(A);let L=Math.min(d.length(),(l.l1+l.l2)*.997);d.normalize();const c=clamp((l.l1*l.l1+L*L-l.l2*l.l2)/(2*l.l1*L),-1,1),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),mid=A.clone().addScaledVector(d,l.l1*c).addScaledVector(p,l.l1*Math.sqrt(1-c*c)),end=A.clone().addScaledVector(d,L),a=mid.clone().sub(A).normalize(),b=end.sub(mid).normalize(),h=new V3().crossVectors(a,b).normalize();
    const q2=qF(b,h).multiply(l.q2);this.set(s+'_'+n[0],qF(a,h).multiply(l.q1).multiply(this.rq[s+'_'+n[0]]));this.set(s+'_'+n[1],q2.clone().multiply(this.rq[s+'_'+n[1]]));return q2}
  pose(o){const{B,rq,LM}=this,p=B.Pelvis;this.root.updateMatrixWorld(true);p.position.copy(p.parent.worldToLocal(o.pel.clone()));this.set('Pelvis',o.qp.clone().multiply(rq.Pelvis));
    this.set('Spine',o.qp.clone().slerp(o.qc,.25).multiply(rq.Spine));this.set('Spine1',o.qp.clone().slerp(o.qc,.62).multiply(rq.Spine1));this.set('Spine2',o.qc.clone().multiply(rq.Spine2));
    this.set('Neck',o.qc.clone().slerp(o.qh,.55).multiply(rq.Neck));this.set('Head',o.qh.clone().multiply(rq.Head));
    if(o.eye){const e=this.wp('Head').add(new V3(0,.085,.1).applyQuaternion(o.qh)),d=o.eye.clone().sub(e);p.position.copy(p.parent.worldToLocal(o.pel.clone().add(d)));p.updateMatrixWorld(true)}
    for(const s of'LR'){const h=o[s];this.arm(s,h,o.qc);if(h.foot){const cq=this.limb(s,'leg',h.foot,h.knee);this.set(s+'_Foot',(h.footQ||cq).clone().multiply(this.rq[s+'_Foot']))}}}
  arm(s,h,qc){const{B,rq,LM}=this;this.set(s+'_Clavicle',(h.cl||qc).clone().multiply(rq[s+'_Clavicle']));let w=h.hand.clone();if(h.gF)w.addScaledVector(h.gF,-LM[s].grip*.9);const fq=this.limb(s,'arm',w,h.elbow),hq=h.gF?qF(h.gF,h.gA).multiply(LM[s].hq):fq;this.set(s+'_Hand',hq.clone().multiply(rq[s+'_Hand']));
      const fc=h.fc,cu=h.gF?h.curl||1:.35,sg=s==='L'?1:-1;for(let f=1;f<5;f++)for(const[j,a]of[['',.62],['1',1.35],['2',1.9]]){const k=fc?fc[f-1]:f===1&&h.trig?.45:1,n=s+'_Finger'+f+j;if(B[n])this.set(n,hq.clone().multiply(new Q4().setFromAxisAngle(LM[s].ac,sg*a*cu*k)).multiply(rq[n]))}
      if(h.gF)for(const[j,a]of s==='R'?[['0',-.5],['01',-.1],['02',.15]]:[['0',.9],['01',.7],['02',.8]]){const n=s+'_Finger'+j;if(B[n])this.set(n,hq.clone().multiply(new Q4().setFromAxisAngle(LM[s].ac,sg*a*(fc?fc[4]:1))).multiply(rq[n]))}}
  setGun(k){if(this.gk===k)return;this.gk=k;this.gun.clear();this.gm=Kit.gun(k);this.gun.add(this.gm);if(!HOLD[k])this.gm.scale.setScalar(1.2);this.gm.traverse(m=>{if(m.isMesh)m.castShadow=true});this.muz=new V3(...(HOLD[k]?HOLD[k].muzzle:[0,.1,0]));this.swT=.22}
  hold(o,k,eye,q,dy=0){const H=HOLD[k],w=v=>new V3(...v).applyQuaternion(q),g=eye.clone().add(w([H.body[0],H.body[1],H.body[2]+dy]));this.gun.position.copy(this.root.worldToLocal(g.clone()));this.gun.quaternion.copy(q);
    o.R.hand=g.clone().add(w(H.R));o.R.gF=w(H.Rf).normalize();o.R.gA=w(H.Ra).normalize();o.R.trig=1;o.L.hand=g.clone().add(w(H.L));o.L.gF=w(H.Lf).normalize();o.L.gA=w(H.La).normalize()}
  // knife in the right hand, left arm free: arms pump with the legs, a swing takes over the right one
  holdK(o,a,eye,fw,rt,up,m,v){const sw=Math.sin(this.ph*TAU)*m*Math.min(1,v/5),sl=this.sl||0,u=clamp(this.slT/(sl>2?.55:.36),0,1),on=u<1?Math.sin(Math.min(1,u*1.6)*PI)**.7*(u<.625?1:0):0,mix=this.slm=lerp(this.slm||0,u<.6?1:0,.35),C=(x,y,z)=>eye.clone().addScaledVector(rt,x).addScaledVector(up,y+Math.sin(a.pitch)*.25*mix).addScaledVector(fw,z);
    const w=clamp(u*2.2,0,1),e=w*w*(3-2*w),A=C(.25,-.44-this.swT*1.2,.3+sw*.2),B=sl===3?C(.12,-.24,.24+Math.sin(w*PI)*.26):sl===2?C(lerp(.3,-.05,e),lerp(.15,-.45,e),.32+Math.sin(e*PI)*.22):C(lerp(.42,-.32,sl===1?1-e:e),-.2,.28+Math.sin(e*PI)*.3);
    const g=A.lerp(B,mix),U=up.clone().addScaledVector(fw,.35+mix*.9).addScaledVector(rt,-.25),F=fw.clone().addScaledVector(rt,-.35-mix*.5).addScaledVector(up,-.1),q=Knife.q(U.toArray(),F.toArray()),x=v=>new V3(...v).applyQuaternion(q);
    this.gun.position.copy(this.root.worldToLocal(g.clone().add(x(KAT[this.gk]))));this.gun.quaternion.copy(q);o.R.hand=g;o.R.gF=x([0,0,-1]);o.R.gA=x([0,-1,0]);
    o.L.hand=C(-.27,-.5,.26-sw*.22-mix*.12);o.L.gF=fw.clone().addScaledVector(rt,.4);o.L.gF.normalize();o.L.gA=up.clone().multiplyScalar(-1).addScaledVector(fw,-.1)}
  slash(k){this.sl=k;this.slT=0}
  // a: position, speed, angles, crouch
  walk(a,dt){this.setGun(a.kn?a.kk||'fly':a.g);this.swT=Math.max(0,(this.swT||0)-dt);this.slT=(this.slT||0)+dt;const st=this.gs,flip=eul(0,a.yaw+Math.PI,0),air=!a.ground;this.t+=dt;this.kick=Math.max(0,this.kick-dt*9);
    const lk=1-Math.exp(-dt*15);this.lean.x+=(a.v.x-this.lean.x)*lk;this.lean.z+=(a.v.z-this.lean.z)*lk;const sv=this.lean,v=Math.hypot(sv.x,sv.z);this.air=lerp(this.air||0,air?1:0,1-Math.exp(-dt*14));
    const cr=a.cr*a.cr*(3-2*a.cr),A=clamp(v*.1,0,.5)*(1-.35*cr),T=v>.25?4*A/v:1;this.ph=(this.ph+(v>.25?dt/T:0))%1;this.mv=lerp(this.mv||0,v>.25?1:0,Math.min(1,dt*12));
    const m=this.mv,up=new V3(0,1,0),fw=new V3(-Math.sin(a.yaw),0,-Math.cos(a.yaw)),rt=new V3(Math.cos(a.yaw),0,-Math.sin(a.yaw)),dir=v>.05?new V3(sv.x/v,0,sv.z/v):fw;
    const bob=m*Math.cos(this.ph*TAU*2)*.022*(v/5),br=Math.sin(this.t*1.6)*.004,P=new V3(a.p.x,a.p.y-(a.up||0),a.p.z),hy=lerp(.9,.5,cr)+bob-m*.035;
    const pel=P.clone().addScaledVector(up,hy).addScaledVector(fw,-.05-.12*cr),tilt=new V3(this.lean.x,0,this.lean.z).multiplyScalar(.02);
    const long=!a.kn&&a.g!=='pistol',bl=long?-.62:a.kn?.12:-.1,pt=a.pitch,twist=clamp(dir.dot(rt)*(dir.dot(fw)<-.1?-1:1),-1,1)*-.5*m;
    const qp=flip.clone().multiply(eul(.1+cr*.25,twist+bl*.45,0)),qc=flip.clone().multiply(eul(.2+cr*.12-pt*.55,bl,0)),qh=flip.clone().multiply(eul(-pt*.85+.04,0,long?-.1:0));
    const eye=P.clone().addScaledVector(up,lerp(1.6,1.16,cr)+bob*.6+br).addScaledVector(fw,.1).add(tilt),qa=eul(pt,a.yaw,0);
    const o={pel,qp,qc,qh,eye,L:{},R:{}};
    const gq=qa.clone(),rl=a.relT>0?Math.sin(clamp(a.relT/a.G.rel,0,1)*Math.PI):0;if(rl)gq.multiply(eul(rl*.35,rl*.3,-rl*.4));gq.multiply(eul(this.kick*.045-this.swT*2,0,0));if(a.kn)this.holdK(o,a,eye,fw,rt,up,m,v);else this.hold(o,a.g,eye,gq,this.kick*.035-this.swT*.9);
    if(rl>.25)o.L.hand.addScaledVector(up,-.16*rl);
    o.R.elbow=rt.clone().multiplyScalar(.75).addScaledVector(up,-1);o.L.elbow=rt.clone().multiplyScalar(-.35).addScaledVector(up,-1);
    for(const s of'LR'){const k=s==='R'?1:-1,ph=(this.ph+(k>0?0:.5))%1,sw=ph>=.5,u=sw?(ph-.5)*2:ph*2,off=sw?lerp(-A,A,u*u*(3-2*u)):lerp(A,-A,u);let lf=sw?Math.sin(u*Math.PI)*(.05+v*.028):0;
      const base=P.clone().addScaledVector(rt,k*(.13+cr*.05)).addScaledVector(fw,(k<0?.14:-.14)*(1-m)*(1+cr*.7)-.04);base.addScaledVector(dir,off*m);base.y+=this.ankY+lf*m;{const j=this.air;base.y+=(.16+(k>0?.12:0))*j;base.addScaledVector(fw,-.12*(k>0?1:-.3)*j)}
      o[s].foot=base;o[s].knee=fw.clone().addScaledVector(rt,k*(.22+cr*.25)+(1-m)*(k>0?.35:0));o[s].footQ=eul(0,a.yaw+Math.PI-k*.16*(1)-(1-m)*(k>0?.5:0),0).multiply(eul(sw?Math.sin(u*Math.PI)*.7*m:cr*(k>0?.55:0),0,0))}
    this.pose(o);this.mkCaps();if(this.gs.f)this.gs.f=0}
  mkCaps(){const J=n=>this.wp(n),c=[],q=this.B.Head.getWorldQuaternion(new Q4()).multiply(this.rq.Head.clone().invert()),h=J('Head'),hc=h.clone().add(new V3(0,.085,.02).applyQuaternion(q)),ht=h.clone().add(new V3(0,.135,.0).applyQuaternion(q)),pu=(p,a,b,r)=>c.push([p,a.x,a.y,a.z,b.x,b.y,b.z,r]);
    pu('head',hc,ht,.118);const s2=J('Spine2'),nk=J('Neck'),pl=J('Pelvis'),s1=J('Spine1');pu('chest',s2,nk.clone().lerp(s2,.25),.175);pu('belly',pl,s1,.165);
    for(const s of'LR'){pu('chest',J(s+'_UpperArm'),J(s+'_Forearm'),.062);pu('chest',J(s+'_Forearm'),J(s+'_Hand'),.052);pu('leg',J(s+'_Thigh'),J(s+'_Calf'),.092);pu('leg',J(s+'_Calf'),J(s+'_Foot'),.07)}this.caps=c;this.headAt=hc}
  // after the kill the body becomes a loose chain of joints
  die(vel,hit,part){const J={};for(const n of['Pelvis','Spine2','Neck','Head'])J[n]=this.wp(n);for(const s of'LR')for(const n of LIMBS)J[s+n]=this.wp(s+'_'+n);const f=this.fall={p:{},l:[],t:0,acc:0};this.caps=[];
    for(const k in J){const push=(k==='Head'||k==='Neck')&&part==='head'?3.4:part==='leg'&&/Thigh|Calf/.test(k)?2:/Spine2|Neck|Arm/.test(k)?2.1:.7;const v=vel.clone().multiplyScalar(.7).addScaledVector(hit,push).add(new V3((Math.random()-.5)*.5,.2,(Math.random()-.5)*.5));f.p[k]={a:J[k].clone(),o:J[k].clone().addScaledVector(v,-1/120)}}
    const c=(a,b,k=1,min=0)=>f.l.push([a,b,J[a].distanceTo(J[b]),k,min]);for(const s of'LR'){c(s+'UpperArm',s+'Forearm');c(s+'Forearm',s+'Hand');c(s+'Thigh',s+'Calf');c(s+'Calf',s+'Foot');c('Neck',s+'UpperArm');c('Spine2',s+'UpperArm');c('Pelvis',s+'Thigh');c('Spine2',s+'Thigh',.5);c(s+'Hand',s+'UpperArm',1,.2);c(s+'Foot',s+'Thigh',1,.42);c(s+'Calf','Spine2',1,.38)}
    c('LUpperArm','RUpperArm');c('LThigh','RThigh');c('Pelvis','Spine2');c('Spine2','Neck');c('Neck','Head');c('Pelvis','Neck',.7);c('Head','Spine2',.8);
    f.gp=this.gun.getWorldPosition(new V3());f.gv=vel.clone().multiplyScalar(.5).addScaledVector(hit,1.2);f.gv.y=1.2;f.gr=new THREE.Euler().setFromQuaternion(this.gun.quaternion,'YXZ')}
  drop(dt){const f=this.fall;f.t+=dt;f.acc+=Math.min(dt,.05);const P=f.p;if(f.t<4)while(f.acc>1/120){f.acc-=1/120;for(const k in P){const q=P[k],v=q.a.clone().sub(q.o);q.o.copy(q.a);q.a.add(v.multiplyScalar(.997));q.a.y-=13/14400}
      for(let i=0;i<7;i++){for(const[a,b,l,k,min]of f.l){const A=P[a].a,C=P[b].a,d=C.clone().sub(A),L=d.length()||1e-4;let t=l;if(min){if(L>min)continue;t=min}d.multiplyScalar((L-t)/L*.5*k);A.add(d);C.sub(d)}
        for(const k in P){const q=P[k],r=k==='Head'?.14:k==='Pelvis'||k==='Spine2'?.13:.07;for(const b of BOX){const a=b.a,e=b.b,x=q.a;if(x.x>a[0]-r&&x.x<e[0]+r&&x.y>a[1]-r&&x.y<e[1]+r&&x.z>a[2]-r&&x.z<e[2]+r){const w=[x.x-a[0]+r,e[0]+r-x.x,1e9,e[1]+r-x.y,x.z-a[2]+r,e[2]+r-x.z];let m=0;for(let i=1;i<6;i++)if(w[i]<w[m])m=i;if(m===0)x.x=a[0]-r;else if(m===1)x.x=e[0]+r;else if(m===3){x.y=e[1]+r;q.o.x+=(x.x-q.o.x)*.12;q.o.z+=(x.z-q.o.z)*.12;q.o.y=x.y}else if(m===4)x.z=a[2]-r;else x.z=e[2]+r}}}}}
    const J=k=>P[k].a,o={},lx=J('LThigh').clone().sub(J('RThigh')).normalize(),up=J('Spine2').clone().sub(J('Pelvis')).normalize(),sx=J('LUpperArm').clone().sub(J('RUpperArm')).normalize(),u2=J('Neck').clone().sub(J('Pelvis')).normalize();
    const fr=(l,u)=>{const z=new V3().crossVectors(l,u).normalize(),y=new V3().crossVectors(z,l);return new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(l,y,z))};
    o.pel=J('Pelvis').clone();o.qp=fr(lx,up);o.qc=fr(sx,u2);o.qh=fr(sx,J('Head').clone().sub(J('Neck')).normalize().lerp(u2,.5).normalize());
    for(const s of'LR')o[s]={hand:J(s+'Hand').clone(),elbow:J(s+'Forearm').clone().sub(J(s+'UpperArm')).normalize(),foot:J(s+'Foot').clone(),knee:J(s+'Calf').clone().sub(J(s+'Thigh')).normalize()};
    this.pose(o);f.gv.y-=13*dt;f.gp.addScaledVector(f.gv,dt);if(f.gp.y<.03){f.gp.y=.03;f.gv.set(0,0,0);f.gr.z=Math.PI/2;f.gr.x=0}else f.gr.z+=dt*4;this.gun.position.copy(f.gp);this.gun.quaternion.setFromEuler(f.gr)}
  revive(){this.fall=null;this.kick=0;this.ph=0}
}
function cloneSkin(src){const map=new Map(),c=src.clone(),w=(a,b)=>{map.set(a,b);a.children.forEach((k,i)=>w(k,b.children[i]))};w(src,c);src.traverse(o=>{if(!o.isSkinnedMesh)return;const n=map.get(o);n.skeleton=new THREE.Skeleton(o.skeleton.bones.map(b=>map.get(b)),o.skeleton.boneInverses);n.bindMatrix.copy(o.bindMatrix);n.bindMatrixInverse.copy(o.bindMatrixInverse)});return c}

// First-person arms: the same soldier, live, with everything but the arms left out. Hands are solved onto the weapon every frame.
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
class View{
  constructor(){this.root=new THREE.Group();this.k={};this.t=0;this.p=new Float32Array(14);this.from=new Float32Array(14);this.q=new Float32Array(14);this.fade=1;this.ct=0;this.stop=0;this.lookT=9;this.shT=9;this.kr=0;this.kb=0;this.bw=0;
    this.sx=new Spr(17,.62);this.sy=new Spr(17,.62);this.ln=new Spr(11,.6);this.fb=new Spr(11,.7);this.jy=new Spr(13,.55);this.kz=new Spr(34,.55)}
  build(){const r=this.rig=new Soldier(true);r.gun.visible=false;r.root.position.y=-1.62;this.root.add(r.root);
    for(const m of r.mesh){const g=m.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,n=g.attributes.position.count,ok=new Uint8Array(n),bn=m.skeleton.bones.map(b=>/Bip01_[LR]_(UpperArm|Forearm|Hand|Finger)/.test(b.name));
      for(let i=0;i<n;i++){let w=0;for(let j=0;j<4;j++)if(bn[si.getComponent(i,j)])w+=sw.getComponent(i,j);ok[i]=w>.55?1:0}
      const ix=g.index.array,out=[];for(let i=0;i<ix.length;i+=3)if(ok[ix[i]]&&ok[ix[i+1]]&&ok[ix[i+2]])out.push(ix[i],ix[i+1],ix[i+2]);m.visible=out.length>0;const h=new THREE.BufferGeometry();for(const a in g.attributes)h.setAttribute(a,g.attributes[a]);h.setIndex(out);m.geometry=h;m.castShadow=m.receiveShadow=false}
    for(const k in HOLD){const H=HOLD[k],G=new THREE.Group(),gun=Kit.gun(k);gun.position.set(...H.at);G.add(gun);const P={};gun.children.forEach(c=>P[c.name]=c);G.userData={P,gun,H};G.visible=false;this.root.add(G);this.k[k]=G}
    for(const k in CLIPS){const G=Knife.make(k);G.visible=false;this.root.add(G);this.k[k]=G}
    // the streak a blade leaves
    const N=this.tn=16,g=new THREE.BufferGeometry(),al=new Float32Array(N*2*4),id=[];for(let i=0;i<N;i++)for(let j=0;j<2;j++)al.set([1,.96,.88,j?(1-i/(N-1))**1.6*.5:0],(i*2+j)*4);for(let i=0;i<N-1;i++)id.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('color',new THREE.BufferAttribute(al,4));g.setIndex(id);this.tr=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending}));this.tr.frustumCulled=false;this.tr.visible=false;this.root.add(this.tr)}
  // torso once per weapon, arms every frame
  stance(){const long=this.cur&&this.name!=='pistol'&&!this.kn,f=eul(0,PI,0),o={L:{},R:{}};this.root.quaternion.identity();this.root.updateMatrixWorld(true);o.pel=new V3(0,-.72,.1);o.qp=f.clone();o.qc=this.qc=f.clone().multiply(eul(.1,long?-.6:this.kn?.1:0,0));o.qh=f.clone();o.eye=new V3(0,.01,-.09);
    for(const s of'LR'){o[s].hand=new V3(s==='R'?.2:-.2,-.4,-.3);o[s].elbow=new V3(s==='R'?.8:-.55,-1,.2)}this.rig.pose(o)}
  show(k){for(const n in this.k)this.k[n].visible=n===k;this.cur=this.k[k];this.name=k;this.kn=CLIPS[k]||null;this.stance();this.shT=0;this.lookT=9;this.tr.visible=false;this.kb=0;if(this.kn){this.clip=null;this.play(this.kn.draw,0)}}
  play(c,f=.07){this.from.set(this.p);this.fade=f?0:1;this.fd=f||1;this.clip=c;this.ct=0;this.ei=0}
  attack(k){if(this.kn)this.play(k>2?this.kn.stab:this.kn.cuts[k],.045)}
  look(){if(this.kn){if(this.clip!==this.kn.look)this.play(this.kn.look,.1)}else if(this.lookT>2.6)this.lookT=0}
  get busy(){return this.kn?this.clip&&this.clip!==this.kn.look:this.lookT<2.6}
  landed(v){this.jy.v-=clamp(v*.09,0,.75)}
  fire(){this.kb=1;this.kr=Math.random()-.5;this.lookT=9;this.kz.v+=this.name==='bolt'?1.5:this.name==='rifle'?.55:.9}
  frame(G,h){return new V3(...h).applyMatrix4(G.matrix)}
  update(a,dt,mx,my,k=1){const want=a.kn?a.kk:a.g;if(this.name!==want)this.show(want);const G=this.cur;this.t+=dt;this.shT+=dt;this.root.quaternion.identity();
    // everything that makes the weapon feel carried: mouse drag, strafe lean, run bob, jump and landing
    const sx=this.sx.to(clamp(-mx*.00024,-.034,.034),dt),sy=this.sy.to(clamp(my*.00024,-.03,.03),dt),c=Math.cos(a.yaw),s=Math.sin(a.yaw),lat=a.v.x*c-a.v.z*s,fwd=-a.v.x*s-a.v.z*c,ln=this.ln.to(clamp(lat/6,-1,1),dt),fb=this.fb.to(clamp(fwd/6,-1,1),dt),jy=this.jy.to(a.ground?0:clamp(-a.v.y*.0045,-.03,.035),dt);
    this.bw+=((a.ground?clamp(a.speed/5.5,0,1):0)-this.bw)*(1-Math.exp(-dt*9));const ph=lerp(a.pstep,a.step,k)*PI/1.85,b=this.bw,cr=ease(a.cr),bx=Math.sin(ph)*b,by=Math.cos(ph*2)*b,br=Math.sin(this.t*1.5);
    if(this.kn)this.knife(a,dt,G,{sx,sy,ln,fb,jy,bx,by,br,cr});else this.gun(a,dt,G,{sx,sy,ln,fb,jy,bx,by,br,cr})}
  gun(a,dt,G,w){const{P,gun,H}=G.userData,T=this.tr;T.visible=false;this.lookT+=dt;this.kb*=Math.exp(-dt*(a.G.scope?5:15));const kz=this.kz.to(0,dt),k=this.kb;
    let x=w.sx+w.bx*.0065-w.ln*.007,y=w.sy-w.by*.0042+w.br*.0012+w.jy-w.cr*.006,z=k*(a.g==='rifle'?.018:.03)+kz*.6+w.fb*.012,rx=k*(a.g==='rifle'?.012:.09)-w.sy*.9+w.jy*1.4,ry=w.sx*1.3+w.bx*.006,rz=w.sx*1.5+this.kr*k*.02-w.ln*.055+w.bx*.012;
    // bring the weapon up with a little overshoot
    const du=clamp(this.shT/.46,0,1);if(du<1){const q=1-du,o=q*q*q*(1-du*2.2);y-=o*.24;rx-=o*.8;rz+=o*.35;x+=o*.03}
    let Lo=[0,0,0],Ro=[0,0,0];for(const n in P){P[n].position.copy(P[n].userData.home);P[n].visible=true}
    if(this.lookT<2.6&&a.relT<=0){const t=this.lookT,i=ease(t/.4)*(1-ease((t-2.15)/.45)),j=ease((t-1.1)/.45)*(1-ease((t-2.1)/.4));ry+=i*.62-j*.95;rz+=i*.42-j*1.05;rx+=i*.16-j*.05;x-=i*.07;y+=i*.02;z-=i*.0}
    if(a.relT>0){const u=1-a.relT/a.G.rel,E=(p,q)=>ease((u-p)/(q-p)),tl=E(0,.16)*(1-E(.8,1));rx+=tl*.22;rz+=tl*.42;y-=tl*.02;x-=tl*.03;
      if(P.mag){const out=E(.14,.34),back=E(.42,.64),d=out-back;P.mag.position.x-=d*.05;P.mag.position.y-=d*.34;P.mag.position.z+=d*.06;P.mag.visible=!(u>.35&&u<.41);const m=a.g==='rifle'?E(0,.13)*(1-E(.68,.8)):tl;Lo=[-d*.05,-d*.34-m*(a.g==='rifle'?.075:.03),d*.06+m*(a.g==='rifle'?.14:.02)];
        const tap=Math.sin(clamp((u-.6)/.1,0,1)*PI);y+=tap*.008;rx+=tap*.03;if(u>.7){const c=Math.sin(clamp((u-.72)/.13,0,1)*PI);if(P.slide)P.slide.position.z+=c*.03;z+=c*.012;rx-=c*.03;if(a.g==='rifle')Ro=[c*.03,c*.05,-c*.09+c*c*.03]}}
      else{const c=clamp((u-.14)/.7,0,.999)*5%1,o=tl;P.slide.position.z+=o*.085;P.b2.position.z+=o*.085;const on=E(.08,.16)*(1-E(.82,.9)),pu=Math.sin(c*PI);Ro=[0,on*(.075-pu*.05),-.13*on];rx-=on*pu*.02}}
    else if(a.g==='bolt'&&a.gapT>0&&a.since>.22){const u=clamp((a.since-.22)/(a.G.gap-.32),0,1),lift=ease(Math.min(u,1-u)*5),pull=ease((u-.18)/.24)*(1-ease((u-.52)/.24));P.slide.position.z+=pull*.09;P.b2.position.z+=pull*.09;Ro=[.035*lift,.075*lift,-.12*lift+pull*.09];rz+=lift*.12;rx+=lift*.05+pull*.02;y-=lift*.012;z+=pull*.012}
    else if(P.slide&&a.g==='pistol'){P.slide.position.z+=(a.since<.06?1-a.since/.06:0)*.032;if(a.ammo===0)P.slide.position.z=P.slide.userData.home.z+.03}
    const pv=new V3(...H.at),ps=a.g==='pistol';G.rotation.set(rx,ry,rz,'YXZ');pv.sub(pv.clone().applyEuler(G.rotation));G.position.set(pv.x+x+(ps?.02:.032),pv.y+y-(ps?.02:.034),pv.z+z);G.updateMatrix();
    const at=new V3(...H.at),d=v=>new V3(...v).applyQuaternion(G.quaternion).normalize(),pt=(v,o)=>new V3(v[0]+o[0],v[1]+o[1],v[2]+o[2]).add(at).applyMatrix4(G.matrix);
    this.arms({hand:pt(H.R,Ro),gF:d(H.Rf),gA:d(H.Ra),trig:1,elbow:new V3(.8,-1,.2)},{hand:pt(H.L,Lo),gF:d(H.Lf),gA:d(H.La),elbow:new V3(-.55,-1,.1)})}
  arms(R,L){this.root.updateMatrixWorld(true);this.rig.arm('R',R,this.qc);this.rig.arm('L',L,this.qc)}
  knife(a,dt,G,w){const C=this.kn,p=this.p,n=this.q;let c=this.clip;
    if(this.stop>0){this.stop-=dt;dt*=.06}
    if(c){this.ct+=dt;while(c.ev&&this.ei<c.ev.length&&this.ct>=c.ev[this.ei][0])SFX.knife(c.ev[this.ei++][1]);sample(c,this.ct,n);if(this.ct>=c.d){this.clip=c=null;n.set(C.idle)}}else n.set(C.idle);
    if(this.fade<1){this.fade=Math.min(1,this.fade+dt/this.fd);const f=ease(this.fade),F=this.from;let s=0;for(let j=3;j<7;j++)s+=F[j]*n[j];s=s<0?-1:1;for(let j=0;j<14;j++){let q=F[j]*(j>2&&j<7?s:1);if(j===7||j===8)q=n[j]+wrap(q-n[j]);p[j]=lerp(q,n[j],f)}}else p.set(n);
    // the carried motion fades while a swing is in charge
    const act=c&&c.cut?clamp(1-Math.abs(this.ct-.12)/.3,0,1):0,m=1-act*.75,off=new V3(w.sx*1.15+(w.bx*.02-w.ln*.014)*m,w.sy-w.by*.0085*m+w.br*.0016+w.jy*1.3-w.cr*.01,(w.fb*.02+Math.cos(this.t*1.1)*.001)*m-w.bx*.012*m),qa=eul((w.jy*2.2-w.sy*1.4-w.by*.018*m),w.sx*2+w.bx*.05*m,w.sx*2.2-w.ln*.13*m+w.br*.008);
    const put=(p,P,Q)=>{Q.set(p[3],p[4],p[5],p[6]).normalize().premultiply(qa);P.set(p[0],p[1],p[2]).add(off)},P=new V3(),Q=new Q4(),K=new V3(...KAT[this.name]);put(p,P,Q);Knife.set(G,p);G.position.copy(K).applyQuaternion(Q).add(P);G.quaternion.copy(Q);
    const x=(X,Y,Z)=>new V3(X,Y,Z).applyQuaternion(Q),fc=[p[9],p[10],p[11],p[12],p[13]];
    // the free hand balances the swing and pumps while running
    const lx=act*.05+Math.max(0,-w.ln)*.01;this.arms({hand:P,gF:x(0,0,-1),gA:x(0,-1,0),fc,elbow:new V3(.9,-1,.35)},{hand:new V3(-.23-lx-w.bx*.014,-.245-act*.05+w.jy*1.6-Math.abs(w.bx)*.0+w.by*.007+w.sy,-.34+act*.08+w.bx*.05),gF:new V3(.35,.25,-.9).normalize(),gA:new V3(.25,-.95,-.15).normalize(),fc:[.9,.95,1,1,1],elbow:new V3(-.7,-1,.2)});
    // streak: the same swing, sampled a few moments back
    const T=this.tr,cu=c&&c.cut;T.visible=!!cu&&this.ct>cu[0]&&this.ct<cu[1]+.07;if(T.visible){const A=T.geometry.attributes.position,q=this.tq||(this.tq=new Float32Array(14)),U=G.userData,v=new V3(),pp=new V3(),qq=new Q4(),pv=new V3().copy(U.at.position),lead=Math.min(this.ct,cu[1]);for(let i=0;i<this.tn;i++){const t=Math.max(cu[0],lead-i*.0052*(1-clamp((this.ct-cu[1])/.07,0,1)));sample(c,t,q);put(q,pp,qq);for(let j=0;j<2;j++){const e=j?U.tip:U.base;v.set(0,e[1],-e[0]).applyAxisAngle(new V3(1,0,0),q[7]).add(pv).add(K).applyQuaternion(qq).add(pp);A.setXYZ(i*2+j,v.x,v.y,v.z)}}A.needsUpdate=true}}
  muzzle(){const G=this.cur;G.updateWorldMatrix(true,true);return G.userData.gun.localToWorld(new V3(...G.userData.H.muzzle))}
  port(){const G=this.cur;G.updateWorldMatrix(true,true);return G.userData.gun.localToWorld(new V3(...G.userData.H.port))}
}
