// The soldier, the guns and the first-person hands. Joints are solved every frame so both hands stay on the gun and feet stay planted.
const qF=(d,u)=>{const z=d.clone().normalize(),x=new V3().crossVectors(u,z).normalize(),y=new V3().crossVectors(z,x);return new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))};
const eul=(x,y,z,o='YXZ')=>new Q4().setFromEuler(new THREE.Euler(x,y,z,o));
// grips in gun space: right, up, towards the shooter. ML: left hand on the magazine, out: which way it leaves,
// at: where the gun sits on screen, fl: flash size. fc, th: left fingers and thumb closed to fit this handguard (work/lab/pw/ngun_grip.cjs measures the gap), MLc, MLth: the same on the magazine, MI: where it taps the magazine in an inspect, if not at ML
const RF=[.05,.1,-1],RA=[0,-1,-.12],LF=[.72,.25,-.62],LA=[.66,.1,.75],PR={Rf:[.02,.02,-1],Ra:RA,Lf:[.5,.1,-.86],La:[-.05,-1,-.1],out:[-.02,-.3,.05],body:[0,-.075,-.44]},LG={Rf:RF,Ra:RA,Lf:LF,La:LA,out:[-.05,-.34,.06],body:[.06,-.115,-.27]};
const HOLD={
 ak:{...LG,Lf:[.981,.132,-.14],La:[-.055,-.045,.997],fc:[.956,1.091,1.071,.9],th:[[-.442,.27],[.26,.282],[.244,.296]],R:[.012,-.046,.036],L:[-.013,-.024,-.225],ML:[.012,-.099,-.085],muzzle:[0,.022,-.61],port:[.02,.045,-.07],at:[.082,-.128,-.27],fl:.17},
 m4:{...LG,Lf:[.976,.189,-.106],La:[-.014,-.085,.996],fc:[1.076,1.313,1.233,.865],th:[[.038,.342],[.374,.3],[.262,.181]],R:[.012,-.046,.04],L:[.002,0,-.225],ML:[.012,-.115,-.09],muzzle:[0,.042,-.48],port:[.02,.045,-.05],at:[.082,-.138,-.28],r:[0,.02,-.05],fl:.16},
 m4s:{...LG,Lf:[.943,.191,-.272],La:[.036,-.193,.981],fc:[.952,1.211,1.123,.89],th:[[-.142,.267],[.357,.32],[.241,.249]],R:[.012,-.046,.04],L:[0,-.006,-.225],ML:[.012,-.1,-.09],muzzle:[0,.042,-.6],port:[.02,.045,-.05],at:[.082,-.138,-.28],r:[0,.02,-.05],fl:.05},
 awp:{...LG,R:[.012,-.075,.075],Rf:[.05,-.02,-1],Ra:[0,-1,-.25],L:[.012,-.036,-.2],ML:[.012,-.098,-.098],muzzle:[0,.042,-.836],port:[.02,.05,-.05],at:[.098,-.168,-.41],r:[0,.045,-.13],body:[.065,-.12,-.3],fl:.34},
 scout:{...LG,Lf:[.994,-.066,-.091],La:[.081,-.107,.991],fc:[1.249,1.364,1.223,.9],th:[[-.224,.408],[.334,.343],[.462,.137]],R:[.012,-.052,.046],L:[-.009,-.007,-.24],ML:[.012,-.085,-.095],muzzle:[0,.042,-.7],port:[.02,.05,-.07],at:[.092,-.158,-.41],r:[0,.045,-.13],body:[.065,-.12,-.3],fl:.26},
 mp9:{...LG,R:[.012,-.04,.04],L:[-.004,-.034,-.097],Lf:[.3,.1,-.95],La:[0,-1,-.1],ML:[-.01,-.15,.032],muzzle:[0,.034,-.172],port:[.02,.045,.02],at:[.085,-.135,-.35],r:[0,.03,-.06],fl:.13},
 p90:{...LG,R:[.012,-.05,.02],L:[-.004,-.05,-.1],Lf:[.3,.1,-.95],La:[0,-1,-.1],ML:[-.02,.082,.08],MI:[-.035,.055,-.07],MLf:[.984,.109,.138],MLa:[-.307,.139,-.941],MLc:[.938,1.088,1.009,.833],MLth:[[-.061,.447],[.137,.356],[.129,.254]],out:[-.44,-.1,.1],muzzle:[0,.012,-.207],port:[.02,-.06,.1],at:[.092,-.125,-.36],r:[0,.04,-.08],body:[.06,-.115,-.32],fl:.13},
 usp:{...PR,R:[.012,-.036,.036],L:[-.026,-.054,.018],ML:[0,-.13,.055],muzzle:[0,.033,-.32],port:[.012,.045,-.04],at:[.07,-.108,-.37],fl:.045},
 glock:{...PR,R:[.012,-.036,.036],L:[-.026,-.054,.018],ML:[0,-.13,.055],muzzle:[0,.034,-.135],port:[.012,.045,-.04],at:[.07,-.108,-.37],fl:.13},
 p250:{...PR,R:[.012,-.038,.038],L:[-.026,-.056,.02],ML:[0,-.13,.055],muzzle:[0,.034,-.14],port:[.012,.045,-.04],at:[.07,-.108,-.37],fl:.15},
 deagle:{...PR,R:[.012,-.038,.038],L:[-.028,-.058,.02],ML:[0,-.14,.055],muzzle:[0,.04,-.17],port:[.012,.055,-.04],at:[.07,-.108,-.37],fl:.24}};
// creases stay dark in the sun too, as coat() does for metal
const shade=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
     diffuseColor.rgb*=mix(.3,1.,texture2D(aoMap,vAoMapUv).r);`)};m.customProgramCacheKey=()=>'shade'};
const Kit={
 async load(){
  const S=(c,m,r)=>({c,m,r});let wood;
  // colour, metalness, roughness. Edges get a lighter, shinier version so they look worn
  const T={steel:S('#4c4a47',.86,.44),dark:S('#353331',.8,.47),poly:S('#1c1d1f',.0,.56),mag:S('#3e3f42',.8,.5),sight:S('#0d0e0f',.4,.6),rub:S('#17181a',0,.88),grn:S('#76844e',0,.5),amb:S('#6b5230',.05,.22),brass:S('#c9973a',.9,.3),chrome:S('#a4a8ab',1,.27)},PAINT={steel:.66,dark:.62,grn:.6,chrome:.8};
  this.mc={};// k: a gun with a shadow picture of its own
  const AO={},SHADED=['ak','m4','m4s','awp','scout','mp9','p90','glock','usp','p250','deagle'].filter(k=>Load.has(k+'_ao')),OWN={p250:{poly:S('#0c0d0e',0,.86)},glock:{poly:S('#141516',0,.74)},usp:{poly:S('#141516',0,.72)},awp:{grn:S('#454b34',0,.6)},scout:{grn:S('#2c2e2f',0,.62)},deagle:{chrome:S('#575b5f',1,.5)},mp9:{poly:S('#2b2d30',0,.62),dark:S('#323437',.28,.56),chrome:S('#9b9d9e',1,.36)},m4:{chrome:S('#8a8d90',1,.32),dark:S('#3f3e3c',.8,.47)},m4s:{chrome:S('#8a8d90',1,.32),dark:S('#3f3e3c',.8,.47)},ak:{steel:S('#3b3935',.86,.42),dark:S('#262524',.8,.44),mag:S('#2c2d2f',.8,.46)}},LUMP={deagle:1.4};this.shaded=SHADED;
  this.mat=(n,u,k='')=>{if(/^(glass|dot|wood|lens|lensf|mark|red|smk|rnd|tip)_e$/.test(n))n=n.slice(0,-2);const id=n+u+k;if(this.mc[id])return this.mc[id];const F=FINU['g'+u],L=[0,-1.6,.2];let m;
    if(n==='wood'){m=wood.clone();m.roughnessMap=m.metalnessMap=null;m.metalness=0;m.roughness=.58;m.envMapIntensity=.55;if(k){for(const q of['map','normalMap'])if(m[q]){m[q]=m[q].clone();m[q].channel=1;m[q].needsUpdate=true}m.aoMap=AO[k];shade(m)}}else if(n==='glass')m=new THREE.MeshPhysicalMaterial({color:'#24344a',metalness:1,roughness:.04,emissive:'#0b1420'});else if(n==='lens')m=new THREE.MeshStandardMaterial({color:'#2b3152',metalness:1,roughness:.1,emissive:'#04050c'});else if(n==='lensf')m=new THREE.MeshStandardMaterial({color:'#6d4526',metalness:1,roughness:.08});else if(n==='smk')m=new THREE.MeshStandardMaterial({color:k==='p90'?'#2b2a28':k==='mp9'?'#33363a':'#1c1e22',metalness:.05,roughness:.3,transparent:true,opacity:k==='p90'?.68:k==='mp9'?.6:.5});else if(n==='rnd')m=new THREE.MeshStandardMaterial({color:k==='p90'||k==='mp9'?'#85775a':'#a88545',metalness:.75,roughness:k==='p90'||k==='mp9'?.5:.36});else if(n==='tip')m=new THREE.MeshStandardMaterial({color:k==='p90'||k==='mp9'?'#6a5142':'#8c5030',metalness:.75,roughness:k==='p90'||k==='mp9'?.5:.4});else if(n==='mark')m=new THREE.MeshStandardMaterial({color:'#b9bab2',roughness:.7});else if(n==='red')m=new THREE.MeshStandardMaterial({color:'#c01810',roughness:.4});
    else if(n==='dot')m=new THREE.MeshBasicMaterial({color:new THREE.Color('#7dff9a').multiplyScalar(1.4)});
    else{const e=n.endsWith('_e'),b=n.replace(/_e$/,''),t=OWN[k]?.[b]||T[b]||T.steel,c=new THREE.Color(t.c);if(e)c.multiplyScalar(1.3);m=new THREE.MeshStandardMaterial({color:c,metalness:t.m,roughness:Math.min(1,t.r*(e?.85:1)),aoMap:k&&b!=='sight'?AO[k]:null});coat(m,PAINT[b]?F:NOF,15,L,{met:.92,rg:.24,k:(PAINT[b]||1)*(e?1.15:1),mz:1,w:[e?(b==='sight'?.35:1):0,t.m>.3?1:0,b==='chrome'?0:.07,b==='brass'?.35:1],grain:!k?0:t.m<.3?(LUMP[k]||1):b==='chrome'?-1:0})}
    return this.mc[id]=m};
  const flat=(g,f)=>{g.updateMatrixWorld(true);const o={};g.traverse(m=>{if(!m.isMesh)return;const h=m.geometry.clone().applyMatrix4(m.matrixWorld);h.rotateY(Math.PI/2);const k=new THREE.Mesh(h);k.userData.mt=f(m.material.name);if(/^wood/.test(k.userData.mt)){const p=h.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=p.getZ(i)/.3;u[i*2+1]=(p.getY(i)+Math.abs(p.getX(i)))/.3}h.setAttribute('uv1',new THREE.BufferAttribute(u,2))}k.castShadow=k.receiveShadow=true;let n=m.name,p=m.parent;if(p&&p!==g)n=p.name;(o[n]=o[n]||new THREE.Group()).add(k)});return o};
  const mk=l=>{const g=new THREE.Group();for(const[n,o,p]of l){const q=new THREE.Group();q.name=n;if(p)q.position.set(...p);q.add(o);g.add(q)}return g};
  const all=o=>mk(Object.keys(o).map(k=>[k,o[k]]));this.guns={};this.jobs={};
  // one gun, when it is needed. Only the AK has wood on it
  this.make=k=>this.jobs[k]||(this.jobs[k]=(async()=>{const[g,t]=await Promise.all([glb(k+'.glb'),SHADED.includes(k)?tex(k+'_ao',false):null,k==='ak'?pbr('rosewood_veneer1',true,{color:new THREE.Color(.56,.6,.34)}).then(q=>{wood=q}):null]);if(t){t.flipY=false;t.needsUpdate=true;AO[k]=t}this.guns[k]=all(flat(g.scene,n=>n))})().catch(e=>{delete this.jobs[k];throw e}));
  await Promise.all(Load.guns.map(k=>this.make(k)));
  await Hands.load();this.sol=await glb('soldier.glb');
  const mt=async(n,o={})=>new THREE.MeshStandardMaterial({map:await tex('sol_'+n+'_d',true),normalMap:Load.has('sol_'+n+'_n')?await tex('sol_'+n+'_n',false):null,roughness:.88,...o});
  this.sm={body:await mt('body'),head:await mt('head',{roughness:.62}),helmet:await mt('helmet'),equipment:await mt('equip')}},
 // u: 'me' or 'foe', so each player keeps their own finish
 // here: the real one is ready. js/late.js puts another in its place until then
 here(k){return!Load.P||(HOLD[k]?!!this.guns[k]:!LUX[k]||!!LUX[k].geo)},
 gun(k,u='me'){if(!this.guns[k])return Knife.make(k,u);const g=this.guns[k].clone();g.traverse(o=>{if(o.isMesh)o.material=this.mat(o.userData.mt,u,this.shaded.includes(k)?k:'')});for(const c of g.children)c.userData.home=c.position.clone();return g}};
const _sq=new Q4();
const LIMBS=['UpperArm','Forearm','Hand','Thigh','Calf','Foot'];
class Soldier{
  static all=[];
  // own: this one is only used to shape the first-person arms
  constructor(own){Soldier.all.push(this);const g=this.g=THREE.SkeletonClone?THREE.SkeletonClone(Kit.sol.scene):cloneSkin(Kit.sol.scene),root=this.root=new THREE.Group();root.add(g);g.scale.multiplyScalar(.985);g.updateMatrixWorld(true);
    this.col={value:new THREE.Color(S.enemy)};this.glow={value:0};this.mats=[];
    const M={};for(const k in Kit.sm){const m=M[k]=Kit.sm[k].clone();if(!own)this.paint(m,k);this.mats.push(m)}
    const B=this.B={};g.traverse(o=>{if(o.isBone)B[o.name.replace(/^Bip01_?/,'')]=o;if(o.isMesh){this.mesh=this.mesh||[];this.mesh.push(o);o.material=M[o.material.name.replace('sm005_','')]||M.body;o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});
    const rq=this.rq={},rp=this.rp={};for(const k in B){rq[k]=B[k].getWorldQuaternion(new Q4());rp[k]=B[k].getWorldPosition(new V3())}
    const lim=s=>{const p=n=>rp[s+'_'+n],mk=(a,b,c)=>{const d1=b.clone().sub(a),d2=c.clone().sub(b),l1=d1.length(),l2=d2.length();d1.normalize();d2.normalize();const n=new V3().crossVectors(d1,d2).normalize();return{l1,l2,q1:qF(d1,n).invert(),q2:qF(d2,n).invert()}};
      const f1=p('Finger1'),f4=p('Finger4'),mid=f1.clone().add(f4).multiplyScalar(.5).sub(p('Hand'));return{arm:mk(p('UpperArm'),p('Forearm'),p('Hand')),leg:mk(p('Thigh'),p('Calf'),p('Foot')),hq:qF(mid,f4.clone().sub(f1)).invert(),ac:f4.clone().sub(f1).normalize(),grip:mid.length()}};
    this.LM={L:lim('L'),R:lim('R')};for(const s in this.LM)this.LM[s].hi=this.LM[s].hq.clone().invert();this.hipY=rp.Pelvis.y;this.ankY=rp.L_Foot.y;this.ph=0;this.lean=new V3();this.t=Math.random()*9;this.gun=new THREE.Group();root.add(this.gun);this.caps=[];this.fall=null;this.kick=0;this.gs={}}
  // camouflage takes the enemy colour, plus a bright edge so the outline always reads against the wall
  paint(m,k){const T=k==='head'?0:k==='body'?.1:.42;m.onBeforeCompile=s=>{s.uniforms.eC=this.col;s.uniforms.eG=this.glow;s.fragmentShader='uniform vec3 eC;uniform float eG;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     {float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.92,.86,.74),eC*(l*1.1+.01),${T.toFixed(2)});}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     {float f=1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=eC*(smoothstep(.62,.92,f)*.55+eG);}`)};m.customProgramCacheKey=()=>'en'+k}
  set(n,q){const b=this.B[n];if(!b)return;const t=b.parent.getWorldQuaternion(_sq);b.quaternion.copy(t.invert()).multiply(q);b.updateMatrixWorld(true)}
  wp(n){return this.B[n].getWorldPosition(new V3())}
  limb(s,kind,T,pole){const l=this.LM[s][kind],n=kind==='arm'?['UpperArm','Forearm']:['Thigh','Calf'],A=this.wp(s+'_'+n[0]),d=T.clone().sub(A);let L=Math.min(d.length(),(l.l1+l.l2)*.997);d.normalize();const c=clamp((l.l1*l.l1+L*L-l.l2*l.l2)/(2*l.l1*L),-1,1),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),mid=A.clone().addScaledVector(d,l.l1*c).addScaledVector(p,l.l1*Math.sqrt(1-c*c)),end=A.clone().addScaledVector(d,L),a=mid.clone().sub(A).normalize(),b=end.sub(mid).normalize(),h=new V3().crossVectors(a,b).normalize();
    const q2=qF(b,h).multiply(l.q2);this.set(s+'_'+n[0],qF(a,h).multiply(l.q1).multiply(this.rq[s+'_'+n[0]]));this.set(s+'_'+n[1],q2.clone().multiply(this.rq[s+'_'+n[1]]));return q2}
  pose(o){const{B,rq,LM}=this,p=B.Pelvis;this.root.updateMatrixWorld(true);p.position.copy(p.parent.worldToLocal(o.pel.clone()));this.set('Pelvis',o.qp.clone().multiply(rq.Pelvis));
    this.set('Spine',o.qp.clone().slerp(o.qc,.25).multiply(rq.Spine));this.set('Spine1',o.qp.clone().slerp(o.qc,.62).multiply(rq.Spine1));this.set('Spine2',o.qc.clone().multiply(rq.Spine2));
    this.set('Neck',o.qc.clone().slerp(o.qh,.55).multiply(rq.Neck));this.set('Head',o.qh.clone().multiply(rq.Head));
    if(o.eye){const e=this.wp('Head').add(new V3(0,.085,.1).applyQuaternion(o.qh)),d=o.eye.clone().sub(e);p.position.copy(p.parent.worldToLocal(o.pel.clone().add(d)));p.updateMatrixWorld(true)}
    for(const s of'LR'){const h=o[s];this.arm(s,h,o.qc);if(h.foot){const cq=this.limb(s,'leg',h.foot,h.knee);this.set(s+'_Foot',(h.footQ||cq).clone().multiply(this.rq[s+'_Foot']))}}}
  arm(s,h,qc){const{B,rq,LM}=this;this.set(s+'_Clavicle',(h.cl||qc).clone().multiply(rq[s+'_Clavicle']));let w=h.hand.clone();if(h.gF)w.addScaledVector(h.gF,-LM[s].grip*.9);const fq=this.limb(s,'arm',w,h.elbow);LM[s].fq=fq;const hq=h.gF?qF(h.gF,h.gA).multiply(LM[s].hq):fq;this.set(s+'_Hand',hq.clone().multiply(rq[s+'_Hand']));
      const fc=h.fc,cu=h.gF?h.curl||1:.35,sg=s==='L'?1:-1;for(let f=1;f<5;f++)for(const[j,a]of[['',.62],['1',1.35],['2',1.9]]){const k=fc?fc[f-1]:f===1&&h.trig?.45:1,n=s+'_Finger'+f+j;if(B[n])this.set(n,hq.clone().multiply(new Q4().setFromAxisAngle(LM[s].ac,sg*a*cu*k)).multiply(rq[n]))}
      if(h.gF)for(const[j,a]of s==='R'?[['0',-.5],['01',-.1],['02',.15]]:[['0',.9],['01',.7],['02',.8]]){const n=s+'_Finger'+j;if(B[n])this.set(n,hq.clone().multiply(new Q4().setFromAxisAngle(LM[s].ac,sg*a*(fc?fc[4]:1))).multiply(rq[n]))}}
  setGun(k){if(this.gk===k)return;this.gk=k;const C=this.gc=this.gc||{};if(this.gm)this.gun.remove(this.gm);if(!C[k]){const g=C[k]=Kit.gun(k,'foe');if(!HOLD[k])g.scale.setScalar(1.2);g.traverse(m=>{if(m.isMesh)m.castShadow=true})}this.gm=C[k];this.gun.add(this.gm);this.muz=new V3(...(HOLD[k]?HOLD[k].muzzle:[0,.1,0]));this.swT=.22}
  hold(o,k,eye,q,dy=0){const H=HOLD[k],w=v=>new V3(...v).applyQuaternion(q),g=eye.clone().add(w([H.body[0],H.body[1],H.body[2]+dy]));this.gun.position.copy(this.root.worldToLocal(g.clone()));this.gun.quaternion.copy(q);
    o.R.hand=g.clone().add(w(H.R));o.R.gF=w(H.Rf).normalize();o.R.gA=w(H.Ra).normalize();o.R.trig=1;o.L.hand=g.clone().add(w(H.L));o.L.gF=w(H.Lf).normalize();o.L.gA=w(H.La).normalize()}
  // knife in the right hand, left arm free: arms pump with the legs, a swing takes over the right one
  holdK(o,a,eye,fw,rt,up,m,v){const sw=Math.sin(this.ph*TAU)*m*Math.min(1,v/5),sl=this.sl||0,u=clamp(this.slT/(sl>2?.55:.36),0,1),on=u<1?Math.sin(Math.min(1,u*1.6)*PI)**.7*(u<.625?1:0):0,mix=this.slm=lerp(this.slm||0,u<.6?1:0,.35),C=(x,y,z)=>eye.clone().addScaledVector(rt,x).addScaledVector(up,y+Math.sin(a.pitch)*.25*mix).addScaledVector(fw,z);
    const w=clamp(u*2.2,0,1),e=w*w*(3-2*w),A=C(.25,-.44-this.swT*1.2,.3+sw*.2),B=sl===3?C(.12,-.24,.24+Math.sin(w*PI)*.26):sl===2?C(lerp(.3,-.05,e),lerp(.15,-.45,e),.32+Math.sin(e*PI)*.22):C(lerp(.42,-.32,sl===1?1-e:e),-.2,.28+Math.sin(e*PI)*.3);
    const g=A.lerp(B,mix),U=up.clone().addScaledVector(fw,.35+mix*.9).addScaledVector(rt,-.25),F=fw.clone().addScaledVector(rt,-.35-mix*.5).addScaledVector(up,-.1),q=Knife.q(U.toArray(),F.toArray()),x=v=>new V3(...v).applyQuaternion(q);
    this.gun.position.copy(this.root.worldToLocal(g.clone().add(x(KAT[this.gk]))));this.gun.quaternion.copy(q);o.R.hand=g;o.R.gF=x([0,0,-1]);o.R.gA=x([0,-1,0]);
    o.L.hand=C(-.27,-.5,.26-sw*.22-mix*.12);o.L.gF=fw.clone().addScaledVector(rt,.4);o.L.gF.normalize();o.L.gA=up.clone().multiplyScalar(-1).addScaledVector(fw,-.1)}
  slash(k){this.sl=k;this.slT=0}
  // a hit rocks the part it struck. d: the way the bullet was going
  flinch(part,d){this.flT=0;this.flS=Math.random()<.5?-1:1;this.flH=part==='head'?1.35:.5;this.flB=part==='head'?.6:part==='leg'?.45:1;this.fla=d?[d.x,d.z]:[0,0]}
  helmet(on){const m=this.mesh.find(m=>m.material===this.mats[2]);if(m)m.visible=on;return m}
  // bullets still knock a fallen body about
  shove(o,d,max,pow=1){const f=this.fall;if(!f)return null;let best=max,hit=null;for(const k in f.p){const a=f.p[k].a,t=(a.x-o.x)*d.x+(a.y-o.y)*d.y+(a.z-o.z)*d.z,x=a.x-o.x-d.x*t,y=a.y-o.y-d.y*t,z=a.z-o.z-d.z*t,r=/Spine2|Pelvis/.test(k)?.24:.17;if(t>0&&t<best&&x*x+y*y+z*z<r*r){best=t;hit=k}}
    if(!hit)return null;for(const k in f.p){const w=k===hit?1:f.p[k].a.distanceTo(f.p[hit].a)<.45?.4:0;if(w){f.p[k].o.addScaledVector(d,-3.2*pow*w/120);f.p[k].o.y-=1.3*pow*w/120}}f.t=Math.min(f.t,2.5);return best}
  // a: position, speed, angles, crouch
  walk(a,dt){this.setGun(a.kn===2&&CLIPS.mol?'mol':a.kn?a.kk||'fly':a.g);this.swT=Math.max(0,(this.swT||0)-dt);this.slT=(this.slT||0)+dt;const st=this.gs,flip=eul(0,a.yaw+Math.PI,0),air=!a.ground;this.t+=dt;this.kick=Math.max(0,this.kick-dt*9);
    const lk=1-Math.exp(-dt*15);this.lean.x+=(a.v.x-this.lean.x)*lk;this.lean.z+=(a.v.z-this.lean.z)*lk;const sv=this.lean,v=Math.hypot(sv.x,sv.z);this.air=lerp(this.air||0,air?1:0,1-Math.exp(-dt*14));
    const cr=a.cr*a.cr*(3-2*a.cr),A=clamp(v*.1,0,.5)*(1-.35*cr),T=v>.25?4*A/v:1;this.ph=(this.ph+(v>.25?dt/T:0))%1;this.mv=lerp(this.mv||0,v>.25?1:0,Math.min(1,dt*12));
    const m=this.mv,up=new V3(0,1,0),fw=new V3(-Math.sin(a.yaw),0,-Math.cos(a.yaw)),rt=new V3(Math.cos(a.yaw),0,-Math.sin(a.yaw)),dir=v>.05?new V3(sv.x/v,0,sv.z/v):fw;
    const bob=m*Math.cos(this.ph*TAU*2)*.022*(v/5),br=Math.sin(this.t*1.6)*.004,P=new V3(a.p.x,a.p.y-(a.up||0),a.p.z),hy=lerp(.9,.5,cr)+bob-m*.035;
    const pel=P.clone().addScaledVector(up,hy).addScaledVector(fw,-.05-.12*cr),tilt=new V3(this.lean.x,0,this.lean.z).multiplyScalar(.02);
    const long=!a.kn&&a.G.c!=='pistol',bl=long?-.62:a.kn?.12:-.1,pt=a.pitch,twist=clamp(dir.dot(rt)*(dir.dot(fw)<-.1?-1:1),-1,1)*-.5*m;
    const qp=flip.clone().multiply(eul(.1+cr*.25,twist+bl*.45,0)),qc=flip.clone().multiply(eul(.2+cr*.12-pt*.55,bl,0)),qh=flip.clone().multiply(eul(-pt*.85+.04,0,long?-.1:0));
    const fu=(this.flT=(this.flT??9)+dt),fk=fu<.5?Math.sin(Math.min(1,(fu+.008)/.03)*PI/2)*Math.exp(-fu*8):0;if(fk>.004){const l=Math.hypot(this.fla[0],this.fla[1])||1,ax=(this.fla[0]*fw.x+this.fla[1]*fw.z)/l,az=(this.fla[0]*rt.x+this.fla[1]*rt.z)/l;qh.premultiply(new Q4().setFromAxisAngle(rt,-ax*fk*.55*this.flH)).premultiply(new Q4().setFromAxisAngle(fw,az*fk*.5*this.flH));qc.premultiply(new Q4().setFromAxisAngle(rt,-ax*fk*.42*this.flB)).premultiply(new Q4().setFromAxisAngle(up,this.flS*fk*.55*this.flB))}
    const jolt=fk*(this.flB||0),eye=P.clone().addScaledVector(up,lerp(1.6,1.16,cr)+bob*.6+br).addScaledVector(fw,.1-.07*jolt).add(tilt),qa=eul(pt,a.yaw,0);
    const o={pel,qp,qc,qh,eye,L:{},R:{}};
    const gq=qa.clone(),rl=a.relT>0?Math.sin(clamp(a.relT/a.G.rel,0,1)*Math.PI):0;if(rl)gq.multiply(eul(rl*.35,rl*.3,-rl*.4));gq.multiply(eul(this.kick*.045-this.swT*2+jolt*.3,(this.flS||0)*jolt*.35,0));if(a.kn)this.holdK(o,a,eye,fw,rt,up,m,v);else this.hold(o,a.g,eye,gq,this.kick*.035-this.swT*.9);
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
  die(vel,hit,part,pow=1){const J={};for(const n of['Pelvis','Spine2','Neck','Head'])J[n]=this.wp(n);for(const s of'LR')for(const n of LIMBS)J[s+n]=this.wp(s+'_'+n);const f=this.fall={p:{},l:[],t:0,acc:0};this.caps=[];
    for(const k in J){const hd=part==='head',push=/Head|Neck/.test(k)?hd?7.5:4:part==='leg'?/Thigh|Calf/.test(k)?-1.6:2.2:/Spine2|Arm/.test(k)?hd?3.2:3.7:/Pelvis|Hand/.test(k)?2.3:/Thigh/.test(k)?1.6:.3;const v=vel.clone().multiplyScalar(.7).addScaledVector(hit,push*pow).add(new V3((Math.random()-.5)*.5,(/Pelvis|Thigh/.test(k)?-1.5:hd?.3:-.3)+(pow-1)*.9,(Math.random()-.5)*.5));f.p[k]={a:J[k].clone(),o:J[k].clone().addScaledVector(v,-1/120)}}
    const c=(a,b,k=1,min=0)=>f.l.push([a,b,J[a].distanceTo(J[b]),k,min]);for(const s of'LR'){c(s+'UpperArm',s+'Forearm');c(s+'Forearm',s+'Hand');c(s+'Thigh',s+'Calf');c(s+'Calf',s+'Foot');c('Neck',s+'UpperArm');c('Spine2',s+'UpperArm');c('Pelvis',s+'Thigh');c('Spine2',s+'Thigh',.5);c(s+'Hand',s+'UpperArm',1,.2);c(s+'Foot',s+'Thigh',1,.62);c(s+'Calf','Spine2',1,.66);c(s+'Foot','Pelvis',.6,.6)}
    c('LUpperArm','RUpperArm');c('LThigh','RThigh');c('Pelvis','Spine2');c('Spine2','Neck');c('Neck','Head');c('Pelvis','Neck',.7);c('Head','Spine2',.8);
    f.gp=this.gun.getWorldPosition(new V3());f.gv=vel.clone().multiplyScalar(.5).addScaledVector(hit,1.2);f.gv.y=.4;f.gr=new THREE.Euler().setFromQuaternion(this.gun.quaternion,'YXZ')}
  drop(dt){const f=this.fall;f.t+=dt;f.acc+=Math.min(dt,.05);const P=f.p;if(f.t<4)while(f.acc>1/120){f.acc-=1/120;for(const k in P){const q=P[k],v=q.a.clone().sub(q.o);q.o.copy(q.a);q.a.add(v.multiplyScalar(.997));q.a.y-=19/14400}
      for(let i=0;i<7;i++){for(const[a,b,l,k,min]of f.l){const A=P[a].a,C=P[b].a,d=C.clone().sub(A),L=d.length()||1e-4;let t=l;if(min){if(L>min)continue;t=min}d.multiplyScalar((L-t)/L*.5*k);A.add(d);C.sub(d)}
        for(const k in P){const q=P[k],r=k==='Head'?.14:k==='Pelvis'||k==='Spine2'?.13:.07;for(const b of BOX){const a=b.a,e=b.b,x=q.a;if(x.x>a[0]-r&&x.x<e[0]+r&&x.y>a[1]-r&&x.y<e[1]+r&&x.z>a[2]-r&&x.z<e[2]+r){const w=[x.x-a[0]+r,e[0]+r-x.x,1e9,e[1]+r-x.y,x.z-a[2]+r,e[2]+r-x.z];let m=0;for(let i=1;i<6;i++)if(w[i]<w[m])m=i;if(m===0)x.x=a[0]-r;else if(m===1)x.x=e[0]+r;else if(m===3){x.y=e[1]+r;q.o.x+=(x.x-q.o.x)*.12;q.o.z+=(x.z-q.o.z)*.12;q.o.y=x.y}else if(m===4)x.z=a[2]-r;else x.z=e[2]+r}}}}}
    const J=k=>P[k].a,o={},lx=J('LThigh').clone().sub(J('RThigh')).normalize(),up=J('Spine2').clone().sub(J('Pelvis')).normalize(),sx=J('LUpperArm').clone().sub(J('RUpperArm')).normalize(),u2=J('Neck').clone().sub(J('Pelvis')).normalize();
    const fr=(l,u)=>{const z=new V3().crossVectors(l,u).normalize(),y=new V3().crossVectors(z,l);return new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(l,y,z))};
    o.pel=J('Pelvis').clone();o.qp=fr(lx,up);o.qc=fr(sx,u2);o.qh=fr(sx,J('Head').clone().sub(J('Neck')).normalize().lerp(u2,.5).normalize());
    for(const s of'LR')o[s]={hand:J(s+'Hand').clone(),elbow:J(s+'Forearm').clone().sub(J(s+'UpperArm')).normalize(),foot:J(s+'Foot').clone(),knee:J(s+'Calf').clone().sub(J(s+'Thigh')).normalize()};
    this.pose(o);f.gv.y-=19*dt;f.gp.addScaledVector(f.gv,dt);const gy=.03+lift(f.gp.x,f.gp.z);if(f.gp.y<gy&&f.gp.y>gy-.5){f.gp.y=gy;f.gv.set(0,0,0);f.gr.z=Math.PI/2;f.gr.x=0}else f.gr.z+=dt*4;this.gun.position.copy(f.gp);this.gun.quaternion.setFromEuler(f.gr)}
  revive(){this.fall=null;this.flT=9;this.helmet(true);this.kick=0;this.ph=0}
}
function cloneSkin(src){const map=new Map(),c=src.clone(),w=(a,b)=>{map.set(a,b);a.children.forEach((k,i)=>w(k,b.children[i]))};w(src,c);src.traverse(o=>{if(!o.isSkinnedMesh)return;const n=map.get(o);n.skeleton=new THREE.Skeleton(o.skeleton.bones.map(b=>map.get(b)),o.skeleton.boneInverses);n.bindMatrix.copy(o.bindMatrix);n.bindMatrixInverse.copy(o.bindMatrixInverse)});return c}
