// Movement and shooting rules. Speeds, friction, damage and spread follow the classic tactical-shooter feel:
// stop to be accurate, tap for the first bullet, learn one fixed spray.
const TICK=1/128,GRAV=20.3,JUMP=7.4,EYE=1.63,EYEC=1.17,HALF=.36;
const pat=n=>{const o=[[0,0]];let x=0,y=0;for(let i=1;i<n;i++){y+=i<3?.55:i<9?.98:i<14?.3:i<22?-.02:.05;x+=i<4?.08:i<9?-.16:i<14?.62:i<20?-.78:i<25?.5:-.45;o.push([x,y])}return o};
const GUNS={
 rifle:{n:'Rifle',mag:30,gap:.1,dmg:36,run:5.46,auto:1,rel:2.45,still:.22,move:4.6,air:9,bloom:.10,pat:pat(30),rec:.42,kick:.5},
 pistol:{n:'Pistol',mag:8,gap:.16,dmg:42,run:6.1,auto:0,rel:2.1,still:.3,move:2.6,air:7,bloom:1.5,pat:[[0,0],[.1,1.3],[-.2,2.2],[.2,2.8],[0,3.2],[.2,3.4],[0,3.5],[0,3.5]],rec:.34,kick:.7},
 bolt:{n:'Bolt',mag:5,gap:1.35,dmg:112,run:5.2,auto:0,rel:3,still:.03,move:5,air:10,hip:4.2,bloom:0,pat:[[0,0]],rec:.6,kick:1.6,scope:[40,16]}};
const KNIFE={run:6.35,gap:.4,gap2:.95,reach:1.75,reach2:1.6};
const PART={head:4,chest:1,belly:1.25,leg:.75};
class Actor{
  constructor(){this.p=new V3();this.pp=new V3();this.v=new V3();this.in={f:0,s:0,jump:0,crouch:0,walk:0,fire:0};this.spawn('rifle',0,0,0)}
  spawn(g,x,z,yaw){this.p.set(x,0,z);this.pp.copy(this.p);this.v.set(0,0,0);this.yaw=yaw;this.pitch=0;this.g=g;this.G=GUNS[g];this.ammo=this.G.mag;this.hp=100;this.dead=false;this.cr=0;this.ground=true;this.gapT=0;this.relT=0;this.shot=0;this.since=9;this.zoom=0;this.zoomT=9;this.tag=0;this.kx=this.ky=0;this.step=0;this.land=0;this.eyeY=EYE;this.drawT=.35;this.kn=0;this.knT=0;this.up=this.pup=0;this.pcr=0;this.pstep=0;this.pkx=this.pky=0}
  get run(){return this.kn?KNIFE.run:this.G.run}
  swap(k){k=k?1:0;if(this.dead||this.kn===k)return false;this.kn=k;this.drawT=k?.26:.35;this.knT=0;this.relT=0;this.zoom=0;this.rezoom=0;return true}
  get speed(){return Math.hypot(this.v.x,this.v.z)}
  eye(o=new V3(),k=1){return o.set(lerp(this.pp.x,this.p.x,k),lerp(this.pp.y-this.pup,this.p.y-this.up,k)+lerp(EYE,EYEC,(c=>c*c*(3-2*c))(lerp(this.pcr,this.cr,k))),lerp(this.pp.z,this.p.z,k))}
  hits(x,y,z,h){for(const b of BOX)if(x+HALF>b.a[0]&&x-HALF<b.b[0]&&z+HALF>b.a[2]&&z-HALF<b.b[2]&&y+h>b.a[1]+1e-4&&y<b.b[1]-1e-4)return b;return null}
  tick(dt,freeze){this.pp.copy(this.p);this.pup=this.up;this.up*=Math.exp(-dt*13);if(this.up<1e-4)this.up=0;this.pcr=this.cr;this.pstep=this.step;this.pkx=this.kx;this.pky=this.ky;this.knT-=dt;const I=this.in,v=this.v,h=()=>lerp(1.8,1.35,this.cr);
    const wantC=I.crouch?1:0;if(wantC>this.cr)this.cr=Math.min(1,this.cr+dt*7);else if(this.cr>0){const n=Math.max(0,this.cr-dt*6);if(!this.hits(this.p.x,this.p.y,this.p.z,lerp(1.8,1.35,n)))this.cr=n}
    let f=I.f,s=I.s;if(freeze){f=s=0}const l=Math.hypot(f,s)||1,sy=Math.sin(this.yaw),cy=Math.cos(this.yaw),wx=(-sy*f+cy*s)/l,wz=(-cy*f-sy*s)/l;
    let max=this.run*(this.zoom?.5:1);if(this.cr>.3)max*=.36;else if(I.walk)max*=.52;max*=1-.45*this.tag;this.tag=Math.max(0,this.tag-dt*2.2);if(!f&&!s)max=0;
    // jumping on the moment you land keeps your speed, up to a limit
    if(this.ground&&I.jump&&!freeze&&this.cr<.5){v.y=JUMP;this.ground=false;const sp=this.speed,m=this.run*1.12;if(sp>m){v.x*=m/sp;v.z*=m/sp}}
    if(this.ground){const sp=this.speed;if(sp>0){const c=Math.max(sp,2.03),n=Math.max(0,sp-c*5.4*dt)/sp;v.x*=n;v.z*=n}}
    const cap=this.ground?max:Math.min(max,.76),cur=v.x*wx+v.z*wz,add=cap-cur;if(add>0){const a=Math.min(add,(this.ground?6.2:12)*max*dt);v.x+=wx*a;v.z+=wz*a}
    // move one direction at a time, climbing small steps
    const p=this.p,mv=(ax,d)=>{const o=p[ax];p[ax]+=d;const b=this.hits(p.x,p.y,p.z,h());if(!b)return;const up=b.b[1]-p.y;if(this.ground&&up>0&&up<.48){const y=p.y;p.y=b.b[1]+1e-3;if(!this.hits(p.x,p.y,p.z,h())){this.up+=p.y-y;return}p.y=y}p[ax]=o;v[ax]=0};
    if(v.x)mv('x',v.x*dt);if(v.z)mv('z',v.z*dt);
    v.y-=GRAV*dt;const ny=p.y+v.y*dt,b=this.hits(p.x,ny,p.z,h());if(b){if(v.y<=0){if(!this.ground&&v.y<-3)this.land=-v.y;p.y=b.b[1];this.ground=true}else p.y=b.a[1]-h()-1e-3;v.y=0}else{p.y=ny;if(v.y<-.6||v.y>0)this.ground=false}
    // weapon clocks
    this.gapT-=dt;this.since+=dt;this.zoomT+=dt;this.drawT-=dt;if(this.relT>0){this.relT-=dt;if(this.relT<=0)this.ammo=this.G.mag}
    if(this.since>this.G.gap*1.25)this.shot=Math.max(0,this.shot-dt/this.G.rec*Math.max(2,this.shot));
    const r=this.recoil(),k=1-Math.exp(-dt*(this.since<.14?38:11));this.kx+=(r[0]*this.G.kick-this.kx)*k;this.ky+=((r[1]+(this.G.scope&&this.since<.25?2.4*(1-this.since/.25):0))*this.G.kick-this.ky)*k;
    if(this.ground)this.step+=this.speed*dt}
  recoil(){const P=this.G.pat,i=clamp(this.shot,0,P.length-1),a=Math.floor(i),b=Math.min(a+1,P.length-1),k=i-a;return[lerp(P[a][0],P[b][0],k),lerp(P[a][1],P[b][1],k)]}
  spread(){const G=this.G,sp=clamp((this.speed-G.run*.3)/(G.run*.6),0,1);let s=G.scope&&!(this.zoom&&this.zoomT>.12)?G.hip:G.still*(this.cr>.6?.75:1);s+=G.move*sp;if(!this.ground)s+=G.air;s+=G.bloom*Math.min(this.shot,G.auto?12:2.2);return s}
  canFire(){return!this.dead&&!this.kn&&this.gapT<=0&&this.relT<=0&&this.ammo>0&&this.drawT<=0}
  // aim direction from angles in degrees offset, optional random spread
  dir(ox=0,oy=0,o=new V3()){const y=this.yaw-ox*D2R,p=clamp(this.pitch+oy*D2R,-1.55,1.55),c=Math.cos(p);return o.set(-Math.sin(y)*c,Math.sin(p),-Math.cos(y)*c)}
  shoot(){const G=this.G,r=this.recoil(),s=this.spread(),a=Math.random()*TAU,q=s*Math.sqrt(Math.random())*(Math.random()<.5?.6:1);const d=this.dir(r[0]+Math.cos(a)*q,r[1]+Math.sin(a)*q);
    this.ammo--;this.gapT=Math.max(this.gapT,-.012)+G.gap;this.since=0;this.shot=Math.min(this.shot+1,G.pat.length+(G.auto?0:1));if(G.scope){this.rezoom=this.zoom;this.zoom=0;this.zoomT=0}return d}
  reload(){if(this.kn||this.relT>0||this.ammo>=this.G.mag||this.dead)return false;this.relT=this.G.rel;this.zoom=0;return true}
  setZoom(){const G=this.G;if(!G.scope||this.kn||this.relT>0||this.gapT>.35)return false;this.zoom=(this.zoom+1)%(G.scope.length+1);this.zoomT=0;return true}
}
// Where a ray meets a body made of capsules. caps: [part, ax,ay,az, bx,by,bz, radius]
function rayCaps(o,d,caps,max){let best=max,part=null;const ba=new V3(),oa=new V3();
  for(const c of caps){const r=c[7];ba.set(c[4]-c[1],c[5]-c[2],c[6]-c[3]);oa.set(o.x-c[1],o.y-c[2],o.z-c[3]);const bb=ba.dot(ba),bd=ba.dot(d),bo=ba.dot(oa),rd=d.dot(oa),oo=oa.dot(oa);let t=Infinity;
    const A=bb-bd*bd;if(A>1e-8){const B=bb*rd-bo*bd,C=bb*oo-bo*bo-r*r*bb,h=B*B-A*C;if(h>=0){const q=(-B-Math.sqrt(h))/A,y=bo+q*bd;if(q>0&&y>0&&y<bb)t=q}}
    if(t===Infinity)for(const e of[0,1]){const ex=o.x-(e?c[4]:c[1]),ey=o.y-(e?c[5]:c[2]),ez=o.z-(e?c[6]:c[3]),b=ex*d.x+ey*d.y+ez*d.z,C=ex*ex+ey*ey+ez*ez-r*r,h=b*b-C;if(h>0){const q=-b-Math.sqrt(h);if(q>0&&q<t)t=q}}
    if(t<best){best=t;part=c[0]}}
  return part?{t:best,part}:null}
// simple stand-in body, used when the computer shoots at you
function plainCaps(a){const{x,y,z}=a.p,k=a.cr,h=lerp(1.66,1.2,k),w=lerp(.95,.55,k);return[['head',x,y+h,z,x,y+h+.07,z,.12],['chest',x,y+h-.42,z,x,y+h-.28,z,.21],['belly',x,y+w,z,x,y+w+.12,z,.19],['leg',x-.1,y+.1,z,x-.1,y+w-.1,z,.1],['leg',x+.1,y+.1,z,x+.1,y+w-.1,z,.1]]}
