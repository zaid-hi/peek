// The host sends only the game canvas. No microphone, camera or desktop access.
const Stands={
  viewers:new Set(),
  count(){return 'Spectators can use this code · '+this.viewers.size+' watching'},
  stop(){
    clearInterval(this.timer);
    for(const c of [...this.viewers])c.drop();
    this.release();
  },
  release(){
    this.stream?.getTracks().forEach(t=>t.stop());
    this.stream=null;
  },
  accept(peer,c){
    const reject=message=>{c.send({message});setTimeout(()=>c.close(),500)};
    if(this.viewers.size>=3)return reject('All three spectator spots are taken.');
    let call;
    c.drop=()=>{
      if(!this.viewers.delete(c))return;
      call?.close();c.close();
      if(!this.viewers.size){clearInterval(this.timer);this.release()}
      $('#audience').textContent=this.count();
    };
    c.on('close',c.drop);c.on('error',c.drop);
    this.viewers.add(c);
    $('#audience').textContent=this.count();
    const update=()=>{
      if(!c.open)return c.drop();
      try{
        if(G.on&&!call){
          this.stream??=$('#c').captureStream(24);
          call=peer.call(c.peer,this.stream);
          call.on('error',c.drop);call.on('close',c.drop);
        }
        const list=DM.ffa&&DM.rank().map(q=>(q.me?net.name:q.name)+' '+q.k).join('  ·  ');
        const names=net.room?['Host team','Rivals']:[net.name,net.foe];
        const score=G.on&&list?list:G.on?names[0]+'  '+G.sc.join(' – ')+'  '+names[1]:'Waiting for players';
        const phase=!G.on?'Waiting for the host to start':G.st==='end'?'Match over':
          G.st==='over'?(list?'Match over':'Round over'):G.st==='count'?'Starting in '+Math.ceil(G.t):
          (list?'':'Round '+(G.r+1)+' · ')+$('#clock').textContent+' · '+(me.dead?'Out':Math.ceil(me.hp)+' HP');
        c.send({score,phase,host:DM.team&&me.dead&&G.st==='live'&&deadT>DOWN.FOLLOW&&DM.all[2].name&&!DM.all[2].a.dead?DM.all[2].name:net.name,playing:G.on});
      }catch{c.drop()}
    };
    c.update=update;
    if(this.viewers.size===1)this.timer=setInterval(()=>this.viewers.forEach(v=>v.update()),300);
    update();
  },
  async watch(code){
    const dialog=$('#stands'),video=$('#stands video'),status=$('#stands span');
    let peer,timeout,closed=false,received=false;
    const exit=message=>{
      if(closed)return;
      closed=true;clearTimeout(timeout);dialog.close();video.srcObject=null;
      peer?.destroy();$('#err').textContent=message||'';
    };
    $('#stands button').onclick=()=>exit();
    dialog.oncancel=e=>{e.preventDefault();exit()};
    $('#stands strong').textContent='Spectating · '+code;
    status.textContent='Connecting…';dialog.showModal();
    try{
      peer=await net.open(undefined);
      if(closed)return peer.destroy();
      const lost=()=>exit('The spectator connection closed.');
      peer.on('error',e=>exit(net.say(e).message));
      peer.on('call',call=>{
        if(call.peer!==PRE+code||received)return call.close();
        received=true;
        call.on('stream',stream=>{video.srcObject=stream;video.play().catch(lost)});
        call.on('close',lost);call.on('error',lost);call.answer();
      });
      const link=peer.connect(PRE+code,{serialization:'json',reliable:true,metadata:{watch:1}});
      link.on('close',lost);link.on('error',lost);
      const wait=()=>{clearTimeout(timeout);timeout=setTimeout(lost,16000)};
      wait();
      link.on('data',m=>{
        if(closed)return;
        if(m?.message)return exit(String(m.message));
        if(!m?.score)return;
        if(!m.playing||video.videoWidth)wait();
        if($('#stands strong').textContent!==m.score)$('#stands strong').textContent=m.score;
        status.textContent='Watching '+cleanName(m.host,'Host')+' · '+m.phase;
      });
    }catch(e){exit(net.say(e).message)}
  }
};
