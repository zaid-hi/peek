// What you see after you die, as in CS: the picture pulls back behind your own falling body and keeps looking the way you looked.
// It never swings round to whoever shot you. The red comes in over a moment, and the next round or life fades in from black.
class DownCam{
  constructor(){this.pos=new V3();this.from=new V3();this.to=new V3();this.on=false}
  // no wall, crate or ceiling this close to the camera
  free(x,y,z,r=.2){for(const b of BOX)if(x>b.a[0]-r&&x<b.b[0]+r&&y>b.a[1]-r&&y<b.b[1]+r&&z>b.a[2]-r&&z<b.b[2]+r)return false;return true}
  // eye, yaw, pitch: the last picture before the end. v: how fast you ran. Running backwards the body slides towards the camera, so that stays further off. cut: no glide
  start(eye,yaw,pitch,v,cut){let best=-9;this.on=true;this.t=0;this.cut=cut;this.yaw=this.y0=yaw;this.pitch=this.p0=pitch;this.from.copy(this.pos.copy(eye));this.sy=new Spr(4.5,1);this.sp=new Spr(4.5,1);this.ty=this.gy=0;const back=2.1+Math.max(0,v.x*Math.sin(yaw)+v.z*Math.cos(yaw))*.28;
    // straight back if there is room, else back and to a side
    for(const a of[0,.5,-.5,1,-1,1.5,-1.5]){const d=_dv.set(Math.sin(yaw+a)*back,.3,Math.cos(yaw+a)*back);let s=0;while(s<1&&this.free(eye.x+d.x*(s+.05),eye.y+d.y*(s+.05),eye.z+d.z*(s+.05)))s+=.05;const w=Math.hypot(d.x,d.z)*s-Math.abs(a)*.6;if(w>best+.01){best=w;this.to.copy(eye).addScaledVector(d,Math.min(1,s))}}}
  // at: the middle of the body. The view only tips down to it, slowly
  tick(dt,at){this.t+=dt;const u=this.cut?1:clamp(this.t/.55,0,1),x=at.x-this.to.x,z=at.z-this.to.z,d=Math.hypot(x,z);this.pos.lerpVectors(this.from,this.to,1-(1-u)**3);
    if(d>.8)this.ty=wrap(Math.atan2(-x,-z)-this.y0);this.gy=lerp(this.gy,this.ty,1-Math.exp(-dt*6));this.yaw=this.y0+this.sy.to(this.gy,dt,.785/* 45 degrees a second: against a wall the view has far to turn */);this.pitch=this.p0+this.sp.to(clamp(Math.atan2(at.y-this.to.y,Math.max(d,.8))+.26,-.8,.1)-this.p0,dt)}
  // the camera starts inside the head: no body until it is out
  get out(){return this.pos.distanceToSquared(this.from)>.2}
}
const DOWN={cam:new DownCam(),body:null,black:0,shown:-1,
  // seconds after your death before you look through your teammate's eyes
  FOLLOW:1.25,
  // your own body, with what you carry made ready in the countdown, so that nothing has to load while you die
  ready(){if(!this.body){const s=this.body=new Soldier();s.gu='me';s.col.value.set('#35dbff');s.root.visible=false;W.scene.add(s.root)}const s=this.body,done=this.done=this.done||{};s.wear(S.char);s.fall=null;s.root.visible=false;
    for(const k of new Set([...me.lo.filter(Boolean),S.knife])){if(done[k])continue;done[k]=1;s.setGun(k);if(R.compileAsync){const t=R.getRenderTarget();R.setRenderTarget(post.rt);try{R.compileAsync(s.root,cam,W.scene).catch(()=>{})}finally{R.setRenderTarget(t)}}}},
  start(d,part,pow,dm){if(!this.body)this.ready();const s=this.body;s.revive();s.helmet(armor());s.root.visible=true;for(let i=0;i<4;i++)s.walk(me,.08);
    const at=s.wp(part==='head'?'Head':'Spine2');REP.died(d,part,pow,s);if(part!=='fire'&&part!=='self')ju.blood(at,d,2,dm,false);
    s.root.visible=false;this.cam.start(cam.position,cam.rotation.y,cam.rotation.x,me.v,!+S.cm||matchMedia('(prefers-reduced-motion:reduce)').matches)},
  tick(dt){const s=this.body;if(!s||!s.fall)return;s.drop(dt);this.cam.tick(dt,s.fall.p.Pelvis.a);s.root.visible=this.cam.out},
  // how red the picture is, t seconds after the end: at the edges, and all over
  red(t){const u=clamp(t/.45,0,1),e=u*u*(3-2*u);return[.3+.5*e,.3*e]},
  tint(a,b){if(this.a!==a)$('#hurt').style.opacity=this.a=a;if(this.b!==b)$('#down').style.opacity=this.b=b},
  // soon somewhere else: the next round, the next life or your teammate's eyes
  soon(mate,follow){if(G.st==='over'&&!G.lap)return G.t<.24||this.black>0&&G.t>8.2/* a guest waits for the host to start the round */;if(!me.dead||!this.cam.on||G.st!=='live')return false;if(DM.on&&!DM.team)return DM.rt<.24;return!!mate&&!!mate.name&&!mate.a.dead&&!follow&&deadT>this.FOLLOW-.24},
  frame(dt,mate,follow){if(this.cam.on&&(!me.dead||!G.on)){if(G.on)this.black=1;this.clear()}
    this.black=!G.on||G.st==='end'?0:clamp(this.black+(this.soon(mate,follow)?dt/.22:-dt/.35),0,1);const b=this.black,o=b*b*(3-2*b);if(o!==this.shown)$('#fade').style.opacity=this.shown=o},
  clear(){this.cam.on=false;if(this.body){this.body.fall=null;this.body.root.visible=false}}};
