// Deathmatch: you and three computer players, everyone against everyone, back in the fight a moment after dying.
// The rest of the game knows one opponent (foe, foeS, bot in main.js). DM.use points those at one of the three, DM.each does something for all of them in turn.
const DM={on:false,ffa:false,all:[],cur:null,killer:null,TIME:300,HEAL:40,NAMES:['Kane','Rio','Ash'],k:0,d:0,rt:0,safe:0,life:0,
  use(q){const c=this.cur;if(c===q)return;if(c){c.gap=seenGap;c.seen=RD.seen;c.first=RD.first;c.step=stepF}this.cur=q;foe=q.a;foeS=q.s;bot=q.bot;seenGap=q.gap;RD.seen=q.seen;RD.first=q.first;stepF=q.step;SFX.who=q.who},
  each(f){if(!this.on)return f();const keep=this.cur;for(const q of this.all){if(!q.name)continue;this.use(q);f(q)}this.use(keep)},
  ally(q){return this.team&&q===this.all[2]},
  enemies(){return this.team?this.all.slice(0,2):this.all},
  models(){if(!this.all.length)this.all=this.NAMES.map((name,i)=>({name,i,a:i?new Actor():foe,s:i?new Soldier():foeS,who:[1,3,4][i]}));},
  start(cfg){const M=MAPS[G.mapI];this.models();
    for(const q of this.all){q.name=this.NAMES[q.i];q.s.wear(BOTS.ch[q.i]);if(!q.s.root.parent)W.scene.add(q.s.root);q.s.root.visible=true;q.s.col.value.set(S.enemy);q.bot=new Bot(q.a,+cfg.level,M);/* less waiting in corners than in a duel */q.bot.mood.hold*=.35;q.bot.onReload=()=>SFX.reload(q.a.g,q.a.p);Object.assign(q,{k:0,d:0,gap:1,seen:0,first:0,step:0,rt:0,tg:null,tT:0})}
    this.on=true;this.cur=this.killer=null;this.k=this.d=this.life=0;this.safe=0;this.use(this.all[0]);document.body.classList.add('dm')},
  off(){if(!this.on)return;for(const q of this.all)SFX.hush(q.who);this.use(this.all[0]);for(const mesh of this.all[2]?.shade||[])mesh.visible=false;this.team=this.ffa=this.on=false;this.cur=null;this.all[0].s.root.visible=true;SFX.who=1;for(const q of this.all.slice(1))q.s.root.visible=false;document.body.classList.remove('dm')},
  // after round() has cleared the arena: everybody to a place of their own
  begin(){for(const q of this.all)q.a.dead=true;me.dead=true;this.mine();this.safe=0;for(const q of this.all)this.back(q);const t=$('#tip').textContent;if(t)tipFor(t);this.board();
    banner('Deathmatch','Everyone for themselves. First to '+G.cfg.dk+' kills. A kill heals you and fills your magazine.'+(+G.cfg.hs?' Headshots only, but knives still count.':''))},
  living(but){return[me,...this.all.filter(q=>q.name).map(q=>q.a)].filter(a=>a!==but&&!a.dead)},
  // out of everybody's sight first, then as far from them as possible
  spot(who){const g=field(MAPS[G.mapI]).g,L=this.living(who),e=new V3(),y=new V3();const M=MAPS[G.mapI],far=Math.max(14,M.W*.65);let b=M.spawn,bs=-1e9;for(let n=0;n<200;n++){const i=Math.floor(Math.random()*g.f.length);if(g.f[i])continue;const[x,z]=g.at(i),h=g.y[i];if(fires&&fires.near(x,z,2.5))continue;let s=far,see=0;for(const a of L){s=Math.min(s,Math.hypot(a.p.x-x,a.p.z-z));if(clear(a.eye(y),e.set(x,h+1.65,z))||clear(y,e.set(x,h+1,z))||clear(y,e.set(x,h+.4,z)))/* worse if they are looking that way */see+=Math.abs(wrap(Math.atan2(a.p.x-x,a.p.z-z)-a.yaw))<1.15?2:1}if(s<4)see++;s+=Math.random()*2-see*20;if(s>bs){bs=s;b=[x,z]}if(n>50&&bs>8)break}return b},
  place(a,lo,at){const[x,z]=at||this.spot(a);a.spawn(lo,x,z,Math.atan2(x,z));a.ar=armor()?100:0;a.hat=false},
  mine(at){const left=me.nade;this.place(me,loadout(2*this.life++,S.prim,S.sec),at);this.safe=1.2;this.killer=null;me.in.jump=0;if(+S.ch)K.c=0;buf=buf2=0;rel=null;kHit=null;combo=0;stepM=0;hurtA=dirA=0;G.ks=0;RD.shots=RD.hits=RD.took=RD.dealt=0;V.held=false;V.show(me.g);if(this.ffa)net.tx({k:'up',p:[me.p.x,me.p.z,me.yaw]});GAD.again(left)},
  back(q){const left=q.a.nade,R=l=>{l=Late.some(l);return l[Math.floor(Math.random()*l.length)]},any=()=>loadout(2*Math.floor(Math.random()*999),R(PRIM),R(SEC));let lo=any();/* with a random gun for everybody: one that is here */for(let i=0;i<20&&!lo.every(k=>!k||Late.fit(k));i++)lo=any();this.place(q.a,lo);if(G.cfg.mode==='snipe')q.a.give([R(['awp','scout']),q.a.lo[1]]);GAD.arm(q.a,left);/* effect knives share one colour, so only one of the three may carry one */q.a.kk=R(q.i?KID.filter(k=>!LUX[k]):KID);if(LUX[q.a.kk])luxPaint('foe',q.a.kk,0);q.s.col.value.set(S.enemy);q.a.kcn=q.a.ktr=-1;q.s.revive();q.s.helmet(armor());q.s.walk(q.a,.016);q.bot.reset(1);this.forget(q.bot);q.tg=null;q.tT=0;q.gap=1;if(q===this.cur)seenGap=1},
  // it has no idea where anybody is: every place is as likely as the next
  forget(b){b.see=false;b.seen=b.lost=0;b.aimAt=undefined;b.last=null;b.pl=null;b.path=[];b.ang=-1;for(let k=0;k<b.F.n;k++)b.b[k]=Math.random();let s=0;for(const v of b.b)s+=v;for(let k=0;k<b.F.n;k++)b.b[k]/=s;b.top()},
  heal(a){a.hp=Math.min(100,a.hp+this.HEAL);if(armor())a.ar=Math.min(100,a.ar+this.HEAL);if(a.relT<=0&&a.gi!==undefined)a.mags[a.gi]=a.G.mag},
  tick(dt){if(G.st!=='live')return;if(this.ffa)return Party.tick(dt);if(this.safe>0)this.safe-=dt;if(me.dead&&(this.rt-=dt)<=0)this.mine();for(const q of this.all)if(q.a.dead&&(q.rt-=dt)<=0)this.back(q)},
  // who this one is after: whoever it can see, and it stays with them while it can
  target(q,dt){q.bot.age=Math.min(q.bot.age,30);/* the hurry at the end of a duel round is not for here */if((q.tT-=dt)>0&&q.tg&&!q.tg.dead)return q.tg;q.tT=.12;const a=q.a,e=a.eye(),h=new V3();let best=null,bd=1e9,near=null,nd=1e9;
    for(const t of this.living(a)){const d=Math.hypot(t.p.x-a.p.x,t.p.z-a.p.z);if(d<nd){nd=d;near=t}if(Math.abs(wrap(Math.atan2(a.p.x-t.p.x,a.p.z-t.p.z)-a.yaw))>1.15)continue;if(!clear(e,h.set(t.p.x,t.p.y+lerp(1.7,1.24,t.cr),t.p.z))&&!clear(e,h.set(t.p.x,t.p.y+lerp(1.25,.85,t.cr),t.p.z)))continue;const w=d*(t===q.tg?.6:1);if(w<bd){bd=w;best=t}}
    // somebody new: it has to react all over again
    const n=best||(q.tg&&!q.tg.dead?q.tg:near)||q.tg||me;if(n!==q.tg){const old=q.tg;q.tg=n;const b=q.bot;if(best){b.see=false;b.seen=b.lost=0;b.aimAt=undefined}else if(old)this.forget(b)}return n},
  // one of the three fires: the nearest body in the way takes it, yours or anybody's
  shoot(){const s=this.cur,a=s.a;if(!a.canFire())return;const zm=+a.zoom,d=a.shoot(),o=a.eye(),wd=cast(o,d,200),wb=hitInfo.b,ax=hitInfo.ax,sg=hitInfo.s;let h=null,v=null;
    for(const t of this.living(a)){const r=rayCaps(o,d,plainCaps(t),h?h.t:wd);if(r){h=r;v=t}}
    const dc=GAD.hitDecoy(GAD.own(a),o,d,h?h.t:wd);if(dc)h=null;const end=o.clone().addScaledVector(d,dc||(h?h.t:wd));foeShot(end,!h&&!dc&&wb,ax,sg);if(dc)GAD.popped(GAD.hitO,a);for(const q of this.all)if(q!==s&&!q.a.dead)q.bot.hear(a.p,q.a===v);
    if(!h||G.st!=='live'||v===me&&this.safe>0)return;const hm=h.part==='head'&&v.ar>0,dm=+G.cfg.hs?(h.part==='head'?100:0):wear(v,rawDmg(a.g,h.part,h.t),a.G.arm,h.part);if(!dm)return;if(v===me){hurtMe(dm,d,h.part,a.g,zm===0);return}this.take(v,dm,d,end,h.part,a.g,GUNS[a.g].c==='sniper'&&!zm,hm)},
  // one of the three hits another, with a bullet or a knife. g: with what, end: where, hm: on the helmet
  take(v,dm,d,end,part,g,ns,hm=false){const s=this.cur,q=this.all.find(q=>q.a===v);v.hp-=dm;v.tag=Math.min(1,v.tag+.5);q.s.flinch(part,d);ju.blood(end,d,part==='head'?1:0,dm,hm);if(hm)ju.sparks(end,d);if(v.hp<=0)ju.blood(end,d,2,dm,hm);if(v.hp>0){if(!GUNS[g])q.bot.hear(s.a.p,true);return}
    v.dead=true;SFX.hush(q.who);q.s.die(v.v,d,part,PUSH[g]||1);ju.feed(s.name,g,q.name,part==='head',0,'',ns);this.fell(q);s.k++;this.heal(s.a);this.board()},
  fell(q){q.d++;q.rt=1.4+Math.random()*1.2},
  // called by finish(): 0 you got the one in foe, 1 you died
  score(w){GAD.earn(w);if(w===0){this.fell(this.cur);this.k++;if(!me.dead)this.heal(me);RD.shots=RD.hits=0}
    else{this.d++;this.rt=1.7;const own=RD.by==='self';this.killer=own?null:this.cur;if(!own){this.cur.k++;this.heal(this.cur.a)}rel=null;kHit=null;trig=trig2=false;tipFor(own?'You blew yourself up.':this.cur.name+' got you with the '+(RD.by==='boom'?'RPG':RD.by==='knife'||RD.by==='back'?KNAME[this.cur.a.kk]:this.cur.a.G.n)+'.')}this.board()},
  rank(){return[{name:'You',k:this.k,d:this.d,me:1},...this.all.filter(q=>q.name)].sort((a,b)=>b.k-a.k||a.d-b.d)},
  board(){const r=this.rank(),o=r.find(q=>!q.me);if(!o)return;G.sc=[this.k,o.k];put('#n1',o.name);$('#lead').replaceChildren(...r.map(q=>{const l=document.createElement('li'),b=document.createElement('b');l.textContent=q.name;b.textContent=q.k;l.append(b);if(q.me)l.className='me';return l}));if(G.st==='live'&&r[0].k>=+G.cfg.dk)this.ffa?Party.end():this.end()},
  title(){const L=this.all.filter(q=>q.name),i=L.filter(q=>q.k>this.k||q.k===this.k&&q.d<this.d).length;return i?'You came '+(i===L.length?'last':['','second','third'][i]):L.some(q=>q.k===this.k&&q.d===this.d)?'You tied for first':'You won the '+(this.ffa?'free for all':'deathmatch')},
  // said on the scoreboard when kills alone did not settle your place
  tie(){return this.all.some(q=>q.name&&q.k===this.k&&q.d!==this.d)?' With equal kills, fewer deaths wins.':''},
  end(){buy(0);G.st='over';G.lap=true;G.t=4.5;const r=this.rank();tipN++;$('#tip').textContent=MOB?'':'Enter for the scoreboard';banner(this.title(),r.map(q=>q.name+' '+q.k).join(', '))},
  // your bullet or blade is about to land: point foe at the living one nearest along it
  aim(o,d,max){let b=null,t=max;for(const q of this.enemies())if(!q.a.dead){const h=rayCaps(o,d,q.s.caps,t);if(h){t=h.t;b=q}}if(b)this.use(b);else if(this.ally(this.cur))this.use(this.all[0])},
  // the living one closest to your crosshair, for the aim help on phones
  look(){let b=null,m=9;const d=me.dir(),v=new V3();for(const q of this.enemies())if(!q.a.dead&&q.s.headAt){const a=v.copy(q.s.headAt).sub(view).normalize().angleTo(d);if(a<m&&clear(view,q.s.headAt)){m=a;b=q}}if(b)this.use(b);else if(this.ally(this.cur))this.use(this.all[0])}};
// Slots 0/1 play against 2/3. Reuse the three character models and hit tests
// from deathmatch, with independent movement buffers instead of bot controls.
const Teams={
  start(){
    const {id,names}=net.room,other=(id^2)&2;
    // Keep the first model on a real rival even if a guest left seat 2.
    const ids=names[other]?[other,other+1,id^1]:[other+1,other,id^1];
    DM.models();DM.on=DM.team=true;DM.safe=0;DM.cur=null;
    DM.all.forEach((q,i)=>{
      q.id=ids[i];q.name=names[q.id];q.remote=new Remote();
      q.gap=1;q.seen=q.first=q.step=0;q.bot=null;Teams.dress(q);q.s.root.visible=!!q.name;if(!q.name){q.a.dead=true;return}if(!q.s.root.parent)W.scene.add(q.s.root);
    });
    // Reuse the teammate's animated skeleton. Only draw fragments behind cover.
    const mate=DM.all[2];
    if(mate.name&&mate.s.g){this.ghost(mate);mate.s.onWear=()=>{if(DM.team)this.ghost(mate)}}
    DM.use(DM.all[0]);
    $('#n0').textContent='Your team';$('#n1').textContent='Rivals';
  },
  // the teammate's blue shape behind cover. It is made again when their body changes. Hair and glass are left out: their cards would show as blue squares
  ghost(mate){
    const s=mate.s;if(mate.shadeG===s.g)return;mate.shadeG=s.g;
    const skin=[],see=Kit.bodies[s.ch].see,blue=this.blue||(this.blue=new THREE.MeshBasicMaterial({color:0x35dbff,depthFunc:THREE.GreaterDepth,
        depthWrite:false,transparent:true,opacity:.48,fog:false,polygonOffset:true,polygonOffsetUnits:-4}));
    s.g.traverse(o=>{if(o.isSkinnedMesh&&!see[o.userData.part])skin.push(o)});
    mate.shade=skin.map(o=>{
      const copy=new THREE.SkinnedMesh(o.geometry,blue);
      copy.bind(o.skeleton,o.bindMatrix);copy.frustumCulled=false;
      o.add(copy);return copy;
    });
  },
  // who in the room is which character. Everybody says theirs with each position they send (TeamRoom.tx), so it also gets through a host on an older page.
  // It is remembered per seat and name, so the next match starts with the right bodies. Nothing heard yet, or an older page: the soldier
  seen(q,m){(net.room.ch=net.room.ch||[])[q.id]={n:q.name,c:m.c};q.s.wear(CHAR.of(m.c))},
  dress(q){const r=net.room.ch&&net.room.ch[q.id];q.s.wear(q.name&&r&&r.n===q.name?CHAR.of(r.c):'soldier')},
  round(){
    const {id}=net.room,[x,z]=MAPS[G.mapI].spawn;
    DM.killer=null;
    function place(a,i){
      const s=(i<2?1:-1)*(G.r%2?-1:1);
      a.spawn(loadout(G.r,S.prim,S.sec),s*(i%2?-x:x),s*z,s>0?0:Math.PI);
      a.ar=armor()?100:0;a.hpSeen=100;a.nade=0;
    }
    place(me,id);V.show(me.g);
    DM.each(q=>{
      q.remote.clear();place(q.a,q.id);q.s.revive();q.s.helmet(armor());
      q.s.col.value.set(DM.ally(q)?'#35dbff':S.enemy);q.s.walk(q.a,.016);
      seenGap=1;RD.seen=RD.first=stepF=0;
    });
    this.status();
    const [a,b,m]=DM.all;
    banner((m.name?2:1)+'v'+(b.name?2:1)+' · First to '+G.cfg.to,
      m.name?m.name+' is your teammate in blue.':'You’re solo. Take out both rivals.');
  },
  status(){
    const [a,b,m]=DM.all;
    const left=[a,b].filter(q=>!q.a.dead).length;
    $('#tip').textContent=(!m.name?'Solo':m.a.dead?m.name+' is out':'With '+m.name)+' · '+left+(left===1?' rival left':' rivals left');
  },
  receive(from,m){
    if(!net.room||!m||from===net.room.id)return;
    if(from===0&&m.k==='go'&&!net.isHost){net.on.msg(m);return}
    if(Late.hold(m,()=>this.receive(from,m)))return;
    if(G.on&&DM.ffa)return Party.receive(from,m);
    if(!G.on||!DM.team)return;
    if(from===0&&m.k==='round'&&!net.isHost){net.on.msg(m);return}
    if(m.r!==G.r)return;
    if(from===0&&m.k==='end'&&!net.isHost&&Array.isArray(m.sc)){
      const flip=net.room.id>=2;
      G.sc=flip?[m.sc[1],m.sc[0]]:m.sc.slice();
      over(m.w===2?2:flip?1-m.w:m.w,m.why);return
    }
    const q=DM.all.find(q=>q.id===from);if(!q)return;
    if(m.k==='s'){this.seen(q,m);if(q.remote.push(m.d))q.a.hpSeen=clamp(m.d[10],0,100);return}
    const keep=DM.cur;DM.use(q);
    try{
      if(m.k==='dead'&&!foe.dead&&G.st==='live'&&Array.isArray(m.v)&&m.v.length===3&&m.v.every(Number.isFinite)){
        const d=new V3(...m.v),part=okP(m);BOARD.seat(m.by,q.id);
        if(m.by===net.room.id)foeDies(d,part);
        else{
          foe.dead=true;SFX.hush(q.who);foeS.die(foe.v,d,part,1);
          ju.feed(net.room.names[m.by]||'Player',okG(m.g),q.name,part==='head',0);
        }
        this.status();this.judge();
      }else if(m.k==='h'&&m.to===net.room.id&&!DM.ally(q)&&!DM.safe)net.on.msg(m);
      else if(['f','kn','rl','gd'].includes(m.k))net.on.msg(m);
    }finally{DM.use(keep)}
  },
  died(d,part,g){
    DM.killer=DM.cur;
    BOARD.seat(DM.cur.id,net.room.id);net.tx({k:'dead',by:DM.cur.id,v:d.toArray(),p:part,g});
    this.status();this.judge();
  },
  judge(){
    if(!net.isHost||G.jt)return;
    G.jt=setTimeout(()=>{
      G.jt=0;if(!DM.team||G.st!=='live')return;
      const [a,b,m]=DM.all,us=me.dead&&m.a.dead,them=a.a.dead&&b.a.dead;
      if(us||them)this.end(us&&them?2:us?1:0);
    },180);
  },
  timeout(){
    if(!net.isHost||G.jt)return;
    const [a,b,m]=DM.all,h=q=>q.a.dead?0:q.a.hpSeen;
    const diff=me.hp+h(m)-h(a)-h(b);this.end(diff===0?2:diff>0?0:1,'time');
  },
  end(w,why){
    if(w!==2)G.sc[w]++;
    net.tx({k:'end',w,sc:G.sc,why});over(w,why);
  }
};
