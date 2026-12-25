// Flash, tracers, bullet holes, dust and spent cases. Everything is pooled so nothing is created mid-fight.
const canvasTex=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
class Fx{
  constructor(scene,vscene){this.s=scene;const add=THREE.AdditiveBlending;
    const soft=canvasTex(64,(x,n)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.4,'#ffffff88');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,n,n)});
    const fl=canvasTex(128,(x,n)=>{x.translate(64,64);for(let i=0;i<9;i++){x.rotate(TAU/9+.2);const l=30+Math.random()*32,g=x.createLinearGradient(0,0,l,0);g.addColorStop(0,'#fffbe6');g.addColorStop(.4,'#ffc860cc');g.addColorStop(1,'#ff780000');x.fillStyle=g;x.beginPath();x.moveTo(0,-7);x.lineTo(l,0);x.lineTo(0,7);x.fill()}const g=x.createRadialGradient(0,0,0,0,0,26);g.addColorStop(0,'#fff');g.addColorStop(1,'#ffb84000');x.fillStyle=g;x.fillRect(-64,-64,n,n)});
    const hole=canvasTex(64,(x,n)=>{const g=x.createRadialGradient(32,32,3,32,32,30);g.addColorStop(0,'#0b0907');g.addColorStop(.2,'#1a1612f5');g.addColorStop(.32,'#cfc4b0b0');g.addColorStop(.6,'#cfc4b040');g.addColorStop(1,'#cfc4b000');x.fillStyle=g;x.fillRect(0,0,n,n)});
    const sp=(t,b,c)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,blending:b||THREE.NormalBlending,transparent:true,depthWrite:false,color:c||'#fff'}));m.visible=false;return m};
    this.vf=sp(fl,add);this.vf.material.color.setScalar(2.6);vscene.add(this.vf);this.vg=sp(soft,add,'#ffb765');vscene.add(this.vg);this.vl=new THREE.PointLight('#ffb45a',0,1.6,2);vscene.add(this.vl);
    this.sm=[];for(let i=0;i<18;i++){const m=sp(soft);m.material.color.set('#b9b4ab');vscene.add(m);this.sm.push({m,t:9,v:new V3()})}this.smi=0;this.sma=0;
    this.ff=sp(fl,add);this.ff.material.color.setScalar(2.6);scene.add(this.ff);this.light=new THREE.PointLight('#ffb45a',0,9,2);scene.add(this.light);
    this.tr=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:new THREE.Color('#ffd79a').multiplyScalar(2.2),transparent:true,blending:add,depthWrite:false}));m.visible=false;m.frustumCulled=false;scene.add(m);this.tr.push({m,t:0})}
    this.ho=[];const hm=new THREE.MeshBasicMaterial({map:hole,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});for(let i=0;i<70;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.13,.13),hm);m.visible=false;scene.add(m);this.ho.push(m)}
    this.pf=[];for(let i=0;i<70;i++){const m=sp(soft);scene.add(m);this.pf.push({m,t:0,v:new V3()})}
    this.cs=[];const cm=new THREE.MeshStandardMaterial({color:'#c9973a',metalness:.9,roughness:.35}),cg=new THREE.CylinderGeometry(.0032,.0032,.018,8);for(let i=0;i<16;i++){const m=new THREE.Mesh(cg,cm);m.visible=false;scene.add(m);this.cs.push({m,t:0,v:new V3(),r:new V3()})}
    this.mark=sp(canvasTex(64,(x)=>{x.strokeStyle='#fff';x.lineWidth=6;x.translate(32,32);x.rotate(Math.PI/4);x.strokeRect(-15,-15,30,30)}),0,S.enemy);this.mark.material.depthTest=false;this.mark.material.sizeAttenuation=false;this.mark.scale.setScalar(.055);this.mark.renderOrder=9;scene.add(this.mark);
    this.i={tr:0,ho:0,pf:0,cs:0};this.ft=0;this.vt=0}
  nx(k){const a=this[k];return a[this.i[k]=(this.i[k]+1)%a.length]}
  flashMe(z){this.vz=z*(.85+Math.random()*.35);this.vf.material.rotation=Math.random()*6;this.vt=this.vd=.042;this.vf.visible=this.vg.visible=true}
  // every frame: the flash stays on the muzzle while the gun kicks, and a hot barrel smokes
  hands(p,heat,dt){if(this.vf.visible){const k=clamp(this.vt/this.vd,0,1);this.vf.position.copy(p);this.vg.position.copy(p);this.vf.scale.setScalar(this.vz*(1.25-k*.35));this.vf.material.opacity=k;this.vg.scale.setScalar(this.vz*1.9);this.vg.material.opacity=k*.45;this.vl.position.copy(p);this.vl.intensity=k*this.vz*2.4}else this.vl.intensity=0;
    if(p&&heat>.3){this.sma+=dt*(6+heat*16);while(this.sma>1){this.sma--;const q=this.sm[this.smi=(this.smi+1)%this.sm.length];q.m.position.copy(p);q.v.set((Math.random()-.5)*.03,.07+Math.random()*.05,(Math.random()-.5)*.03);q.t=0;q.o=.05*Math.min(1,heat);q.m.material.rotation=Math.random()*6;q.m.visible=true}}
    for(const q of this.sm)if(q.m.visible){q.t+=dt;const k=q.t/.7;if(k>=1){q.m.visible=false;continue}q.m.position.addScaledVector(q.v,dt);q.m.scale.setScalar(.012+k*.075);q.m.material.opacity=q.o*Math.sin(Math.min(1,k*1.3+.1)*PI)}}
  calm(){this.vf.visible=this.vg.visible=false;this.vl.intensity=0;for(const q of this.sm)q.m.visible=false}
  flashFoe(p){this.ff.position.copy(p);this.ff.scale.setScalar(.55);this.ff.material.rotation=Math.random()*6;this.ff.visible=true;this.lit(p)}
  lit(p){this.light.position.copy(p);this.light.intensity=14;this.ft=.045}
  tracer(a,b,w=.012){const q=this.nx('tr'),d=b.clone().sub(a),l=d.length();if(l<1)return;d.normalize();q.a=a.clone().addScaledVector(d,.4);q.d=d;q.l=l-.4;q.t=0;q.w=w;q.m.quaternion.setFromUnitVectors(new V3(0,0,1),d);q.m.visible=true;this.mvT(q)}
  mvT(q){const h=Math.min(q.l,q.t*190+3),s=Math.max(0,h-7);q.m.scale.set(q.w,q.w,h-s);q.m.position.copy(q.a).addScaledVector(q.d,(h+s)/2);q.m.material.opacity=.55*(1-q.t/.09)}
  puff(p,v,c,s,l,o=.7,hot=0){const q=this.nx('pf');q.m.position.copy(p);q.v.copy(v);q.m.material.color.set(c);if(hot)q.m.material.color.multiplyScalar(hot);q.s=s;q.l=l;q.o=o;q.t=0;q.m.visible=true}
  wall(p,n){const h=this.nx('ho');h.position.copy(p).addScaledVector(n,.004);h.quaternion.setFromUnitVectors(new V3(0,0,1),n);h.rotateZ(Math.random()*6);h.scale.setScalar(.8+Math.random()*.4);h.visible=true;for(let i=0;i<3;i++)this.puff(p,n.clone().multiplyScalar(.6+i*.7).add(new V3(Math.random()-.5,Math.random()*.6,Math.random()-.5)),'#cfc2ab',.1+i*.05,.35+i*.1,.5);for(let i=0;i<4;i++)this.puff(p,n.clone().multiplyScalar(1.5+Math.random()*2.5).add(new V3(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(2.6)),'#ffcf86',.008+Math.random()*.01,.09+Math.random()*.1,1,2.6)}
  spark(p,n){for(let i=0;i<7;i++){const v=n.clone().multiplyScalar(1+Math.random()*2.4).add(new V3(Math.random()-.5,Math.random()*.9,Math.random()-.5).multiplyScalar(3));this.puff(p,v,i%2?'#ffd27a':'#fff3cf',.012+Math.random()*.012,.14+Math.random()*.12,1,3)}this.puff(p,n.clone().multiplyScalar(.5),'#cfc2ab',.09,.3,.4)}
  blood(p,d,head){for(let i=0;i<(head?5:3);i++)this.puff(p,d.clone().multiplyScalar(.5+Math.random()*1.6).add(new V3(Math.random()-.5,Math.random()*.8,Math.random()-.5)),'#7d0d08',head?.13:.08,.28,.85)}
  shell(p,r,v){const q=this.nx('cs');q.m.position.copy(p).addScaledVector(r,.12);q.v.copy(r).multiplyScalar(2.6+Math.random()).add(v);q.v.y+=1.6+Math.random()*.6;q.r.set(Math.random()*20,Math.random()*20,9);q.t=0;q.m.visible=true}
  wipe(){for(const h of this.ho)h.visible=false;for(const q of[...this.tr,...this.pf,...this.cs])q.m.visible=false;this.mark.visible=false}
  tick(dt){this.vt-=dt;if(this.vt<=0)this.vf.visible=this.vg.visible=false;this.ft-=dt;if(this.ft<=0){this.ff.visible=false;this.light.intensity=0}
    for(const q of this.tr)if(q.m.visible){q.t+=dt;if(q.t>.09)q.m.visible=false;else this.mvT(q)}
    for(const q of this.pf)if(q.m.visible){q.t+=dt;const k=q.t/q.l;if(k>=1){q.m.visible=false;continue}q.v.multiplyScalar(Math.exp(-dt*5));q.m.position.addScaledVector(q.v,dt);q.m.scale.setScalar(q.s*(1+k*2.6));q.m.material.opacity=q.o*(1-k)}
    for(const q of this.cs)if(q.m.visible){q.t+=dt;if(q.t>3){q.m.visible=false;continue}q.v.y-=11*dt;q.m.position.addScaledVector(q.v,dt);if(q.m.position.y<.01){q.m.position.y=.01;q.v.y=Math.abs(q.v.y)>.7?-q.v.y*.35:0;q.v.x*=.5;q.v.z*=.5;q.r.multiplyScalar(.4)}q.m.rotation.x+=q.r.x*dt;q.m.rotation.z+=q.r.y*dt}}
}
