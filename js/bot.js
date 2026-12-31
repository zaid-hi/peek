// Computer opponent. It only knows what it sees and hears. It keeps a map of where you could be, picks a plan from that
// (rush, flank, hold an angle, peek, fall back), and its aim has a reaction delay, overshoot and shake like a hand on a mouse.
// iq: how often it makes the clever choice. stop and go: seconds it stands to shoot and runs between bursts. cut: how often it takes a chance with the knife, and how long it dawdles before each swing
const LEVELS=[
 {n:'Easy',react:.6,spd:3,shake:3,miss:4.6,head:.1,tol:2.4,ctl:.15,strafe:.2,iq:.2,stop:[.4,.45],go:[.42,.45],cut:[.15,.4]},
 {n:'Medium',react:.38,spd:5,shake:1.9,miss:2.5,head:.35,tol:1.4,ctl:.5,strafe:.55,iq:.55,stop:[.22,.3],go:[.3,.38],cut:[.5,.16]},
 {n:'Hard',react:.27,spd:7.6,shake:1.1,miss:1.15,head:.65,tol:.85,ctl:.78,strafe:.85,iq:.85,stop:[.17,.24],go:[.24,.34],cut:[.75,.06]},
 {n:'Brutal',react:.19,spd:12,shake:.6,miss:.5,head:.9,tol:.5,ctl:.93,strafe:1,iq:1,stop:[.14,.2],go:[.2,.32],cut:[.9,0]}];
const rnd=(a=1,b=0)=>b+Math.random()*a;
// Keys that bring somebody to a point and stop them there, in the air too
function steer(a,x,z){const I=a.in,dx=x-a.p.x,dz=z-a.p.z,d=Math.hypot(dx,dz),w=Math.min(6,d*7)/(d||1),ex=dx*w-a.v.x,ez=dz*w-a.v.z,l=Math.hypot(ex,ez),s=Math.sin(a.yaw),c=Math.cos(a.yaw);if(l<.35){I.f=I.s=0;return}I.f=(-ex*s-ez*c)/l;I.s=(ex*c-ez*s)/l}
// One jump or drop, L: where to (x z y), b: the edges of the thing to land on, for the middle of a body, gap: there is nothing to walk on in between. True once there.
// Building an arena's map tries every one with this and the real movement, so what works there works in a fight
function hop(a,L){const p=a.p,dx=L.x-p.x,dz=L.z-p.z,d=Math.hypot(dx,dz)||1e-6,up=L.y-p.y;if(a.ground&&Math.abs(up)<.06&&d<.3)return true;steer(a,L.x,L.z);if(!a.ground||!L.b)return false;const ux=dx/d,uz=dz/d;
  if(up>.47){const b=L.b,s=Math.max(0,a.v.x*ux+a.v.z*uz),e=Math.max(ux>0?(b[0]-p.x)/ux:ux<0?(b[1]-p.x)/ux:0,uz>0?(b[2]-p.z)/uz:uz<0?(b[3]-p.z)/uz:0);/* just before it would bump into it */if(e<Math.max(.05,s*.24))a.in.jump=1}
  if(L.gap&&!a.hits(p.x+ux*.14,p.y-.12,p.z+uz*.14,.1))a.in.jump=1;return false}
const GX=[1,-1,0,0,1,-1,1,-1],GZ=[0,0,1,-1,1,1,-1,-1];
class Grid{
  constructor(M){this.s=.5;this.W=Math.floor(M.W/this.s)-1;this.L=Math.floor(M.L/this.s)-1;this.ox=-(this.W-1)*this.s/2;this.oz=-(this.L-1)*this.s/2;this.f=new Uint8Array(this.W*this.L);/* how high the ground is */this.y=new Float32Array(this.W*this.L);const t=new Actor();
    for(let j=0;j<this.L;j++)for(let i=0;i<this.W;i++){const x=this.ox+i*this.s,z=this.oz+j*this.s,h=this.y[j*this.W+i]=lift(x,z,HALF),b=t.hits(x,h+.02,z,1.78);this.f[j*this.W+i]=b?1:0}
    /* which of the eight ways out of each square are open, one bit each. Worked out once, routes ask thousands of times */const W=this.W,n=this.f.length,m=this.m=new Uint8Array(n);for(let c=0;c<n;c++)for(let e=0;e<8;e++){const dx=GX[e],dz=GZ[e],x=c%W+dx,k=c+dx+dz*W;if(x<0||x>=W||k<0||k>=n||!this.ok(c,k)||dx&&dz&&!(this.ok(c,c+dx)&&this.ok(c,c+dz*W)&&this.ok(c+dx,k)&&this.ok(c+dz*W,k)))continue;m[c]|=1<<e}}
  // from one square to the next: up or down one stair at most
  ok(a,b){return!this.f[b]&&Math.abs(this.y[a]-this.y[b])<.47}
  id(x,z){return clamp(Math.round((z-this.oz)/this.s),0,this.L-1)*this.W+clamp(Math.round((x-this.ox)/this.s),0,this.W-1)}
  // the square somebody really stands on. Beside a stair or a deck the nearest one can be up there while they are still down here
  foot(p){const i=this.id(p.x,p.z);if(this.f[i]||this.y[i]<p.y+.47)return i;let b=i,bd=1e9;const W=this.W;for(let z=-2;z<3;z++)for(let x=-2;x<3;x++){const k=i+x+z*W;if(k<0||k>=this.f.length||Math.abs(k%W-i%W)>2||this.f[k]||this.y[k]>=p.y+.47)continue;const q=this.at(k),d=(q[0]-p.x)**2+(q[1]-p.z)**2;if(d<bd){bd=d;b=k}}return b}
  at(i){if(i>=this.f.length)return this.P[i-this.f.length].at;return[this.ox+(i%this.W)*this.s,this.oz+Math.floor(i/this.W)*this.s]}
  near(i){if(!this.f[i])return i;let b=-1,bd=1e9;const[x,z]=this.at(i);for(let k=0;k<this.f.length;k++)if(!this.f[k]){const[a,c]=this.at(k),d=(a-x)**2+(c-z)**2;if(d<bd){bd=d;b=k}}return b}
  // numbers past the last square are places on top of things. Jumping up is only for getting to one of those, never a short cut
  path(a,b,xc){const N=this.f.length,ups=b>=N,hi=ups||a>=N;if(a<N)a=this.near(a);if(!ups)b=this.near(b);const n=hi?N+this.P.length:N,by=hi?new Map():null,g=new Float32Array(n).fill(1e9),pr=new Int32Array(n).fill(-1),W=this.W,[bx,bz]=ups?this.at(b):[0,0],bi=ups?(bx-this.ox)/this.s:b%W,bj=ups?(bz-this.oz)/this.s:Math.floor(b/W),h=i=>{if(i>=N)return 0;const x=i%W-bi,z=(i-i%W)/W-bj;return Math.sqrt(x*x+z*z)},qi=[],qf=[],/* the open squares, cheapest on top */push=(k,v)=>{let i=qi.length;while(i){const u=i-1>>1;if(qf[u]<=v)break;qi[i]=qi[u];qf[i]=qf[u];i=u}qi[i]=k;qf[i]=v},pop=()=>{const r=qi[0],k=qi.pop(),v=qf.pop(),m=qi.length;if(m){let i=0;for(;;){let c=2*i+1;if(c>=m)break;if(c+1<m&&qf[c+1]<qf[c])c++;if(qf[c]>=v)break;qi[i]=qi[c];qf[i]=qf[c];i=c}qi[i]=k;qf[i]=v}return r},done=new Uint8Array(n),/* how hot each square is, looked up once a route */ft=fires&&fires.fire.some(f=>f&&f.on)?new Float32Array(n).fill(-1):null,hot=k=>ft[k]<0?ft[k]=fires.near(...this.at(k))*14:ft[k];g[a]=0;push(a,h(a));
    while(qi.length){const c=pop();if(c===b)break;if(done[c])continue;done[c]=1;if(hi){const q=this.lk.get(c);if(q)for(const l of q){if(l.up&&!ups)continue;const v=g[c]+l.c;if(v<g[l.to]-1e-4){g[l.to]=v;pr[l.to]=c;by.set(l.to,l);done[l.to]=0;push(l.to,v+h(l.to))}}if(c>=N)continue}const ways=this.m[c];
      for(let e=0;e<8;e++){if(!(ways>>e&1))continue;const w=e<4?1:1.42,k=c+GX[e]+GZ[e]*W;const v=g[c]+w+(ft?hot(k):0)+(xc?xc(k):0);if(v<g[k]-1e-4){g[k]=v;pr[k]=c;if(hi)by.delete(k);done[k]=0;push(k,v+h(k))}}}
    if(hi&&g[b]>1e8)return[];const r=[];for(let c=b;c>=0&&c!==a;c=pr[c]){const l=hi&&by.get(c);r.push(l?[l.x,l.z,l]:this.at(c))}return r.reverse()}
}
// What a player learns about an arena: places a metre apart, which ones touch, and which ones see each other. Worked out once per arena
// can this square be walked to: its nearest place is right beside it and not up or down a ledge
const X0=(g,f,F,x,z)=>{const p=F.pt[f];return Math.hypot(p[0]-x,p[1]-z)<1.1&&Math.abs(p[2]-g.y[g.id(x,z)])<.47};
class Field{
  constructor(M){const g=this.g=new Grid(M),W=g.W,st=(a,b)=>b>=0&&b<g.f.length&&g.ok(a,b),id=new Int32Array(g.f.length).fill(-1),X=[],q=[],d8=[[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,2],[2,-2],[-2,-2]];
    const free=(i,dx,dz)=>{const x=i%W+dx;if(x<0||x>=W)return false;const h=i+dx/2+dz/2*W,k=i+dx+dz*W;if(!st(i,h)||!st(h,k))return false;if(!dx||!dz)return true;const a=i+dx/2,b=i+dz/2*W,c=i+dx+dz/2*W,d=i+dx/2+dz*W;return st(i,a)&&st(i,b)&&st(h,c)&&st(h,d)&&st(a,h)&&st(c,k)&&st(d,k)},ok=i=>i>=0&&i<g.f.length&&!g.f[i];
    // only places you can walk to from where a round starts
    let s=g.near(g.id(...M.spawn));if(s%W%2)s+=ok(s+1)?1:-1;if(Math.floor(s/W)%2)s+=ok(s+W)?W:-W;s=g.near(s);id[s]=0;X.push(s);q.push(s);
    while(q.length){const c=q.pop();for(const[dx,dz]of d8)if(free(c,dx,dz)){const k=c+dx+dz*W;if(id[k]<0){id[k]=X.length;X.push(k);q.push(k)}}}
    /* nearest place for every square of the fine grid. n0: how many are on the ground, the ones after that are on top of things */const n0=this.n0=X.length,A=X.map(i=>g.at(i));this.to=new Int16Array(g.f.length);for(let i=0;i<g.f.length;i++){const[x,z]=g.at(i);let m=0,md=1e9;for(let k=0;k<n0;k++){const d=(A[k][0]-x)**2+(A[k][1]-z)**2;if(d<md){md=d;m=k}}this.to[i]=m}
    this.pt=A.map((p,k)=>[p[0],p[1],g.y[X[k]]]);{const all=BOX;try{this.tops()}finally{BOX=all}}const P=g.P,n=this.n=n0+P.length;this.x=new Float32Array(n);this.z=new Float32Array(n);this.y=new Float32Array(n);A.forEach(([x,z],k)=>{this.x[k]=x;this.z[k]=z;this.y[k]=g.y[X[k]]});P.forEach((p,k)=>{this.x[n0+k]=p.x;this.z[n0+k]=p.z;this.y[n0+k]=p.y});
    this.nb=X.map(i=>d8.filter(([a,b])=>free(i,a,b)).map(([a,b])=>id[i+a+b*W]));/* from the top of something you can get down again */P.forEach((p,k)=>this.nb.push([...new Set(g.lk.get(g.f.length+k).map(l=>l.to<g.f.length?this.to[l.to]:n0+l.to-g.f.length))]));
    const v=this.v=new Uint8Array(n*n),Y=this.y,top=Math.max(...Y)+1.6,B=BOX.filter(b=>b.a[1]<top&&b.b[1]>1.6).flatMap(b=>[b.a[0],b.b[0],b.a[2],b.b[2],b.a[1],b.b[1]]),m=B.length;/* both ends are at eye height, above their own ground */for(let i=0;i<n;i++){v[i*n+i]=1;const x=this.x[i],z=this.z[i];for(let j=0;j<i;j++){const dx=this.x[j]-x||1e-9,dz=this.z[j]-z||1e-9;const ey=Y[i]+1.6,dy=Y[j]-Y[i];let see=1;for(let k=0;k<m;k+=6){const p=(B[k]-x)/dx,q=(B[k+1]-x)/dx,r=(B[k+2]-z)/dz,s=(B[k+3]-z)/dz,p0=dx>0?p:q,p1=dx>0?q:p,r0=dz>0?r:s,r1=dz>0?s:r,lo=p0>r0?p0:r0,hi=p1<r1?p1:r1;if(lo<hi&&lo>0&&lo<1){const u=ey+dy*lo,w=ey+dy*(hi<1?hi:1);if((u>w?u:w)>B[k+4]&&(u<w?u:w)<B[k+5]){see=0;break}}}if(see)v[i*n+j]=v[j*n+i]=1}}}
  // Things to stand on: crates, barrels, barriers, low walls, containers. Every way up, across and down is walked and jumped once with the real movement, and only the ones that work are kept
  tops(){const g=this.g,N=g.f.length,all=BOX,P=g.P=[],lk=g.lk=new Map(),t=new Actor(),T=all.filter(b=>!/^(floor|wall|net|deck|step|house|shade)$/.test(b.k)&&b.b[1]<3.4).map(b=>({b,h:b.b[1],r:[b.a[0]-HALF,b.b[0]+HALF,b.a[2]-HALF,b.b[2]+HALF]}));
    const near=(r,m)=>all.filter(q=>q.b[0]>r[0]-m&&q.a[0]<r[1]+m&&q.b[2]>r[2]-m&&q.a[2]<r[3]+m),link=(a,l)=>{if(!lk.has(a))lk.set(a,[]);lk.get(a).push(l)},add=p=>{const i=P.indexOf(p);return N+(i<0?P.push(p)-1:i)};
    // seconds it takes, 0 if it does not work or does not stay there
    const run=(x,y,z,L)=>{t.p.set(x,y,z);t.v.set(0,0,0);t.ground=true;t.cr=t.tag=t.yaw=0;for(let i=1;i<190;i++){t.in.jump=0;if(hop(t,L)){t.in.f=t.in.s=t.in.jump=0;for(let j=0;j<12;j++)t.tick(TICK,false);return Math.abs(t.p.y-L.y)<.06?i*TICK:0}t.tick(TICK,false);if(t.p.y<Math.min(y,L.y)-.3)return 0}return 0};
    for(const q of T){// where on top there is room for a body. With something on it, the rim
      const{b,h}=q,w=b.b[0]-b.a[0],d=b.b[2]-b.a[2],nx=Math.max(1,Math.round(w/1.7)),nz=Math.max(1,Math.round(d/1.7)),cx=(b.a[0]+b.b[0])/2,cz=(b.a[2]+b.b[2])/2,L=[];BOX=near(q.r,.5);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)L.push([b.a[0]+w*(i+.5)/nx,b.a[2]+d*(j+.5)/nz]);
      const ok=([x,z])=>!t.hits(x,h+.02,z,1.78);q.p=L.filter(ok);if(!q.p.length&&w<2&&d<2){const e=w/2+.3,f=d/2+.3;q.p=[[cx-e,cz],[cx+e,cz],[cx,cz-f],[cx,cz+f]].filter(ok)}q.big=w*d>.6;q.p=q.p.map(([x,z])=>({x,z,y:h,q,at:[x,z]}));
      // the floor around it, the closest square on each side
      const C=new Map(),i0=Math.ceil((q.r[0]-1-g.ox)/g.s),i1=Math.floor((q.r[1]+1-g.ox)/g.s),j0=Math.ceil((q.r[2]-1-g.oz)/g.s),j1=Math.floor((q.r[3]+1-g.oz)/g.s);
      for(let j=Math.max(0,j0);j<=Math.min(g.L-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(g.W-1,i1);i++){const k=j*g.W+i,[x,z]=g.at(k);if(g.f[k]||h-g.y[k]<.3)continue;const f=this.to[k],o=X0(g,f,this,x,z);if(!o)continue;for(const p of q.p){const d=Math.hypot(x-p.x,z-p.z);if(d>2.4)continue;const s=q.p.indexOf(p)*4+(Math.round(Math.atan2(z-p.z,x-p.x)/(Math.PI/2))+4)%4,c=C.get(s);if(!c||d<c.d)C.set(s,{k,x,z,d,p})}}
      q.c=[...C.values()]}
    const done=new Set(),open=[];const reach=p=>{if(!done.has(p)){done.add(p);open.push(p)}};
    for(const q of T){BOX=near(q.r,1.6);for(const c of q.c)if(q.h-g.y[c.k]<1.33){const L={x:c.p.x,z:c.p.z,y:q.h,b:q.r,up:1,fx:c.x,fz:c.z},s=run(c.x,g.y[c.k],c.z,L);if(s){L.to=add(c.p);L.c=s*11+7;link(c.k,L);reach(c.p)}}}
    while(open.length){const p=open.pop(),a=N+P.indexOf(p),r=p.q.r;for(const q of T){const up=q.h-p.y,gx=Math.max(q.r[0]-r[1],r[0]-q.r[1]),gz=Math.max(q.r[2]-r[3],r[2]-q.r[3]),gap=Math.max(gx,gz);if(up>1.33||up<-2.7||gap>1.3)continue;
        for(const e of q.p){const d=Math.hypot(e.x-p.x,e.z-p.z);if(e===p||d>(gap>0?3.8:2.6))continue;const L={x:e.x,z:e.z,y:e.y,b:q.r,gap:gap>0&&up>-.5,up:up>.47,fx:p.x,fz:p.z};BOX=near([Math.min(p.x,e.x),Math.max(p.x,e.x),Math.min(p.z,e.z),Math.max(p.z,e.z)],1);const s=run(p.x,p.y,p.z,L);if(s){L.to=add(e);L.c=s*11+(L.up||L.gap?5:0);link(a,L);reach(e)}}}
      BOX=near(r,1.6);for(const c of p.q.c)if(c.p===p){const L={x:c.x,z:c.z,y:g.y[c.k],to:c.k,fx:p.x,fz:p.z},s=run(p.x,p.y,p.z,L);if(s){L.c=s*11+1;link(a,L)}}if(!lk.has(a))lk.set(a,[])}
    BOX=all;
    // nobody is sent up where they could not get down from
    const safe=new Set(),down=i=>i<N||safe.has(i);for(let ch=1;ch;){ch=0;for(let i=N;i<N+P.length;i++)if(!safe.has(i)&&lk.get(i).some(l=>!l.up&&down(l.to))){safe.add(i);ch=1}}for(const[k,l]of lk)lk.set(k,l.filter(l=>down(l.to)))}
  // which of those somebody at p stands on or is just above, or -1
  top(p){const g=this.g;if(p.y<g.y[g.id(p.x,p.z)]+.3)return-1;let m=-1,mh=-1,md=0;g.P.forEach((q,i)=>{const r=q.q.r;if(q.y>p.y+.1||q.y<mh-.01||p.x<r[0]||p.x>r[1]||p.z<r[2]||p.z>r[3])return;const d=(q.x-p.x)**2+(q.z-p.z)**2;if(q.y>mh+.01||d<md){m=i;mh=q.y;md=d}});return m}
  // the place somebody at p is in, on top of things too
  in(p){const t=this.top(p);return t<0?this.cell(p.x,p.z):this.n0+t}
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
    this.pl=null;this.lastK='';this.mindT=0;this.ph='go';this.pT=0;this.hpWas=100;this.stuck=this.unT=0;this.met=false;this.wait=rnd(.35);this.glance=null;this.show=Math.random();this.age=0;this.crc=0;this.run=0;this.stT=0;this.am=0;this.gx=this.gy=0;this.up=-1;this.upT=0;this.upM=rnd(3,1.5);this.lp=null;this.kf=this.kc=null;this.kk=this.kT=0;this.kn=0;this.ksT=-9;
    const s=this.M.spawn;this.b.fill(0);this.peak=this.F.cell(-side*s[0],-side*s[1]);this.b[this.peak]=1;this.sure=1;this.warm()}
  // a noise: your steps, a shot (sure), a bottle breaking
  hear(p,sure){if(this.see)return;const e=sure?.6:2,F=this.F,b=this.b;this.last=new V3(p.x+(Math.random()-.5)*e,0,p.z+(Math.random()-.5)*e);const r=sure?1.3:2.4;let s=0;const u=F.top(p);
    for(let k=0;k<F.n;k++){const g=(k-F.n0===u&&u>=0?8:1)*Math.exp(-((F.x[k]-this.last.x)**2+(F.z[k]-this.last.z)**2)/(r*r));this.q[k]=g;s+=g}for(let k=0;k<F.n;k++)b[k]=b[k]*.15+this.q[k]/(s||1)*.85;
    const o=this.peak;this.heard=1.4;this.top();if(F.d(o,this.peak)>4&&this.pl&&this.pl.age>.7&&this.pl.k!=='back')this.pl.t=Math.min(this.pl.t,rnd(.3,.1))}
  top(){const F=this.F,b=this.b;let m=0;for(let k=1;k<F.n;k++)if(b[k]>b[m])m=k;this.peak=m;let s=0;for(let k=0;k<F.n;k++)if(F.d(k,m)<3)s+=b[k];this.sure=s}
  // five times a second: you may have moved, but you are not where it is looking
  mind(foe){const F=this.F,n=F.n,b=this.b,q=this.q,a=this.a,c=F.in(a.p);if(this.see){b.fill(0);this.peak=F.in(foe.p);b[this.peak]=1;this.sure=1;return}
    const w=this.L.iq*1.5;q.fill(0);for(let k=0;k<n;k++){const v=b[k];if(v<1e-6)continue;const N=F.nb[k];let s=0;for(const j of N)s+=1+w*this.heat[j];const st=k<F.n0?.45:.96;/* somebody up on a crate tends to stay there */q[k]+=v*st;for(const j of N)q[j]+=v*(1-st)*(1+w*this.heat[j])/(s||1)}
    let sum=0;const out=.45-.38*this.L.iq;for(let k=0;k<n;k++){if(q[k]&&F.v[c*n+k]&&Math.abs(wrap(Math.atan2(a.p.x-F.x[k],a.p.z-F.z[k])-a.yaw))<.95)q[k]*=out;sum+=q[k]}
    if(sum<.004){sum=0;for(let k=0;k<n;k++){q[k]=F.v[c*n+k]?0:1+this.heat[k];sum+=q[k]}}for(let k=0;k<n;k++)b[k]=q[k]/(sum||1);this.top();this.angle(c)}
  // keep the crosshair on the edge you are most likely to step out from, as seen from where it will be in a moment
  angle(c){const F=this.F,n=F.n,b=this.b,a=this.a,p=this.path[Math.min(2,this.path.length-1)],m=p?F.cell(p[0],p[1]):c;let best=-1,bs=.004;
    for(let k=0;k<n;k++){if(!F.v[m*n+k]||F.d(c,k)<1.6)continue;let s=b[k]*.5;for(const j of F.nb[k])if(!F.v[m*n+j])s+=b[j];if(s<bs*.7)continue;const t=Math.abs(wrap(Math.atan2(a.p.x-F.x[k],a.p.z-F.z[k])-a.yaw));s*=(k===this.ang?1.35:1)/(1+t*.4);if(s>bs){bs=s;best=k}}this.ang=best;this.risk=best<0?0:bs}
  look(){const a=this.a,F=this.F;if(this.glance&&this.glT>0)return this.glance;if(this.ang>=0)return new V3(F.x[this.ang],F.y[this.ang]+1.62,F.z[this.ang]);
    if(this.path.length){let l=0,q=[a.p.x,a.p.z];for(const p of this.path){if(p[2]&&p[2].up)return new V3(p[0],p[2].y+1.5,p[1]);l+=Math.hypot(p[0]-q[0],p[1]-q[1]);q=p;if(l>4.5)break}if(Math.hypot(q[0]-a.p.x,q[1]-a.p.z)>.8)return new V3(q[0],this.gy0(q)+1.62,q[1])}
    if(F.d(this.peak,F.in(a.p))>1)return new V3(F.x[this.peak],F.y[this.peak]+1.62,F.z[this.peak]);return new V3(0,a.p.y+1.62,-this.side*this.M.L*.3)}
  /* ---------- plans ---------- */
  route(k,hide){const F=this.F,g=this.grid,a=this.a,T=this.peak,n=F.n,N=g.f.length,u=F.top(a.p);this.path=g.path(u<0?g.foot(a.p):N+u,k<F.n0?g.id(F.x[k],F.z[k]):N+k-F.n0,hide?i=>F.v[T*n+F.to[i]]?hide:0:null);return this.path.length>0}
  // nearest place out of sight of k
  cover(k,max){const F=this.F,a=this.a,c=F.in(a.p);let m=-1,md=max;for(let j=0;j<F.n0;j++)if(!F.sees(j,k)){const d=F.d(j,c)+rnd(.8)+(F.d(j,k)<F.d(c,k)-1?2:0);if(d<md){md=d;m=j}}return m}
  choose(){const F=this.F,a=this.a,L=this.L,T=this.peak,c=F.in(a.p),d=F.d(c,T),sn=a.G.c==='sniper',sm=a.G.c==='smg',low=a.hp<40,M=this.mood;
    const w={rush:M.rush*(sm?1.7:sn?.45:1)*(low?.4:1)*(d>12?1.4:1),flank:M.flank*(.25+L.iq)*(low?.7:1),hold:M.hold*(sn?1.6:sm?.35:.6)*(low?1.5:1)*(this.age<4?.5:1),peek:d<16&&this.sure>.3?M.peek*(.2+L.iq)*1.5*(sn?1.3:1):0};
    if(this.late){w.hold=0;w.flank*=.4;w.rush*=2}if(w[this.lastK])w[this.lastK]*=.35;let s=0;for(const k in w)s+=w[k];s*=Math.random();let k='rush';for(const j in w)if((s-=w[j])<=0){k=j;break}
    this.start(k)||this.start('rush')||(this.pl={k:'rush',t:.4,age:0})}
  start(k){const F=this.F,a=this.a,T=this.peak,n=F.n,n0=F.n0,c=F.in(a.p),b=this.b,p={k,t:4,age:0,at:0};
    if(k==='rush'){// towards a place you could be, not always the likeliest
      let s=Math.random(),g=T;if(!this.late)for(let j=0;j<n;j++)if((s-=b[j])<=0){g=j;break}/* up after somebody only when it is fairly sure they are there */if(g>=n0&&(b[g]<.12||g===c))g=F.cell(F.x[g],F.z[g]);if(F.d(g,c)<1.5&&g<n0)g=Math.floor(Math.random()*n0);if(!this.route(g,0))return false;p.walk=this.sure>.4&&F.d(c,T)<11&&Math.random()<.3}
    else if(k==='flank'){let m=-1,ms=-9;const A=Math.atan2(F.x[c]-F.x[T],F.z[c]-F.z[T]);for(let j=0;j<n0;j+=1+Math.floor(Math.random()*3)){const d=F.d(j,T);if(d<3.5||d>10)continue;const s=Math.abs(wrap(Math.atan2(F.x[j]-F.x[T],F.z[j]-F.z[T])-A))+(F.sees(j,T)?.5:0)+rnd(.7)-F.d(j,c)*.05;if(s>ms){ms=s;m=j}}if(m<0||!this.route(m,2.5))return false;p.t=6;p.walk=Math.random()<.25*this.L.iq}
    else if(k==='hold'){// a spot that watches the ways out from where you are, with somewhere to hide one step away
      let m=-1,ms=0;/* now and then from on top of a crate, if that sees more */const hi=n>n0&&Math.random()<.45;for(let i=0;i<46;i++){const j=hi&&i<16?n0+Math.floor(Math.random()*(n-n0)):Math.floor(Math.random()*n0),d=F.d(j,c);if(j>=n0&&!F.g.P[j-n0].q.big)continue;if(d>9||F.d(j,T)<5)continue;let s=0;for(let h=0;h<26;h++){const q=Math.floor(Math.random()*n),e=F.d(q,T);if(e<8&&F.sees(j,q))s+=1-e*.08}s*=F.nb[j].some(h=>!F.sees(h,T))?1.5:1;s*=(1-d*.05)*(j<n0?1:1.3);if(s>ms){ms=s;m=j}}if(m<0||m!==c&&!this.route(m,1))return false;p.spot=m;p.t=8;p.stay=a.G.c==='sniper'?rnd(2.6,1.8):rnd(2,.9)}
    else if(k==='peek'){let m=-1,h=-1,md=6;for(let j=0;j<n0;j++)if(F.sees(j,T)){const d=F.d(j,c)+rnd(1.6);if(d<md)for(const q of F.nb[j])if(!F.sees(q,T)){md=d;m=j;h=q;break}}if(m<0)return false;p.out=m;p.in=h;p.n=1+Math.floor(rnd(2.6));p.t=5;p.st=0;p.w=0;this.route(h,1)}
    else if(k==='back'){const m=this.cover(T,9);if(m<0||!this.route(m,2)&&m!==c)return false;p.t=2.6;p.stay=rnd(.8,.25)}
    this.pl=p;this.lastK=k;return true}
  // world direction to keys
  mv(x,z){const a=this.a,l=Math.hypot(x,z)||1,s=Math.sin(a.yaw),c=Math.cos(a.yaw);a.in.f=(-x*s-z*c)/l;a.in.s=(x*c-z*s)/l}
  brake(){const a=this.a,I=a.in,r=a.v.x*Math.cos(a.yaw)-a.v.z*Math.sin(a.yaw),f=-a.v.x*Math.sin(a.yaw)-a.v.z*Math.cos(a.yaw);I.s=Math.abs(r)>.9?-Math.sign(r):0;I.f=Math.abs(f)>.9?-Math.sign(f):0}
  gy0(q){const g=this.grid;return g.y[g.id(q[0],q[1])]}
  // is the straight line on the floor free, with no drop or ledge on the way
  open(x,z){const g=this.grid,a=this.a,dx=x-a.p.x,dz=z-a.p.z,d=Math.hypot(dx,dz),n=Math.ceil(d/.22);let o=g.foot(a.p);for(let i=1;i<=n;i++){const k=g.id(a.p.x+dx*i/n,a.p.z+dz*i/n);if(!g.ok(o,k))return false;o=k}return true}
  // along the route, cutting corners the way people do. True once there
  go(dt){const a=this.a,P=this.path;/* caught on a corner: back to the middle of the square first, or the next route rubs along it again */if(this.unT>0&&P.length){this.unT-=dt;this.mv(this.un[0]-a.p.x,this.un[1]-a.p.z);return false}while(P.length&&!P[0][2]&&Math.hypot(P[0][0]-a.p.x,P[0][1]-a.p.z)<.32)P.shift();if(!P.length)return true;if(P[0][2])return this.leap(dt);
    if((this.cutT=(this.cutT||0)-dt)<=0){this.cutT=.1;let i=P.findIndex(p=>p[2]);i=Math.min(i<0?P.length-1:i-1,9);while(i>0&&!this.open(P[i][0],P[i][1]))i--;if(i)P.splice(0,i)}
    this.mv(P[0][0]-a.p.x,P[0][1]-a.p.z);this.stuck=clamp(this.stuck+(a.speed<.5?dt:-dt*2),0,1);/* or moving but getting nowhere */if((this.gone=(this.gone||0)+dt)>1.2||!this.was){const w=this.was;this.gone=0;this.was=[a.p.x,a.p.z];if(w&&Math.hypot(w[0]-a.p.x,w[1]-a.p.z)<.3&&this.wasP===P)this.stuck=1;this.wasP=P}if(this.stuck>.45){this.stuck=0;this.path=[];const g=this.grid;this.un=g.at(g.near(g.foot(a.p)));this.unT=.3;this.cutT=.6;if(this.pl)this.pl.t=0}return false}
  // up onto something, across or down again. If it does not come off it gives up and thinks again
  leap(dt){const a=this.a,P=this.path,l=P[0][2];if(this.lp!==l){this.lp=l;this.lpT=0;if(Math.hypot(l.fx-a.p.x,l.fz-a.p.z)>1.3)this.lpT=9}this.stuck=0;if((this.lpT+=dt)<1.7){if(!hop(a,l))return false;P.shift();this.lp=null;return!P.length}this.lp=null;this.path=[];const g=this.grid;this.un=g.at(g.near(g.id(a.p.x,a.p.z)));this.unT=.3;if(this.pl)this.pl.t=0;return false}
  // small steps on top of something, never over the edge
  sway(){const q=this.grid.P[this.up],a=this.a;if(!q)return;const s=q.q.big?.42:.2,t=this.age*1.9+this.show*6;steer(a,q.x+Math.sin(t)*s,q.z+Math.sin(t*.7)*s)}
  act(dt){const a=this.a,F=this.F,I=a.in,c=F.in(a.p);if(this.wait>0){this.wait-=dt;return}if(!this.pl||(this.pl.t-=dt)<=0)this.choose();const p=this.pl;p.age+=dt;const far=F.d(c,this.peak);
    if(p.k==='rush'||p.k==='flank'){if(this.go(dt)){this.pl.t=0;return}if(p.walk&&far<11)I.walk=1;
      // now and then a look over the shoulder or a short stop to listen
      if(this.heard<-1&&this.sure<.35&&Math.random()<dt*.35)this.wait=rnd(.35,.12);if((this.glT=(this.glT||0)-dt)<-3&&this.sure<.3&&Math.random()<dt*.4){this.glT=rnd(.3,.3);const y=a.yaw+(Math.random()<.5?1:-1)*rnd(.9,.9);this.glance=new V3(a.p.x-Math.sin(y)*6,a.p.y+1.6,a.p.z-Math.cos(y)*6)}}
    else if(p.k==='hold'){if(!p.on){if(this.go(dt)){p.on=1;p.t=p.stay;p.j=rnd(.8,.3);p.cr=Math.random()<.3}}
      else{// never a statue: small steps out and back, up and down
        I.crouch=p.cr?1:0;if(p.spot>=F.n0){this.sway();if((p.j-=dt)<=0){p.j=rnd(1.2,.4);p.cr=Math.random()<.3}}else if(this.path.length){if(this.go(dt))p.j=rnd(.8,.3)}else if((p.j-=dt)<=0){const N=F.nb[p.spot],to=c!==p.spot?p.spot:N[Math.floor(Math.random()*N.length)];this.path=[[F.x[to],F.z[to]]];p.cr=Math.random()<.22}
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
      else{const T=F.in(foe.p),run=busy||a.hp<38&&foe.hp>a.hp;let m=-1;this.crc=0;if(run&&Math.random()<L.iq*(busy?.9:.55))m=this.cover(T,busy?5.5:4.5);
        if(m>=0){this.peak=T;this.route(m,1)}if(m>=0&&this.path.length){this.ph='cover';this.pT=1.3}
        else{this.ph='go';this.pT=rnd(L.go[1],L.go[0]);this.run=this.run>1||Math.random()<.35+.4*L.strafe?(this.sd*=-1,0):this.run+1;
          this.fwd=sn||d<4?rnd(.5,-.5):a.G.c==='smg'||d>18?rnd(.8,.1):rnd(1,-.4);if(foe.relT>0||foe.kn)this.fwd+=.5*L.iq;
          if(this.up>=0){/* off to one side, once it has been up there long enough */if(this.upT>this.upM)this.fwd=rnd(1,-.5)}else{const at=s=>this.open(a.p.x+(-uz*s+ux*this.fwd)*1.3,a.p.z+(ux*s+uz*this.fwd)*1.3);if(!at(this.sd)){if(at(-this.sd))this.sd*=-1;else this.fwd=this.open(a.p.x-ux*1.3,a.p.z-uz*1.3)?-3:3}}
          if(!sn&&d<12&&this.up<0&&Math.random()<.07)I.jump=1}}}
    if(this.ph==='go'&&this.up>=0&&this.upT<this.upM)this.sway();else if(this.ph==='go')this.mv(-uz*this.sd+ux*this.fwd,ux*this.sd+uz*this.fwd);else if(this.ph==='cover'){if(this.go(dt))this.pT=0}else this.brake();
    I.crouch=this.ph==='stop'&&this.crc?1:0;if(sn&&!a.zoom&&a.gapT<=.3&&this.ph!=='cover')a.setZoom()}
  tick(dt,foe,live){const a=this.a,I=a.in,L=this.L;I.f=I.s=0;I.fire=0;I.walk=0;I.crouch=0;I.jump=0;
    if(a.dead||!live){this.after=foe.dead&&!a.dead?(this.after||0)+dt:0;if(this.after>.5&&this.after<2.1&&this.show<.4)I.crouch=Math.floor(this.after/.17)%2;this.spin(dt,null);return}
    this.age+=dt;this.late=this.age>40;
    const eye=a.eye(),fh=new V3(foe.p.x,foe.p.y+lerp(1.7,1.24,foe.cr),foe.p.z),fc=new V3(foe.p.x,foe.p.y+lerp(1.25,.85,foe.cr),foe.p.z);
    const to=fh.clone().sub(eye),ang=Math.abs(wrap(Math.atan2(-to.x,-to.z)-a.yaw)),h=!foe.dead&&ang<1.15&&clear(eye,fh),c=!foe.dead&&ang<1.15&&clear(eye,fc),vis=h||c;
    if((this.up=this.F.top(a.p))<0){if(this.upT)this.upM=rnd(3,1.5);this.upT=0}else this.upT+=dt;
    this.heard-=dt;this.quiet+=dt;if((this.mindT-=dt)<=0){this.mindT=.2;this.mind(foe)}
    if(vis){if(!this.see){this.see=true;this.seen=0;this.guess();this.need=L.react*(.8+Math.random()*.5)*(this.heard>0?.85:1);this.ph='go';this.pT=Math.random()<.5?0:rnd(.2);if(!this.met){this.met=true;this.learn(foe)}}this.seen+=dt;this.lost=0;this.quiet=0;this.last=foe.p.clone()}
    else if(this.see){this.lost+=dt;if(this.lost>.35){this.see=false;this.aimHead=Math.random()<L.head;this.lose(foe)}}
    let tgt=null;
    if(this.see&&this.seen>this.need){const lag=L.react*.35,t=(h&&(this.aimHead||!c)?fh:fc).clone();// a hand following a moving target trails behind it. Better players lead the target by about as much
      if(vis){const ld=1.56/(L.spd*1.55)*(.3+.62*L.ctl);t.x+=(foe.v.x-a.v.x)*ld-foe.v.x*lag*.3;t.z+=(foe.v.z-a.v.z)*ld-foe.v.z*lag*.3;this.aimAt=t}tgt=vis?t:this.aimAt||t;if(this.blade(dt,foe,to))tgt=vis?fc:tgt;else{if(a.kn===1)a.swap(a.lo[0]&&a.mags[0]>0?0:1);this.duel(dt,foe,to)}}
    else{// until it has understood what it saw it carries on with what it was doing
      this.kf=null;this.act(dt);tgt=this.look();if(!this.see)this.kit()}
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
  /* ---------- knife ---------- */
  // Is this a moment for the knife: 1 the gun is empty or being loaded with you this close, 2 your back is turned, 3 it is in the hand already and you are right there. One roll of the dice for each chance
  keen(foe,d){const a=this.a,iq=this.L.iq,none=!a.mags[0]&&!a.mags[1];if(a.kn===2)return 0;if(d<(none?5:2.6+2.2*iq)&&(none||!a.kn&&(a.ammo===0||a.relT>.6)))return 1;if(d<3+3.5*iq&&(-Math.sin(foe.yaw)*(foe.p.x-a.p.x)-Math.cos(foe.yaw)*(foe.p.z-a.p.z))/(d||1)>.6)return 2;return a.kn&&d<2.8?3:0}
  // goes in with it and strikes once you are in reach. True while it is busy with that
  blade(dt,foe,to){const a=this.a,I=a.in,L=this.L,F=this.F,dx=foe.p.x-a.p.x,dz=foe.p.z-a.p.z,dy=foe.p.y-a.p.y,d=Math.hypot(dx,dz)||1e-6,k=this.kf;
    if(!k){this.kT-=dt;const w=this.keen(foe,d),gun=a.mags[0]||a.mags[1];if(w===this.kk||this.kT>0)return false;this.kk=w;if(!w||Math.random()>L.cut[0]*(w===1&&!gun?2:w===2&&d>4.5?.6:1))return false;if(a.kn!==1&&!a.swap(2))return false;this.kT=1.2;this.kf={w,r:Math.max(gun?5:8,d+1.5),t:w===2?3.2:2.6,a:0,d:L.cut[1]*rnd(1,.5),o:0,oT:0};this.path=[];return true}
    k.t-=dt;k.a+=dt;if(d<2.6&&k.a<5)k.t=Math.max(k.t,.6);const gun=a.mags[0]||a.mags[1],back=(-Math.sin(foe.yaw)*dx-Math.cos(foe.yaw)*dz)/d>.475;/* it has turned round, or is too far off: the gun is better after all */if(a.kn!==1||k.t<=0||d>k.r||k.w===2&&!back&&gun&&d>3.4&&Math.random()<dt*8*L.iq){this.kf=null;this.kT=1.4;this.kk=0;return false}
    if((k.oT-=dt)<=0){k.oT=.12;k.o=this.up<0&&this.F.top(foe.p)<0&&this.open(foe.p.x,foe.p.z)}
    if(d<2&&(k.o||d<1.3)&&Math.abs(dy)<1.5){/* an arm's length away, slowly round to one side */const q=Math.atan2(-dz,-dx)+(L.iq>.5?this.sd*.13:0);steer(a,foe.p.x+foe.v.x*.12+Math.cos(q)*1.1,foe.p.z+foe.v.z*.12+Math.sin(q)*1.1)}else if(k.o||!a.ground&&!this.lp){const s=d>1.8?this.sd*.45*L.strafe*Math.sin(this.age*7):0;this.mv(dx/d-dz/d*s,dz/d+dx/d*s)}
    else{if((k.rT=(k.rT||0)-dt)<=0&&!this.lp){k.rT=.4;this.route(F.in(foe.p),0)}this.go(dt)}
    if(L.iq<.4&&d>1.6)I.walk=k.w===2?1:0;
    if(a.knT<=0&&a.drawT<=0&&d<2.6){const c=Math.max(0,((a.v.x-foe.v.x)*dx+(a.v.z-foe.v.z)*dz)/d)*.09;const at=x=>rayCaps(a.eye(),a.dir(x,0),plainCaps(foe),KNIFE.reach2+Math.min(.35,c)),mid=at(0);/* a slash is wide, a stab has to be aimed */if((mid||at(-12)||at(12))&&(k.d-=dt)<=0){k.d=L.cut[1]*rnd(1,.5);I.fire=mid&&(back||foe.hp<=soak(KDMG.stab,KARM,'chest',foe.ar)[0]||Math.random()<.5*L.iq)?2:1}}
    return true}
  // the strike itself, on the same clock and with the same reach and damage as yours (stab and cutNow in main.js). I.fire: 1 slash, 2 stab
  cut(dt){const a=this.a,I=a.in;/* a swing it broke off to take the gun does not go on later */if(a.drawT>0)this.kc=null;if(I.fire&&a.knT<=0&&a.drawT<=0){const h=I.fire>1?1:0,t=a.ck-this.ksT,C=CLIPS[a.kk]||CLIPS.fly,n=this.kn=h?3:t<.9&&this.kn<3?(this.kn+1)%3:0;a.knT=h?KNIFE.gap2:KNIFE.gap;if(!h)this.ksT=a.ck;this.kc={t:(h?C.stab:C.cuts[n]).hit,h,first:t>.8};foeS.slash(n);SFX.swing(n,a.p);return}
    const c=this.kc;if(!c||(c.t-=dt)>0)return;this.kc=null;if(G.st!=='live')return;const o=a.eye(),h=c.h,R=h?KNIFE.reach2:KNIFE.reach;let b=null;
    for(const v of DM.on?DM.living(a):[me])if(!v.dead&&v.p.distanceTo(a.p)<4)for(const[x,y]of h?[[0,0],[-5,0],[5,0],[0,-7],[0,7]]:[[0,0],[-8,0],[8,0],[-17,0],[17,0],[0,-9],[0,9],[-10,-9],[10,-9]]){const d=a.dir(x,y),q=rayCaps(o,d,plainCaps(v),cast(o,d,R));if(q&&(!b||q.t<b.t))b={t:q.t,d,v}}
    if(!b||b.v===me&&DM.on&&DM.safe>0)return;const v=b.v,x=v.p.x-a.p.x,z=v.p.z-a.p.z,back=(-Math.sin(v.yaw)*x-Math.cos(v.yaw)*z)/(Math.hypot(x,z)||1)>.475,dm=wear(v,knifeRaw(h,back,c.first),KARM,'chest'),part=back&&h?'back':'knife';
    if(v===me)hurtMe(dm,b.d,part,a.kk);else DM.take(v,dm,b.d,o.addScaledVector(b.d,b.t),part,a.kk)}
  // you got away: go after you, wait for you to come back, or use the time to get safe
  lose(foe){const a=this.a,F=this.F,L=this.L;this.ph='go';this.pT=0;this.mindT=.2;const x=foe.v.x*.3,z=foe.v.z*.3;this.b.fill(0);const u=F.top(this.last);this.b[this.peak=u<0?F.cell(this.last.x+x,this.last.z+z):F.n0+u]=1;this.sure=1;this.angle(F.in(a.p));
    const weak=a.hp<40||a.ammo<a.G.mag*.25||a.relT>0,r=Math.random();if(weak&&r<.25+.65*L.iq&&this.start('back'))return;if(r<.4&&this.start('peek'))return;this.wait=Math.random()<.4?rnd(.45,.1):0;this.choose()}
  // remember where you were first met, from your side of the arena
  learn(foe){const F=this.F;const x=foe.p.x*this.side,z=foe.p.z*this.side;this.spots=(this.spots||[]).slice(-5);this.spots.push([x,z]);this.warm()}
  warm(){const F=this.F,S=this.spots||[];for(let k=0;k<F.n;k++){let h=0;for(const[x,z]of S)h+=Math.exp(-((F.x[k]-x*this.side)**2+(F.z[k]-z*this.side)**2)/6);this.heat[k]=h}}
  // hands while nobody is in sight: reload, scope, knife out for a long run, hop on a straight
  kit(){const a=this.a,I=a.in,p=this.pl,F=this.F,far=F.d(F.in(a.p),this.peak);if(a.kn===2)return;const run=p&&(p.k==='rush'||p.k==='flank')&&!p.walk;
    if(a.G.scope&&!a.kn){const s=p&&p.k==='hold'&&p.on&&far>6;if(s&&!a.zoom&&a.zoomT>.3)a.setZoom();else if(!s&&a.zoom&&this.quiet>.6){a.zoom=0;a.zoomT=0}}
    if(!a.kn&&a.relT<=0&&(a.ammo===0||a.ammo<a.G.mag*.4&&this.quiet>.5||a.ammo<a.G.mag*.8&&this.quiet>3&&far>9))a.reload()&&this.onReload&&this.onReload();
    if(a.kn===1){if(!run||far<11.5||this.heard>0&&far<15||this.risk>.12)a.swap(a.lo[0]?0:1)}else if(run&&far>14&&this.quiet>2.5&&this.heard<=0&&a.relT<=0&&this.show>.2)a.swap(2);
    if(a.kn===1&&a.speed>5&&this.path.length&&this.show>.45&&RULE.bh){const q=this.path[0];if(!q[2]&&Math.hypot(q[0]-a.p.x,q[1]-a.p.z)>3.2)I.jump=1}}
  // where it thinks you are is a little off. A new guess with every burst, slowly put right
  guess(){const r=()=>Math.random()+Math.random()+Math.random()-1.5,m=this.L.miss*1.6*D2R;this.gx=r()*m;this.gy=r()*m*.6}
  spin(dt,t){const a=this.a,L=this.L;if(!t){this.ex=this.ey=9;return}const e=a.eye(),dx=t.x-e.x,dy=t.y-e.y,dz=t.z-e.z;
    // slow drifting error, bigger just after a fast flick
    const k=Math.min(1,dt*3.5),sh=L.shake*D2R*(1+Math.min(1.6,Math.hypot(this.vx,this.vy)*.35))*(this.see?1:.6);this.nx+=((Math.random()-.5)*2*sh*4.2-this.nx)*k;this.ny+=((Math.random()-.5)*2*sh*2.8-this.ny)*k;
    const gk=Math.exp(-dt*(.5+L.iq*.9));this.gx*=gk;this.gy*=gk;const r=a.recoil(),ty=Math.atan2(-dx,-dz)+(this.see?this.gx:0)+r[0]*D2R*L.ctl,tp=Math.atan2(dy,Math.hypot(dx,dz))+(this.see?this.gy:0)-r[1]*D2R*L.ctl;this.ex=wrap(ty-a.yaw);this.ey=tp-a.pitch;
    const w=(this.see?L.spd:Math.min(6,L.spd))*1.55,z=.78,ax=w*w*(this.ex+this.nx)-2*z*w*this.vx,ay=w*w*(this.ey+this.ny)-2*z*w*this.vy;this.vx=clamp(this.vx+ax*dt,-9,9);this.vy=clamp(this.vy+ay*dt,-6,6);a.yaw=wrap(a.yaw+this.vx*dt);a.pitch=clamp(a.pitch+this.vy*dt,-1.4,1.4)}
}
