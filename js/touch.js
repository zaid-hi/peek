// On-screen controls for phones: a floating stick, drag to aim, buttons, and a mild aim help.
// Nothing in here runs unless the page was opened with ?touch=1 (MOB, set in core.js). main.js calls TOUCH.frame() and TOUCH.tip().
const TOUCH=(()=>{
if(!MOB)return{frame(){},tip:()=>''};
// AIM HELP. How much the aim slows while the crosshair is on an enemy you can see: 0 is off, 1 would stop it dead.
// It only slows your own turning. Nothing pulls the aim and bullets go where they point. The same against the computer and online.
const AIM_HELP=.35;
// DEG: degrees turned for each pixel dragged at medium speed. PITCH: up and down is a little slower. SR: stick radius in pixels.
// DEAD: the middle of the stick does nothing, so you stand still and shoot straight. Below WALK you walk silently. SLOP: a tap on a button may wobble this far without turning you.
const DEG=.3,PITCH=.8,SR=58,DEAD=.2,WALK=.62,SLOP=8;
if(!(S.tsens>=.3&&S.tsens<=3))S.tsens=1;
const B=document.body;B.classList.add('mob');
{const m=document.querySelector('meta[name=viewport]');if(m)m.content='width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no'}

/* ---------- what is on the screen ---------- */
const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>',
  IC={fire:svg('<path d="M9 21V10c0-3 1.4-6 3-7 1.6 1 3 4 3 7v11z"/><path d="M9 16h6"/>'),jump:svg('<path d="M5 12l7-7 7 7M5 19l7-7 7 7"/>'),duck:svg('<path d="M5 5l7 7 7-7M5 12l7 7 7-7"/>'),
    rel:svg('<path d="M20 4v6h-6"/><path d="M19.4 14.5A8 8 0 1 1 17.7 6.3L20 10"/>'),pause:svg('<path d="M8 5v14M16 5v14"/>')};
const mk=(k,label,inner,cls='')=>'<div class="tb '+cls+'" data-b="'+k+'" role="button" aria-label="'+label+'">'+inner+'</div>';
const tc=document.createElement('div');tc.id='tc';
tc.innerHTML=mk('fire2','Fire',IC.fire)+mk('buy','Change guns','Guns','pill')+mk('skip','Scoreboard','Scoreboard','pill')+mk('clip','Save clip','Save clip','pill')+mk('insp','Inspect','Inspect')+mk('pause','Pause',IC.pause)+mk('ads','Scope','Scope')+mk('rel','Reload',IC.rel)+mk('jump','Jump',IC.jump)+mk('duck','Crouch',IC.duck)+mk('fire','Fire',IC.fire)+'<div id="tst"><i></i></div>';
$('#hud').after(tc);
const E={};tc.querySelectorAll('[data-b]').forEach(e=>E[e.dataset.b]=e);const st=$('#tst'),knob=st.firstChild;E.buy.hidden=E.skip.hidden=E.clip.hidden=true;
const cover=document.createElement('div');cover.id='turn';cover.innerHTML='<h2>Turn your phone sideways</h2><p>Peek is played with the phone held wide.</p>';B.append(cover);
// menu: one line instead of the list of keys
{const dl=$('#menu dl');if(dl)dl.innerHTML='<div><dd>Left thumb moves, right thumb aims. The buttons fire, scope, reload, jump and crouch. Tap a weapon in the list to switch to it. Hold the score at the top for the scoreboard.</dd></div>'}
// settings: the mouse rows go, a touch row comes in
{const sens=$('#s-sens').parentElement,h=document.createElement('h3'),f=document.createElement('div');h.textContent='Touch';f.className='f';
  f.innerHTML='<label for="s-tsens">Aim sensitivity</label><input type="range" id="s-tsens" min=".3" max="3" step=".05"><output></output>';$('#s-zoom').parentElement.before(h,f);
  for(const e of[sens,sens.previousElementSibling,sens.nextElementSibling,...['raw','ch'].map(k=>$('#set [data-key='+k+']').parentElement)])if(e)e.classList.add('pc');
  const i=f.querySelector('input'),o=f.querySelector('output'),show=()=>o.textContent=(+S.tsens).toFixed(2);i.value=S.tsens;show();i.addEventListener('input',()=>{S.tsens=+i.value;show();save()})}
// loadout page: the knife line talks about clicks
{const fix=()=>{if(showing==='knife')$('#kst').textContent=KNAME[S.knife]+'. A slash does 34, a stab does 55. A stab in the back kills.'+kills()};$('#kit').addEventListener('click',fix);$('#kopen').addEventListener('click',fix)}

/* ---------- touches ---------- */
const P=new Map(),AIMS={aim:1,fire:1,fire2:1,ads:1};let stick=null,fric=1;
const playing=()=>G.on&&locked&&!G.pause&&G.st!=='end';
function drawStick(o){st.style.display=o?'block':'none';if(!o)return;st.style.transform='translate('+(o.ox-SR)+'px,'+(o.oy-SR)+'px)';knob.style.transform='translate('+o.dx+'px,'+o.dy+'px)'}
// The sim only reads the direction of the stick (it is normalised there), so any angle works. Near straight ahead, back or sideways it snaps to exactly that, which keeps strafes and hops clean.
function stickTo(o,x,y){let dx=x-o.ox,dy=y-o.oy,l=Math.hypot(dx,dy);if(l>SR){const k=1-SR/l;o.ox+=dx*k;o.oy+=dy*k;dx-=dx*k;dy-=dy*k;l=SR}o.dx=dx;o.dy=dy;drawStick(o);
  const m=l/SR;if(m<DEAD){K.f=K.b=K.l=K.r=K.w=0;return}let nx=dx/l,ny=dy/l;if(Math.abs(nx)<.26){nx=0;ny=Math.sign(ny)}else if(Math.abs(ny)<.26){ny=0;nx=Math.sign(nx)}
  K.f=Math.max(0,-ny);K.b=Math.max(0,ny);K.r=Math.max(0,nx);K.l=Math.max(0,-nx);K.w=m<WALK?1:0}
// Slow drags turn less for each pixel, fast ones more: fine aim and a 180 flick from the same thumb. Goes through turn(), so scopes slow it as they do for a mouse.
function aim(dx,dy,dt,o){if(me.dead)return;const v=Math.hypot(dx,dy)/dt;o.v=o.v?lerp(o.v,v,.5):v;const u=clamp((o.v-150)/1500,0,1),k=DEG*S.tsens*lerp(.7,2,u*u*(3-2*u))*fric/(.022*S.sens),x=dx*k,y=dy*k*PITCH,n=Math.ceil(Math.max(Math.abs(x),Math.abs(y))/1200)||1;for(let i=0;i<n;i++)turn(x/n,y/n)}
function press(o){switch(o.role){
  case'fire':case'fire2':if(buyT)buy(0);trig=true;buf=now();if(me.kn)stab(0);else tryFire();break;
  case'ads':if(me.kn){trig2=true;buf2=now();stab(1)}else if(!me.dead&&me.setZoom())SFX.zoom();break;
  case'rel':reload();break;
  case'jump':jq=now();K.j=1;break;
  case'duck':K.c=K.c?0:1;return;
  case'insp':V.lookHold=true;inspect();break;
  case'buy':buy(buyT?0:GAD.offer()?50:1);return;
  case'score':BOARD.show(1);return;
  case'clip':REP.save();return;
  case'skip':if(G.st==='over'&&G.lap)G.t=0;return;
  case'pause':letGo();return}
  o.b.classList.add('on')}
function release(o){const r=o.role;if(r==='stick'){stick=null;K.f=K.b=K.l=K.r=K.w=0;drawStick(null)}
  else if(r==='fire'||r==='fire2'){let held=false;for(const q of P.values())if(q.role==='fire'||q.role==='fire2')held=true;if(!held)trig=false}
  else if(r==='ads')trig2=false;else if(r==='jump')K.j=0;else if(r==='score')BOARD.show(0);else if(r==='insp'&&V)V.lookHold=false;
  if(o.b&&r!=='duck')o.b.classList.remove('on')}
// every finger off: pause, the page hidden or out of focus, the end of a duel
function drop(){for(const o of[...P.values()]){P.delete(o.id);release(o)}stick=null;K.f=K.b=K.l=K.r=K.w=K.j=0;trig=trig2=false;if(V)V.lookHold=false;drawStick(null)}
// a finger whose lift never reached us (the phone took it for a gesture) is let go here
function sync(e){if(!P.size)return;const live=new Set();for(const t of e.touches)live.add(t.identifier);for(const o of[...P.values()])if(!live.has(o.id)){P.delete(o.id);release(o)}}
function start(e){sync(e);if(!playing())return;e.preventDefault();
  for(const t of e.changedTouches){if(P.has(t.identifier))continue;let el=t.target;if(el&&el.nodeType===3)el=el.parentNode;if(!el||!el.closest)el=null;
    const b=el&&el.closest('[data-b]'),li=!b&&el&&el.closest('#sl li,#buy li');
    if(li){if(li.parentNode.id==='sl')swap([...li.parentNode.children].indexOf(li));else buyPick(+li.dataset.n);continue}
    const o={id:t.identifier,role:b?b.dataset.b:'aim',b,x:t.clientX,y:t.clientY,sx:t.clientX,sy:t.clientY,t:e.timeStamp,v:0,go:!b};
    if(!b&&!stick&&t.clientX<innerWidth*.4){o.role='stick';o.ox=o.x;o.oy=o.y;o.dx=o.dy=0;stick=o;drawStick(o)}
    P.set(o.id,o);if(b)press(o);if(!playing()){drop();return}}}
function move(e){let hit=false;
  for(const t of e.changedTouches){const o=P.get(t.identifier);if(!o)continue;hit=true;const x=t.clientX,y=t.clientY;
    if(o.role==='stick'){stickTo(o,x,y);continue}if(!AIMS[o.role])continue;
    if(!o.go){if(Math.hypot(x-o.sx,y-o.sy)<SLOP)continue;o.go=true;o.x=x;o.y=y;o.t=e.timeStamp;continue}
    const dt=Math.max(.004,(e.timeStamp-o.t)/1000),dx=x-o.x,dy=y-o.y;o.x=x;o.y=y;o.t=e.timeStamp;if(dx||dy)aim(dx,dy,dt,o)}
  if((hit||playing())&&e.cancelable)e.preventDefault()}
function end(e){let hit=false;for(const t of e.changedTouches){const o=P.get(t.identifier);if(o){hit=true;P.delete(o.id);release(o)}}sync(e);if((hit||playing())&&e.cancelable)e.preventDefault()}
const opt={passive:false};
document.addEventListener('touchstart',start,opt);document.addEventListener('touchmove',move,opt);document.addEventListener('touchend',end,opt);document.addEventListener('touchcancel',end,opt);
// no pinch, no double-tap zoom, no long-press menu
for(const n of['gesturestart','gesturechange','gestureend','dblclick','contextmenu'])document.addEventListener(n,e=>e.preventDefault(),opt);
addEventListener('blur',drop);
const away=()=>{if(playing()){letGo();drop()}};document.addEventListener('visibilitychange',()=>{if(document.hidden)away()});addEventListener('pagehide',away);
// full screen is asked for by main.js where the browser has it (Android). Once in, hold the phone wide
document.addEventListener('fullscreenchange',()=>{try{if(document.fullscreenElement&&screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{})}catch(e){}});

/* ---------- aim help ---------- */
const hA=new V3(),hB=new V3(),hC=new V3();
function help(){fric=1;if(DM.on&&!me.dead)DM.look();if(!AIM_HELP||G.st!=='live'||me.dead||foe.dead||!foeS||!foeS.headAt)return;const h=foeS.headAt;me.dir(0,0,hB);let best=9,d=1;
  // the nearest of four points down the body, as an angle off the crosshair
  for(let i=0;i<4;i++){hA.set(h.x,h.y-i*.4,h.z).sub(view);const l=hA.length();if(l<.3)return;const a=Math.acos(clamp(hA.dot(hB)/l,-1,1));if(a<best){best=a;d=l}}
  const r=Math.max(.012,Math.atan(.3/d));if(best>r*2.4)return;if(!clear(view,h)&&!clear(view,hC.set(h.x,h.y-.45,h.z)))return;
  const u=clamp((best-r)/(r*1.4),0,1);fric=1-AIM_HELP*(1-u*u*(3-2*u))}

/* ---------- once a frame, from run() in main.js ---------- */
let ui='',lst='';
function frame(){const on=G.on&&G.st!=='end',port=on&&innerHeight>innerWidth;
  if(playing()&&port)letGo();if(!playing()&&P.size)drop();
  if(G.st!==lst){lst=G.st;if(G.st==='count')K.c=0;if(G.st==='over'&&G.lap){tipN++;$('#tip').textContent=me.dead?'Tap Scoreboard to go on.':'It is over. Shoot, hop, inspect. Tap Scoreboard when you are done.'}}
  help();if(!trig){E.fire.classList.remove('on');E.fire2.classList.remove('on')}
  const mode=me.kn===2?2:me.kn?1:0,shop=(G.st==='count'||G.st==='over'&&!G.lap)&&!me.dead||G.st==='live'&&buyNow()||buyT>0,skip=G.st==='over'&&!!G.lap,clip=on&&REP.can&&(G.st==='over'||G.st==='count'||DM.on&&!DM.team||!!G.cfg.range),/* the button says what it opens */pw=!buyT&&GAD.offer(),k=[clip?1:0,on?1:0,port?1:0,mode,!mode&&me.G.scope?1:0,shop?1:0,skip?1:0,K.c?1:0,pw?1:0].join('');
  if(k===ui)return;ui=k;B.classList.toggle('tplay',on);B.classList.toggle('tport',port);
  E.fire.innerHTML=E.fire2.innerHTML=mode===2?(GAD.on?'Use':'Throw'):mode?'Slash':IC.fire;E.ads.hidden=!mode&&!me.G.scope||mode===2&&GAD.on;E.ads.textContent=mode===2?'Lob':mode?'Stab':'Scope';
  E.rel.hidden=!!mode;E.buy.hidden=!on||!shop;E.buy.textContent=pw?'Power-ups':'Guns';E.buy.setAttribute('aria-label',pw?'Power-ups':'Change guns');E.skip.hidden=!on||!skip;E.clip.hidden=!clip;E.duck.classList.toggle('on',!!K.c)}
// the tip at the start of each early round, in taps instead of keys
function tip(r){if(GAD.on)return r?'':'Win a round for 2 coins, lose one for 3. Power-ups opens the shop.';if(r===3&&!+G.cfg.hs)return'Tap Molotov in the weapon list. Throw sends it far, Lob drops it short.';
  if(r===4&&RULE.bh)return'Hold the jump button to hop. In the air, push the stick sideways and turn the same way to gain speed.';
  if(r===1)return'Tap your knife in the weapon list. You run faster with it.';if(r===2)return'Tap your pistol in the weapon list. Faster than reloading.';
  if(r===0)return'Left thumb moves, right thumb aims. '+({rifle:'Stop before you shoot.',smg:'You can keep moving while you spray.',pistol:'One bullet at a time.',sniper:'Tap Scope, stand still, then fire.'})[me.G.c];return''}
return{frame,tip,drop,get fric(){return fric},get held(){return P.size}}})();
