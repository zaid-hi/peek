// Kill counter: a small display let into the blade that shows this player's knife kills so far. An option in the loadout for every knife but Overclock, which has its own screen.
// The number goes to a friend inside the finish number of the state (see finBits in main.js).
const KCT={
 // where it sits: [forward, up, turn, size, half thickness], millimetres and radians, in the frame the knives are drawn in
 at:{cyb:[0,78,0,.85,2],kuk:[4,75,0,.75,3],dam:[0,80,0,.85,3],ara:[6,78,0,.8,3],bal:[-5,76,0,.7,3],blk:[3,81,0,.8,4],cos:[0,86,0,.75,2],mon:[3,146,0,1,2.6],sha:[0,112,0,1,6.6],wyr:[14,-93,.55,.8,3],red:[12,122,-.35,1,3.9],fau:[0,118.5,0,.9,4],hel:[0,101,0,.8,8.3],ecl:[-1,73,0,1,3.4],neb:[11.5,-76,.25,.85,2.6],vol:[0,73,0,.7,2.5],koi:[2,89,0,.85,2.8],twi:[4,130,-.4,.95,2.8],
  dua:[6,-67,.25,.85,3],fly:[1,84,0,1,2.7],kar:[5,-64,.3,1,3],bay:[5.5,72,0,.85,3.2],m9b:[6.5,67,0,.95,3.5],flp:[0,101,.1,.8,2.6],sti:[0,77,0,.7,2.6],ske:[2,118,0,1,3.3],tal:[11,-73,.2,.85,2.4],hun:[7.5,77,0,.95,3.7]},
 // one picture of the number for each player: seven bars a digit, the dark ones just visible
 s:{},
 user(u){u=u.replace(/\d+$/,'');if(this.s[u])return this.s[u];const c=document.createElement('canvas');c.width=128;c.height=56;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;const o=this.s[u]={c,t,n:-2,tex:{value:t},col:{value:new THREE.Color('#ffdca0')},hit:{value:0}};this.draw(o,0);return o},
 draw(o,n){if(o.n===n)return;o.n=n;const x=o.c.getContext('2d'),S=[0x3f,6,0x5b,0x4f,0x66,0x6d,0x7d,7,0x7f,0x6f],B=[[5,0,20,5],[24,4,5,19],[24,28,5,19],[5,46,20,5],[1,28,5,19],[1,4,5,19],[5,23,20,5]];x.fillStyle='#000';x.fillRect(0,0,128,56);
  String(n%1000).padStart(3,'0').split('').forEach((d,i)=>B.forEach((b,j)=>{x.fillStyle=S[+d]>>j&1?'#fff':'#0e0e0e';x.fillRect(12+i*37+b[0],2+b[1],b[2],b[3])}));o.t.needsUpdate=true},
 // n: the number, or below nought for no display
 show(g,on){const c=g&&g.userData.ct;if(c)c.visible=on},
 paint(u,k,glow,n,dt){const o=this.user(u);if(o.n>=0&&n===o.n+1)o.hit.value=1;this.draw(o,n);o.hit.value=Math.max(0,o.hit.value-dt*1.4);if(LUX[k])o.col.value.copy(luxCol(k,glow)[1]);else o.col.value.set('#ffdca0')},
 mine(){return Math.max(0,Math.floor(+S.kks||0))%1000}};
{const mt=Knife.mats;Knife.mats=function(u='me',gh=0){const m=mt.call(this,u,gh);if(m.ctlcd)return m;const o=KCT.user(u),T=gh?{transparent:true,opacity:.2,depthWrite:false}:{};m.ctbox=new THREE.MeshStandardMaterial({color:'#121417',metalness:.5,roughness:.42,...T});m.ctrim=new THREE.MeshStandardMaterial({color:'#8d949b',metalness:1,roughness:.3,...T});
  const l=m.ctlcd=new THREE.MeshStandardMaterial({color:'#030303',metalness:0,roughness:.18,...T});l.onBeforeCompile=s=>{Object.assign(s.uniforms,{kT:o.tex,kC:o.col,kH:o.hit});s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
   s.fragmentShader='uniform sampler2D kT;uniform vec3 kC;uniform float kH;varying vec3 vO;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','vec2 k=vec2(-vO.z*1000.*(vO.x>0.?1.:-1.)/15.+.5,vO.y*1000./6.8+.5);totalEmissiveRadiance+=mix(kC,vec3(1.),kH*.6)*texture2D(kT,k).r*(1.7+kH*4.);')};l.customProgramCacheKey=()=>'kct';return m};
 const md=Knife.model;Knife.model=function(k,m){const g=md.call(this,k,m),A=KCT.at[k];if(!A)return g;const[f,y,r,s,h]=A,U=g.userData,p=U.bl||U.fo||U.sp.children[0],o=U.bl||U.fo?p.position:new V3(),c=new THREE.Group();c.name='ct';c.position.set(-o.x,y/1000-o.y,-f/1000-o.z);if(U.bl)c.position.x=0;c.rotation.x=PI/2+r;c.scale.set(1,s,s);
  c.add(this.plate(this.round(-9.4,-5.2,9.4,5.2,2),.7-h,h-.7,m.ctrim,.3),this.plate(this.round(-8.8,-4.6,8.8,4.6,1.6),-h,h,m.ctbox,.4));
  for(const z of[1,-1]){const x=z*(h/1000+.00003),a=.0075,b=.0034,q=[[x,-b,a],[x,-b,-a],[x,b,-a],[x,b,a]],i=z>0?[0,1,2,0,2,3]:[2,1,0,3,2,0],e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(i.flatMap(j=>q[j]),3));e.setAttribute('normal',new THREE.Float32BufferAttribute(i.flatMap(()=>[z,0,0]),3));c.add(new THREE.Mesh(e,m.ctlcd))}
  p.add(c);U.ct=c;return g};
 // pictures and the opponent start without it. Your own copies start with it so the loading screen prepares it
 const mk=Knife.make;Knife.make=function(k,u='me',gh=0){const g=mk.call(this,k,u,gh);if(!u.startsWith('me'))KCT.show(g,false);return g};
 const kn=View.prototype.knife;View.prototype.knife=function(a,dt,G,w){const on=!!+S.kct;KCT.show(G,on);for(const g of this.gh[this.name]||[])KCT.show(g,on);if(on)KCT.paint('me',this.name,+S.kglow,KCT.mine(),dt);return kn.call(this,a,dt,G,w)};
 const wk=Soldier.prototype.walk;Soldier.prototype.walk=function(a,dt){const r=wk.call(this,a,dt),n=a.kcn??-1;if(a.kn&&this.gm){KCT.show(this.gm,n>=0);if(a.kk==='ovr')LX.count(n,'kf');else if(n>=0)KCT.paint('foe',a.kk,FINU.kfoe.value,n,dt)}return r}}
