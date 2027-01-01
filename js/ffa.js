// Free for all with friends: two to four players in one room, everyone against everyone, back in the fight a moment after dying.
// The rules and the score list are deathmatch's (dm.js), the connection is the room's (TeamRoom in net.js).
// Every browser decides its own deaths and picks its own way back in. Everyone counts the same deaths; only the host ends the match, and its count is final.
const Party={
  START:1.7,
  start(){
    const {id,names}=net.room,ids=[0,1,2,3].filter(i=>i!==id).sort((a,b)=>!names[a]-!names[b]);
    DM.models();DM.on=DM.ffa=true;DM.cur=DM.killer=null;
    DM.k=DM.d=DM.life=0;DM.rt=0;DM.safe=0;this.clockT=0;
    DM.all.forEach((q,i)=>{
      Object.assign(q,{id:ids[i],name:names[ids[i]],remote:new Remote(),bot:null,k:0,d:0,gap:1,seen:0,first:0,step:0,rt:0});
      if(!q.s.root.parent)W.scene.add(q.s.root);Teams.dress(q);
      this.hide(q);
    });
    DM.use(DM.all[0]);document.body.classList.add('dm');
  },
  hide(q){q.s.root.visible=!!q.name;if(!q.name){q.a.dead=true;q.s.fall=null;SFX.hush(q.who)}},
  // after round() has cleared the arena. The host deals the places, so nobody starts in sight of somebody else
  begin(){
    for(const q of DM.all)if(q.name)this.up(q,[...MAPS[G.mapI].spawn,0]);
    if(net.isHost){
      const at=[];me.dead=true;for(const q of DM.all)q.a.dead=true;
      for(const [i,a] of [[0,me],...DM.all.filter(q=>q.name).map(q=>[q.id,q.a])]){
        const [x,z]=DM.spot(a);at[i]=[x,z,Math.atan2(x,z)];a.spawn(loadout(0,S.prim,S.sec),...at[i]);
      }
      net.tx({k:'deal',at});this.deal(at);
    }
    DM.board();
    banner('Free for all','Everyone for themselves. First to '+G.cfg.dk+' kills. A kill heals you and fills your magazine.'+(+G.cfg.hs?' Headshots only, but knives still count.':''));
  },
  at(p){const M=MAPS[G.mapI];return Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&Math.abs(p[0])<=M.W/2&&Math.abs(p[1])<=M.L/2},
  deal(at){
    for(const q of DM.all)if(q.name&&this.at(at[q.id]))this.up(q,at[q.id]);
    DM.mine(this.at(at[net.room.id])?at[net.room.id]:null);DM.safe=0;
  },
  // somebody is back in the fight
  up(q,p){
    q.remote.clear();q.a.spawn([S.prim,S.sec],...p);q.a.ar=armor()?100:0;q.a.hpSeen=100;q.a.hat=false;q.a.nade=0;q.a.szT=q.a.blind=0;
    q.s.revive();q.s.helmet(armor());q.s.col.value.set(S.enemy);q.s.walk(q.a,.016);
    q.gap=1;q.step=0;if(q===DM.cur){seenGap=1;stepF=0}
  },
  tick(dt){
    if(DM.safe>0)DM.safe-=dt;
    if(me.dead&&(DM.rt-=dt)<=0)DM.mine();
    if(net.isHost&&(this.clockT-=dt)<=0){this.clockT=3;net.tx({k:'clock',t:G.t})}
  },
  receive(from,m){
    if(m.r!==G.cfg.seed||G.st==='end')return;
    if(from===0&&m.k==='deal'&&Array.isArray(m.at)){this.deal(m.at);return}
    if(from===0&&m.k==='clock'){if(G.st==='live'&&Number.isFinite(m.t)&&Math.abs(m.t-G.t)>1)G.t=clamp(m.t,.1,DM.TIME);return}
    if(from===0&&m.k==='end'&&Array.isArray(m.ks)&&Array.isArray(m.ds)){
      const n=(l,i)=>clamp(l[i]|0,0,999),id=net.room.id;
      DM.k=n(m.ks,id);DM.d=n(m.ds,id);for(const q of DM.all){q.k=n(m.ks,q.id);q.d=n(m.ds,q.id)}
      if(G.st!=='over'){G.st='over';DM.board();DM.end()}return
    }
    const q=DM.all.find(q=>q.id===from&&q.name);if(!q)return;
    if(m.k==='s'){Teams.seen(q,m);if(!q.a.dead&&q.remote.push(m.d)){q.a.hpSeen=clamp(m.d[10],0,100);if(Number.isFinite(m.ar))q.a.ar=clamp(m.ar,0,100)}return}
    if(m.k==='up'){if(this.at(m.p))this.up(q,m.p);return}
    const keep=DM.cur;DM.use(q);
    try{
      if(m.k==='dead')this.fell(q,m);
      else if(m.k==='h'){if(m.to===net.room.id&&!(DM.safe>0)){m.r=G.r;net.on.msg(m)}}
      else if(m.k==='gd'){m.r=G.r;net.on.msg(m)}
      else if(['f','kn','rl'].includes(m.k))net.on.msg(m);
    }finally{DM.use(keep)}
  },
  // also counted while this page is still in its countdown: a page in the background runs late
  fell(q,m){
    if(G.st==='over')return;
    const fin=Array.isArray(m.v)&&m.v.length===3&&m.v.every(Number.isFinite),d=fin?new V3(...m.v):new V3(0,0,1),part=okP(m),mine=m.by===net.room.id;
    if(!q.a.dead){
      if(mine)foeDies(d,part);
      else{
        q.a.dead=true;SFX.hush(q.who);foeS.die(foe.v,d,part,1);
        ju.feed(net.room.names[m.by]||'Player',okG(m.g),q.name,part==='head',0);
      }
    }
    q.d++;
    if(mine){DM.k++;GAD.earn(0);if(!me.dead)DM.heal(me);RD.shots=RD.hits=0}
    else{const by=DM.all.find(o=>o.id===m.by&&o.name&&o!==q);if(by)by.k++}
    DM.board();
  },
  // you died, by the one in foe
  died(d,part,g){
    const q=DM.cur;
    net.tx({k:'dead',by:q.id,v:d.toArray(),p:part,g});
    DM.d++;DM.rt=this.START;GAD.earn(1);DM.killer=q;q.k++;rel=null;kHit=null;trig=trig2=false;
    tipFor(q.name+' got you with the '+(Object.hasOwn(KNAME,g)?KNAME[g]:g==='g_rpg'?'RPG':GUNS[g].n)+'.');DM.board();
  },
  // time is up or somebody has enough kills. Guests wait for the host to say so
  end(){
    if(!net.isHost||G.st!=='live')return;
    const ks=[0,0,0,0],ds=[0,0,0,0];ks[0]=DM.k;ds[0]=DM.d;for(const q of DM.all){ks[q.id]=q.k;ds[q.id]=q.d}
    net.tx({k:'end',ks,ds});DM.end();
  },
  // somebody left while the match runs: the rest play on. The result keeps its names, only the list for the next match changes
  sync(){
    if(!G.on||!DM.ffa)return;
    if(G.st==='end')return teamResult();
    for(const q of DM.all){
      const n=net.room.names[q.id];if(q.name&&!n){const l=q.name;q.name=null;this.hide(q);if(DM.killer===q)DM.killer=null;tipFor(l+' left.')}
      else if(q.name&&n)q.name=n;
    }
    const c=DM.cur;if(!c.name)DM.use(DM.all.find(q=>q.name)||c);DM.board();
  }
};
