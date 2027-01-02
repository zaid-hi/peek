// Power-ups: key 4 is one odd thing you buy with coins. In every kind of match, with up to four players.
// Loaded after late.js, so its models never count as something still on its way.
// Whoever uses one tells the other page with a {k:'gd'} message and both play it out. Each page works out only what happens to its own player, as with fire.
// Shared clips depend on this order: add new ones only at the end, and never change what a recorded value or a number in a clip frame (replay.js) means.
const GIT={
 decoy:{n:'Decoy',c:1,u:1,d:'A copy of you runs ahead'},
 ice:{n:'Ice gun',c:1,u:3,d:'Shoot the floor, it turns to ice'},
 web:{n:'Spider web',c:2,u:3,d:'Half blinds them for 1.5 seconds',old:1/* not sold any more. Only old clips still have it */},
 grap:{n:'Grapple',c:2,u:4,d:'Pulls you there, guns still work'},
 shrink:{n:'Shrink gun',c:3,u:1,d:'Half your size for 10 seconds'},
 tp:{n:'Teleport',c:3,u:2,d:'You go where you shoot'},
 rpg:{n:'RPG',c:4,u:1,d:'One rocket. Jump with it too'}};
const GKEY=Object.keys(GIT),GSELL=GKEY.filter(k=>!GIT[k].old),GSET={
 start:2,win:2,lose:3,draw:2,kill:1,death:1,max:9,// coins: for a round, or for a kill and a death where there are no rounds
 ice:{r:2.3,t:14,grip:.1,far:30},web:{blind:1.5,t:3,far:30,fat:.16},grap:{far:30,v:15,t:2.6,top:4.7},
 shrink:{s:.5,t:10},tp:{wait:.45,far:40},rpg:{v:25,r:3.8,d:125,self:.45,push:11.5},decoy:{t:10}};

/* ---------- models ---------- */
// gun space as in body.js: right, up, towards the shooter. Side outlines cut out of sheet and bevelled, so edges catch the light
const GMOD={m:{},mat(c,m=0,r=.55,e){const k=[c,m,r,e].join();return this.m[k]||(this.m[k]=new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,...(e?{emissive:e,emissiveIntensity:1.6}:{})}))},
 made:{},make(k){if(this.made[k])return this.made[k];const g=new THREE.Group(),part={},P=(n,o,x=0,y=0,z=0)=>{const q=part[n]||(part[n]=(()=>{const q=new THREE.Group();q.name=n;g.add(q);return q})());o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;q.add(o);return o};
  const poly=this.mat('#1d1f21',0,.58),dark=this.mat('#303235',.75,.42),steel=this.mat('#85888b',.95,.3),rub=this.mat('#131415',0,.9);
  // pts: [forwards, up] in millimetres
  const cut=(pts,w,m)=>{const s=new THREE.Shape(pts.map(([a,b])=>new THREE.Vector2(a/1000,b/1000))),b=.0022,e=new THREE.ExtrudeGeometry(s,{depth:w-b*2,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:4});e.translate(0,0,-(w-b*2)/2);e.rotateY(Math.PI/2);return new THREE.Mesh(e,m)};
  const cyl=(r,l,m,r2=r,n=24)=>{const c=new THREE.CylinderGeometry(r2,r,l,n);c.rotateX(-Math.PI/2);return new THREE.Mesh(c,m)},tor=(R,r,m)=>new THREE.Mesh(new THREE.TorusGeometry(R,r,10,32),m);
  const frame=(top=12)=>{P('body',cut([[-52,4],[-40,-4],[-62,-102],[-26,-108],[-10,-34],[2,-30],[40,-30],[46,-8],[124,-6],[128,top],[-50,top]],.026,poly));P('body',cut([[-46,-16],[-61,-96],[-31,-101],[-17,-32]],.0305,rub));P('body',cut([[6,-27],[10,-10],[14,-10],[12,-27]],.007,steel))};
  if(k==='rpg'){P('body',cyl(.021,.74,this.mat('#4c5138',.25,.55)),0,.035,.06);P('body',cyl(.033,.24,this.mat('#3f2918',0,.6)),0,.035,.1);P('body',cyl(.024,.16,dark,.046),0,.035,.47).rotation.y=Math.PI;
    for(const z of[-.3,-.04,.235,.39])P('body',cyl(.0245,.014,dark),0,.035,z);P('body',cut([[-20,14],[-42,-84],[-12,-90],[6,-20],[44,-16],[44,14]],.026,this.mat('#372314',0,.62)));P('body',cut([[92,14],[74,-78],[100,-82],[120,14]],.026,this.mat('#372314',0,.62)));P('body',cut([[10,-16],[12,-4],[16,-4],[15,-18]],.007,steel));
    P('body',cut([[30,56],[30,92],[78,92],[78,56]],.03,dark),-.02);P('body',cyl(.011,.06,this.mat('#24344a',1,.05)),-.02,.078,-.055);
    const gr=this.mat('#56613a',.2,.5);P('rocket',cyl(.014,.16,dark),0,.035,-.38);P('rocket',cyl(.041,.1,gr,.03),0,.035,-.53);P('rocket',cyl(.028,.05,gr,.041),0,.035,-.455);P('rocket',cyl(.03,.1,gr,.007),0,.035,-.63);P('rocket',cyl(.0415,.01,this.mat('#c89b2c',0,.5)),0,.035,-.482)}
  else{frame(k==='grap'?16:12);
    if(k==='ice'){P('body',cut([[-48,14],[-44,40],[96,40],[112,14]],.03,dark));P('body',cyl(.0095,.07,steel),0,.026,-.145);P('body',cyl(.016,.03,steel,.011),0,.026,-.118);P('body',cyl(.021,.105,this.mat('#a9dff2',.1,.12,'#1f7ea6')),0,.064,-.018);for(const z of[.038,-.074])P('body',cyl(.0235,.014,steel),0,.064,z);P('body',tor(.0135,.003,this.mat('#d5f4ff',0,.3,'#57c8f2')),0,.026,-.181)}
    if(k==='web'){P('body',cut([[-48,14],[-40,36],[84,36],[110,14]],.032,this.mat('#8d1c1f',.35,.38)));for(const x of[-.0175,.0175]){P('body',cyl(.0125,.1,this.mat('#e9ecee',0,.25,'#3a3f44')),x,.05,0);P('body',cyl(.014,.012,steel),x,.05,-.052);P('body',cyl(.014,.012,steel),x,.05,.046)}P('body',cyl(.011,.05,steel,.018),0,.024,-.135);P('body',cyl(.0125,.004,rub),0,.024,-.1615)}
    if(k==='grap'){P('body',cut([[-46,18],[-40,42],[70,42],[92,18]],.03,this.mat('#c0892a',.25,.45)));const d=P('spin',cyl(.026,.024,steel),0,0,0);d.rotation.y=Math.PI/2;d.geometry=d.geometry.clone();const r=P('spin',cyl(.0285,.016,this.mat('#3b3e40',.5,.7)),0,0,0);r.rotation.y=Math.PI/2;part.spin.position.set(0,-.018,-.074);P('body',cyl(.013,.1,dark),0,.026,-.13);
      P('hook',cyl(.007,.08,steel),0,.026,-.2);for(let i=0;i<3;i++){const a=i/3*TAU+.5,q=new THREE.Group();const c=new THREE.Mesh(new THREE.TorusGeometry(.024,.0038,8,14,2.5),steel);c.rotation.set(0,Math.PI/2,0);c.position.set(0,.024,0);q.add(c);q.rotation.z=a;q.traverse(o=>{o.castShadow=true});P('hook',q,0,.026,-.235)}}
    if(k==='shrink'){P('body',cut([[-48,14],[-42,38],[60,38],[88,14]],.031,this.mat('#c9ccce',.6,.34)));const v=this.mat('#f2b8ff',0,.3,'#c23bea');P('body',cyl(.009,.1,this.mat('#eec3ff',0,.1,'#7b1f9c')),0,.027,-.135);[.026,.02,.014].forEach((R,i)=>{P('body',tor(R,.0042,steel),0,.027,-.1-i*.034);P('body',tor(R-.0045,.0016,v),0,.027,-.1-i*.034)});P('body',cyl(.006,.05,v),.012,.045,.01)}
    if(k==='tp'){P('body',cut([[-48,14],[-38,34],[70,34],[90,14]],.03,this.mat('#2b2735',.5,.4)));const o=P('spin',new THREE.Mesh(new THREE.IcosahedronGeometry(.021,2),this.mat('#1a0f2e',.3,.1,'#5a2bd0')));part.spin.position.set(0,.03,-.135);for(let i=0;i<3;i++){const c=P('body',new THREE.Mesh(new THREE.TorusGeometry(.034,.0036,8,16,2.3),steel),0,.03,-.135);c.rotation.set(0,Math.PI/2,0);c.rotation.order='ZYX';c.rotation.z=i/3*TAU+.5}}
    if(k==='decoy'){P('body',cut([[-48,14],[-42,34],[84,34],[104,14]],.032,this.mat('#3c4a50',.5,.42)));P('body',cyl(.026,.03,steel,.03),0,.032,-.125);P('body',cyl(.023,.006,this.mat('#bdf6ff',0,.1,'#1fb6d6')),0,.032,-.142);for(const x of[-.0172,.0172])P('body',cut([[-30,20],[-28,27],[70,27],[74,20]],.002,this.mat('#9beeff',0,.3,'#1fb6d6')),x)}}
  return this.made[k]=g}};
for(const k of GKEY)HOLD['g_'+k]=k==='rpg'?{...PR,Lf:[.3,.1,-.95],La:[0,-1,-.1],R:[.012,-.036,.03],L:[-.004,-.036,-.088],ML:[0,-.1,0],muzzle:[0,.035,-.68],port:[0,0,0],at:[.1,-.105,-.34],body:[.09,-.03,-.24],fl:.1}:{...PR,R:[.012,-.036,.036],L:[-.026,-.054,.018],ML:[0,-.13,.055],muzzle:[0,.027,-.2],port:[0,0,0],at:[.075,-.11,-.38],fl:.1};
{const kg=Kit.gun,kh=Kit.here;Kit.here=function(k){return k.startsWith('g_')||kh.call(this,k)};Kit.gun=function(k,u){if(!k.startsWith('g_'))return kg.call(this,k,u);const g=GMOD.make(k.slice(2)).clone();for(const c of g.children)c.userData.home=c.position.clone();return g}}

/* ---------- in the hands ---------- */
{const V_=View.prototype,st=V_.stance;V_.stance=function(){const n=this.name;if(!n||!n.startsWith('g_'))return st.call(this);this.name='usp';try{st.call(this)}finally{this.name=n}};
 V_.useIt=function(k=1){this.gkT=0;this.gkS=k};
 V_.gadget=function(a,dt,G,w){const{P,H}=G.userData,t=this.gkT=(this.gkT??9)+dt,u=1-ease(this.shT/.38),kk=(t<.03?t/.03:Math.exp(-(t-.03)*9))*(this.gkS||1);this.tr.visible=false;
  const x=w.sx+w.bx*.0065-w.ln*.007,y=w.sy-w.by*.0042+w.br*.0012+w.jy-w.cr*.006-u*.2+kk*.01,z=w.fb*.012+kk*.055+u*.04,rx=-w.sy*.9+w.jy*1.4+kk*.2-u*.8,ry=w.sx*1.3+w.bx*.006+.02+u*.3,rz=w.sx*1.5-w.ln*.055+w.bx*.012+u*.35,at=H.at;
  if(P.spin)P.spin.rotation[this.name==='g_grap'?'x':'y']+=dt*(this.name==='g_grap'?GAD.hooked(a)?30:0:1.6+kk*20);if(P.hook)P.hook.visible=!GAD.hooked(a);if(P.rocket)P.rocket.visible=a.nade>0;
  G.rotation.set(rx,ry,rz,'YXZ');_a.set(...at);_b.copy(_a).applyEuler(G.rotation);G.position.set(at[0]-_b.x+x+.03,at[1]-_b.y+y,at[2]-_b.z+z+.03);G.updateMatrix();
  const d=v=>new V3(...v).applyQuaternion(G.quaternion).normalize(),pt=v=>new V3(v[0]+at[0],v[1]+at[1],v[2]+at[2]).applyMatrix4(G.matrix);
  this.arms({hand:pt([H.R[0],H.R[1],H.R[2]+.026]),gF:d(H.Rf),gA:d(H.Ra),trig:1,fc:null,elbow:new V3(.8,-1,.2)},{hand:pt(H.L),gF:d(H.Lf),gA:d(H.La),fc:null,elbow:new V3(-.55,-1,.1)})}}
// a body of another size: posed as always, then the whole of it is made smaller around the feet
{const P=Soldier.prototype,wk=P.walk,di=P.die,rs=P.revive,whole=s=>{if(!s.szd)return;s.szd=0;s.root.scale.setScalar(1);s.root.position.set(0,0,0);s.root.updateMatrixWorld(true)};
 P.walk=function(a,dt){whole(this);wk.call(this,a,dt);const s=a.sz||1;if(s>.999)return;const x=a.p.x,y=a.p.y-(a.up||0),z=a.p.z,r=this.root,q=(v,o)=>o+(v-o)*s;this.szd=1;r.scale.setScalar(s);r.position.set(x,y,z).multiplyScalar(1-s);r.updateMatrixWorld(true);
  for(const c of this.caps){for(const i of[1,4]){c[i]=q(c[i],x);c[i+1]=q(c[i+1],y);c[i+2]=q(c[i+2],z)}c[7]*=s}this.headAt.set(q(this.headAt.x,x),q(this.headAt.y,y),q(this.headAt.z,z))};
 P.die=function(...a){whole(this);return di.apply(this,a)};P.revive=function(){whole(this);return rs.call(this)}}

const GAD=(()=>{
let on=false,coins=0,fresh=false,leave=0,hitO=0;
let ice=[],webs=[],rk=[],dec=[null,null,null,null],hook=[null,null,null,null],tps=[null,null,null,null],mark=null,predict=[],T=0;
// players by number: 0 you, 1 to 3 the others in the order of DM.all. In a duel 1 is the opponent. Clips number them the same way
const ALL4=[0,1,2,3],there=o=>!o||(DM.on?!!DM.all[o-1].name:o===1),pals=(a,b)=>a===b||!!DM.team&&(!a||a===3)===(!b||b===3),rivals=o=>ALL4.filter(i=>there(i)&&!pals(i,o)&&!who(i).dead),body=o=>REP.on?REP.state.B[o]:o?DM.on?DM.all[o-1].s:foeS:null;
// in a room a message names people by their seat
const seat=o=>net.room?o?DM.all[o-1].id:net.room.id:o,bySeat=s=>!net.room?0:s===net.room.id?0:DM.all.findIndex(q=>q.id===s&&q.name)+1||-1;
// for a moment the rest of the game takes this one for the opponent
const as=(o,f)=>{if(!DM.on||!o)return f();const k=DM.cur;DM.use(DM.all[o-1]);try{return f()}finally{DM.use(k)}};
const own=a=>a===me?0:DM.on?DM.all.findIndex(q=>q.a===a)+1:1,who=o=>REP.on?REP.state.A[o]||REP.state.A[0]||me:o?DM.on?DM.all[o-1].a:foe:me,arr=v=>[+v.x.toFixed(3),+v.y.toFixed(3),+v.z.toFixed(3)],vec=a=>new V3(a[0],a[1],a[2]),fin=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite),up=new V3(0,1,0);

/* ---------- drawing ---------- */
let B=null;
const tex2=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
function build(){if(B)return;const s=W.scene,r=mulb(7);B={p:[],pi:0,beam:[],bi:0};
  for(let i=0;i<(MOB?30:70);i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:fx.soft,transparent:true,depthWrite:false}));m.visible=false;s.add(m);B.p.push({m,t:9,l:1,v:new V3()})}
  const cg=new THREE.CylinderGeometry(1,1,1,8,1,true);cg.rotateX(Math.PI/2);for(let i=0;i<6;i++){const m=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));m.visible=false;m.frustumCulled=false;s.add(m);B.beam.push({m,t:9,l:.3})}
  B.rope=ALL4.map(()=>{const m=new THREE.Mesh(cg,new THREE.MeshStandardMaterial({color:'#2a2a28',roughness:.8}));m.visible=false;m.frustumCulled=false;s.add(m);return m});
  const frost=tex2(256,(x,n)=>{const c=n/2;let g=x.createRadialGradient(c,c,0,c,c,c);g.addColorStop(0,'rgba(214,240,250,.72)');g.addColorStop(.75,'rgba(190,228,244,.66)');g.addColorStop(.93,'rgba(238,250,255,.85)');g.addColorStop(1,'rgba(240,250,255,0)');x.fillStyle=g;x.fillRect(0,0,n,n);x.strokeStyle='rgba(255,255,255,.55)';for(let i=0;i<26;i++){let X=r()*n,Y=r()*n,a=r()*TAU;x.lineWidth=.5+r()*1.3;x.beginPath();x.moveTo(X,Y);for(let j=0;j<7;j++){a+=(r()-.5)*1.3;X+=Math.cos(a)*n*.06;Y+=Math.sin(a)*n*.06;x.lineTo(X,Y)}x.stroke()}});
  B.ice=new THREE.MeshStandardMaterial({map:frost,transparent:true,roughness:.06,metalness:.05,envMapIntensity:1.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  const wt=tex2(256,(x,n)=>{const c=n/2,K=15,A=Array.from({length:K},(_,i)=>(i+(r()-.5)*.5)/K*TAU),L=A.map(()=>c*(.82+r()*.17));x.strokeStyle='rgba(246,248,250,.95)';x.lineCap='round';A.forEach((a,i)=>{x.lineWidth=2.2;x.beginPath();x.moveTo(c,c);x.lineTo(c+Math.cos(a)*L[i],c+Math.sin(a)*L[i]);x.stroke()});for(let q=1;q<9;q++){x.lineWidth=1.3;x.beginPath();for(let i=0;i<=K;i++){const a=A[i%K],b=A[(i+K-1)%K],l=q/9*L[i%K]*(.95+r()*.08),m=Math.atan2(Math.sin(a)+Math.sin(b),Math.cos(a)+Math.cos(b));if(!i)x.moveTo(c+Math.cos(a)*l,c+Math.sin(a)*l);else x.quadraticCurveTo(c+Math.cos(m)*l*.84,c+Math.sin(m)*l*.84,c+Math.cos(a)*l,c+Math.sin(a)*l)}x.stroke()}const g=x.createRadialGradient(c,c,0,c,c,c*.3);g.addColorStop(0,'rgba(250,252,253,.9)');g.addColorStop(1,'rgba(250,252,253,0)');x.fillStyle=g;x.fillRect(0,0,n,n)});
  B.web=new THREE.MeshStandardMaterial({map:wt,transparent:true,roughness:.5,side:2,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5});B.plane=new THREE.PlaneGeometry(1,1);
  B.foot=ALL4.map(()=>{const m=new THREE.Mesh(B.plane,B.web);m.visible=false;s.add(m);return m});
  // the rocket in the air is the one from the launcher
  B.rk=ALL4.map(()=>{const g=new THREE.Group(),q=GMOD.make('rpg').children.find(c=>c.name==='rocket').clone();q.position.set(0,-.035,.5);g.add(q);g.visible=false;s.add(g);return g});
  const mt=tex2(64,(x,n)=>{x.translate(n/2,n/2);x.rotate(Math.PI/4);x.strokeStyle='#ff4326';x.lineWidth=7;x.strokeRect(-15,-15,30,30)});B.mark=new THREE.Sprite(new THREE.SpriteMaterial({map:mt,depthTest:false,transparent:true,sizeAttenuation:false}));B.mark.scale.setScalar(.06);B.mark.renderOrder=20;B.mark.visible=false;s.add(B.mark);B.body=[]}
function puff(p,v,c,s0,s1,l,o=.8,map=0,g=0){const q=B.p[B.pi=(B.pi+1)%B.p.length],m=q.m;q.t=0;q.l=l;q.a=s0;q.b=s1;q.o=o;q.g=g;q.v.copy(v);m.position.copy(p);m.material.map=map?fx.smoke:fx.soft;m.material.color.set(c);if(!map)m.material.color.multiplyScalar(1.7);m.material.rotation=Math.random()*6;m.visible=true}
const spray=(p,n,c,k,sp,s0,s1,l,o,map,g,dir)=>{for(let i=0;i<n;i++){const v=new V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(sp*(.4+Math.random()*.8));if(dir)v.addScaledVector(dir,k);puff(p,v,c,s0,s1*(.7+Math.random()*.6),l*(.6+Math.random()*.7),o,map,g)}};
const lay=(m,a,b,w)=>{m.position.copy(a).add(b).multiplyScalar(.5);m.lookAt(b);m.scale.set(w,w,Math.max(.01,a.distanceTo(b)));m.visible=true};
function beam(a,b,c,w=.012,l=.28){const q=B.beam[B.bi=(B.bi+1)%B.beam.length];q.t=0;q.l=l;q.w=w;q.m.material.color.set(c).multiplyScalar(1.3);lay(q.m,a,b,w)}
// where it leaves the gun
function tip(o){if(!o&&!REP.on&&V.name&&V.name.startsWith('g_')){/* the gun is drawn with a lens of its own: where its mouth is in the arena's */const m=V.muzzle().applyQuaternion(_fq.copy(V.root.quaternion).invert()),r=Math.tan(cam.fov*D2R/2)/Math.tan(vcam.fov*D2R/2);m.x*=r;m.y*=r;return m.applyQuaternion(cam.quaternion).add(cam.position)};const s=o?body(o):null,a=who(o);if(s&&s.gk&&s.gk.startsWith('g_'))return s.gun.localToWorld(s.muz.clone());return a.eye().addScaledVector(a.dir(),.5).add(new V3(0,-.15,0))}

/* ---------- sound ---------- */
function snd(k,at){const s=SFX;if(!s.c)return;const t=s.t,d=s.dst(at||null,.2,at?5:3);d.gain.value=at?1.1:.6;
  if(k==='ice'){s.noise(d,t,.22,'highpass',3200,6500,.8,.7);s.tone(d,t+.03,.35,'sine',2100,3300,.12);s.noise(d,t+.14,.3,'bandpass',5200,2600,5,.5)}
  else if(k==='web'){s.noise(d,t,.13,'bandpass',1500,4200,1.4,1);s.noise(d,t+.11,.09,'lowpass',900,240,1,.9)}
  else if(k==='grap'){s.noise(d,t,.06,'lowpass',2400,500,.8,1);s.noise(d,t+.03,.35,'bandpass',2600,3900,6,.45);s.click(t+.16,2100,.6,at)}
  else if(k==='shrink'){s.tone(d,t,.5,'sine',420,1900,.3);s.tone(d,t,.5,'triangle',210,960,.18)}
  else if(k==='grow'){s.tone(d,t,.45,'sine',1700,380,.25)}
  else if(k==='tp'){s.noise(d,t,.5,'lowpass',240,1500,1.2,1.1);s.tone(d,t,.5,'sine',74,190,.6)}
  else if(k==='tpo'){s.noise(d,t,.3,'lowpass',1700,160,1,1.1);s.tone(d,t,.28,'sine',210,58,.6)}
  else if(k==='decoy'){s.tone(d,t,.16,'square',880,1320,.05);s.noise(d,t,.18,'bandpass',2400,5200,3,.4)}
  else if(k==='pop'){s.noise(d,t,.26,'bandpass',4800,800,2,.8);s.tone(d,t,.24,'sawtooth',900,120,.12)}
  else if(k==='fire'){d.gain.value*=1.5;s.noise(d,t,.5,'lowpass',2600,220,.7,1.2);s.tone(d,t,.2,'sine',120,45,1);s.noise(d,t+.05,.9,'bandpass',900,1500,1,.45)}
  else if(k==='boom'){const q=s.dst(at||null,.8,9);q.gain.value=1.7;s.noise(q,t,.05,'highpass',1500,700,.4,1.2);s.noise(q,t,.9,'lowpass',2200,70,.6,1.5);s.tone(q,t,.55,'sine',105,26,1.8)}
  else if(k==='no')s.click(t,1500,.35)}

/* ---------- things in the arena. act, boom and pop are written down for clips (replay.js) ---------- */
function act(o,i,d){build();if(d.e){const a=d.a?vec(d.a):tip(o),e=vec(d.e),n=d.n?vec(d.n):up;
    if(i==='ice'){beam(a,e,'#bfeeff',.018);spray(e,12,'#dff6ff',1.4,1.4,.05,.3,.5,.7,0,-.5,n);if(d.f)freeze(vec(d.f),d.s)}
    else if(i==='web'){beam(a,e,'#ffffff',.01,.4);if(d.w||d.h)bind(d.w?d.w-1:1-o);else{const m=new THREE.Mesh(B.plane,B.web);m.scale.setScalar(.9);m.position.copy(e).addScaledVector(n,.018);m.lookAt(e.clone().add(n));m.rotateZ(d.s||0);W.scene.add(m);webs.push({m,p:e,o,t:GSET.web.t})}}
    else if(i==='grap'){hook[o]={p:e,t:0,n,top:d.t,best:99,still:0};spray(e,5,'#e6d9b8',1,1,.03,.12,.25,.8,0,3,n)}
    else if(i==='tp'){beam(a,e,'#8d5cff',.014,.35);tps[o]={p:vec(d.to),t:GSET.tp.wait};spray(vec(d.to).add(new V3(0,.7,0)),12,'#2b1747',0,.7,.25,.9,.8,.75,1,-.3);snd('tp',vec(d.to))}}
  if(i==='loose')hook[o]=null;
  if(i==='shrink'){const a=who(o);a.szT=GSET.shrink.t;spray(a.p.clone().add(new V3(0,1,0)),14,'#d873ff',0,1.6,.04,.14,.5,.9)}
  if(i==='decoy')run1(o,d);
  if(i==='rpg'){const g=B.rk[o];rk=rk.filter(q=>q.o!==o);rk.push({o,p:vec(d.p),q:vec(d.p),d:vec(d.v).normalize(),t:0,g,late:d.l||0});g.visible=true;const s=vec(d.p);/* not in your own face */if(o||REP.on)spray(s,8,'#cfc9bd',-3,.9,.16,.7,.7,.6,1,-.3,vec(d.v));spray(s,5,'#ffbf6a',1,1.4,.1,.3,.13,1,0,0,vec(d.v))}
  if(i!=='loose'&&i!=='tp')snd(i==='rpg'?'fire':i,o||REP.on?who(o).p.clone().setY(who(o).p.y+1.3):null)}
// a round patch that stops at walls and edges: how far it reaches in 40 directions
function freeze(p,seed=1){const N=40,R=[],r=mulb(seed),w=[r()*6,r()*6];for(let i=0;i<N;i++){const a=i/N*TAU,m=GSET.ice.r*(1+.09*Math.sin(a*3+w[0])+.06*Math.sin(a*7+w[1]));let q=.1;for(;q<m;q+=.1){const x=p.x+Math.cos(a)*q,z=p.z+Math.sin(a)*q;if(inBox(x,p.y+.12,z))break;const g=floorAt(x,p.y+.3,z,.6);if(g===null||Math.abs(g-p.y)>.06)break}R.push(Math.min(q,m))}
  const v=[0,0,0],u=[.5,.5],ix=[];R.forEach((q,i)=>{const a=i/N*TAU,c=Math.cos(a),s=Math.sin(a),k=.5*Math.min(1,q/GSET.ice.r);v.push(c*q,0,s*q);u.push(.5+c*k,.5+s*k);ix.push(0,(i+1)%N+1,i+1)});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,B.ice);m.position.copy(p);m.position.y+=.012+ice.length*.002;m.receiveShadow=true;W.scene.add(m);ice.push({m,p,R,t:GSET.ice.t,a:0})}
const onIce=a=>a.ground&&ice.some(q=>{const x=a.p.x-q.p.x,z=a.p.z-q.p.z;if(Math.abs(a.p.y-q.p.y)>.15||x*x+z*z>9)return false;const i=Math.round(Math.atan2(z,x)/TAU*40+40)%40;return x*x+z*z<q.R[i]**2});
function bind(o){const a=who(o);if(!a||!o&&DM.on&&DM.safe>0)return;a.blind=GSET.web.blind;if(!o&&!REP.on)snd('web')}
function run1(o,d){let q=B.body[o];if(!q){q=B.body[o]={s:new Soldier(),a:new Actor()};W.scene.add(q.s.root)}const a=q.a,w=who(o),g=GUNS[d.g]?d.g:'ak';a.spawn([g,'usp'],d.p[0],d.p[2],d.y);a.p.set(...d.p);a.pp.copy(a.p);a.v.set(d.v[0],0,d.v[1]);a.hpSeen=100;/* it is the spitting image of whoever threw it */q.s.wear(REP.on?REP.ch(o):o?(DM.on?DM.all[o-1].s:foeS).want:S.char);q.s.revive();q.s.helmet(armor());q.s.col.value.set(REP.on||!pals(o,0)?S.enemy:'#35dbff');q.s.root.visible=true;q.t=GSET.decoy.t;q.st=0;q.sp=0;q.fool=undefined;dec[o]=q;spray(w.p.clone().add(new V3(0,1,0)),10,'#7be9ff',0,1.5,.04,.12,.35,.9)}
function pop(o){const q=dec[o];if(!q)return;dec[o]=null;q.s.root.visible=false;const p=q.a.p.clone();for(let i=0;i<4;i++)spray(p.clone().add(new V3(0,.35+i*.4,0)),6,'#7be9ff',0,1.9,.03,.1,.45,.95);snd('pop',p.setY(p.y+1))}
// somebody shot it: whoever it belongs to sees where they are
function popped(o,by=me){if(!dec[o])return;GAD.pop(o);if(!o){mark={t:2.6,a:by};tipFor('They fell for your decoy. You can see them.')}else if(by===me){tipFor('Bamboozled! That was a decoy, and now they know where you are.');if(bot)as(o,()=>bot.hear(me.p,true));else send('pop',seat(o))}}
function boom(p){build();spray(p,9,'#fff0c4',0,3.4,.5,1.7,.16,1);spray(p,12,'#ff9a3c',0,5,.35,1.3,.3,.95);spray(p,16,'#3b3733',0,2.4,.6,2.3,1.5,.7,1,-.7);spray(p,10,'#ffcf7a',0,10,.04,.02,.5,1,0,9);B.fl=1;B.flp=p.clone();snd('boom',p);const d=p.distanceTo(cam.position);if(+S.cm&&d<14)camD.v-=(1-d/14)*.9}
// each page: what this blast does to the players it looks after
function blast(q,p,hit){rk=rk.filter(x=>x!==q);q.g.visible=false;GAD.boom(p);const C=GSET.rpg,from=p.clone().addScaledVector(q.d,-.12);
  const on1=a=>{if(a.dead)return 0;const h=a.sz*lerp(1.7,1.25,a.cr),c=new V3(a.p.x,clamp(p.y,a.p.y+.1,a.p.y+h),a.p.z),d=a===hit?0:Math.max(0,c.distanceTo(p)-.3);if(d>C.r)return 0;if(a!==hit&&![.15,.55,.95].some(k=>free2(from.x,from.y,from.z,a.p.x,a.p.y+h*k,a.p.z)))return 0;return 1-d/C.r};
  const live=G.st==='live',way=a=>{const v=new V3(a.p.x-p.x,a.p.y+.9*a.sz-p.y,a.p.z-p.z);if(v.lengthSq()<1e-4)v.set(0,1,0);return v.normalize()},kick=(a,f,mine)=>{const v=way(a);a.v.addScaledVector(v,C.push*f*(mine?1:.7));a.v.y+=2.5*f;if(a.v.y>.7)a.ground=false;a.fling=1};
  for(const o of ALL4)if(dec[o]&&!pals(o,q.o)&&dec[o].a.p.distanceTo(p)<2){if(!q.o||!o)popped(o,who(q.o));else GAD.pop(o)}
  const fm=q.o&&pals(q.o,0)?0:on1(me),C1=o=>{/* where there are more than two, your own rocket hurts but does not finish you: nobody would get the kill */const mine=o===q.o,a=who(o);return d=>mine&&DM.on?Math.max(0,Math.min(d,Math.ceil(a.hp)-1)):d};
  if(fm){const mine=!q.o,d=C1(0)(Math.round(C.d*fm*(mine?C.self:1)));kick(me,fm,mine);if(live&&d>0)as(q.o,()=>hurtMe(d,way(me),mine?'self':'boom','g_rpg'))}
  for(const o of ALL4){if(!o||!there(o))continue;const a=who(o),mine=o===q.o,f=!mine&&pals(o,q.o)?0:on1(a);if(!f||!live)continue;if(!bot){if(!q.o)predict.push({o,t:1,hp:a.hpSeen??100});continue}
    const d=C1(o)(Math.round(C.d*f*(mine?C.self:1))),w=way(a);kick(a,f,mine);if(d<=0)continue;
    if(!q.o)as(o,()=>{LH={g:'g_rpg',dm:d,at:now()};RD.hits++;RD.dealt=(RD.dealt||0)+Math.min(d,foe.hp);ju.number(d,false,d>=foe.hp);gmark();hurtFoe(d,w,'boom')});
    else if(!mine)as(q.o,()=>DM.take(a,d,w,a.p.clone().setY(a.p.y+1),'boom','g_rpg',false));else if(DM.on)a.hp-=d;else hurtFoe(d,w,'self')}
  if(bot)DM.each(()=>bot.hear(p,false))}
const gmark=()=>{mk=mkL=.24;mkH=mkK=false};

/* ---------- every step ---------- */
function fits(a,x,y,z){return!a.hits(x,y+.01,z,a.sz*1.8)}
// before somebody moves: what size they are, what they stand on and what pulls them. live: this page moves them
function actor(a,dt,live=true){if(!on)return;const o=own(a);if(a.dead){hook[o]=tps[o]=null;a.blind=0;return}
  if(a.blind>0)a.blind-=dt;
  if(a.szT>0&&(a.szT-=dt)<=0)snd('grow',o?a.p:null);const w=a.szT>0?GSET.shrink.s:1;
  if(a.sz>w)a.sz=Math.max(w,a.sz-dt*2.4);else if(a.sz<w){const s=a.sz;a.sz=Math.min(w,s+dt*2.4);if(live&&!fits(a,a.p.x,a.p.y,a.p.z)){let ok=0;for(let r=.05;r<.45&&!ok;r+=.08)for(let i=0;i<8;i++){const x=a.p.x+Math.cos(i*.785)*r,z=a.p.z+Math.sin(i*.785)*r;if(fits(a,x,a.p.y,z)){a.p.x=x;a.p.z=z;ok=1;break}}if(!ok)a.sz=s}}
  const t=tps[o];if(t&&(t.t-=dt)<=0){tps[o]=null;const s=a.p.clone().add(new V3(0,.8,0));spray(s,12,'#2b1747',0,.9,.3,1,.7,.8,1,-.3);snd('tpo',s);if(live){a.p.copy(t.p);a.pp.copy(t.p);a.v.set(0,0,0);a.up=a.pup=0;hook[o]=null}spray(t.p.clone().add(new V3(0,.9,0)),10,'#7d4cf0',0,1.4,.05,.3,.4,.9)}
  if(!live){if(hook[o]&&(hook[o].t+=dt)>GSET.grap.t+.4)hook[o]=null;return}
  a.grip=onIce(a)?GSET.ice.grip:1;
  const h=hook[o];if(h){h.t+=dt;const C=GSET.grap,x=h.p.x-a.p.x,y=h.p.y-a.p.y-a.sz,z=h.p.z-a.p.z,l=Math.hypot(x,y,z)||1;h.still=l<h.best-.02?0:h.still+dt;h.best=Math.min(h.best,l);
    if(l<1.15||h.t>C.t||h.still>.3||h.t>.25&&a.in.jump){GAD.act(o,'loose',{});if(!o)send('loose',{});
      // close under a ledge: up and over it
      if(h.top!=null&&l<2.2&&h.top>a.p.y+.2&&!(h.t>.25&&a.in.jump&&l>2)){a.v.y=Math.min(10,Math.sqrt(2*GRAV*(h.top-a.p.y+.3)));a.ground=false;a.over={x:-h.n.x*3.6,z:-h.n.z*3.6,t:.75}}else if(a.v.y>5)a.v.y=5}
    else{const k=Math.min(1,dt*8);a.v.x+=(x/l*C.v-a.v.x)*k;a.v.y+=(y/l*C.v-a.v.y)*k+GRAV*dt;a.v.z+=(z/l*C.v-a.v.z)*k;if(a.ground&&y>.3){a.v.y=Math.max(a.v.y,3);a.ground=false}a.fling=.5}}
  if(a.over){a.v.x=a.over.x;a.v.z=a.over.z;if((a.over.t-=dt)<=0||a.ground)a.over=null}
  // nobody leaves the arena over the top
  const M=MAPS[G.mapI],X=M.W/2-HALF,Z=M.L/2-HALF;if(Math.abs(a.p.x)>X){a.p.x=clamp(a.p.x,-X,X);a.v.x=0}if(Math.abs(a.p.z)>Z){a.p.z=clamp(a.p.z,-Z,Z);a.v.z=0}
  // nor onto something nobody is meant to stand on, like the bridge in Underpass: lid is as high as feet go there, and a rocket jump stops rising at it
  if(a.p.y>M.lid){a.p.y=M.lid;if(a.v.y>0)a.v.y=0}}
function tick(dt){if(!on&&!REP.on)return;T+=dt;
  for(const L of[ice,webs])for(let i=L.length;i--;)if((L[i].t-=dt)<=0){W.scene.remove(L[i].m);if(L===ice)L[i].m.geometry.dispose();L.splice(i,1)}
  for(const o of ALL4){const q=dec[o];if(!q)continue;const a=q.a;if((q.t-=dt)<=0||G.st==='count'){GAD.pop(o);continue}a.in.f=q.st>.3?0:1;a.in.s=0;a.in.jump=a.in.crouch=0;a.tick(dt,false);q.st=a.speed<1.2&&q.t<GSET.decoy.t-.5?q.st+dt:q.st>.3?q.st:0;if(a.step-q.sp>1.85){q.sp=a.step;if(!q.st)SFX.step(a.p,o?1.15:.5,HEAR.foot(a.p))}}
  for(const q of[...rk]){q.q.copy(q.p);q.t+=dt;const L=GSET.rpg.v*(dt+Math.min(.15,q.late));q.late=0;const w=sweep(q.p,q.d,L,.04);if(REP.on){/* a clip has its own word for when it goes off */q.p.addScaledVector(q.d,Math.min(L,w));if(q.t>4){q.g.visible=false;rk=rk.filter(x=>x!==q)}continue}
    // online everybody's own page decides whether it met them, and says so
    let b=null,v=null;for(const o of net.live?rivals(q.o).filter(o=>!o):rivals(q.o)){const r=rayCaps(q.p,q.d,plainCaps(who(o)).map(c=>(c[7]+=.07,c)),(b?b.t:Math.min(L,w))+1e-3);if(r){b=r;v=who(o)}}const dc=hitDecoy(q.o,q.p,q.d,Math.min(L,w)+.05);
    if(b||dc){const p=q.p.clone().addScaledVector(q.d,b?b.t:dc);if(b&&net.live)send('met',net.room?{p:arr(p),s:seat(q.o)}:arr(p));blast(q,p,b?v:null)}
    else if(w<L||q.t>4)blast(q,q.p.clone().addScaledVector(q.d,Math.max(0,Math.min(L,w)-.02)));else q.p.addScaledVector(q.d,L)}
  if(REP.on)return;
  if(mark&&(mark.t-=dt)<=0)mark=null;if(leave>0&&(leave-=dt)<=0&&me.slot===3&&!me.dead){swap(me.lo[0]?0:1)}
  predict=predict.filter(q=>{const a=who(q.o),hp=a.hpSeen??100;if(hp<q.hp||a.dead){const d=Math.round(q.hp-Math.max(0,hp));if(d>0&&!a.dead){RD.hits++;RD.dealt=(RD.dealt||0)+d;as(q.o,()=>ju.number(d,false));gmark()}return false}return(q.t-=dt)>0});}
function draw(dt,k=1){if(!B||!on&&!REP.on)return;{const a=REP.on?REP.state.A[REP.state.view]:G.on?me:null;veil(a&&!a.dead?a.blind:0)}
  for(const q of B.p){if(q.t>q.l){q.m.visible=false;continue}q.t+=dt;const u=Math.min(1,q.t/q.l),m=q.m;q.v.y-=q.g*dt;q.v.multiplyScalar(Math.exp(-dt*(q.g>2?.6:2.6)));m.position.addScaledVector(q.v,dt);m.scale.setScalar(lerp(q.a,q.b,1-(1-u)**2));m.material.opacity=q.o*(1-u)}
  for(const q of B.beam){if(q.t>q.l){q.m.visible=false;continue}q.t+=dt;q.m.material.opacity=1-Math.min(1,q.t/q.l)}
  for(const q of ice){q.a=Math.min(1,q.a+dt*5);q.m.scale.set(q.a,1,q.a);if(q.t<1)q.m.scale.multiplyScalar(Math.max(.01,q.t))}for(const q of webs)if(q.t<.5)q.m.scale.setScalar(.9*Math.max(.01,q.t*2));
  for(const o of ALL4){const a=who(o),h=hook[o],r=B.rope[o],f=B.foot[o];if(!REP.on&&!there(o)){r.visible=f.visible=false;continue}if(h)lay(r,tip(o),h.p,.007);else r.visible=false;/* the web on a face, not in front of your own eyes */const s=body(o);f.visible=a.blind>0&&!a.dead&&!!s&&!!s.headAt&&s.root.visible;if(f.visible){const h=.15*a.sz;f.position.set(s.headAt.x-Math.sin(a.yaw)*h,s.headAt.y-.02*a.sz,s.headAt.z-Math.cos(a.yaw)*h);f.rotation.set(0,a.yaw,o);f.scale.setScalar(.6*a.sz)}
    const q=dec[o];if(q){const a=q.a,p=a.p.clone();a.p.lerpVectors(a.pp,p,k);q.s.walk(a,dt);a.p.copy(p)}}
  for(const q of rk){q.g.position.lerpVectors(q.q,q.p,k);_fq.setFromUnitVectors(new V3(0,0,-1),q.d);q.g.quaternion.copy(_fq);if(dt>0&&Math.random()<dt*90&&q.g.position.distanceTo(cam.position)>3){const b=q.g.position.clone().addScaledVector(q.d,-.3);puff(b,q.d.clone().multiplyScalar(-1),'#bdb7ad',.1,.5,.8,.5,1,-.2);puff(b,q.d.clone().multiplyScalar(4),'#ffb057',.12,.05,.07,1)}}
  if(fires&&B.fl>0){fires.lamp.position.copy(B.flp).setY(B.flp.y+.5);fires.lamp.intensity=B.fl*B.fl*70;B.fl-=dt*3.5}
  B.mark.visible=!!mark&&!mark.a.dead;if(B.mark.visible){const a=mark.a;B.mark.position.set(a.p.x,a.p.y+2.15*a.sz,a.p.z)}status()}
// what you see with a web on your face: a mess of threads with gaps to look through. Made once, different side up each time
let vl=null,vo=0;
function veil(t){const o=t>0?Math.min(1,t/.3):0;if(o===vo)return;if(!vl){vl=$('#web');vl.append(mesh())}if(o&&!vo&&!REP.on)vl.firstChild.style.transform='scale('+(Math.random()<.5?-1:1)+','+(Math.random()<.5?-1:1)+')';vl.style.opacity=vo=o}
function mesh(){const c=document.createElement('canvas'),W=c.width=960,H=c.height=540,x=c.getContext('2d'),r=mulb(21),K=17,N=9,cx=W*.47,cy=H*.46,A=Array.from({length:K},(_,i)=>(i+(r()-.5)*.55)/K*TAU),P=(i,q)=>{const a=A[(i+K)%K],l=(q/N)**1.25*W*.72*(1+.1*Math.sin(i*2.3+q));return[cx+Math.cos(a)*l,cy+Math.sin(a)*l*.8]},mid=(a,b)=>[(a[0]+b[0])/2*.93+cx*.07,(a[1]+b[1])/2*.93+cy*.07];
  for(let q=0;q<N;q++)for(let i=0;i<K;i++){const a=P(i,q),b=P(i+1,q),d=P(i+1,q+1),e=P(i,q+1),m=mid(a,b),n=mid(d,e),u=r();x.fillStyle='rgba(232,237,241,'+(u<.3?.04:u<.6?.5+r()*.2:.9)+')';x.beginPath();x.moveTo(...a);x.quadraticCurveTo(...m,...b);x.lineTo(...d);x.quadraticCurveTo(...n,...e);x.closePath();x.fill()}
  x.lineCap='round';x.shadowColor='rgba(30,40,46,.55)';x.shadowBlur=7;x.shadowOffsetY=3;for(let i=0;i<K;i++){x.strokeStyle='#f7fafb';x.lineWidth=5+r()*7;x.beginPath();x.moveTo(cx,cy);x.lineTo(...P(i,N));x.stroke()}for(let q=1;q<=N;q++){x.lineWidth=3+r()*3;for(let i=0;i<K;i++){const a=P(i,q),b=P(i+1,q);x.beginPath();x.moveTo(...a);x.quadraticCurveTo(...mid(a,b),...b);x.stroke()}}
  for(let i=0;i<26;i++){const p=P(Math.floor(r()*K),1+Math.floor(r()*(N-1)));x.fillStyle='#f7fafb';x.beginPath();x.ellipse(p[0],p[1],7+r()*15,5+r()*9,r()*3,0,TAU);x.fill()}return c}
function wipe(){veil(0);ice.concat(webs).forEach(q=>W.scene.remove(q.m));ice=[];webs=[];if(!B)return;for(const q of rk)q.g.visible=false;rk=[];for(const o of ALL4){if(dec[o])dec[o].s.root.visible=false;dec[o]=null;B.rope[o].visible=B.foot[o].visible=false}hook=[null,null,null,null];tps=[null,null,null,null];mark=null;predict=[];B.fl=0;B.mark.visible=false;for(const q of[...B.p,...B.beam]){q.t=99;q.m.visible=false}}
// how far along a shot by player number by the first decoy of a rival is, or 0. hitO: whose
function hitDecoy(by,p,d,max){let t=0;for(const o of ALL4){const q=dec[o];if(!q||pals(o,by))continue;const h=rayCaps(p,d,q.s.caps.length?q.s.caps:plainCaps(q.a),t||max);if(h){t=Math.max(.01,h.t);hitO=o}}return t}
// the nearest rival along it, as {t,o}
function hitMan(by,p,d,max,fat=0){let b=null;for(const o of rivals(by)){const h=rayCaps(p,d,(by||!o?plainCaps(who(o)):body(o).caps).map(c=>[...c.slice(0,7),c[7]+fat]),b?b.t:max);if(h)b={t:h.t,o}}return b}

/* ---------- using one ---------- */
const send=(i,d)=>{if(net.live)net.tx({k:'gd',r:G.r,i,d})};
// what a shot of this kind would do from here, or null if it finds nothing to work on
function aim(a,i,d,o=a===me?view.clone():a.eye()){const C=GSET[i],far=C.far,w=cast(o,d,far),b=hitInfo.b,n=new V3();if(b)n.setComponent(hitInfo.ax,hitInfo.s);const e=o.clone().addScaledVector(d,Math.min(w,far)),r={e:arr(e),n:arr(n),s:1+Math.floor(Math.random()*1e6)};
  if(i==='web'){const dc=hitDecoy(own(a),o,d,w),h=G.st!=='live'?null:hitMan(own(a),o,d,dc||w,C.fat);if(dc&&!h){r.dc=hitO;r.e=arr(o.clone().addScaledVector(d,dc))}else if(h){r.w=h.o+1;r.e=arr(o.clone().addScaledVector(d,h.t))}else if(!b)return null;return r}
  if(!b)return null;
  if(i==='ice'){const p=e.clone().addScaledVector(n,.12),y=floorAt(p.x,p.y+.05,p.z,3.5);if(y===null)return null;r.f=arr(p.setY(y));return r}
  if(i==='grap'){const t=b.b[1];if(e.y>C.top+.3){/* too high up: as far as anybody may go */e.y=C.top;r.e=arr(e)}r.t=hitInfo.ax!==1&&b.k!=='wall'&&t<=C.top&&t-e.y<1.3?t:null;return r}
  if(i==='tp'){/* beside somebody, not inside them */const L=ALL4.filter(i=>there(i)&&who(i)!==a&&!who(i).dead).map(who),p=e.clone().addScaledVector(n,n.y>0?.02:.42*a.sz);if(n.y<=0){const y=floorAt(p.x,p.y,p.z,12);if(y===null)return null;p.y=y+.01}const M=MAPS[G.mapI],X=M.W/2-HALF-.02,Z=M.L/2-HALF-.02;if(p.y>GSET.grap.top)return null;
    for(let q=0;q<1.5;q+=.14)for(let k=0;k<(q?10:1);k++){const x=clamp(p.x+Math.cos(k*.628)*q,-X,X),z=clamp(p.z+Math.sin(k*.628)*q,-Z,Z),y=floorAt(x,p.y+.3,z,2.5);if(y!==null&&fits(a,x,y,z)&&!inBox(x,y+.9*a.sz,z)&&L.every(v=>Math.hypot(x-v.p.x,z-v.p.z)>.85||Math.abs(y-v.p.y)>1.8)){r.to=[x,y+.005,z];return r}}return null}
  return r}
function use(){const a=me,i=a.gad,I=GIT[i];if(!on||!I||!hot()||a.dead||a.kn!==2||a.knT>0||a.drawT>0||!a.nade)return;buf=buf2=0;
  if(i==='grap'&&hook[0]){GAD.act(0,'loose',{});send('loose',{});a.knT=.2;return}
  let d;if(i==='shrink'){d={};}else if(i==='decoy'){d={p:arr(a.p),y:+a.yaw.toFixed(3),v:[a.v.x,a.v.z].map(v=>+v.toFixed(2)),g:a.lo[0]||a.lo[1]}}
  else if(i==='rpg'){const o=view.clone(),dr=a.dir(),w=cast(o,dr,90),h=hitMan(0,o,dr,w),to=o.clone().addScaledVector(dr,Math.max(1,h?h.t:Math.min(w,90))),s=tip(0);/* the tube is not through a wall */if(!free2(o.x,o.y,o.z,s.x,s.y,s.z))s.copy(o);d={p:arr(s),v:arr(to.sub(s).normalize())}}
  else{d=aim(a,i,a.dir());if(!d){snd('no');a.knT=.25;tipFor(i==='tp'?'You cannot land there':i==='grap'?'Too far, nothing to hook':i==='ice'?'Aim at the floor':'Nothing in reach');return}}
  a.nade=G.cfg.range?I.u:a.nade-1;a.knT=i==='grap'?.35:.55;RD.mol=1;DM.safe=0;V.useIt(i==='rpg'?2:1);if(d.e)d.a=arr(tip(0));GAD.act(0,i,d);if(d.dc)popped(d.dc);const m={...d};delete m.a;delete m.w;if(d.w){m.h=1;m.v=seat(d.w-1)}send(i,m);if(d.w)gmark();if(bot&&(d.w||i==='rpg'))DM.each(()=>bot.hear(me.p,true));if(!a.nade)leave=i==='grap'?.15:.5}
// the other page used one
function net1(m){if(!on||m.r!==G.r)return;const i=m.i,d=m.d,from=own(foe);if(i==='has'){if(GIT[d]){foe.gad=d;foe.nade=GIT[d].u}return}if(i==='pop'){const o=bySeat(d);if(!o)popped(0,foe);else if(o>0)GAD.pop(o);return}if(i==='loose'){hook[from]=null;return}if(i==='met'){const o=net.room?bySeat(d&&d.s):0,p=net.room?d&&d.p:d,q=rk.find(q=>q.o===o);if(q&&fin(p))blast(q,vec(p));return}
  if(!Object.hasOwn(GIT,i)||foe.dead||!d||typeof d!=='object'||i==='has')return;/* the word that they bought it can get lost when rounds change over */if(i!==foe.gad||!(foe.nade>0)){foe.gad=i;foe.nade=GIT[i].u}foe.nade--;if(GIT[i].old)return;/* from an older page: it does nothing here */const c={s:d.s|0};for(const k of['e','n','f','to','p'])if(d[k]!==undefined&&d[k]!==null){if(!fin(d[k]))return;c[k]=d[k]}
  if(i==='decoy'){if(!c.p||!Number.isFinite(d.y))return;c.y=d.y;c.g=d.g;c.v=Array.isArray(d.v)&&d.v.length===2&&d.v.every(Number.isFinite)?d.v:[0,0]}else if(i==='rpg'){if(!c.p||!fin(d.v)||Math.hypot(...d.v)<.5||vec(c.p).distanceTo(foe.p)>5)return;c.v=d.v;c.l=Math.min(.15,(net.ping||0)/2000)}else if(i!=='shrink'){if(!c.e||i==='tp'&&!c.to)return;if(i==='grap')c.t=null}
  GAD.act(from,i,c)}

/* ---------- the computer ---------- */
const prey=()=>DM.on&&DM.cur&&DM.cur.tg||me;
function think(dt){const a=foe,bt=a.bt;if(!on||!bot||G.cfg.range||!bt)return;const me=prey(),i=a.gad,/* a web on its face: it waves about and mostly holds its fire */bl=a.blind>0&&(a.yaw+=Math.sin(T*5.3+own(a))*2.4*dt,a.pitch+=Math.cos(T*4.1)*.9*dt,Math.sin(T*9)<.45&&(a.in.fire=0),1),lv=clamp(+G.cfg.level|0,0,3);if(a.dead){a.kn=a.kn===2?0:a.kn;return}
  if(bt.w>0){a.in.fire=0;bt.w-=dt;if(bt.go&&bt.w<.22){bt.go=0;a.nade--;const d=plan(a,i,lv);if(d){if(d.dc!==undefined){popped(d.dc,a);delete d.dc}GAD.act(own(a),i,d)}}if(bt.w<=0){a.kn=0;a.drawT=.4;bt.cd=i==='ice'?2.4:1.5}return}
  if((bt.cd-=dt)>0||bl||!i||!a.nade||a.kn||a.relT>0||a.zoom)return;const see=bot.see&&bot.seen>bot.need&&!me.dead,d=a.p.distanceTo(me.p);
  const ok=i==='rpg'?see&&d>4&&d<24:i==='ice'?see&&d<18&&me.ground&&!onIce(me):i==='shrink'?see:i==='tp'?see&&a.hp<60:i==='decoy'?!bot.see&&bot.age>bt.at:false;
  if(!ok)return;if(Math.random()>.35+.15*lv){bt.cd=.5;return}a.kn=2;bt.w=.5;bt.go=1}
function plan(a,i,lv){const me=prey();if(i==='shrink')return{};const e=a.eye(),m=[.09,.05,.025,.012][lv],to=(x,y,z)=>new V3(x-e.x,y-e.y,z-e.z),off=v=>{const l=v.length();return v.normalize().add(new V3((Math.random()-.5)*m*2,(Math.random()-.5)*m,(Math.random()-.5)*m*2)).normalize()};
  if(i==='decoy'){const p=bot.last||new V3(0,0,0);return{p:arr(a.p),y:Math.atan2(a.p.x-p.x,a.p.z-p.z)+(Math.random()-.5)*.5,v:[0,0],g:a.g}}
  if(i==='rpg'){const t=a.p.distanceTo(me.p)/GSET.rpg.v*(.3+.2*lv),s=tip(own(a)),v=new V3(me.p.x+me.v.x*t,me.p.y+.35,me.p.z+me.v.z*t).sub(s);return{p:arr(s),v:arr(off(v))}}
  if(i==='ice')return aim(a,i,off(to(me.p.x+me.v.x*.2,me.p.y,me.p.z+me.v.z*.2)));
  // away from you, to somewhere you cannot see
  const F=bot.F,c=F.in(me.p);for(let n=0;n<80;n++){const k=Math.floor(Math.random()*F.n0);if(F.sees(k,c)||F.d(k,c)<5||!fits(a,F.x[k],F.y[k],F.z[k]))continue;return{e:[F.x[k],F.y[k]+.1,F.z[k]],to:[F.x[k],F.y[k]+.005,F.z[k]]}}return null}
// who the computer goes after: you, or the copy of you if it falls for it
function eyes(t=me){const q=dec[0];if(t!==me||!q||me.dead)return t;const e=foe.eye(),see=a=>clear(e,new V3(a.p.x,a.p.y+1.2*a.sz,a.p.z));if((q.lt=(q.lt||0)-TICK)<=0){q.lt=.15;q.fool??=Math.random()<[.95,.85,.7,.5][clamp(+G.cfg.level|0,0,3)];q.as=see(q.a)&&(q.fool||!see(me))}return q.as?q.a:me}
function shop1(a){a.bt={w:0,cd:.6,at:1+Math.random()*3};if(!a.gad){const L=GSELL.filter(k=>(+G.cfg.level===0?k==='decoy'||k==='ice':k!=='grap')&&GIT[k].c<=a.coins);if(L.length&&(Math.random()>.2||a.coins>3)){a.gad=L[Math.floor(Math.random()*L.length)];a.coins-=GIT[a.gad].c}}a.nade=a.gad?GIT[a.gad].u:0}

/* ---------- coins and the shop ---------- */
function start(c){/* off only when a friend's page is too old to know them */on=c.gad===undefined||!!c.gad;coins=GSET.start;fresh=false;for(const a of new Set([me,foe,...DM.all.map(q=>q.a)])){a.gad='';a.nade=a.szT=a.blind=0;a.coins=GSET.start;a.over=a.bt=null}if(c.range)coins=99;$('#gst').textContent=T_=''}
function round1(r){for(const a of[me,foe]){a.szT=a.blind=0;a.over=null}if(!on)return;
  // one that was never used stays yours, and so does one bought after the last round ended
  if(me.gad&&!fresh&&me.gadN!==GIT[me.gad].u)me.gad='';fresh=false;leave=0;me.nade=me.gad?GIT[me.gad].u:0;if(me.gad)send('has',me.gad);
  if(net.live){for(const o of[1,2,3])if(there(o)){const a=who(o);a.gad='';a.nade=a.szT=a.blind=0}}else if(!G.cfg.range&&!DM.on){if(foe.gad&&foe.gadN!==GIT[foe.gad].u)foe.gad='';shop1(foe)}}
// before the round clears what is left of an item
function keep(){for(const a of[me,foe])a.gadN=a.nade}
const pay=n=>{coins=Math.min(GSET.max,coins+n)};
// a round is over: coins at once, so you can shop while you can still run around. The shop never opens by itself. w: 0 yours, 1 theirs, 2 nobody's
function paid(w){if(!on||G.cfg.range)return;const p=w=>w===2?GSET.draw:w?GSET.lose:GSET.win;pay(p(w));foe.coins=Math.min(GSET.max,(foe.coins||0)+p(w===2?2:1-w));/* one you left open shows the new coins */if(buyT===50)buy(50)}
// no rounds: a coin for a kill and for a death. While you are down you can shop
function earn(died){if(!on)return;pay(died?GSET.death:GSET.kill);if(buyT===50)buy(50)}
// back in the fight: what was left is still there
function again(n){me.szT=me.blind=0;me.over=null;if(!on)return;if(!n)me.gad='';me.nade=me.gad?n:0;if(me.gad)send('has',me.gad)}
// one of the computer players in deathmatch
function arm(a,n){a.szT=a.blind=0;a.over=null;if(!on){a.nade=0;return}a.coins=Math.min(GSET.max,(a.coins||0)+1);if(!n)a.gad='';shop1(a);if(n)a.nade=n}
const back=()=>me.gad&&!G.cfg.range&&(fresh||me.nade===GIT[me.gad].u)?GIT[me.gad].c:0;
// when you may buy: as with guns, and while a finished round plays out, down or not
const may=()=>G.st==='over'?!G.lap:buyNow();
function pick(k){const I=GIT[k];if(!may()){tipFor('You can buy at the start of a round');buy(0);return}if(k!==me.gad||me.nade!==I.u){const c=coins+back();if(!G.cfg.range){if(c<I.c){tipFor('Not enough coins: '+I.n+' costs '+I.c);return}coins=c-I.c}hook[0]=null;me.gad=k;me.nade=I.u;leave=0;fresh=G.st==='over';if(me.slot===3)V.name=null;send('has',k);SFX.draw('pistol')}buy(0);tipFor(I.n+' bought. '+(MOB?'Tap it in the weapon list.':'Press '+ky('molotov',1)+' to hold it, '+ky('fire',1)+' to use it.'))}
const word=n=>n+(n===1?' coin':' coins');
// nothing on key 4 (or only what is left of something, which goes when the round ends), coins to spend and time to buy: a line by the health says which keys open the shop. The buy key always opens the guns first
const offer=()=>on&&G.on&&G.st!=='end'&&coins>0&&may()&&!(me.gad&&(G.st==='over'?me.nade===GIT[me.gad].u:me.nade>0));
const shop=()=>[...GSELL.map(k=>{const I=GIT[k];return[I.n+(G.cfg.range?'':' · '+word(I.c))+'\n'+I.d,()=>pick(k),me.gad===k&&me.nade===I.u,'g_'+k,!G.cfg.range&&coins+back()<I.c]}),['Change loadout\n'+(G.gold||G.cfg.mode==='mix'?'Knife':'Guns and knife'),()=>buy(1)]];
let T_='';function status(){if(REP.on)return;const k=!MOB&&offer()&&BIND.key('buy')||'',t=on&&G.on&&G.st!=='end'?[k&&'Power-ups',G.cfg.range?'':word(coins),me.szT>0&&!me.dead?'Small for '+Math.ceil(me.szT):'',me.gad&&me.nade&&me.slot===3&&GIT[me.gad].u>1&&!G.cfg.range?me.nade+' left':''].filter(Boolean).join('  ·  '):'';if(k+t!==T_){const e=$('#gst');e.textContent=t;T_=k+t;if(k){const b=document.createElement('kbd');b.textContent=k+', '+powN();e.prepend(b)}}}
// shows one of everything, so nothing is made ready in the middle of a fight. wipe() puts it away again
function warm(){build();const s=W.scene,p=cam.position.clone().addScaledVector(new V3(0,0,-1).applyQuaternion(cam.quaternion),3),L=GSELL.map(k=>{const g=Kit.gun('g_'+k);g.position.copy(p);s.add(g);return g});for(const q of[...B.p.slice(0,2),...B.beam.slice(0,1)]){q.m.position.copy(p);q.m.visible=true}B.p[1].m.material.map=fx.smoke;for(const m of[B.rope[0],B.foot[0],B.mark,B.rk[0]]){m.position.copy(p);m.visible=true}const m=new THREE.Mesh(B.plane,B.ice);m.position.copy(p);s.add(m);return()=>{for(const g of[...L,m])s.remove(g);wipe()}}
return{get on(){return on},get coins(){return coins},set coins(v){coins=v},get world(){return{ice,webs,rk,dec,hook,tps,mark:mark&&mark.t,his:foe.coins,bt:foe.bt}},get hitO(){return hitO},own,start,round:round1,keep,paid,earn,again,arm,act,boom,pop,popped,blast,actor,tick,draw,wipe,warm,hitDecoy,hooked:a=>!!hook[own(a)],use,net:net1,think,eyes,pick,shop,offer,name:a=>a.gad?GIT[a.gad].n:REP.on?'Molotov':'Power-up'}})();
