// Engraving: up to 10 letters of the player's choice cut into both sides of the blade, for every knife. Set in the loadout, off while the box is empty.
// The text goes to a friend with the loadout message (see sayLo in main.js). A page that doesn't send it shows none.
const ENG={
 // where it sits: [forward, up, turn, length, height], millimetres and radians, in the frame the knives are drawn in. Clear of the kill counter.
 // A last 1: the blade is too twisted to write on, so the letters go on a small name plate
 at:{cyb:[0,113,0,48,8],kuk:[40,107,-.86,26,6,1],dam:[0,116,0,44,7],ara:[10,113,0,34,6],bal:[-29,98,.9,20,5,1],blk:[2,121,0,48,7],cos:[-11,117,0,30,6],mon:[0,105,0,54,8],sha:[0,143,0,34,7],wyr:[35,-113,.85,30,6.5],ovr:[1,112,0,48,8],red:[23.5,160,-.3,46,8],fau:[0,83,0,44,8],hel:[0,131,0,33,6.5,1],ecl:[9,110,-.3,40,8],neb:[21,-115,.5,34,6.5],vol:[0,106,0,44,6],koi:[-3,121,.22,38,7],twi:[7,93,-.1,42,6.5],
  dua:[14,-92,.6,27,6.5],fly:[1,119,0,46,8],kar:[16,-92,.6,36,7.5],bay:[6.5,109,0,50,9],m9b:[7.5,107,0,52,9.5],flp:[-5,126,.3,30,6],sti:[2.2,108,0,42,6],ske:[5,84,0,42,7.5],tal:[16,-115,.75,31,6.5],hun:[3,122,0,56,9]},
 pale:['ovr','red','vol','koi'],foe:'',
 clean(v){return typeof v==='string'?[...v.slice(0,60).replace(/[^\p{L}\p{N} ._'-]/gu,'').trim()].slice(0,10).join(''):''},
 // one picture of the letters for each player. Red is the letter, green the thin line round it, so the colours can change without drawing again
 s:{},
 user(u){u=u.replace(/\d+$/,'');if(this.s[u])return this.s[u];const c=document.createElement('canvas');c.width=640;c.height=96;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;return this.s[u]={c,t,key:null,tex:{value:t},a:{value:new THREE.Color()},b:{value:new THREE.Color()},g:{value:0}}},
 draw(o,k,text){const key=k+'|'+text;if(o.key===key)return;o.key=key;const x=o.c.getContext('2d'),[,,,L,H]=this.at[k],w=L*10,h=H*10;x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,640,96);x.scale(640/w,96/h);
  let f=h*.86;const font=()=>x.font='bold '+f+'px Georgia,"Times New Roman",serif';font();const m=x.measureText(text).width,q=Math.min(1.2,(w-14)/m);if(q<.8){f*=q/.8;font()}x.translate(w/2,h*.5);x.scale(Math.max(q,.8),1);x.textAlign='center';x.textBaseline='alphabetic';x.lineJoin='round';
  x.strokeStyle='#0f0';x.lineWidth=f*.2;x.strokeText(text,0,f*.33);x.fillStyle='#f00';x.fillText(text,0,f*.33);o.t.needsUpdate=true},
 // dark letters on the light finishes, bright steel on the others, the effect's own light on the light-effect knives
 paint(u,k,fin,glow,text){const o=this.user(u);this.draw(o,k,text);const pale=LUX[k]?this.pale.includes(k):fin===0||fin===9;if(pale){o.a.value.set('#0b0d0f');o.b.value.set('#5a6068');o.g.value=0}else if(LUX[k]){o.a.value.copy(luxCol(k,glow)[1]).lerp(_ew,.45);o.b.value.set('#05070a');o.g.value=.8}else{o.a.value.set('#f2f5f7');o.b.value.set('#0c0e10');o.g.value=.12}},
 show(g,on){const c=g&&g.userData.en;if(c)c.visible=on},
 // a thin sheet that follows the blade's own surface on both sides. Nothing where the blade has a hole
 sheet(k,U,p,o,mat){const[f0,u0,r,L,H,flat]=this.at[k],NX=40,NY=8,W=NX+1,C=Math.cos(r),D=Math.sin(r),hi=new Float32Array(W*(NY+1)).fill(-1),lo=new Float32Array(W*(NY+1)).fill(1),v=[new V3(),new V3(),new V3()],q=[[0,0],[0,0],[0,0]];p.updateWorldMatrix(true,true);const inv=p.matrixWorld.clone().invert(),M=new THREE.Matrix4();
  p.traverse(m=>{if(!m.isMesh)return;for(let e=m;e&&e!==p;e=e.parent)if(e===U.ct||e===U.B)return;const A=m.geometry.attributes.position,I=m.geometry.index,n=I?I.count:A.count;M.multiplyMatrices(inv,m.matrixWorld);
   for(let i=0;i<n;i+=3){for(let j=0;j<3;j++){v[j].fromBufferAttribute(A,I?I.getX(i+j):i+j).applyMatrix4(M);const u=(v[j].y+o.y)*1000-u0,f=-(v[j].z+o.z)*1000-f0;q[j][0]=((u*C-f*D)/L+.5)*NX;q[j][1]=((-u*D-f*C)/H+.5)*NY}
    const[a,b,c]=q,x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-1e-4)),x1=Math.min(NX,Math.floor(Math.max(a[0],b[0],c[0])+1e-4)),y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-1e-4)),y1=Math.min(NY,Math.floor(Math.max(a[1],b[1],c[1])+1e-4)),d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(d)<1e-7)continue;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const s=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d,t=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d;if(s<-1e-3||t<-1e-3||s+t>1.001)continue;const z=v[0].x+s*(v[1].x-v[0].x)+t*(v[2].x-v[0].x),w=y*W+x;if(z>hi[w])hi[w]=z;if(z<lo[w])lo[w]=z}}});
  if(flat){const t=Math.max(...hi)+.0004;hi.fill(t);lo.fill(-t)}
  const P=[],N=[],T=[],nn=new V3();for(const z of[1,-1]){const h=z>0?hi:lo,no=z>0?-1:1,at=(x,y)=>{const a=(x/NX-.5)*L,b=(y/NY-.5)*H,u=u0+a*C-b*D,f=f0-a*D-b*C;return new V3(h[y*W+x]+z*.00012,u/1000-o.y,-f/1000-o.z)};
   for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const c=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]],e=c.map(i=>h[i[1]*W+i[0]]);if(e.includes(no)||Math.max(...e)-Math.min(...e)>.0022)continue;const b=c.map(i=>at(...i));
    nn.crossVectors(b[1].clone().sub(b[0]),b[3].clone().sub(b[0])).normalize().multiplyScalar(z);for(const i of z>0?[0,1,2,0,2,3]:[2,1,0,3,2,0]){P.push(b[i].x,b[i].y,b[i].z);N.push(nn.x,nn.y,nn.z);T.push(c[i][0]/NX,z>0?c[i][1]/NY:1-c[i][1]/NY,0)}}}
  const g=new THREE.BufferGeometry();for(const[n,a]of[['position',P],['normal',N],['uvw',T]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,3));return new THREE.Mesh(g,mat)},
 // ---- the loadout: a close look at the blade under the box, drawn with the next picture
 big:null,want:0,
 look(){const e=$('#engpic'),t=this.clean(S.keng);e.hidden=!t;this.want=+!!t},
 close(){const e=$('#engpic'),k=S.knife,B=this.big||(this.big=Object.assign(Object.create(PIC),{w:864,h:324,rt:null}));B.g[k]=B.g[k]||Kit.gun(k,'pic');const g=B.g[k],[f,u,,L]=this.at[k];this.paint('pic',k,+S.kfin,+S.kglow,this.clean(S.keng));this.show(g,true);let c;try{c=B.draw(k)}finally{this.show(g,false)}
  g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),o=b.getCenter(new V3()),s=Math.max((b.max.z-b.min.z)/B.w,(b.max.y-b.min.y)/B.h)*1.08,x=B.w/2+(u/1000+o.z)/s,y=B.h/2-(-f/1000-o.y)/s,w=(L+34)/1000/s,h=w*e.height/e.width,q=e.getContext('2d');q.clearRect(0,0,e.width,e.height);q.imageSmoothingQuality='high';q.drawImage(c,x-w/2,y-h/2,w,h,0,0,e.width,e.height)}};
const _ew=new THREE.Color('#fff');
{const mt=Knife.mats;Knife.mats=function(u='me',gh=0){const m=mt.call(this,u,gh);if(m.en)return m;const o=ENG.user(u),l=m.en=new THREE.MeshStandardMaterial({metalness:.55,roughness:.34,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  l.onBeforeCompile=s=>{Object.assign(s.uniforms,{eT:o.tex,eA:o.a,eB:o.b,eG:o.g});s.vertexShader='attribute vec3 uvw;varying vec2 vE;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=uvw.xy;');
   s.fragmentShader='uniform sampler2D eT;uniform vec3 eA,eB;uniform float eG;varying vec2 vE;\n'+s.fragmentShader.replace('#include <map_fragment>','vec2 eq=texture2D(eT,vE).rg;diffuseColor=vec4(mix(eB,eA,eq.r/max(eq.r+eq.g,.004)),clamp(eq.r+eq.g*.8,0.,1.));').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=eA*eq.r*eG;')};l.customProgramCacheKey=()=>'eng';return m};
 const md=Knife.model;Knife.model=function(k,m){const g=md.call(this,k,m);if(!ENG.at[k])return g;const U=g.userData,p=U.bl||U.fo||U.sp.children[0],o=U.bl||U.fo?p.position:new V3(),c=new THREE.Group();c.name='en';const s=ENG.sheet(k,U,p,o,m.en);c.add(s);if(ENG.at[k][5]){const[f,u,,L,H]=ENG.at[k],x=s.geometry.attributes.position.getX(0)*1000-.12,n=this.plate(this.round(-H/2-.6,-L/2-.6,H/2+.6,L/2+.6,1.6),-x,x,m.ctbox,.4);n.position.set(-o.x,u/1000-o.y,-f/1000-o.z);c.add(n)}p.add(c);U.en=c;return g};
 // pictures and the opponent start without it. Your own copies start with it so the loading screen prepares it
 const mk=Knife.make;Knife.make=function(k,u='me',gh=0){const g=mk.call(this,k,u,gh);if(gh||!u.startsWith('me'))ENG.show(g,false);const e=g.userData.en;if(e)e.traverse(o=>{if(o.isMesh){o.castShadow=false;o.renderOrder=2}});return g};
 const kn=View.prototype.knife;View.prototype.knife=function(a,dt,G,w){const t=ENG.clean(S.keng);ENG.show(G,!!t);if(t&&ENG.at[this.name])ENG.paint('me',this.name,+S.kfin,+S.kglow,t);return kn.call(this,a,dt,G,w)};
 const wk=Soldier.prototype.walk;Soldier.prototype.walk=function(a,dt){const r=wk.call(this,a,dt);if(a.kn&&this.gm){const t=net.live?ENG.foe:'';ENG.show(this.gm,!!t);if(t&&ENG.at[a.kk])ENG.paint('foe',a.kk,FINU.kfoe.value,FINU.kfoe.value,t)}return r};
 const tk=PIC.tick;PIC.tick=function(){tk.call(this);if(ENG.want){ENG.want=0;if(!$('#kit').hidden)ENG.close()}}}
