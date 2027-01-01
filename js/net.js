// Two browsers talk to each other directly. PeerJS's free public service only introduces them.
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ',PRE='peek-duel-3-';
const cleanName=(n,d)=>String(n||'').replace(/[^\p{L}\p{N} ._'-]/gu,'').trim().slice(0,14)||d;
class Net{
  constructor(on){this.on=on;this.reset()}
  reset(){clearInterval(this.room?.beat);this.room=null;this.peer=this.c=this.fast=null;this.isHost=false;this.code='';this.ok=this.asks=this.gad=this.ballot=false;this.maps=6;this.ping=0;this.duels=[0,0];clearInterval(this.hb)}
  // asks: the other page knows how to ask for a rematch (it says a:1). duels: won by you and by them since you connected
  get live(){return this.ok}
  // how many arenas the oldest page in this match has. One the host picks from further on would leave that player somewhere else without a word
  get arenas(){return this.room?this.room.maps():Math.min(MAPS.length,this.maps)}
  open(id){return new Promise((y,x)=>{const p=new Peer(id,{debug:0}),t=setTimeout(()=>{p.destroy();x(new Error('Could not reach the matching service. Check your internet and try again.'))},12000);const bad=e=>{clearTimeout(t);p.destroy();x(e)};p.once('open',()=>{clearTimeout(t);p.off('error',bad);p.on('error',()=>{});y(p)});p.once('error',bad)})}
  say(e){const t=e&&e.type;return t==='peer-unavailable'?new Error('No duel is waiting with that code. It may be over, or your friend closed the page. Ask them for a new link.'):t?new Error('Could not reach the matching service. Check your internet and try again.'):e}
  async host(name,team=false){this.leave();const me=this.tok={};this.name=name;let p,code;for(let i=0;!p;i++){code=Array.from(crypto.getRandomValues(new Uint8Array(5)),v=>ABC[v%24]).join('');try{p=await this.open(PRE+code)}catch(e){if(this.tok!==me)return null;if(e.type!=='unavailable-id'||i>4)throw this.say(e)}}
    if(this.tok!==me){p.destroy();return null}this.peer=p;this.code=code;this.isHost=true;if(team)this.room=new TeamRoom(this);p.on('disconnected',()=>setTimeout(()=>{if(this.peer===p&&!p.destroyed)p.reconnect()},1500));
    p.on('connection',c=>{c.on('open',()=>{if(this.peer!==p)return c.close();if(c.metadata?.watch===1)return Stands.accept(p,c);if(this.room)return this.room.accept(c);if(this.c&&this.c!==c){c.send({k:'full'});setTimeout(()=>c.close(),500);return}this.c=c;this.wire(c)})});return code}
  async join(code,name){this.leave();const me=this.tok={};this.name=name;let p;try{p=await this.open(undefined)}catch(e){if(this.tok!==me)return;throw this.say(e)}if(this.tok!==me){p.destroy();return}this.peer=p;this.code=code;
    try{await new Promise((y,x)=>{const t=setTimeout(()=>x(new Error('Found the duel but could not connect. A strict office or mobile network can block this. Try another Wi-Fi.')),20000),fin=(f,v)=>{clearTimeout(t);f(v)};p.on('error',e=>fin(x,this.say(e)));const c=p.connect(PRE+code,{serialization:'json',reliable:true});c.on('open',()=>{this.c=c;this.wire(c);this.tx({k:'hi',n:this.name,shortTeam:1,a:1,f:1,g:2,vote:1,m:MAPS.length})});this.yes=()=>fin(y);this.no=m=>fin(x,new Error(m));c.on('close',()=>fin(x,new Error('The duel closed.')))})}
    catch(e){if(this.tok===me)this.leave();throw e}}
  wire(c){c.seen=performance.now();
    // movement goes on its own channel that never waits for a lost packet
    try{const f=this.fast=c.peerConnection.createDataChannel('move',{negotiated:true,id:900,ordered:false,maxRetransmits:0});f.onmessage=e=>{c.seen=performance.now();try{this.on.state(JSON.parse(e.data))}catch(x){}}}catch(e){this.fast=null}
    c.on('data',m=>{c.seen=performance.now();if(!m||typeof m!=='object')return;
      if(this.c!==c)return;
      if(m.k==='seats'&&!this.isHost&&Array.isArray(m.names)&&m.names.length===4&&[1,2,3].includes(m.id)){
        const first=!this.ok;
        if(!this.room){this.room=new TeamRoom(this);clearInterval(this.room.beat)}
        this.room.canMove=[0,1,2,3].includes(m.hostSeat);
        this.room.hostSeat=this.room.canMove?m.hostSeat:0;
        this.room.shortTeam=m.shortTeam===1;this.room.canReady=m.rematch===1;this.ballot=m.vote===1;/* a host from before it says has 15 */this.room.least=m.maps|0||15;
        this.room.id=m.id;this.room.names=m.names.map(n=>n?cleanName(n,'Player'):null);
        this.room.ffa=m.ffa===1;Late.arena(m.map);this.foe=this.room.names[0];this.ok=true;this.yes();this.on.ready(first);Party.sync();return
      }
      if(m.k==='ballots'&&!this.isHost){Votes.sync(m);return}
      if(m.k==='vote'&&this.isHost&&!this.room){Votes.take(1,m);return}
      if(m.k==='lineup'&&this.room&&[0,1,2].includes(m.shift)){
        this.room.shift=m.shift;this.room.readyMask=m.ready&14;
        if(G.st==='end')teamResult();
        return
      }
      if(m.k==='team'&&this.room){Teams.receive(m.from,m.data);return}
      const first=!this.ok;/* both also come again when somebody changes their name */if(m.k==='hi'||m.k==='ok'){this.ballot=m.vote===1;this.asks=m.a===1;/* it knows power-ups */this.gad=m.g>=2;/* how many arenas their page has: one from before the last three doesn't say */this.maps=m.m|0||6}
      if(m.k==='hi'&&this.isHost){this.foe=cleanName(m.n,'Guest');this.ok=true;this.tx({k:'ok',n:this.name,a:1,f:1,g:2,vote:1,m:MAPS.length});this.on.ready(first)}
      else if(m.k==='ok'&&!this.isHost){this.foe=cleanName(m.n,'Host');this.ok=true;this.yes();this.on.ready(first)}
      else if(m.k==='full'){this.no&&this.no(m.on===1?'That match has already started. Ask the host to let you in before the next one.':'That room is full.')}
      else if(m.k==='pi')this.tx({k:'po',t:m.t});else if(m.k==='po'){const r=performance.now()-m.t;this.ping=this.ping?this.ping*.7+r*.3:r}
      else if(m.k==='s')this.on.state(m.d);else if(this.ok)this.on.msg(m)});
    const lost=()=>{if(this.c!==c)return;const was=this.ok,room=this.room;if(!was&&this.isHost){this.c=this.fast=null;clearInterval(this.hb);return}if(!was&&this.no)this.no('The duel closed.');this.leave();if(was)this.on.end(room?'The host left.':'Your opponent left.')};c.on('close',lost);c.on('error',lost);
    this.hb=setInterval(()=>{this.tx({k:'pi',t:performance.now()});if(performance.now()-c.seen>12000)lost()},1000)}
  tx(m){if(this.room&&!['hi','pi','po'].includes(m.k))return this.room.tx(m);try{if(this.c&&this.c.open)this.c.send(m)}catch(e){}}
  state(d){if(this.room)return this.tx({k:"s",d});const f=this.fast;if(f&&f.readyState==='open'){if(f.bufferedAmount<4000)f.send(JSON.stringify(d))}else this.tx({k:'s',d})}
  rename(n){this.name=n;if(this.room&&this.isHost){this.room.names[0]=n;this.room.roster();return}if(this.ok)this.tx({k:this.isHost?'ok':'hi',n,a:1,f:1,g:2,vote:1,m:MAPS.length})}
  // an empty message: a join given up on purpose, nothing to tell the player
  leave(){if(this.isHost)Stands.stop();this.tok=null;const p=this.peer,no=this.no;this.no=null;this.reset();if(p)p.destroy();if(no)no('')}
}
// The other player's movement, drawn a moment behind so it stays smooth. The delay adapts to the connection.
class Remote{
  constructor(){this.clear()}
  clear(){this.b=[];this.off=this.t=undefined;this.jit=20;this.ex=this.cx=this.cy=this.cz=0}
  push(d){if(!Array.isArray(d)||d.length!==13||!d.every(Number.isFinite))return false;const n=performance.now()-d[0],B=this.b;if(this.off===undefined)this.off=n;const late=n-this.off;this.off=Math.min(n,this.off+.25);this.jit+=(Math.min(120,Math.max(0,late))*1.6-this.jit)*.05;if(B.length&&d[0]<=B[B.length-1][0])return false;B.push(d);if(B.length>60)B.shift();return true}
  apply(a){const B=this.b;if(!B.length)return;const w=performance.now(),T=w-this.off-clamp(18+this.jit,26,140),dt=clamp(w-(this.w||w),0,100);
    // the picture runs a touch faster or slower to stay in step with the line, so a change of delay never shows as a jump
    this.w=w;if(this.t===undefined||Math.abs(T-this.t-dt)>250)this.t=T;else this.t+=dt*clamp(1+(T-this.t-dt)*.012,.8,1.3);const t=this.t;while(B.length>2&&B[1][0]<=t)B.shift();const p=B[0],q=B[1]||p,far=Math.abs(p[1]-q[1])+Math.abs(p[3]-q[3])>4,k=p===q?0:far?1:clamp((t-p[0])/(q[0]-p[0]),0,1.0),l=i=>lerp(p[i],q[i],k);a.pp.copy(a.p);
    // nothing new for a moment: carry on the way they were going, easing to a stop, then glide back once word arrives
    const L=B[B.length-1],gap=t-L[0];let x=l(1),y=l(2),z=l(3);if(gap>0&&!(L[10]<=0)){const s=(gap<70?gap-gap*gap/140:35)/1000;x=L[1]+L[7]*s;z=L[3]+L[8]*s;this.ex=1}else if(this.ex){this.ex=0;this.cx=a.p.x-x;this.cy=a.p.y-y;this.cz=a.p.z-z;if(Math.abs(this.cx)+Math.abs(this.cz)>2.5)this.cx=this.cy=this.cz=0}
    if(gap<=0){const m=Math.exp(-dt/45);x+=this.cx*=m;y+=this.cy*=m;z+=this.cz*=m}a.p.set(x,y,z);a.yaw=p[4]+wrap(q[4]-p[4])*k;a.pitch=l(5);a.cr=l(6);a.v.set(l(7),0,l(8));a.ground=!!(q[9]&1);a.kn=q[9]&4?2:q[9]&2?1:0;a.kk=KID[q[9]>>3]||'fly';const g=GID[clamp(q[11]|0,0,GID.length-1)];if(g!==a.g||a.kn!==a.kn0){a.g=g;a.G=GUNS[g];if(a.kn0!==undefined&&a.relT>0){a.relT=0;SFX.hush(1)}a.kn0=a.kn}FINU.kfoe.value=Math.min(10,q[12]&7|q[12]>>3&8);FINU.gfoe.value=q[12]>>3&7;Fan.owners.foe.value=q[12]>>21&15;a.kcn=q[12]>>7&1?q[12]>>8&1023:-1;a.ktr=Math.min(6,q[12]>>18&7)-1}
}
// Four seats, one connection per guest. The host assigns sender IDs and relays
// movement and effects. Damage goes only to the opponent the shooter hit.
class TeamRoom{
  constructor(net){
    this.net=net;this.id=0;this.ffa=false;/* seats whose page is from before free for all */this.old=[];this.names=[net.name,null,null,null];this.links=[];
    this.shift=0;this.readyMask=0;this.hostSeat=0;this.canMove=net.isHost;
    this.beat=setInterval(()=>this.links.forEach(c=>{
      if(performance.now()-c.seen>15000)this.drop(c);
      else this.send(c,{k:'pi',t:performance.now()});
    }),1000);
  }
  send(c,m){if(c?.open)try{c.send(m)}catch{}}
  accept(c){
    const id=[1,2,3].find(i=>!this.links[i]);
    if(!id||G.on){this.send(c,{k:'full',on:id?1:0});setTimeout(()=>c.close(),500);return}
    this.links[id]=c;c.seen=performance.now();
    c.on('close',()=>this.drop(c));c.on('error',()=>this.drop(c));
    c.on('data',m=>{
      const id=this.links.indexOf(c); // A team swap can move this connection to another seat.
      if(id<1||this.net.room!==this||!m)return;
      if(m.k==='vote'&&this.names[id])Votes.take(id,m);
      if(m.k==='move'){this.move(id,m.seat);return}
      if(m.k==='ready'&&G.lap&&this.names[id]){
        this.readyMask|=1<<id;this.preview();
      }
      c.seen=performance.now();
      if(m.k==='hi'&&G.on&&!this.names[id]){this.send(c,{k:'full',on:1});setTimeout(()=>c.close(),500);return}
      if(m.k==='hi'&&!G.on){this.names[id]=cleanName(m.n,'Player '+(id+1));this.old[id]=m.f!==1;c.shortTeam=m.shortTeam===1;c.ballot=m.vote===1;c.gad=m.g>=2;c.maps=m.m|0||6;this.roster()}
      if(m.k==='pi')this.send(c,{k:'po',t:m.t});
      if(m.k==='team'&&this.names[id])this.route(id,m.data);
    });
  }
  drop(c){
    const i=this.links.indexOf(c);if(i<0||this.net.room!==this)return;
    delete this.links[i];c.close();if(!this.names[i])return;this.names[i]=null;this.readyMask&=~(1<<i);
    if(G.on&&DM.ffa&&this.names.filter(Boolean).length>1){if(G.lap&&G.cfg.ballot)Votes.take(i,{seed:G.cfg.seed});this.roster();Party.sync();return}
    if(G.on){const all=DM.ffa;this.net.leave();this.net.on.end(all?'Everyone else left.':'A player left the team match.')}else this.roster();
  }
  // Rotate the three guest seats, including any vacancy. Keep the host at 0.
  order(shift=this.shift){return [0,1+shift,1+(shift+1)%3,1+(shift+2)%3]}
  preview(){
    this.links.forEach(c=>this.send(c,{k:'lineup',shift:this.shift,ready:this.readyMask}));
    if(G.st==='end')teamResult();
  }
  applyLineup(shift=this.shift){
    if(!shift)return;
    this.reseat(this.order(shift));
  }
  move(from,seat){
    if(G.on||this.ffa||!this.canMove||!this.names[from]||![0,1,2,3].includes(seat))return;
    if(!this.net.isHost){this.send(this.net.c,{k:'move',seat});return}
    // Resolve the visible seat against the latest roster. Never displace a player or a pending join.
    const to=seat^this.hostSeat;
    if(this.names[to]||this.links[to])return;
    const order=[0,1,2,3];
    [order[from],order[to]]=[order[to],order[from]];
    // Gameplay keeps the host at ID zero and teammates in adjacent pairs.
    // XOR flips rows and/or columns so everyone else stays in the same visible seat.
    if(from===0){
      this.hostSeat=seat;
      this.reseat(order.map((_,i)=>order[i^to]));
    }else this.reseat(order);
  }
  reseat(order){
    this.names=order.map(i=>this.names[i]);this.old=order.map(i=>this.old[i]);
    const links=[];
    this.links.forEach((c,id)=>{links[order.indexOf(id)]=c});
    this.links=links;
    this.roster();
  }
  roster(){
    // Older team rooms always count 2.2 seconds. Agree on one timer for every seat.
    this.shortTeam=this.links.every((c,i)=>!this.names[i]||!i||c.shortTeam);
    this.links.forEach((c,id)=>{if(this.names[id])this.send(c,{k:'seats',shortTeam:+this.shortTeam,id,names:this.names,hostSeat:this.hostSeat,ffa:this.ffa?1:0,rematch:1,vote:+this.supportsVotes(),map:+S.map,maps:this.maps()})});
    this.net.ok=this.names.filter(Boolean).length>=(this.ffa?2:3)&&!(this.ffa&&this.stale());this.net.foe=this.names[2]||this.names[3]||'Other team';lobby();
  }
  // how many arenas every page in the room has: the host counts the seats, a guest is told
  maps(){return Math.min(MAPS.length,...(this.net.isHost?this.links.filter((c,i)=>c&&this.names[i]).map(c=>c.maps||6):[this.least||15]))}
  // the first player whose page has to be reloaded before a free for all
  supportsVotes(){return this.links.every((c,i)=>!this.names[i]||!i||c.ballot)}
  supportsGad(){return this.links.every((c,i)=>!this.names[i]||!i||c.gad)}
  stale(){return this.names.find((n,i)=>i&&n&&this.old[i])}
  route(from,m){
    if(!m||!['s','h','dead','f','kn','rl','go','round','end','up','deal','clock','gd'].includes(m.k))return;
    if(from&&['go','round','end','deal','clock'].includes(m.k))return;
    if(m.k==='h'&&(!Number.isInteger(m.to)||m.to<0||m.to>3||(this.ffa?from===m.to:(from>>1)===(m.to>>1))))return;
    const packet={k:'team',from,data:m};
    this.links.forEach((c,i)=>{if(this.names[i]&&i!==from&&(m.k!=='h'||i===m.to))this.send(c,packet)});
    if(from&&(m.k!=='h'||m.to===0))Teams.receive(from,m);
  }
  tx(m){
    if(m.k==='h')m.to=DM.cur.id;
    if(!['go','round'].includes(m.k))m.r=DM.ffa?G.cfg.seed:G.r;if(m.k==='s'&&DM.ffa)m.ar=me.ar;/* which character this player is (js/chars.js): its number rides on every position, so a host on an older page passes it on too */if(m.k==='s')m.c=CHAR.id(S.char);
    if(this.id===0)this.route(0,m);
    else this.send(this.net.c,{k:'team',data:m});
  }
}
