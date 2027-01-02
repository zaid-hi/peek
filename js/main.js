// The duel: loop, controls, rounds, menus
const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:false,powerPreference:'high-performance',stencil:false});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.autoClear=false;
const W=new World(R),cam=new THREE.PerspectiveCamera(74,1,.05,220),vcam=new THREE.PerspectiveCamera(58,1,.01,6),vs=new THREE.Scene(),vsun=new THREE.DirectionalLight('#fff',2);vs.add(vsun,vsun.target);
// the hands and weapon shade themselves
vsun.castShadow=true;{const c=vsun.shadow;c.mapSize.set(1024,1024);c.bias=-.0006;c.normalBias=.0022;c.radius=2.5;const k=c.camera;k.left=k.bottom=-.62;k.right=k.top=.62;k.near=.5;k.far=4;k.updateProjectionMatrix()}
const post=new Post(R);let motes,exp=1;
let foe=new Actor();const me=new Actor(),X=$('#x').getContext('2d');let foeS,V,fx,ju,fires=null,bot,view=new V3();
const G={st:'menu',on:false,r:0,sc:[0,0],t:0,cfg:null,mapI:-1,pause:false,side:1};
const stat0=()=>({shots:0,hits:0,heads:0,off:[],react:[]});let ST=stat0(),RD={};
const vfov=h=>2*Math.atan(Math.tan(h*D2R/2)*.75)/D2R;
const now=()=>performance.now();

/* ---------- screen ---------- */
let dyn=1;// drops the resolution a step at a time on a computer that cannot keep up
function size(){const w=innerWidth,h=innerHeight,p=Math.min(devicePixelRatio,2)*[.7,1,1][S.q],q=(S.q===2?Math.max(p,Math.min(2,devicePixelRatio*1.4)):p)*(S.q===2?1:dyn);R.setPixelRatio(q);R.setSize(w,h,false);post.size(Math.max(2,Math.floor(w*q)),Math.max(2,Math.floor(h*q)),S.q);cam.aspect=vcam.aspect=w/h;vcam.updateProjectionMatrix();const c=$('#x'),d=devicePixelRatio;c.width=w*d;c.height=h*d;c.style.width=c.width/d+'px';c.style.height=c.height/d+'px';R.shadowMap.needsUpdate=true}
addEventListener('resize',()=>{size();cross()});
// drawX lives in cross.js
let mk=0,mkL=.24,mkH=false,mkK=false;const mark=(head,kill)=>{mk=mkL=kill?.32:head?.36:.24;mkH=head;mkK=kill};
// only the middle is wiped each frame. The whole layer is wiped 4 times a second, because a browser can hand it back black and the edges would stay black
let xop=0,xall=0;function cross(){if(REP.on)return REP.cross();const c=X.canvas,d=devicePixelRatio,cx=Math.floor(c.width/2),cy=Math.floor(c.height/2);if(now()-xall>250){xall=now();X.clearRect(0,0,c.width,c.height)}else X.clearRect(cx-260*d,cy-330*d,520*d,490*d);if(!G.on||me.dead||G.st==='end')return;if(!me.zoom&&(me.kn||!me.G.scope)){let y=0,x=0,op=0;if(+S.cx&&!me.kn){op=Math.max(0,+S.cx===2?me.pen-.002:me.spread()-me.G.acc[me.cr>.6?1:0]-.002)*c.height/2/Math.tan(cam.fov*D2R/2);xop+=(Math.min(op,70*d)-xop)*.35}else xop=0;if(+S.cr&&!me.kn){const f=c.height/2/Math.tan(cam.fov*D2R/2);x=Math.tan((me.px*2-me.kx)*D2R)*f;y=Math.tan((me.py*2-me.ky)*D2R)*f}drawX(X,c.width/2+x,c.height/2-y,d,xop,innerHeight,S,mk>0&&+S.cf?hitC(S.cc):S.cc)}
  hitMark(cx,cy,d)}
// hit marker: snaps in large, settles, fades. White body, gold head, enemy colour for a kill
function hitMark(cx,cy,d){if(mk>0){const u=1-mk/mkL,z=1+(mkK?.9:mkH?.7:.35)*Math.exp(-u*14),w=(mkK?3:mkH?2.6:2)*d,a=(mkK?9:7)*d*z,b=(mkK?21:mkH?17:12)*d*z;X.globalAlpha=Math.min(1,mk*7);X.lineCap='round';for(const[c,l]of[['#0009',w+2*d],[mkK?S.enemy:mkH?'#ffd34d':'#fff',w]]){X.strokeStyle=c;X.lineWidth=l;X.beginPath();for(const[i,j]of[[1,1],[1,-1],[-1,1],[-1,-1]]){X.moveTo(cx+i*a,cy+j*a);X.lineTo(cx+i*b,cy+j*b)}X.stroke()}X.globalAlpha=1}}

/* ---------- controls ---------- */
const K={};let locked=false,wantLock=false,buf=0,trig=false,trig2=false,mdx=0,mdy=0;
// Some built-in browsers (app previews, embedded pages) never hand over the mouse. "free" plays without capture: moving the mouse turns you, holding it near an edge keeps turning.
let free=false,everLock=false,why='',mX=null,mY=0;const wait=t=>new Promise(r=>setTimeout(r,t));
async function lock(){if(TEST){locked=true;return}if(MOB){freeOn();return}wantLock=true;const c=$('#c');why='';if(!c.requestPointerLock){why='none';return}
  for(let n=0;n<3&&!document.pointerLockElement;n++){if(n)await wait(n*200);try{await c.requestPointerLock(+S.raw&&n===0?{unadjustedMovement:true}:undefined);why='';free=false;return}catch(e){why=e&&e.name||'error';if(free)break}}if(free&&!document.pointerLockElement)freeOn()}
function freeOn(){mX=null;locked=true;document.body.classList.add('free');hide('#pause');G.pause=false;last=now()}
// q: quietly, without the pause menu. Against the computer the match waits all the same
function letGo(q){locked=false;document.body.classList.remove('free');trig=trig2=false;for(const k in K)K[k]=0;HELD.clear();BOARD.show(0);if(V)V.lookHold=false;if(rel&&rel.t>0){rel=null;me.knT=0;me.drawT=.45;V.held=false;V.show('mol')}if(q)G.pause=true;else if(G.on&&G.st!=='end')openPause()}
function edge(dt){if(!free||!locked||!G.on||me.dead||mX===null)return;const f=(v,m)=>{const b=Math.min(110,m*.14);return v<b?-Math.min(1,(b-v)/b):v>m-b?Math.min(1,(v-m+b)/b):0},z=me.zoom?me.G.scope[me.zoom-1]/90:1,x=f(mX,innerWidth),y=f(mY,innerHeight);me.yaw=wrap(me.yaw-x*Math.abs(x)*2.8*z*dt);me.pitch=clamp(me.pitch-y*Math.abs(y)*1.1*z*dt,-1.55,1.55)}
addEventListener('blur',()=>{if(V)V.lookHold=false;if(free&&locked)letGo();else if(!TEST&&!MOB&&everLock&&!locked&&!grabT&&$('#pause').hidden)openPause()});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===$('#c');document.body.classList.toggle('held',locked);if(locked){everLock=true;hide('#pause');G.pause=false;last=now();if($('#tip').textContent===BACK)$('#tip').textContent=''}else{letGo(adrift());regrab()}});
// Esc leaves full screen as well. If full screen is still there or on its way (fullT), the browser dropped the mouse by itself (it does that while changing the window). That is adrift: no pause menu, so no cursor either (style.css hides it while a match has no menu open), and the game takes the mouse back. Leaving full screen or the window opens the menu after all
let grabT=0,fullT=false,poke=false;const BACK='Click or press a key to take the mouse back',adrift=()=>!TEST&&!MOB&&!free&&everLock&&G.on&&G.st!=='end'&&!document.pointerLockElement&&!!(document.fullscreenElement||fullT)&&!$('.panel:not([hidden])');
function regrab(){if(TEST||MOB||!everLock)return;clearTimeout(grabT);poke=false;const t=grabT=setTimeout(async()=>{if((G.on&&G.st!=='end'||Late.on)&&!locked&&document.fullscreenElement&&document.hasFocus()&&$('#set').hidden&&$('#xset').hidden&&$('#bset').hidden)await lock();if(grabT!==t)return;grabT=0;if(document.pointerLockElement||fullT)return;
  // Chrome gives it back by itself only within a few seconds of a click or key. Otherwise the next one asks again (below), and that it does not refuse. poke: there was one while this was still trying
  if(adrift()&&document.hasFocus()){if(poke)lock().then(()=>need(1));else{tipN++;$('#tip').textContent=BACK}}else if($('#pause').hidden)openPause()},180)}
document.addEventListener('fullscreenchange',()=>{if(TEST||MOB||!G.on&&!Late.on||locked)return;if(document.fullscreenElement)regrab();else if($('#pause').hidden)openPause()});
for(const n of['mousedown','keydown'])addEventListener(n,e=>{if(e.repeat||/^(Esc|Alt|Meta|OS)/.test(e.code||'')||!adrift())return;/* the game's own keys do nothing else meanwhile, as when it has the mouse */if(e.code&&(BIND.of(e.code)||e.code==='Tab'))e.preventDefault();if(grabT)poke=true;else lock().then(()=>need(1))},true);
document.addEventListener('mousemove',e=>{if(!locked||!G.on)return;if(free){const x=e.clientX,y=e.clientY;if(mX!==null&&!me.dead)turn(x-mX,y-mY);mX=x;mY=y}else if(!me.dead)turn(e.movementX,e.movementY)});
function turn(x,y){if(Math.abs(x)>1500||Math.abs(y)>1500)return;const z=me.zoom?me.G.scope[me.zoom-1]/90*S.zoom:1,k=.022*S.sens*z*D2R;me.yaw=wrap(me.yaw-x*k);me.pitch=clamp(me.pitch-y*k,-1.55,1.55);mdx+=x;mdy+=y}
// Everything goes through the player's own keys (binds.js). HELD: what is down now, so two keys on one action do not cut each other off.
const MAPK={forward:'f',back:'b',left:'l',right:'r',jump:'j',crouch:'c',walk:'w'},GUNK=['main','pistol','knife','molotov'],HELD=new Map(),ky=(a,mid)=>BIND.key(a,mid)||'(no key)';let ctip=0,wheelT=0,jq=0;
function act(a,rep){const k=MAPK[a];if(k==='c'&&+S.ch){if(!rep)K.c=K.c?0:1;return}if(k){if(k==='j'&&!rep)jq=now();K[k]=1;return}if(rep)return;
  if(a==='fire'){if(buyT)buy(0);trig=true;buf=now();if(me.kn)stab(0);else tryFire()}else if(a==='alt'){if(me.kn){trig2=true;buf2=now();stab(1)}else if(!me.dead&&me.setZoom()){SFX.zoom()}}
  else if(a==='reload')reload();else if(a==='inspect'){V.lookHold=true;inspect()}else if(a==='buy')buy(buyT?0:1);else if(a==='score')BOARD.show(1);else if(a==='clip')REP.save();else if(a==='last')swap(me.lastSlot);else if(a==='next')nextGun(1);else if(a==='prev')nextGun(-1);else swap(GUNK.indexOf(a))}
function unact(a){const k=MAPK[a];if(k){if(!(k==='c'&&+S.ch))K[k]=0}else if(a==='fire')trig=false;else if(a==='alt')trig2=false;else if(a==='inspect'&&V)V.lookHold=false;else if(a==='score')BOARD.show(0)}
function nextGun(d){const n=[0,1,2,3].filter(i=>i===2||(i===3?me.nade:me.lo[i])),i=n.indexOf(me.slot);swap(n[(i+d+n.length)%n.length])}
function dn(c,rep){const a=BIND.of(c);if(!a)return;HELD.set(c,a);act(a,rep)}
function up(c){const a=HELD.get(c);if(!a)return;HELD.delete(c);for(const b of HELD.values())if(b===a)return;unact(a)}
document.addEventListener('mousedown',e=>{if(!locked||!G.on)return;e.preventDefault();dn('Mouse'+e.button)});
document.addEventListener('mouseup',e=>up('Mouse'+e.button));
// the side buttons would leave the page
for(const n of['mousedown','mouseup','auxclick'])document.addEventListener(n,e=>{if(G.on&&e.button>2)e.preventDefault()});
// A turn of the wheel is a press and a release. Jumps count every notch, the rest one in 90 ms. Moving keys stay down a moment, or nothing would happen.
const wheelUp={};document.addEventListener('wheel',e=>{if(!G.on||!locked)return;e.preventDefault();const d=e.deltaY||e.deltaX,c=d>0?'WheelDown':'WheelUp',a=BIND.of(c);if(!d||!a)return;if(a!=='jump'){if(now()-wheelT<=90)return;wheelT=now()}clearTimeout(wheelUp[c]);dn(c);if(MAPK[a]&&a!=='jump')wheelUp[c]=setTimeout(()=>up(c),150);else up(c)},{passive:false});
document.addEventListener('contextmenu',e=>{if(G.on)e.preventDefault()});
addEventListener('keydown',e=>{if(!G.on||!locked)return;const c=e.code,a=BIND.of(c);if(e.ctrlKey||a||c==='Tab')e.preventDefault();
  if(c==='Enter'&&G.st==='over'&&G.lap){if(!e.repeat)G.t=0;return}if(buyT&&/^Digit\d$/.test(c)&&!(a==='buy'&&!buyList()[c[5]-1])){if(!e.repeat)buyPick(+c[5]);return}
  // outside full screen the browser keeps Ctrl+W for itself, so say it once
  if(e.ctrlKey&&a&&c.startsWith('Control')&&!(a==='crouch'&&+S.ch)&&!ctip&&!TEST&&!(keyLock&&document.fullscreenElement)){ctip=1;const o=a==='crouch'&&BIND.all.crouch.find(k=>k&&!k.startsWith('Control'));tipFor('Careful: outside full screen, Ctrl and W together close the tab.'+(o?' '+BIND.name(o)+' crouches too.':''))}
  if(a)dn(c,e.repeat);else if(c==='KeyT'&&!e.repeat&&bot instanceof Target){bot.move=!bot.move;tipFor(bot.move?'Target moves':'Target stands still')}});
addEventListener('keyup',e=>up(e.code));
addEventListener('beforeunload',e=>{if(G.on&&G.st!=='end'&&!TEST)e.preventDefault()});
// shooting keeps working after a round is won, until the next one starts
const hot=()=>G.st==='live'||G.st==='over';
function reload(){if(hot()&&me.reload()){SFX.reload(me.g);if(net.live)net.tx({k:'rl'})}}

/* ---------- knife ---------- */
let buf2=0,kHit=null,combo=0,slashT=0;
function swap(k){if(me.swap(k)){rel=null;V.held=false;kHit=null;trig=false;buf=buf2=0;SFX.hush(0);SFX.draw(k===3?'pistol':k===2?'knife':me.G.c)}}
function inspect(){if(me.dead||me.kn===2&&me.gad||me.relT>0||me.zoom||V.busy)return;V.look();if(!me.kn)Fan.look(me.g);if(me.kn===1&&net.live)net.tx({k:'kn',a:4})}
// h: 0 slash, 1 stab. Three slashes chain, each from where the last one ended.
function stab(h){if(me.kn===2)return GAD.use();if(me.dead||!me.kn||me.knT>0||me.drawT>0)return;DM.safe=0;const first=now()-slashT>800;buf=buf2=0;me.knT=h?KNIFE.gap2:KNIFE.gap;combo=h?3:now()-slashT<900&&combo<3?(combo+1)%3:0;if(!h)slashT=now();V.attack(combo);const c=V.clip;kHit={t:c.hit,h,first};if(+S.cm)camR.v+=c.roll*.35;SFX.swing(combo);if(net.live)net.tx({k:'kn',a:combo})}
function cutNow(h,first){if(me.dead||!me.kn)return;const o=view.clone(),R=h?KNIFE.reach2:KNIFE.reach;let best=null;
  if(G.st==='live')for(const t of DM.on?DM.enemies():[{a:foe,s:foeS}])if(!t.a.dead)for(const[x,y]of h?[[0,0],[-5,0],[5,0],[0,-7],[0,7]]:[[0,0],[-8,0],[8,0],[-17,0],[17,0],[0,-9],[0,9],[-10,-9],[10,-9]]){const d=me.dir(x,y),w=cast(o,d,R),q=rayCaps(o,d,t.s.caps,w);if(q&&(!best||q.t<best.t))best={t:q.t,d,w:t}}
  if(best){if(DM.on)DM.use(best.w);const d=best.d,p=o.clone().addScaledVector(d,best.t),f=Math.hypot(d.x,d.z)||1,bx=foe.p.x-me.p.x,bz=foe.p.z-me.p.z,back=(-Math.sin(foe.yaw)*bx-Math.cos(foe.yaw)*bz)/(Math.hypot(bx,bz)||1)>.475,raw=knifeRaw(h,back,first),dm=wear(foe,raw,KARM,'chest'),part=back&&h?'back':'knife';V.stop=h?.075:.05;ju.blood(p,d,0,dm);SFX.cut(back&&h);landed(dm,!!(back&&h),S.knife);foeS.flinch('chest',d);if(+S.cm)camD.v-=.12;if(net.live)net.tx({k:'h',r:G.r,d:dm,b:raw,p:part,g:S.knife==='dua'||Fan.knives[S.knife]?'kar':S.knife/* an older page only takes damage from knives it knows */,v:[d.x,d.y,d.z]});else{hurtFoe(dm,d,part);if(bot&&!foe.dead)bot.hear(me.p,true)}return}
  if((DM.on||foe.dead)&&bodyShot(o,me.dir(),R,1.2)){SFX.cut(false);return}
  if(GAD.hitDecoy(0,o,me.dir(),R)){SFX.cut(false);GAD.popped(GAD.hitO);return}
  const d=me.dir(),w=cast(o,d,R*.9),ax=hitInfo.ax,sg=hitInfo.s;if(hitInfo.b){const n=new V3();n.setComponent(ax,sg);const p=o.addScaledVector(d,w);fx.spark(p,n);SFX.clang(p);V.stop=.035}}

/* ---------- fire. Only clips from before the power-ups still have any ---------- */
let rel=null;
// health lost in flames. No slowing down and no jolt. Each player works out their own
function away(p){const v=p.clone().sub(fires.from).setY(0);return v.lengthSq()<1e-4?v.set(0,0,1):v.normalize()}
function fire(dt){if(!fires||G.st!=='live')return;let d=me.dead?0:fires.damage(me.p.x,me.p.y,me.p.z,dt,0);if(d){const t=me.tag,a=hurtA;hurtMe(d,away(me.p),fires.by===0?'self':'fire','mol');me.tag=t;if(!me.dead)hurtA=Math.min(1,a+.12+d*.03);SFX.sizzle&&SFX.sizzle()}
  if(bot)DM.each(q=>{if(!foe.dead&&(d=fires.damage(foe.p.x,foe.p.y,foe.p.z,dt,q?'b'+q.i:1))){const t=foe.tag,own=fires.by===1;if(!own){RD.dealt=(RD.dealt||0)+Math.min(d,foe.hp);ju.number(Math.round(d),false)}hurtFoe(d,away(foe.p).setY(.2).normalize(),own?'self':'fire');foe.tag=t}});
  // online the other browser works out its own burns, so show them from the health it reports
  if(net.live){const hp=foe.hpSeen??100,l=foe.hpWas??hp;foe.hpWas=hp;if(hp<l&&l-hp<17&&now()-(LH.at||0)>400&&!foe.dead&&fires.touch(foe.p.x,foe.p.y,foe.p.z)&&fires.by===0){RD.dealt=(RD.dealt||0)+l-hp;ju.number(Math.round(l-hp),false)}}}
const _up=new V3(0,1,0);

/* ---------- loadout ---------- */
// what somebody brings this round, from the rules and their own picks
// Both sides derive the decider from the same match seed, even after a drawn round.
function goldenGuns(c){
  const pick=(list,salt)=>list[((c.seed||1)*48271+salt)%list.length];
  const primary=c.mode==='pistol'?null:pick(c.mode==='snipe'?['awp','scout']:PRIM,17);
  return [primary,pick(SEC,31)]
}
const loadout=(r,prim,sec)=>{if(G.gold&&G.gold===G.cfg)return goldenGuns(G.cfg);const m=G.cfg.mode;if(m==='pistol')return[null,sec];if(m==='snipe')return[GUNS[prim].c==='sniper'?prim:'awp',sec];if(m==='mix'){let x=(G.cfg.seed||1)+Math.floor(r/2)*7919;const n=()=>x=(x*48271)%2147483647;n();return[PRIM[n()%PRIM.length],SEC[n()%SEC.length]]}return[prim,sec]};
let buyT=0,buyGot='';
// what you pick is in your hands at once: in the countdown, on the range, in deathmatch, and in the first 15 of a round's 60 seconds while nothing has happened to you yet
const buyNow=()=>G.st==='count'||!!G.cfg.range||DM.on&&!DM.team||G.st==='live'&&!me.dead&&G.t>45&&!(RD.shots||RD.hits||RD.took||RD.dealt||RD.mol);
const buyNote=()=>put('#bp',buyT===50?(MOB?'Tap one. Guns closes this.':'Press a number. '+ky('buy')+' closes this. Then '+ky('molotov',1)+' holds it.'):(MOB?'Tap one. ':'Press a number. ')+(G.gold||G.cfg.mode==='mix'||G.st==='count'||G.cfg.range||DM.on&&!DM.team?'':buyNow()?'Guns change at once. ':G.lap?'Guns change next match. ':'Guns change next round. ')+(MOB?'Guns closes this.':ky('buy')+' closes this.'));
const KORD=[...Object.keys(LUX),...Object.keys(KNAME).filter(k=>!LUX[k])],PALL=[...PRIM,...SEC,...KORD];
// the number of the power-ups in the first menu
const powN=()=>G.gold||G.cfg.mode==='mix'?2:G.cfg.mode==='pistol'?3:4;
const buyList=()=>{if(buyT===50)return GAD.shop();const m=G.gold?'mix':G.cfg.mode;if(buyT===1)return[m==='own'||m==='snipe'?['Main gun',()=>buy(2),0,m==='snipe'&&GUNS[S.prim].c!=='sniper'?'awp':S.prim]:null,m!=='mix'?['Pistol',()=>buy(3),0,S.sec]:null,['Knife',()=>buy(4),0,S.knife],GAD.on?['Power-ups',()=>buy(50),0,me.gad?'g_'+me.gad:0]:null].filter(Boolean);
  if(buyT===2)return PRIM.filter(k=>m!=='snipe'||GUNS[k].c==='sniper').map(k=>[GUNS[k].n,()=>pickG('prim',k),S.prim===k,k]);if(buyT===3)return SEC.map(k=>[GUNS[k].n,()=>pickG('sec',k),S.sec===k,k]);const L=KORD.map(k=>[KNAME[k],()=>pickG('knife',k),S.knife===k,k]),i=buyT-4,n=Math.ceil(L.length/8);return[...L.slice(i*8,i*8+8),[i+1<n?'More knives':'First knives',()=>buy(i+1<n?buyT+1:4)]]};
function buy(t){if(!buyT)buyGot='';buyT=G.on&&(!me.dead||DM.on&&!DM.team||/* between two rounds you can shop, down or not */G.st==='over'&&!G.lap)&&G.st!=='end'?t:0;const e=$('#buy');e.hidden=!buyT;if(!buyT)return;$('#bh').textContent=buyT===50?'Power-ups'+(G.cfg.range?'':' · you have '+GAD.coins+(GAD.coins===1?' coin':' coins')):['','Change loadout','Main gun','Pistol'][buyT]||'Knife '+(buyT-3)+' of '+Math.ceil(KORD.length/8);e.className=buyT===1?'few':buyT===50?'pow':'';$('#tip').textContent='';$('#bl').replaceChildren(...buyList().map(([n,,on,pk,no],i)=>{const l=document.createElement('li'),s=document.createElement('span');s.textContent=n;if(pk)l.append(PIC.el(pk));else l.classList.add('txt');l.append(s);if(on)l.classList.add('on');if(no)l.classList.add('no');l.dataset.n=i+1;return l}));buyNote()}
function buyPick(n){const l=buyList()[n-1];if(l)l[1]()}
// one gun picked: back to the first page while the other one can still be changed, but not in the middle of a fight, where the menu is in the way
function pickG(k,v){S[k]=v;save();segs();if(k==='knife'){buy(0);if(me.kn===1)V.name=null;return}const at=buyNow(),m=G.cfg.mode;buyGot+=k;buy(at&&(m==='own'||m==='snipe')&&!(buyGot.includes('prim')&&buyGot.includes('sec'))&&!(G.st==='live'&&!me.dead&&(MOB||DM.on&&!DM.team))?1:0);sayLo();const say=()=>tipFor((G.lap?'Next match: ':'Next round: ')+GUNS[v].n);if(!at)say();
  /* not here yet: you get it as soon as it is, if you still want it and may still have it */else if(!Late.fit(v)){tipFor('Loading '+GUNS[v].n);Late.want(v).then(()=>{if(!G.on||S[k]!==v||!Late.fit(v))return;if(buyNow())rearm(k);else say()})}
  else rearm(k)}
// only the gun that changed is new. The other keeps its bullets, and nothing else is handed out: no health, no armour, no power-up
function rearm(k){const dm=DM.on&&!DM.team,l=loadout(dm?2*DM.life-2:G.r,S.prim,S.sec),o=me.lo,m=me.mags,i=me.slot,j=me.gi;
  if(l.join()!==o.join()){me.lo=l;me.mags=l.map((g,n)=>g===o[n]?m[n]:g?GUNS[g].mag:0);if(l[j]&&l[j]!==o[j]){me.g=l[j];me.G=GUNS[me.g];if(i===j){me.relT=me.shot=me.pen=me.zoom=me.rezoom=0;me.drawT=me.G.draw;if(!me.dead){SFX.hush(0);SFX.draw(me.G.c)}}}}
  if(k==='prim'&&i)swap(0);
  // the computer brings the same guns. Once the round runs it only changes if neither of you has seen the other and it has not fired
  if(bot&&!dm&&(G.st!=='live'||G.cfg.range||!RD.seen&&!bot.see&&foe.kn<2&&foe.mags.every((n,q)=>!foe.lo[q]||n===GUNS[foe.lo[q]].mag))){const f=loadout(G.r,S.prim,S.sec);if(f.join()!==foe.lo.join())foe.give(f)}}
let tipN=0,hintN=-1;function tipFor(t){const n=++tipN;$('#tip').textContent=t;setTimeout(()=>{if(n===tipN)$('#tip').textContent=''},2600)}

/* ---------- shooting ---------- */
// armour is a rule of the duel, on unless switched off. wear: takes one hit out of somebody's armour and says how much health it costs them.
// Online both sides keep the same count: only your hits touch their armour, and each hit carries its damage before armour
const armor=()=>!!+G.cfg.ar,wear=(a,raw,ratio,part)=>{const q=soak(raw,ratio,part,a.ar);a.ar=q[1];return q[0]},PUSH={awp:2,deagle:1.75,scout:1.5,ak:1.25,m4s:1.1,mp9:.8,p90:.8,glock:.85,usp:.95};
const foeN=()=>DM.on?DM.cur.name:$('#n1').textContent;
// everything you see and hear the moment a hit of yours lands
function landed(dm,head,g){mark(head,false);RD.hits++;RD.dealt=(RD.dealt||0)+Math.min(dm,Math.max(0,net.live?(foe.hpSeen??100):foe.hp));LH={g,head,dm};LH.at=now();if(dm)ju.number(dm,head,!net.live&&dm>=foe.hp&&!head)}
let LH={},slowT=0;const fovP=new Spr(13,.62);
// bullets and blades still move somebody who is already down
function bodyShot(o,d,max,pow){if(DM.on){for(const q of DM.all)if(q.name&&q.a.dead&&q.s.fall){const t=q.s.shove(o,d,max,pow);if(t){ju.blood(_vb.copy(o).addScaledVector(d,t),d,0);return t}}return 0}const t=foe.dead&&foeS.fall?foeS.shove(o,d,max,pow):null;if(t===null)return 0;ju.blood(_vb.copy(o).addScaledVector(d,t),d,0);return t}
const _vb=new V3();
function tryFire(){if(!hot()||me.dead||me.kn)return;if(me.ammo===0&&me.relT<=0){if(buf){SFX.dry();buf=0}reload();return}if(!me.canFire())return;buf=0;
  const zoomed=me.zoom,air=!me.ground,d=me.shoot(),o=view.clone(),wd=cast(o,d,200),wb=hitInfo.b,ax=hitInfo.ax,sg=hitInfo.s,live=G.st==='live';if(DM.on){DM.aim(o,d,wd);DM.safe=0}let h=DM.ally(DM.cur)||foe.dead||!live?null:rayCaps(o,d,foeS.caps,wd);/* their decoy stands in the way */const dc=GAD.hitDecoy(0,o,d,h?h.t:wd);if(dc)h=null;const bt=h||dc?0:bodyShot(o,d,wd,PUSH[me.g]||1);if(live){ST.shots++;RD.shots++}
  const watcher=!h&&!bt&&!dc&&Crowd.hit(o,d,wd);
  const end=o.clone().addScaledVector(d,dc||(h?h.t:bt||watcher?.distance||Math.min(wd,200)));SFX.shot(me.g);/* scoped in the moment it was drawn: the hands are not drawn then, so they may still hold the last thing */if(V.name!==me.g)V.show(me.g);V.fire(me.lk);const tint=Fan.shot(me.g),m=V.muzzle();if(!zoomed&&+S.vm)fx.flashMe(HOLD[me.g].fl,tint);const mw=m.applyQuaternion(IDQ).add(cam.position);if(!me.G.quiet)fx.lit(mw,tint);fx.tracer(zoomed?o.clone().add(new V3(0,-.12,0)):mw,end,.009,tint);
  if(me.G.c!=='sniper'&&!zoomed)fx.shell(V.port().add(cam.position),new V3(Math.cos(me.yaw),0,-Math.sin(me.yaw)),me.v);
  if(dc)GAD.popped(GAD.hitO);
  else if(h){const head=h.part==='head',helm=head&&foe.ar>0,raw=rawDmg(me.g,h.part,h.t),dm=+G.cfg.hs?head?100:0:wear(foe,raw,me.G.arm,h.part);if(head)foe.hat=helm;if(DM.on&&(net.live?(foe.hpSeen??100):foe.hp)>=100)RD.shots=1;ju.blood(end,d,head?1:0,dm,helm);if(dm){if(helm)ju.sparks(end,d);ST.hits++;if(head)ST.heads++;landed(dm,head,me.g);RD.head=head;Object.assign(LH,{zoom:zoomed,air,last:!me.ammo});SFX.hit(head,helm);foeS.flinch(h.part,d);if(RD.seen&&!RD.first){RD.first=1;ST.react.push(now()-RD.seen)}
    if(net.live)net.tx({k:'h',r:G.r,d:dm,b:raw,p:h.part,g:me.g,z:zoomed?1:0,v:[d.x,d.y,d.z]});else hurtFoe(dm,d,h.part)}}
  else if(watcher){ju.blood(end,d,0);SFX.hit(false,false)}
  else if(wb&&!bt){const n=new V3();n.setComponent(ax,sg);fx.wall(end,n,wb.k);SFX.wall(end,wb.k)}
  if(net.live)net.tx({k:'f',e:[end.x,end.y,end.z],w:h||bt||dc||watcher?0:1,spec:watcher?watcher.object.userData.id:undefined,n:[ax,sg]});if(bot)DM.each(()=>bot.hear(me.p,true))}
const IDQ=new Q4();
function hurtFoe(dm,d,part){if(foe.dead||G.st!=='live')return;foe.hp-=dm;foe.tag=Math.min(1,foe.tag+.5);if(foe.hp<=0){foeDies(d,part);finish(0)}}
// g: what did it. The body hangs for one picture, then drops: any longer reads as if the shot missed
function foeDies(d,part){BOARD.died(1,part==='self');if(part==='self'){foe.dead=true;SFX.hush(SFX.who);foeS.die(foe.v,d,'fire',1);RD.part='self';ju.feed(foeN(),GAD.on?'g_rpg':'mol',foeN(),false,1);return}
  const g=part==='fire'?'mol':part==='boom'?'g_rpg':LH.g||me.g,head=part==='head',n=G.ks=(G.ks||0)+1,pow=PUSH[g]||1;foe.dead=true;SFX.hush(SFX.who);if(head&&foe.hat)ju.popHelmet(foeS,d,pow);const at=foeS.wp(head?'Head':'Spine2');foeS.die(foe.v,d,part,pow);if(part!=='fire')ju.blood(at,d,2,LH.dm,head&&!!foe.hat);mark(head,true);slowT=.02;if(+S.cm)fovP.v-=head?95:60;SFX.kill(head,n);RD.kill=RD.seen?now()-RD.seen:0;RD.part=part;
  G.kc=now();ju.card(n,head,part==='fire'?'Burned':part==='boom'?'Rocket kill':part==='back'?'Backstab':part==='knife'?'Knife kill':GUNS[g]&&GUNS[g].c==='sniper'&&!LH.zoom?'No scope':LH.air?'Mid-air '+(head?'headshot':'kill'):head&&RD.shots===1?'One tap':head?'Headshot':LH.last?'Last bullet':'Kill');const ns=GUNS[g]&&GUNS[g].c==='sniper'&&!LH.zoom;ju.feed((DM.team?net.name:$('#n0').textContent),g,foeN(),head,1,'',ns);if(Object.hasOwn(KNAME,g))LX.kill(g,at,d);else Fan.kill(g,at,d);SHARE.kill(g,part,n,ns)}
function hurtMe(dm,d,part,g=foe.kn?foe.kk:foe.g,ns=false){if(me.dead||G.st!=='live'||DM.on&&DM.safe>0&&part!=='self')return;me.hp-=dm;me.tag=Math.min(1,me.tag+.5);RD.took=(RD.took||0)+Math.min(dm,me.hp+dm);SFX.hurt(part==='head');hurtA=Math.min(1,hurtA+.35+dm/140);const a=wrap(Math.atan2(d.x,d.z)-me.yaw);$('#dir').style.transform=`rotate(${-a}rad)`;dirA=1;
  if(me.hp<=0){me.hp=0;me.dead=true;me.zoom=0;deadT=0;DOWN.start(d,part,part==='fire'||part==='self'?1:PUSH[g]||1,dm);if(!DM.on||DM.team)buy(0);SFX.hush(0);BOARD.died(0,part==='self');RD.by=part;G.ks=0;ju.feed(part==='self'?(DM.team?net.name:$('#n0').textContent):foeN(),part==='self'&&GAD.on?'g_rpg':part==='fire'||part==='self'?'mol':g,(DM.team?net.name:$('#n0').textContent),part==='head',0,'',ns&&part!=='fire'&&part!=='self'&&!!GUNS[g]&&GUNS[g].c==='sniper');if(DM.team)return Teams.died(d,part,g);if(DM.ffa)return Party.died(d,part,g);if(net.live){net.tx({k:'dead',r:G.r,v:[d.x,d.y,d.z],p:part});if(net.isHost)judge(1)}else finish(1)}}
let hurtA=0,dirA=0,deadT=0,lowA=0,lowT=0;
// red edges while your health is low: faint from 35, strong near nothing, with a slow heartbeat below 20
function lowHp(dt){const h=me.hp,on=!me.dead&&h>0&&h<=35&&(G.st==='live'||G.st==='over'),to=on?.42+.5*(1-h/35):0;lowA+=(to-lowA)*(1-Math.exp(-dt*(on?7:4)));lowT+=dt;const b=h<20&&on&&!matchMedia('(prefers-reduced-motion:reduce)').matches?.82+.18*Math.pow(.5+.5*Math.sin(lowT*5.6),2):1,v=lowA<.005?0:Math.round(lowA*b*50)/50;if(T.low!==v){T.low=v;$('#low').style.opacity=v}}
function botFire(){if(DM.on)return DM.shoot();const a=foe;if(!a.canFire())return;const zm=+a.zoom,d=a.shoot(),o=a.eye(),wd=cast(o,d,200),wb=hitInfo.b,ax=hitInfo.ax,sg=hitInfo.s,h0=me.dead?null:rayCaps(o,d,plainCaps(me),wd),dc=GAD.hitDecoy(1,o,d,h0?h0.t:wd),h=dc?null:h0,end=o.clone().addScaledVector(d,dc||(h?h.t:wd));foeShot(end,!h&&!dc&&wb,ax,sg);if(dc)GAD.popped(0,a);if(h){const dm=+G.cfg.hs?(h.part==='head'?100:0):wear(me,rawDmg(a.g,h.part,h.t),a.G.arm,h.part);if(dm)hurtMe(dm,d,h.part,a.g,zm===0)}}
function following(q){
  return DM.team&&DM.ally(q)&&q.name&&!q.a.dead&&me.dead&&G.st==='live'&&deadT>DOWN.FOLLOW;
}
function foeShot(end,wall,ax,sg){if(foeS.gk!==foe.g||foe.kn)return;if(following(DM.cur)&&V.name===foe.g){
    foe.since=0;foe.gapT=foe.G.gap;V.fire();
    if(+S.vm)fx.flashMe(HOLD[foe.g].fl,Fan.tint(foe.g,'foe'));
  }
  foeS.kick=1;const m=foeS.gun.localToWorld(foeS.muz.clone());const tint=Fan.tint(foe.g,'foe');if(!foe.G.quiet)fx.flashFoe(m,tint);fx.tracer(m,end,.016,tint);SFX.shot(foe.g,m,foe.eye(new V3()));if(wall){const n=new V3();n.setComponent(ax,sg);const k=wall.k||(BOX.find(b=>end.x>b.a[0]-.03&&end.x<b.b[0]+.03&&end.y>b.a[1]-.03&&end.y<b.b[1]+.03&&end.z>b.a[2]-.03&&end.z<b.b[2]+.03)||{}).k;fx.wall(end,n,k);SFX.wall(end,k)}}

/* ---------- rounds ---------- */
function startMatch(cfg){Votes.reset();G.gold=null;REP.begin();DM.off();buy(0);T['#n1']=undefined;played(cfg);G.lap=false;ask.me=ask.foe=false;G.cfg={...cfg};/* deathmatch has big arenas of its own */const big=cfg.dm&&!net.live&&!cfg.range;title('');noJoin();$('#quit').textContent=cfg.dm||net.room?'Leave match':'Leave duel';$('#sl').textContent='';T.sl=null;if(page==='kit')kit(false);stopShow();G.on=true;ctip=0;G.sc=[0,0];G.r=0;G.ks=0;RULE.bh=cfg.bh===0?0:1;$('#feed').replaceChildren();ST=stat0();BOARD.start();document.body.classList.add('play');if(big||net.room)DM.models();GAD.start(cfg);for(const p of['#end','#pause','#set','#xset','#bset'])hide(p);$('#n0').textContent=net.live?net.name:'You';$('#n1').textContent=net.live?net.foe:cfg.range?'Target':LEVELS[cfg.level].n+(MOB?'':' computer');loadMap(net.room&&!cfg.ffa?+cfg.map+6:big||cfg.ffa?bigOf(cfg.map):+cfg.map,cfg.range);
  if(net.room)net.room.shift=net.room.readyMask=0;
  if(net.room&&cfg.ffa){Party.start();round(0);Party.begin();return}
  if(net.room){Teams.start();round(0);return}
  if(cfg.dm&&!net.live){DM.start(cfg);round(0);DM.begin();return}
  foeS.wear(net.live?net.foeCh:BOTS.ch[0]);bot=net.live?null:cfg.range?new Target(foe):new Bot(foe,+cfg.level,MAPS[+cfg.map]);if(bot)bot.onReload=()=>SFX.reload(foe.g,foe.p);round(0)}
// the range is the Depot with the middle cleared
function loadMap(i,range){const k=i+(range?100:0);if(G.mapK!==k){const M=MAPS[i],h=M.half;if(range)M.half=h.filter(o=>o[5]==='boxb'||Math.abs(o[0])>6);W.build(i);M.half=h;/* falling snow instead of dust in the light */motes.u.f.value=M.snow?1:0;motes.u.k.value.setScalar(M.snow?4:1);G.mapI=i;G.mapK=k}vs.environment=W.scene.environment;vs.environmentIntensity=1.5;exp=MAPS[i].exp*1.36;vsun.color.copy(W.sun.color);vsun.position.copy(W.sd);R.shadowMap.needsUpdate=true;SFX.echo()}
function round(r){
  G.gold=!G.cfg.range&&!G.cfg.dm&&!G.cfg.ffa&&(!net.live||G.cfg.ballot)&&G.sc.every(x=>x===+G.cfg.to-1)?G.cfg:null;
  if(!G.gold&&!G.cfg.range&&(!DM.on||DM.team)&&G.sc.includes(+G.cfg.to-1))goldenGuns(G.cfg).filter(Boolean).forEach(Late.want);
  Crowd.reset();if(CLIPS[S.knife])DODGE.cloud(S.knife);G.r=r;G.st='count';GAD.keep();G.t=G.cfg.range?.4:r?/* an older page counts 2.2: nobody gets a head start */net.live&&!(net.room?net.room.shortTeam:net.asks)?2.2:1.5:net.live?7:3.2;G.last=9;G.deaths=[0,0];const M=MAPS[G.mapI],s=(r%2?-1:1)*(net.live&&!net.isHost?-1:1);G.side=s;const[x,z]=M.spawn;me.spawn(loadout(r,S.prim,S.sec),x*s,z*s,s>0?0:Math.PI);if(G.cfg.range){me.p.set(0,0,10);me.pp.copy(me.p)}const F=net.live&&net.foeLo||[S.prim,S.sec];foe.spawn(loadout(r,F[0],F[1]),-x*s,-z*s,s>0?Math.PI:0);me.ar=foe.ar=armor()?100:0;foe.hat=false;if(bot){if(!r){const L=Late.some(KID);foe.kk=L[Math.floor(Math.random()*L.length)]}/* two rounds ahead, for a match that deals out the guns */if(G.cfg.mode==='mix')for(const k of loadout(r+2,S.prim,S.sec))Late.want(k);FINU.kfoe.value=2;FINU.gfoe.value=0}SFX.hush(0);SFX.hush(1);me.in.jump=0;if(+S.ch)K.c=0;trig=trig2=false;buf=buf2=0;V.held=false;foe.hpSeen=foe.hpWas=100;remote.clear();
  foeS.revive();foeS.helmet(armor());foeS.col.value.set(S.enemy);foeS.walk(foe,.016);V.show(me.g);fx.wipe();fx.calm();ju.wipe();kfx&&kfx.wipe();fires&&fires.wipe();GAD.wipe();rel=null;slowT=0;kHit=null;combo=0;stepM=0;if(bot)bot.reset(-s);BOARD.round();RD={shots:0,hits:0};hurtA=dirA=0;const tag={own:'',pistol:armor()?'Pistols only':'Pistols only. No helmets, so aim for the head.',snipe:'Snipers only',mix:'Both of you have the '+me.G.n+' and '+GUNS[me.lo[1]].n}[G.cfg.mode];hint(r);/* still open from the round before: guns change at once again */if(buyT)buy(buyT);hud();banner(G.cfg.range?'Practice range':r?'Round '+(r+1):'First to '+G.cfg.to,(!r||G.cfg.mode==='mix'?tag:'')+(+G.cfg.hs&&!r?' Headshots only, but knives still count.':''),mpoint());if(DM.team)Teams.round();
  if(G.gold){
    buy(0);
    const guns=me.lo.filter(Boolean).map(k=>GUNS[k].n).join(' + ');
    banner('Golden round',guns,'Same guns for everyone · Winner takes the match');
    $('#ban').classList.add('gold');
    $('#tip').textContent='Golden round · '+guns;
  }
  DOWN.ready();GAD.round(r)
}
// one more round and somebody has the duel: say whose it is
function mpoint(){if(G.cfg.range)return'';const[a,b]=G.sc.map(s=>s===G.cfg.to-1);if(!a&&!b)return'';return'Match point for '+(a&&b?'both of you':a?'you':net.live?net.foe:'the computer')}
function hint(r){hintN=++tipN;if(G.cfg.range){$('#tip').textContent=MOB?'Spray the wall, then the target.':'Spray a side wall, then the target. '+(BIND.of('KeyT')?'':'T: target moves or stands still. ')+ky('buy')+(GAD.on?': guns and power-ups.':': change guns.');return}if(MOB){$('#tip').textContent=TOUCH.tip(r);return}/* first how to shoot, then what the coins are for. A deathmatch is one long round */if(GAD.on&&r===(G.cfg.dm||G.cfg.ffa?0:1)){$('#tip').textContent=(G.cfg.dm||G.cfg.ffa?'Every kill and every death is a coin. ':'Win a round for 2 coins, lose one for 3. ')+ky('buy',1)+', then '+powN()+', opens the power-ups.';return}if(r===3&&GAD.on){$('#tip').textContent='Press '+ky('molotov',1)+' to hold your power-up, '+ky('fire',1)+' to use it.';return}if(r===4&&RULE.bh){$('#tip').textContent=(/^Wheel|wheel$/.test(ky('jump'))?'Turn the wheel':'Hold '+ky('jump',1))+' to hop. In the air let go of '+ky('forward',1)+', hold '+ky('left',1)+' or '+ky('right',1)+' and turn the same way to gain speed.';return}$('#tip').textContent=r===(GAD.on?2:1)?'Press '+ky('knife',1)+' for your knife. You run faster with it, and '+ky('inspect',1)+' shows it off.':r===(GAD.on?5:2)?'Press '+ky('pistol',1)+' for your pistol. Faster than reloading.':r===0?(G.cfg.mode==='own'?'Press '+ky('buy',1)+' to change guns. ':'')+({rifle:'Stop before you shoot. The first bullets are straight, then pull down.',smg:'You can keep moving while you spray. Get close.',pistol:'One bullet at a time. Let the sights settle between shots.',sniper:ky('alt')+' to scope. Stand still before you fire.'})[me.G.c]:''}
function judge(i){if(!net.isHost||G.st!=='live')return;G.deaths[i===1?0:1]=1;if(!G.jt)G.jt=setTimeout(()=>{G.jt=0;if(G.st!=='live')return;const[a,b]=G.deaths;finish(a&&b?2:a?1:0)},170)}
// w: 0 you, 1 them, 2 nobody
function finish(w,why){if(G.st!=='live')return;if(DM.on){DM.score(w);return}if(G.cfg.range){if(w===0)G.sc[0]++;hud();return}if(w<2)G.sc[w]++;if(net.live&&net.isHost)net.tx({k:'end',r:G.r,w:w===2?2:1-w,sc:[G.sc[1],G.sc[0]],why});over(w,why)}
function over(w,why){G.st='over';/* with the 1.5 s countdown: about 3.5 s from a kill to the next round */G.t=2;const to=+G.cfg.to,done=G.lap=G.sc[0]>=to||G.sc[1]>=to;GAD.paid(w);if(done){buy(0);if(!DM.team)G.t=me.dead?3.6:net.live?8:20}G.w=w;
  if(DM.team){$('#tip').textContent='';banner(w===2?'Draw':w===0?'Your team won':'Your team lost',why==='time'?'Time up · Combined health decides the round':G.sc.join(' to '));if(w===0&&!why)late();hud();return}let p='';if(why==='time')p=w===2?'Time ran out with equal health. Nobody scores.':'Time ran out. More health wins.';else if(w===2)p='You killed each other. Nobody scores.';
  else if(w===0)p=RD.part==='self'?GAD.on?'They blew themselves up':'They burned in their own fire':RD.part==='boom'?'Blown up':RD.part==='fire'?'Burned':RD.part==='back'?'Stabbed in the back':RD.part==='knife'?'Knife kill':(RD.part==='head'?'Headshot':'Killed')+(RD.shots===1?' with one bullet':' with '+RD.shots+' bullets')+(RD.kill?', '+Math.round(RD.kill)+' ms after first sight':'');else{const h=Math.max(0,Math.round(net.live?(foe.hpSeen??100):foe.hp));p=(RD.by==='head'?'Headshot. ':RD.by==='back'?'Stabbed in the back. ':RD.by==='knife'?'Knifed. ':RD.by==='self'?GAD.on?'You blew yourself up. ':'You burned in your own fire. ':RD.by==='boom'?'Blown up. ':RD.by==='fire'?'Burned. ':'')+(h>=100?'You did no damage.':'They had '+h+' health left.')}
  if(w===0)p+=RD.took?'. They did '+Math.min(100,Math.round(RD.took))+' damage to you.':'. They never touched you.';else if(w===1&&RD.dealt)p='You did '+Math.round(RD.dealt)+' damage'+(RD.hits?' in '+RD.hits+(RD.hits===1?' hit. ':' hits. '):GAD.on?'. ':' with fire. ')+p;
  tipN++;$('#tip').textContent=done?me.dead?'Press Enter for the scoreboard':'It is over. Shoot, hop, inspect. Enter for the scoreboard':'';banner(done?G.sc[0]>G.sc[1]?'You won the duel':'You lost the duel':w===0?'Round won':w===1?'Round lost':'Draw',p);if(w===0&&!why&&RD.part!=='self')late();hud()}
// first the fall, then the words: .6 s after you saw your kill. Online the end of the round is only known later, so part of the wait is over by then
function late(){const e=$('#ban');e.style.setProperty('--wait',clamp(600-now()+(G.kc||0),0,600)+'ms');e.classList.add('late')}
function next(){if(DM.on&&!DM.team){matchEnd();return}const to=+G.cfg.to;if(G.sc[0]>=to||G.sc[1]>=to){matchEnd();return}if(net.live){if(net.isHost){net.tx({k:'round',r:G.r+1});round(G.r+1)}else G.t=9}else round(G.r+1)}
function matchEnd(){G.st='end';BOARD.show(0);banner('');buy(0);if(fires)for(const f of fires.fire)if(f&&f.on)fires.out(f);/* or it crackles on behind the scoreboard */const win=G.sc[0]>G.sc[1];if(document.pointerLockElement)document.exitPointerLock();locked=false;document.body.classList.remove('free');$('#eh').textContent=DM.team?(win?'Your team won':'Your team lost'):DM.on?DM.title():win?'You won the duel':'You lost the duel';$('#es').textContent=DM.team?G.sc.join(' to ')+(DM.all[2].name?' with '+DM.all[2].name:' · Solo'):DM.on?DM.rank().map(q=>q.name+' '+q.k).join(', ')+'. You died '+DM.d+(DM.d===1?' time.':' times.')+DM.tie():G.sc.join(' to ')+' against '+$('#n1').textContent+', '+MAPS[G.mapI].name;
  askUI();show('#end');$('#end>div').scrollTop=0;$('#again').focus({preventScroll:true});cross()}
function toMenu(msg){REP.halt();BOARD.show(0);DM.off();BOTS.roll();clearTimeout(G.jt);G.jt=0;G.on=false;G.st='menu';bot=null;if(document.pointerLockElement)document.exitPointerLock();else locked=false;Late.end();document.body.classList.remove('play','free');for(const p of['#end','#pause','#set','#xset','#bset','#scope'])hide(p);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});menuMap(+S.map);cross();DOWN.clear();DOWN.tint(0,0);$('#fade').style.opacity=DOWN.black=DOWN.shown=$('#dir').style.opacity=0;go('home');lobby();if(msg)$('#err').textContent=msg}
// the arena behind the menu. One that is still on its way takes over when it is here
function menuMap(i){if(!Load.P||W.ready(i)){loadMap(i);stage();return}stage();const b=$('[data-key=map] [data-v="'+i+'"]');b.setAttribute('aria-busy','true');W.need(i).catch(()=>{}).then(()=>{b.removeAttribute('aria-busy');if(!G.on&&!REP.on&&!Late.on&&+S.map===i&&W.ready(i)&&G.mapK!==i){loadMap(i);stage()}})}
function stage(){me.dead=true;foe.kcn=foe.ktr=-1;const h=MAPS[G.mapI];foeS.wear(S.char);foeS.revive();foe.spawn([S.prim,S.sec],...(h.pose||[[2.4,7.4],[-.4,12.2],[1.2,9.4]][h.of??G.mapI]),2.5);foeS.col.value.set(S.enemy);FINU.kfoe.value=+S.kfin;FINU.gfoe.value=+S.gfin;fx.wipe();fx.calm();ju.wipe();kfx&&kfx.wipe();fires&&fires.wipe();GAD.wipe();buy(0)}

/* ---------- rematch ---------- */
// Online either player asks and the other one accepts. Both asking is a yes from both. Only the host starts it, once it knows of both.
const ask={me:false,foe:false};
const reseed=()=>1+Math.floor(Math.random()*1e8);
function teamResult(){
  const room=net.room,host=net.isHost,order=room.order();
  const own=order.indexOf(room.id)>>1,ffa=room.ffa;
  $('#lineup').classList.toggle('ffa',ffa);
  const sides=(ffa?[0,1]:[own,1-own]).map((side,i)=>{
    const col=document.createElement('div'),label=document.createElement('b');
    if(!ffa){label.textContent=i?'Rivals':'Your team';col.append(label)}
    for(const id of order.slice(side*2,side*2+2)){
      if(!room.names[id])continue;
      const row=document.createElement('div');
      row.textContent=room.names[id]+(id===room.id?' (you)':'');
      if(room.readyMask&(1<<id)){
        const tag=document.createElement('small');tag.textContent='Ready';row.append(tag);
      }
      col.append(row);
    }
    return col;
  });
  $('#lineup').replaceChildren(...sides);
  $('#swapTeams').hidden=!host||ffa;
  $('#again').disabled=!host&&(!room.canReady||ask.me);
  $('#again').textContent=host?'Rematch':!room.canReady?'Waiting for host':ask.me?'Ready':'Ready for rematch';
  $('#eask').textContent=host?'':'Waiting for the host.';
}
// One ballot per connection. Seats stay fixed until the host starts the next match.
const Votes={
  rows:[],
  reset(){this.rows=[];$('#votes').hidden=true},
  active(){return net.live&&G.on&&G.lap&&G.cfg.ballot},
  // only arenas every page in the match has
  maps(){const n=net.arenas;return(net.room&&!G.cfg.ffa?ARENAS.slice(0,3):ARENAS).filter(v=>v<n)},
  modes:['own','pistol','snipe','mix'],
  clean(v){
    if(!v)return null;
    const map=this.maps().includes(v.map)?v.map:null,mode=this.modes.includes(v.mode)?v.mode:null;
    return map===null&&mode===null?null:{map,mode}
  },
  take(id,m){
    if(!net.isHost||!this.active()||m.seed!==G.cfg.seed)return;
    this.rows[id]=this.clean(m);
    const packet={k:'ballots',seed:G.cfg.seed,rows:this.rows};
    if(net.room)net.room.links.forEach(c=>net.room.send(c,packet));
    else net.tx(packet);
    this.draw()
  },
  sync(m){
    if(!this.active()||m.seed!==G.cfg.seed||!Array.isArray(m.rows))return;
    this.rows=m.rows.slice(0,4).map(v=>this.clean(v));this.draw()
  },
  count(key,v){return this.rows.filter(r=>r&&r[key]===v).length},
  winner(key,list){
    const best=Math.max(...list.map(v=>this.count(key,v)));
    if(!best)return G.cfg[key];
    // A tied host choice wins. Otherwise keep the current option if tied, then menu order.
    return [this.rows[0]?.[key],G.cfg[key],...list].find(v=>list.includes(v)&&this.count(key,v)===best)
  },
  result(){return this.active()?{map:this.winner('map',this.maps()),mode:this.winner('mode',this.modes)}:{}},
  cast(key,value){
    this.pick[key]=this.pick[key]===value?null:value;
    const m={k:'vote',seed:G.cfg.seed,...this.pick};
    if(net.isHost)this.take(0,m);
    else{
      if(net.room)net.room.send(net.c,m);
      else net.tx(m);
      this.draw()
    }
  },
  show(){
    const el=$('#votes');if(!this.active()){el.hidden=true;return}
    if(!el.hidden)return this.draw();
    el.hidden=false;
    this.pick={map:null,mode:null};
    this.cards=[];
    const guns={own:S.prim,pistol:'deagle',snipe:'awp'};
    for(const [key,id,list] of [['map','voteMap',this.maps()],['mode','voteMode',this.modes]]){
      const group=$('#'+id);
      group.replaceChildren();
      for(const v of list){
        const name=$('[data-key="'+key+'"] [data-v="'+v+'"]').textContent;
        const b=document.createElement('button'),label=document.createElement('span'),count=document.createElement('small');
        if(key==='map'){
          const img=new Image();img.alt='';img.src=arenaPic(v);b.append(img)
        }else if(v==='mix'){
          b.innerHTML='<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M3 5h4c7 0 10 14 17 14h5m-4-4 4 4-4 4M3 19h4c2 0 4-2 6-4M19 9c2-2 3-4 6-4h4m-4-4 4 4-4 4"/></svg>'
        }else b.append(PIC.el(guns[v]));
        label.textContent=name;
        b.append(label,count);
        b.onclick=()=>this.cast(key,v);
        group.append(b);
        this.cards.push({b,key,v,name,count})
      }
    }
    this.draw()
  },
  draw(){
    if($('#votes').hidden)return;
    const result=this.result(),names=[];
    for(const {b,key,v,name,count} of this.cards){
      const n=this.count(key,v);
      b.setAttribute('aria-pressed',this.pick[key]===v);
      b.setAttribute('aria-label',name+(n?', '+n+(n===1?' vote':' votes'):''));
      count.textContent=n||'';
      if(result[key]===v)names.push(name)
    }
    $('#winning').textContent=names.join(' · ')
  }
};

function rematch(){const c={...G.cfg,...Votes.result(),seed:reseed()};enter(()=>{if(net.room)net.room.applyLineup();G.cfg=c;if(net.live)net.tx({k:'go',c});startMatch(c)},c)}
function again(){if(G.st!=='end')return;
  if(net.room){
    if(net.isHost)return rematch();
    if(!net.room.canReady||ask.me)return;
    SFX.init();ask.me=true;net.room.send(net.c,{k:'ready'});teamResult();return
  }
  if(!net.live||net.isHost&&!net.asks){rematch();return}if(!net.asks||ask.me)return;SFX.init();ask.me=true;net.tx({k:'re'});if(net.isHost&&ask.foe)rematch();else askUI()}
// the button and the line above it. A friend on an older page cannot ask or answer: there the host just starts, as before
function askUI(){
  Votes.show();
  $('#end').classList.toggle('teamEnd',!!net.room);
  $('#nextTeams').hidden=!net.room;
  $('#swapTeams').hidden=true;
  $('#home').textContent=net.room?'Leave room':'Menu';
  if(net.room){$('#harder').hidden=true;teamResult();return}
  const on=net.live,old=on&&!net.asks,b=$('#again'),had=b.disabled;b.disabled=old?!net.isHost:on&&ask.me;
  b.textContent=old&&!net.isHost?'Waiting for the host':on&&ask.me?ask.foe?'Starting':'Waiting for '+net.foe:on&&ask.foe?'Accept rematch':'Rematch';
  $('#eask').textContent=on&&ask.foe&&!ask.me?net.foe+' wants a rematch. '+(MOB?'Tap Accept rematch.':'Press Enter to accept.'):'';$('#harder').hidden=!canUp();if(canUp())$('#harder').textContent='Harder: '+LEVELS[+G.cfg.level+1].n;if(!b.disabled&&(had||document.activeElement===document.body))b.focus()}
// won against the computer: the next level up, with the same rules
const canUp=()=>!net.live&&G.sc[0]>G.sc[1]&&+G.cfg.level<LEVELS.length-1;
// they want another one. It can come while you are still looking at the last kill
function asked(){if(ask.foe||!(G.st==='end'||G.st==='over'&&G.lap))return;ask.foe=true;if(net.isHost&&ask.me){rematch();return}if(!ask.me){SFX.beep(1);if(!document.hasFocus())title(net.foe+' wants a rematch')}
  if(G.st==='end')askUI();else{tipN++;$('#tip').textContent=net.foe+' wants a rematch. '+(MOB?'Tap Scoreboard.':'Press Enter for the scoreboard.')}}

/* ---------- online ---------- */
const remote=new Remote(),KID=Object.keys(KNAME);
const okG=g=>GID.includes(g)||g==='g_rpg'||typeof g==='string'&&Object.hasOwn(KNAME,g)?g:foe.kn?foe.kk:foe.g;
// a hit from the other browser may not do more than that weapon can under this duel's rules
const okP=m=>typeof m.p==='string'?m.p:'';
const okDm=m=>{const d=clamp(+m.d,0,500),p=okP(m);if(Object.hasOwn(KNAME,m.g))return p==='knife'||p==='back'?Math.min(d,180):0;if(!GID.includes(m.g)||+G.cfg.hs&&p!=='head')return 0;return Math.min(d,+G.cfg.hs?100:Math.ceil(damage(m.g,p,0,armor()&&!Number.isFinite(m.b)))||0)};
// the same hit worked out against your own armour. Pages from before armour wore down send no b: their number is taken as it is
const okHit=m=>{const d=okDm(m),p=okP(m);if(!d||!Number.isFinite(m.b)||me.dead||G.st!=='live')return d;const k=Object.hasOwn(KNAME,m.g);if(!k&&+G.cfg.hs)return d;const b=clamp(m.b,0,k?180:rawDmg(m.g,p,0));return b?wear(me,b,k?KARM:GUNS[m.g].arm,k?'chest':p):0};
const okLo=l=>Array.isArray(l)&&PRIM.includes(l[0])&&SEC.includes(l[1])?[l[0],l[1]]:null;
const net=new Net({ready(first){if(first){noJoin();$('#err').textContent='';net.foeCh='soldier';if(net.isHost)SFX.beep(1)}sayLo();lobby()},state(d){if(remote.push(d))foe.hpSeen=d[10]},end(m){if(G.on||Late.on)toMenu(m);else{$('#err').textContent=m;lobby()}},
  msg(m){const fin=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
    if(m.k==='go'&&!net.isHost&&m.c){const c=m.c,yes=ask.me,g={ballot:c.ballot===true&&net.ballot,seed:clamp(c.seed|0,1,1e9),mode:['own','pistol','snipe','mix'].includes(c.mode)?c.mode:'own',map:arena(c.map),to:clamp(c.to|0,1,30),bh:c.bh===0?0:1,hs:c.hs?1:0,ffa:c.ffa&&net.room?1:0,gad:c.gad?1:0,dk:clamp(c.dk|0,1,99)||20,ar:c.ar===undefined?+(c.mode!=='pistol'):c.ar?1:0,level:0};
      /* s: how long this page still had to load, while the others were already counting down. A moment to look around stays, also when that took longer than the countdown */Late.go(g,s=>{startMatch(g);early();if(s)G.t=Math.max(1.5,G.t-s);if(!document.hasFocus())title(net.room?'Match starting':'Duel starting');if(!locked&&!TEST){openPause();/* you asked for it, so go straight in if the browser gives the mouse back */if(yes)lock()}})}
    if(m.k==='lo'){ENG.foe=ENG.clean(m.e);net.foeLo=okLo(m.l)||net.foeLo;/* their character: fetched now, worn from the next match on, or at once in one that runs */net.foeCh=CHAR.of(m.c);Kit.body(net.foeCh);if(G.on&&!net.room&&!REP.on)foeS.wear(net.foeCh);if(!net.isHost)Late.arena(m.m);if(net.foeLo)net.foeLo.forEach(Late.want);return}
    if(m.k!=='go'&&Late.hold(m,()=>net.on.msg(m)))return;
    if(!G.on)return;
    if(m.k==='re'){asked();return}
    if(m.k==='round'&&!net.isHost){round(m.r|0);early()}
    else if(m.k==='end'&&!net.isHost&&m.r===G.r&&Array.isArray(m.sc)){G.sc=[m.sc[0]|0,m.sc[1]|0];over(clamp(m.w|0,0,2),m.why)}
    else if(m.k==='h'&&m.r===G.r&&fin(m.v)&&isFinite(m.d)){const d=okHit(m);if(d)hurtMe(d,new V3(...m.v),okP(m),m.g==='kar'&&foe.kn===1?foe.kk:okG(m.g),m.z===0)}
    else if(m.k==='dead'&&G.st==='live'&&m.r===G.r&&!foe.dead&&fin(m.v)){foeDies(new V3(...m.v),okP(m));if(net.isHost)judge(0)}
    else if(m.k==='f'&&fin(m.e)&&!foe.dead){Crowd.drop(m.spec);foeShot(new V3(...m.e),m.w,clamp(m.n&&m.n[0]|0,0,2),m.n&&m.n[1]<0?-1:1);}
    else if(m.k==='kn'){const a=clamp(m.a|0,0,4);if(foe.kn===2){return}if(!foe.dead){
      if(following(DM.cur)&&foe.kn===1&&V.name===foe.kk){if(a<4)V.attack(a);else V.look()}
      if(a<4){foeS.slash(a);SFX.swing(a,foe.p)}else SFX.knife('flip',foe.p)}}
    else if(m.k==='gd')GAD.net(m);
    else if(m.k==='rl'){foe.relT=foe.G.rel;SFX.reload(foe.g,foe.p)}}});
// the word to start took half a ping to get here, so count from when it was said: both can shoot at the same moment
function early(){G.t-=Math.min(.3,(net.ping||0)/2000)}
const sayLo=()=>{if(net.live&&!net.room)net.tx({k:'lo',l:[S.prim,S.sec],e:ENG.clean(S.keng),m:+S.map,c:CHAR.id(S.char)})};
// the bodies of the computer players: others than yours, new ones after every match. The first is fetched when you open Vs computer, so it is there when the duel starts
const BOTS={ch:[],roll(){this.ch=[];for(let i=0;i<3;i++)this.ch.push(CHAR.any([CHAR.key(S.char),...this.ch]))},fetch(n){for(const k of this.ch.slice(0,n))Load.get('c_'+k,0)}};
// knife finish in bits 0-2 and 6, gun finish in 3-5. The fourth knife bit came later and sits on top, so a page from before it still reads both
// Bit 7 says a kill count follows in bits 8-17 (0-999); older pages look at none of those
// Bits 18-20: the trail style plus one, nought from a page that has no styles
const finBits=(k,g,n=-1,t=-1)=>k&7|(g&7)<<3|(k&8)<<3|(n<0?0:1<<7|n<<8)|t+1<<18|Fan.code()<<21;
function sendState(){net.state([Math.round(now()*10)/10,me.p.x,me.p.y-me.up,me.p.z,me.yaw,me.pitch,me.cr,me.v.x,me.v.z,(me.ground?1:0)|(me.kn===1?2:0)|(me.kn===2?4:0)|(Math.max(0,KID.indexOf(S.knife))<<3),me.hp,Math.max(0,GID.indexOf(me.g)),finBits(LUX[S.knife]?+S.kglow:+S.kfin,+S.gfin,+S.kct||S.knife==='ovr'?KCT.mine():-1,TRL.style())].map(v=>+v.toFixed(4)))}

/* ---------- loop ---------- */
let last=0,acc=0,fpsN=0,fpsT=0,stepF=0,stepM=0,seenGap=1,netT=0,ping=0,frame=0;const vA=new V3(),vB=new V3();
function simTick(dt){const freeze=G.st==='count',I=me.in;if(G.st==='end')return;
  I.f=(K.f||0)-(K.b||0);I.s=(K.r||0)-(K.l||0);I.crouch=K.c?1:0;I.walk=K.w?1:0;I.jump=K.j&&RULE.bh&&(me.speed>2.6||!(I.f||I.s))||now()-jq<70?1:0;me.kk=S.knife;FINU.kme.value=+S.kfin;FINU.gme.value=+S.gfin;GAD.actor(me,dt);if(!me.dead){me.tick(dt,freeze);if(I.jumped){I.jumped=0;jq=0}if(me.land){SFX.land(undefined,HEAR.foot(me.p));V.landed(me.land);if(+S.cm)camD.v-=clamp(me.land*.07,0,.6);me.land=0}
    if(me.kn===2){if(buf&&now()-buf<300)stab(0);else if(buf2&&now()-buf2<300)stab(1);}else if(me.kn){if(trig||buf&&now()-buf<200)stab(0);if(trig2||buf2&&now()-buf2<200)stab(1);if(kHit&&(kHit.t-=dt)<=0){const{h,first}=kHit;kHit=null;cutNow(h,first)}}
    else
    if(trig&&me.G.auto||buf&&now()-buf<110)tryFire();
    // an empty gun reloads by itself once its last shot has settled (a sniper's bolt has cycled) or it is back in the hands
    if(!me.kn&&me.ammo===0&&me.gapT<=0&&me.drawT<=0&&me.since>.15)reload();
    if(me.G.scope&&me.rezoom&&me.gapT<=0&&me.relT<=0&&!me.dead){me.zoom=me.rezoom;me.zoomT=0;me.rezoom=0;SFX.zoom()}
    if(me.step-stepM>1.85){stepM=me.step;if(me.speed>3.1&&me.ground){SFX.step(null,.2,HEAR.foot(me.p));if(bot)DM.each(()=>{if(me.p.distanceTo(foe.p)<15)bot.hear(me.p)})}}if(me.step<stepM)stepM=0}
  if(fires)fires.tick(dt);GAD.tick(dt);if(G.st==='end')return;fire(dt);
  if(DM.on&&!DM.team)DM.tick(dt);
  DM.each(q=>{if(bot){GAD.actor(foe,dt);bot.tick(dt,q?GAD.eyes(DM.target(q,dt)):GAD.eyes(),G.st==='live');if(G.st==='live')GAD.think(dt);if(!foe.dead){foe.tick(dt,freeze);if(foe.in.fire)botFire();if(foe.kn===1&&bot.cut)bot.cut(dt);if(foe.land){SFX.land(foe.p,HEAR.foot(foe.p));foe.land=0}}}
  else if(net.live){GAD.actor(foe,dt,false);foe.pstep=foe.step;foe.since+=dt;foe.gapT=Math.max(0,foe.gapT-dt);foe.relT=Math.max(0,foe.relT-dt);if(foe.ground)foe.step+=foe.speed*dt}
  if(foe.step-stepF>1.85){stepF=foe.step;if(foe.speed>3.1&&foe.ground&&!foe.dead)SFX.step(foe.p,1.15,HEAR.foot(foe.p))}if(foe.step<stepF)stepF=0})}
function loop(t){requestAnimationFrame(loop);if(PIC.q.length||ENG.want)PIC.tick();Late.tick(t);prevTick();const n=now();let dt=Math.min(.1,(n-last)/1000);last=n;if(dt<=0)return;frame++;Fan.tick(dt);run(dt)}
function run(dt){if(REP.on)return REP.run(dt);const idle=G.pause&&!net.live&&G.on;if(!idle){edge(dt);REP.clock(dt)}
  if(G.on&&!idle){acc+=dt;while(acc>=TICK){simTick(TICK);acc-=TICK}G.t-=dt;clock(dt)}
  if(MOB)TOUCH.frame();
  const k=acc/TICK;
  const mate=DM.team&&DM.all[2];
  const follow=following(mate);
  if(!idle)DOWN.frame(dt,mate,follow);
  if(mate?.shade)for(const mesh of mate.shade)mesh.visible=!!mate.name&&!mate.a.dead&&!follow;

  if(!G.on){if(showing)showcase(dt);else if(foeS){foeS.walk(foe,dt);const M=MAPS[G.mapI],a=2.5+Math.sin(now()*.00016)*.35-.55,f=foe.p,rx=innerWidth>900?-.72:innerWidth>700&&innerWidth>innerHeight?-775/innerHeight:0;vA.set(f.x-Math.sin(a)*2.9,f.y+1.15,f.z-Math.cos(a)*2.9);cam.position.copy(vA);vB.set(f.x,f.y+1.42,f.z);const r=new V3(Math.cos(a),0,-Math.sin(a)).multiplyScalar(-rx);cam.fov=46;cam.lookAt(vB.add(r));cam.updateProjectionMatrix()}}
  else if(!idle){
    if(DM.team||DM.ffa)DM.each(q=>{if(!foe.dead)q.remote.apply(foe)});else if(net.live&&!foe.dead)remote.apply(foe);if(LUX[foe.kk])luxPaint('foe',foe.kk,net.live?FINU.kfoe.value:0);
    if(DM.on||foe.dead)slowT-=dt;DM.each(()=>{if(foe.dead)foeS.fall&&foeS.drop(slowT>0?dt*.35:dt);else{const q=foe.p.clone();if(bot)foe.p.lerpVectors(foe.pp,q,k);foeS.walk(foe,dt);foe.p.copy(q)}});if(DM.on&&me.dead&&DM.killer)DM.use(DM.killer);
    me.eye(view,k);let yaw=me.yaw-lerp(me.pkx,me.kx,k)*D2R,pitch=me.pitch+lerp(me.pky,me.ky,k)*D2R,roll=0;
    if(+S.cm&&!me.dead){view.y+=camD.to(0,dt);roll=camR.to(0,dt);/* only a knife slash rolls the picture; walking never does, as in CS */const u=V.punch;if(u&&!me.zoom){pitch+=(u.p||0)*D2R;yaw+=(u.y||0)*D2R;roll+=(u.r||0)*D2R}}
    const fa=+S.cm&&!me.zoom?fovP.to(clamp((me.speed-6.6)*1.7,0,8),dt):fovP.to(0,dt);
    if(me.dead){deadT+=dt;const c=DOWN.cam;if(c.on){DOWN.tick(dt);view.copy(c.pos);yaw=c.yaw;pitch=c.pitch}}
    if(follow){mate.a.eye(view,1);yaw=mate.a.yaw;pitch=mate.a.pitch;roll=0}
    cam.position.copy(view);cam.rotation.set(pitch,yaw,roll,'YXZ');if(+S.cm&&!me.dead&&!me.zoom&&V.punch)cam.translateZ(V.punch.z||0);const tf=vfov(me.zoom?me.G.scope[me.zoom-1]:S.fov)+(me.zoom?0:fa);cam.fov=me.dead&&!follow?lerp(cam.fov,tf,1-Math.exp(-dt*14)):me.zoom||me.zoomT<.12?lerp(cam.fov,tf,1-Math.exp(-dt*55)):tf;cam.updateProjectionMatrix();
    SFX.ear(view,yaw,pitch);if(G.st==='live')DM.each(q=>{if(!DM.ally(q))sight(dt)});REP.rec(k,follow)}
  if(follow){
    const a=mate.a,weapon=a.kn===2?GAD.name(a):a.kn?KNAME[a.kk]:a.relT>0?'Reloading':a.G.n;
    put('#following','Spectating · '+mate.name+' · '+weapon+' · '+Math.ceil(a.hpSeen)+' HP');
  }
  if($('#following').hidden===!!follow)$('#following').hidden=!follow;
  cam.updateMatrixWorld();fx.tick(idle?0:dt);kfx&&kfx.tick(idle?0:dt);ju.tick(idle?0:slowT>0?dt*.35:dt,post.rt.height*.5/Math.tan(cam.fov*D2R/2));if(fires){fires.draw(idle?0:dt,k);GAD.draw(idle?0:dt,k);MOL.glow(V,fx.vl)}
  const scoped=G.on&&!!me.zoom;$('#scope').hidden=!scoped;if(scoped){const q=Math.min(5,Math.max(0,me.spread()-.004)*70);if(Math.abs(q-scB)>.15){scB=q;$('#scope').style.setProperty('--b',q.toFixed(1)+'px')}}const hands=G.on?(follow||!me.dead)&&!scoped:showing;motes.tick(idle?0:dt,cam.position,post.rt.height);
  if(follow)mate.s.root.visible=false;
  if(follow)picture(mate.a,dt,false,hands,1,0,0);else picture(me,dt,idle,hands,k,mdx/Math.max(dt,.004)*.0166,mdy/Math.max(dt,.004)*.0166);if(follow)mate.s.root.visible=true;SHARE.frame(dt);
  mdx=mdy=0;
  if(mk>0)mk-=dt;cross();hurtA=Math.max(0,hurtA-dt*1.6);dirA=Math.max(0,dirA-dt*1.1);if(G.on){if(me.dead&&!follow)DOWN.tint(...DOWN.red(deadT));else DOWN.tint(follow?0:hurtA*.8,0);lowHp(dt);$('#dir').style.opacity=dirA;hud()}
  if(net.live&&G.on){netT+=dt;if(netT>=(net.room?1/30:1/128)){netT=net.room?netT% (1/30):netT>.02?0:netT-1/128;if(G.st!=='end'&&(!net.room||!me.dead))sendState()}}
  fpsN++;fpsT+=dt;if(fpsT>.5){const q=net.live&&net.c?(performance.now()-net.c.seen)/1000:0;$('#net').classList.toggle('bad',q>1.4);$('#net').textContent=q>1.4?'Connection lost, waiting for '+net.foe+' ('+Math.max(1,Math.ceil(12-q))+')':[+S.fps?Math.round(fpsN/fpsT)+' fps':'',net.live&&net.ping?Math.round(net.ping)+' ms':''].filter(Boolean).join('  ');G.fps=fpsN/fpsT;fpsN=fpsT=0;
    if(G.on&&G.st!=='end'&&!G.pause&&document.hasFocus()&&S.q<2){autoRes(G.fps)}}}
// the hands and the world, seen by a. The replays draw with it too
function picture(a,dt,idle,hands,k,mx,my){
  if(hands){if(G.on||REP.on)V.update(a,idle?0:dt,mx,my,k);V.root.quaternion.copy(cam.quaternion);V.root.visible=showing==='char'?false:!!+S.vm||!!showing;vcam.quaternion.copy(cam.quaternion);if(frame%6===0||a.pp.distanceToSquared(a.p)>0)vsunT=cast(cam.position,W.sd,40)<40?.05:1;vsun.intensity=lerp(vsun.intensity,W.sun.intensity*vsunT,Math.min(1,dt*12));vsun.position.copy(W.sd).multiplyScalar(2).add(_vc.set(.03,-.12,-.36).applyQuaternion(cam.quaternion));vsun.target.position.copy(_vc);if(!idle){V.root.updateMatrixWorld(true);fx.hands(V.kn?null:V.muzzle(_vm),V.kn?0:V.heat,dt)}}
  Crowd.tick(dt);post.begin();R.render(W.scene,cam);if(hands){R.clearDepth();R.render(vs,vcam)}post.end(exp);}
// lower resolution when slow, back up after a good spell. If two steps down change nothing the limit is elsewhere (battery saver, 30 fps screen), so go back to sharp
let scB=0,slow=0,fast=0,upAt=20,dropN=0,dropF=0,capped=false;
function autoRes(f){if(f<52){slow++;fast=0}else{slow=0;fast=f>57?fast+1:0}
  if(slow>3&&dyn>.55&&!capped){slow=0;if(dropN===2&&f<dropF*1.08){capped=true;dyn=1}else{if(!dropN)dropF=f;dropN++;dyn=Math.max(.55,dyn*.86)}size()}
  else if(fast>upAt&&dyn<1){fast=0;dropN=0;upAt=Math.min(240,upAt*2);dyn=Math.min(1,dyn/.86);size()}}
const _vc=new V3(),_vm=new V3();let vsunT=1;const camD=new Spr(15,.6),camR=new Spr(12,.65);
// when the opponent comes into view, note how far the crosshair was from the head
function sight(dt){if(foe.dead||me.dead)return;const h=foeS.headAt;vA.subVectors(h,view);const d=vA.length();vA.divideScalar(d);me.dir(0,0,vB);const a=Math.acos(clamp(vA.dot(vB),-1,1))/D2R;const vis=a<50&&(clear(view,h)||clear(view,foeS.wp('Spine1')));
  if(vis){if(seenGap>.6){ST.off.push(a);RD.seen=now();RD.first=0}seenGap=0}else seenGap+=dt}
function clock(dt){const c=$('#clock');if(buyT)buyNote();
  if(G.st==='count'){const n=Math.ceil(G.t);if(n!==G.last&&n>0&&n<=3){G.last=n;SFX.beep()}c.textContent=Math.max(1,n);c.className='hot';if(G.t<=0){G.st='live';G.t=DM.on&&!DM.team?DM.TIME:60;seenGap=1;SFX.beep(1);banner('');buf=0}}
  else if(G.st==='live'&&G.cfg.range){c.textContent='Range';c.className='';G.t=60}
  else if(G.st==='live'){const n=Math.max(0,Math.ceil(G.t));c.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');c.className=n<=20?'hot':'';if(DM.on){if(G.t<=0){if(DM.team)Teams.timeout();else if(DM.ffa)Party.end();else DM.end()}return}if(G.t<53&&G.r<5&&hintN===tipN)$('#tip').textContent='';
    if(G.t<=0&&(!net.live||net.isHost)&&!G.jt){const f=net.live?(foe.hpSeen??100):foe.hp;finish(me.hp===f?2:me.hp>f?0:1,'time')}}
  else if(G.st==='over'&&G.t<=0)next()}
const T={};const put=(s,v)=>{if(T[s]!==v){T[s]=v;$(s).textContent=v}};
function hud(){if(BOARD.on)BOARD.draw();put('#s0',G.sc[0]);put('#s1',G.sc[1]);const h=Math.max(0,Math.ceil(me.hp));if(T.hp!==h){T.hp=h;$('#hpb').style.width=h+'%';$('#hp').className=h<=35?'low':''}put('#hpn',h);if(T.arm!==me.ar){T.arm=me.ar;$('#arn').textContent=me.ar;$('#ar').className=me.ar?'':'out'}{const a=!armor();if(T.arh!==a)$('#ar').hidden=T.arh=a}const sp=+S.sp&&now()-(G.kc||0)>1150/* the kill label sits there */&&G.st!=='end'&&!me.dead&&me.speed>me.run*1.05&&me.speed>5?Math.round(me.speed/U/5)*5+'':'';put('#spd',sp);put('#amn',me.kn||me.relT>0?'':me.ammo);put('#amt',me.kn===2?GAD.name(me):me.kn?KNAME[S.knife]:me.relT>0?'Reloading':me.G.n);const sl=me.lo.join()+me.slot+S.knife+me.nade+me.gad;if(T.sl!==sl){T.sl=sl;$('#sl').replaceChildren(...[me.lo[0]&&GUNS[me.lo[0]].n,me.lo[1]&&GUNS[me.lo[1]].n,KNAME[S.knife],me.nade?GAD.name(me):0].map((n,i)=>{const l=document.createElement('li');if(!n){l.hidden=true;return l}const b=document.createElement('kbd');b.textContent=BIND.key(GUNK[i]);const c=document.createElement('i');c.className='gi';{const u=ICON[[...me.lo,S.knife,me.gad?'g_'+me.gad:'mol'][i]];if(u)c.style.setProperty('--i',`url(${u})`);else c.hidden=true}l.append(b,n,c);if(i===me.slot)l.className='on';return l}))}}
function banner(a,b='',c=''){const e=$('#ban');e.classList.remove('late','gold');e.classList.toggle('on',!!(a||b));if(a||b){e.children[0].textContent=a;e.children[1].textContent=b;e.children[2].textContent=c}}

/* ---------- menus ---------- */
// the loadout screen: your own hands holding whatever you just picked
let showing=0;const pv=new Actor();
{const e=$('#eng'),see=()=>{if(showing!=='knife'){startShow('knife');stats()}};e.onfocus=see;e.oninput=()=>{S.keng=ENG.clean(e.value);save();see();ENG.look()};e.onchange=()=>{e.value=S.keng;sayLo()};e.onkeydown=v=>{if(v.key==='Enter'){v.preventDefault();e.blur()}}}
// the Character page: the one you picked stands in the room beside the list and turns round
let charT=0,charB=null,charBT=0,charA=null;
// from where the whole figure is seen, feet included: the side nearest the usual one that no wall or barrier stands in
function charSide(){const f=foe.p,key=G.mapK+' '+f.x.toFixed(1)+' '+f.z.toFixed(1);if(charA&&charA.key===key)return charA.a;let best=1.95,top=-1;
  for(let i=0;i<24&&top<15;i++){const a=1.95+(i%2?-1:1)*Math.ceil(i/2)*TAU/24,sx=Math.sin(a),cz=Math.cos(a);let n=0;vA.set(f.x-sx*2.9,f.y+1.02,f.z-cz*2.9);for(const y of[.06,.5,.95,1.4,1.78])for(const r of[-.34,0,.34])if(clear(vB.set(f.x+cz*r,f.y+y,f.z-sx*r),vA))n++;if(n>top){top=n;best=a}}
  charA={key,a:best};return best}
function showChar(dt){const w=innerWidth,h=innerHeight,f=foe.p,a=charSide();charT+=dt;foe.yaw=a+Math.max(0,charT-.8)*.7;foe.pitch=0;foe.v.set(0,0,0);foeS.wear(S.char);foeS.walk(foe,dt);
  // the room that is free: beside the list, or above it on an upright phone (#menu.kon)
  if(!charB||now()-charBT>300||charB.w!==w||charB.h!==h){if(!charB||charB.w!==w||charB.h!==h)charFit();const m=$('#menu').getBoundingClientRect(),k=$('#kit').getBoundingClientRect(),t=$('#top'),bar=t.hidden?0:t.getBoundingClientRect().bottom,up=h>=w&&w<=900;charBT=now();charB=up?{w,h,x0:0,x1:w,y0:bar,y1:m.top}:{w,h,x0:Math.min(k.right+16,w*.7),x1:w,y0:bar,y1:h}}
  const B=charB,bw=B.x1-B.x0,bh=B.y1-B.y0,k=Math.max(.12,Math.min(bh*.96/h,bw/(h*.5)));cam.position.set(f.x-Math.sin(a)*2.9,f.y+1.02,f.z-Math.cos(a)*2.9);cam.fov=40;cam.lookAt(vB.set(f.x,f.y+.96,f.z));cam.setViewOffset(w*k,h*k,w*k/2-(B.x0+bw/2),h*k/2-(B.y0+bh/2),w,h);cam.updateProjectionMatrix()}
// its list takes the height that is left on the page, and scrolls in itself
function charFit(){const g=$('[data-key=char]'),m=$('#menu');if(!g.offsetParent)return;g.classList.remove('flow','short');g.style.maxHeight='none';const all=Math.max(g.scrollHeight,g.offsetHeight),rest=m.scrollHeight-g.offsetHeight,room=m.clientHeight-rest,flow=room<Math.min(270,all);/* no room for all of them, nor for two rows, as on a phone: the list runs on down the page, and Done stays in reach at the bottom */g.classList.toggle('flow',flow);g.style.maxHeight=flow?'none':room+'px';
 // a handful of characters in a low window: what is in view between the cards' top and Done, before any scrolling, and the pictures cut to the height that leaves
 if(flow&&g.classList.contains('few')){const i=g.querySelector('img'),a=$('#kit .acts'),see=m.getBoundingClientRect().top+m.clientHeight-a.offsetHeight-(g.getBoundingClientRect().top+m.scrollTop)-4,ph=Math.floor(see-(g.offsetHeight-i.offsetHeight));if(ph>=56&&ph<i.offsetHeight){g.style.setProperty('--ph',ph+'px');g.classList.add('short')}}}
function showcase(dt){if(showing==='char')return showChar(dt);const M=MAPS[G.mapI];pv.kk=showing==='knife'?S.knife:pv.kk;pv.slot=showing==='sec'?1:showing==='knife'?2:0;const lo=[S.prim,S.sec];if(pv.lo.join()!==lo.join())pv.lo=lo;pv.kn=pv.slot===2?1:0;if(!pv.kn){const g=lo[pv.slot];/* the one you had stays in your hands until the new one is here */if(Late.fit(g)||!pv.g||!Late.fit(pv.g))pv.g=g;else Late.want(g);pv.G=GUNS[pv.g];pv.gi=pv.slot;pv.mags=lo.map(g=>GUNS[g].mag)}pv.relT=0;pv.since=9;pv.ground=true;pv.v.set(0,0,0);FINU.kme.value=+S.kfin;FINU.gme.value=+S.gfin;
  const s=M.spawn;cam.position.set(s[0],lift(...s)+1.63,s[1]);cam.rotation.set(-.03,Math.sin(now()*.0002)*.05+.1,0,'YXZ');cam.fov=vfov(S.fov);cam.updateProjectionMatrix();const w=innerWidth,h=innerHeight;if(w>900&&h>500){cam.setViewOffset(w,h,-w*.17,0,w,h);vcam.setViewOffset(w,h,-w*.13,h*.05,w,h)}
  // no room beside the list: the hands go smaller, into the strip above it (upright, see #menu.kon) or right of it (a phone on its side)
  else{const up=h>=w,/* a very small one: the list is 59% wide there */s=!up&&w<=600,k=up?Math.min(.46,w/h*.8):s?Math.min(.9,w*(!pv.kn&&pv.G.c==='sniper'?.33:.42)/h):clamp((w-540)/h,.45,.9),x=up?w*.5:s?w*.81:Math.min((w+550)/2,w-h*.3),y=up?h*.255:h*.5,o=(c,a,b)=>c.setViewOffset(w*k,h*k,w*k/2+a*h*k-x,h*k*b-y,w,h);if(up)cam.setViewOffset(w,h,0,h*.33,w,h);else cam.setViewOffset(w,h,-w*.3,0,w,h);o(vcam,.34,.62)}
  // a trail was picked: three slashes to show it, then back to turning the knife round
  V.update(pv,dt,0,0,1);showT-=dt;if(!V.kn)showCut=0;if(showCut&&V.kn){if(showT<0&&(!V.clip||V.clip.cut||showCut===3)){const c=(3-showCut)%3;V.attack(c);SFX.swing(c);showCut--;showT=showCut?.62:1.6}}else if(V.kn?!V.clip:V.lookT>2.6){if(showT<0){V.look();showT=V.kn?1.1:1.8}}}
let showT=0,showCut=0;function startShow(k){const n=showing;showing=k;showT=.5;if(n!==k||k==='knife')V.name=null;foeS.root.visible=k==='char';if(k==='char'&&n!=='char'){charT=0;charB=null;vcam.clearViewOffset()}}
function stopShow(){if(!showing)return;showing=0;cam.clearViewOffset();vcam.clearViewOffset();foeS.root.visible=true;fx.calm()}
function kit(on){if(on===(page==='kit'))return;go(on?'kit':back);if(on){kcat('prim');for(const b of document.querySelectorAll('.cards button'))if(!b.querySelector('canvas'))b.prepend(PIC.el(b.dataset.v));PIC.again($('#kit'));PIC.all();$('#eng').value=S.keng;ENG.look()}else{stopShow();stage();sayLo()}}
const kills=()=>+S.kct||S.knife==='ovr'?' Knife kills so far: '+(+S.kks||0)+'.':'';
const stats=()=>{const k=showing==='sec'?S.sec:S.prim,g=GUNS[k];$('#kst').textContent=showing==='char'?CHAR.name(S.char)+'. This is how the others see you. Every character has exactly the same hit areas, so pick the one you like.':showing==='knife'?KNAME[S.knife]+'. '+ky('fire')+' slashes for '+soak(KDMG.first,KARM,'chest',+S.ar?100:0)[0]+', '+ky('alt',1)+' stabs for '+soak(KDMG.stab,KARM,'chest',+S.ar?100:0)[0]+'. A stab in the back kills. '+ky('inspect')+' inspects it, as often as you press.'+kills():g.n+'. '+g.mag+' rounds, '+Math.round(1/g.gap*60)+' a minute. One headshot '+(damage(k,'head',10,+S.ar)>=100?'kills':'does '+damage(k,'head',10,+S.ar))+(damage(k,'chest',10,+S.ar)>=100?', and so does one to the body':', '+Math.ceil(100/damage(k,'chest',10,+S.ar))+' to the body')+'. Speed '+g.ups+'.'};
// the loadout shows one kind of weapon at a time, and its finishes and extras behind "Customize gear". Knives come eight to a page
let kpg=0;const KPP=8;
function kcat(c,fit=false){const k=$('#kit');if(c==='char')fit=false;k.dataset.cat=c;k.classList.toggle('fit',fit);if(c==='knife')kpg=Math.floor(KORD.indexOf(S.knife)/KPP);kdraw();startShow(c);stats();ENG.look();$('#menu').scrollTop=0;if(c==='char'){const g=$('[data-key=char]'),b=g.querySelector('.on');g.scrollTop=b?Math.max(0,b.offsetTop-g.offsetTop-g.clientHeight/2+b.offsetHeight/2):0}}
function kdraw(){const k=$('#kit'),c=k.dataset.cat,fit=k.classList.contains('fit'),N=Math.ceil(KORD.length/KPP);$('#kh').textContent=fit?'Customize '+(c==='knife'?'knife':'guns'):'Loadout';$('#kfit').hidden=fit;
  document.querySelectorAll('#kcat button').forEach(b=>{const q=b.dataset.cat,on=q===c;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.lastChild.textContent=q==='knife'?KNAME[S.knife]:q==='char'?CHAR.name(S.char):GUNS[S[q]].n});
  [...$('[data-key=knife]').children].forEach((b,i)=>b.hidden=Math.floor(i/KPP)!==kpg);$('#kpage').textContent='Page '+(kpg+1)+' of '+N;$('#kprev').disabled=!kpg;$('#knext').disabled=kpg===N-1}
document.querySelectorAll('#kcat button').forEach(b=>b.onclick=()=>kcat(b.dataset.cat));
for(const[id,d]of[['#kprev',-1],['#knext',1]])$(id).onclick=()=>{kpg+=d;kdraw();if($(id).disabled)$(d<0?'#knext':'#kprev').focus()};
const kname=()=>{$('#kn').textContent=[GUNS[S.prim].n,GUNS[S.sec].n,KNAME[S.knife],CHAR.name(S.char)].join('  /  ')};
const show=s=>$(s).hidden=false;function hide(s){$(s).hidden=true}
function openPause(){if(!G.on||G.st==='end'||!$('#set').hidden||!$('#xset').hidden||!$('#bset').hidden)return;G.pause=true;sensUI();const first=net.live&&G.r===0&&G.st==='count';$('#ph').textContent=first?(net.room?'Match starting':'Duel starting'):net.live?(net.room?'Match in progress':'Duel in progress'):'Paused';$('#pp').textContent=first?MOB?'Tap Play to join in.':'Press Play so the game can use your mouse.':net.live?'The '+(net.room?'match':'duel')+' keeps running while this is open.':'';$('#resume').textContent=first?'Play':'Resume';$('#pfree').hidden=true;$('#resume').classList.add('big');show('#pause');$('#resume').focus()}
// tab: who the next match is against. page: what the menu shows. back, rback: where Done on the loadout and on the rules goes
let tab='bot',page='home',back='home',rback='bot';
function go(p){const was=page;if(p===was)return;if(p!=='first')$('#err').textContent='';if(p==='kit')back=was==='rules'?rback:was;if(p==='rules')rback=was;if(p==='bot'||p==='friend')tab=p;if(p==='bot'||p==='friend'||p==='rules')arenaPics();if(p==='bot')BOTS.fetch(S.gm==='dm'?3:1);page=p;
  const f=document.activeElement;lobby();$('#menu').scrollTop=0;
  // the keyboard goes along, unless it is on the bar at the top, which stays
  if(f&&f!==document.body&&!$('#top').contains(f)&&!G.on)(was==='kit'?$('#kopen'):was==='rules'?$(p==='bot'?'#bot .rule button':'#friend .rule button'):$(p==='kit'?'#kh':p==='home'?'#replay':'#mh')).focus()}
// a picture of each arena (data/arenas), for the rules, their summary and the rematch vote. The six in the rules are fetched when a page with Edit rules on it opens, so the game starts without them
const arenaPic=v=>'data/arenas/'+v+'.webp',arenaPics=()=>{for(const b of document.querySelectorAll('[data-key=map] button')){const i=b.firstChild;if(!i.src)i.src=arenaPic(b.dataset.v)}};
const inRoom=()=>!!net.code||!!coming&&!net.live;
// the kind of room on the Friends page: the open one, or the one about to be made
const roomKind=()=>tab!=='friend'?'':net.room?net.room.ffa?'ffa':'team':inRoom()?'duel':S.hk;
const choice=(k,v)=>$('[data-key='+k+'] [data-v="'+v+'"]')?.textContent||'';
// the rules in words. Arena and goal always, the rest only when it is not the usual
const goal=(c,kills)=>'First to '+(kills?c.dk+' kills':c.to),guns=c=>({own:'Your own guns',pistol:'Pistols only',snipe:'Snipers only',mix:'Random guns'})[c.mode],odd=c=>[+c.hs&&'Headshots only',!+c.ar&&'No armour',!+c.bh&&'No bunny hop'];
const words=l=>l.filter(Boolean).join('  ·  ');
const soloSum=c=>words([LEVELS[c.level].n,choice('map',c.map),goal(c,c.gm==='dm'||c.dm),c.mode!=='own'&&guns(c),...odd(c)]);
// what Home offers again. The practice range is not a match
function played(c){if(c.range)return;S.last=!net.live?'bot':net.room?c.ffa?'ffa':'team':'duel';S.lsum=net.live?words([choice('map',c.map),goal(c,c.ffa),c.mode!=='own'&&guns(c),...odd(c)]):(c.dm?'dm ':'')+soloSum(c);save()}
// everything on the menu that depends on the page, the rules or the room
function draw(){
  const P=$('#menu'),room=inRoom(),bot=page==='bot',fr=page==='friend',rules=page==='rules',card=page==='home'||bot&&room,hide=(q,v)=>$(q).hidden=v;
  P.dataset.page=page;P.classList.toggle('kon',page==='kit');hide('#top',page==='first');hide('#first',page!=='first');hide('.sub',page!=='first');hide('#logo',page!=='first'&&page!=='home');hide('#credits',page!=='home');if(page!=='home')$('#credits').open=false;
  hide('#mainm',!(bot||fr||rules));hide('#kit',page!=='kit');hide('#homep',!card);hide('#krow',!(page==='home'||bot||fr&&!room));hide('#rdone',!rules);hide('#nmr',!fr);hide('#setup',bot&&room||fr);hide('#bot',!bot||room);hide('#friend',!fr);hide('#make',room);hide('#friend .rule',room&&!net.isHost);
  document.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab===(rules?rback:page);b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  $('#mh').textContent=bot?'Vs computer':fr?'Friends':'Rules';$('#lvn').textContent='Difficulty';
  const kind=roomKind(),kills=kind?kind==='ffa':S.gm==='dm',map=kind==='team'&&+S.map>=9?0:+S.map;
  for(const[id,k]of[['#host','duel'],['#hostFfa','ffa'],['#hostTeam','team']])hide(id,S.hk!==k);
  document.querySelectorAll('.rule').forEach(e=>{const t=e.querySelector('p'),i=e.querySelector('img'),pic=arenaPic(map);if(i.getAttribute('src')!==pic)i.src=pic;t.firstChild.textContent=choice('map',map)+(kind==='team'?' XL':'');t.lastChild.textContent=words([goal(S,kills),guns(S),...odd(S)])});
  document.querySelectorAll('[data-key=map] button').forEach(b=>{const on=+b.dataset.v===map;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.hidden=kind==='team'&&+b.dataset.v>=9});$('#arenaLabel').textContent=kind==='team'?'XL arena':'Arena';
  // an open room stays open on every page: its head count is on the bar, and Home and Computer lead back to it
  const names=net.room?net.room.names:[1,net.live],n=names.filter(Boolean).length,count=n+' / '+names.length;hide('#here',!room);$('#here').textContent=net.code&&!coming?count:'…';$('[data-tab=friend]').setAttribute('aria-label',room?'Friends, room open, '+n+' of '+names.length+' players':'Friends');
  if(card){const same=S.last==='bot'&&S.lsum===(S.gm==='dm'?'dm ':'')+soloSum(S),pal=!!S.last&&S.last!=='bot';
    $('#hey').textContent=room?coming?'With friends':'Your room is open':pal||same?'Last match':'Your setup';
    $('#ht').textContent=room?coming?'Joining room…':({duel:'Duel',ffa:'Free for all',team:'Team'})[net.room?net.room.ffa?'ffa':'team':'duel']+' room '+net.code:pal?({duel:'Duel with a friend',ffa:'Free for all with friends',team:'Teams with friends'})[S.last]:(S.gm==='dm'?'Deathmatch':'Duel')+' vs computer';
    $('#hs').textContent=room?(coming?'':n+' of '+names.length+' players. ')+(bot?'Leave the room to play the computer.':coming?'Connecting to the host.':'It stays open while you look around.'):pal?S.lsum:soloSum(S);
    $('#replay').textContent=room?'Back to room':pal?'Play with friends':same?'Play again':'Play';
    hide('#hbot',room);hide('#hfriend',room||pal);hide('#hleave',!room)}
  kdraw()}
// the name of the browser tab, for a player who is looking at another one
const title=t=>{document.title=t?t+' - Peek':'Peek'};addEventListener('focus',()=>{if(G.on)title('')});
$('[data-key=knife]').replaceChildren(...KORD.map(k=>{const b=document.createElement('button');if(LUX[k])b.className='lux';b.dataset.v=k;b.textContent=KNAME[k];return b}));document.querySelectorAll('[data-key=prim],[data-key=sec],[data-key=knife]').forEach(g=>g.classList.add('cards'));if(!KNAME[S.knife])S.knife='fly';
// the Character page: a small picture of each, in groups. A picture is fetched when it is first shown, so the menu itself loads none
S.char=CHAR.key(S.char);BOTS.roll();{const box=$('[data-key=char]'),few=CHAR.list.length<=4;/* a handful stand in one row, on bigger cards */box.classList.toggle('few',few);box.style.setProperty('--n',CHAR.list.length);box.replaceChildren(...CHAR.menu.flatMap(([g,L])=>{const h=document.createElement('h2');h.textContent=g;return[...(g?[h]:[]),...L.map(k=>{const b=document.createElement('button'),i=new Image(),n=document.createElement('span'),P=Load.P||{};b.dataset.v=k;i.loading='lazy';i.decoding='async';i.alt='';i.width=160;i.height=200;i.src='data/chars/'+k+'.webp?v='+CHAR_PIC+(P['c_'+k]||P.soldier||[''])[0];n.textContent=CHAR.name(k);b.append(i,n);return b})]}))}
function modes(){
  const room=tab==='friend'&&net.room,ffa=roomKind()==='ffa',xl=room&&!ffa;
  for(const btn of document.querySelectorAll('[data-key=map] button'))if(+btn.dataset.v>=9)btn.hidden=!!xl;
  if(xl&&+S.map>=9){S.map=0;if(!G.on)menuMap(0)}
  $("#arenaLabel").textContent=xl?"XL arena":"Arena";$('#rmrow').hidden=!room||!net.isHost;const d=S.gm==='dm'&&tab==='bot'||ffa;$('#gmrow').hidden=tab!=='bot';$('#torow').hidden=d;$('#dkrow').hidden=!d;$('#lvn').textContent=d?'Opponents':'Opponent';$('#play').textContent=d?'Start deathmatch':'Start duel'}
function segs(){kname();$('#fanawp').hidden=S.prim!=='awp';$('#fanak').hidden=S.prim!=='ak';modes();$('#rfin').hidden=!!LUX[S.knife];$('#rglow').hidden=!LUX[S.knife];$('#rkct').hidden=S.knife==='ovr';document.querySelectorAll('.seg').forEach(g=>{const k=g.dataset.key;g.querySelectorAll('button').forEach(b=>{const on=String(S[k])===b.dataset.v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})})}
document.querySelectorAll('.seg').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=g.dataset.key,v=b.dataset.v;if(k==='gfin'&&showing!=='sec'&&Fan.selected(S.prim))S['fan'+S.prim]=0;S[k]=typeof DEF[k]==='number'?+v:v;save();if(k==='rm'&&net.room&&net.isHost&&!G.on){net.room.ffa=v==='ffa';net.room.roster()}segs();draw();
  if(k==='fanak'||k==='fanawp'){Fan.owners.pic.value=Fan.code();startShow('prim');stats();PIC.again($('#kit'))}
  if(k==='map'&&!G.on){menuMap(+v);/* a friend's page can fetch it already */if(net.room&&net.isHost)net.room.roster();else sayLo()}if(k==='char'){foeS.wear(v);/* the computer players take the other characters */BOTS.roll();stats();sayLo();/* the card waits with you while its body is fetched */b.setAttribute('aria-busy','true');Kit.body(v).then(()=>b.removeAttribute('aria-busy'))}if(['prim','sec','knife','kfin','kglow','gfin','kct','ktr'].includes(k)){startShow(k==='kfin'||k==='kglow'||k==='kct'||k==='ktr'?'knife':k==='gfin'?(showing==='sec'?'sec':'prim'):k);stats();if(k==='kfin'||k==='kglow'||k==='gfin')PIC.again($('#kit'));if(k==='ktr')showCut=3;ENG.look();if(k==='prim'||k==='sec')sayLo()}if(k==='enemy'){if(DM.on)DM.each(q=>{if(!DM.ally(q))foeS.col.value.set(v)});else foeS.col.value.set(v);document.documentElement.style.setProperty('--foe',v)}if(k==='q')size();if(XK.includes(k))prev()}));
document.querySelectorAll('.sw button').forEach(b=>b.style.setProperty('--c',b.dataset.v));
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{const t=b.dataset.tab;if(t==='kit'){if(page==='kit')kcat($('#kit').dataset.cat);else kit(true);return}if(page==='kit'){back=t;kit(false)}else go(t)});
function lobby(){modes();title(net.live&&net.isHost&&!G.on?net.foe+' is here':'');const joining=!!coming&&!net.live,on=inRoom();$('#enter').hidden=on;$('#lobby').hidden=!on;draw();
  if(on&&page==='friend'&&!$('#mainm').classList.contains('waiting'))$('#menu').scrollTop=0;
  $('#mainm').classList.toggle('waiting',page==='friend'&&on);
  if(!on)return;
  const team=net.room,host=net.isHost,ffa=!!team&&team.ffa;
  const names=team?team.names:host?[net.name,net.live?net.foe:null]:[net.foe,net.name];
  const meId=team?team.id:host?0:1,n=names.filter(Boolean).length;
  const mode=ffa?'free for all':team?(n===3?'2v1':'2v2'):'duel';
  $('#roomTitle').textContent=joining?'Joining room…':ffa?'Free for all':team?'Team room':'Duel room';
  $('#count').textContent=joining?'':n+' / '+names.length+' players';
  const canMove=team&&team.canMove&&!ffa&&!joining&&n<4;
  const flip=team&&!ffa?team.hostSeat:0;
  $('#seatHelp').hidden=!canMove;
  $('#swapLobby').hidden=joining||!host||!team||ffa||n<3;
  $('#sides').hidden=joining;$('#sides').classList.toggle('ffa',ffa);
  $('#sides').replaceChildren(...[0,1].map(side=>{
    const col=document.createElement('div'),size=names.length/2;
    const label=document.createElement('b');
    label.textContent=ffa?'':team?(side?'Team B':'Team A')+(((meId^flip)>>1)===side?' · You':''):side===meId?'You':'Opponent';
    col.append(label);
    for(let seat=side*size;seat<(side+1)*size;seat++){
      const i=seat^flip;
      if(canMove&&!names[i]){
        const button=document.createElement('button');
        button.className='openSeat';button.textContent='+ Open seat';
        button.setAttribute('aria-label','Move to Team '+(side?'B':'A')+', seat '+(seat%2+1));
        button.onclick=()=>team.move(meId,seat);
        col.append(button);continue;
      }
      const row=document.createElement('div'),tag=document.createElement('small');
      row.textContent=names[i]||'Open seat';
      if(!names[i])row.className='vacant';
      tag.textContent=[team&&i===meId?'You':'',i===0?'Host':''].filter(Boolean).join(' · ');
      if(tag.textContent)row.append(tag);
      col.append(row);
    }
    return col;
  }));
  $('#code').textContent=net.code;
  $('#inviteRow').hidden=joining;
  $('#audience').textContent=host?Stands.count():'';
  $('#leave').textContent=joining?'Cancel':'Leave';
  $('#begin').hidden=joining||!host;
  $('#begin').disabled=!net.live;
  $('#begin').textContent=team&&!ffa&&n<3?'Start match':'Start '+mode;
  $('#lt').textContent=joining?'Connecting to the host…':
    ffa&&n<2?'Share the link or room code. You need at least one friend, and up to three can join.':
    ffa&&host&&team.stale()?team.stale()+' has an older page. Ask them to reload it and join again.':
    ffa&&host&&n<4?'Start now, or wait for more friends. '+(4-n)+(n===3?' seat is':' seats are')+' open.':
    team&&!ffa&&n<3?(n===1?'Invite two more players to start.':'Invite one more player to start.'):
    !team&&n<2?'Share the link or room code with a friend.':
    !host?'Waiting for the host to start. Press Play when prompted.':
    n===3&&!ffa?'Start 2v1 now or invite a fourth for 2v2.':'Everyone’s here. Start when you’re ready.';
}
let keyLock=false;async function full(){if(TEST)return;fullT=true;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();fullT=false;if(navigator.keyboard&&navigator.keyboard.lock){await navigator.keyboard.lock([...new Set(['ControlLeft','ControlRight','KeyW','KeyS','KeyD','KeyA','KeyR','KeyC','KeyF','KeyB','KeyQ','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Space','Tab','ShiftLeft',...BIND.codes()])]);keyLock=true}}catch(e){}fullT=false;/* no full screen after all: then a mouse that went gets the menu */if(!document.fullscreenElement&&!locked)regrab()}
const cfg=()=>({/* off only for a friend whose page is too old to know power-ups */gad:!net.live||(net.room?net.room.supportsGad():net.gad)?1:0,ballot:!!(net.live&&(net.room?net.room.supportsVotes():net.ballot)),ffa:tab==='friend'&&net.room&&net.room.ffa?1:0,dm:S.gm==='dm'&&tab==='bot'?1:0,dk:+S.dk,mode:S.mode,map:+S.map,to:+S.to,hs:+S.hs,ar:+S.ar,level:+S.level,bh:+S.bh,seed:1+Math.floor(Math.random()*1e8)});
// c: the match it starts, so what that needs can be here first
async function enter(f,c){SFX.init();const l=lock(),on=Late.go(c,f,()=>{regrab();need()});full();await l;if(on)need()}
// if the browser refuses to hand over the mouse, stop and say so instead of leaving the player stuck
// never captured since the page opened, so this is not the short wait browsers impose after Esc
const refused=()=>!!why&&!everLock;
// g: a click or key asked for it just now, so there is nothing left to wait for
function need(g){setTimeout(()=>{if(G.on&&!locked&&G.st!=='end'&&(g||!((fullT||grabT)&&adrift()))){if($('#pause').hidden)openPause();blocked()}},300)}
function blocked(){const r=refused();$('#pfree').hidden=!r;if(r){$('#resume').classList.remove('big');$('#resume').textContent='Try the mouse again';$('#pfree').focus();$('#ph').textContent='This browser is holding your mouse';$('#pp').textContent='It looks like a preview or built-in browser, and those do not let games use the mouse. For proper aim, open Peek in Chrome or Edge. Or play here without it: move the mouse to turn, and hold it near an edge to keep turning.'}else if($('#resume').textContent!=='Play'){$('#resume').classList.add('big');$('#resume').textContent='Resume';$('#ph').textContent='Click to take the mouse';$('#pp').textContent='Browsers wait about a second after Esc before a game can use the mouse again. Press Resume.'}}
$('#kopen').onclick=()=>kit(true);const fitOff=()=>{kcat($('#kit').dataset.cat);$('#kfit').focus()};$('#kfit').onclick=()=>{kcat($('#kit').dataset.cat,true);$('#kh').focus()};$('#kdone').onclick=()=>$('#kit').classList.contains('fit')?fitOff():kit(false);
document.querySelectorAll('.rule button').forEach(b=>b.onclick=()=>go('rules'));$('#rdone').onclick=()=>go(rback);
// Home: the same match against the computer again, or back to friends, or back to the room that is still open
$('#replay').onclick=()=>{if(inRoom()||S.last&&S.last!=='bot'){go('friend');return}tab='bot';begin(cfg())};$('#hbot').onclick=()=>go('bot');$('#hfriend').onclick=()=>go('friend');$('#hleave').onclick=()=>$('#leave').click();
const begin=c=>{net.leave();enter(()=>startMatch(c),c)};
$('#play').onclick=()=>begin(cfg());$('#range').onclick=()=>begin({...cfg(),dm:0,range:1,mode:'own',map:1,hs:0});
$('#begin').onclick=()=>{if(!net.live||!net.isHost)return;const c=cfg(),old=c.map>=net.arenas;if(old)c.map=0;const og=!c.gad;enter(()=>{net.tx({k:'go',c});startMatch(c);if(old)tipFor((net.room?'A friend has':'Your friend has')+' an older page without that arena, so this is Courtyard. Reloading their page fixes it.');else if(og)tipFor('Your friend has an older page without power-ups, so this match has none. Reloading their page fixes it.')},c)};
$('#swapLobby').onclick=()=>{
  const room=net.room;
  if(G.on||!net.isHost||!net.live||!room||room.ffa)return;
  room.applyLineup(1);
};
$('#swapTeams').onclick=()=>{
  if(G.st!=='end'||!net.isHost||!net.room||net.room.ffa)return;
  net.room.shift=(net.room.shift+1)%3;net.room.preview();
};
$('#again').onclick=again;/* Enter still held from skipping the last kill is not a yes */$('#end').addEventListener('keydown',e=>{if(e.repeat&&e.key==='Enter')e.preventDefault()});$('#harder').onclick=()=>{if(G.st!=='end'||!canUp())return;S.level=G.cfg.level=+G.cfg.level+1;rematch()};
// the first visit: one button, the rest of the menu behind the other
$('#now').onclick=()=>{S.level=0;save();go('home');begin({...cfg(),dm:0,mode:'own',map:0,to:3,hs:0,ar:1,level:0,bh:1})};$('#more').onclick=()=>{save();go('home')};
$('#home').onclick=()=>{net.leave();toMenu()};$('#quit').onclick=()=>{net.leave();toMenu()};
$('#resume').onclick=async()=>{SFX.init();const l=lock();full();await l;if(TEST){hide('#pause');G.pause=false}else need()};
$('#pause').addEventListener('click',e=>{if(e.target===e.currentTarget)$('#resume').click()});
$('#pfree').onclick=()=>{SFX.init();free=true;freeOn()};
const nm=()=>{S.name=cleanName($('#nm').value,'');save();return S.name||'Player'};
const busy=async(b,t,f)=>{const o=b.textContent;$('#err').textContent='';b.disabled=true;b.textContent=t;try{await f()}catch(e){$('#err').textContent=e.message||'Something went wrong. Try again.'}b.disabled=false;b.textContent=o;lobby()};
// Invites. Phones open their own share sheet, computers copy the link. If the browser refuses, the button for it is right there.
const WEB=location.protocol.startsWith('http'),SHEET=MOB&&WEB&&!!navigator.share,INV=SHEET?'Send invite':WEB?'Copy link':'Copy code';$('#copy').textContent=INV;
async function invite(){const code=net.code,t=WEB?location.origin+location.pathname+'?join='+code+(+S.map?'&m='+S.map:''):code,b=$('#copy');$('#err').textContent='';
  if(SHEET)try{await navigator.share({title:'Peek',text:net.room?net.room.ffa?'Join my free for all in Peek':'Join my team room in Peek':'Duel me in Peek',url:t});lobby();return}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(t);b.textContent=WEB?'Link copied':'Code copied';setTimeout(()=>b.textContent=INV,1600)}
  catch(e){if(net.code)$('#err').textContent='Press '+INV+', or read out the code.'}lobby()}
for(const[id,rm]of[['#hostFfa','ffa'],['#hostTeam','team']])$(id).onclick=()=>{SFX.init();noJoin();busy($(id),'Creating',async()=>{if(!await net.host(nm(),true))return;S.rm=rm;save();net.room.ffa=rm==='ffa';segs();invite()})};
$('#host').onclick=()=>{SFX.init();noJoin();busy($('#host'),'Creating',async()=>{if(await net.host(nm()))invite()})};
$('#nm').onchange=()=>net.rename(nm());
// Joining, from a link or a typed code. coming: the attempt under way
let coming=null;async function joinDuel(c){const me=coming={};let bad='';$('#err').textContent='';lobby();try{await net.join(c,nm())}catch(e){bad=e.message}if(coming!==me)return;coming=null;lobby();if(bad)$('#err').textContent=bad}
// once used, the code leaves the address, so a reload does not look for a duel that is gone
const noJoin=()=>{try{const u=new URL(location.href);if(u.searchParams.has('join')){u.searchParams.delete('join');u.searchParams.delete('m');history.replaceState(null,'',u)}}catch(e){}};
$('#jf').onsubmit=e=>{e.preventDefault();const c=$('#cd').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length!==5){$('#err').textContent='The code is 5 letters.';return}if(e.submitter?.id==='watch')return Stands.watch(c);SFX.init();joinDuel(c)};
$('#leave').onclick=()=>{coming=null;net.leave();noJoin();$('#err').textContent='';lobby()};
$('#copy').onclick=()=>invite();
const openSet=()=>{hide('#pause');show('#set');prev();$('#n-sens').focus()};$('#open').onclick=openSet;$('#pset').onclick=openSet;
const openX=()=>{hide('#pause');hide('#set');show('#xset');syncX();$('#xpre button').focus()};for(const k of['#pxset','#sx'])$(k).onclick=openX;$('#xdone').onclick=()=>{hide('#xset');if(G.on&&G.st!=='end')openPause();else $('#open').focus()};
// keys and buttons. Done goes back to the pause menu, or to the menu
const openB=()=>{hide('#pause');hide('#set');show('#bset');BIND.hello();$('#blist button').focus()};for(const k of['#pbset','#sb'])$(k).onclick=openB;$('#bdone').onclick=()=>{BIND.cancel();hide('#bset');if(G.on&&G.st!=='end')openPause();else $('#open').focus()};
BIND.ui(()=>{T.sl='';if(G.on)hud();if(!$('#kit').hidden&&!MOB)stats()});
// a ready-made, random or loaded crosshair comes in through setX, which keeps the one before it for Undo
const xold=[];function setX(o){if(sameX(o))return;xold.push(Object.fromEntries(XK.map(k=>[k,S[k]])));if(xold.length>30)xold.shift();Object.assign(S,o);save();syncX()}
$('#xpre').replaceChildren(...Object.keys(XPRE).map(n=>{const b=document.createElement('button'),c=document.createElement('canvas'),t=document.createElement('span');c.setAttribute('aria-hidden','true');t.textContent=n;b.append(c,t);b.dataset.x=n;b.onclick=()=>setX(XPRE[n]);return b}));
$('#xrand').onclick=()=>setX(randX());$('#xundo').onclick=()=>{if(!xold.length)return;Object.assign(S,xold.pop());save();syncX();if(!xold.length)$('#xrand').focus()};
$('#xcol').replaceChildren(...Object.keys(XCOL).map(c=>{const b=document.createElement('button');b.dataset.v=c;b.style.setProperty('--c',c);b.setAttribute('aria-label',XCOL[c]);b.onclick=()=>{S.cc=c;save();syncX()};return b}));
$('#xread').onclick=()=>{try{setX(XCODE.read($('#xcode').value));$('#xmsg').textContent='Crosshair loaded.'}catch(e){$('#xmsg').textContent='That is not a crosshair code this game can read. It should look like CSGO-xxxxx-xxxxx-xxxxx-xxxxx-xxxxx.'}};
$('#xcopy').onclick=async()=>{const c=XCODE.write();$('#xcode').value=c;try{await navigator.clipboard.writeText(c);$('#xmsg').textContent='Copied. A friend can load it here.'}catch(e){$('#xcode').select();$('#xmsg').textContent='Copy the code from the box.'}};
$('#done').onclick=()=>{hide('#set');if(G.on&&G.st!=='end')openPause();else $('#open').focus()};
addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.repeat&&G.on&&G.st==='end'&&!e.target.closest('button,a,input,select,summary'))again();if(e.key==='Escape'){if(free&&locked&&G.on){letGo();return}if(!$('#bset').hidden)$('#bdone').click();else if(!$('#xset').hidden)$('#xdone').click();else if(!$('#set').hidden)$('#done').click();else if(!G.on&&page==='kit')$('#kdone').click();else if(!G.on&&page==='rules')$('#rdone').click();else $('#credits').open=false}});
const OUT={zoom:v=>(+v).toFixed(2),fov:v=>v+'°',vol:v=>v+'%',cs:v=>v,cg:v=>v,ct:v=>v+' px',cds:v=>v+' px',ca:v=>v+'%',cot:v=>v+' px'};const XF=[];
for(const k of['sens','zoom','cs','cg','ct','cds','ca','cot','cc','fov','vol']){const i=$('#s-'+k),o=i.parentElement.querySelector('output'),f=()=>{if(o)o.textContent=OUT[k]?OUT[k](S[k]):S[k]};i.value=S[k];f();XF.push(()=>{i.value=S[k];f()});i.addEventListener('input',()=>{S[k]=k==='cc'?i.value:+i.value;if(k==='sens')sensUI();f();save();prev();if(k==='vol')SFX.vol()})}
// sensitivity is in the settings and in the pause menu; the box being typed in is left alone
const SENS=['#s-sens','#n-sens','#p-sens','#np-sens'],sensUI=()=>{for(const q of SENS)if($(q)!==document.activeElement)$(q).value=S.sens};sensUI();
for(const q of SENS.slice(1))$(q).addEventListener('input',e=>{const v=+e.target.value;if(v>=.05&&v<=20){S.sens=v;sensUI();save();prev()}});
// the crosshair at its real size on a bright wall, in a dark tunnel, and on the head of an opponent 10 metres away
// op: how far a dynamic one is open. While its page is up it opens and closes, as it would in a burst of shots
// fitX gives a canvas exactly one pixel for each pixel of the screen, so nothing is blurred. True when it had to change
function fitX(c){const d=devicePixelRatio,q=innerWidth+' '+innerHeight+' '+d;if(c.fit===q)return false;c.style.width=c.style.height='';const r=c.getBoundingClientRect();if(!r.width)return false;c.width=r.width*d;c.height=r.height*d;c.style.width=c.width/d+'px';c.style.height=c.height/d+'px';c.fit=q;return true}
const xbg=document.createElement('canvas');function backX(W,h,k){const q=[W,h,k,S.enemy,S.fov,innerHeight].join();if(xbg.q===q)return;xbg.q=q;xbg.width=W;xbg.height=h;const x=xbg.getContext('2d'),w=W/3,f=(c,...r)=>{x.fillStyle=c;x.fillRect(...r)},g=(a,b)=>{const l=x.createLinearGradient(0,0,0,h);l.addColorStop(0,a);l.addColorStop(1,b);return l};
  f(g('#d9ccb1','#c3b292'),0,0,w,h);for(let i=0;i*22*k<h;i++){f('#8a775526',0,i*22*k,w,k);for(let j=i%2*24*k;j<w;j+=48*k)f('#8a775526',j,i*22*k,k,22*k)}f('#a08a66',0,h*.86,w,h);
  f(g('#26322f','#18211f'),w,0,w,h);f('#0e1514',w*1.24,h*.16,w*.52,h);f('#3a4844',w*1.24,h*.16,w*.52,2*k);f('#141c1a',w,h*.86,w*.24,h);f('#141c1a',w*1.76,h*.86,w*.24,h);
  f(g('#8fb0c4','#c9d3cf'),w*2,0,w,h);f('#a8967a',w*2,h*.34,w,h);f('#8c7b61',w*2,h*.34,w,3*k);f('#7d6c53',w*2,h*.86,w,h);
  const m=innerHeight*k/20/Math.tan(vfov(S.fov)*D2R/2),X0=w*2.5,Y=h/2;x.save();x.beginPath();x.rect(w*2,0,w,h);x.clip();x.fillStyle=S.enemy;x.beginPath();x.arc(X0,Y,.12*m,0,TAU);x.fill();x.beginPath();x[x.roundRect?'roundRect':'rect'](X0-.24*m,Y+.16*m,.48*m,.62*m,.1*m);x.fill();f(S.enemy,X0-.17*m,Y+.7*m,.15*m,.9*m);f(S.enemy,X0+.02*m,Y+.7*m,.15*m,.9*m);f('#0003',X0-.24*m,Y+.72*m,.48*m,.9*m);x.restore()}
let xpT=0;function prevX(op){const c=$('#xp'),k=devicePixelRatio;if($('#xset').hidden)return;fitX(c);const x=c.getContext('2d');backX(c.width,c.height,k);x.drawImage(xbg,0,0);for(let i=0;i<3;i++)drawX(x,c.width/3*(i+.5),c.height/2,k,op)}
function prevTick(){if(!+S.cx||$('#xset').hidden||now()-xpT<30)return;xpT=now();const t=now()%1500;prevX((t<450?t/450:Math.max(0,1-(t-450)/500))*16*devicePixelRatio)}
addEventListener('resize',()=>{if(!$('#xset').hidden)prev()});
function prev(){prevX(0);$('#cxh').textContent=['Always stays the same size.','Opens when you move, jump or shoot, to show how far your shots can spread.','Stays still while you move, opens while you shoot.'][+S.cx]||'';
  const s=+S.xs;for(const[e,on]of[['#f-cs',s!==4],['#f-cg',s!==4],['#f-ct',s!==4],['#f-cds',+S.cd||s===4],['#f-cd',s!==4],['#f-cot',+S.co]])$(e).classList.toggle('off',!on);const on=(b,v)=>{b.classList.toggle('on',v);b.setAttribute('aria-pressed',v)};document.querySelectorAll('#xcol button').forEach(b=>on(b,b.dataset.v===S.cc));
  document.querySelectorAll('#xpre button').forEach(b=>{const p=XPRE[b.dataset.x],c=b.firstChild;on(b,sameX(p));if(fitX(c))drawX(c.getContext('2d'),c.width/2,c.height/2,devicePixelRatio,0,innerHeight,p)});cross();$('#cm').textContent='At 800 DPI, a full turn takes '+(360/(.022*S.sens)/800*2.54).toFixed(0)+' cm.'}
function syncX(){for(const f of XF)f();segs();prev();$('#xundo').disabled=!xold.length}
$('#nm').value=S.name;

/* ---------- start ---------- */
(async()=>{const step=(t,p)=>{$('#lm').textContent=t;if(window.LOADP)LOADP(p);return new Promise(r=>setTimeout(r,15))};
  try{await step('Loading arenas',.6);await W.load();await step('Loading soldier and weapons',.6);await Kit.load();/* somebody who picked another body has it from the start */if(CHAR.key(S.char)!=='soldier'){const b=await Promise.race([Kit.body(S.char),wait(8000)]);if(b)b.ok=1}foeS=new Soldier();W.scene.add(foeS.root);V=new View();V.build();vs.add(V.root);fx=new Fx(W.scene,vs);motes=new Motes(W.scene);ju=new Juice(W.scene);if(typeof KFX!=='undefined')kfx=new KFX(W.scene);ju.build(foeS);if(window.Fires||typeof Fires!=='undefined'){fires=new Fires(W.scene)}document.documentElement.style.setProperty('--foe',S.enemy);
    await step('Warming up',.95);size();loadMap(Load.P?Load.map:arena(S.map));stage();foeS.walk(foe,.016);for(const k in V.k)V.k[k].visible=true;for(const k in V.gh)for(const g of V.gh[k])g.visible=true;V.tr.visible=true;V.name='ak';V.stance();V.name=null;DODGE.cloud(S.knife);for(const o of[fx.vf,fx.vg,fx.ff,...fx.sm.map(q=>q.m)])o.visible=true;for(const a of['tr','ho','pf','cs','vc'])fx[a][0].m?fx[a][0].m.visible=true:fx[a][0].visible=true;const gm=Object.keys(Kit.guns).map(k=>{const g=Kit.gun(k,'foe');W.scene.add(g);return g}).concat(Object.keys(CLIPS).map(k=>{const g=Knife.make(k,'foe');W.scene.add(g);return g}));ju.hm.visible=true;const gadOff=GAD.warm();ju.warm(cam.position);ju.tick(.001,900);if(fires)fires.warm();LX.warm(V);kfx&&kfx.warm();post.begin();R.compile(W.scene,cam);R.compile(vs,vcam);R.render(W.scene,cam);R.clearDepth();R.render(vs,vcam);post.end(exp);for(const g of gm)W.scene.remove(g);gadOff();icons(R);if(fires)fires.wipe();fx.wipe();ju.wipe();LX.hide();kfx&&kfx.wipe();fx.calm();for(const k in V.gh)for(const g of V.gh[k])g.visible=false;
    segs();const j=new URLSearchParams(location.search).get('join');const jc=(j||'').toUpperCase().replace(/[^A-Z]/g,'');if(j){page=tab='friend';$('#cd').value=jc.slice(0,5)}else if(NEW)page='first';lobby();document.body.classList.remove('loading');Late.start();last=now();requestAnimationFrame(loop);CLIP.start();
    // an invite link joins by itself. The mouse and sound come with the Play button once the duel starts
    if(j){if(jc.length===5)joinDuel(jc);else $('#err').textContent='That invite link is not complete. Ask your friend for a new one.'}}
  catch(e){console.error(e);hide('#lb');$('#lm').textContent='The game could not start. Reload the page to try again. It needs a browser with 3D graphics switched on, such as Chrome or Edge.'}})();
if(TEST)window.__g={Kit,CHAR,BOTS,Soldier,REP,CLIP,kcat,startShow,get showing(){return showing},GAD,G,me,foe,DM,K,S,ST:()=>ST,RD:()=>RD,net,turn,run,start:c=>Late.go(c,()=>startMatch(c)),get bot(){return bot},get ju(){return ju},get fires(){return fires},get foeS(){return foeS},fire(){buf=now();tryFire()},swap,stab,inspect,view,vcam,vs,trig(v){trig=v},V:()=>V,W,cam,R,over,matchEnd,toMenu,post,fx,kit,buy,buyPick,showcase,Late};
