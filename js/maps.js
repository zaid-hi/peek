// Arenas. Every layout is written for one half and turned 180 degrees for the other, so both sides are identical.
// solid: [x, z, width, depth, height, look, bottom]
const MAPS=[
 {name:'Courtyard',sky:'sky0',sun:[.42,.8,.36],sunC:'#fff0d8',sunI:3.5,exp:.92,W:16,L:26,floor:'concrete_pavers_02',fs:.32,wall:'concrete_wall_008',band:'blue_plaster_weathered',spawn:[1.2,11.4],
  mid:[[0,0,3.4,.7,3.1,'plaster']],
  half:[[-5.3,4.1,1.3,1.3,1.3,'crate'],[-5.25,4.15,1.05,1.05,1.05,'crate',1.3],[-3.95,4.35,1.2,1.2,1.2,'crate'],[4.7,5.4,.6,3,3.1,'plaster'],[.8,7.6,1.55,.45,1.1,'barrier'],[7.2,2.1,.56,.56,.88,'barrel'],[7.25,2.8,.56,.56,.88,'barrel'],[-2.6,9.2,1.24,.52,.46,'mcrate'],[-7.4,8.6,1.2,1.2,1.2,'crate']]},
 {name:'Depot',sky:'sky1',sun:[-.62,.42,.5],sunC:'#ffd9a8',sunI:4,exp:1,W:15,L:34,floor:'hangar_concrete_floor',fs:.4,wall:'worn_plaster_wall',band:'yellow_plaster',spawn:[3.4,15.4],
  mid:[],
  half:[[2.3,3.6,2.44,6.06,2.6,'boxr'],[-5.9,5.2,2.44,6.06,2.6,'boxb'],[-.1,9.4,1.55,.45,1.1,'barrier'],[6.6,8.4,1.3,1.3,1.3,'crate'],[-2.6,7.4,1.24,.52,.46,'mcrate'],[-2.6,7.4,1.24,.52,.46,'mcrate',.46],[5.2,2.3,.56,.56,.88,'barrel'],[2.6,11.6,1.2,1.2,1.2,'crate'],[-6.6,12.6,1.55,.45,1.1,'barrier']]},
 {name:'Passage',sky:'sky0',sun:[.5,.86,-.28],sunC:'#fff0d8',sunI:3.5,exp:.92,W:10.4,L:30,floor:'concrete_pavers_02',fs:.32,wall:'red_plaster_weathered',band:'concrete_wall_008',spawn:[-3.2,13.4],
  mid:[[0,0,1.3,1.3,1.3,'crate']],
  half:[[-4.55,4.6,1.3,.5,3.2,'plaster'],[-3.1,4.6,1.6,.5,1.05,'plaster'],[-3.1,4.6,1.6,.5,1.25,'plaster',1.95],[-.65,4.6,3.3,.5,3.2,'plaster'],[1.8,4.6,1.6,.5,.95,'plaster',2.25],[3.9,4.6,2.6,.5,3.2,'plaster'],[-4.1,1.3,1.2,1.2,1.2,'crate'],[2.7,9.4,1.55,.45,1.1,'barrier'],[-1.6,8.6,1.3,1.3,1.3,'crate'],[4.6,7.6,.56,.56,.88,'barrel']]}
];
function solids(M){const o=[],add=(x,z,w,d,h,k,y=0,f)=>o.push({a:[x-w/2,y,z-d/2],b:[x+w/2,y+h,z+d/2],k,f});
  for(const r of M.mid)add(...r.slice(0,6),r[6]||0);for(const r of M.half){add(...r.slice(0,6),r[6]||0);add(-r[0],-r[1],...r.slice(2,6),r[6]||0,1)}
  const{W,L}=M,h=4.6,t=.5;add(0,L/2+t/2,W+1,t,h,'wall');add(0,-L/2-t/2,W+1,t,h,'wall');add(W/2+t/2,0,t,L,h,'wall');add(-W/2-t/2,0,t,L,h,'wall');
  o.push({a:[-60,-1,-60],b:[60,0,60],k:'floor'});return o}
// free-standing look for one map: meshes, soft shading worked out once per corner point, sky
class World{
  constructor(R){this.R=R;this.scene=new THREE.Scene();this.g=new THREE.Group();this.scene.add(this.g);
    this.sun=new THREE.DirectionalLight('#fff',3);this.sun.castShadow=true;this.scene.add(this.sun,this.sun.target);const c=this.sun.shadow;c.mapSize.set(2048,2048);c.bias=-.0004;c.normalBias=.025;
    this.sd=new V3();this.still()}
  // The arena never moves, so its shadow is drawn once per map and kept. Each frame starts from that copy and adds only what moves.
  still(){const R=this.R,sm=R.shadowMap,draw=sm.render,sh=this.sun.shadow,gl=R.getContext(),fb=t=>R.properties.get(t).__webglFramebuffer;
    const copy=(from,to)=>{const w=to.width,h=to.height;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb(from));gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb(to));gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb(sh.map));gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb(sh.map))};
    sm.render=(L,sc,cam)=>{if(sc!==this.scene||!L.includes(this.sun))return draw(L,sc,cam);
      if(this.kept!==this.M){const v=sc.children.filter(o=>o!==this.g&&o.visible);for(const o of v)o.visible=false;draw(L,sc,cam);for(const o of v)o.visible=true;
        if(!this.keep){this.keep=new THREE.WebGLRenderTarget(sh.map.width,sh.map.height);R.initRenderTarget(this.keep)}const t=R.getRenderTarget();R.setRenderTarget(sh.map);copy(sh.map,this.keep);R.setRenderTarget(t);this.kept=this.M}
      const clear=R.clear;this.g.visible=false;R.clear=()=>copy(this.keep,sh.map);try{draw(L,sc,cam)}finally{R.clear=clear;this.g.visible=true}}}
  async load(){const P=await Promise.all(['wooden_military_crate','Barrel_01','concrete_road_barrier_02'].map(n=>glb(n+'.glb')));
    const ms=await Promise.all([pbr('mcrate'),pbr('barrel'),pbr('barrier')]);this.prop={};['mcrate','barrel','barrier'].forEach((k,i)=>{const s=P[i].scene;s.traverse(o=>{if(o.isMesh){o.material=ms[i];o.castShadow=o.receiveShadow=true}});this.prop[k]=s});
    const T=['concrete_pavers_02','hangar_concrete_floor','concrete_wall_008','worn_plaster_wall','yellow_plaster','blue_plaster_weathered','red_plaster_weathered','box_profile_metal_sheet','painted_metal_shutter','wood_plank_wall'];
    this.mt={};await Promise.all(T.map(async t=>{this.mt[t]=this.ao(await pbr(t,true))}));
    const v=(k,c,o={})=>{const m=this.ao(this.mt[k].clone());m.color.set(c);Object.assign(m,o);return m};
    this.mt.boxr=v('box_profile_metal_sheet','#d2432a');this.mt.boxb=v('box_profile_metal_sheet','#2f8fb0');this.mt.boxr.map=this.mt.boxb.map=await this.grey('box_profile_metal_sheet_d');
    this.mt.hangar_concrete_floor.color.setRGB(4.6,3.5,2.5);this.mt.cap=v('concrete_wall_008','#b9ad9b');this.mt.wood=v('wood_plank_wall','#fff');this.mt.wood.color.setRGB(3.6,3,2.3);this.mt.woodd=v('wood_plank_wall','#fff');this.mt.woodd.color.setRGB(2.7,2.15,1.55);
    this.pm=new THREE.PMREMGenerator(this.R);this.sky={};for(const k of['sky0','sky1'])this.sky[k]=await this.mkSky(k)}
  async grey(n){const t=await tex(n,true,true),c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.filter='grayscale(1) brightness(2.1)';x.drawImage(t.image,0,0);const r=t.clone();r.image=c;r.needsUpdate=true;return r}
  async mkSky(k){const t=await tex(k,true),c=document.createElement('canvas');c.width=4096;c.height=2048;const x=c.getContext('2d');x.drawImage(t.image,0,0,4096,1100);const g=x.createLinearGradient(0,1010,0,1100);g.addColorStop(0,'rgba(150,132,112,0)');g.addColorStop(1,'rgb(150,132,112)');x.fillStyle=g;x.fillRect(0,1010,4096,90);x.fillStyle='rgb(150,132,112)';x.fillRect(0,1099,4096,949);
    const r=new THREE.CanvasTexture(c);r.mapping=THREE.EquirectangularReflectionMapping;r.colorSpace=THREE.SRGBColorSpace;return{bg:r,env:this.pm.fromEquirectangular(r).texture}}
  // soft shade only darkens sky light, never direct sun
  ao(m){m.vertexColors=false;m.onBeforeCompile=s=>{s.vertexShader='attribute float shade;varying float vSh;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSh=shade;');
      s.fragmentShader='varying float vSh;\n'+s.fragmentShader.replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vSh;reflectedLight.indirectSpecular*=vSh*vSh;')};m.customProgramCacheKey=()=>'ao';return m}
  build(i){const M=this.M=MAPS[i];this.g.traverse(o=>{if(o.isMesh&&o.userData.own)o.geometry.dispose()});this.g.clear();BOX=this.box=solids(M);
    const sk=this.sky[M.sky];this.scene.background=sk.bg;this.scene.environment=sk.env;this.scene.environmentIntensity=1.5;this.scene.backgroundIntensity=1.28;this.scene.fog=new THREE.Fog(M.fog||'#c9cdd0',24,150);
    this.sd.set(...M.sun).normalize();this.sun.color.set(M.sunC);this.sun.intensity=M.sunI;this.sun.position.copy(this.sd).multiplyScalar(40);const s=Math.hypot(M.W,M.L)/2+2,c=this.sun.shadow.camera;c.left=c.bottom=-s;c.right=c.top=s;c.near=5;c.far=80;c.updateProjectionMatrix();
    this.bat={};this.rays=[];for(let k=0;k<26;k++){const y=1-(k+.5)/26,r=Math.sqrt(1-y*y),a=k*2.39996;this.rays.push([Math.cos(a)*r,y,Math.sin(a)*r])}
    for(const b of BOX)this.solid(b,M);this.dress(M);
    for(const k in this.bat){const q=this.bat[k],h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));h.setAttribute('normal',new THREE.Float32BufferAttribute(q.n,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(q.u,2));h.setAttribute('shade',new THREE.Float32BufferAttribute(q.s,1));h.setIndex(q.i);
      const m=new THREE.Mesh(h,this.mt[k]);m.castShadow=k!==M.floor;m.receiveShadow=true;m.userData.own=1;this.g.add(m)}
    this.bat=null}
  shade(x,y,z,n){const N=n,t=Math.abs(N[1])>.9?[1,0,0]:[0,1,0],u=new V3(...t).cross(_n.set(...N)).normalize(),w=new V3(...N).cross(u),o=new V3(x+N[0]*.02,y+N[1]*.02,z+N[2]*.02),d=new V3();let a=0;
    for(const r of this.rays){d.set(u.x*r[0]+N[0]*r[1]+w.x*r[2],u.y*r[0]+N[1]*r[1]+w.y*r[2],u.z*r[0]+N[2]*r[1]+w.z*r[2]);const k=cast(o,d,7);a+=k>=7?(d.y>-.05?1:.55):.12+.5*clamp(k/7,0,1)}
    return clamp(a/this.rays.length*1.08,.12,1)}
  // a flat panel split into a grid so the soft shading has somewhere to live
  face(mat,o,U,V,n,sc,flat){const q=this.bat[mat]||(this.bat[mat]={p:[],n:[],u:[],s:[],i:[]}),lu=Math.hypot(...U),lv=Math.hypot(...V),st=flat?9:.42,a=Math.max(1,Math.round(lu/st)),b=Math.max(1,Math.round(lv/st)),B=q.p.length/3;
    for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const p=[0,1,2].map(k=>o[k]+U[k]*i/a+V[k]*j/b);q.p.push(...p);q.n.push(...n);
        let u=Math.abs(n[0])>.5?p[2]:p[0],v=Math.abs(n[1])>.5?p[2]:p[1];if(sc.r){const e=u;u=v;v=e}q.u.push(u*sc.s+(sc.x||0),v*sc.s+(sc.y||0));const e=[0,1,2].map(k=>p[k]+(U[k]/lu)*(i===0?.03:i===a?-.03:0)+(V[k]/lv)*(j===0?.03:j===b?-.03:0));q.s.push(flat===2?1:this.shade(...e,n))}
    for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=B+j*(a+1)+i;q.i.push(k,k+1,k+a+2,k,k+a+2,k+a+1)}}
  block(mat,a,b,sc={s:.5},flat,skip=''){const[x,y,z]=a,w=b[0]-x,h=b[1]-y,d=b[2]-z,X=b[0],Y=b[1],Z=b[2];
    skip.includes('f')||this.face(mat,[x,y,Z],[w,0,0],[0,h,0],[0,0,1],sc,flat);skip.includes('b')||this.face(mat,[X,y,z],[-w,0,0],[0,h,0],[0,0,-1],sc,flat);
    skip.includes('r')||this.face(mat,[X,y,Z],[0,0,-d],[0,h,0],[1,0,0],sc,flat);skip.includes('l')||this.face(mat,[x,y,z],[0,0,d],[0,h,0],[-1,0,0],sc,flat);
    skip.includes('t')||this.face(mat,[x,Y,Z],[w,0,0],[0,0,-d],[0,1,0],sc,flat);if(y>.01&&!skip.includes('u'))this.face(mat,[x,y,z],[w,0,0],[0,0,d],[0,-1,0],sc,flat)}
  solid(b,M){const{a,b:e,k}=b,w=e[0]-a[0],h=e[1]-a[1],d=e[2]-a[2],cx=(a[0]+e[0])/2,cz=(a[2]+e[2])/2;
    if(k==='floor'){this.face(M.floor,[-M.W/2,0,M.L/2],[M.W,0,0],[0,0,-M.L],[0,1,0],{s:M.fs});this.face(M.floor,[-60,-.03,60],[120,0,0],[0,0,-120],[0,1,0],{s:M.fs},2);return}
    if(k==='wall'){this.block(M.band,a,[e[0],1.15,e[2]],{s:.5},0,'tu');this.block(M.wall,[a[0],1.15,a[2]],e,{s:.4},0,'tu');const o=.06;this.block('cap',[a[0]-o,e[1],a[2]-o],[e[0]+o,e[1]+.12,e[2]+o],{s:.5},2);return}
    if(k==='plaster'){const m=M.wall;if(a[1]<.1&&h>2){this.block(M.band,a,[e[0],1.15,e[2]],{s:.5},0,'tu');this.block(m,[a[0],1.15,a[2]],e,{s:.4},0,'u')}else this.block(a[1]<.1?M.band:m,a,e,{s:.4});return}
    if(k==='crate'){const f=.09,i=.035;this.block('wood',[a[0]+i,a[1]+i,a[2]+i],[e[0]-i,e[1]-i,e[2]-i],{s:.62,x:cx*.37,y:cz*.21},0);
      const B=(p,q,r)=>this.block('woodd',p,q,{s:.62,r,x:p[0]*.3,y:p[2]*.7},0);
      for(const x of[a[0],e[0]-f])for(const z of[a[2],e[2]-f])B([x,a[1],z],[x+f,e[1],z+f],1);
      for(const y of[a[1]+.001,e[1]-f-.001]){for(const z of[a[2]+.002,e[2]-f-.002])B([a[0]+f,y,z],[e[0]-f,y+f,z+f]);for(const x of[a[0]+.002,e[0]-f-.002])B([x,y,a[2]+f],[x+f,y+f,e[2]-f])}
      return}
    if(k==='boxr'||k==='boxb'){const f=.12,i=.04;this.block(k,[a[0]+i,a[1]+.05,a[2]+i],[e[0]-i,e[1]-.03,e[2]-i],{s:.62},0);for(const x of[a[0],e[0]-f])for(const z of[a[2],e[2]-f])this.block(k,[x,a[1],z],[x+f,e[1],z+f],{s:.05,x:.31},0);
      for(const y of[a[1],e[1]-f]){for(const z of[a[2]+.004,e[2]-f-.004])this.block(k,[a[0]+f,y+.002,z],[e[0]-f,y+f-.002,z+f],{s:.05,x:.31},0);for(const x of[a[0]+.004,e[0]-f-.004])this.block(k,[x,y+.002,a[2]+f],[x+f,y+f-.002,e[2]-f],{s:.05,x:.31},0)}return}
    const o=this.prop[k].clone();o.position.set(cx,a[1]+.005,cz);o.rotation.y=(k==='barrel'?cx*3:0)+(b.f?Math.PI:0);if(k==='barrier'){o.position.y=0}this.g.add(o)}
  // buildings and fittings outside reach: looks only
  dress(M){const{W,L}=M,r=(i=>()=>{i=(i*16807)%2147483647;return i/2147483647})(77+W*10|0),w=['yellow_plaster','concrete_wall_008','blue_plaster_weathered','worn_plaster_wall','red_plaster_weathered'];
    const bld=(x,z,bw,bd,h,m)=>{this.block(m,[x-bw/2,0,z-bd/2],[x+bw/2,h,z+bd/2],{s:.3},2);this.block('cap',[x-bw/2-.15,h,z-bd/2-.15],[x+bw/2+.15,h+.25,z+bd/2+.15],{s:.5},2);
      for(let y=5.4;y<h-1.2;y+=2.9)for(const[ax,len]of[[0,bw],[2,bd]])for(let u=-len/2+1.3;u<len/2-1;u+=2.6)for(const s of[1,-1]){const c=ax===0?[x+u,z+s*bd/2]:[x+s*bw/2,z+u],hx=ax===0?.5:.05,hz=ax===0?.05:.5;this.block('painted_metal_shutter',[c[0]-hx,y,c[1]-hz],[c[0]+hx,y+1.4,c[1]+hz],{s:.6},2);this.block('cap',[c[0]-hx-.12,y-.12,c[1]-hz-.12],[c[0]+hx+.12,y,c[1]+hz+.12],{s:.5},2)}
      if(r()>.35){const tx=x+(r()-.5)*bw*.4,tz=z+(r()-.5)*bd*.4,q=new THREE.Mesh(new THREE.CylinderGeometry(.85,.9,1.7,20),this.tank||(this.tank=new THREE.MeshStandardMaterial({color:'#23262a',roughness:.6})));q.position.set(tx,h+1.35,tz);q.castShadow=true;q.userData.own=1;this.g.add(q);for(const s of[-.6,.6])this.block('cap',[tx+s-.12,h+.2,tz-.7],[tx+s+.12,h+.52,tz+.7],{s:.5},2)}};
    let n=0;for(let z=-L/2-3;z<L/2+4;){const d=5+r()*4;for(const s of[1,-1])if(r()>.12)bld(s*(W/2+4.2+r()),z+d/2,6+r()*2,d-.7,6+r()*5.5,w[n++%5]);z+=d}
    for(const s of[1,-1])for(let x=-W/2+1;x<W/2;){const d=5+r()*3;bld(x+d/2-1,s*(L/2+4.6),d-.6,6,6.5+r()*5,w[n++%5]);x+=d}
    // closed shutters and pipes on the arena walls
    for(const s of[1,-1]){for(const z of[-L*.28,L*.13]){const x=s*W/2,q=z*s;this.block('painted_metal_shutter',[Math.min(x,x-s*.05),.02,q-1.2],[Math.max(x,x-s*.05),2.5,q+1.2],{s:.5},0);this.block('cap',[Math.min(x,x-s*.1),2.5,q-1.35],[Math.max(x,x-s*.1),2.72,q+1.35],{s:.5},0)}
      const p=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,4.5,10),this.pipe||(this.pipe=new THREE.MeshStandardMaterial({color:'#8c8778',roughness:.5,metalness:.3})));p.position.set(s*(W/2-.09),2.25,s*L*.36);p.castShadow=p.receiveShadow=true;p.userData.own=1;this.g.add(p)}}
}
const _n=new V3();
