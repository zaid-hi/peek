// A picture of the duel to send to friends. During play it only remembers the best kill. One frame is copied after the last kill, and the picture is made on the result page.
const SHARE={W:1200,H:630,url:'https://zaid-hi.github.io/peek/',st:null,busy:false,
  // called for every kill of yours. p is how good it is, the best one ends up in large type
  kill(g,part,n,ns){const head=part==='head',air=LH.air,gun=!!GUNS[g],q=gun&&RD.kill>=100&&RD.kill<1500?Math.round(RD.kill):0,f=q?Math.max(0,12-q/40):0;
    const add=(t,p,ms,w=g)=>{if(!ST.best||p>ST.best.p)ST.best={t,p,ms:ms||0,g:w}};
    if(n>2)add(n+' in a row',n>4?80+n:n>3?68:52,0,'');
    if(part==='fire')add('Molotov kill',45);else if(part==='boom')add('Rocket kill',60);else if(part==='back')add('Backstab',75);else if(part==='knife')add('Knife kill',72);
    else if(ns)add(air?'Mid-air no scope':head?'No scope headshot':'No scope',air?97:head?93:90);
    else if(air)add(head?'Mid-air headshot':'Mid-air kill',head?84:66);
    else if(RD.shots===1)add(head?'One tap':'One shot',(head?74:58)+f,q);
    else if(head)add('Headshot',44+f,q);
    else if(LH.last)add('Last bullet',50)},
  // called right after the picture is drawn, the only moment it can be copied: the browser throws the drawing away afterwards
  frame(dt){if(G.st!=='end'&&!(G.st==='over'&&G.lap))return;
    if(this.st!==ST){this.st=ST;this.t=0;this.step=0;this.blob=null;this.btn.disabled=true;this.btn.hidden=false;this.link.hidden=true;this.msg.textContent=''}
    this.t+=dt;
    // after a win the body is just starting to go, after a loss the view has pulled back from your own
    if(!this.step){if(this.t<(me.dead?1:.1))return;this.step=1;this.grab()}
    if(this.step===1&&G.st==='end'){this.step=2;const s=ST;this.make().then(b=>{if(this.st===s){this.blob=b;this.btn.disabled=false}},()=>{if(this.st===s)this.btn.hidden=true})}},
  // cut close around the crosshair, where the other player is, and keep that spot clear of the words
  grab(){this.ok=false;try{if(!this.c){this.c=document.createElement('canvas');this.c.width=this.W;this.c.height=this.H}
    const s=R.domElement,a=this.W/this.H,w=Math.min(s.width,s.height*a,Math.max(this.W,s.width*.6)),h=w/a;
    this.c.getContext('2d').drawImage(s,clamp(s.width/2-w*.56,0,s.width-w),clamp(s.height/2-h*.38,0,s.height-h),w,h,0,0,this.W,this.H);this.ok=true}catch(e){}},
  // an empty frame is no background
  seen(){if(!this.ok)return false;const c=document.createElement('canvas');c.width=16;c.height=8;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(this.c,0,0,16,8);const d=x.getImageData(0,0,16,8).data;let n=0;for(let i=0;i<d.length;i+=4)n+=d[i]+d[i+1]+d[i+2];return n/d.length*4/3>6},
  // the words, read at once because a rematch clears the score
  words(){const dm=DM.on&&!DM.team,[a,b]=G.sc,tie=dm&&DM.title()==='You tied for first',win=dm?!tie&&DM.rank()[0].me===1:a>b,B=ST.best,m=DM.ffa?DM.all.filter(q=>q.name).map(q=>q.name).join(', '):net.live?$('#n1').textContent:dm?'three '+LEVELS[G.cfg.level].n+' computers':LEVELS[G.cfg.level].n+' computer',o={a,b,win,foe:m,me:net.live?$('#n0').textContent:'',acc:ST.shots?Math.round(ST.hits/ST.shots*100)+'%':'',heads:ST.heads,g:B&&B.g||''};
    if(win&&!b)Object.assign(o,{t:'Flawless',ms:0,g:''});else if(B)Object.assign(o,{t:B.t,ms:B.ms});else Object.assign(o,{t:tie?'Tied for first':win?dm?DM.ffa?'Free for all won':'Deathmatch won':DM.team?'Team match won':'Duel won':b-a===1?dm?'One kill short':'One round short':'Can you do better?',ms:0});
    o.pic=o.g||me.lo[0]||me.lo[1];o.say=dm?(tie?'I tied for first in a ':win?'I won a ':'I lost a ')+(DM.ffa?'free for all':'deathmatch')+' against '+m+' with '+a+(a===1?' kill':' kills')+'. Your turn.':(win?'I won ':'I lost ')+a+' to '+b+' against '+(net.live?m:'the '+m)+'. Your turn.';if(DM.team)o.say='We '+(win?'won ':'lost ')+a+' to '+b+' in a Peek team match.';return o},
  async make(){const o=this.words(),frame=this.seen(),W=this.W,H=this.H,c=document.createElement('canvas');this.say=o.say;c.width=W;c.height=H;const x=c.getContext('2d'),
      F=(w,s,wide)=>(wide?'expanded ':'')+w+' '+s+'px Archivo,"Segoe UI",sans-serif',PL='#f1e8d8',DIM='#c9c5b5',OCH='#f3b53a';
    const all=o.t+o.me+o.foe+'0123456789',late=new Promise(r=>setTimeout(r,1500));await Promise.race([Promise.all([F(800,64,1),F(600,26)].map(f=>document.fonts.load(f,all))).catch(()=>{}),late]);
    const icon=ICON[o.pic]?await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=ICON[o.pic]}):null;
    x.fillStyle='#14211f';x.fillRect(0,0,W,H);
    if(frame)x.drawImage(this.c,0,0);
    else{const g=x.createRadialGradient(780,230,40,780,230,760);g.addColorStop(0,'#2c423d');g.addColorStop(1,'#14211f');x.fillStyle=g;x.fillRect(0,0,W,H);
      // opened from the disk, the browser will not let a picture file into a canvas that is saved, so the outline has to do
      const s=location.protocol.startsWith('http')&&typeof PICS!=='undefined'?PIC.sheet(PIC.fin(o.pic)):null,n=s&&s.ok===1?PICS.k.indexOf(o.pic):-1;x.imageSmoothingQuality='high';
      if(n>=0)x.drawImage(s.i,n%PICS.cols*PIC.w,Math.floor(n/PICS.cols)*PIC.h,PIC.w,PIC.h,492,90,624,234);else if(icon){x.globalAlpha=.3;x.drawImage(icon,492,100,624,208);x.globalAlpha=1}}
    // dark behind the words only
    let g=x.createLinearGradient(0,H*.36,0,H);g.addColorStop(0,'#0d171600');g.addColorStop(.42,'#0d1716b0');g.addColorStop(1,'#0d1716f5');x.fillStyle=g;x.fillRect(0,0,W,H);
    g=x.createLinearGradient(0,0,0,130);g.addColorStop(0,'#0d1716b8');g.addColorStop(1,'#0d171600');x.fillStyle=g;x.fillRect(0,0,W,130);
    const T=(t,px,py,f,col,al='left',max)=>{x.font=f;x.fillStyle=col;x.textAlign=al;x.fillText(t,px,py,max);return Math.min(x.measureText(t).width,max||1e9)};
    x.shadowColor='#000a';x.shadowBlur=8;x.shadowOffsetY=1;
    T('1V1',56,84,F(800,46,1),PL);T(this.url.replace(/^https:\/\/|\/$/g,''),W-56,80,F(600,25),PL,'right');
    // the brag, as large as it fits
    const t1=o.t+(o.ms?', ':''),t2=o.ms?o.ms+' ms':'';let s=118;x.font=F(800,s,1);s=Math.min(s,Math.floor(s*(W-112)/x.measureText(t1+t2).width));const f=F(800,s,1),bw=T(t1,56,460,f,PL);if(t2)T(t2,56+bw,460,f,OCH);
    if(o.g){const y=460-s*.74-30,iw=frame&&icon?132:0;if(iw)x.drawImage(icon,56,y-32,iw,44);T(o.g==='mol'?'Molotov':o.g==='g_rpg'?'RPG':GUNS[o.g]?GUNS[o.g].n:KNAME[o.g]||'',56+(iw?iw+18:0),y,F(650,26),PL)}
    x.fillStyle='#f1e8d840';x.fillRect(56,492,W-112,1);
    let p=56;if(o.me)p+=T(o.me,p,562,F(600,26),PL,'left',190)+20;
    p+=T(''+o.a,p,566,F(800,60,1),OCH)+14;p+=T('to',p,562,F(600,26),DIM)+14;p+=T(''+o.b,p,566,F(800,60,1),PL)+20;T(o.me?o.foe:'vs '+o.foe,p,562,F(600,26),PL,'left',o.me?190:300);
    let r=W-56;for(const[n,v]of[['Headshots',''+o.heads],['Accuracy',o.acc]]){if(!v)continue;T(n,r,528,F(500,20),DIM,'right');T(v,r,566,F(700,34),PL,'right');r-=136}
    return new Promise((y,n)=>c.toBlob(b=>b?y(b):n(new Error('no picture')),'image/png'))},
  // on a phone its own share sheet, else (and always on a computer) the clipboard, else a file. Always says which it was
  async send(){const b=this.blob;if(!b||this.busy)return;this.busy=true;const st=this.st,tell=t=>{if(this.st!==st)return;this.msg.textContent=t;this.link.hidden=false;this.link.textContent='Copy the game link'};
    try{let d=null;try{d={files:[new File([b],'1v1-result.png',{type:'image/png'})],text:this.say,url:this.url};if(!MOB||!navigator.share||!navigator.canShare||!navigator.canShare(d))d=null}catch(e){d=null}
      if(d)try{await navigator.share(d);tell('Picture and game link handed to the app you picked.');return}catch(e){if(e.name==='AbortError'){tell('You closed the share window, so nothing was sent.');return}}
      try{await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);tell('Picture copied. Paste it into a chat.');return}catch(e){}
      const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download='1v1-result.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);tell('Picture saved as 1v1-result.png in your downloads.')
    }finally{this.busy=false}},
  async copy(){try{await navigator.clipboard.writeText(this.url);this.link.textContent='Game link copied'}catch(e){this.link.textContent=this.url.replace('https://','')}}
};
// the button sits above Menu on the result page
{const mk=(t,id)=>{const e=document.createElement(t);e.id=id;return e},b=SHARE.btn=mk('button','share'),m=SHARE.msg=mk('p','sharemsg'),l=SHARE.link=mk('button','sharelink');b.textContent='Share';b.disabled=true;m.className='hint';m.setAttribute('role','status');l.hidden=true;b.onclick=()=>SHARE.send();l.onclick=()=>SHARE.copy();document.getElementById('home').before(b,m,l)}
