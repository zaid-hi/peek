// Computer opponent. It only knows what it sees and hears, and its aim has a reaction delay, overshoot and shake like a hand on a mouse.
const LEVELS=[
 {n:'Easy',react:.5,spd:3.2,shake:2.6,head:.1,tol:2.4,ctl:.15,strafe:.2,peek:.7},
 {n:'Medium',react:.33,spd:5.5,shake:1.45,head:.35,tol:1.4,ctl:.5,strafe:.55,peek:.85},
 {n:'Hard',react:.23,spd:9,shake:.8,head:.65,tol:.85,ctl:.78,strafe:.85,peek:1},
 {n:'Brutal',react:.165,spd:15,shake:.42,head:.9,tol:.5,ctl:.93,strafe:1,peek:1}];
class Grid{
  constructor(M){this.s=.5;this.W=Math.floor(M.W/this.s)-1;this.L=Math.floor(M.L/this.s)-1;this.ox=-(this.W-1)*this.s/2;this.oz=-(this.L-1)*this.s/2;this.f=new Uint8Array(this.W*this.L);const t=new Actor();
    for(let j=0;j<this.L;j++)for(let i=0;i<this.W;i++){const b=t.hits(this.ox+i*this.s,.02,this.oz+j*this.s,1.78);this.f[j*this.W+i]=b?1:0}}
  id(x,z){return clamp(Math.round((z-this.oz)/this.s),0,this.L-1)*this.W+clamp(Math.round((x-this.ox)/this.s),0,this.W-1)}
  at(i){return[this.ox+(i%this.W)*this.s,this.oz+Math.floor(i/this.W)*this.s]}
  near(i){if(!this.f[i])return i;let b=-1,bd=1e9;const[x,z]=this.at(i);for(let k=0;k<this.f.length;k++)if(!this.f[k]){const[a,c]=this.at(k),d=(a-x)**2+(c-z)**2;if(d<bd){bd=d;b=k}}return b}
  path(a,b){a=this.near(a);b=this.near(b);const n=this.f.length,g=new Float32Array(n).fill(1e9),pr=new Int32Array(n).fill(-1),W=this.W,[bx,bz]=this.at(b),op=[a],h=i=>{const[x,z]=this.at(i);return Math.hypot(x-bx,z-bz)/this.s},fs=new Float32Array(n);g[a]=0;fs[a]=h(a);
    while(op.length){let m=0;for(let k=1;k<op.length;k++)if(fs[op[k]]<fs[op[m]])m=k;const c=op.splice(m,1)[0];if(c===b)break;const cx=c%W;
      for(const[dx,dz,w]of[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.42],[-1,1,1.42],[1,-1,1.42],[-1,-1,1.42]]){const x=cx+dx,k=c+dx+dz*W;if(x<0||x>=W||k<0||k>=n||this.f[k])continue;if(dx&&dz&&(this.f[c+dx]||this.f[c+dz*W]))continue;const v=g[c]+w+(fires?fires.near(...this.at(k))*14:0);if(v<g[k]-1e-4){g[k]=v;pr[k]=c;fs[k]=v+h(k);if(!op.includes(k))op.push(k)}}}
    const r=[];for(let c=b;c>=0&&c!==a;c=pr[c])r.push(this.at(c));return r.reverse()}
}
class Bot{
  constructor(a,lv,M){this.a=a;this.L=LEVELS[lv];this.M=M;this.grid=new Grid(M);this.reset(1)}
  reset(side){this.side=side;this.seen=0;this.see=false;this.last=null;this.path=[];this.nx=this.ny=0;this.vx=this.vy=0;this.think=0;this.hold=.2+Math.random()*1.2;this.st=0;this.sd=Math.random()<.5?1:-1;this.stT=0;this.aimHead=Math.random()<this.L.head;this.pause=0;this.burst=0;this.lost=0;this.watch=null;this.heard=0}
  hear(p,sure){if(this.see)return;const e=sure?.6:2;this.last=new V3(p.x+(Math.random()-.5)*e,0,p.z+(Math.random()-.5)*e);this.heard=1.4;if(this.think>.4)this.think=.15+Math.random()*.3}
  goal(foe){const g=this.grid,M=this.M;let t;if(this.last&&Math.random()<.75)t=[this.last.x+(Math.random()-.5)*3,this.last.z+(Math.random()-.5)*3];else t=[(Math.random()-.5)*(M.W-2),-this.side*Math.random()*M.L*.3+(Math.random()-.5)*4];this.path=g.path(g.id(this.a.p.x,this.a.p.z),g.id(...t))}
  tick(dt,foe,live){const a=this.a,I=a.in,L=this.L;I.f=I.s=0;I.fire=0;I.walk=0;I.crouch=0;I.jump=0;if(a.dead||!live){this.spin(dt,null);return}
    const eye=a.eye(),fh=new V3(foe.p.x,foe.p.y+lerp(1.7,1.24,foe.cr),foe.p.z),fc=new V3(foe.p.x,foe.p.y+lerp(1.25,.85,foe.cr),foe.p.z);
    const to=fh.clone().sub(eye),ang=Math.abs(wrap(Math.atan2(-to.x,-to.z)-a.yaw)),h=!foe.dead&&ang<1.15&&clear(eye,fh),c=!foe.dead&&ang<1.15&&clear(eye,fc),vis=h||c;
    this.heard-=dt;
    if(vis){if(!this.see){this.see=true;this.seen=0;this.first=true;this.need=L.react*(.8+Math.random()*.5)*(this.heard>0?.85:1)}this.seen+=dt;this.lost=0;this.last=foe.p.clone();this.fv=foe.v}
    else if(this.see){this.lost+=dt;if(this.lost>.35){this.see=false;this.aimHead=Math.random()<L.head;this.think=.1+Math.random()*.5;this.path=[];this.watchT=.6+Math.random()*1.4}}
    let tgt=null;
    if(this.see&&this.seen>this.need){const lag=L.react*.35,t=(h&&(this.aimHead||!c)?fh:fc).clone();// a hand following a moving target trails behind it. Better players lead the target by about as much
      if(vis){const ld=1.56/(L.spd*1.55)*(.3+.62*L.ctl);t.x+=(foe.v.x-a.v.x)*ld-foe.v.x*lag*.3;t.z+=(foe.v.z-a.v.z)*ld-foe.v.z*lag*.3}tgt=t;
      // fight: short strafes with full stops before each burst
      this.stT-=dt;if(this.stT<=0){this.st=this.st?0:1;if(Math.random()<L.strafe)this.sd*=-1;this.stT=this.st?.16+Math.random()*.28:.22+Math.random()*(a.G.auto?.35:.2);if(!this.st)this.burst=1+Math.floor(Math.random()*(to.length()<9?9:4))}
      const strafing=this.st&&Math.random()<1;if(strafing&&L.strafe>.3)I.s=this.sd;else{const r=a.v.x*Math.cos(a.yaw)-a.v.z*Math.sin(a.yaw),f=-a.v.x*Math.sin(a.yaw)-a.v.z*Math.cos(a.yaw);if(Math.abs(r)>.9)I.s=-Math.sign(r);if(Math.abs(f)>.9)I.f=-Math.sign(f)}
      if(!this.st&&this.crc===undefined)this.crc=Math.random()<.18;I.crouch=!this.st&&this.crc?1:0;
      if(a.G.scope&&!a.zoom&&a.gapT<=.3&&this.seen>this.need*.5)a.setZoom()}
    else if(!this.see){this.crc=undefined;if(a.zoom&&this.lost>.8)a.zoom=0;
      if(a.ammo<a.G.mag*.4&&this.lost>.5||a.ammo===0)a.reload()&&this.onReload&&this.onReload();
      if(this.hold>0){this.hold-=dt;tgt=this.look()}
      else if(this.watchT>0){this.watchT-=dt;tgt=this.last&&new V3(this.last.x,1.6,this.last.z)}
      else{if(!this.path.length){this.think-=dt;if(this.think<=0){this.goal(foe);this.think=.3+Math.random()*1.3}}
        if(this.path.length){const p=this.path[0],dx=p[0]-a.p.x,dz=p[1]-a.p.z,d=Math.hypot(dx,dz);if(d<.35){this.path.shift();if(Math.random()<.035)this.hold=.4+Math.random()*1.1}
          const f=(-dx*Math.sin(a.yaw)-dz*Math.cos(a.yaw))/d,s=(dx*Math.cos(a.yaw)-dz*Math.sin(a.yaw))/d;I.f=f;I.s=s;if(this.heard>0&&Math.random()<.9)I.walk=1;this.stuck=(this.stuck||0)+(a.speed<.4?dt:-dt);if(this.stuck>.7){this.path=[];this.stuck=0;this.think=0}else if(this.stuck<0)this.stuck=0}
        tgt=this.look()}}
    // walk out of a fire before anything else
    if(fires&&fires.near(a.p.x,a.p.z)>0){if((this.escT=(this.escT||0)-dt)<=0||!this.esc||Math.hypot(this.esc[0]-a.p.x,this.esc[1]-a.p.z)<.3){this.escT=.15;let b=null,bd=1e9;const g=this.grid;for(let i=0;i<g.f.length;i++)if(!g.f[i]){const[x,z]=g.at(i),d=(x-a.p.x)**2+(z-a.p.z)**2;if(d<bd&&!fires.near(x,z)){bd=d;b=[x,z]}}this.esc=b&&(g.path(g.id(a.p.x,a.p.z),g.id(...b))[0]||b)}if(this.esc){const q=this.esc,dx=q[0]-a.p.x,dz=q[1]-a.p.z,d=Math.hypot(dx,dz)||1;I.f=(-dx*Math.sin(a.yaw)-dz*Math.cos(a.yaw))/d;I.s=(dx*Math.cos(a.yaw)-dz*Math.sin(a.yaw))/d;I.crouch=I.walk=0;this.path=[]}}
    // empty in the middle of a fight: pistol out. Back to the main gun once it is quiet
    if(a.slot===0&&a.ammo===0&&this.see&&a.mags[1]>0&&a.relT<=0){a.swap(1)}else if(a.slot===1&&a.lo[0]&&!this.see&&this.lost>.9&&a.relT<=0){a.swap(0)}
    this.spin(dt,tgt);
    // pull the trigger only when the sights are close enough
    if(tgt&&this.see&&this.seen>this.need&&vis&&a.canFire()){const d=to.length(),half=Math.atan2(this.aimHead&&h?.13:.24,d)/D2R,e=Math.hypot(this.ex,this.ey)/D2R;// the longer it has held its fire, the less perfect the shot has to be
      const wait=clamp((Math.min(a.since,this.seen)-.4)/.9,0,1),still=a.speed<a.G.run*(.36+wait*.24);if(e<half*(1+wait*.8)+L.tol*.55*(1+wait)&&(still||d<3.5||L.strafe<.3)&&(!a.G.scope||a.zoom&&a.zoomT>.14||d<4)){if(a.G.auto){if(this.burst>0){I.fire=1;}else if(a.since>.36){this.burst=1+Math.floor(Math.random()*(d<9?9:4))}}else if(a.since>a.G.gap+(a.G.scope?0:.05+Math.random()*.1/L.strafe))I.fire=1}}
    if(I.fire&&a.canFire())this.burst--;if(a.ammo===0&&a.relT<=0){a.reload()&&this.onReload&&this.onReload()}}
  // keep the crosshair at head height on the place the opponent would step out from
  look(){const a=this.a;if(this.last&&this.heard>-3&&Math.hypot(this.last.x-a.p.x,this.last.z-a.p.z)>1)return new V3(this.last.x,1.62,this.last.z);if(this.path&&this.path.length){const q=this.path[Math.min(6,this.path.length-1)];if(Math.hypot(q[0]-a.p.x,q[1]-a.p.z)>.6){const m=.45;return new V3(lerp(q[0],-a.p.x*.3,m),1.62,lerp(q[1],-this.side*this.M.L*.35,m))}}return new V3(0,1.62,-this.side*this.M.L*.3)}
  spin(dt,t){const a=this.a,L=this.L;if(!t){this.ex=this.ey=9;return}const e=a.eye(),dx=t.x-e.x,dy=t.y-e.y,dz=t.z-e.z;
    // slow drifting error, bigger just after a fast flick
    const k=Math.min(1,dt*3.5),sh=L.shake*D2R*(1+Math.min(1.6,Math.hypot(this.vx,this.vy)*.35))*(this.see?1:.6);this.nx+=((Math.random()-.5)*2*sh*4.2-this.nx)*k;this.ny+=((Math.random()-.5)*2*sh*2.8-this.ny)*k;
    const r=a.recoil(),ty=Math.atan2(-dx,-dz)+r[0]*D2R*L.ctl,tp=Math.atan2(dy,Math.hypot(dx,dz))-r[1]*D2R*L.ctl;this.ex=wrap(ty-a.yaw);this.ey=tp-a.pitch;
    const w=(this.see?L.spd:Math.min(6,L.spd))*1.55,z=.78,ax=w*w*(this.ex+this.nx)-2*z*w*this.vx,ay=w*w*(this.ey+this.ny)-2*z*w*this.vy;this.vx=clamp(this.vx+ax*dt,-9,9);this.vy=clamp(this.vy+ay*dt,-6,6);a.yaw=wrap(a.yaw+this.vx*dt);a.pitch=clamp(a.pitch+this.vy*dt,-1.4,1.4)}
}
