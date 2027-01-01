// Movement and shooting rules. Weapon numbers and recoil tables follow CS:GO: stop to be accurate, every gun has its own fixed spray.
const TICK=1/128,GRAV=20.3,JUMP=7.4,EYE=1.63,EYEC=1.17,HALF=.36,U=.0254;
// CS:GO's own random stream. The same seed always gives the same spray.
class Ran1{constructor(s){this.id=-Math.abs(s)||-1;this.iy=0;this.iv=[]}
  n(){let j,k;const s=()=>{k=Math.trunc(this.id/127773);this.id=16807*(this.id-k*127773)-2836*k;if(this.id<0)this.id+=2147483647};if(this.id<=0||!this.iy){this.id=-this.id<1?1:-this.id;for(j=39;j>=0;j--){s();if(j<32)this.iv[j]=this.id}this.iy=this.iv[0]}s();j=Math.trunc(this.iy/67108864);this.iy=this.iv[j];this.iv[j]=this.id;return this.iy}
  f(a,b){let v=Math.fround(Math.fround(1/2147483647)*this.n());if(v>Math.fround(1-1.2e-7))v=Math.fround(1-1.2e-7);return Math.fround(v*Math.fround(b-a)+a)}}
// one kick per bullet, as [right, up] speed in degrees a second
const kicks=(seed,av,mag,mv,auto)=>{const r=new Ran1(seed),o=[];let A=0,M=0;for(let i=0;i<64;i++){const F=Math.fround,a=F(r.f(-av,av)),m=F(mag+r.f(-mv,mv));if(auto&&i>0){A=F(A+F(F(a-A)*.55));M=F(M+F(F(m-M)*.55))}else{A=a;M=m}if(auto&&i<4)M=F(M*(.75+i*.0625));o.push([Math.sin(A*D2R)*M,Math.cos(A*D2R)*M])}return o};
const gun=(n,c,o,rc)=>({n,c,auto:1,arm:1,fall:1,draw:.45,...o,run:o.ups*U,pat:kicks(...rc,o.auto!==0),pat0:o.hip?kicks(rc[0],rc[1],78,15,0):null});
// acc: standing, crouching, moving, in the air, added per shot, always there. rec: seconds to settle standing, crouching
const GUNS={
 ak:gun('AK-47','rifle',{mag:30,gap:.1,dmg:36,arm:1.55,hd:4,fall:.98,ups:215,rel:2.467,acc:[.00641,.00481,.17506,.14076,.0078,.0006],rec:[.506,.42]},[223,70,30,0]),
 m4:gun('M4A4','rifle',{mag:30,gap:.09,dmg:33,arm:1.4,hd:4,fall:.97,ups:225,rel:3.067,acc:[.0049,.0041,.13788,.09727,.007,.0006],rec:[.466,.333]},[38965,70,23,0]),
 m4s:gun('M4A1-S','rifle',{mag:20,gap:.1,dmg:38,arm:1.4,hd:3.475,fall:.94,ups:225,rel:3.067,quiet:1,acc:[.0049,.0041,.122,.0997,.007,.0005],rec:[.466,.333]},[38965,65,21,0]),
 awp:gun('AWP','sniper',{mag:5,gap:1.455,dmg:115,arm:1.95,hd:4,fall:.99,ups:200,rel:3.667,auto:0,draw:.7,zrun:100*U,scope:[40,10],hip:.0808,acc:[.002,.0015,.17648,.13383,.05385,.0002],rec:[.345,.247]},[4100,20,25,2]),
 scout:gun('Scout','sniper',{mag:10,gap:1.25,dmg:88,arm:1.7,hd:4,fall:.98,ups:230,rel:3.7,auto:0,scope:[40,15],hip:.0317,acc:[.003,.0028,.12345,.00572,.02292,.00023],rec:[.142,.056]},[1278,20,25,2]),
 mp9:gun('MP9','smg',{mag:30,gap:.07,dmg:26,arm:1.2,hd:4,fall:.87,ups:240,rel:2.133,acc:[.009,.0055,.02904,.01843,.0037,.0006],rec:[.258,.184]},[50729,70,19,1]),
 p90:gun('P90','smg',{mag:50,gap:.07,dmg:26,arm:1.38,hd:4,fall:.86,ups:230,rel:3.367,acc:[.01365,.01024,.031,.09008,.00285,.001],rec:[.372,.266]},[6213,70,16,1]),
 usp:gun('USP-S','pistol',{mag:12,gap:.17,dmg:35,arm:1.01,hd:4,fall:.91,ups:240,rel:2.2,auto:0,quiet:1,draw:.35,acc:[.0049,.00368,.01387,.09448,.052,.0015],rec:[.35,.291]},[5426,0,23,0]),
 glock:gun('Glock-18','pistol',{mag:20,gap:.15,dmg:30,arm:.94,hd:4,fall:.85,ups:240,rel:2.267,auto:0,draw:.35,acc:[.0056,.0042,.01,.08787,.056,.002],rec:[.33,.33]},[4484,20,18,0]),
 p250:gun('P250','pistol',{mag:13,gap:.15,dmg:38,arm:1.28,hd:4,fall:.9,ups:240,rel:2.267,auto:0,draw:.35,acc:[.0091,.00683,.02,.09296,.05245,.002],rec:[.345,.288]},[9788,10,26,3]),
 deagle:gun('Desert Eagle','pistol',{mag:7,gap:.225,dmg:53,arm:1.864,hd:3.9,fall:.85,ups:230,rel:2.2,auto:0,draw:.4,acc:[.0042,.00218,.0481,.04055,.07223,.002],rec:[.811,.45]},[1454,60,48.2,18])};
const GID=Object.keys(GUNS),PRIM=GID.filter(k=>GUNS[k].c!=='pistol'),SEC=GID.filter(k=>GUNS[k].c==='pistol');
const KNIFE={run:250*U,gap:.4,gap2:1,reach:1.75,reach2:1.6};
// knife damage as in CS:GO, before armour. A slash hits hardest when you have not just slashed
const KDMG={first:40,slash:25,back:90,stab:65,stabBack:180},KARM=1.7;
const knifeRaw=(stab,back,first)=>KDMG[stab?back?'stabBack':'stab':back?'back':first?'first':'slash'];
// rules both players share. bh: 1 bunny hopping servers (no speed limit while hopping), 0 matchmaking (jumping never beats running by more than a tenth)
const RULE={bh:1},HOPMAX=360*U;
const PART={head:4,chest:1,belly:1.25,leg:.75};
// what a bullet does before armour
const rawDmg=(g,part,dist)=>{const G=GUNS[g];return G.dmg*(part==='head'?G.hd:PART[part])*G.fall**(dist/(500*U))};
// CS:GO's vest and helmet: [health lost, armour left]. The gun's armour ratio says how much goes through, the armour wears down by half of what it stopped,
// and once that is more than what is left the rest goes through in full. Legs are never covered
const soak=(d,ratio,part,ar)=>{let h=d;if(ar>0&&part!=='leg'){h=d*ratio/2;const a=(d-h)/2;if(a>ar){h=d-ar*2;ar=0}else ar=Math.trunc(ar-a)}return[Math.max(1,Math.floor(h+1e-6)),ar]};
// one bullet against full armour or none
const damage=(g,part,dist,armor=true)=>soak(rawDmg(g,part,dist),GUNS[g].arm,part,armor?100:0)[0];
class Actor{
  constructor(){this.p=new V3();this.pp=new V3();this.v=new V3();this.in={f:0,s:0,jump:0,crouch:0,walk:0,fire:0};this.spawn(['ak','usp'],0,0,0)}
  // lo: main gun and pistol. Slots are 0 main, 1 pistol, 2 knife, 3 molotov (nade: how many are left). kn: 0 gun, 1 knife, 2 molotov
  spawn(lo,x,z,yaw){this.p.set(x,lift(x,z,HALF),z);this.pp.copy(this.p);this.v.set(0,0,0);this.yaw=yaw;this.pitch=0;this.lo=lo;this.mags=lo.map(g=>g?GUNS[g].mag:0);this.kn=0;this.nade=1;this.ck=0;this.nx=[0,0,0,0];this.use(lo[0]?0:1);this.lastSlot=lo[0]?1:2;this.hp=this.ar=100;this.dead=false;this.cr=0;this.ground=true;this.gapT=0;this.relT=0;this.shot=0;this.since=9;this.zoom=this.rezoom=0;this.zoomT=9;this.tag=0;this.pen=0;this.tk=0;this.px=this.py=this.qx=this.qy=0;this.kx=this.ky=0;this.step=0;this.land=0;this.eyeY=EYE;this.drawT=.35;this.knT=0;this.up=this.pup=0;this.pcr=0;this.pstep=0;this.pkx=this.pky=0;/* power-ups (gadget.js): size, hold on the floor, web on the floor, seconds stuck, seconds flung */this.sz=this.grip=this.slow=1;this.root=this.fling=0}
  use(s){this.slot=s;this.kn=s>1?s-1:0;if(s<2){this.gi=s;this.g=this.lo[s];this.G=GUNS[this.g]}}
  give(lo){const s=this.slot,l=this.lastSlot;this.lo=lo;this.mags=lo.map(g=>g?GUNS[g].mag:0);this.use(s<2&&!lo[s]?1:s);this.lastSlot=l;this.relT=0;this.drawT=.35;this.zoom=this.rezoom=0}
  get ammo(){return this.mags[this.gi]}
  set ammo(v){this.mags[this.gi]=v}
  get run(){return this.kn===2?245*U:this.kn?KNIFE.run:this.G.run}
  swap(s){if(this.dead||this.slot===s||s<2&&!this.lo[s]||s===3&&!this.nade)return false;this.nx[this.slot]=this.ck+this.gapT;this.lastSlot=this.slot;this.use(s);this.drawT=s===2?.26:s===3?.45:this.G.draw;this.knT=0;this.relT=0;this.zoom=0;this.rezoom=0;this.shot=0;this.pen=0;this.gapT=Math.max(0,this.nx[s]-this.ck);this.since=9;return true}
  get speed(){return Math.hypot(this.v.x,this.v.z)}
  eye(o=new V3(),k=1){return o.set(lerp(this.pp.x,this.p.x,k),lerp(this.pp.y-this.pup,this.p.y-this.up,k)+this.sz*lerp(EYE,EYEC,(c=>c*c*(3-2*c))(lerp(this.pcr,this.cr,k))),lerp(this.pp.z,this.p.z,k))}
  hits(x,y,z,h){const H=HALF*this.sz;for(const b of BOX)if(x+H>b.a[0]&&x-H<b.b[0]&&z+H>b.a[2]&&z-H<b.b[2]&&y+h>b.a[1]+1e-4&&y<b.b[1]-1e-4)return b;return null}
  tick(dt,freeze){this.pp.copy(this.p);this.pup=this.up;this.up*=Math.exp(-dt*13);if(this.up<1e-4)this.up=0;this.pcr=this.cr;this.pstep=this.step;this.pkx=this.kx;this.pky=this.ky;this.knT-=dt;this.ck+=dt;const I=this.in,v=this.v,h=()=>this.sz*lerp(1.8,1.35,this.cr);if(this.root>0){this.root-=dt;freeze=true}this.fling-=dt;
    const wantC=I.crouch?1:0;if(wantC>this.cr)this.cr=Math.min(1,this.cr+dt*7);else if(wantC<this.cr){const n=Math.max(0,this.cr-dt*6);if(!this.hits(this.p.x,this.p.y,this.p.z,this.sz*lerp(1.8,1.35,n)))this.cr=n}
    let f=I.f,s=I.s;if(freeze){f=s=0}const l=Math.hypot(f,s)||1,sy=Math.sin(this.yaw),cy=Math.cos(this.yaw),wx=(-sy*f+cy*s)/l,wz=(-cy*f-sy*s)/l;
    let max=this.zoom&&this.G.zrun?this.G.zrun:this.run;if(this.cr>.3)max*=.36;else if(I.walk)max*=.52;max*=this.slow*(1-.45*this.tag);this.tag=Math.max(0,this.tag-dt*2.2);if(!f&&!s)max=0;
    // jumping on the moment you land keeps your speed, up to a limit
    if(this.ground&&I.jump&&!freeze){v.y=JUMP;this.ground=false;I.jumped=1;const sp=this.speed,m=RULE.bh?HOPMAX:this.run*1.1;if(sp>m){v.x*=m/sp;v.z*=m/sp}}
    if(this.ground){const sp=this.speed;if(sp>0){const c=Math.max(sp,2.03),n=Math.max(0,sp-c*5.2*this.grip*dt)/sp;v.x*=n;v.z*=n}}
    const cap=this.ground?max:Math.min(max,.76),cur=v.x*wx+v.z*wz,add=cap-cur;if(add>0){const a=Math.min(add,(this.ground?5.5*this.grip:RULE.bh?20:12)*Math.max(max,this.zoom?max:6.35*(max>0?max/this.run:1))*dt);v.x+=wx*a;v.z+=wz*a;if(!this.ground&&RULE.bh){const q=this.speed;if(q>HOPMAX&&!(this.fling>0)){v.x*=HOPMAX/q;v.z*=HOPMAX/q}}}
    // move one direction at a time, climbing small steps
    const p=this.p,mv=(ax,d)=>{const o=p[ax];p[ax]+=d;const b=this.hits(p.x,p.y,p.z,h());if(!b)return;const up=b.b[1]-p.y;if(this.ground&&up>0&&up<.48){const y=p.y;p.y=b.b[1]+1e-3;if(!this.hits(p.x,p.y,p.z,h())){this.up+=p.y-y;return}p.y=y}p[ax]=o;v[ax]=0};
    if(v.x)mv('x',v.x*dt);if(v.z)mv('z',v.z*dt);
    v.y-=GRAV*dt;const ny=p.y+v.y*dt,b=this.hits(p.x,ny,p.z,h());if(b){if(v.y<=0){if(!this.ground&&v.y<-3)this.land=-v.y;p.y=b.b[1];this.ground=true}else p.y=b.a[1]-h()-1e-3;v.y=0}else{p.y=ny;if(v.y<-.6||v.y>0)this.ground=false}
    // weapon clocks
    this.gapT-=dt;this.since+=dt;this.zoomT+=dt;this.drawT-=dt;if(this.relT>0){this.relT-=dt;if(this.relT<=0)this.ammo=this.G.mag}
    if(this.since>this.G.gap+.03){this.shot*=Math.exp(-dt*6.6);if(this.shot<.05)this.shot=0}
    this.pen*=Math.exp(-dt*2.3026/lerp(this.G.rec[0],this.G.rec[1],this.cr));
    // recoil is a push that dies away: bullets land at twice the push, the view shows just under half of that
    // stepped 64 times a second, like the servers the patterns were measured on
    if(!(++this.tk&1)){const h=1/64,e=Math.exp(-8*h);this.px*=e;this.py*=e;const l2=Math.hypot(this.px,this.py),m=l2>18*h?1-18*h/l2:0,e2=Math.exp(-4.5*h);this.px=this.px*m+this.qx*h/2;this.py=this.py*m+this.qy*h/2;this.qx*=e2;this.qy*=e2;this.px+=this.qx*h/2;this.py+=this.qy*h/2;if(Math.abs(this.qx)+Math.abs(this.qy)<.02)this.qx=this.qy=0}
    this.kx=lerp(this.kx,this.px*.9,.6);this.ky=lerp(this.ky,this.py*.9,.6);
    if(this.ground)this.step+=this.speed*dt}
  recoil(){return[this.px*2,this.py*2]}
  // how far a bullet may stray, as a slope
  spread(){const G=this.G,A=G.acc,sc=G.scope&&!(this.zoom&&this.zoomT>.12);let s=(sc?G.hip:lerp(A[0],A[1],this.cr>.6?1:0))+this.pen;const mv=clamp((this.speed/(this.zoom&&G.zrun?G.zrun:G.run)-.34)/.61,0,1);s+=A[2]*mv**.25*(this.in.walk||this.cr>.6?.5:1);if(!this.ground)s+=A[3];return s}
  canFire(){return!this.dead&&!this.kn&&this.gapT<=1e-6&&this.relT<=0&&this.ammo>0&&this.drawT<=0&&!(this.G.auto&&this.tk&1&&(this.px||this.py||this.qx||this.qy))}
  // aim direction from angles in degrees offset, optional random spread
  dir(ox=0,oy=0,o=new V3()){const y=this.yaw-ox*D2R,p=clamp(this.pitch+oy*D2R,-1.55,1.55),c=Math.cos(p);return o.set(-Math.sin(y)*c,Math.sin(p),-Math.cos(y)*c)}
  shoot(){const G=this.G,r=this.recoil(),i=Math.random()*this.spread(),j=Math.random()*G.acc[5],a=Math.random()*TAU,b=Math.random()*TAU,x=Math.cos(a)*i+Math.cos(b)*j,y=Math.sin(a)*i+Math.sin(b)*j,d=this.dir(r[0]+Math.atan(x)/D2R,r[1]+Math.atan(y)/D2R),P=G.pat0&&!this.zoom?G.pat0:G.pat,k=P[G.auto?Math.floor(this.shot)&63:Math.floor(Math.random()*64)];
    if(!this.px&&!this.py&&!this.qx&&!this.qy)this.tk=0;this.lk=k;this.qx+=k[0];this.qy+=k[1];this.pen+=G.acc[4];this.ammo--;this.gapT=Math.max(this.gapT,-.0157)+G.gap;this.since=0;this.shot++;if(G.scope){this.rezoom=this.zoom;this.zoom=0;this.zoomT=0}return d}
  reload(){if(this.kn||this.relT>0||this.ammo>=this.G.mag||this.dead)return false;this.relT=this.G.rel;this.zoom=this.rezoom=0;return true}
  setZoom(){const G=this.G;if(!G.scope||this.kn||this.relT>0||this.gapT>.35)return false;this.zoom=(this.zoom+1)%(G.scope.length+1);this.rezoom=0;this.zoomT=0;return true}
}
// Where a ray meets a body made of capsules. caps: [part, ax,ay,az, bx,by,bz, radius]
function rayCaps(o,d,caps,max){let best=max,part=null;const ba=new V3(),oa=new V3();
  for(const c of caps){const r=c[7];ba.set(c[4]-c[1],c[5]-c[2],c[6]-c[3]);oa.set(o.x-c[1],o.y-c[2],o.z-c[3]);const bb=ba.dot(ba),bd=ba.dot(d),bo=ba.dot(oa),rd=d.dot(oa),oo=oa.dot(oa);let t=Infinity;
    const A=bb-bd*bd;if(A>1e-8){const B=bb*rd-bo*bd,C=bb*oo-bo*bo-r*r*bb,h=B*B-A*C;if(h>=0){const q=(-B-Math.sqrt(h))/A,y=bo+q*bd;if(q>0&&y>0&&y<bb)t=q}}
    if(t===Infinity)for(const e of[0,1]){const ex=o.x-(e?c[4]:c[1]),ey=o.y-(e?c[5]:c[2]),ez=o.z-(e?c[6]:c[3]),b=ex*d.x+ey*d.y+ez*d.z,C=ex*ex+ey*ey+ez*ez-r*r,h=b*b-C;if(h>0){const q=-b-Math.sqrt(h);if(q>0&&q<t)t=q}}
    if(t<best){best=t;part=c[0]}}
  return part?{t:best,part}:null}
// simple stand-in body, used when the computer shoots at you
function plainCaps(a){const{x,y,z}=a.p,k=a.cr,h=lerp(1.66,1.2,k),w=lerp(.95,.55,k),s=a.sz,C=[['head',x,y+h,z,x,y+h+.07,z,.12],['chest',x,y+h-.42,z,x,y+h-.28,z,.21],['belly',x,y+w,z,x,y+w+.12,z,.19],['leg',x-.1,y+.1,z,x-.1,y+w-.1,z,.1],['leg',x+.1,y+.1,z,x+.1,y+w-.1,z,.1]];if(s!==1)for(const c of C){for(const i of[1,4]){c[i]=x+(c[i]-x)*s;c[i+1]=y+(c[i+1]-y)*s;c[i+2]=z+(c[i+2]-z)*s}c[7]*=s}return C}
