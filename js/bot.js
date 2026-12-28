// Computer opponent. It only knows what it sees and hears. It keeps a map of where you could be, picks a plan from that
// (rush, flank, hold an angle, peek, fall back), and its aim has a reaction delay, overshoot and shake like a hand on a mouse.
// iq: how often it makes the clever choice. stop and go: seconds it stands to shoot and runs between bursts
const LEVELS=[
 {n:'Easy',react:.6,spd:3,shake:3,miss:4.6,head:.1,tol:2.4,ctl:.15,strafe:.2,iq:.2,stop:[.4,.45],go:[.42,.45]},
 {n:'Medium',react:.38,spd:5,shake:1.9,miss:2.5,head:.35,tol:1.4,ctl:.5,strafe:.55,iq:.55,stop:[.22,.3],go:[.3,.38]},
 {n:'Hard',react:.27,spd:7.6,shake:1.1,miss:1.15,head:.65,tol:.85,ctl:.78,strafe:.85,iq:.85,stop:[.17,.24],go:[.24,.34]},
 {n:'Brutal',react:.19,spd:12,shake:.6,miss:.5,head:.9,tol:.5,ctl:.93,strafe:1,iq:1,stop:[.14,.2],go:[.2,.32]}];
const rnd=(a=1,b=0)=>b+Math.random()*a;
const GX=[1,-1,0,0,1,-1,1,-1],GZ=[0,0,1,-1,1,1,-1,-1];
class Grid{
  constructor(M){this.s=.5;this.W=Math.floor(M.W/this.s)-1;this.L=Math.floor(M.L/this.s)-1;this.ox=-(this.W-1)*this.s/2;this.oz=-(this.L-1)*this.s/2;this.f=new Uint8Array(this.W*this.L);/* how high the ground is */this.y=new Float32Array(this.W*this.L);const t=new Actor();
    for(let j=0;j<this.L;j++)for(let i=0;i<this.W;i++){const x=this.ox+i*this.s,z=this.oz+j*this.s,h=this.y[j*this.W+i]=lift(x,z,HALF),b=t.hits(x,h+.02,z,1.78);this.f[j*this.W+i]=b?1:0}}
  // from one square to the next: up or down one stair at most
  ok(a,b){return!this.f[b]&&Math.abs(this.y[a]-this.y[b])<.47}
  id(x,z){return clamp(Math.round((z-this.oz)/this.s),0,this.L-1)*this.W+clamp(Math.round((x-this.ox)/this.s),0,this.W-1)}
  at(i){return[this.ox+(i%this.W)*this.s,this.oz+Math.floor(i/this.W)*this.s]}
  near(i){if(!this.f[i])return i;let b=-1,bd=1e9;const[x,z]=this.at(i);for(let k=0;k<this.f.length;k++)if(!this.f[k]){const[a,c]=this.at(k),d=(a-x)**2+(c-z)**2;if(d<bd){bd=d;b=k}}return b}
  path(a,b,xc){a=this.near(a);b=this.near(b);const n=this.f.length,g=new Float32Array(n).fill(1e9),pr=new Int32Array(n).fill(-1),W=this.W,bi=b%W,bj=Math.floor(b/W),h=i=>{const x=i%W-bi,z=(i-i%W)/W-bj;return Math.sqrt(x*x+z*z)},qi=[],qf=[],/* the open squares, cheapest on top */push=(k,v)=>{let i=qi.length;while(i){const u=i-1>>1;if(qf[u]<=v)break;qi[i]=qi[u];qf[i]=qf[u];i=u}qi[i]=k;qf[i]=v},pop=()=>{const r=qi[0],k=qi.pop(),v=qf.pop(),m=qi.length;if(m){let i=0;for(;;){let c=2*i+1;if(c>=m)break;if(c+1<m&&qf[c+1]<qf[c])c++;if(qf[c]>=v)break;qi[i]=qi[c];qf[i]=qf[c];i=c}qi[i]=k;qf[i]=v}return r},done=new Uint8Array(n),/* how hot each square is, looked up once a route */ft=fires&&fires.fire.some(f=>f&&f.on)?new Float32Array(n).fill(-1):null,hot=k=>ft[k]<0?ft[k]=fires.near(...this.at(k))*14:ft[k];g[a]=0;push(a,h(a));
    while(qi.length){const c=pop();if(c===b)break;if(done[c])continue;done[c]=1;const cx=c%W;
      for(let e=0;e<8;e++){const dx=GX[e],dz=GZ[e],w=e<4?1:1.42,x=cx+dx,k=c+dx+dz*W;if(x<0||x>=W||k<0||k>=n||!this.ok(c,k))continue;if(dx&&dz&&!(this.ok(c,c+dx)&&this.ok(c,c+dz*W)&&this.ok(c+dx,k)&&this.ok(c+dz*W,k)))continue;const v=g[c]+w+(ft?hot(k):0)+(xc?xc(k):0);if(v<g[k]-1e-4){g[k]=v;pr[k]=c;done[k]=0;push(k,v+h(k))}}}
    const r=[];for(let c=b;c>=0&&c!==a;c=pr[c])r.push(this.at(c));return r.reverse()}
}
// What a player learns about an arena: places a metre apart, which ones touch, and which ones see each other. Worked out once per arena
class Field{
  constructor(M){const g=this.g=new Grid(M),W=g.W,st=(a,b)=>b>=0&&b<g.f.length&&g.ok(a,b),id=new Int32Array(g.f.length).fill(-1),X=[],q=[],d8=[[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,2],[2,-2],[-2,-2]];
    const free=(i,dx,dz)=>{const x=i%W+dx;if(x<0||x>=W)return false;const h=i+dx/2+dz/2*W,k=i+dx+dz*W;if(!st(i,h)||!st(h,k))return false;if(!dx||!dz)return true;const a=i+dx/2,b=i+dz/2*W,c=i+dx+dz/2*W,d=i+dx/2+dz*W;return st(i,a)&&st(i,b)&&st(h,c)&&st(h,d)&&st(a,h)&&st(c,k)&&st(d,k)},ok=i=>i>=0&&i<g.f.length&&!g.f[i];
    // only places you can walk to from where a round starts
    let s=g.near(g.id(...M.spawn));if(s%W%2)s+=ok(s+1)?1:-1;if(Math.floor(s/W)%2)s+=ok(s+W)?W:-W;s=g.near(s);id[s]=0;X.push(s);q.push(s);
    while(q.length){const c=q.pop();for(const[dx,dz]of d8)if(free(c,dx,dz)){const k=c+dx+dz*W;if(id[k]<0){id[k]=X.length;X.push(k);q.push(k)}}}
    const n=this.n=X.length;this.x=new Float32Array(n);this.z=new Float32Array(n);this.y=new Float32Array(n);X.forEach((i,k)=>{[this.x[k],this.z[k]]=g.at(i);this.y[k]=g.y[i]});
    this.nb=X.map(i=>d8.filter(([a,b])=>free(i,a,b)).map(([a,b])=>id[i+a+b*W]));
    const v=this.v=new Uint8Array(n*n),Y=this.y,top=Math.max(...Y)+1.6,B=BOX.filter(b=>b.a[1]<top&&b.b[1]>1.6).flatMap(b=>[b.a[0],b.b[0],b.a[2],b.b[2],b.a[1],b.b[1]]),m=B.length;/* both ends are at eye height, above their own ground */for(let i=0;i<n;i++){v[i*n+i]=1;const x=this.x[i],z=this.z[i];for(let j=0;j<i;j++){const dx=this.x[j]-x||1e-9,dz=this.z[j]-z||1e-9;const ey=Y[i]+1.6,dy=Y[j]-Y[i];let see=1;for(let k=0;k<m;k+=6){const p=(B[k]-x)/dx,q=(B[k+1]-x)/dx,r=(B[k+2]-z)/dz,s=(B[k+3]-z)/dz,p0=dx>0?p:q,p1=dx>0?q:p,r0=dz>0?r:s,r1=dz>0?s:r,lo=p0>r0?p0:r0,hi=p1<r1?p1:r1;if(lo<hi&&lo>0&&lo<1){const u=ey+dy*lo,w=ey+dy*(hi<1?hi:1);if((u>w?u:w)>B[k+4]&&(u<w?u:w)<B[k+5]){see=0;break}}}if(see)v[i*n+j]=v[j*n+i]=1}}
    // nearest place for every square of the fine grid
    this.to=new Int16Array(g.f.length);for(let i=0;i<g.f.length;i++){const[x,z]=g.at(i);let m=0,md=1e9;for(let k=0;k<n;k++){const d=(this.x[k]-x)**2+(this.z[k]-z)**2;if(d<md){md=d;m=k}}this.to[i]=m}}
  cell(x,z){return this.to[this.g.id(x,z)]}
  sees(a,b){return this.v[a*this.n+b]}
  d(a,b){return Math.hypot(this.x[a]-this.x[b],this.z[a]-this.z[b])}
}
const FIELDS=new Map(),field=M=>{if(!FIELDS.has(M))FIELDS.set(M,new Field(M));return FIELDS.get(M)};
class Bot{
  constructor(a,lv,M){this.a=a;this.L=LEVELS[lv];this.M=M;const F=this.F=field(M);this.grid=F.g;this.b=new Float32Array(F.n);this.q=new Float32Array(F.n);
    this.heat=new Float32Array(F.n);// where you like to go, remembered for the whole duel
    this.mood={rush:rnd(1,.5),hold:rnd(1,.4),flank:rnd(1,.5),peek:rnd(1,.6)};this.reset(1)}
  reset(side){this.side=side;this.seen=0;this.see=false;this.last=null;this.path=[];this.nx=this.ny=0;this.vx=this.vy=0;this.sd=Math.random()<.5?1:-1;this.aimHead=Math.random()<this.L.head;this.burst=0;this.lost=0;this.heard=0;this.quiet=9;this.need=0;
    this.pl=null;this.lastK='';this.mindT=0;this.ph='go';this.pT=0;this.hpWas=100;this.stuck=this.unT=0;this.met=false;this.wait=rnd(.35);this.glance=null;this.show=Math.random();this.age=0;this.crc=0;this.run=0;this.stT=0;this.am=0;this.gx=this.gy=0;
    const s=this.M.spawn;this.b.fill(0);this.peak=this.F.cell(-side*s[0],-side*s[1]);this.b[this.peak]=1;this.sure=1;this.warm()}
  // a noise: your steps, a shot (sure), a bottle breaking
  hear(p,sure){if(this.see)return;const e=sure?.6:2,F=this.F,b=this.b;this.last=new V3(p.x+(Math.random()-.5)*e,0,p.z+(Math.random()-.5)*e);const r=sure?1.3:2.4;let s=0;
    for(let k=0;k<F.n;k++){const g=Math.exp(-((F.x[k]-this.last.x)**2+(F.z[k]-this.last.z)**2)/(r*r));this.q[k]=g;s+=g}for(let k=0;k<F.n;k++)b[k]=b[k]*.15+this.q[k]/(s||1)*.85;
    const o=this.peak;this.heard=1.4;this.top();if(F.d(o,this.peak)>4&&this.pl&&this.pl.age>.7&&this.pl.k!=='back')this.pl.t=Math.min(this.pl.t,rnd(.3,.1))}
  top(){const F=this.F,b=this.b;let m=0;for(let k=1;k<F.n;k++)if(b[k]>b[m])m=k;this.peak=m;let s=0;for(let k=0;k<F.n;k++)if(F.d(k,m)<3)s+=b[k];this.sure=s}
  // five times a second: you may have moved, but you are not where it is looking
  mind(foe){const F=this.F,n=F.n,b=this.b,q=this.q,a=this.a,c=F.cell(a.p.x,a.p.z);if(this.see){b.fill(0);this.peak=F.cell(foe.p.x,foe.p.z);b[this.peak]=1;this.sure=1;return}
    const w=this.L.iq*1.5;q.fill(0);for(let k=0;k<n;k++){const v=b[k];if(v<1e-6)continue;const N=F.nb[k];let s=0;for(const j of N)s+=1+w*this.heat[j];q[k]+=v*.45;for(const j of N)q[j]+=v*.55*(1+w*this.heat[j])/(s||1)}
    let sum=0;const out=.45-.38*this.L.iq;for(let k=0;k<n;k++){if(q[k]&&F.v[c*n+k]&&Math.abs(wrap(Math.atan2(a.p.x-F.x[k],a.p.z-F.z[k])-a.yaw))<.95)q[k]*=out;sum+=q[k]}
    if(sum<.004){sum=0;for(let k=0;k<n;k++){q[k]=F.v[c*n+k]?0:1+this.heat[k];sum+=q[k]}}for(let k=0;k<n;k++)b[k]=q[k]/(sum||1);this.top();this.angle(c)}
  // keep the crosshair on the edge you are most likely to step out from, as seen from where it will be in a moment
  angle(c){const F=this.F,n=F.n,b=this.b,a=this.a,p=this.path[Math.min(2,this.path.length-1)],m=p?F.cell(p[0],p[1]):c;let best=-1,bs=.004;
    for(let k=0;k<n;k++){if(!F.v[m*n+k]||F.d(c,k)<1.6)continue;let s=b[k]*.5;for(const j of F.nb[k])if(!F.v[m*n+j])s+=b[j];if(s<bs*.7)continue;const t=Math.abs(wrap(Math.atan2(a.p.x-F.x[k],a.p.z-F.z[k])-a.yaw));s*=(k===this.ang?1.35:1)/(1+t*.4);if(s>bs){bs=s;best=k}}this.ang=best;this.risk=best<0?0:bs}
  look(){const a=this.a,F=this.F;if(this.glance&&this.glT>0)return this.glance;if(this.ang>=0)return new V3(F.x[this.ang],F.y[this.ang]+1.62,F.z[this.ang]);
    if(this.path.length){let l=0,q=[a.p.x,a.p.z];for(const p of this.path){l+=Math.hypot(p[0]-q[0],p[1]-q[1]);q=p;if(l>4.5)break}if(Math.hypot(q[0]-a.p.x,q[1]-a.p.z)>.8)return new V3(q[0],this.gy0(q)+1.62,q[1])}
    if(F.d(this.peak,F.cell(a.p.x,a.p.z))>1)return new V3(F.x[this.peak],F.y[this.peak]+1.62,F.z[this.peak]);return new V3(0,a.p.y+1.62,-this.side*this.M.L*.3)}
  /* ---------- plans ---------- */
  route(k,hide){const F=this.F,g=this.grid,a=this.a,T=this.peak,n=F.n;this.path=g.path(g.id(a.p.x,a.p.z),g.id(F.x[k],F.z[k]),hide?i=>F.v[T*n+F.to[i]]?hide:0:null);return this.path.length>0}
  // nearest place out of sight of k
  cover(k,max){const F=this.F,a=this.a,c=F.cell(a.p.x,a.p.z);let m=-1,md=max;for(let j=0;j<F.n;j++)if(!F.sees(j,k)){const d=F.d(j,c)+rnd(.8)+(F.d(j,k)<F.d(c,k)-1?2:0);if(d<md){md=d;m=j}}return m}
  choose(){const F=this.F,a=this.a,L=this.L,T=this.peak,c=F.cell(a.p.x,a.p.z),d=F.d(c,T),sn=a.G.c==='sniper',sm=a.G.c==='smg',low=a.hp<40,M=this.mood;
    const w={rush:M.rush*(sm?1.7:sn?.45:1)*(low?.4:1)*(d>12?1.4:1),flank:M.flank*(.25+L.iq)*(low?.7:1),hold:M.hold*(sn?1.6:sm?.35:.6)*(low?1.5:1)*(this.age<4?.5:1),peek:d<16&&this.sure>.3?M.peek*(.2+L.iq)*1.5*(sn?1.3:1):0};
    if(this.late){w.hold=0;w.flank*=.4;w.rush*=2}if(w[this.lastK])w[this.lastK]*=.35;let s=0;for(const k in w)s+=w[k];s*=Math.random();let k='rush';for(const j in w)if((s-=w[j])<=0){k=j;break}
    this.start(k)||this.start('rush')||(this.pl={k:'rush',t:.4,age:0})}
  start(k){const F=this.F,a=this.a,T=this.peak,n=F.n,c=F.cell(a.p.x,a.p.z),b=this.b,p={k,t:4,age:0,at:0};
    if(k==='rush'){// towards a place you could be, not always the likeliest
      let s=Math.random(),g=T;if(!this.late)for(let j=0;j<n;j++)if((s-=b[j])<=0){g=j;break}if(F.d(g,c)<1.5)g=Math.floor(Math.random()*n);if(!this.route(g,0))return false;p.walk=this.sure>.4&&F.d(c,T)<11&&Math.random()<.3}
    else if(k==='flank'){let m=-1,ms=-9;const A=Math.atan2(F.x[c]-F.x[T],F.z[c]-F.z[T]);for(let j=0;j<n;j+=1+Math.floor(Math.random()*3)){const d=F.d(j,T);if(d<3.5||d>10)continue;const s=Math.abs(wrap(Math.atan2(F.x[j]-F.x[T],F.z[j]-F.z[T])-A))+(F.sees(j,T)?.5:0)+rnd(.7)-F.d(j,c)*.05;if(s>ms){ms=s;m=j}}if(m<0||!this.route(m,2.5))return false;p.t=6;p.walk=Math.random()<.25*this.L.iq}
    else if(k==='hold'){// a spot that watches the ways out from where you are, with somewhere to hide one step away
      let m=-1,ms=0;for(let i=0;i<46;i++){const j=Math.floor(Math.random()*n),d=F.d(j,c);if(d>9||F.d(j,T)<5)continue;let s=0;for(let h=0;h<26;h++){const q=Math.floor(Math.random()*n),e=F.d(q,T);if(e<8&&F.sees(j,q))s+=1-e*.08}s*=F.nb[j].some(h=>!F.sees(h,T))?1.5:1;s*=1-d*.05;if(s>ms){ms=s;m=j}}if(m<0||m!==c&&!this.route(m,1))return false;p.spot=m;p.t=8;p.stay=a.G.c==='sniper'?rnd(2.6,1.8):rnd(2,.9)}
    else if(k==='peek'){let m=-1,h=-1,md=6;for(let j=0;j<n;j++)if(F.sees(j,T)){const d=F.d(j,c)+rnd(1.6);if(d<md)for(const q of F.nb[j])if(!F.sees(q,T)){md=d;m=j;h=q;break}}if(m<0)return false;p.out=m;p.in=h;p.n=1+Math.floor(rnd(2.6));p.t=5;p.st=0;p.w=0;this.route(h,1)}
    else if(k==='back'){const m=this.cover(T,9);if(m<0||!this.route(m,2)&&m!==c)return false;p.t=2.6;p.stay=rnd(.8,.25)}
    this.pl=p;this.lastK=k;return true}
  // world direction to keys
  mv(x,z){const a=this.a,l=Math.hypot(x,z)||1,s=Math.sin(a.yaw),c=Math.cos(a.yaw);a.in.f=(-x*s-z*c)/l;a.in.s=(x*c-z*s)/l}
  brake(){const a=this.a,I=a.in,r=a.v.x*Math.cos(a.yaw)-a.v.z*Math.sin(a.yaw),f=-a.v.x*Math.sin(a.yaw)-a.v.z*Math.cos(a.yaw);I.s=Math.abs(r)>.9?-Math.sign(r):0;I.f=Math.abs(f)>.9?-Math.sign(f):0}
  gy0(q){const g=this.grid;return g.y[g.id(q[0],q[1])]}
  // is the straight line on the floor free, with no drop or ledge on the way
  open(x,z){const g=this.grid,a=this.a,dx=x-a.p.x,dz=z-a.p.z,d=Math.hypot(dx,dz),n=Math.ceil(d/.22);let o=g.id(a.p.x,a.p.z);for(let i=1;i<=n;i++){const k=g.id(a.p.x+dx*i/n,a.p.z+dz*i/n);if(!g.ok(o,k))return false;o=k}return true}
  // along the route, cutting corners the way people do. True once there
  go(dt){const a=this.a,P=this.path;/* caught on a corner: back to the middle of the square first, or the next route rubs along it again */if(this.unT>0&&P.length){this.unT-=dt;this.mv(this.un[0]-a.p.x,this.un[1]-a.p.z);return false}while(P.length&&Math.hypot(P[0][0]-a.p.x,P[0][1]-a.p.z)<.32)P.shift();if(!P.length)return true;
    if((this.cutT=(this.cutT||0)-dt)<=0){this.cutT=.1;let i=Math.min(P.length-1,9);while(i>0&&!this.open(P[i][0],P[i][1]))i--;if(i)P.splice(0,i)}
    this.mv(P[0][0]-a.p.x,P[0][1]-a.p.z);this.stuck=clamp(this.stuck+(a.speed<.5?dt:-dt*2),0,1);if(this.stuck>.45){this.stuck=0;this.path=[];const g=this.grid;this.un=g.at(g.near(g.id(a.p.x,a.p.z)));this.unT=.3;this.cutT=.6;if(this.pl)this.pl.t=0}return false}
  act(dt){const a=this.a,F=this.F,I=a.in,c=F.cell(a.p.x,a.p.z);if(this.wait>0){this.wait-=dt;return}if(!this.pl||(this.pl.t-=dt)<=0)this.choose();const p=this.pl;p.age+=dt;const far=F.d(c,this.peak);
    if(p.k==='rush'||p.k==='flank'){if(this.go(dt)){this.pl.t=0;return}if(p.walk&&far<11)I.walk=1;
      // now and then a look over the shoulder or a short stop to listen
      if(this.heard<-1&&this.sure<.35&&Math.random()<dt*.35)this.wait=rnd(.35,.12);if((this.glT=(this.glT||0)-dt)<-3&&this.sure<.3&&Math.random()<dt*.4){this.glT=rnd(.3,.3);const y=a.yaw+(Math.random()<.5?1:-1)*rnd(.9,.9);this.glance=new V3(a.p.x-Math.sin(y)*6,a.p.y+1.6,a.p.z-Math.cos(y)*6)}}
    else if(p.k==='hold'){if(!p.on){if(this.go(dt)){p.on=1;p.t=p.stay;p.j=rnd(.8,.3);p.cr=Math.random()<.3}}
      else{// never a statue: small steps out and back, up and down
        I.crouch=p.cr?1:0;if(this.path.length){if(this.go(dt))p.j=rnd(.8,.3)}else if((p.j-=dt)<=0){const N=F.nb[p.spot],to=c!==p.spot?p.spot:N[Math.floor(Math.random()*N.length)];this.path=[[F.x[to],F.z[to]]];p.cr=Math.random()<.22}
        else this.brake()}}
    else if(p.k==='peek'){// st 0 to the hiding place, 1 wait, 2 out, 3 look
      if(p.st===0){if(this.go(dt)){p.st=1;p.w=rnd(.4,.1)}}else if(p.st===1){this.brake();if((p.w-=dt)<=0){p.st=2;this.path=[[F.x[p.out],F.z[p.out]]];p.w=rnd(.22,.04)}}
      else if(p.st===2){if(this.go(dt))p.st=3}else{this.brake();if((p.w-=dt)<=0){if(--p.n<=0)p.t=0;else{p.st=0;this.path=[[F.x[p.in],F.z[p.in]]]}}}}
    else if(this.go(dt)){this.brake();I.crouch=p.stay>.5?1:0;if((p.stay-=dt)<=0&&a.relT<=.25)p.t=0;else p.t=Math.max(p.t,.1)}}
  /* ---------- in a fight ---------- */
  // steps: run a little, stop dead, shoot, run again. Which way and how long changes every time
  duel(dt,foe,to){const a=this.a,I=a.in,L=this.L,F=this.F,d=to.length(),sn=a.G.c==='sniper',ux=to.x/(Math.hypot(to.x,to.z)||1),uz=to.z/(Math.hypot(to.x,to.z)||1);
    const busy=a.relT>0||a.ammo===0||sn&&a.gapT>.4;this.rg=!sn&&(d<3.5||a.G.c==='smg'&&d<8||a.G.c==='pistol'&&d<6);
    if(a.hp<this.hpWas-4&&this.ph==='stop'&&Math.random()<.2+.6*L.iq)this.pT=0;this.hpWas=a.hp;
    this.stT=this.ph==='stop'?this.stT+dt:0;if((this.pT-=dt)<=0||busy&&this.ph==='stop'||this.stT>1.5-.6*L.iq){
      if(this.ph!=='stop'&&!busy){this.ph='stop';this.stT=0;this.guess();this.pT=rnd(L.stop[0],L.stop[1])*(a.G.auto?1:.75)+(sn?.25:0);this.burst=1+Math.floor(Math.random()*(d<9?9:4));this.crc=a.G.auto&&d<18&&Math.random()<.16+.1*L.iq}
      else{const T=F.cell(foe.p.x,foe.p.z),run=busy||a.hp<38&&foe.hp>a.hp;let m=-1;this.crc=0;if(run&&Math.random()<L.iq*(busy?.9:.55))m=this.cover(T,busy?5.5:4.5);
        if(m>=0){this.peak=T;this.route(m,1)}if(m>=0&&this.path.length){this.ph='cover';this.pT=1.3}
        else{this.ph='go';this.pT=rnd(L.go[1],L.go[0]);this.run=this.run>1||Math.random()<.35+.4*L.strafe?(this.sd*=-1,0):this.run+1;
          this.fwd=sn||d<4?rnd(.5,-.5):a.G.c==='smg'||d>18?rnd(.8,.1):rnd(1,-.4);if(foe.relT>0||foe.kn)this.fwd+=.5*L.iq;
          const at=s=>this.open(a.p.x+(-uz*s+ux*this.fwd)*1.3,a.p.z+(ux*s+uz*this.fwd)*1.3);if(!at(this.sd)){if(at(-this.sd))this.sd*=-1;else this.fwd=this.open(a.p.x-ux*1.3,a.p.z-uz*1.3)?-3:3}
          if(!sn&&d<12&&Math.random()<.07)I.jump=1}}}
    if(this.ph==='go')this.mv(-uz*this.sd+ux*this.fwd,ux*this.sd+uz*this.fwd);else if(this.ph==='cover'){if(this.go(dt))this.pT=0}else this.brake();
    I.crouch=this.ph==='stop'&&this.crc?1:0;if(sn&&!a.zoom&&a.gapT<=.3&&this.ph!=='cover')a.setZoom()}
  tick(dt,foe,live){const a=this.a,I=a.in,L=this.L;I.f=I.s=0;I.fire=0;I.walk=0;I.crouch=0;I.jump=0;
    if(a.dead||!live){this.after=foe.dead&&!a.dead?(this.after||0)+dt:0;if(this.after>.5&&this.after<2.1&&this.show<.4)I.crouch=Math.floor(this.after/.17)%2;this.spin(dt,null);return}
    this.age+=dt;this.late=this.age>40;
    const eye=a.eye(),fh=new V3(foe.p.x,foe.p.y+lerp(1.7,1.24,foe.cr),foe.p.z),fc=new V3(foe.p.x,foe.p.y+lerp(1.25,.85,foe.cr),foe.p.z);
    const to=fh.clone().sub(eye),ang=Math.abs(wrap(Math.atan2(-to.x,-to.z)-a.yaw)),h=!foe.dead&&ang<1.15&&clear(eye,fh),c=!foe.dead&&ang<1.15&&clear(eye,fc),vis=h||c;
    this.heard-=dt;this.quiet+=dt;if((this.mindT-=dt)<=0){this.mindT=.2;this.mind(foe)}
    if(vis){if(!this.see){this.see=true;this.seen=0;this.guess();this.need=L.react*(.8+Math.random()*.5)*(this.heard>0?.85:1);this.ph='go';this.pT=Math.random()<.5?0:rnd(.2);if(!this.met){this.met=true;this.learn(foe)}}this.seen+=dt;this.lost=0;this.quiet=0;this.last=foe.p.clone()}
    else if(this.see){this.lost+=dt;if(this.lost>.35){this.see=false;this.aimHead=Math.random()<L.head;this.lose(foe)}}
    let tgt=null;
    if(this.see&&this.seen>this.need){const lag=L.react*.35,t=(h&&(this.aimHead||!c)?fh:fc).clone();// a hand following a moving target trails behind it. Better players lead the target by about as much
      if(vis){const ld=1.56/(L.spd*1.55)*(.3+.62*L.ctl);t.x+=(foe.v.x-a.v.x)*ld-foe.v.x*lag*.3;t.z+=(foe.v.z-a.v.z)*ld-foe.v.z*lag*.3;this.aimAt=t}tgt=vis?t:this.aimAt||t;if(a.kn===1)a.swap(a.lo[0]&&a.mags[0]>0?0:1);this.duel(dt,foe,to)}
    else{// until it has understood what it saw it carries on with what it was doing
      this.act(dt);tgt=this.look();if(!this.see)this.kit()}
    // walk out of a fire before anything else
    if(fires&&fires.near(a.p.x,a.p.z)>0){if((this.escT=(this.escT||0)-dt)<=0||!this.esc||Math.hypot(this.esc[0]-a.p.x,this.esc[1]-a.p.z)<.3){this.escT=.15;let b=null,bd=1e9;const g=this.grid;for(let i=0;i<g.f.length;i++)if(!g.f[i]){const[x,z]=g.at(i),d=(x-a.p.x)**2+(z-a.p.z)**2;if(d<bd&&!fires.near(x,z)){bd=d;b=[x,z]}}this.esc=b&&(g.path(g.id(a.p.x,a.p.z),g.id(...b))[0]||b)}if(this.esc){const q=this.esc,dx=q[0]-a.p.x,dz=q[1]-a.p.z,d=Math.hypot(dx,dz)||1;I.f=(-dx*Math.sin(a.yaw)-dz*Math.cos(a.yaw))/d;I.s=(dx*Math.cos(a.yaw)-dz*Math.sin(a.yaw))/d;I.crouch=I.walk=0;this.path=[]}}
    // empty in the middle of a fight: pistol out. Back to the main gun once it is quiet
    if(a.slot===0&&a.ammo===0&&this.see&&a.mags[1]>0&&a.relT<=0){a.swap(1)}else if(a.slot===1&&a.lo[0]&&!this.see&&this.quiet>.9&&a.relT<=0){a.swap(0)}
    this.spin(dt,tgt);
    // pull the trigger only when the sights are close enough
    if(a.ammo<this.am){this.burst--;if(this.ph==='stop')this.pT=Math.max(this.pT,this.burst>0&&a.G.auto?.14:.03)}this.am=a.ammo;
    // ready a step early: a gun that is still kicking only fires on every second step, so canFire() here would always say no
    if(tgt&&this.see&&this.seen>this.need&&vis&&!a.kn&&a.gapT<=TICK&&a.drawT<=TICK&&a.relT<=0&&a.ammo>0){const d=to.length(),half=Math.atan2(this.aimHead&&h?.13:.24,d)/D2R,e=Math.hypot(this.ex,this.ey)/D2R;// the longer it has held its fire, the less perfect the shot has to be
      const held=Math.min(a.since,this.seen-this.need),wait=clamp((held-.4)/.9,0,1),loose=clamp((held-.55)/.8,0,1)*1.3,still=a.speed<a.G.run*(.36+wait*.24)&&a.ground;const on=a.G.auto&&a.since<.2&&this.burst>0?2.4:1;if(e<on*half*(1+wait*.8)+on*L.tol*(.55*(1+wait)+loose)&&(still||this.rg)&&(!a.G.scope||a.zoom&&a.zoomT>.14||d<4)){if(a.G.auto){if(this.burst>0){I.fire=1}else if(a.since>.36){this.burst=1+Math.floor(Math.random()*(d<9?9:4))}}else if(a.since>a.G.gap+(a.G.scope?0:.05+Math.random()*.1/L.strafe))I.fire=1}}
    if(a.ammo===0&&a.relT<=0&&!a.kn){a.reload()&&this.onReload&&this.onReload()}}
  // you got away: go after you, wait for you to come back, or use the time to get safe
  lose(foe){const a=this.a,F=this.F,L=this.L;this.ph='go';this.pT=0;this.mindT=.2;const x=foe.v.x*.3,z=foe.v.z*.3;this.b.fill(0);this.b[this.peak=F.cell(this.last.x+x,this.last.z+z)]=1;this.sure=1;this.angle(F.cell(a.p.x,a.p.z));
    const weak=a.hp<40||a.ammo<a.G.mag*.25||a.relT>0,r=Math.random();if(weak&&r<.25+.65*L.iq&&this.start('back'))return;if(r<.4&&this.start('peek'))return;this.wait=Math.random()<.4?rnd(.45,.1):0;this.choose()}
  // remember where you were first met, from your side of the arena
  learn(foe){const F=this.F;const x=foe.p.x*this.side,z=foe.p.z*this.side;this.spots=(this.spots||[]).slice(-5);this.spots.push([x,z]);this.warm()}
  warm(){const F=this.F,S=this.spots||[];for(let k=0;k<F.n;k++){let h=0;for(const[x,z]of S)h+=Math.exp(-((F.x[k]-x*this.side)**2+(F.z[k]-z*this.side)**2)/6);this.heat[k]=h}}
  // hands while nobody is in sight: reload, scope, knife out for a long run, hop on a straight
  kit(){const a=this.a,I=a.in,p=this.pl,F=this.F,far=F.d(F.cell(a.p.x,a.p.z),this.peak);if(a.kn===2)return;const run=p&&(p.k==='rush'||p.k==='flank')&&!p.walk;
    if(a.G.scope&&!a.kn){const s=p&&p.k==='hold'&&p.on&&far>6;if(s&&!a.zoom&&a.zoomT>.3)a.setZoom();else if(!s&&a.zoom&&this.quiet>.6){a.zoom=0;a.zoomT=0}}
    if(!a.kn&&a.relT<=0&&(a.ammo===0||a.ammo<a.G.mag*.4&&this.quiet>.5||a.ammo<a.G.mag*.8&&this.quiet>3&&far>9))a.reload()&&this.onReload&&this.onReload();
    if(a.kn===1){if(!run||far<11.5||this.heard>0&&far<15||this.risk>.12)a.swap(a.lo[0]?0:1)}else if(run&&far>14&&this.quiet>2.5&&this.heard<=0&&a.relT<=0&&this.show>.2)a.swap(2);
    if(a.kn===1&&a.speed>5&&this.path.length&&this.show>.45&&RULE.bh){const q=this.path[0];if(Math.hypot(q[0]-a.p.x,q[1]-a.p.z)>3.2)I.jump=1}}
  // where it thinks you are is a little off. A new guess with every burst, slowly put right
  guess(){const r=()=>Math.random()+Math.random()+Math.random()-1.5,m=this.L.miss*1.6*D2R;this.gx=r()*m;this.gy=r()*m*.6}
  spin(dt,t){const a=this.a,L=this.L;if(!t){this.ex=this.ey=9;return}const e=a.eye(),dx=t.x-e.x,dy=t.y-e.y,dz=t.z-e.z;
    // slow drifting error, bigger just after a fast flick
    const k=Math.min(1,dt*3.5),sh=L.shake*D2R*(1+Math.min(1.6,Math.hypot(this.vx,this.vy)*.35))*(this.see?1:.6);this.nx+=((Math.random()-.5)*2*sh*4.2-this.nx)*k;this.ny+=((Math.random()-.5)*2*sh*2.8-this.ny)*k;
    const gk=Math.exp(-dt*(.5+L.iq*.9));this.gx*=gk;this.gy*=gk;const r=a.recoil(),ty=Math.atan2(-dx,-dz)+(this.see?this.gx:0)+r[0]*D2R*L.ctl,tp=Math.atan2(dy,Math.hypot(dx,dz))+(this.see?this.gy:0)-r[1]*D2R*L.ctl;this.ex=wrap(ty-a.yaw);this.ey=tp-a.pitch;
    const w=(this.see?L.spd:Math.min(6,L.spd))*1.55,z=.78,ax=w*w*(this.ex+this.nx)-2*z*w*this.vx,ay=w*w*(this.ey+this.ny)-2*z*w*this.vy;this.vx=clamp(this.vx+ax*dt,-9,9);this.vy=clamp(this.vy+ay*dt,-6,6);a.yaw=wrap(a.yaw+this.vx*dt);a.pitch=clamp(a.pitch+this.vy*dt,-1.4,1.4)}
}
