// Sound. Guns, hits and hands are real recordings (data/snd.js, all CC0, built by tools/pack_snd.py). Everything is placed in 3D so footsteps and shots tell you where they came from.
// If a recording is missing or not decoded yet, the older sound made from noise and tones plays instead.
// first-person loudness, opponent loudness, tail, tail loudness, how many takes
const GSND={ak:[1,1.25,'t_ak',1,4],m4:[1,1.25,'t_m4',.75,4],m4s:[1,1.5,'t_small',.16,3],awp:[1,1.3,'t_awp',1,3],scout:[1,1.3,'t_scout',.75,3],mp9:[1,1.25,'t_small',.6,4],p90:[1,1.25,'t_small',.6,4],usp:[1,1.5,'t_small',.14,3],glock:[1,1.25,'t_small',.8,3],p250:[1,1.25,'t_small',1,3],deagle:[1,1.3,'t_big',1,3]};
// one mechanical sound: loudness. Then how each kind of gun shifts it: heavier guns lower
const PSND={magout:1,magin:1,slideback:1,sliderel:1,boltup:1,boltback:1,boltfwd:1,boltdown:1,charge:1,cloth:.9,spin:.9,tap:.8,grab:.9},PRATE={awp:.86,scout:.98,ak:.95,m4:1.03,m4s:1.05,mp9:1.15,p90:1.1,usp:1.1,glock:1.15,p250:1.12,deagle:.88};
// moments of a bolt cycle, 0 to 1 (when it starts and ends comes from the gun animations' GA table, if loaded), and reloads when no gun animation table (RELEV) is loaded
const BOLTS=[[.25,'boltup'],[.42,'boltback'],[.72,'boltfwd'],[.84,'boltdown']],RELS={pistol:[[.1,'cloth'],[.2,'magout'],[.56,'magin'],[.6,'tap'],[.78,'sliderel']],sniper:[[.05,'cloth'],[.16,'magout'],[.44,'magin'],[.6,'boltup'],[.68,'boltback'],[.83,'boltfwd'],[.9,'boltdown']],rifle:[[.08,'cloth'],[.2,'magout'],[.52,'magin'],[.55,'tap'],[.74,'charge'],[.82,'boltfwd']]};
// how loud each floor is, and how much of it is left behind a wall. Measured so that none gives you away more than another: a wall takes the top off, and some floors are nearly all top
const LOUDF={w:.8,m:.9,t:1.06,g:1.1,s:.95},THRU={'':.75,w:.45,m:.49,t:1.6,g:.9,s:.64};
class Audio3{
  constructor(){this.b={};this.last={};this.vo=[[],[],[],[],[]];/* whose sound it is: 0 you, 1 the opponent, 3 and 4 two more in a deathmatch */this.who=1;this.fires={};this.ex=0;this.ez=0;this.ey=0;this.lag=0;this.tn=0;/* how closed in the place around you is */this.tt=0;this.ready=typeof ASSETS==='undefined'?Promise.resolve():(typeof Load==='undefined'?Promise.resolve():Load.get('snd')).then(()=>this.load())}
  // decoding needs no click from the player, so it runs while the menu loads. Guns first, the browser decodes on its own thread
  // everything that has arrived and is not decoded yet
  async load(){const L=Object.keys(ASSETS).filter(k=>k.endsWith('.snd'));if(!L.length)return;let c;try{c=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,48000)}catch(e){return}
    for(let i=0;i<L.length;i+=6){await Promise.all(L.slice(i,i+6).map(async k=>{if(!ASSETS[k])return;const b=bytes(k).buffer;delete ASSETS[k];try{this.b[k.slice(0,-4)]=await c.decodeAudioData(b)}catch(e){}}));await new Promise(r=>setTimeout(r))}}
  // ctx: another context to draw into, for tests
  // Audio is optional. Some WebKit builds omit it, and a device may refuse a new context.
  init(ctx){
    if(this.c){this.c.resume().catch(()=>{});return}
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!ctx&&!Audio)return;
    try{this.c=ctx||new Audio({latencyHint:'interactive'})}catch(e){return}
    const c=this.c;this.out=c.createGain();
    // no compressor: it would dip and swell under a spray. Peaks above .7 are rounded off instead, one sample at a time
    this.out.gain.value=.25;const l=c.createWaveShaper(),k=new Float32Array(4097);for(let i=0;i<4097;i++){const x=(i/2048-1)*4,a=Math.abs(x);k[i]=Math.sign(x)*(a<.7?a:.7+.28*Math.tanh((a-.7)/.28))}l.curve=k;this.mv=c.createGain();this.out.connect(l).connect(this.mv).connect(c.destination);this.vol();
    // guns have their own channel, so a hit can push them down for a moment
    this.gb=c.createGain();this.gb.connect(this.out);
    const n=this.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const ir=c.createBuffer(2,c.sampleRate*1.1,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);let lp=0;for(let i=0;i<q.length;i++){const t=i/c.sampleRate;lp+=((Math.random()*2-1)-lp)*(.5-.35*Math.min(1,t*2));q[i]=lp*Math.exp(-t*6.5)*(t<.012?0:1)+(i%Math.round(c.sampleRate*(.031+k*.007))===0&&t<.2?.5*Math.exp(-t*12):0)}}
    // two kinds of echo: this one for open ground, and a short hard one that comes back at once from walls on both sides of you. echo() turns them up and down as you walk
    const it=c.createBuffer(2,c.sampleRate*.42,c.sampleRate);for(let k=0;k<2;k++){const q=it.getChannelData(k);let lp=0;for(let i=0;i<q.length;i++){const t=i/c.sampleRate;lp+=((Math.random()*2-1)-lp)*.62;q[i]=lp*Math.exp(-t*15)*(t<.005?0:1)}for(let n=1;n<9;n++){const i=Math.round(c.sampleRate*(.0068+k*.0011)*n*(1+.03*n));if(i<q.length)q[i]+=(n&1?1:-1)*2.2*Math.pow(.72,n)}}
    const way=(b,to)=>{const v=c.createConvolver(),g=c.createGain();v.buffer=b;v.connect(g).connect(to);return[v,g]};
    this.rv=c.createGain();const[a,ag]=way(ir,this.out),[b,bg]=way(it,this.out);this.rv.connect(a);this.rv.connect(b);this.ra=ag.gain;this.rb=bg.gain;
    // straight to the short one: shots bring their own long echo with them
    this.rg=c.createGain();this.rg.connect(b);this.echo(true)}
  echo(at){if(!this.ra)return;const t=this.tt,s=typeof HEAR==='undefined'?1:HEAR.soft(),a=.5*(1-.3*t)*s,b=.6*t*s;if(at){this.ra.value=a;this.rb.value=b}else{this.ra.setTargetAtTime(a,this.t,.15);this.rb.setTargetAtTime(b,this.t,.15)}}
  // 0: you would see it from where you are, 1: well behind a wall
  behind(at){if(typeof HEAR==='undefined')return 0;const q=at.by||at;return HEAR.wall(this.ex,this.ey,this.ez,q.x,HEAR.out(q.x,Math.max(q.y,.25),q.z),q.z)}
  dull(k){return 20000*Math.pow(.042,k)}
  // far away the echo goes down too, but slower than the sound itself
  wet(at,far){const d=this.far(at);return d<far?1:Math.sqrt(far/(far+1.25*(d-far)))}
  // the time sounds are placed at. lag is only used by tests, to lay out a sequence before rendering it
  get t(){return this.c.currentTime+this.lag}
  // up to 60 as it always was, then straight up to full: past full it would clip
  vol(){const v=S.vol/100;if(this.mv)this.mv.gain.value=v<.6?v**1.6*1.5:.662+(v-.6)*.845}
  ear(p,yaw,pitch){this.ex=p.x;this.ey=p.y;this.ez=p.z;if(!this.c)return;
    if(!(this.tn++%10)&&typeof HEAR!=='undefined'){const t=HEAR.tight(p.x,p.y,p.z);if(Math.abs(t-this.tt)>.02){this.tt=t;this.echo()}
      // a fire goes on while you walk, so what is between you and it is looked at again and again
      for(const id in this.fires){const f=this.fires[id];if(f.f){const k=this.behind({x:f.p.positionX.value,y:f.p.positionY.value+.5,z:f.p.positionZ.value});f.f.frequency.setTargetAtTime(this.dull(k),this.t,.08)}}}
    const l=this.c.listener,f=[-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];if(l.positionX){l.positionX.value=p.x;l.positionY.value=p.y;l.positionZ.value=p.z;l.forwardX.value=f[0];l.forwardY.value=f[1];l.forwardZ.value=f[2];l.upX.value=0;l.upY.value=1;l.upZ.value=0}else{l.setPosition(p.x,p.y,p.z);l.setOrientation(...f,0,1,0)}}
  dst(at,rev,far=4){const c=this.c,g=c.createGain();let o=this.out;if(at){const p=c.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=far;p.rolloffFactor=1.25;p.positionX.value=at.x;p.positionY.value=at.y;p.positionZ.value=at.z;const k=this.behind(at);if(k>.02){const f=c.createBiquadFilter();f.type='lowpass';f.Q.value=.3;f.frequency.value=this.dull(k);f.connect(p);p.connect(this.out);o=f;rev*=1-.5*k}else{p.connect(this.out);o=p}rev*=this.wet(at,far)}g.connect(o);if(rev){const r=c.createGain();r.gain.value=rev;g.connect(r).connect(this.rv)}return g}
  noise(d,t,len,type,f0,f1,q,v,rate=1){const c=this.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.playbackRate.value=rate;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+len);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(f).connect(g).connect(d);s.start(t,Math.random()*1.5);s.stop(t+len+.02)}
  tone(d,t,len,type,f0,f1,v){const c=this.c,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g).connect(d);o.start(t);o.stop(t+len+.02)}
  click(t,f,v,at,d=this.dst(at,.1,2)){this.noise(d,t,.03,'bandpass',f,f*.8,5,v*2.2);this.tone(d,t,.02,'square',f*.4,f*.2,v*.12)}
  air(d,t,len,f0,f1,f2,v,q=1.6){const c=this.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len*.45);f.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(.0008,t);g.gain.exponentialRampToValueAtTime(v,t+len*.42);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(f).connect(g).connect(d);s.start(t,Math.random()*1.5);s.stop(t+len+.02)}
  // a take of `n` that is not the one played last time
  pick(n,k){let i=1+Math.floor(Math.random()*k);if(i===this.last[n])i=i%k+1;this.last[n]=i;return n+i}
  // Plays a recording. at: place in the world, or nothing for your own. o: rate, when (seconds from now), far (metres before it gets quieter), lp (cut everything above, Hz), bus, rev, loop
  play(n,v=1,at,o={}){const b=this.b[n];if(!this.c||!b)return null;const c=this.c,t=this.t+(o.when||0),s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=o.rate||1;g.gain.value=v;let e=s;
    const k=at?this.behind(at):0;if(k>.02){o={...o,lp:Math.min(o.lp||2e4,this.dull(k))};g.gain.value=v*(1+((o.thru||.7)-1)*k)}if(o.loop)o={...o,lp:o.lp||2e4};let F=null;
    if(o.lp){const f=c.createBiquadFilter();f.type='lowpass';f.Q.value=.3;f.frequency.value=o.lp;e.connect(f);e=F=f}e.connect(g);let p=null;const d=o.bus||this.out;
    if(at){p=c.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=o.far||3;p.rolloffFactor=1.25;p.positionX.value=at.x;p.positionY.value=at.y;p.positionZ.value=at.z;g.connect(p).connect(d)}else g.connect(d);
    for(const[q,to]of[[o.rev,this.rv],[o.rg,this.rg]])if(q){const r=c.createGain();r.gain.value=q*(at?this.wet(at,o.far||3):1);g.connect(r).connect(to)}
    if(o.loop){s.loop=true;s.loopStart=.2;s.loopEnd=o.loop}s.start(t);return{s,g,p,v,f:F}}
  // lets a sound go quickly without a click
  cutoff(x,k,when=0){if(!x)return;const t=this.t+when;x.g.gain.setTargetAtTime(0,t,k);try{x.s.stop(t+k*7)}catch(e){}}
  // makes room for a hit over your own gun
  duck(v,len){if(this.lg==='deagle')v=Math.max(v,.6);const g=this.gb.gain,t=this.t;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.004);g.setTargetAtTime(1,t+len,.05)}
  far(at){return Math.hypot(at.x-this.ex,at.y-this.ey,at.z-this.ez)}
  // Each shooter has one shot and one echo sounding. A new shot takes the place of the last one, so a spray stays clean and only the final shot rings out
  // by: the eyes of whoever fired. A gun reaches into a wall, or through a thin one: then it is their place that counts
  shot(g,at,by){if(!this.c)return;if(at&&by&&typeof HEAR!=='undefined'&&!HEAR.open(by.x,by.y,by.z,at.x,at.y,at.z))at={x:at.x,y:at.y,z:at.z,by};const D=GSND[g];if(!D||!this.b[g+'1'])return this.shot0(g,at);const w=at?this.who:0,o=this.vo[w],G=GUNS[g],r=.985+Math.random()*.03,q=G.quiet;this.cutoff(o[0],.012);this.cutoff(o[1],.028);
    if(at){const d=this.far(at),lp=clamp(20000*Math.exp(-d/(q?14:26)),1400,20000);
      // air eats the top end with distance, and the echo grows against the shot
      o[0]=this.play(this.pick(g,D[4]),D[1],at,{rate:r*.985,far:q?7:10,lp,bus:this.gb,rg:1.5});o[1]=this.play(D[2],D[3]*1.2,at,{rate:r,far:q?6:20,lp:Math.max(1800,lp*.7),bus:this.gb})}
    else{this.lg=g;if(g==='deagle')this.tone(this.gb,this.t+.012,.3,'sine',95,45,.4);/* the AWP stays exactly as it is */o[0]=this.play(this.pick(g,D[4]),D[0],null,{rate:r,bus:this.gb,rg:g==='awp'?0:1.7});o[1]=this.play(D[2],D[3],null,{rate:r,bus:this.gb});this.hush(2);if(G.c==='sniper'){const B=typeof GA!=='undefined'&&GA[g]&&GA[g].b||[.12*G.gap,.72*G.gap];this.rl[2]=BOLTS.map(([k,p])=>this.gun(g,p,null,B[0]+(B[1]-B[0])*k,.85))}}}
  shot0(g,at){if(!this.c)return;const t=this.t,d=this.dst(at,at?.55:.4,9),j=.94+Math.random()*.12;d.gain.value=at?1.25:.8;
    const G=GUNS[g];
    // silenced: a soft thump and the action clacking
    if(G.quiet){d.gain.value*=at?.6:.7;const r=G.c==='rifle';this.noise(d,t,.05,'lowpass',2300*j,500,.8,.95,j);this.noise(d,t+.004,.13,'bandpass',900*j,320,.7,.6,j);this.tone(d,t,.09,'sine',(r?150:190)*j,55,.75);this.noise(d,t+.032,.03,'bandpass',r?3300:4300,2600,3.5,.3);return}
    if(G.c==='sniper'){const w=g==='awp';this.noise(d,t,.03,'highpass',1800,900,.4,w?1.35:1.1,j);this.noise(d,t,w?.55:.36,'lowpass',w?3900:4600,130,.7,w?1.5:1.15,j);this.tone(d,t,w?.34:.22,'sine',w?135:170,32,w?1.8:1.3);if(!at){const q=G.gap/1.35;this.click(t+.3*q,1900,.3);this.click(t+.62*q,1300,.35);this.click(t+.98*q,1700,.4)}return}
    // crack length, body length, body brightness, thump pitch, thump strength, action pitch
    const[cl,bl,bf,tf,tv,af]={ak:[.02,.18,4600,190,1.15,3000],m4:[.016,.14,6200,235,.9,3800],mp9:[.012,.085,7000,320,.6,4600],p90:[.011,.08,6400,280,.65,4200],glock:[.013,.11,6800,310,.75,4400],p250:[.014,.12,6300,290,.85,4200],deagle:[.022,.26,4300,165,1.35,2900]}[g];
    this.noise(d,t,cl,'highpass',2700,1800,.4,1.1,j);this.noise(d,t,bl,'lowpass',bf*j,420,.75,1,j);this.tone(d,t,bl*.7,'triangle',tf*j,54,tv);this.noise(d,t+.045,.034,'bandpass',af,af*.75,3,.22)}
  // one mechanical sound of a gun. at: whose hands, nothing for yours
  gun(g,part,at,when=0,v=1){const k=part==='cloth'?this.pick('cloth',2):part;return this.play(k,(PSND[part]||1)*v*(at?1.7:1.15),at,{rate:(PRATE[g]||1)*(.97+Math.random()*.06),when,far:2,rev:at?.12:.05})}
  dry(){if(!this.play('dry',1,null,{rate:.97+Math.random()*.06})&&this.c)this.click(this.t,2600,.25)}
  // RELEV comes from the gun animations, so hands and sound agree
  reload(g,at){if(!this.c)return;const w=at?this.who:0,G=GUNS[g];this.hush(w);if(!w)this.hush(2);if(!this.b.magin)return this.reload0(g,at);const L=typeof RELEV!=='undefined'&&RELEV[g]||RELS[G.c]||RELS.rifle;this.rl[w]=L.map(([k,p])=>this.gun(g,p,at,k*G.rel))}
  // stops a reload that was called off. 0 mine, 1 theirs, 2 my bolt after a shot
  hush(w){const L=this.rl=this.rl||[],x=L[w];if(!w)this.hush(2);if(!x)return;L[w]=null;if(Array.isArray(x))for(const q of x)this.cutoff(q,.01);else x.gain.setTargetAtTime(0,this.t,.01)}
  draw(c){if(!this.c)return;if(!this.b.grab)return this.draw0(c);const P=(n,v,when,rate)=>this.play(n,v,null,{when,rate,rev:.05});P(this.pick('cloth',2),1,0);
    if(c==='knife')P('kdraw',.9,.03);else if(c==='mol')P('grab',1,.08,1.1);else if(c==='sniper'){P('grab',1.1,.12,.85);P('boltback',.6,.3,.9);P('boltfwd',.75,.44,.9)}else if(c==='pistol'){P('grab',.8,.05,1.15);P('sliderel',.75,.17,1.08)}else{P('grab',1,.08);P('charge',.6,.17);P('boltfwd',.75,.28,1.03)}}
  swing(k,at){if(!this.c)return;const t=this.t,d=this.dst(at,.08,2.5),j=.92+Math.random()*.16;if(k>2){this.air(d,t+.05,.2,380*j,1700*j,500,1.5);this.air(d,t+.07,.14,2600,5200*j,3000,.35,3)}else{this.air(d,t,.2,600*j,2500*j,700,1.5);this.air(d,t+.02,.13,3200,6800*j,3600,.4,3)}}
  // flip: a handle clicks over. snap: it locks. spin: air. toss and catch: leaving and landing in the hand. draw: blade out
  knife(k,at){if(!this.c)return;if(!this.b.ksnap1)return this.knife0(k,at);const v=at?1.5:1,o={rate:.96+Math.random()*.08,rev:.06,far:2},d=()=>{const g=this.dst(at,.04,2);g.gain.value=.4*v;return g};
    if(k==='snap')this.play(this.pick('ksnap',3),.95*v,at,o);else if(k==='flip'){this.play(this.pick('kflip',3),.95*v,at,o);this.air(d(),this.t,.15,900,2100,900,.35)}else if(k==='catch')this.play(this.pick('kcatch',3),v,at,o);else if(k==='draw')this.play('kdraw',.9*v,at,o);else if(k==='light')this.play(this.pick('kflip',3),.6*v,at,{...o,rate:1.5});else if(k==='slosh')this.play(this.pick('cloth',2),.6*v,at,{...o,rate:1.25});
    else if(k==='toss'){this.play(this.pick('kflip',3),.5*v,at,o);this.air(d(),this.t,.42,500,1500,600,.6)}else{this.air(d(),this.t,.26,600,2000,750,.8);this.air(d(),this.t+.03,.16,2800,5200,3000,.16,3)}}
  clink(at){this.play(this.pick('clang',3),.35,at,{rate:1.35,far:2.5,rev:.1})}
  cut(back){if(!this.play(this.pick('cut',3),back?1.25:1,null,{rate:back?.9:1,rev:.08}))return this.cut0(back);if(back)this.play('kill',.45,null,{rate:1.15})}
  clang(at){if(!this.play(this.pick('clang',3),1.1,at,{far:2,rev:.2}))this.clang0(at)}
  // sf: what is underfoot, a letter from HEAR.foot. thru: how much is left behind a wall, set per floor so that none of them gives you away less
  step(at,v,sf=''){const n=this.b['step'+sf+'1']?'step'+sf:'step';if(!this.play(this.pick(n,4),v*(at?1.7:1.5)*(LOUDF[sf]||1),at,{rate:.94+Math.random()*.12,far:3.2,rev:.1,rg:1,thru:THRU[sf]}))this.step0(at,v)}
  land(at,sf=''){if(!this.play('land',(at?1.9:.7)*(sf?.75:1),at,{rate:.96+Math.random()*.08,far:3.2,rev:.1,rg:.8}))return this.step0(at,at?1.5:.5);if(sf&&this.b['step'+sf+'1'])this.play(this.pick('step'+sf,4),(at?2:.75)*(LOUDF[sf]||1),at,{rate:.84+Math.random()*.08,far:3.2,rev:.1,thru:THRU[sf]})}
  // What you hit, told apart by ear: helmet rings, bare head cracks, body thuds. Your gun drops for a moment to let it through
  hit(head,helmet=true){if(!this.c)return;const n=head?helmet?'dink':'crack':'thud';if(!this.b[n+'1'])return this.hit0(head);this.duck(head?.4:.55,head?.1:.06);this.play(this.pick(n,3),head?helmet?1.1:1.2:1.15,null,{rate:.985+Math.random()*.03,rev:head?.1:.04})}
  // n: kills in a row, the bell climbs a step each time, up to five. A headshot answers itself a fifth higher. Made by tools/pack_kill.py
  kill(head,n=1){if(!this.c)return;let k='kill'+(head?'h':'b')+clamp((n|0)||1,1,5);if(!this.b[k])k=k.slice(0,-1)+1;if(!this.b[k])return this.kill0();this.duck(.6,.12);this.play(k,1.4)}
  hurt(head){if(!this.play('hurt',1.1,null,{rate:.95+Math.random()*.1}))return this.hurt0(head);if(head)this.play('dink3',.5,null,{rate:.72})}
  wall(at,k){if(k==='net')return;if(!this.play(this.pick('wall',3),1.1,at,{rate:(k==='crate'?.78:k==='floor'?1.1:.95)+Math.random()*.12,far:3,rev:.15}))this.wall0(at);else if(METAL.test(k))this.play(this.pick('clang',3),.5,at,{rate:1.1+Math.random()*.2,far:3,rev:.2})}
  zoom(){if(!this.play('tap',.6,null,{rate:1.35}))if(this.c)this.click(this.t,3100,.12)}
  // molotov: lighter and rag, the throw, the bottle breaking and the fuel going up, a fire that stays (id tells fires apart), and burning yourself
  pin(){this.play('pin',.9)}
  throwIt(at){this.play('throw',at?1.4:1,at,{far:2.5});this.play(this.pick('cloth',2),at?1.2:.9,at,{far:2.5})}
  glass(at){this.play('glass',1.15,at,{far:5,rev:.25});this.play('whoomp',1.1,at,{when:.05,far:6,rev:.2})}
  burn(id,at,on){const F=this.fires,f=F[id];if(!on){if(f){this.cutoff(f,.22);delete F[id]}return}if(f){if(at){f.p.positionX.value=at.x;f.p.positionY.value=at.y;f.p.positionZ.value=at.z}return}
    const x=at&&this.play('burn',.0001,at,{loop:2.6,far:3.5});if(x){x.g.gain.setTargetAtTime(1.15,this.t,.18);F[id]=x}}
  sizzle(){if(this.c&&this.t-(this.sz||-9)>.16){this.sz=this.t;this.play('sizzle',.8,null,{rate:.9+Math.random()*.2})}}
  beep(hi){if(!this.c)return;const t=this.t,d=this.dst(null,.1);this.tone(d,t,hi?.28:.09,'sine',hi?1040:690,hi?1035:688,.16)}
  // the older sounds, made from noise and tones. Only used when a recording is not there
  reload0(g,at){if(!this.c)return;const w=at?this.who:0;const t=this.t,l=GUNS[g].rel,v=at?.9:.4,d=this.rl[w]=this.dst(at,.1,2);for(const[k,f]of GUNS[g].c==='sniper'?[[.08,1400],[.3,2200],[.42,2100],[.55,2200],[.68,2100],[.88,1500]]:[[.16,1500],[.3,900],[.62,1100],[.66,1900],[.75,1300],[.82,1800]])this.click(t+k*l,f,v,at,d)}
  draw0(c){if(!this.c)return;const t=this.t,d=this.dst(null,.1);if(c==='knife'){this.air(d,t,.16,1800,5200,2600,.12,3);this.tone(d,t+.05,.3,'sine',3950,3930,.035);this.tone(d,t+.05,.2,'sine',6120,6090,.02)}else if(c==='sniper'){this.noise(d,t+.05,.16,'bandpass',900,2100,2,.22);this.click(t+.24,1500,.3);this.click(t+.31,2300,.2)}else if(c==='pistol'){this.click(t+.08,2100,.22);this.noise(d,t+.13,.05,'bandpass',2600,3600,3,.2)}else{this.noise(d,t+.03,.09,'lowpass',900,400,1,.22);this.click(t+.13,1700,.27)}}
  knife0(k,at){if(!this.c)return;const t=this.t,d=this.dst(at,.1,2),j=.95+Math.random()*.1;d.gain.value=.55;if(k==='snap'){this.noise(d,t,.02,'bandpass',4200*j,3000,3,.9);this.tone(d,t,.05,'triangle',2900*j,2700*j,.13);this.tone(d,t+.004,.14,'sine',5300*j,5250*j,.05);this.noise(d,t+.012,.03,'bandpass',1500,900,2,.6)}else if(k==='flip'){this.noise(d,t,.014,'bandpass',5200*j,4200,4,.5);this.tone(d,t,.03,'triangle',3600*j,3300*j,.08);this.air(d,t,.16,900,2100*j,900,.35)}else if(k==='toss'){this.noise(d,t,.02,'bandpass',2600*j,1800,3,.35);this.air(d,t,.42,500,1500*j,600,.5)}else this.air(d,t,.3,700,1900*j,800,.5)}
  cut0(back){if(!this.c)return;const t=this.t,d=this.dst(null,.08);this.noise(d,t,.09,'lowpass',2300,260,1,1.1);this.noise(d,t+.01,.13,'bandpass',900,420,1.4,.8);this.tone(d,t,.09,'sine',150,52,.7);if(back)this.tone(d,t,.2,'sine',2350,2280,.25)}
  clang0(at){if(!this.c)return;const t=this.t,d=this.dst(at,.25,2);this.noise(d,t,.03,'highpass',3000,2200,1,.9);for(const[f,v]of[[2140,.16],[3370,.12],[5210,.07]])this.tone(d,t,.22,'sine',f,f*.99,v)}
  step0(at,v){if(!this.c)return;const t=this.t,d=this.dst(at,.15,at?3.2:4);d.gain.value=v;const j=.85+Math.random()*.3;this.noise(d,t,.07,'lowpass',900*j,160,.8,.9);this.noise(d,t+.012,.05,'bandpass',2600*j,1500,1.2,.22);this.tone(d,t,.05,'sine',120*j,50,.5)}
  hit0(head){if(!this.c)return;const t=this.t,d=this.dst(null,.12);if(head){this.tone(d,t,.16,'sine',2350,2280,.34);this.tone(d,t,.09,'sine',3900,3800,.2);this.noise(d,t,.03,'bandpass',5000,3000,2,.6)}else{this.noise(d,t,.07,'lowpass',1300,300,1,.8);this.tone(d,t,.05,'triangle',260,110,.35)}}
  kill0(){if(!this.c)return;const t=this.t+.05,d=this.dst(null,.2);this.tone(d,t,.12,'sine',660,655,.2);this.tone(d,t+.08,.3,'sine',990,985,.2)}
  hurt0(head){if(!this.c)return;const t=this.t,d=this.dst(null,.05);this.noise(d,t,.12,'lowpass',900,150,1,1.1);this.tone(d,t,.12,'sine',130,50,.8);if(head)this.tone(d,t,.25,'sine',1700,1650,.2)}
  wall0(at){if(!this.c)return;const t=this.t,d=this.dst(at,.2,1.6);d.gain.value=.5;this.noise(d,t,.05,'bandpass',3200,1100,1.5,1)}
}
const SFX=new Audio3();
