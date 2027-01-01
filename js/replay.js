// Replays. While you play, everybody's movement and everything seen or heard is written down in memory. No video is made, so it costs next to nothing.
// F5 (or the player's own key) keeps the last round as a clip. The game then plays the clip again itself: any speed, and through your opponent's eyes too.
// Clips live in memory only, until the page is closed. "Save video" films a clip while it plays and gives you a file, "Copy link" puts the clip itself in a link (js/cliplink.js).
// Who is who: 0 you, 1 to 3 the others, as in DM.all.
// Links people have sent hold these same numbers and must keep working: never change what a number or flag of a picture (put1) means, and add new things that are written down (hook) to the END of NAMES in js/cliplink.js.
const REP=(()=>{
const GAP=.013,CAM=7,ACT=19,W1=CAM+ACT*4,N=5600,MAX=12,TAIL=1.9,LONG=10,KEEP=14;// seconds between two pictures, numbers in each, how many fit (over a minute), clips kept, seconds after the kill, longest clip before it, how much of an endless round is kept
let on=false,armed=false,deep=0,TM=0,seedN=1,forced=0,hooked=false;
let F=null,at=null,fn=0,ev=[],dirty=false,lastT=-9;// the ring of pictures, their times, how many were written, the events
let seg=null,prev='',pr=-1,dead0=false,cnt='',pend=null,last=null,wish=false,clips=[];

/* ---------- writing down ---------- */
const V3_=x=>x&&x.isVector3,copy=x=>V3_(x)||x&&x.isColor?x.clone():Array.isArray(x)?x.map(copy):x;
const slotOf=s=>{if(!DM.on)return s===foeS?1:-1;const i=DM.all.findIndex(q=>q.s===s);return i<0?-1:i+1};
function log(k,n,a,o){if(!armed||on||deep)return;const e={t:TM,k,n,a:a.map(copy),w:SFX.who,...o};ev.push(e);dirty=true;return e}
// exactly how a falling body is at this moment: every joint and its speed, and the gun that drops. From the same start it comes down in the same place, from almost the same start it does not
const FALL=['gp','gv','gp2','gv2'],ROT=['gr','gr2'];
// so it is rounded the way a link rounds it (Out.f in cliplink.js), and the body in the game goes on from the rounded numbers too: the game, the clip and the link all see the same fall
const RN=(v,q)=>Math.round(v*q)/q,RV=(v,q)=>v.clone().set(RN(v.x,q),RN(v.y,q),RN(v.z,q));
const snap=f=>{const r={t:RN(f.t,1e4),acc:RN(f.acc,1e6),l:f.l.map(q=>RN(q[2],1e5)),p:{}};for(const k in f.p)r.p[k]=[RV(f.p[k].a,1e5),RV(f.p[k].o,1e7)];for(const k of[...FALL,...ROT])if(f[k])r[k]=f[k].clone();return r};
const lay=(f,r)=>{if(!f||!r)return;f.t=r.t;f.acc=r.acc;f.l.forEach((q,i)=>q[2]=r.l[i]);for(const k in r.p)if(f.p[k]){f.p[k].a.copy(r.p[k][0]);f.p[k].o.copy(r.p[k][1])}for(const k of[...FALL,...ROT])if(f[k]&&r[k])f[k].copy(r[k])};
// only what the game itself asks for is written down, not what follows from it: the replay works that out again
const tap=(o,k,list)=>{for(const n of list){const f=o[n];if(typeof f!=='function')continue;o[n]=function(...a){log(k,n,a);deep++;try{return f.apply(this,a)}finally{deep--}}}};
const hushed=(o,n)=>{const f=o[n];if(typeof f==='function')o[n]=function(...a){deep++;try{return f.apply(this,a)}finally{deep--}}};
function hook(){hooked=true;F=new Float32Array(N*W1);at=new Float64Array(N);
  tap(SFX,'S',['shot','dry','reload','hush','draw','swing','knife','cut','clang','step','land','hit','kill','hurt','wall','zoom','pin','throwIt','sizzle','lux']);
  tap(fx,'F',['flashMe','lit','tracer','shell','flashFoe','wall','spark']);tap(V,'V',['fire','attack','look','landed']);tap(ju,'J',['blood','sparks','number','feed','card']);tap(Crowd,'C',['drop']);
  tap(GAD,'G',['act','boom','pop']);if(fires){tap(fires,'M',['throwIt']);hushed(fires,'tick')}if(kfx){tap(kfx,'K',['play']);hushed(kfx,'tick')}hushed(V,'update');hushed(ju,'tick');
  {const f=ju.popHelmet;ju.popHelmet=function(s,d,p){log('H','pop',[d,p],{i:slotOf(s)});return f.call(this,s,d,p)}}
  const P=Soldier.prototype;for(const n of['flinch','slash']){const f=P[n];P[n]=function(...a){const i=on?0:slotOf(this);if(i>0)log('B',n,a,{i});return f.apply(this,a)}}
  {const f=P.shove;P.shove=function(...a){const i=on?0:slotOf(this),r=f.apply(this,a);if(r&&i>0){const f=snap(this.fall);if(log('B','shove',a,{i,f}))lay(this.fall,f)}return r}}
  // a fall has some chance in it, which a seed repeats. Your own is written down in died()
  {const f=P.die;P.die=function(...a){const i=on?0:slotOf(this),s=forced||seedN++;const e=i>0?log('B','die',a,{i,s}):null;const r=Math.random;Math.random=mulb(s);try{f.apply(this,a);if(e)lay(this.fall,e.f=snap(this.fall))}finally{Math.random=r}}}}
function put1(o,a,i,k){const l=(x,y)=>x+(y-x)*k,tw=!i||bot;/* online the others are already in between */
  F[o]=tw?l(a.pp.x,a.p.x):a.p.x;F[o+1]=(tw?l(a.pp.y,a.p.y):a.p.y)-(a.up||0);F[o+2]=tw?l(a.pp.z,a.p.z):a.p.z;F[o+3]=a.yaw;F[o+4]=a.pitch;F[o+5]=a.cr;F[o+6]=a.v.x;F[o+7]=a.v.y;F[o+8]=a.v.z;
  F[o+9]=(a.ground?1:0)|(a.dead?2:0)|a.kn<<2|(+a.zoom||0)<<4|(!i&&V.held?64:0)|(!i&&V.lookHold?128:0)|256;if(a.gad)F[o+9]+=GKEY.indexOf(a.gad)+1<<10;if(a.szT>0||a.sz<1)F[o+9]+=8192;if(a.blind>0)F[o+9]+=16384;F[o+10]=Math.max(0,GID.indexOf(a.g));F[o+11]=Math.max(0,KID.indexOf(a.kk));F[o+12]=a.ammo||0;F[o+13]=a.relT;F[o+14]=a.gapT;F[o+15]=a.since;F[o+16]=a.step;F[o+17]=net.live&&i?a.hpSeen??a.hp:a.hp;F[o+18]=a.ar||0}
const others=()=>DM.on?DM.all.map(q=>q.name?q.a:null):[foe];
function frame1(k,fol){const j=fn%N,o=j*W1;F.fill(0,o,o+W1);const c=cam.position,r=cam.rotation;F[o]=c.x;F[o+1]=c.y;F[o+2]=c.z;F[o+3]=r.x;F[o+4]=r.y;F[o+5]=r.z;F[o+6]=cam.fov;put1(o+CAM,me,0,k);if(fol)F[o+CAM+9]+=512;/* you were down and watched through your teammate's eyes */const w=fol?DM.all[2].a:me;if(!w.dead&&V.name===V.want(w))F[o+CAM+9]+=V.move<<15;/* which draw or inspect your hands were at */others().forEach((a,i)=>a&&put1(o+CAM+ACT*(i+1),a,i+1,k));at[j]=TM;fn++;lastT=TM;dirty=false}
const first=()=>fn?at[fn>N?fn%N:0]:0;

/* ---------- which part is a clip ---------- */
const endless=()=>G.cfg.range||DM.on&&!DM.team;
function begin1(){settle();const x=endless()?TM-KEEP:TM;ev=ev.filter(e=>e.t>=x);seg={a:TM,live:0};
  // said once, before the second round ever played
  if(!S.rtip&&G.r===1&&last&&!last.kept&&!DM.on){const k=BIND.key('clip',1);if(MOB||k){S.rtip=1;save();$('#tip').textContent=MOB?'Tap Save clip to keep the round you just played. Watch it after the match.':'Press '+k+' to save the round you just played as a clip. Watch it after the match.'}}}
// what happened, in the words of the kill feed
// o: a name instead of "you", for somebody who opens the link
const meN=()=>DM.team?net.name:$('#n0').textContent;
function words(o){let f=null;for(let i=ev.length-1;i>=0&&TM-ev[i].t<.6;i--)if(ev[i].n==='feed'){f=ev[i].a;break}
  const w=G.w,rd=G.cfg.range?'Practice':DM.ffa?'Free for all':DM.on&&!DM.team?'Deathmatch':'Round '+(G.r+1),you=meN(),L=n=>n===you?o||'you':n;if(!f)return rd+(DM.on&&!DM.team||G.cfg.range?'':w===0?o?', won by '+o:', won':w===1?o?', lost by '+o:', lost':', a draw');
  const g=GUNS[f[1]]?GUNS[f[1]].n:KNAME[f[1]]||(f[1]==='g_rpg'?'RPG':'molotov');if(f[0]===f[2])return rd+': '+L(f[0])+' burned in '+(f[0]===you&&!o?'your':'their')+' own fire';
  return rd+': '+L(f[0])+' got '+L(f[2])+' with the '+g+(f[3]?', headshot':'')}
// a second kill before the first has played out makes one clip of both
function moment(){const by=(net.live?net.name:S.name)||'Player',m=DM.on?DM.all.map(q=>q.name||''):[$('#n1').textContent];
  pend={a:seg.a,live:seg.live,end:TM,keep:wish||!!(pend&&pend.keep),ti:words(),sti:words(by),by,you:meN(),map:G.mapK,net:!!net.live,team:!!DM.team,names:m,arm:armor(),ktr:others().map(a=>a?a.ktr??-1:-1),/* who was which character, by number: you, then the others */ch:[S.char,...(DM.on?DM.all.map(q=>q.s.want):[foeS.want])].map(k=>CHAR.id(k)),fin:[FINU.kme.value,FINU.gme.value,FINU.kfoe.value,FINU.gfoe.value,Fan.owners.me.value,Fan.owners.foe.value]};wish=false;
}
// the kill has played out: cut the clip out of the ring. The last round is always there, saved or not
function settle(){const p=pend;if(!p)return;pend=null;const e=Math.min(TM,p.end+TAIL),a=Math.max(p.a,first(),DM.on&&!DM.team||p.map>=100?p.end-KEEP:0),n0=Math.max(0,fn-N),L=[];for(let i=n0;i<fn;i++){const t=at[i%N];if(t>=a&&t<=e)L.push(i%N)}
  if(L.length<8){ui();return}const D=new Float32Array(L.length*W1),t=new Float64Array(L.length);L.forEach((j,i)=>{D.set(F.subarray(j*W1,(j+1)*W1),i*W1);t[i]=at[j]});
  last={...p,D,t,n:L.length,a:t[0],e:t[L.length-1],s:clamp(Math.max(p.live-.3,p.end-LONG),t[0],p.end),E:ev.filter(x=>x.t>=t[0]&&x.t<=e),kept:false};if(p.keep)keep(last);ui()}
function keep(c){if(c.kept)return;c.kept=true;clips.push(c);if(clips.length>MAX)clips.shift();ui()}
const list=()=>last&&!last.kept?[...clips,last]:clips;
function save1(){if(!G.on||on||!armed&&!last)return;const full=clips.length>=MAX?' The oldest one made room.':'',end=G.st==='end',say=t=>{if(!end)tipFor(t);ui()};
  if(pend){const o=pend.keep;pend.keep=true;say(o?'That round is already saved.':'Clip saved. Watch it after the match.'+full);return}
  if(last&&!last.kept){keep(last);say('Last round saved. Watch it after the match.'+full);return}
  if(end)return;wish=true;say(last?'Last round is already saved. This one will be saved too.':endless()?'Your next kill or death will be saved.':'This round will be saved when it ends.')}
function rec(k,fol){if(!armed||on)return;const s=G.st;
  if(s==='end'){settle();armed=false;ui();return}
  if(mk>0&&mk===mkL)log('X','mark',[mkH,mkK]);
  const free=DM.on&&!DM.team;
  if(!seg||s==='count'&&(prev!=='count'||G.r!==pr)||free&&dead0&&!me.dead)begin1();
  if(s==='live'&&prev!=='live'&&!seg.live)seg.live=TM;
  const c=free?DM.k+' '+DM.d:G.cfg.range?''+G.sc[0]:'';if(!free&&!G.cfg.range){if(s==='over'&&prev==='live')moment()}else if(cnt!==c&&cnt!==''&&s!=='count')moment();
  cnt=c;prev=s;pr=G.r;dead0=me.dead;if(dirty||TM-lastT>=GAP)frame1(k,fol);if(pend&&TM>=pend.end+TAIL)settle();
  // an endless round would pile up events for ever
  if(ev.length>4000&&endless()){const x=TM-KEEP-5;ev=ev.filter(e=>e.t>=x)}}

/* ---------- playing it again ---------- */
let c=null,guest=null,rules=null,ix=0,pt=0,ei=0,play=false,sp=1,view1=0,want=null,quiet=false,old=null,shown='',vid=null;const A=[],B=[],dieT=[0,0,0,0];let yaw0=0,dcT=0;const dc=new DownCam();const vC=new V3(),SPEED=[1,.5,.25];
const has=(j,i)=>c.D[j*W1+CAM+ACT*i+9]&256,isDead=(j,i)=>!!(c.D[j*W1+CAM+ACT*i+9]&2);
function find(t){let a=0,b=c.n-1;while(a<b){const m=a+b+1>>1;if(c.t[m]<=t)a=m;else b=m-1}return a}
const mix=(D,a,b,k,o)=>D[a+o]+(D[b+o]-D[a+o])*k,turn1=(D,a,b,k,o)=>D[a+o]+wrap(D[b+o]-D[a+o])*k;
// everybody where they were at time t
function pose(t){const D=c.D,j=find(t),n=Math.min(c.n-1,j+1),k=n>j?clamp((t-c.t[j])/(c.t[n]-c.t[j]||1),0,1):0;
  for(let i=0;i<4;i++){if(!A[i])continue;const a=A[i],x=j*W1+CAM+ACT*i,y=n*W1+CAM+ACT*i;a.on=!!(D[x+9]&256);if(!a.on)continue;const far=!(D[y+9]&256)||Math.hypot(D[x]-D[y],D[x+2]-D[y+2])>1.5||isDead(j,i)!==isDead(n,i),q=far?0:k,f=D[x+9],l=o=>mix(D,x,y,q,o);
    a.pp.copy(a.p);a.p.set(l(0),l(1),l(2));a.yaw=turn1(D,x,y,q,3);a.pitch=l(4);a.cr=a.pcr=l(5);a.v.set(l(6),l(7),l(8));a.up=a.pup=0;a.ground=!!(f&1);a.dead=!!(f&2);a.kn=f>>2&3;a.zoom=f>>4&3;a.held=!!(f&64);a.lh=!!(f&128);a.fol=!!(f&512);a.gad=GKEY[(f>>10&7)-1]||'';a.nade=1;a.sz=f&8192?GSET.shrink.s:1;a.blind=f&16384?1:0;a.g=GID[D[x+10]]||'ak';a.G=GUNS[a.g];a.gi=0;a.lo=[a.g,'usp'];a.kk=KID[D[x+11]]||'fly';a.mags=[D[x+12],0];
    const dt=k*(c.t[n]-c.t[j]);a.relT=D[x+13]>0?Math.max(.001,D[x+13]-dt):0;a.gapT=D[x+14]-dt;a.since=D[x+15]+dt;const s0=D[x+16],s1=D[y+16];a.step=a.pstep=s1>=s0?s0+(s1-s0)*q:s0;a.hp=D[x+17];a.ar=D[x+18]}
  return[j,n,k]}
let inEv=null;// when the thing happened that is being played
const eyeCam=()=>view1&&A[view1]&&A[view1].on;
const whoOf=w=>w===3?2:w===4?3:1,wOf=i=>[0,1,3,4][i];
const chestOf=i=>A[i].p.clone().setY(A[i].p.y+1.2);
// which draw or inspect it was, when the hands start one: as it was in the match. Older links do not say, and nobody saw the hands of the others: then always the same one, worked out from how many changes of weapon and inspects are still to come
function pick1(a){const j=find(pt),D=c.D,at=i=>i*W1+CAM+ACT*view1;/* a key is pressed between two pictures: the next one shows what it did */let k=j;if(inEv!==null){k=find(inEv);while(k<c.n-1&&c.t[k]<=inEv+5e-4)k++}if(!view1)for(let i=k;i<c.n&&c.t[i]<=c.t[k]+.12;i++){const m=D[at(i)+9]>>15&3;if(m&&m<=a.length)return a[m-1]}
  let n=0;for(let i=j+1;i<c.n;i++){const x=at(i),y=at(i-1);if((D[x+9]&12)!==(D[y+9]&12)||D[x+10]!==D[y+10]||D[x+11]!==D[y+11])n++}
  let l=0;if(inEv!==null)for(let i=ei;i<c.E.length;i++)if(c.E[i].n==='look')l++;/* one change to the knife and one away from it, so this takes turns */return a[(n>>1)+l&1]||a[0]}
// one thing that happened. In the eyes of somebody else, what was yours is theirs and the other way round
function doEv(e){const v=eyeCam()?view1:0,i=whoOf(e.w),a=e.a.map(copy),n=e.n;
  if(e.k==='B'){const s=B[e.i];if(!s)return;if(n==='die'){forced=e.s;dieT[e.i]=e.t;try{s.die(...a)}finally{forced=0}}else s[n](...a);if(e.f)lay(s.fall,e.f);if(v===e.i){if(n==='slash')V.attack(a[0]);if(n==='flinch'&&!quiet){SFX.hurt(a[0]==='head');hurtA=Math.min(1,hurtA+.6)}}return}
  if(e.k==='D'){dieT[0]=e.t;const s=B[0];if(s){forced=e.s;try{s.die(A[0].v,a[0],a[1],a[2])}finally{forced=0}lay(s.fall,e.f)}return}
  if(e.k==='H'){if(B[e.i])ju.popHelmet(B[e.i],a[0],a[1]);return}
  if(e.k==='X'){if(!v&&!quiet)mark(a[0],a[1]);return}
  if(e.k==='G'){GAD[n](...a);return}if(e.k==='M'){fires.throwIt(...a);return}if(e.k==='C'){Crowd.drop(a[0]);return}if(e.k==='K'){if(!quiet)kfx.play(...a);return}
  if(e.k==='V'){if(v&&A[0].fol)return;/* that was your teammate's gun */if(!v){if(!quiet||n!=='landed')V[n](...a)}else if(B[0]){if(n==='attack')B[0].slash(a[0]);else if(n==='fire'){B[0].kick=1;if(!quiet&&!A[0].G.quiet&&!B[0].fall)fx.flashFoe(B[0].gun.localToWorld(B[0].muz.clone()),Fan.tint(A[0].g,'foe'))}}return}
  if(e.k==='J'){if(quiet&&n!=='blood')return;if(v&&(n==='number'||n==='card'))return;ju[n](...a);return}
  if(e.k==='F'){if(quiet&&n!=='wall')return;if(v){if(n==='flashMe'||n==='shell')return;if(n==='flashFoe'&&i===v){fx.lit(a[0],a[1]);return}if(n==='tracer'&&i===v&&a[2]>.012&&!A[v].kn)a[0]=V.muzzle().applyQuaternion(cam.quaternion).add(cam.position)}if(n==='shell')a[0]=V.port().add(cam.position);fx[n](...a);return}
  if(e.k==='S'){const own={shot:1,reload:1,draw:0,swing:1,knife:1,step:0,land:0,throwIt:0},p=own[n],theirs=p!==undefined&&V3_(a[p]);
    // the sound of a shot says who fired it
    if(n==='shot'&&theirs&&B[i]){B[i].kick=1;if(v===i&&!quiet){V.fire(null);if(!A[i].G.quiet)fx.flashMe(undefined,Fan.tint(A[i].g,'me'))}}
    if(quiet)return;SFX.who=e.w;
    if(v){if(['dry','hit','kill','hurt','zoom','pin','sizzle','cut'].includes(n))return;if(n==='hush'){SFX.hush(a[0]===wOf(v)?0:a[0]===0?wOf(v):a[0]);return}if(p!==undefined){if(theirs&&i===v)a[p]=undefined;else if(!theirs){if(n==='draw')return;a[p]=chestOf(0);SFX.who=wOf(v);if(n==='step')a[1]=1.15}}}
    if(n==='hurt')hurtA=Math.min(1,hurtA+.55);SFX[n]&&SFX[n](...a)}}
const run1=t=>{try{while(ei<c.E.length&&c.E[ei].t<=t){inEv=c.E[ei].t;doEv(c.E[ei++])}}finally{inEv=null}};
function bodies(dt,j){for(let i=0;i<4;i++){const s=B[i],a=A[i];if(!s)continue;if(s.fall&&!a.dead&&pt-dieT[i]>.1){s.revive();s.helmet(c.arm)}s.root.visible=a.on&&i!==view1&&!(i===3&&!view1&&A[0].fol)&&(!a.dead||!!s.fall);if(!a.on)continue;if(s.fall)s.drop(dt);else if(!a.dead)s.walk(a,dt)}}
function step(dt){pt=Math.min(c.e,pt+dt);pose(pt);V.held=A[view1].held;V.lookHold=A[view1].lh;run1(pt);if(fires)fires.tick(dt);GAD.tick(dt);bodies(dt)}
// jumping to a moment. What stays behind (bodies, holes, stains, fires) is worked out from the start of the round, the last half second is played without sound
function seek(t){t=clamp(t,c.s,c.e);stopSound();fires&&fires.wipe();GAD.wipe();const C=SFX.c;SFX.c=null;quiet=true;
  try{fx.wipe();fx.calm();ju.wipe();kfx&&kfx.wipe();Crowd.reset();$('#feed').replaceChildren();mk=hurtA=0;dc.on=false;for(const s of B)if(s){s.revive();s.helmet(c.arm)}dieT.fill(-9);ei=0;pt=c.a;
    const w=Math.max(c.a,t-.5),glide=to=>{while(pt<to-1e-6){const busy=B.some(s=>s&&s.fall&&s.fall.t<4)||ju.hm&&ju.hm.visible&&ju.ht<3,h=Math.min(to-pt,busy?.05:.5);pt+=h;if(fires)fires.tick(h);GAD.tick(h);if(busy){pose(pt);for(let i=0;i<4;i++)if(B[i]&&B[i].fall){if(!A[i].dead&&pt-dieT[i]>.1){B[i].revive();B[i].helmet(c.arm)}else B[i].drop(h)}ju.tick(h,900)}else ju.age(h)}};
    while(ei<c.E.length&&c.E[ei].t<w){const e=c.E[ei++];if(!'BDHMCJFG'.includes(e.k)||e.n==='flinch'||e.n==='slash')continue;glide(e.t);if(e.n==='die'){pose(pt);const i=e.k==='D'?0:e.i;if(B[i]&&A[i].on)for(let n=0;n<4;n++)B[i].walk(A[i],.08)}doEv(e)}
    glide(w);for(const q of fx.pf)q.t=9;for(const q of fx.tr)q.t=9;for(const q of ju.q)q.t=9;pose(pt);V.name=null;V.update(A[view1],.016,0,0,1);V.shT=9;V.clip=null;yaw0=A[view1].yaw;
    while(pt<t-1e-6){const h=Math.min(1/60,t-pt);step(h);if(!A[view1].dead)V.update(A[view1],h,0,0,1);fx.tick(h);ju.tick(h,900)}pose(pt);bodies(.0001)
  }finally{SFX.c=C;quiet=false}
  if(C&&fires)for(const f of fires.fire)if(f&&f.on)SFX.burn(f.id,f.c,true);yaw0=A[view1].yaw}
function stopSound(){if(!SFX.c)return;for(const w of[0,1,2,3,4]){SFX.hush(w);for(const x of SFX.vo[w])SFX.cutoff(x,.02)}}
const air=go=>{if(!SFX.c||SFX.c.state==='closed')return;(go?SFX.c.resume():SFX.c.suspend()).catch(()=>{})};

function draw(dt,real){const a=A[view1],[j,n,k]=pose(pt),D=c.D;let yaw,pitch,roll=0,scoped=false;
  if(eyeCam()){if(!a.dead){a.eye(vC,1);cam.position.copy(vC);const u=V.punch,m=+S.cm&&!a.zoom;yaw=a.yaw+(m?u.y*D2R:0);pitch=a.pitch+(m?u.p*D2R:0);cam.rotation.set(pitch,yaw,m?u.r*D2R:0,'YXZ');dc.on=false}else{/* they are down: the same view as after your own death */const f=B[view1].fall,at=f?f.p.Pelvis.a:a.p;if(!dc.on||pt<dcT||pt-dcT>.5){dc.start(a.eye(vC,1),a.yaw,a.pitch,a.v,!+S.cm);for(let t=clamp(pt-dieT[view1],0,3);t>0;t-=1/60)dc.tick(Math.min(t,1/60),at)}else dc.tick(pt-dcT,at);dcT=pt;cam.position.copy(dc.pos);yaw=dc.yaw;pitch=dc.pitch;cam.rotation.set(pitch,yaw,0,'YXZ')}
    scoped=!!a.zoom&&!a.dead;cam.fov=vfov(scoped?a.G.scope[a.zoom-1]||40:S.fov)}
  else{const x=j*W1,y=n*W1,q=Math.hypot(D[x]-D[y],D[x+2]-D[y+2])>1.5?0:k;cam.position.set(mix(D,x,y,q,0),mix(D,x,y,q,1),mix(D,x,y,q,2));pitch=mix(D,x,y,q,3);yaw=turn1(D,x,y,q,4);cam.rotation.set(pitch,yaw,mix(D,x,y,q,5),'YXZ');cam.fov=mix(D,x,y,q,6);scoped=!!a.zoom&&!a.dead}
  {const s=B[view1];if(s&&s.fall&&a.dead)s.root.visible=cam.position.distanceToSquared(a.eye(vC,1))>.2}
  cam.updateProjectionMatrix();cam.updateMatrixWorld();SFX.ear(cam.position,yaw,pitch);me.v.copy(a.v);
  for(let i=0;i<4;i++)if(A[i]&&A[i].on&&i!==view1&&LUX[A[i].kk])luxPaint('foe',A[i].kk,i?c.net?c.fin[2]:0:+S.kglow);
  fx.tick(dt);kfx&&kfx.tick(dt);ju.tick(dt,post.rt.height*.5/Math.tan(cam.fov*D2R/2));GAD.draw(dt,1);if(fires){fires.draw(dt,1);MOL.glow(V,fx.vl)}
  $('#scope').hidden=!scoped;const /* down, you looked through your teammate's eyes: their gun and hands, as it was */q=!view1&&a.fol&&A[3]&&A[3].on&&!A[3].dead?A[3]:a,hands=q.on&&!q.dead&&!scoped,dy=wrap(a.yaw-yaw0);yaw0=a.yaw;motes.tick(dt,cam.position,post.rt.height);
  picture(q,dt,dt===0,hands,1,dt?clamp(-dy/(.022*S.sens*D2R)/dt*.0166,-900,900):0,0);
  if(mk>0)mk-=dt;hurtA=Math.max(0,hurtA-dt*1.6);DOWN.tint(...redOf(a));cross();bar(q);film()}
function cross1(){const x=X.canvas,d=devicePixelRatio;X.clearRect(0,0,x.width,x.height);const a=A[view1];if(!c||!a||!a.on||a.dead)return;if(!a.zoom&&(a.kn||!a.G.scope))drawX(X,x.width/2,x.height/2,d,0,innerHeight,S,S.cc);hitMark(Math.floor(x.width/2),Math.floor(x.height/2),d)}
function bar(a){const h=a.dead?0:Math.max(0,Math.ceil(a.hp)),ar=Math.round(a.ar);put('#hpn',h);$('#hpb').style.width=h+'%';$('#hp').className=h<=35?'low':'';put('#arn',ar);$('#ar').hidden=!c.arm||c.net&&!!view1;put('#amn',a.kn||a.relT>0||c.net&&view1?'':a.mags[0]);put('#amt',a.kn===2?GAD.name(a):a.kn?KNAME[a.kk]:a.relT>0?'Reloading':a.G.n);
  const s=$('#reps');if(document.activeElement!==s||play)s.value=Math.round((pt-c.s)/(c.e-c.s)*1000);const f=t=>Math.max(0,t).toFixed(1),q=f(pt-c.s)+' of '+f(c.e-c.s)+' s';if(q!==shown){shown=q;$('#repc').textContent=q;s.setAttribute('aria-valuetext',q)}
  const r=ask.foe&&!ask.me&&G.on&&G.st==='end'?net.foe+' wants a rematch. Close the clip to answer.':'';if(r&&$('#repn').textContent!==r&&!vid)$('#repn').textContent=r}
// one that came in a link may hold anything: it must not be able to stop the game
function run2(dt){if(!guest)return run3(dt);try{run3(dt)}catch(e){console.warn('clip:',e);broke()}}
function run3(dt){if(want!==null){const t=want;want=null;seek(t);dt=0}let d=play?dt*sp:0,over=false;if(d&&pt+d>=c.e){d=Math.max(0,c.e-pt);over=true}if(d>0)step(d);draw(d);if(over){play=false;if(vid)vid.end(true);stopSound();btns()}}

/* ---------- the page around it ---------- */
const word=()=>view1?(c.names[view1-1]||'Opponent')+"'s view":c.sh?(c.by||'Player')+"'s view":'Your view';
function btns(){$('#rept').textContent=c.ti;$('#repp').textContent=play?'Pause':(want??pt)>=c.e-.01?'Play again':'Play';$('#repv').textContent=word();$('#repx').textContent='Speed '+['1','½','¼'][SPEED.indexOf(sp)];const L=c.sh?[c]:list(),i=L.indexOf(c);$('#repb').disabled=i<=0||!!vid;$('#repf').disabled=i>=L.length-1||!!vid;$('#repb').hidden=$('#repf').hidden=L.length<2;for(const q of['#reps','#repp','#repv','#repx'])$(q).disabled=!!vid;$('#repw').textContent=vid?'Cancel':'Save video';$('#repw').hidden=!canFilm()}
function ui(){const n=list().length,a=$('#repe'),b=$('#repm');a.hidden=b.hidden=!n;a.textContent=clips.length?n>1?'Watch clips ('+n+')':'Watch your clip':'Watch last round';b.textContent='Clips ('+n+')'}
const chOf=i=>CHAR.of(c&&c.ch?c.ch[i]:0);
function paintFin(){if(B[0]){B[0].gu=view1?'foe':'me';B[0].gk=null;B[0].col.value.set(view1?S.enemy:'#35dbff')}const f=c.fin,v=view1?[f[2],f[3],f[0],f[1],f[5],f[4]]:f;FINU.kme.value=v[0];FINU.gme.value=v[1];FINU.kfoe.value=v[2];FINU.gfoe.value=v[3];Fan.owners.me.value=v[4]||0;Fan.owners.foe.value=v[5]||0}
function load(n){c=n;ask1('');view1=0;const L=c.map%100,rg=c.map>=100;if(G.mapK!==c.map)loadMap(L,rg);
  for(let i=0;i<4;i++){let any=false;for(let j=0;j<c.n&&!any;j++)any=!!has(j,i);if(!any){if(A[i])A[i].on=false;if(B[i]){B[i].root.visible=false;B[i].fall=null}if(!i||A[i])continue}
    if(!A[i])A[i]=new Actor();if(any&&!B[i]){B[i]=new Soldier();W.scene.add(B[i].root)}if(!B[i])continue;A[i].kcn=-1;A[i].ktr=i?c.ktr[i-1]??-1:-1;B[i].col.value.set(c.team&&i===3?'#35dbff':S.enemy);/* a clip from before characters has none: everybody is the soldier */B[i].wear(chOf(i))}
  foe=A[1]||A[0];foeS=B[1]||B[0];paintFin();shown='';want=c.s;play=true;air(true);$('#repn').textContent='';btns()}
const live=()=>G.on&&G.st!=='end';
function open(){const L=guest?[guest]:list();if(!L.length||on||live()||!V)return;SFX.init();if(!$('#kit').hidden)kit(false);
  old={foe,foeS,who:SFX.who,map:G.mapK,burst:fires&&fires.onBurst,fin:[FINU.kme.value,FINU.gme.value,FINU.kfoe.value,FINU.gfoe.value,Fan.owners.foe.value],hid:[...new Set([foeS,...DM.all.map(q=>q.s),...DOWN.body?[DOWN.body]:[]])].map(s=>[s,s.root.visible]),v:me.v.clone()};
  for(const[s]of old.hid)s.root.visible=false;if(fires)fires.onBurst=null;TRL.off();on=true;sp=1;document.body.classList.add('rep');$('#rep').hidden=false;$('#repk').textContent=guest?'Play the game':'Close';load(last&&L.includes(last)?last:L[L.length-1]);$('#repp').focus()}
// a clip from a link. It waits for a press: a page may not make a sound before that
function show(x){if(on||live())return false;if(!hooked)hook();guest=x;/* somebody who has not played yet has no match rules, and a decoy asks for them */rules=G.cfg;G.cfg={...cfg(),ar:x.arm?1:0};try{open();if(!on)return false;play=false;$('#repg').hidden=false;want=null;seek(c.s);btns();return true}catch(e){console.warn('clip:',e);broke();return false}}
const broke=()=>{quiet=false;close();CLIP.fail()};
// g: a new match is about to clear everything anyway
function close(g){if(!on)return;if(vid)vid.end(false);stopSound();on=false;play=false;want=null;air(true);
  fires&&fires.wipe();GAD.wipe();fx.wipe();fx.calm();ju.wipe();kfx&&kfx.wipe();Crowd.reset();$('#feed').replaceChildren();TRL.off();for(const s of B)if(s){s.root.visible=false;s.fall=null}for(const a of A)if(a)a.on=false;
  foe=old.foe;foeS=old.foeS;SFX.who=old.who;for(const[s,v]of old.hid)s.root.visible=v;if(fires)fires.onBurst=old.burst;[FINU.kme.value,FINU.gme.value,FINU.kfoe.value,FINU.gfoe.value,Fan.owners.foe.value]=old.fin;me.v.copy(old.v);if(G.mapK!==old.map)loadMap(old.map%100,old.map>=100);old=c=null;
  mk=hurtA=0;V.name=null;V.held=V.lookHold=false;$('#scope').hidden=true;DOWN.tint(0,0);for(const k in T)delete T[k];/* what the health and ammo last showed is not true any more */document.body.classList.remove('rep');$('#rep').hidden=true;X.clearRect(0,0,X.canvas.width,X.canvas.height);
  if(!g){if(G.on)$('#repe').focus();else{stage();(guest?$('#now').offsetParent?$('#now'):$('#replay'):$('#repm')).focus()}}if(guest){guest=null;G.cfg=rules;CLIP.gone()}$('#repg').hidden=true;ui()}
const next1=d=>{const L=list(),n=L[L.indexOf(c)+d];if(n&&!vid)load(n)};
const toggle=()=>{if(vid)return;$('#repg').hidden=true;if(!play&&pt>=c.e-.01)want=c.s;play=!play;air(play);btns()};
const who1=()=>{if(vid)return;const L=[0,1,2,3].filter(i=>A[i]&&B[i]&&[0,c.n>>1,c.n-1].some(j=>has(j,i)));view1=L[(L.indexOf(view1)+1)%L.length];paintFin();want=pt>=c.e-.01?c.s:pt;if(!play&&pt>=c.e-.01){play=true;air(true)}btns()};
const slower=()=>{if(vid)return;sp=SPEED[(SPEED.indexOf(sp)+1)%3];btns()};
const jump=d=>{if(vid)return;want=clamp((want??pt)+d,c.s,c.e);btns()};

/* ---------- a link ---------- */
// the box with the link, for when the browser would not copy it
const ask1=t=>{const e=$('#repu');e.hidden=!t;e.value=t};
async function copyLink(){if(vid)return;const x=c,note=t=>{if(c===x)$('#repn').textContent=t};let u;try{u=await CLIP.link(x)}catch(e){console.warn('clip link:',e);note('This clip does not fit in a link. Save it as a video instead.');return}
  if(MOB&&navigator.share)try{await navigator.share({title:'1V1 clip',url:u});note('Link handed to the app you picked.');return}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(u);note('Link copied. Anyone who opens it can watch this clip.'+(u.length>2000?' It is a long link: if a chat refuses it or cuts it off, send a video there.':''))}catch(e){if(c!==x)return;ask1(u);$('#repu').select();note('Copy the link from the box.')}}

/* ---------- filming ---------- */
const TYPES=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'],kind=()=>typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream?'':TYPES.find(t=>MediaRecorder.isTypeSupported(t))||'',canFilm=()=>!!kind();
const redOf=a=>a.dead&&!a.fol?DOWN.red(pt-dieT[view1]):[hurtA*.8,0];
function film(){if(!vid)return;const{x,w,h}=vid;x.drawImage($('#c'),0,0,w,h);const a=A[view1];
  if(!$('#scope').hidden){const r=Math.min(w,h)*.457;x.fillStyle='#050706';x.beginPath();x.rect(0,0,w,h);x.arc(w/2,h/2,r,0,TAU,true);x.fill();x.fillRect(w/2-1,0,2,h);x.fillRect(0,h/2-1,w,2)}
  const[o,o2]=redOf(a);if(o2>.01){x.fillStyle='rgba(84,12,6,'+o2+')';x.fillRect(0,0,w,h)}if(o>.02){const g=x.createRadialGradient(w/2,h/2,h*.45,w/2,h/2,w*.72);g.addColorStop(0,'rgba(161,20,5,0)');g.addColorStop(1,'rgba(161,20,5,'+o+')');x.fillStyle=g;x.fillRect(0,0,w,h)}
  x.drawImage($('#x'),0,0,w,h)}
function saveVideo(){if(vid){vid.end(false);return}const m=kind();if(!m)return;const k=document.createElement('canvas'),q=$('#c');k.width=Math.min(1280,q.width)&~1;k.height=Math.round(k.width*q.height/q.width)&~1;let st,r,tail=null;const parts=[],note=t=>$('#repn').textContent=t;
  const x=k.getContext('2d');try{st=k.captureStream(60);if(SFX.c&&SFX.mv){tail=SFX.c.createMediaStreamDestination();SFX.mv.connect(tail);for(const t of tail.stream.getAudioTracks())st.addTrack(t)}r=new MediaRecorder(st,{mimeType:m,videoBitsPerSecond:12e6})}catch(e){if(tail)SFX.mv.disconnect(tail);note('This browser could not make the video.');return}
  const name=c.ti.replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/ /g,'-').slice(0,60)||'clip';let good=false,shut=false;
  const done=()=>{if(shut)return;shut=true;if(tail)SFX.mv.disconnect(tail);for(const t of st.getTracks())t.stop();if(!good||!parts.length)return;const u=URL.createObjectURL(new Blob(parts,{type:m.split(';')[0]})),l=document.createElement('a');l.href=u;l.download='1v1-'+name+(m.includes('mp4')?'.mp4':'.webm');document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);note('Video saved to your downloads.')};
  r.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};r.onstop=done;r.onerror=()=>{if(vid)vid.end(false);note('The video stopped halfway. Try again.')};
  vid={x,w:k.width,h:k.height,end(ok){vid=null;good=ok;note(ok?'Finishing the video':'Video cancelled.');if(r.state!=='inactive')r.stop();else done();if(on)btns()}};
  /* the recorder needs a moment to get going: the first picture stands still until it does */want=c.s;play=false;air(true);let gone=false;const go=()=>{if(gone||!vid||shut)return;gone=true;setTimeout(()=>{if(vid){play=true;btns()}},250)};r.onstart=go;setTimeout(go,2500);r.start(250);note('Filming. Keep this tab open until the clip ends.');btns()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&vid){vid.end(false);$('#repn').textContent='Video cancelled, because the tab was hidden. Try again.'}});

/* ---------- buttons and keys ---------- */
const wire=()=>{$('#repe').onclick=$('#repm').onclick=open;const b=(q,f)=>$(q).onclick=e=>{f();/* after a click Space plays and pauses again */if(on&&e.detail)$('#repp').focus()};b('#repp',toggle);b('#repv',who1);b('#repx',slower);b('#repb',()=>next1(-1));b('#repf',()=>next1(1));b('#repw',saveVideo);b('#repl',copyLink);b('#repg',toggle);$('#repl').hidden=!CLIP.can;b('#repk',()=>close());$('#reps').oninput=e=>{want=c.s+(c.e-c.s)*e.target.value/1000;btns()};ui()};
addEventListener('keydown',e=>{
  if(on){e.stopImmediatePropagation();const k=e.code;if(k==='F5'&&!e.ctrlKey){e.preventDefault();return}if(e.ctrlKey||e.metaKey||e.altKey||k==='Tab'||e.target.id==='repu'&&k!=='Escape')return;const btn=e.target.closest&&e.target.closest('button');
    if((k==='Space'||k==='Enter')&&btn)return;const f={Space:toggle,ArrowLeft:()=>jump(-1),ArrowRight:()=>jump(1),KeyV:who1,KeyS:slower,Escape:()=>close(),PageUp:()=>next1(-1),PageDown:()=>next1(1)}[k];if(f){e.preventDefault();if(!e.repeat||k.startsWith('Arrow'))f()}return}
  // the mouse is free (paused, or on the result page): the key still saves, and the page does not reload
  if(!V||!G.on||locked&&G.st!=='end'||e.ctrlKey||e.metaKey||e.altKey||!$('#bset').hidden||BIND.of(e.code)!=='clip'||e.target.closest&&e.target.closest('input'))return;e.preventDefault();if(!e.repeat)save1()},true);
wire();
return{ch:chOf,get on(){return on},get can(){return armed&&!!(pend?!pend.keep:last&&!last.kept)},clock(dt){if(armed)TM+=dt},rec,cross:cross1,pick:pick1,run:run2,save:save1,open,show,close,
  begin(){close(true);if(!hooked)hook();if(last&&!last.kept)last=null;pend=seg=null;prev=cnt='';pr=-1;wish=dead0=false;ev=[];fn=0;lastT=-9;last=null;armed=true;ui()},
  halt(){close(true);if(armed)settle();armed=false;ui()},
  // your own body falls in a clip as it did in the match
  died(d,part,pow,s){const n=seedN++,e=log('D','die',[d,part,pow],{s:n});forced=n;try{s.die(me.v,d,part,pow)}finally{forced=0}if(e)lay(s.fall,e.f=snap(s.fall))},
  get list(){return list()},get state(){return{t:pt,play,speed:sp,view:view1,clip:c,filming:!!vid,A,B}}}})();
