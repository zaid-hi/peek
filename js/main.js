// The duel: loop, controls, rounds, menus
const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance',stencil:false});
R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.autoClear=false;
const W=new World(R),cam=new THREE.PerspectiveCamera(74,1,.05,220),vcam=new THREE.PerspectiveCamera(58,1,.01,6),vs=new THREE.Scene(),vsun=new THREE.DirectionalLight('#fff',2);vs.add(vsun,vsun.target);
const me=new Actor(),foe=new Actor(),X=$('#x').getContext('2d');let foeS,V,fx,bot,view=new V3();
const G={st:'menu',on:false,r:0,sc:[0,0],t:0,cfg:null,mapI:-1,pause:false,side:1};
const stat0=()=>({shots:0,hits:0,heads:0,off:[],react:[]});let ST=stat0(),RD={};
const vfov=h=>2*Math.atan(Math.tan(h*D2R/2)*.75)/D2R;
const now=()=>performance.now();

/* ---------- screen ---------- */
function size(){const w=innerWidth,h=innerHeight,p=Math.min(devicePixelRatio,2)*[.7,1,1][S.q];R.setPixelRatio(S.q===2?Math.max(p,Math.min(2,devicePixelRatio*1.4)):p);R.setSize(w,h,false);cam.aspect=vcam.aspect=w/h;vcam.updateProjectionMatrix();const c=$('#x'),d=devicePixelRatio;c.width=w*d;c.height=h*d;R.shadowMap.needsUpdate=true}
addEventListener('resize',()=>{size();cross()});
function drawX(x,cx,cy,k){const L=Math.round(S.cs*2*k),g=Math.round((S.cg+1)*k*1.2),t=Math.max(1,Math.round(S.ct*k)),h=Math.floor(t/2),o=Math.max(1,Math.round(k)),R_=[];if(L>0)R_.push([cx-h,cy-g-L-h,t,L],[cx-h,cy+g-h+t,t,L],[cx-g-L-h,cy-h,L,t],[cx+g-h+t,cy-h,L,t]);if(+S.cd||L<=0)R_.push([cx-h,cy-h,t,t]);if(+S.co){x.fillStyle='#000c';for(const r of R_)x.fillRect(r[0]-o,r[1]-o,r[2]+2*o,r[3]+2*o)}x.fillStyle=S.cc;for(const r of R_)x.fillRect(...r)}
let mk=0,mkH=false,mkK=false;
function cross(){const c=X.canvas,d=devicePixelRatio,cx=Math.floor(c.width/2),cy=Math.floor(c.height/2);X.clearRect(cx-150*d,cy-150*d,300*d,300*d);if(!G.on||me.dead||G.st==='end')return;if(!me.zoom&&(me.kn||!me.G.scope))drawX(X,cx,cy,d);
  if(mk>0){X.strokeStyle=mkK?S.enemy:mkH?'#ffd34d':'#fff';X.globalAlpha=Math.min(1,mk*8);X.lineWidth=2*d;const a=7*d,b=(mkH||mkK?15:12)*d;X.beginPath();for(const[i,j]of[[1,1],[1,-1],[-1,1],[-1,-1]]){X.moveTo(cx+i*a,cy+j*a);X.lineTo(cx+i*b,cy+j*b)}X.stroke();X.globalAlpha=1}}

/* ---------- controls ---------- */
const K={};let locked=false,wantLock=false,buf=0,trig=false,trig2=false,mdx=0,mdy=0;
async function lock(){if(TEST){locked=true;return}wantLock=true;const c=$('#c');try{const p=c.requestPointerLock(+S.raw?{unadjustedMovement:true}:undefined);if(p)await p}catch(e){try{if(e.name==='NotSupportedError')await c.requestPointerLock()}catch(_){}}}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===$('#c');if(locked){hide('#pause');G.pause=false;last=now()}else{trig=trig2=false;for(const k in K)K[k]=0;if(G.on&&G.st!=='end')openPause()}});
document.addEventListener('mousemove',e=>{if(!locked||!G.on||me.dead)return;turn(e.movementX,e.movementY)});
function turn(x,y){if(Math.abs(x)>1500||Math.abs(y)>1500)return;const z=me.zoom?me.G.scope[me.zoom-1]/90*S.zoom:1,k=.022*S.sens*z*D2R;me.yaw=wrap(me.yaw-x*k);me.pitch=clamp(me.pitch-y*k,-1.55,1.55);mdx+=x;mdy+=y}
document.addEventListener('mousedown',e=>{if(!locked||!G.on)return;e.preventDefault();if(e.button===0){trig=true;buf=now();if(me.kn)stab(0);else tryFire()}else if(e.button===2){if(me.kn){trig2=true;buf2=now();stab(1)}else if(!me.dead&&me.setZoom()){SFX.zoom()}}});
document.addEventListener('mouseup',e=>{if(e.button===0)trig=false;else if(e.button===2)trig2=false});
document.addEventListener('wheel',e=>{if(!G.on||!locked)return;e.preventDefault();if(now()-wheelT>140)swap(!me.kn);wheelT=now()},{passive:false});let wheelT=0;
document.addEventListener('contextmenu',e=>{if(G.on)e.preventDefault()});
const MAPK={KeyW:'f',KeyS:'b',KeyA:'l',KeyD:'r',Space:'j',KeyC:'c',ShiftLeft:'w',ControlLeft:'c'};
addEventListener('keydown',e=>{if(!G.on||!locked)return;const k=MAPK[e.code];if(k){K[k]=1;e.preventDefault();}else if(e.repeat){}else if(e.code==='KeyR')reload();else if(e.code==='KeyQ')swap(!me.kn);else if(e.code==='Digit3'||e.code==='Digit2')swap(1);else if(e.code==='Digit1')swap(0);else if(e.code==='KeyF')inspect();else if(e.code==='Tab')e.preventDefault()});
addEventListener('keyup',e=>{const k=MAPK[e.code];if(k)K[k]=0});
addEventListener('beforeunload',e=>{if(G.on&&G.st!=='end'&&!TEST)e.preventDefault()});
function reload(){if(G.st==='live'&&me.reload()){SFX.reload(me.g);if(net.live)net.tx({k:'rl'})}}

/* ---------- knife ---------- */
let buf2=0,kHit=null,combo=0,slashT=0;
function swap(k){if(me.swap(k)){kHit=null;trig=false;buf=buf2=0;if(!k)SFX.click(SFX.c?SFX.c.currentTime+.12:0,1700,.25)}}
function inspect(){if(me.dead||me.relT>0||me.zoom||V.busy)return;V.look();if(me.kn&&net.live)net.tx({k:'kn',a:4})}
// h: 0 slash, 1 stab. Three slashes chain, each from where the last one ended.
function stab(h){if(me.dead||!me.kn||me.knT>0||me.drawT>0)return;buf=buf2=0;me.knT=h?KNIFE.gap2:KNIFE.gap;combo=h?3:now()-slashT<900&&combo<3?(combo+1)%3:0;if(!h)slashT=now();V.attack(combo);const c=V.clip;kHit={t:c.hit,h};if(+S.cm)camR.v+=c.roll*.35;SFX.swing(combo);if(net.live)net.tx({k:'kn',a:combo})}
function cutNow(h){if(me.dead||!me.kn)return;const o=view.clone(),R=h?KNIFE.reach2:KNIFE.reach;let best=null;
  if(!foe.dead&&G.st==='live')for(const[x,y]of h?[[0,0],[-5,0],[5,0],[0,-7],[0,7]]:[[0,0],[-8,0],[8,0],[-17,0],[17,0],[0,-9],[0,9],[-10,-9],[10,-9]]){const d=me.dir(x,y),w=cast(o,d,R),q=rayCaps(o,d,foeS.caps,w);if(q&&(!best||q.t<best.t))best={t:q.t,d}}
  if(best){const d=best.d,p=o.clone().addScaledVector(d,best.t),f=Math.hypot(d.x,d.z)||1,back=(-Math.sin(foe.yaw)*d.x-Math.cos(foe.yaw)*d.z)/f>.55,dm=h?(back?200:65):back?90:40,part=back&&h?'back':'knife';V.stop=h?.075:.05;fx.blood(p,d,1);SFX.cut(back&&h);mk=.22;mkH=!!(back&&h);mkK=false;RD.hits++;if(+S.cm)camD.v-=.12;if(net.live)net.tx({k:'h',r:G.r,d:dm,p:part,v:[d.x,d.y,d.z]});else{hurtFoe(dm,d,part);if(bot&&!foe.dead)bot.hear(me.p,true)}return}
  const d=me.dir(),w=cast(o,d,R*.9),ax=hitInfo.ax,sg=hitInfo.s;if(hitInfo.b){const n=new V3();n.setComponent(ax,sg);const p=o.addScaledVector(d,w);fx.spark(p,n);SFX.clang(p);V.stop=.035}}

/* ---------- shooting ---------- */
function tryFire(){if(G.st!=='live'||me.dead)return;if(me.ammo===0&&me.relT<=0){if(buf){SFX.dry();buf=0}reload();return}if(!me.canFire())return;buf=0;
  const zoomed=me.zoom,d=me.shoot(),o=view.clone(),wd=cast(o,d,200),wb=hitInfo.b,ax=hitInfo.ax,sg=hitInfo.s,h=foe.dead?null:rayCaps(o,d,foeS.caps,wd);ST.shots++;RD.shots++;
  const end=o.clone().addScaledVector(d,h?h.t:Math.min(wd,200));SFX.shot(me.g);V.fire();const m=V.muzzle();if(!zoomed&&+S.vm)fx.flashMe(m,me.g);const mw=m.applyQuaternion(IDQ).add(cam.position);fx.lit(mw);fx.tracer(zoomed?o.clone().add(new V3(0,-.12,0)):mw,end,.009);
  if(me.g!=='bolt'&&!zoomed)fx.shell(V.port().add(cam.position),new V3(Math.cos(me.yaw),0,-Math.sin(me.yaw)),me.v);
  let hd=0;if(h){const head=h.part==='head';let dm=Math.round(me.G.dmg*PART[h.part]);if(+G.cfg.hs)dm=head?100:0;fx.blood(end,d,head);ST.hits++;if(head)ST.heads++;RD.hits++;RD.head=head;mk=.22;mkH=head;mkK=false;SFX.hit(head);if(RD.seen&&!RD.first){RD.first=1;ST.react.push(now()-RD.seen)}hd=head?1:0;
    if(net.live)net.tx({k:'h',r:G.r,d:dm,p:h.part,v:[d.x,d.y,d.z]});else hurtFoe(dm,d,h.part)}
  else if(wb){const n=new V3();n.setComponent(ax,sg);fx.wall(end,n);SFX.wall(end)}
  if(net.live)net.tx({k:'f',e:[end.x,end.y,end.z],w:h?0:1,n:[ax,sg]});if(bot)bot.hear(me.p,true)}
const IDQ=new Q4();
function hurtFoe(dm,d,part){if(foe.dead||G.st!=='live')return;foe.hp-=dm;foe.tag=Math.min(1,foe.tag+.5);if(foe.hp<=0){foeDies(d,part);finish(0)}}
function foeDies(d,part){foe.dead=true;foeS.die(foe.v,d,part);mk=.4;mkK=true;SFX.kill();RD.kill=RD.seen?now()-RD.seen:0;RD.part=part}
function hurtMe(dm,d,part){if(me.dead||G.st!=='live')return;me.hp-=dm;me.tag=Math.min(1,me.tag+.5);RD.took=(RD.took||0)+dm;SFX.hurt(part==='head');hurtA=Math.min(1,hurtA+.35+dm/140);const a=wrap(Math.atan2(d.x,d.z)-me.yaw);$('#dir').style.transform=`rotate(${-a}rad)`;dirA=1;
  if(me.hp<=0){me.hp=0;me.dead=true;me.zoom=0;RD.by=part;deadT=0;if(net.live){net.tx({k:'dead',r:G.r,v:[d.x,d.y,d.z],p:part});if(net.isHost)judge(1)}else finish(1)}}
let hurtA=0,dirA=0,deadT=0;
function botFire(){const a=foe;if(!a.canFire())return;const d=a.shoot(),o=a.eye(),wd=cast(o,d,200),wb=hitInfo.b,ax=hitInfo.ax,sg=hitInfo.s,h=me.dead?null:rayCaps(o,d,plainCaps(me),wd),end=o.clone().addScaledVector(d,h?h.t:wd);foeShot(end,!h&&wb,ax,sg);if(h){const dm=+G.cfg.hs?(h.part==='head'?100:0):Math.round(a.G.dmg*PART[h.part]);if(dm)hurtMe(dm,d,h.part)}}
function foeShot(end,wall,ax,sg){foeS.kick=1;const m=foeS.gun.localToWorld(foeS.muz.clone());fx.flashFoe(m);fx.tracer(m,end,.016);SFX.shot(foe.g,m);if(wall){const n=new V3();n.setComponent(ax,sg);fx.wall(end,n);SFX.wall(end)}}

/* ---------- rounds ---------- */
const roundGun=r=>G.cfg.mode==='mix'?['rifle','pistol','bolt'][Math.floor(r/2)%3]:G.cfg.mode;
function startMatch(cfg){G.cfg={...cfg};G.on=true;G.sc=[0,0];G.r=0;ST=stat0();document.body.classList.add('play');for(const p of['#end','#pause','#set'])hide(p);$('#n0').textContent=net.live?net.name:'You';$('#n1').textContent=net.live?net.foe:LEVELS[cfg.level].n+' computer';loadMap(+cfg.map);
  bot=net.live?null:new Bot(foe,+cfg.level,MAPS[+cfg.map]);if(bot)bot.onReload=()=>SFX.reload(foe.g,foe.p);round(0)}
function loadMap(i){if(G.mapI!==i){W.build(i);G.mapI=i}R.toneMappingExposure=MAPS[i].exp*1.12;vs.environment=W.scene.environment;vs.environmentIntensity=1.3;vsun.color.copy(W.sun.color);vsun.position.copy(W.sd);R.shadowMap.needsUpdate=true}
function round(r){G.r=r;G.st='count';G.t=r?2.2:net.live?7:3.2;G.last=9;G.deaths=[0,0];const M=MAPS[G.mapI],g=roundGun(r),s=(r%2?-1:1)*(net.live&&!net.isHost?-1:1);G.side=s;const[x,z]=M.spawn;me.spawn(g,x*s,z*s,s>0?0:Math.PI);foe.spawn(g,-x*s,-z*s,s>0?Math.PI:0);me.in.jump=0;remote.clear();
  foeS.revive();foeS.col.value.set(S.enemy);foeS.walk(foe,.016);V.show(g);fx.wipe();kHit=null;combo=0;stepM=0;if(bot)bot.reset(-s);RD={shots:0,hits:0};hurtA=dirA=0;hint(r);hud();banner(r===0?'First to '+G.cfg.to:me.G.n===RD.g?'':'Round '+(r+1),g!==roundGun(r-1)||!r?me.G.n+(+G.cfg.hs?', headshots only':''):'')}
function hint(r){$('#tip').textContent=r===1?'Press 3 for your knife. You run faster with it. F shows it off.':!r?({rifle:'Stop before you shoot. Tap for long range, hold for close.',pistol:'One bullet at a time. Let the sights settle between shots.',bolt:'Right click to scope. Stand still before you fire.'})[me.g]:''}
function judge(i){if(!net.isHost||G.st!=='live')return;G.deaths[i===1?0:1]=1;if(!G.jt)G.jt=setTimeout(()=>{G.jt=0;if(G.st!=='live')return;const[a,b]=G.deaths;finish(a&&b?2:a?1:0)},170)}
// w: 0 you, 1 them, 2 nobody
function finish(w,why){if(G.st!=='live')return;if(w<2)G.sc[w]++;if(net.live&&net.isHost)net.tx({k:'end',r:G.r,w:w===2?2:1-w,sc:[G.sc[1],G.sc[0]],why});over(w,why)}
function over(w,why){G.st='over';G.t=2.7;G.w=w;fx.mark.visible=false;let p='';if(why==='time')p=w===2?'Time ran out with equal health. Nobody scores.':'Time ran out. More health wins.';else if(w===2)p='You killed each other. Nobody scores.';
  else if(w===0)p=RD.part==='back'?'Stabbed in the back':RD.part==='knife'?'Knife kill':(RD.part==='head'?'Headshot':'Killed')+(RD.shots===1?' with one bullet':' with '+RD.shots+' bullets')+(RD.kill?', '+Math.round(RD.kill)+' ms after first sight':'');else{const h=Math.max(0,Math.round(net.live?(foe.hpSeen??100):foe.hp));p=(RD.by==='head'?'Headshot. ':RD.by==='back'?'Stabbed in the back. ':RD.by==='knife'?'Knifed. ':'')+(h>=100?'You did no damage.':'They had '+h+' health left.')}
  banner(w===0?'Round won':w===1?'Round lost':'Draw',p);hud()}
function next(){const to=+G.cfg.to;if(G.sc[0]>=to||G.sc[1]>=to){matchEnd();return}if(net.live){if(net.isHost){net.tx({k:'round',r:G.r+1});round(G.r+1)}else G.t=9}else round(G.r+1)}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function matchEnd(){G.st='end';banner('');const win=G.sc[0]>G.sc[1];if(document.pointerLockElement)document.exitPointerLock();locked=false;$('#eh').textContent=win?'You won the duel':'You lost the duel';$('#es').textContent=G.sc.join(' to ')+' against '+$('#n1').textContent+', '+MAPS[G.mapI].name;
  const o=avg(ST.off),t=avg(ST.react),ac=ST.shots?ST.hits/ST.shots*100:null,hs=ST.hits?ST.heads/ST.hits*100:null;let B={};try{B=JSON.parse(localStorage.getItem('peek-best')||'{}')}catch(e){}
  const rows=[['Accuracy',ac,'%',1,0],['Hits to the head',hs,'%',1,0],['Crosshair off the head at first sight',o,'°',-1,1],['First sight to first hit',t,' ms',-1,0]];$('#et').replaceChildren(...rows.map(([n,v,u,s,d],i)=>{if(v!==null&&ST.shots>=8&&(B[i]===undefined||(v-B[i])*s>0))B[i]=v;const r=document.createElement('tr'),f=x=>x===null||x===undefined?'None yet':x.toFixed(d)+u;for(const[t,x]of[['th',n],['td',f(v)],['td',f(B[i])]]){const c=document.createElement(t);c.textContent=x;r.append(c)}return r}));try{localStorage.setItem('peek-best',JSON.stringify(B))}catch(e){}
  $('#ec').textContent=o!==null&&o>7?'Work on this: keep your crosshair at head height on the corner they will step out from.':ac!==null&&ac<20&&ST.shots>15?'Work on this: stop moving before you fire, and shoot in short bursts.':hs!==null&&hs<25&&ST.hits>5?'Work on this: aim higher. Four in five of your hits landed below the head.'.replace('Four in five',Math.round(100-hs)+'%'):'';
  $('#again').disabled=net.live&&!net.isHost;$('#again').textContent=net.live&&!net.isHost?'Waiting for the host':'Rematch';show('#end');$('#again').focus();cross()}
function toMenu(msg){clearTimeout(G.jt);G.jt=0;G.on=false;G.st='menu';bot=null;if(document.pointerLockElement)document.exitPointerLock();document.body.classList.remove('play');for(const p of['#end','#pause','#set','#scope'])hide(p);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});loadMap(+S.map);stage();cross();$('#hurt').style.opacity=$('#dir').style.opacity=0;if(msg)$('#err').textContent=msg;lobby()}
function stage(){me.dead=true;const h=MAPS[G.mapI];foeS.revive();foe.spawn(S.mode==='mix'?'rifle':S.mode,...[[2.4,7.4],[-.4,12.2],[1.2,9.4]][G.mapI],2.5);foeS.col.value.set(S.enemy);fx.wipe()}

/* ---------- online ---------- */
const remote=new Remote();
const net=new Net({ready(){lobby()},state(d){if(remote.push(d))foe.hpSeen=d[10]},end(m){if(G.on)toMenu(m);else{$('#err').textContent=m;lobby()}},
  msg(m){const fin=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
    if(m.k==='go'&&!net.isHost&&m.c){const c=m.c;startMatch({mode:['rifle','pistol','bolt','mix'].includes(c.mode)?c.mode:'rifle',map:clamp(c.map|0,0,2),to:clamp(c.to|0,1,30),hs:c.hs?1:0,level:0});if(!locked&&!TEST)openPause()}
    if(!G.on)return;
    if(m.k==='round'&&!net.isHost)round(m.r|0);
    else if(m.k==='end'&&!net.isHost&&m.r===G.r&&Array.isArray(m.sc)){G.sc=[m.sc[0]|0,m.sc[1]|0];over(clamp(m.w|0,0,2),m.why)}
    else if(m.k==='h'&&m.r===G.r&&fin(m.v)&&isFinite(m.d))hurtMe(clamp(+m.d,0,500),new V3(...m.v),String(m.p));
    else if(m.k==='dead'&&m.r===G.r&&!foe.dead&&fin(m.v)){foeDies(new V3(...m.v),String(m.p));if(net.isHost)judge(0)}
    else if(m.k==='f'&&fin(m.e)&&!foe.dead)foeShot(new V3(...m.e),m.w,clamp(m.n&&m.n[0]|0,0,2),m.n&&m.n[1]<0?-1:1);
    else if(m.k==='kn'){const a=clamp(m.a|0,0,4);if(!foe.dead){if(a<4){foeS.slash(a);SFX.swing(a,foe.p)}else SFX.knife('flip',foe.p)}}
    else if(m.k==='rl'){foe.relT=foe.G.rel;SFX.reload(foe.g,foe.p)}}});
function sendState(){net.state([Math.round(now()*10)/10,me.p.x,me.p.y-me.up,me.p.z,me.yaw,me.pitch,me.cr,me.v.x,me.v.z,(me.ground?1:0)|(me.kn?2:0)|(S.knife==='kar'?4:0),me.hp].map(v=>+v.toFixed(4)))}

/* ---------- loop ---------- */
let last=0,acc=0,fpsN=0,fpsT=0,stepF=0,stepM=0,seenGap=1,netT=0,ping=0,frame=0;const vA=new V3(),vB=new V3();
function simTick(dt){const freeze=G.st==='count',I=me.in;if(G.st==='end')return;
  I.f=(K.f||0)-(K.b||0);I.s=(K.r||0)-(K.l||0);I.crouch=K.c?1:0;I.walk=K.w?1:0;I.jump=K.j?1:0;me.kk=S.knife;if(!me.dead){me.tick(dt,freeze);if(me.land){SFX.land();V.landed(me.land);if(+S.cm)camD.v-=clamp(me.land*.07,0,.6);me.land=0}
    if(me.kn){if(trig||buf&&now()-buf<200)stab(0);if(trig2||buf2&&now()-buf2<200)stab(1);if(kHit&&(kHit.t-=dt)<=0){const h=kHit.h;kHit=null;cutNow(h)}}
    else
    if(trig&&me.G.auto||buf&&now()-buf<110)tryFire();
    if(me.G.scope&&me.rezoom&&me.gapT<=0&&!me.dead){me.zoom=me.rezoom;me.zoomT=0;me.rezoom=0}
    if(me.step-stepM>1.85){stepM=me.step;if(me.speed>3.1&&me.ground){SFX.step(null,.2);if(bot&&me.p.distanceTo(foe.p)<15)bot.hear(me.p)}}if(me.step<stepM)stepM=0}
  if(bot){bot.tick(dt,me,G.st==='live');if(!foe.dead){foe.tick(dt,freeze);if(foe.in.fire)botFire();if(foe.land){SFX.land(foe.p);foe.land=0}
    if(G.st==='live'&&foe.G.scope&&foe.zoom&&!bot.see)foe.zoom=0}}
  else if(net.live){foe.relT=Math.max(0,foe.relT-dt);if(foe.ground)foe.step+=foe.speed*dt}
  if(foe.step-stepF>1.85){stepF=foe.step;if(foe.speed>3.1&&foe.ground&&!foe.dead)SFX.step(foe.p,1.15)}if(foe.step<stepF)stepF=0}
function loop(t){requestAnimationFrame(loop);const n=now();let dt=Math.min(.1,(n-last)/1000);last=n;if(dt<=0)return;frame++;run(dt)}
function run(dt){const idle=G.pause&&!net.live&&G.on;
  if(G.on&&!idle){acc+=dt;while(acc>=TICK){simTick(TICK);acc-=TICK}G.t-=dt;clock(dt)}
  const k=acc/TICK;
  if(!G.on){if(foeS){foeS.walk(foe,dt);const M=MAPS[G.mapI],a=2.5+Math.sin(now()*.00016)*.35-.55,f=foe.p,rx=innerWidth>900?-.72:0;vA.set(f.x-Math.sin(a)*2.9,1.15,f.z-Math.cos(a)*2.9);cam.position.copy(vA);vB.set(f.x,1.42,f.z);const r=new V3(Math.cos(a),0,-Math.sin(a)).multiplyScalar(-rx);cam.fov=46;cam.lookAt(vB.add(r));cam.updateProjectionMatrix()}}
  else if(!idle){
    if(net.live&&!foe.dead)remote.apply(foe);
    if(foe.dead)foeS.drop(dt);else{const q=foe.p.clone();if(bot)foe.p.lerpVectors(foe.pp,q,k);foeS.walk(foe,dt);foe.p.copy(q)}
    me.eye(view,k);let yaw=me.yaw-lerp(me.pkx,me.kx,k)*D2R,pitch=me.pitch+lerp(me.pky,me.ky,k)*D2R,roll=0;
    if(+S.cm&&!me.dead){const lat=me.v.x*Math.cos(me.yaw)-me.v.z*Math.sin(me.yaw);view.y+=camD.to(0,dt);roll=camR.to(me.zoom?0:-lat*.0018,dt)}
    if(me.dead){deadT+=dt;const u=1-Math.exp(-deadT*5);view.y=lerp(view.y,me.p.y+.35,u);roll=u*.32;vA.copy(foe.p);vA.y+=1.2;vA.sub(view);if(deadT>.25){const w=1-Math.exp(-dt*5);me.yaw=wrap(me.yaw+wrap(Math.atan2(-vA.x,-vA.z)-me.yaw)*w);me.pitch=lerp(me.pitch,Math.atan2(vA.y,Math.hypot(vA.x,vA.z)),w)}}
    cam.position.copy(view);cam.rotation.set(pitch,yaw,roll,'YXZ');const tf=vfov(me.zoom?me.G.scope[me.zoom-1]:S.fov);cam.fov=me.zoom||Math.abs(cam.fov-tf)>25?lerp(cam.fov,tf,Math.min(1,dt*38)):tf;cam.updateProjectionMatrix();
    SFX.ear(view,yaw,pitch);if(G.st==='live')sight(dt)}
  cam.updateMatrixWorld();fx.tick(idle?0:dt);
  const scoped=G.on&&me.zoom&&me.zoomT>.06;$('#scope').hidden=!scoped;
  R.clear();R.render(W.scene,cam);
  if(G.on&&!me.dead&&!scoped){V.update(me,idle?0:dt,mdx/Math.max(dt,.004)*.0166,mdy/Math.max(dt,.004)*.0166,k);V.root.quaternion.copy(cam.quaternion);V.root.visible=!!+S.vm;vcam.quaternion.copy(cam.quaternion);if(frame%6===0||me.pp.distanceToSquared(me.p)>0)vsunT=cast(cam.position,W.sd,40)<40?.05:1;vsun.intensity=lerp(vsun.intensity,W.sun.intensity*vsunT,Math.min(1,dt*12));R.clearDepth();R.render(vs,vcam)}
  mdx=mdy=0;
  if(mk>0)mk-=dt;cross();hurtA=Math.max(0,hurtA-dt*1.6);dirA=Math.max(0,dirA-dt*1.1);if(G.on){$('#hurt').style.opacity=me.dead?.75:hurtA*.8;$('#dir').style.opacity=dirA;hud()}
  if(net.live&&G.on){netT+=dt;if(netT>=1/64){netT=netT>.05?0:netT-1/64;if(G.st!=='end')sendState()}}
  fpsN++;fpsT+=dt;if(fpsT>.5){$('#net').textContent=[+S.fps?Math.round(fpsN/fpsT)+' fps':'',net.live&&net.ping?Math.round(net.ping)+' ms':''].filter(Boolean).join('  ');G.fps=fpsN/fpsT;fpsN=fpsT=0}}
let vsunT=1;const camD=new Spr(15,.6),camR=new Spr(12,.65);
// when the opponent comes into view, note how far the crosshair was from the head
function sight(dt){if(foe.dead||me.dead)return;const h=foeS.headAt;vA.subVectors(h,view);const d=vA.length();vA.divideScalar(d);me.dir(0,0,vB);const a=Math.acos(clamp(vA.dot(vB),-1,1))/D2R;const vis=a<50&&(clear(view,h)||clear(view,foeS.wp('Spine1')));
  if(vis){if(seenGap>.6){ST.off.push(a);RD.seen=now();RD.first=0}seenGap=0}else seenGap+=dt}
function clock(dt){const c=$('#clock');
  if(G.st==='count'){const n=Math.ceil(G.t);if(n!==G.last&&n>0&&n<=3){G.last=n;SFX.beep()}c.textContent=Math.max(1,n);c.className='hot';if(G.t<=0){G.st='live';G.t=60;seenGap=1;SFX.beep(1);banner('');buf=0}}
  else if(G.st==='live'){const n=Math.max(0,Math.ceil(G.t));c.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');c.className=n<=20?'hot':'';if(G.t<54&&G.r<2)$('#tip').textContent='';
    if(G.t<20){if(!G.rev){G.rev=1;$('#tip').textContent='Positions revealed';if(bot)G.bh=0}fx.mark.visible=!foe.dead;fx.mark.material.color.set(S.enemy);fx.mark.position.set(foe.p.x,foe.p.y+2.15,foe.p.z);if(bot&&(G.bh-=dt)<0){G.bh=1.5;bot.hear(me.p,true)}}else G.rev=0;
    if(G.t<=0&&(!net.live||net.isHost)&&!G.jt){const f=net.live?(foe.hpSeen??100):foe.hp;finish(me.hp===f?2:me.hp>f?0:1,'time')}}
  else if(G.st==='over'&&G.t<=0)next()}
const T={};const put=(s,v)=>{if(T[s]!==v){T[s]=v;$(s).textContent=v}};
function hud(){put('#s0',G.sc[0]);put('#s1',G.sc[1]);const h=Math.max(0,Math.ceil(me.hp));if(T.hp!==h){T.hp=h;$('#hpb').style.width=h+'%';$('#hp').className=h<=35?'low':''}put('#hpn',h);put('#amn',me.kn||me.relT>0?'':me.ammo);put('#amt',me.kn?'Knife':me.relT>0?'Reloading':me.G.n)}
function banner(a,b=''){const e=$('#ban');e.classList.toggle('on',!!(a||b));if(a||b){e.children[0].textContent=a;e.children[1].textContent=b}}

/* ---------- menus ---------- */
const show=s=>$(s).hidden=false;function hide(s){$(s).hidden=true}
function openPause(){if(!G.on||G.st==='end'||!$('#set').hidden)return;G.pause=true;const first=net.live&&G.r===0&&G.st==='count';$('#ph').textContent=first?'Duel starting':net.live?'Duel in progress':'Paused';$('#pp').textContent=first?'Press Play so the game can use your mouse.':net.live?'The duel keeps running while this is open.':'';$('#resume').textContent=first?'Play':'Resume';show('#pause');$('#resume').focus()}
let tab='bot';
function segs(){document.querySelectorAll('.seg').forEach(g=>{const k=g.dataset.key;g.querySelectorAll('button').forEach(b=>{const on=String(S[k])===b.dataset.v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})})}
document.querySelectorAll('.seg').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=g.dataset.key,v=b.dataset.v;S[k]=typeof DEF[k]==='number'?+v:v;save();segs();
  if(k==='map'&&!G.on){loadMap(+v);stage()}if(k==='mode'&&!G.on)stage();if(k==='enemy'){foeS.col.value.set(v);document.documentElement.style.setProperty('--foe',v)}if(k==='q')size();if(k==='cd'||k==='co')prev()}));
document.querySelectorAll('.sw button').forEach(b=>b.style.setProperty('--c',b.dataset.v));
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;lobby()});
function lobby(){document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('on',b.dataset.tab===tab);b.setAttribute('aria-pressed',b.dataset.tab===tab)});$('#bot').hidden=tab!=='bot';$('#friend').hidden=tab!=='friend';$('#lvrow').hidden=tab!=='bot';const on=!!net.code;$('#enter').hidden=on;$('#lobby').hidden=!on;$('#setup').hidden=tab==='friend'&&on&&!net.isHost;
  if(on){$('#lt').textContent=net.live?(net.isHost?net.foe+' is here. Pick the rules and start.':'Connected to '+net.foe+'. They start the duel, then you press Play.'):'Send this code to your friend. Waiting for them to join.';$('#code').textContent=net.code;$('#code').hidden=net.live;$('#copy').hidden=net.live;$('#begin').hidden=!(net.live&&net.isHost)}}
async function full(){if(TEST)return;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();if(navigator.keyboard&&navigator.keyboard.lock)await navigator.keyboard.lock(['ControlLeft','KeyW','KeyS','KeyD','KeyA','KeyR'])}catch(e){}}
const cfg=()=>({mode:S.mode,map:+S.map,to:+S.to,hs:+S.hs,level:+S.level});
async function enter(f){SFX.init();f();const l=lock();full();await l;need()}
// if the browser refuses to hand over the mouse, stop and say so instead of leaving the player stuck
function need(){setTimeout(()=>{if(G.on&&!locked&&G.st!=='end'&&$('#pause').hidden){openPause();if($('#resume').textContent==='Play')return;$('#ph').textContent='Mouse not captured';$('#pp').textContent='Press Resume so the game can use your mouse.'}},500)}
$('#play').onclick=()=>{net.leave();enter(()=>startMatch(cfg()))};
$('#begin').onclick=()=>{if(net.live)enter(()=>{net.tx({k:'go',c:cfg()});startMatch(cfg())})};
$('#again').onclick=()=>enter(()=>{if(net.live){net.tx({k:'go',c:G.cfg});startMatch(G.cfg)}else startMatch(G.cfg)});
$('#home').onclick=()=>{net.leave();toMenu()};$('#quit').onclick=()=>{net.leave();toMenu()};
$('#resume').onclick=async()=>{SFX.init();await lock();if(!TEST)setTimeout(()=>{if(G.on&&!locked)$('#pp').textContent='Your browser needs a second before it gives the mouse back. Press '+$('#resume').textContent+' again.'},300);if(TEST){hide('#pause');G.pause=false}};
const nm=()=>{S.name=cleanName($('#nm').value,'');save();return S.name||'Player'};
const busy=async(b,t,f)=>{const o=b.textContent;$('#err').textContent='';b.disabled=true;b.textContent=t;try{await f()}catch(e){$('#err').textContent=e.message||'Something went wrong. Try again.'}b.disabled=false;b.textContent=o;lobby()};
$('#host').onclick=()=>busy($('#host'),'Creating',()=>net.host(nm()));
$('#jf').onsubmit=e=>{e.preventDefault();const c=$('#cd').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length!==5){$('#err').textContent='The code is 5 letters.';return}SFX.init();busy($('#join'),'Joining',()=>net.join(c,nm()))};
$('#leave').onclick=()=>{net.leave();lobby()};
$('#copy').onclick=async()=>{const web=location.protocol.startsWith('http'),t=web?location.origin+location.pathname+'?join='+net.code:net.code;try{await navigator.clipboard.writeText(t);$('#copy').textContent=web?'Link copied':'Code copied'}catch(e){$('#err').textContent='Could not copy. Read out the code instead.'}setTimeout(()=>$('#copy').textContent='Copy invite',1600)};
const openSet=()=>{hide('#pause');show('#set');prev();$('#n-sens').focus()};$('#open').onclick=openSet;$('#pset').onclick=openSet;
$('#done').onclick=()=>{hide('#set');if(G.on&&G.st!=='end')openPause()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#set').hidden)$('#done').click()});
const OUT={zoom:v=>(+v).toFixed(2),fov:v=>v+'°',vol:v=>v+'%',cs:v=>v,cg:v=>v,ct:v=>v};
for(const k of['sens','zoom','cs','cg','ct','cc','fov','vol']){const i=$('#s-'+k),o=i.parentElement.querySelector('output'),f=()=>{if(o)o.textContent=OUT[k]?OUT[k](S[k]):S[k]};i.value=S[k];f();i.addEventListener('input',()=>{S[k]=k==='cc'?i.value:+i.value;if(k==='sens')$('#n-sens').value=S.sens;f();save();prev();if(k==='vol')SFX.vol()})}
$('#n-sens').value=S.sens;$('#n-sens').addEventListener('input',e=>{const v=+e.target.value;if(v>=.05&&v<=20){S.sens=v;$('#s-sens').value=v;save();prev()}});
function prev(){const c=$('#xp'),x=c.getContext('2d');x.fillStyle='#b7a990';x.fillRect(0,0,220,120);x.fillStyle='#24403c';x.fillRect(220,0,220,120);drawX(x,110,60,1.4);drawX(x,330,60,1.4);$('#cm').textContent='At 800 DPI, a full turn takes '+(360/(.022*S.sens)/800*2.54).toFixed(0)+' cm.'}
$('#nm').value=S.name;

/* ---------- start ---------- */
(async()=>{const step=t=>{$('#lm').textContent=t;return new Promise(r=>setTimeout(r,15))};
  try{await step('Loading arenas');await W.load();await step('Loading soldier and weapons');await Kit.load();foeS=new Soldier();W.scene.add(foeS.root);V=new View();V.build();vs.add(V.root);fx=new Fx(W.scene,vs);document.documentElement.style.setProperty('--foe',S.enemy);
    await step('Warming up');size();loadMap(clamp(+S.map|0,0,2));stage();foeS.walk(foe,.016);for(const k in V.k)V.k[k].visible=true;V.tr.visible=true;V.stance();fx.vf.visible=fx.ff.visible=true;for(const a of['tr','ho','pf','cs'])fx[a][0].m?fx[a][0].m.visible=true:fx[a][0].visible=true;R.compile(W.scene,cam);R.compile(vs,vcam);R.render(W.scene,cam);R.render(vs,vcam);fx.wipe();
    segs();const j=new URLSearchParams(location.search).get('join');if(j){tab='friend';$('#cd').value=j.slice(0,5).toUpperCase()}lobby();document.body.classList.remove('loading');last=now();requestAnimationFrame(loop)}
  catch(e){console.error(e);$('#lm').textContent='The game could not start. Reload the page to try again. It needs a browser with 3D graphics switched on, such as Chrome or Edge.'}})();
if(TEST)window.__g={G,me,foe,K,S,ST:()=>ST,RD:()=>RD,net,turn,run,start:startMatch,get bot(){return bot},get foeS(){return foeS},fire(){buf=now();tryFire()},swap,stab,inspect,view,vcam,vs,trig(v){trig=v},V:()=>V,W,cam,R,over,matchEnd,toMenu};
