// Practice range: a wall to spray and one target that never shoots. It strafes like a player, or stands still when you press T.
class Target{
  constructor(a){this.a=a;this.see=false;this.last=null;this.move=1;this.reset()}
  reset(){const a=this.a;a.p.set(0,0,-3);a.pp.copy(a.p);a.v.set(0,0,0);this.s=1;this.t=.8;this.rt=0}
  hear(){}
  // back on its feet a moment after it fell, with you topped up as well
  tick(dt,foe){const a=this.a,I=a.in;I.f=I.s=I.jump=I.crouch=I.walk=I.fire=0;
    if(a.dead||foe.dead){if((this.rt+=dt)<1.1)return;this.rt=0;if(foe.dead){round(0);return}a.hp=100;a.ar=armor()?100:0;a.dead=false;a.v.set(0,0,0);a.p.set(clamp(a.p.x,-3,3),0,-3);a.pp.copy(a.p);foeS.revive();foeS.helmet(armor());foe.nade=1;RD={shots:0,hits:0};G.ks=0;return}
    a.yaw=Math.atan2(a.p.x-foe.p.x,a.p.z-foe.p.z);a.pitch=0;if(!this.move)return;
    if((this.t-=dt)<0||a.p.x*this.s>3.2){this.t=.45+Math.random()*1.1;this.s=a.p.x>3?-1:a.p.x<-3?1:-this.s}
    I.s=this.s*(Math.cos(a.yaw)>0?1:-1)}
}
