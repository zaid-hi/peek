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
    if(Fan.maps[k]&&!/^(lens|glass|mark|dot|rnd|tip|red)/.test(n))Fan.finish(m,k,u);
    return this.mc[id]=m};
  const flat=(g,f)=>{g.updateMatrixWorld(true);const o={};g.traverse(m=>{if(!m.isMesh)return;const h=m.geometry.clone().applyMatrix4(m.matrixWorld);h.rotateY(Math.PI/2);const k=new THREE.Mesh(h);k.userData.mt=f(m.material.name);if(/^wood/.test(k.userData.mt)){const p=h.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=p.getZ(i)/.3;u[i*2+1]=(p.getY(i)+Math.abs(p.getX(i)))/.3}h.setAttribute('uv1',new THREE.BufferAttribute(u,2))}k.castShadow=k.receiveShadow=true;let n=m.name,p=m.parent;if(p&&p!==g)n=p.name;(o[n]=o[n]||new THREE.Group()).add(k)});return o};
  const mk=l=>{const g=new THREE.Group();for(const[n,o,p]of l){const q=new THREE.Group();q.name=n;if(p)q.position.set(...p);q.add(o);g.add(q)}return g};
  const all=o=>mk(Object.keys(o).map(k=>[k,o[k]]));this.guns={};this.jobs={};
  // one gun, when it is needed. Only the AK has wood on it
  this.make=k=>this.jobs[k]||(this.jobs[k]=(async()=>{const[g,t]=await Promise.all([glb(k+'.glb'),SHADED.includes(k)?tex(k+'_ao',false):null,k==='ak'?pbr('rosewood_veneer1',true,{color:new THREE.Color(.56,.6,.34)}).then(q=>{wood=q}):null,Fan.loadGun(k)]);if(t){t.flipY=false;t.needsUpdate=true;AO[k]=t}this.guns[k]=all(flat(g.scene,n=>n))})().catch(e=>{delete this.jobs[k];throw e}));
  await Promise.all(Load.guns.map(k=>this.make(k)));
  await Hands.load();this.sol=await glb('soldier.glb');
  const mt=async(n,o={})=>new THREE.MeshStandardMaterial({map:await tex('sol_'+n+'_d',true),normalMap:Load.has('sol_'+n+'_n')?await tex('sol_'+n+'_n',false):null,roughness:.88,...o});
  this.sm={body:await mt('body'),head:await mt('head',{roughness:.62}),helmet:await mt('helmet'),equipment:await mt('equip')};
  this.sol.scene.traverse(o=>{if(o.isMesh)o.userData.part=o.material.name.replace('sm005_','')});this.bodies={soldier:{k:'soldier',scene:this.sol.scene,mats:this.sm,see:{},hat:'helmet',ok:1}};this.bj={}},
 // ---- the characters (js/chars.js). Each is another skin on the soldier's joints, so the hit areas (mkCaps) are the same whoever is picked.
 // where the main joints of a model are at rest, and what each hangs on
 joints(sc){sc.updateMatrixWorld(true);const J={};sc.traverse(o=>{const k=bone(o);if(o.isBone&&MAINJ.test(k)&&!J[k])J[k]={p:o.getWorldPosition(new V3()),up:bone(o.parent)}});return J},
 // a body, fetched when somebody wears it (its piece of data/p is not downloaded before). Gives null if it does not fit: that player stays the soldier
 body(k){k=CHAR.key(k);if(this.bodies[k])return Promise.resolve(this.bodies[k]);return this.bj[k]||(this.bj[k]=(async()=>{
    const sc=(await glb('ch_'+k+'.glb')).scene,sol=this.bodies.soldier,ref=sol.J||(sol.J=this.joints(sol.scene)),J=this.joints(sc),skin=[],mats={},see={};
    // hit areas are made from the joints: a body that does not have the soldier's, to a ten-thousandth of a millimetre, is not used (tools/check_chars.py stops it earlier)
    for(const n in ref)if(!J[n]||J[n].up!==ref[n].up||!(J[n].p.distanceTo(ref[n].p)<1e-7))throw new Error('the joints of '+k+' are not the soldier\'s: '+n);
    sc.traverse(o=>{if(o.isSkinnedMesh)skin.push(o)});
    for(const o of skin){const q=o.userData.part=o.material.name,a=see[q]=o.material.transparent?'glass':o.material.alphaTest>0?'hair':'';if(mats[q])continue;
      const m={map:await tex('ch_'+k+'_'+q+'_d',true),normalMap:Load.has('ch_'+k+'_'+q+'_n')?await tex('ch_'+k+'_'+q+'_n',false):null,roughness:q==='head'?.62:.88};
      if(a){m.alphaMap=await tex('ch_'+k+'_'+q+'_o',false);m.side=THREE.DoubleSide}
      // hair is drawn twice: what is solid first, as part of the body, then its soft edge over it. Glass is only ever see-through
      if(a==='hair'){mats[q+'~']=new THREE.MeshStandardMaterial({...m,roughness:.7,transparent:true,depthWrite:false,alphaTest:.03});m.alphaTest=.5;m.roughness=.7}
      /* the library paints a visor white and 40% solid, which is milk in this light: darker and thinner, so the face shows through */if(a==='glass')Object.assign(m,{transparent:true,depthWrite:false,roughness:.1,metalness:.3,color:'#6f7c84',opacity:.55});
      mats[q]=new THREE.MeshStandardMaterial(m)}
    for(const o of skin)if(see[o.userData.part]==='hair'){const f=new THREE.SkinnedMesh(o.geometry,o.material);f.name=o.name+'~';f.userData={part:o.userData.part,edge:1};f.bind(o.skeleton,o.bindMatrix);o.parent.add(f)}
    const hat=CHAR.get(k).hat&&skin.find(o=>o.userData.part==='helmet');
    /* tint, floor: the share of the enemy or team colour its clothes take, and how dark cloth counts at least, or a black suit would show none (Soldier.paint) */
    this.bodies[k]={k,scene:sc,mats,see,hat:hat?'helmet':null,fly:hat?this.bake(hat):null,tint:CHAR.get(k).t??.25,floor:.15,rim:CHAR.get(k).e??1};this.trim();return this.bodies[k]})().catch(e=>{/* its download was given up (js/load.js), or it does not fit: nobody waits, whoever wears it stays the soldier, and in a minute it may be asked for once more */console.warn('character not ready:',k,e);setTimeout(()=>{delete this.bj[k]},6e4);return null}))},
 // bodies nobody wears any more give their pictures back, the oldest first, so an evening of matches does not fill the graphics memory. The last few stay for the next match
 trim(keep=MOB?2:6){const used=new Set(['soldier',CHAR.key(S.char)]);for(const s of Soldier.all){used.add(s.ch);used.add(s.want)}if(typeof BOTS!=='undefined')for(const k of BOTS.ch)used.add(k);
  const free=Object.keys(this.bodies).filter(k=>!used.has(k));while(free.length>keep){const k=free.shift(),b=this.bodies[k];delete this.bodies[k];delete this.bj[k];
   for(const n in b.mats){const m=b.mats[n];for(const t of['map','normalMap','alphaMap'])if(m[t]){m[t].dispose();m[t].image=null}m.dispose()}for(const n in texC)if(n.startsWith('ch_'+k+'_'))delete texC[n];
   b.scene.traverse(o=>{if(o.isMesh)o.geometry.dispose()});if(b.fly)b.fly.geo.dispose()}},
 // a helmet as it sits on the head at rest, as a shape of its own that can fly off (Juice.popHelmet)
 bake(m){const g=m.geometry,b=new THREE.BufferGeometry(),p=g.attributes.position.clone(),v=new V3();m.skeleton.update();for(let i=0;i<p.count;i++){m.applyBoneTransform(i,v.fromBufferAttribute(p,i));p.setXYZ(i,v.x*.985,v.y*.985,v.z*.985)}
  b.setAttribute('position',p);for(const k of['normal','uv'])b.setAttribute(k,g.attributes[k].clone());b.setIndex(g.index);b.computeBoundingBox();const c=b.boundingBox.getCenter(new V3());b.translate(-c.x,-c.y,-c.z);return{geo:b,c}},
 // the shaders of a body are made ready beside the running game, so the picture does not stop when it is put on
 warm(g){if(typeof R==='undefined'||!R.compileAsync||typeof post==='undefined'||!post.rt)return Promise.resolve();const t=R.getRenderTarget();let p;R.setRenderTarget(post.rt);try{p=R.compileAsync(g,cam,W.scene)}catch(e){p=Promise.resolve()}finally{R.setRenderTarget(t)}return Promise.race([p,new Promise(r=>setTimeout(r,3000))]).catch(()=>{})},
 // u: 'me' or 'foe', so each player keeps their own finish
 // here: the real one is ready. js/late.js puts another in its place until then
 here(k){return!Load.P||(HOLD[k]?!!this.guns[k]:!LUX[k]||!!LUX[k].geo)},
 gun(k,u='me'){if(!this.guns[k])return Knife.make(k,u);const g=this.guns[k].clone();g.traverse(o=>{if(o.isMesh)o.material=this.mat(o.userData.mt,u,this.shaded.includes(k)?k:'')});if(k==='ak'&&Fan.crest){
      const m=this.mc['crest'+u]??=new THREE.MeshStandardMaterial();
      if(!m.userData.prepared){Fan.finish(m,k,u,true);m.userData.prepared=true}
      Fan.hang(g,m,u);
    }
    for(const c of g.children)c.userData.home=c.position.clone();return g}};
const _sq=new Q4();
// the joints the game poses by and builds hit areas from; a bone's name as the game knows it
const MAINJ=/^(Pelvis|Spine\d?|Neck|Head|[LR]_(Clavicle|UpperArm|Forearm|Hand|Thigh|Calf|Foot|Finger[0-4]))$/,bone=o=>o?o.name.replace(/^Bip01_?/,''):'';
const LIMBS=['UpperArm','Forearm','Hand','Thigh','Calf','Foot'];
// for a falling body: how far a joint stays off the floor, how easily it gives way next to another one, and small helpers
const THICK={Head:.11,Neck:.09,Spine2:.13,Pelvis:.12,LUpperArm:.085,RUpperArm:.085,LThigh:.09,RThigh:.09},HEAVY={Pelvis:.45,Spine2:.45,Neck:.7,LThigh:.7,RThigh:.7,Head:.8,LHand:1.4,RHand:1.4},_dv=new V3(),_fv=new V3(),_bv=new V3(),_uy=new V3(0,1,0);
const _fr=(l,u)=>{l=l.clone().normalize();const z=new V3().crossVectors(l,u).normalize(),y=new V3().crossVectors(z,l);return new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(l,y,z))};
const bend=(a,b,c,n,lo,k)=>{const h=(_bv.copy(a.a).add(c.a).multiplyScalar(-.5).add(b.a).dot(n)-lo)*k;if(h<0){b.a.addScaledVector(n,-h);a.a.addScaledVector(n,h*.5);c.a.addScaledVector(n,h*.5)}};
class Soldier{
  static all=[];
  // own: this one is only used to shape the first-person arms
  constructor(own){Soldier.all.push(this);this.own=own;this.root=new THREE.Group();this.col={value:new THREE.Color(S.enemy)};this.glow={value:0};this.edge={value:1};this.want='soldier';this.put(this.make(Kit.bodies.soldier));
    this.ph=0;this.lean=new V3();this.t=Math.random()*9;this.gun=new THREE.Group();this.root.add(this.gun);this.caps=[];this.fall=null;this.kick=0;this.gs={}}
  // a body for this one: its skin with materials of its own, its joints and how they lie at rest. b: of Kit.bodies
  make(b){const g=THREE.SkeletonClone?THREE.SkeletonClone(b.scene):cloneSkin(b.scene),n={b,g,mats:[],mesh:[],B:{},hat:null},M={};g.scale.multiplyScalar(.985);g.updateMatrixWorld(true);
    for(const k in b.mats){const m=M[k]=b.mats[k].clone(),a=b.see[k.replace('~','')];if(!this.own&&a!=='glass')this.paint(m,a==='hair'?'hair':k,b.tint,b.floor,b.rim);n.mats.push(m)}
    const B=n.B;g.traverse(o=>{if(o.isBone)B[bone(o)]=o;if(o.isMesh){n.mesh.push(o);const q=o.userData.part;o.material=M[o.userData.edge?q+'~':q]||M.body;o.castShadow=!o.userData.edge&&b.see[q]!=='glass';o.receiveShadow=true;o.frustumCulled=false;if(q===b.hat&&!n.hat)n.hat=o}});
    const rq=n.rq={},rp=n.rp={};for(const k in B){rq[k]=B[k].getWorldQuaternion(new Q4());rp[k]=B[k].getWorldPosition(new V3())}
    const lim=s=>{const p=n=>rp[s+'_'+n],mk=(a,b,c)=>{const d1=b.clone().sub(a),d2=c.clone().sub(b),l1=d1.length(),l2=d2.length();d1.normalize();d2.normalize();const n=new V3().crossVectors(d1,d2).normalize();return{l1,l2,q1:qF(d1,n).invert(),q2:qF(d2,n).invert()}};
      const f1=p('Finger1'),f4=p('Finger4'),mid=f1.clone().add(f4).multiplyScalar(.5).sub(p('Hand'));return{arm:mk(p('UpperArm'),p('Forearm'),p('Hand')),leg:mk(p('Thigh'),p('Calf'),p('Foot')),hq:qF(mid,f4.clone().sub(f1)).invert(),ac:f4.clone().sub(f1).normalize(),grip:mid.length()}};
    n.LM={L:lim('L'),R:lim('R')};for(const s in n.LM)n.LM[s].hi=n.LM[s].hq.clone().invert();return n}
  // puts it on in place of what was worn. The gun, the pose and a fall go on as they were
  put(n){const old=this.g,was=this.mats,sk=new Set();if(old){old.traverse(o=>{if(o.isSkinnedMesh)sk.add(o.skeleton)});this.root.remove(old);for(const m of was)m.dispose();for(const k of sk)k.dispose()}
    this.g=n.g;this.mats=n.mats;this.mesh=n.mesh;this.B=n.B;this.rq=n.rq;this.rp=n.rp;this.LM=n.LM;this.hatM=n.hat;this.ch=n.b.k;this.root.add(n.g);if(n.b.k==='soldier'){if(this.hit)this.root.remove(this.hit.g);this.hit=null}else if(!this.hit){const h=this.hit=this.make(Kit.bodies.soldier);for(const m of h.mesh)m.removeFromParent();for(const m of h.mats)m.dispose();h.g.visible=false;this.root.add(h.g)}{const r=(this.hit||n).rp;this.hipY=r.Pelvis.y;this.ankY=r.L_Foot.y}if(this.hatM)this.hatM.visible=this.hatOn!==false;if(this.onWear)this.onWear()}
  // the character this one is (a key of js/chars.js). It is the soldier until the body has arrived, and stays the soldier if it never does or does not fit
  wear(k){k=CHAR.key(k);if(this.own||this.want===k)return;this.want=k;const b=Kit.bodies[k];if(b&&b.ok){if(this.ch!==k)this.put(this.make(b));return}
    if(this.ch!=='soldier')this.put(this.make(Kit.bodies.soldier));
    Kit.body(k).then(b=>{if(!b){/* it did not come: the soldier stays on, and the next wear(k) may ask again */if(this.want===k)this.want=this.ch;return}if(this.want!==k)return;const n=this.make(b);return Kit.warm(n.g).then(()=>{b.ok=1;if(this.want===k&&this.ch!==k)this.put(n);else for(const m of n.mats)m.dispose()})}).catch(e=>console.warn('character not put on:',k,e))}
  // camouflage takes the enemy colour, plus a bright edge so the outline always reads against the wall
  paint(m,k,tint,floor=0,rim=1){const T=k==='head'||k==='hair'?0:k==='body'?tint??.1:.42,F=k==='body'?floor:0,two=m.side===THREE.DoubleSide;m.onBeforeCompile=s=>{s.uniforms.eC=this.col;s.uniforms.eG=this.glow;s.uniforms.eO=this.edge;s.fragmentShader='uniform vec3 eC;uniform float eG,eO;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     {float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.92,.86,.74),eC*(${F?'max(l,'+F.toFixed(2)+')':'l'}*1.1+.01),${T.toFixed(2)});}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     {float f=1.-${two?'abs(dot(normalize(vNormal),normalize(vViewPosition)))':'clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.)'};totalEmissiveRadiance+=eC*(smoothstep(.62,.92,f)*${rim===1?'.55':(.55*rim).toFixed(3)}*eO+eG);}`)};m.customProgramCacheKey=()=>'en'+k+(two?2:'')+(k==='body'&&tint!=null?T+'f'+F:'')+(rim===1?'':'r'+rim)}
  set(n,q){const b=this.B[n];if(!b)return;const t=b.parent.getWorldQuaternion(_sq);b.quaternion.copy(t.invert()).multiply(q);b.updateMatrixWorld(true)}
  wp(n){return this.B[n].getWorldPosition(new V3())}
  limb(s,kind,T,pole){const l=this.LM[s][kind],n=kind==='arm'?['UpperArm','Forearm']:['Thigh','Calf'],A=this.wp(s+'_'+n[0]),d=T.clone().sub(A);let L=Math.min(d.length(),(l.l1+l.l2)*.997);d.normalize();const c=clamp((l.l1*l.l1+L*L-l.l2*l.l2)/(2*l.l1*L),-1,1),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),mid=A.clone().addScaledVector(d,l.l1*c).addScaledVector(p,l.l1*Math.sqrt(1-c*c)),end=A.clone().addScaledVector(d,L),a=mid.clone().sub(A).normalize(),b=end.sub(mid).normalize(),h=new V3().crossVectors(a,b).normalize();
    const q2=qF(b,h).multiply(l.q2);this.set(s+'_'+n[0],qF(a,h).multiply(l.q1).multiply(this.rq[s+'_'+n[0]]));this.set(s+'_'+n[1],q2.clone().multiply(this.rq[s+'_'+n[1]]));return q2}
  // The hit areas are always the soldier's own. Under any other body the soldier's joints are there as well, unseen: they are put in the same pose by the same
  // sums, and the hit areas (mkCaps) are read from them and never from the body that is drawn. So no character can have hit areas that differ, not by a hair
  onHit(f){const h=this.hit,B=this.B,rq=this.rq,LM=this.LM;this.B=h.B;this.rq=h.rq;this.LM=h.LM;try{f()}finally{this.B=B;this.rq=rq;this.LM=LM}}
  pose(o){this.pose1(o);if(this.hit)this.onHit(()=>this.pose1(o))}
  pose1(o){const{B,rq,LM}=this,p=B.Pelvis;this.root.updateMatrixWorld(true);p.position.copy(p.parent.worldToLocal(o.pel.clone()));this.set('Pelvis',o.qp.clone().multiply(rq.Pelvis));
    this.set('Spine',o.qp.clone().slerp(o.qc,.25).multiply(rq.Spine));this.set('Spine1',o.qp.clone().slerp(o.qc,.62).multiply(rq.Spine1));this.set('Spine2',o.qc.clone().multiply(rq.Spine2));
    this.set('Neck',o.qc.clone().slerp(o.qh,.55).multiply(rq.Neck));this.set('Head',o.qh.clone().multiply(rq.Head));
    if(o.eye){const e=this.wp('Head').add(new V3(0,.085,.1).applyQuaternion(o.qh)),d=o.eye.clone().sub(e);p.position.copy(p.parent.worldToLocal(o.pel.clone().add(d)));p.updateMatrixWorld(true)}
    for(const s of'LR'){const h=o[s];this.arm(s,h,o.qc);if(h.foot){const cq=this.limb(s,'leg',h.foot,h.knee);this.set(s+'_Foot',(h.footQ||cq).clone().multiply(this.rq[s+'_Foot']))}}}
  arm(s,h,qc){const{B,rq,LM}=this;this.set(s+'_Clavicle',(h.cl||qc).clone().multiply(rq[s+'_Clavicle']));let w=h.hand.clone();if(h.gF)w.addScaledVector(h.gF,-LM[s].grip*.9);const fq=this.limb(s,'arm',w,h.elbow);LM[s].fq=fq;const hq=h.gF?qF(h.gF,h.gA).multiply(LM[s].hq):fq;this.set(s+'_Hand',hq.clone().multiply(rq[s+'_Hand']));
      const fc=h.fc,cu=h.gF?h.curl||1:.35,sg=s==='L'?1:-1;for(let f=1;f<5;f++)for(const[j,a]of[['',.62],['1',1.35],['2',1.9]]){const k=fc?fc[f-1]:f===1&&h.trig?.45:1,n=s+'_Finger'+f+j;if(B[n])this.set(n,hq.clone().multiply(new Q4().setFromAxisAngle(LM[s].ac,sg*a*cu*k)).multiply(rq[n]))}
      if(h.gF)for(const[j,a]of s==='R'?[['0',-.5],['01',-.1],['02',.15]]:[['0',.9],['01',.7],['02',.8]]){const n=s+'_Finger'+j;if(B[n])this.set(n,hq.clone().multiply(new Q4().setFromAxisAngle(LM[s].ac,sg*a*(fc?fc[4]:1))).multiply(rq[n]))}}
  setGun(k){if(this.gk===k)return;this.gk=k;const C=this.gc=this.gc||{},u=this.gu||'foe'/* whose finish is on it */,id=u==='foe'?k:u+k;if(this.gm)this.gun.remove(this.gm);if(!C[id]){const g=C[id]=Kit.gun(k,u);if(!HOLD[k])g.scale.setScalar(1.2);g.traverse(m=>{if(m.isMesh)m.castShadow=true})}this.gm=C[id];this.gun.add(this.gm);this.muz=new V3(...(HOLD[k]?HOLD[k].muzzle:[0,.1,0]));this.swT=.22}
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
  // only the soldier's kind of helmet comes off and is left off without armour. A fire helmet, a cap or a hard hat is part of the character
  helmet(on){this.hatOn=on;const m=this.hatM;if(m)m.visible=on;return m}
  // bullets still knock a fallen body about
  shove(o,d,max,pow=1){const f=this.fall;if(!f)return null;let best=max,hit=null;for(const k in f.p){if(k[0]==='g')continue;const a=f.p[k].a,t=(a.x-o.x)*d.x+(a.y-o.y)*d.y+(a.z-o.z)*d.z,x=a.x-o.x-d.x*t,y=a.y-o.y-d.y*t,z=a.z-o.z-d.z*t,r=/Spine2|Pelvis/.test(k)?.24:.17;if(t>0&&t<best&&x*x+y*y+z*z<r*r){best=t;hit=k}}
    if(!hit)return null;for(const k in f.p){const w=k[0]==='g'?0:k===hit?1:f.p[k].a.distanceTo(f.p[hit].a)<.45?.4:0;if(w){f.p[k].o.addScaledVector(d,-3.2*pow*w/120);f.p[k].o.y-=1.3*pow*w/120}}f.t=Math.min(f.t,2.5);return best}
  // a: position, speed, angles, crouch
  walk(a,dt){const gd=a.kn===2&&a.gad?'g_'+a.gad:'';this.setGun(gd||(a.kn===2&&CLIPS.mol?'mol':a.kn?a.kk||'fly':a.g));this.swT=Math.max(0,(this.swT||0)-dt);this.slT=(this.slT||0)+dt;const st=this.gs,flip=eul(0,a.yaw+Math.PI,0),air=!a.ground;this.t+=dt;this.kick=Math.max(0,this.kick-dt*9);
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
    const gq=qa.clone(),rl=a.relT>0?Math.sin(clamp(a.relT/a.G.rel,0,1)*Math.PI):0;if(rl)gq.multiply(eul(rl*.35,rl*.3,-rl*.4));gq.multiply(eul(this.kick*.045-this.swT*2+jolt*.3,(this.flS||0)*jolt*.35,0));if(a.kn&&!gd)this.holdK(o,a,eye,fw,rt,up,m,v);else this.hold(o,gd||a.g,eye,gq,this.kick*.035-this.swT*.9);
    if(rl>.25)o.L.hand.addScaledVector(up,-.16*rl);
    o.R.elbow=rt.clone().multiplyScalar(.75).addScaledVector(up,-1);o.L.elbow=rt.clone().multiplyScalar(-.35).addScaledVector(up,-1);
    for(const s of'LR'){const k=s==='R'?1:-1,ph=(this.ph+(k>0?0:.5))%1,sw=ph>=.5,u=sw?(ph-.5)*2:ph*2,off=sw?lerp(-A,A,u*u*(3-2*u)):lerp(A,-A,u);let lf=sw?Math.sin(u*Math.PI)*(.05+v*.028):0;
      const base=P.clone().addScaledVector(rt,k*(.13+cr*.05)).addScaledVector(fw,(k<0?.14:-.14)*(1-m)*(1+cr*.7)-.04);base.addScaledVector(dir,off*m);base.y+=this.ankY+lf*m;{const j=this.air;base.y+=(.16+(k>0?.12:0))*j;base.addScaledVector(fw,-.12*(k>0?1:-.3)*j)}
      o[s].foot=base;o[s].knee=fw.clone().addScaledVector(rt,k*(.22+cr*.25)+(1-m)*(k>0?.35:0));o[s].footQ=eul(0,a.yaw+Math.PI-k*.16*(1)-(1-m)*(k>0?.5:0),0).multiply(eul(sw?Math.sin(u*Math.PI)*.7*m:cr*(k>0?.55:0),0,0))}
    this.pose(o);this.mkCaps();if(this.gs.f)this.gs.f=0}
  mkCaps(){if(this.hit)this.onHit(()=>this.caps1());else this.caps1()}
  caps1(){const J=n=>this.wp(n),c=[],q=this.B.Head.getWorldQuaternion(new Q4()).multiply(this.rq.Head.clone().invert()),h=J('Head'),hc=h.clone().add(new V3(0,.085,.02).applyQuaternion(q)),ht=h.clone().add(new V3(0,.135,.0).applyQuaternion(q)),pu=(p,a,b,r)=>c.push([p,a.x,a.y,a.z,b.x,b.y,b.z,r]);
    pu('head',hc,ht,.118);const s2=J('Spine2'),nk=J('Neck'),pl=J('Pelvis'),s1=J('Spine1');pu('chest',s2,nk.clone().lerp(s2,.25),.175);pu('belly',pl,s1,.165);
    for(const s of'LR'){pu('chest',J(s+'_UpperArm'),J(s+'_Forearm'),.062);pu('chest',J(s+'_Forearm'),J(s+'_Hand'),.052);pu('leg',J(s+'_Thigh'),J(s+'_Calf'),.092);pu('leg',J(s+'_Calf'),J(s+'_Foot'),.07)}this.caps=c;this.headAt=hc}
  // ---- after the kill the body is a loose chain of joints with weight. It starts from exactly the pose it was in, keeps the speed it ran with, and the part that was hit takes most of the bullet.
  // part: where it was hit. pow: how hard the gun pushes (PUSH in main.js). Chance only here, so a clip can repeat it
  die(vel,hit,part,pow=1){const J={},R=Math.random,f=this.fall={p:{},l:[],t:0,acc:0};this.caps=[];for(const n of['Pelvis','Spine2','Neck','Head'])J[n]=this.wp(n);for(const s of'LR')for(const n of LIMBS)J[s+n]=this.wp(s+'_'+n);
    const fw=new V3().crossVectors(J.LThigh.clone().sub(J.RThigh),_uy).normalize(),rt=new V3(-fw.z,0,fw.x),d=hit.clone();d.y*=.4;const head=part==='head',leg=part==='leg',burnt=part==='fire'||part==='self',sd=R()<.5?'L':'R',K=head?{b:.45,a:5.2,r:.3,dn:1.5,kn:1.5,tw:.5}:leg?{b:.3,a:4.6,r:.34,dn:.5,kn:0,tw:1.2}:burnt?{b:.2,a:.4,r:.5,dn:.9,kn:1,tw:.8}:{b:.85,a:3.1,r:.4,dn:.7,kn:.8,tw:1.4};
    // the spot that was hit. Off the middle it turns the body
    const at=head?J.Head.clone():leg?J[sd+'Calf'].clone():J.Spine2.clone().addScaledVector(rt,(R()-.5)*.34),sway=(R()-.5)*K.tw,face=d.dot(fw);
    for(const k in J){const up=/Head|Neck|Spine2|Arm|Fore/.test(k),v=vel.clone().setY(Math.min(vel.y,2)).addScaledVector(d,K.b*pow+K.a*pow*Math.exp(-J[k].distanceToSquared(at)/K.r/K.r));
      if(/Pelvis|Thigh/.test(k))v.y-=K.dn;if(/Calf/.test(k))v.addScaledVector(fw,K.kn*(k[0]===sd?1.25:.6));// the knees give way, one before the other
      if(leg&&up)v.addScaledVector(fw,1.1);if(up)v.addScaledVector(rt,sway*(k[0]==='L'?1.2:.7));const q=/Hand|Fore/.test(k)?1.5:/Foot/.test(k)?.2:.5;v.add(_dv.set((R()-.5)*q,(R()-.5)*q*.7,(R()-.5)*q));if(/Hand/.test(k)&&!head&&face<0)v.addScaledVector(d,-.9*pow);// the arms are left behind by the chest
      f.p[k]={a:J[k].clone(),o:J[k].clone().addScaledVector(v,-1/120)}}
    // [one joint, other joint, distance, how strict, only closer than this is not allowed, for how many seconds it holds]
    const c=(a,b,k=1,min=0,T=0)=>f.l.push([a,b,J[a].distanceTo(J[b]),k,min,T]);for(const s of'LR'){const o=s==='L'?'R':'L';c(s+'UpperArm',s+'Forearm');c(s+'Forearm',s+'Hand');c(s+'Thigh',s+'Calf');c(s+'Calf',s+'Foot');c('Neck',s+'UpperArm');c('Spine2',s+'UpperArm');c('Pelvis',s+'Thigh');c('Spine2',s+'Thigh',.5);c(s+'Hand',s+'UpperArm',1,.24);c(s+'Foot',s+'Thigh',1,.5);c(s+'Calf','Spine2',1,.5);c(s+'Foot','Pelvis',.6,.5);
      // an arm does not go through the chest, nor a leg through the other
      c(s+'Hand','Spine2',.5,.24);c(s+'Hand','Pelvis',.5,.2);c(s+'Hand','Head',.5,.2);c(s+'Forearm','Spine2',.5,.25);c(s+'Calf',o+'Foot',.5,.14)}
    c('LUpperArm','RUpperArm');c('LThigh','RThigh');c('Pelvis','Spine2');c('Spine2','Neck');c('Neck','Head');c('Pelvis','Neck',.7);c('Head','Spine2',.8);c('LCalf','RCalf',.5,.15);c('LFoot','RFoot',.5,.15);
    // for a moment the muscles still hold: a head shot goes limp at once, otherwise the body tips first and folds then
    if(!head){const T=leg?.16:burnt?.3:.2+R()*.12;for(const s of'LR'){if(!leg||s!==sd)c(s+'Foot',s+'Thigh',.35,0,T);c(s+'Hand',s+'UpperArm',.3,0,T*.8);c('Pelvis',s+'Calf',.3,0,T)}}
    // what was in the hands: three corners of it fall on their own, so it turns over, lands on an end and comes to lie flat
    const g=this.gun,b=this.gunBox(),q=g.getWorldQuaternion(new Q4()),o=g.getWorldPosition(new V3()),m=b.c.clone().applyQuaternion(q).add(o),gv=vel.clone().multiplyScalar(.8).addScaledVector(d,.5+.7*pow).addScaledVector(fw,.5);gv.y=.5+R()*.8;const w=new V3(R()-.5,(R()-.5)*1.4,R()-.5).normalize().multiplyScalar(3+R()*4);f.gq=b.q;f.gc=b.c;/* somebody close to a wall holds it partly in the wall: back out of it, or it hangs there */const hi={...hitInfo},S=J.Spine2;for(const l of b.P){const e=_fv.copy(l).applyQuaternion(q).add(o).sub(S),n=e.length();e.divideScalar(n);const t=cast(S,e,n+.03);if(t<n+.03){o.addScaledVector(e,t-n-.03);m.addScaledVector(e,t-n-.03)}}Object.assign(hitInfo,hi);
    b.P.forEach((l,i)=>{const a=J['g'+i]=l.clone().applyQuaternion(q).add(o),v=gv.clone().add(_dv.copy(a).sub(m).cross(w).negate());f.p['g'+i]={a:a.clone(),o:a.clone().addScaledVector(v,-1/120)}});c('g0','g1');c('g1','g2');c('g0','g2')}
  // the size of what is in the hands, seen from the hands: middle, two ends and the top, and how those three lie
  gunBox(){const C=Soldier.gb;if(C[this.gk])return C[this.gk];const B=new THREE.Box3(),t=new THREE.Box3(),i=this.gun.matrixWorld.clone().invert();this.gm.traverse(m=>{if(!m.isMesh||!m.visible||m.userData.crest)return;m.geometry.boundingBox||m.geometry.computeBoundingBox();B.union(t.copy(m.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(i,m.matrixWorld)))});
    const c=B.getCenter(new V3()),z=B.getSize(new V3()).multiplyScalar(.5).toArray(),n=[0,1,2].sort((a,b)=>z[b]-z[a]),e=(k,l)=>new V3().setComponent(n[k],Math.max(l,z[n[k]]*.94));const P=[c.clone().add(e(0,.08)),c.clone().sub(e(0,.08)),c.clone().add(e(1,.05))];return C[this.gk]={c,P,q:_fr(P[0].clone().sub(P[1]),P[2].clone().sub(c)).invert()}}
  static gb={};
  drop(dt){const f=this.fall,P=f.p;/* its clock runs in the same steps, or it would fall differently at another frame rate, and in a clip */f.acc=f.t>=4?0:f.acc+Math.min(dt,.05);while(f.acc>1/120){f.acc-=1/120;f.t+=1/120;this.fallStep(f,P)}
    const J=k=>P[k].a,o={},lx=J('LThigh').clone().sub(J('RThigh')),up=J('Spine2').clone().sub(J('Pelvis')),sx=J('LUpperArm').clone().sub(J('RUpperArm')),u2=J('Neck').clone().sub(J('Pelvis')).normalize();this.edge.value=Math.max(0,1-f.t*5);// the coloured edge is for somebody who can still shoot
    o.pel=J('Pelvis').clone();o.qp=_fr(lx,up);o.qc=_fr(sx,u2);o.qh=_fr(sx,J('Head').clone().sub(J('Neck')).normalize().lerp(u2,.5));
    for(const s of'LR')o[s]={hand:J(s+'Hand').clone(),elbow:J(s+'Forearm').clone().sub(J(s+'UpperArm')).normalize(),foot:J(s+'Foot').clone(),knee:J(s+'Calf').clone().sub(J(s+'Thigh')).normalize()};
    this.pose(o);const m=J('g0').clone().add(J('g1')).multiplyScalar(.5),q=_fr(J('g0').clone().sub(J('g1')),J('g2').clone().sub(m)).multiply(f.gq);this.gun.quaternion.copy(q);this.gun.position.copy(m).sub(f.gc.clone().applyQuaternion(q))}
  // one step of 1/120 s
  fallStep(f,P){let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9,mv=0;
    for(const k in P){const q=P[k],a=q.a,o=q.o,g=k[0]==='g',s=g?.999:f.t>.9?.985:.9975,x=(a.x-o.x)*s,y=(a.y-o.y)*s,z=(a.z-o.z)*s;if(f.t>.9)mv=Math.max(mv,Math.abs(x)+Math.abs(y)+Math.abs(z));o.copy(a);a.x+=x;a.y+=y-(g?15.2:13)/14400;a.z+=z;x0=Math.min(x0,a.x);y0=Math.min(y0,a.y);z0=Math.min(z0,a.z);x1=Math.max(x1,a.x);y1=Math.max(y1,a.y);z1=Math.max(z1,a.z)}
    // lies still: done, until a bullet moves it again
    if(f.t>.9&&mv<.0009){f.still=(f.still||0)+1;if(f.still>24){f.t=Math.max(f.t,4);f.acc=0;return}}else f.still=0;
    const near=BOX.filter(b=>b.a[0]<x1+.3&&b.b[0]>x0-.3&&b.a[1]<y1+.3&&b.b[1]>y0-.3&&b.a[2]<z1+.3&&b.b[2]>z0-.3);
    // joints are not oiled: what hangs together soon moves together
    for(const[a,b,,k,min,T]of f.l)if(k===1&&!min&&!T&&a[0]!=='g'){const A=P[a],C=P[b];_dv.copy(C.a).sub(C.o).sub(A.a).add(A.o).multiplyScalar(.02);A.o.sub(_dv);C.o.add(_dv)}
    /* not any more once it lies: that would slowly lift an arm off the floor */const tb=f.t<.5?.5:Math.max(0,.5-(f.t-.5)*1.6);for(let i=0;i<8;i++){for(const[a,b,l,k,min,T]of f.l){const A=P[a].a,C=P[b].a;let t=l,s=k;if(T){if(f.t>=T)continue;s=k*(1-f.t/T)}_dv.copy(C).sub(A);const L=_dv.length()||1e-4;if(min){if(L>min)continue;t=min}const wa=HEAVY[a]||1,wb=HEAVY[b]||1;_dv.multiplyScalar((L-t)/L*s/(wa+wb));A.addScaledVector(_dv,wa);C.addScaledVector(_dv,-wb)}
      // knees fold forward and elbows back, never the other way
      _fv.copy(P.LThigh.a).sub(P.RThigh.a).cross(_dv.copy(P.Spine2.a).sub(P.Pelvis.a)).normalize();if(tb){for(const s of'LR')bend(P[s+'Thigh'],P[s+'Calf'],P[s+'Foot'],_fv,-.01,tb);_fv.copy(P.LUpperArm.a).sub(P.RUpperArm.a).cross(_dv.copy(P.Neck.a).sub(P.Pelvis.a)).normalize().negate();for(const s of'LR')bend(P[s+'UpperArm'],P[s+'Forearm'],P[s+'Hand'],_fv,-.07,tb)}
      for(const k in P){const q=P[k],x=q.a,o=q.o,r=THICK[k]||(k[0]==='g'?.022:.06);for(const b of near){const a=b.a,e=b.b;if(x.x>a[0]-r&&x.x<e[0]+r&&x.y>a[1]-r&&x.y<e[1]+r&&x.z>a[2]-r&&x.z<e[2]+r){const w=[x.x-a[0]+r,e[0]+r-x.x,1e9,e[1]+r-x.y,x.z-a[2]+r,e[2]+r-x.z];let m=0;for(let i=1;i<6;i++)if(w[i]<w[m])m=i;const c='xyz'[m>>1],u=c==='x'?'y':'x',v=c==='z'?'y':'z',h=w[m];const vn=x[c]-o[c];x[c]+=m&1?h:-h;
          // it does not bounce (a gun a little), and it rubs: the harder it is pressed down, the sooner it stops
          o[c]=x[c]+(k[0]==='g'&&!i&&Math.abs(vn)>.012?vn*.25:0);const tu=x[u]-o[u],tv=x[v]-o[v],l=Math.hypot(tu,tv)||1e-9,g=Math.min(1,(c==='y'?.75:.3)*h/l);o[u]+=tu*g;o[v]+=tv*g}}}}}
  revive(){this.fall=null;this.edge.value=1;this.flT=9;this.helmet(true);this.kick=0;this.ph=0}
}
// parts that share a skeleton in the model share one in the copy too, so the joints are worked out once a frame and not once for every part
function cloneSkin(src){const map=new Map(),sk=new Map(),c=src.clone(),w=(a,b)=>{map.set(a,b);a.children.forEach((k,i)=>w(k,b.children[i]))};w(src,c);src.traverse(o=>{if(!o.isSkinnedMesh)return;const n=map.get(o);let k=sk.get(o.skeleton);if(!k)sk.set(o.skeleton,k=new THREE.Skeleton(o.skeleton.bones.map(b=>map.get(b)),o.skeleton.boneInverses));n.skeleton=k;n.bindMatrix.copy(o.bindMatrix);n.bindMatrixInverse.copy(o.bindMatrixInverse)});return c}
