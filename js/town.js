// How the arenas look: painted plaster with chips, streaks and dirt, paving with dust in the corners, and the houses around them.
// One small picture of soft noise, used for every kind of wear. r and g: large blotches, b: fine grain, a: rough patches.
function noiseTex(){const N=256,d=new Uint8Array(N*N*4);let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const oct=f=>{const g=new Float32Array(f*f).map(rnd),o=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*f,v=y/N*f,i=u|0,j=v|0,a=u-i,b=v-j,p=a*a*(3-2*a),q=b*b*(3-2*b),i1=(i+1)%f,j1=(j+1)%f;o[y*N+x]=(g[j*f+i]*(1-p)+g[j*f+i1]*p)*(1-q)+(g[j1*f+i]*(1-p)+g[j1*f+i1]*p)*q}return o};
  const fbm=L=>{const o=new Float32Array(N*N);let w=1;for(const f of L){const q=oct(f);for(let i=0;i<o.length;i++)o[i]+=q[i]*w;w*=.55}let a=1e9,b=-1e9;for(const v of o){a=Math.min(a,v);b=Math.max(b,v)}return o.map(v=>(v-a)/(b-a))};
  [[4,8,16,32,64],[5,10,20,40,80],[32,64,128,256],[8,16,32,64,128,256]].forEach((L,c)=>{const o=fbm(L);for(let i=0;i<o.length;i++)d[i*4+c]=o[i]*255});
  const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
const Skin={n:{value:null},
 // light worked out per corner: a = how much sky it sees, rgb = sunlight bounced off what is around it
 base(m,key,frag='',normal='',rough='',uni={}){m.vertexColors=false;m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni,{uN:Skin.n});
   s.vertexShader='attribute vec4 shade;varying vec4 vSh;varying vec3 vP;varying vec3 vNw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSh=shade;vNw=abs(normal);vP=vec3(vNw.y>.5?position.xz:vec2(vNw.x>.5?position.z+position.x*7.31:position.x+position.z*5.17+11.,position.y),position.y);');
   s.fragmentShader='varying vec4 vSh;varying vec3 vP;varying vec3 vNw;uniform sampler2D uN;float gChip=0.;\n'+(uni.decl||'')+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+frag).replace('#include <normal_fragment_maps>',(normal||'#include <normal_fragment_maps>')).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+rough)
    .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*vSh.a+diffuseColor.rgb*vSh.rgb;reflectedLight.indirectSpecular*=vSh.a*vSh.a;')};m.customProgramCacheKey=()=>key;return m},
 // paint over plaster. c1 above, c2 below the band height, wear 0 to 1, top: height of the ledge that drips
 wall(P,D,{c1,c2,band=-1,wear=.4,top=4.6}){const m=P.clone();m.color.set('#fff');
   const uni={uA:{value:new THREE.Color(c1)},uB:{value:new THREE.Color(c2||c1)},uW:{value:new THREE.Vector3(band,wear,top)},uD:{value:D.map},uE:{value:D.normalMap},decl:'uniform vec3 uA,uB,uW;uniform sampler2D uD,uE;vec2 gUv2;\n'};
   return this.base(m,'wall',`
    {vec4 A=texture2D(uN,vP.xy*.045),B=texture2D(uN,vP.xy*.19+.31),C=texture2D(uN,vP.xy*.83+.17);gUv2=vP.xy*.36;
     float line=uW.x-vP.y+(B.r-.5)*.07+(C.a-.5)*.05,low=uW.x<0.?0.:smoothstep(-.006,.006,line);
     vec3 paint=mix(uA,uB,low);vec3 pl=diffuseColor.rgb/vec3(.436,.392,.335);
     float sun=A.g*.65+B.g*.35;paint*=mix(vec3(.80,.78,.77),vec3(1.12,1.12,1.10),smoothstep(.25,.75,sun));
     paint=mix(paint,vec3(dot(paint,vec3(.33)))*vec3(1.12,1.04,.92),.22*smoothstep(.45,.8,A.r));
     // older coat showing through in thin scuffs
     float scuff=smoothstep(.70,.82,C.a*.42+C.b*.12+B.r*.24+A.r*.26+(1.-abs(line)*7.)*.05*step(0.,uW.x));paint=mix(paint,vec3(.56,.50,.41)*(.75+.4*B.g),scuff*.55);
     vec4 dm=texture2D(uD,gUv2);
     // whole patches of plaster gone, mostly near the ground
     float h=B.a*.40+A.r*.46+C.a*.14+.13*exp(-max(vP.y,0.)*1.5)*step(-.5,uW.x+9.),t=.94-uW.y*.34,e=smoothstep(t,t+.012,h);gChip=e*(1.-vNw.y);
     float rim=smoothstep(t-.05,t,h)*(1.-e);
     vec3 col=paint*mix(vec3(1.),pl,.9)*(1.-.18*rim);
     col=mix(col,dm.rgb*1.35,gChip);
     // rain streaks under ledges, splashed dirt by the ground
     float dr=texture2D(uN,vec2(vP.x*.61,vP.y*.022)).b*.55+texture2D(uN,vec2(vP.x*.17,vP.y*.012+.4)).r*.6;
     float ledge=smoothstep(uW.z-2.6*(.35+A.g),uW.z,vP.y)*step(vP.y,uW.z+.01);
     col*=1.-.5*smoothstep(.52,.86,dr)*ledge;
     float mud=exp(-max(vP.y,0.)*(3.2+3.*B.r))*(.45+.75*C.a);col=mix(col,col*vec3(.52,.46,.38)+vec3(.015,.012,.008),clamp(mud,0.,.85)*(1.-vNw.y));
     col*=.90+.2*C.b;diffuseColor.rgb=col;}`,
    `{vec3 mapN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;vec3 mD=texture2D(uE,gUv2).xyz*2.-1.;mapN=mix(mapN*vec3(1.15,1.15,1.),mD*vec3(1.3,1.3,1.),gChip);
      vec2 q=vP.xy;float w=length(fwidth(q));vec3 st=vec3(0.);if(w<.03){float o=.012;vec4 z=vec4(texture2D(uN,(q+vec2(o,0.))*.19+.31).a,texture2D(uN,(q-vec2(o,0.))*.19+.31).a,texture2D(uN,(q+vec2(0.,o))*.19+.31).a,texture2D(uN,(q-vec2(0.,o))*.19+.31).a);st.xy=vec2(z.x-z.y,z.z-z.w)*5.;mapN.xy+=st.xy*(.25+gChip*.6);}
      mapN.xy*=normalScale;normal=normalize(tbn*mapN);}`,'roughnessFactor=mix(.86,.97,gChip);',uni)},
 // paving: dust gathers in the joints, along walls and in the odd low spot. lum: average brightness of the picture
 floor(m,{dust='#b59a72',lum=.12,amt=.5,stain=.4,tint='#fff'}){const uni={uA:{value:new THREE.Color(dust)},uB:{value:new THREE.Color(tint)},uW:{value:new THREE.Vector3(lum,amt,stain)},decl:'uniform vec3 uA,uB,uW;\n'};m.color.set('#fff');
   return this.base(m,'floor',`
    {vec4 A=texture2D(uN,vP.xy*.037),B=texture2D(uN,vP.xy*.16+.31),C=texture2D(uN,vP.xy*.77+.17);float l=dot(diffuseColor.rgb,vec3(.33))/uW.x;
     vec3 col=diffuseColor.rgb*uB*mix(.72,1.2,smoothstep(.2,.8,A.g*.6+B.r*.4));
     col=mix(col,col*vec3(1.1,1.,.86),B.g);
     float near=clamp((1.-vSh.a)*1.5-.28,0.,1.),d=A.r*.42+B.a*.34+C.a*.24+near*.42-(l-1.)*.42,k=smoothstep(.86-uW.y*.5,1.06-uW.y*.42,d);
     col=mix(col,uA*(.72+.5*C.b)*(.85+.3*B.g),k*.88);
     float s=smoothstep(.66,.8,B.a*.55+A.g*.45);col*=1.-uW.z*s*(1.-k);
     diffuseColor.rgb=col;gChip=k;}`,
    `{vec3 mapN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;mapN.xy*=normalScale*(1.-.8*gChip);normal=normalize(tbn*mapN);}`,'roughnessFactor=mix(roughnessFactor,.98,gChip);',uni)},
 // painted steel, sun-bleached, with chips that rust and run down. uv: metres along the panel (+100 for every panel of its own) and metres up. K: lettering
 steel(c,ink,wear,K){const m=new THREE.MeshStandardMaterial({color:'#fff',roughness:.6,metalness:0}),uni={uA:{value:new THREE.Color(c)},uB:{value:new THREE.Color(ink)},uW:{value:new THREE.Vector3(wear,K?1:0,0)},uT:{value:K},decl:'uniform vec3 uA,uB,uW;uniform sampler2D uT;varying vec2 vL;\n'};
   this.base(m,'steel',`
    {float id=floor(vL.x/100.+.5),kind=mod(id,3.);vec2 l=vec2(vL.x-id*100.,vL.y),q=vec2(l.x+id*2.37,l.y);
     vec4 A=texture2D(uN,q*.11+.07),B=texture2D(uN,q*.43+.31),C=texture2D(uN,q*1.9+.17);
     vec3 col=uA*mix(.8,1.13,smoothstep(.25,.75,A.g*.6+B.r*.4));col=mix(col,vec3(dot(col,vec3(.33)))*vec3(1.16,1.1,1.),.30*smoothstep(.4,.8,A.r*.6+.16*l.y));
     // lettering, worn like the paint under it
     if(uW.y>.5){vec2 t=kind<.5?vec2((l.x+1.8)/3.6,.5+(l.y-.95)/1.8):kind<1.5?vec2((l.x-.14)/1.9,(l.y-1.62)/1.42):vec2((l.x-.02)/1.9,(l.y-1.62)/1.42);
       vec2 lo=vec2(0.,kind<.5?.5:0.),hi=vec2(kind<.5?1.:.5,kind<.5?1.:.5);float in1=step(lo.x,t.x)*step(t.x,hi.x)*step(lo.y+.003,t.y)*step(t.y,hi.y);col=mix(col,uB,texture2D(uT,t).a*in1*(1.-smoothstep(.6,.78,C.a*.5+B.b*.5))*.86);}
     // rain has run down from the top rail and from every chip
     float run=texture2D(uN,vec2(q.x*1.7,q.y*.05)).b*.6+texture2D(uN,vec2(q.x*.6,q.y*.03+.4)).r*.5;
     float low=exp(-max(l.y,0.)*3.),n=C.b*.36+B.a*.4+A.r*.3+low*.09,t=.86-uW.x*.2;
     float rim=smoothstep(t-.055,t,n),e=smoothstep(t,t+.012,n);gChip=e;
     col=mix(col,col*vec3(.74,.55,.38),smoothstep(.56,.84,run)*(.25+.55*uW.x)*(.4+.6*A.a));
     col=mix(col,col*vec3(.66,.42,.25),rim*.75);col=mix(col,mix(vec3(.15,.072,.036),vec3(.30,.13,.05),C.r)*(.7+.5*B.g),e);
     col=mix(col,vec3(.30,.235,.165)*(.6+.6*C.a),clamp(low*(.35+.7*C.a),0.,.75));diffuseColor.rgb=col*(.93+.14*C.b);}`,
    // dents, and the edge of the paint where it has come off
    `#include <normal_fragment_maps>
    {vec2 q=vec2(vL.x-floor(vL.x/100.+.5)*97.63,vL.y);float o=.03;vec2 g=vec2(texture2D(uN,(q+vec2(o,0.))*.43+.31).a-texture2D(uN,(q-vec2(o,0.))*.43+.31).a,texture2D(uN,(q+vec2(0.,o))*.43+.31).a-texture2D(uN,(q-vec2(0.,o))*.43+.31).a);vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition);vec2 u=dFdx(vL),v=dFdy(vL);float dt=u.x*v.y-u.y*v.x;if(abs(dt)>1e-9){vec3 Tn=normalize((X*v.y-Y*u.y)*sign(dt)),Bn=normalize((Y*u.x-X*v.x)*sign(dt));normal=normalize(normal-(Tn*g.x+Bn*g.y)*(.55+1.2*gChip));}}`,'roughnessFactor=mix(.56,.95,gChip);',uni);
   const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.vertexShader='varying vec2 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=uv;')};return m},
 // plain things: a little dirt and unevenness so nothing is one flat colour
 plain(m,dirt=.35){const uni={uW:{value:new THREE.Vector3(dirt,0,0)},decl:'uniform vec3 uW;\n'};return this.base(m,'plain',`
    {vec4 B=texture2D(uN,vP.xy*.21+.31),C=texture2D(uN,vP.xy*.9+.17);diffuseColor.rgb*=mix(1.,.55+.75*(B.r*.5+C.a*.5),uW.x);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.52,.42),uW.x*smoothstep(.55,.8,B.a));}`,'','',uni)}
};
// what sunlight looks like after it has bounced off each kind of surface
const ALB={floor:[.24,.2,.15],wall:[.5,.44,.34],plaster:[.5,.44,.34],house:[.5,.44,.34],tilew:[.35,.5,.5],deck:[.42,.4,.35],step:[.38,.45,.45],tank:[.5,.5,.46],ac:[.4,.4,.4],duct:[.35,.35,.35],planter:[.45,.42,.36],crate:[.2,.13,.08],boxr:[.5,.45,.34],boxb:[.05,.16,.2],barrier:[.4,.37,.3],barrel:[.1,.18,.22],mcrate:[.12,.07,.04]};
// houses, roofs, wires and wall fittings. T is the World being built
const Town={
 // the two that are asphalt underneath
 ground(T,m){const F=o=>Skin.floor(T.asphalt_04.clone(),o),C=c=>new THREE.Color(...c);m.roof=F({lum:.226,dust:'#8f9094',amt:.45,stain:.5,tint:C([1.2,1.24,1.32])});m.snowf=F({lum:.226,dust:'#e6ecf2',amt:1.42,stain:.2,tint:C([.62,.64,.68])})},
 // surfaces of the rooftop, the pool and the snow yard, made here from what is already loaded
 extra(T,m,v,pl){const pic=(w,h,f,rep=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MOB?4:8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return slim(t)};
  m.pad=v('concrete_wall_008',[1.75,1.68,1.7],{},.6);
  m.snow=pl('#e9eef3',{roughness:.95},.1);
  // small square tiles, a slightly different shade each
  const tiles=(h,s,l)=>pic(512,512,x=>{let k=11;const r=()=>(k=k*16807%2147483647)/2147483647;x.fillStyle=`hsl(${h} ${s*.35}% ${l*.8}%)`;x.fillRect(0,0,512,512);for(let j=0;j<16;j++)for(let i=0;i<16;i++){x.fillStyle=`hsl(${h+r()*8-4} ${s}% ${l+r()*9-4.5}%)`;x.fillRect(i*32+1.5,j*32+1.5,29,29)}});
  m.pool=Skin.plain(new THREE.MeshStandardMaterial({map:tiles(182,32,72),roughness:.34}),.3);m.pool2=Skin.plain(new THREE.MeshStandardMaterial({map:tiles(204,58,30),roughness:.34}),.2);
  m.glow=pl('#3a2c1c',{roughness:.3,emissive:'#ffb45e',emissiveIntensity:.75},.4);
  // chain link: one mesh of wire repeated
  m.mesh=Skin.plain(new THREE.MeshStandardMaterial({map:pic(64,64,x=>{x.strokeStyle='#8b8a86';x.lineWidth=5;x.beginPath();x.moveTo(-8,-8);x.lineTo(72,72);x.moveTo(72,-8);x.lineTo(-8,72);x.stroke()}),transparent:true,side:2,roughness:.6,depthWrite:false}),.1);
  m.sign=Skin.plain(new THREE.MeshStandardMaterial({map:pic(512,512,x=>{x.strokeStyle=x.fillStyle='#e9dfcc';x.lineWidth=30;x.beginPath();x.arc(256,256,232,0,TAU);x.stroke();x.fillRect(142,116,52,280);x.fillRect(318,116,52,280);x.fillRect(170,232,172,50);x.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){x.globalAlpha=Math.random()*.7;x.fillRect(Math.random()*512,Math.random()*512,Math.random()*9,Math.random()*5)}},0),transparent:true,roughness:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),.3);
  // Underpass: warning stripes round the foot of a pier, and the paint of the lines on the road
  m.hazard=Skin.plain(new THREE.MeshStandardMaterial({map:pic(128,128,x=>{x.fillStyle='#e8b421';x.fillRect(0,0,128,128);x.fillStyle='#1d1c1a';for(let i=-2;i<4;i++){x.beginPath();x.moveTo(i*64,128);x.lineTo(i*64+32,128);x.lineTo(i*64+160,0);x.lineTo(i*64+128,0);x.fill()}}),roughness:.8}),.45);
  m.road=Skin.plain(new THREE.MeshStandardMaterial({color:'#ebe8dc',transparent:true,opacity:.82,roughness:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),.25)},
 // a stone lip along the top edge of every raised floor, left out where the arena wall hides it
 lips(T,M){const w=.16,o=.03,S=(p,q)=>T.block('trim',p,q,{s:.5},0,'u');for(const b of T.box)if(b.k==='deck'){const[x0,,z0]=b.a,[x1,y,z1]=b.b,lo=y-.06,hi=y+.01;
   if(z1<M.L/2-.01)S([x0-o,lo,z1-w],[x1+o,hi,z1+o]);if(z0>-M.L/2+.01)S([x0-o,lo,z0-o],[x1+o,hi,z0+w]);if(x1<M.W/2-.01)S([x1-w,lo,z0-o],[x1+o,hi,z1+o]);if(x0>-M.W/2+.01)S([x0-o,lo,z0-o],[x0+w,hi,z1+o])}},
 // things only the newer arenas have. True if it drew one
 odd(T,b,M){const{a,b:e,k}=b,w=e[0]-a[0],h=e[1]-a[1],d=e[2]-a[2],cx=(a[0]+e[0])/2,cz=(a[2]+e[2])/2,B=(m,p,q,s=.5,f=0,skip='')=>T.block(m,p,q,{s},f,skip);
  if(k==='deck'){// sides that another deck or the wall hides are left out
   const hid=(x,z)=>Math.abs(x)>M.W/2||Math.abs(z)>M.L/2||T.box.some(q=>q!==b&&q.k==='deck'&&q.b[1]>=e[1]&&x>q.a[0]&&x<q.b[0]&&z>q.a[2]&&z<q.b[2]),all=f=>[.03,.25,.5,.75,.97].every(f);let skip='tu';
   if(all(t=>hid(a[0]+w*t,e[2]+.05)))skip+='f';if(all(t=>hid(a[0]+w*t,a[2]-.05)))skip+='b';if(all(t=>hid(e[0]+.05,a[2]+d*t)))skip+='r';if(all(t=>hid(a[0]-.05,a[2]+d*t)))skip+='l';
   B(M.side||'cap',a,e,.5,0,skip);T.face(M.deck,[a[0],e[1],e[2]],[w,0,0],[0,0,-d],[0,1,0],{s:M.ds});if(!M.side)B('trim',[a[0]-.03,e[1]-.1,a[2]-.03],[e[0]+.03,e[1]-.012,e[2]+.03]);return true}
  if(k==='step'){B(M.side||'cap',a,e,.5,0,'t');B('trim',[a[0]-.015,e[1]-.05,a[2]-.015],[e[0]+.015,e[1]+.002,e[2]+.015]);return true}
  if(k==='net'){const lx=w>d,l=lx?w:d,n=Math.round(l/2.2),x=lx?a[0]:cx-Math.sign(cx)*.2,z=lx?cz-Math.sign(cz)*.2:a[2],P=t=>lx?[x+t,z]:[x,z+t],top=3.3;
   T.face('mesh',[P(0)[0],a[1],P(0)[1]],lx?[l,0,0]:[0,0,l],[0,top-a[1],0],lx?[0,0,-Math.sign(cz)]:[-Math.sign(cx),0,0],{s:9},2);
   for(let i=0;i<=n;i++){const[u,v]=P(l*i/n);T.pipe([[u,a[1]-.05,v],[u,top+.05,v]],.026,'zinc',FAR,7)}for(const y of[a[1]+.1,top])T.pipe([[...P(0).slice(0,1),y,P(0)[1]],[P(l)[0],y,P(l)[1]]],.02,'zinc',FAR,6);return true}
  if(k==='tank'){// a tank bolted together from square panels
   B('tankw',a,e);const s=.045;for(const[ax,n]of[[0,Math.round(w)],[2,Math.round(d)]])for(let i=1;i<n;i++){const t=a[ax]+(e[ax]-a[ax])*i/n,p=[a[0]-s,a[1],a[2]-s],q=[e[0]+s,e[1],e[2]+s];p[ax]=t-.03;q[ax]=t+.03;B('tankb',p,q,.5,0,'u')}
   for(const x of[a[0],e[0]])for(const z of[a[2],e[2]])B('tankb',[x-s,a[1],z-s],[x+s,e[1],z+s],.5,0,'u');
   const n=Math.round(h);for(let i=0;i<=n;i++){const y=clamp(a[1]+h*i/n,a[1]+.03,e[1]-.03);B('tankb',[a[0]-s,y-.03,a[2]-s],[e[0]+s,y+.03,e[2]+s],.5,0)}
   const g=new THREE.CylinderGeometry(.3,.3,.1,18);g.translate(cx+w*.2,e[1]+.08,cz);T.geo('tankb',g);return true}
  if(k==='ac'){B('tankw',[a[0],a[1]+.1,a[2]],e);B('iron',[a[0]+.06,a[1],a[2]+.06],[e[0]-.06,a[1]+.1,e[2]-.06]);
   // slats on all four sides, a fan in the lid
   for(const F of[{o:[cx,e[2]],u:[1,0],n:[0,1],l:w},{o:[cx,a[2]],u:[-1,0],n:[0,-1],l:w},{o:[e[0],cz],u:[0,-1],n:[1,0],l:d},{o:[a[0],cz],u:[0,1],n:[-1,0],l:d}]){const q=F.l/2-.1;this.pane(T,F,'iron',-q,q,a[1]+.24,e[1]-.2,.004,.5,0);for(let y=a[1]+.27;y<e[1]-.24;y+=.085)this.slab(T,F,'zinc',-q,q,y,y+.03,0,.022,.5,0)}
   const n=w>d*1.5?[-w/4,w/4]:[0],m=d>w*1.5?[-d/4,d/4]:[0];for(const x of n)for(const z of m){const r=Math.min(w/n.length,d/m.length)*.38;for(const[R,t,c]of[[r,.05,'zinc'],[r*.88,.056,'iron'],[r*.24,.075,'zinc']]){const g=new THREE.CylinderGeometry(R,R,t,24);g.translate(cx+x,e[1]+t/2,cz+z);T.geo(c,g)}for(let i=0;i<4;i++){const A=i*PI/4,c=Math.cos(A)*r*.9,s=Math.sin(A)*r*.9;T.pipe([[cx+x-c,e[1]+.062,cz+z-s],[cx+x+c,e[1]+.062,cz+z+s]],.008,'zinc',FAR,5)}}return true}
  if(k==='duct'){B('zinc',a,e);const ax=w>d?0:2,l=Math.max(w,d),n=Math.max(2,Math.round(l/1.1)),s=.03;for(let i=1;i<n;i++){const p=[a[0]-s,a[1],a[2]-s],q=[e[0]+s,e[1]+s,e[2]+s],t=clamp(a[ax]+l*i/n,a[ax]+.025,e[ax]-.025);p[ax]=t-.025;q[ax]=t+.025;B('tankb',p,q,.5,0,'u')}return true}
  if(k==='planter'){B('trim',a,[e[0],e[1]-.04,e[2]]);B('cap',[a[0]-.04,e[1]-.08,a[2]-.04],[e[0]+.04,e[1],e[2]+.04]);const lx=w>d,l=Math.max(w,d),F={o:[cx,cz],u:lx?[1,0]:[0,1],n:lx?[0,1]:[1,0]},r=this.r;for(let i=0;i<4;i++)T.put(i%2?'bush':'flower',F,(i-1.5)*l*.23,e[1]-.03,(r()-.5)*.1+.001,.01+r()*6,.95);return true}
  // Stepwell: a round stone column with a square foot and head
  if(k==='col'){const g=new THREE.CylinderGeometry(w*.42,w*.46,h-.3,20);g.translate(cx,a[1]+.15+(h-.3)/2,cz);T.geo('trim',g);for(const y of[a[1],e[1]-.15])B('trim',[a[0],y,a[2]],[e[0],y+.15,e[2]]);return true}
  if(k==='shade'){T.pipe([[cx,a[1],cz],[cx,a[1]+2.75,cz]],.035,'wood',FAR,8);const g=new THREE.ConeGeometry(1.45,.5,8,1,true);g.translate(cx,a[1]+2.55,cz);T.geo('cloth'+(cz>0?2:3),g);B('cap',[cx-.24,a[1],cz-.24],[cx+.24,a[1]+.08,cz+.24]);return true}
  // Underpass: the deck, beams and parapets of the bridge, and a pier with a head, a foot and warning stripes. pwall: a painted wall with a stone cap, any height
  if(k==='slab'){B('cap',a,e,.4);return true}
  if(k==='pier'){const o=.12,y=M.hazard?1.15:.35;B('cap',[a[0],y,a[2]],e,.4,0,'tu');if(M.hazard)B('hazard',[a[0],.35,a[2]],[e[0],y,e[2]],1.6,0,'tu');B('trim',[a[0]-o,e[1]-.5,a[2]-o],[e[0]+o,e[1],e[2]+o]);B('trim',[a[0]-o,0,a[2]-o],[e[0]+o,.35,e[2]+o]);return true}
  if(k==='pwall'){T.block(M.wall,a,e,{s:.4},0,'u');const o=.04;T.block('cap',[a[0]-o,e[1],a[2]-o],[e[0]+o,e[1]+.08,e[2]+o],{s:.5},0);return true}
  return false},
 r:Math.random,
 seed(i){this.r=()=>{i=(i*16807)%2147483647;return i/2147483647}},
 // one quad: corner, two edges, outward direction, metres per texture repeat
 q(T,m,o,U,V,n,s=.4,sh,r){T.face(m,o,U,V,n,{s,r},sh||2)},
 box(T,m,a,b,s=.5,sh,skip=''){T.block(m,a,b,{s},sh||2,skip)},
 // a box given along a wall: u along it, y up, d outwards
 slab(T,F,m,u0,u1,y0,y1,d0,d1,s=.5,sh){const p=(u,y,d)=>[F.o[0]+F.u[0]*u+F.n[0]*d,y,F.o[1]+F.u[1]*u+F.n[1]*d],A=p(u0,y0,d0),B=p(u1,y1,d1);this.box(T,m,[0,1,2].map(i=>Math.min(A[i],B[i])),[0,1,2].map(i=>Math.max(A[i],B[i])),s,sh)},
 pane(T,F,m,u0,u1,y0,y1,d,s=.4,sh){this.q(T,m,[F.o[0]+F.u[0]*u0+F.n[0]*d,y0,F.o[1]+F.u[1]*u0+F.n[1]*d],[F.u[0]*(u1-u0),0,F.u[1]*(u1-u0)],[0,y1-y0,0],[F.n[0],0,F.n[1]],s,sh)},
 // a window or balcony door set back into the wall
 hole(T,F,u0,u1,y0,y1,wall,st){const D=.2,g=(a,b,c,d)=>this.slab(T,F,'trim',a,b,c,d,-.02,.07,.5),r=this.r;
  // sides of the opening, in shade
  const P=(u,y,d)=>[F.o[0]+F.u[0]*u+F.n[0]*d,y,F.o[1]+F.u[1]*u+F.n[1]*d],nn=[F.n[0],0,F.n[1]],h=y1-y0,uu=[F.u[0],0,F.u[1]];
  this.q(T,wall,P(u0,y0,0),nn.map(v=>-v*D),[0,h,0],uu,.4,3);this.q(T,wall,P(u1,y0,-D),nn.map(v=>v*D),[0,h,0],uu.map(v=>-v),.4,3);
  this.q(T,'trim',P(u0,y0,0),uu.map(v=>v*(u1-u0)),nn.map(v=>-v*D),[0,1,0],.4,3);this.q(T,wall,P(u0,y1,-D),uu.map(v=>v*(u1-u0)),nn.map(v=>v*D),[0,-1,0],.4,3);
  const w=.13;g(u0-w,u0,y0,y1);g(u1,u1+w,y0,y1);g(u0-w,u1+w,y1,y1+w*1.15);this.slab(T,F,'trim',u0-w-.06,u1+w+.06,y0-.11,y0,-.02,.15,.5);
  if(st.closed){this.pane(T,F,st.sh,u0,u1,y0,y1,-.09,.9);const m=(u0+u1)/2;this.slab(T,F,st.fr,m-.03,m+.03,y0,y1,-.09,-.06);return}
  this.pane(T,F,r()<.5?'glass':'glassl',u0,u1,y0,y1,-D+.02,.4,3);
  const b=.055,f=(a,c,d,e)=>this.slab(T,F,st.fr,a,c,d,e,-D+.02,-D+.07,.5,3),m=(u0+u1)/2;f(u0,u0+b,y0,y1);f(u1-b,u1,y0,y1);f(m-b*.6,m+b*.6,y0,y1);f(u0,u1,y0,y0+b);f(u0,u1,y1-b,y1);f(u0,u1,y0+h*.66,y0+h*.66+b*.7);
  if(st.bars)for(let u=u0+.12;u<u1-.05;u+=.145)this.slab(T,F,'iron',u,u+.018,y0,y1,.01,.028);
  if(st.bars)for(const y of[y0+.12,y1-.14])this.slab(T,F,'iron',u0,u1,y,y+.03,.006,.022);
  if(st.open){const W=(u1-u0)/2;for(const s of[0,1]){const a=s?u1+.04:u0-W-.04;this.slab(T,F,st.sh,a,a+W,y0,y1,.075,.11,.9);for(const[c,d,e,k]of[[a,a+.05,y0,y1],[a+W-.05,a+W,y0,y1],[a,a+W,y0,y0+.06],[a,a+W,y1-.06,y1]])this.slab(T,F,st.fr,c,d,e,k,.07,.125)}}},
 rail(T,F,u0,u1,y,d){const bar=(a,b,c,e,f,g)=>this.slab(T,F,'iron',a,b,c,e,f,g);bar(u0,u1,y+.92,y+.96,d-.04,d);bar(u0,u1,y+.08,y+.105,d-.03,d-.01);for(const u of[u0,u1-.03])bar(u,u+.03,y+.92,y+.96,0,d);for(let u=u0+.02;u<u1;u+=.13)bar(u,u+.016,y+.1,y+.93,d-.028,d-.012);for(const u of[u0+.005,u1-.021])for(let e=.13;e<d-.05;e+=.13)bar(u,u+.016,y+.1,y+.93,e,e+.016)},
 // one side of a house. y0: hidden below this
 front(T,x0,z0,x1,z1,n,h,wall,y0,st){const len=Math.hypot(x1-x0,z1-z0),F={o:[x0,z0],u:[(x1-x0)/len,(z1-z0)/len],n},r=this.r,sp=2.5+r()*.7,k=Math.max(1,Math.floor((len-1)/sp)),off=(len-k*sp)/2,fl=3,cut=[];
  for(let y=4.75;y+1.9<h;y+=fl)for(let i=0;i<k;i++){if(r()<.1)continue;const c=off+(i+.5)*sp,w=.46+r()*.08,door=st.bal&&i===(k>>1)&&y<h-2;cut.push({u0:c-w,u1:c+w,y0:door?y-.55:y+.05,y1:y+1.45,row:y,door})}
  // wall pieces around the openings
  const rows=[...new Set(cut.map(c=>c.row))];let yb=0;for(const y of rows){const R=cut.filter(c=>c.row===y),a=Math.min(...R.map(c=>c.y0)),b=R[0].y1;this.pane(T,F,wall,0,len,yb,a,0);let u=0;for(const c of R){this.pane(T,F,wall,u,c.u0,a,b,0);if(c.y0>a)this.pane(T,F,wall,c.u0,c.u1,a,c.y0,0);u=c.u1}this.pane(T,F,wall,u,len,a,b,0);yb=b}
  this.pane(T,F,wall,0,len,yb,h,0);
  for(const c of cut){const q=r(),s={...st,closed:!c.door&&q<.28,open:q>=.28&&q<.8&&!c.door,bars:!c.door&&q>=.8};c.watch=s.open&&c.row===4.75;this.hole(T,F,c.u0,c.u1,c.y0,c.y1,wall,s);
   if(c.door){const a=c.u0-.55,b=c.u1+.55;this.slab(T,F,'trim',a,b,c.y0-.2,c.y0-.04,0,.95,.5);for(const u of[a+.15,b-.27])this.slab(T,F,'trim',u,u+.12,c.y0-.42,c.y0-.2,0,.6,.5);this.rail(T,F,a+.02,b-.02,c.y0-.04,.93);for(let u=a+.22;u<b-.15;u+=.3+r()*.4)if(r()<.62){const z=1+r()*.35,f=r()<.5?'bush':'flower';T.put('pot',F,u,c.y0-.04,.74,0,z);T.put(f,F,u,c.y0-.04,.74,.01+r()*6,z*1.1)}}
   else if(r()<.26)T.put('ac',F,(c.u0+c.u1)/2+(r()-.5)*.2,c.y0-1.16)
   else if(r()<.3)for(const u of[.2,.5,.8])if(r()<.8){c.watch=false;T.put('pot',F,c.u0+(c.u1-c.u0)*u,c.y0,.09,0,.5);T.put(r()<.6?'flower':'bush',F,c.u0+(c.u1-c.u0)*u,c.y0,.09,.01+r()*6,.72)}}
  // One unobstructed window per inward-facing facade.
  if(T.M===MAPS[0]&&n[0]*x0+n[1]*z0<0){
   const c=cut.find(c=>c.watch);
   if(c)Crowd.add(T.g,F,(c.u0+c.u1)/2,c.y0);
  }
  // a string course and a drainpipe
  this.slab(T,F,'trim',0,len,4.28,4.42,-.02,.06,.5);if(len>4&&r()<.75){const u=r()<.5?.22:len-.22;const at=(d,y)=>[F.o[0]+F.u[0]*u+n[0]*d,y,F.o[1]+F.u[1]*u+n[1]*d];T.spout(at(.1,.2),at(.1,h-.62),at(-.06,h-.42),.05,FAR);for(let y=4.6;y<h-.7;y+=1.9)this.slab(T,F,'iron',u-.075,u+.075,y,y+.035,0,.16)}},
 // sides: which faces can be seen, as [nx,nz]
 house(T,x,z,w,d,h,i,sides){T.homes.push([x-w/2,x+w/2,z-d/2,z+d/2,h]);const wall='h'+(i%6),r=this.r,X=w/2,Z=d/2,st={sh:'shut'+(i%3),fr:i%3===1?'framew':'frame',bal:r()<.5};
  for(const[nx,nz]of[[1,0],[-1,0],[0,1],[0,-1]]){const see=sides.some(s=>s[0]===nx&&s[1]===nz),A=nx===1?[x+X,z+Z,x+X,z-Z]:nx===-1?[x-X,z-Z,x-X,z+Z]:nz===1?[x-X,z+Z,x+X,z+Z]:[x+X,z-Z,x-X,z-Z];
   if(see)this.front(T,...A,[nx,nz],h,wall,0,st);else this.pane(T,{o:[A[0],A[1]],u:[Math.sign(A[2]-A[0]),Math.sign(A[3]-A[1])],n:[nx,nz]},wall,0,nx?d:w,0,h,0)}
  if(i%5===1||i%5===3)this.tiles(T,x,z,w,d,h,i%2?0:1);else this.flat(T,x,z,w,d,h)},
 flat(T,x,z,w,d,h){const r=this.r,X=w/2,Z=d/2,B=(a,b,m='trim',s=.5)=>this.box(T,m,a,b,s);
  B([x-X-.07,h,z-Z-.07],[x+X+.07,h+.12,z+Z+.07]);const wl=T.last;for(const[a,b]of[[[x-X,h+.1,z-Z],[x+X,h+.62,z-Z+.2]],[[x-X,h+.1,z+Z-.2],[x+X,h+.62,z+Z]],[[x-X,h+.1,z-Z],[x-X+.2,h+.62,z+Z]],[[x+X-.2,h+.1,z-Z],[x+X,h+.62,z+Z]]]){B(a,b,'cap');B([a[0]-.04,h+.62,a[2]-.04],[b[0]+.04,h+.69,b[2]+.04])}
  // stair hut, tank, aerial, vents
  if(w>4.5&&r()<.6){const s=r()<.5?1:-1,hx=x+s*w*.2;B([hx-1,h,z-1.1],[hx+1,h+2.1,z+1.1],'cap',.4);B([hx-1.12,h+2.1,z-1.22],[hx+1.12,h+2.22,z+1.22])}
  if(r()<.55)T.tank(x+(r()-.5)*w*.5,h,z+(r()-.5)*d*.5,.55+r()*.15,1.15+r()*.3,r()<.5?'tankb':'tankw');
  for(let i=0;i<1+r()*2;i++)T.aerial(x+(r()-.5)*w*.7,h+.1,z+(r()-.5)*d*.7,1.8+r()*1.5,r()*3)},
 // a quad whose edges may come in either order
 fq(T,m,o,U,V,n,s,sh,r){const c=(U[1]*V[2]-U[2]*V[1])*n[0]+(U[2]*V[0]-U[0]*V[2])*n[1]+(U[0]*V[1]-U[1]*V[0])*n[2];if(c<0){o=o.map((v,k)=>v+U[k]);U=U.map(v=>-v)}this.q(T,m,o,U,V,n,s,sh,r)},
 // a shallow tiled roof on a stepped plaster cornice. ax: the slopes face x, else z
 tiles(T,x,z,w,d,h,ax){const e=.34,g=.14,A=(ax?w:d)/2,Bn=(ax?d:w)/2+g,H=A*.32+.25,X=A+e,k=.5,th=.09,sl=Math.hypot(X,H),
   P=(a,y,b)=>ax?[x+a,y,z+b]:[x+b,y,z+a],D=(a,y,b)=>ax?[a,y,b]:[b,y,a],bx=(m,a0,a1,y0,y1,b0,b1)=>{const p=P(a0,y0,b0),q=P(a1,y1,b1);this.box(T,m,[0,1,2].map(i=>Math.min(p[i],q[i])),[0,1,2].map(i=>Math.max(p[i],q[i])))};
  for(const s of[1,-1]){const V=D(-s*X,H,0),n=D(s*H/sl,X/sl,0);this.fq(T,'tile',P(s*X,h,-Bn),D(0,0,2*Bn),V,n,k,2,ax);
   this.fq(T,'tile',P(s*X,h-th,-Bn),D(0,0,2*Bn),[0,th,0],D(s,0,0),k,2);
   bx('trim',s*(A-.02),s*(A+.12),h-.3,h-.18,-Bn+g-.02,Bn-g+.02);bx('trim',s*(A-.02),s*(A+.24),h-.18,h-th,-Bn+g-.06,Bn-g+.06);bx('trim',s*(A-.02),s*(X-.01),h-th-.012,h-th,-Bn+.01,Bn-.01);
   // sloping edge over each gable: tile ends and the board under them
   for(const t of[1,-1]){this.fq(T,'tile',P(s*X,h-th,t*Bn),V,[0,th,0],D(0,0,t),k,2,ax);this.fq(T,'trim',P(s*X,h-th,t*Bn),V,D(0,0,-t*(g+.02)),n.map(v=>-v),k,2);this.fq(T,'trim',P(s*(A+.02),h-th-.12+H*(e-.02)/X,t*(Bn-g+.04)),D(-s*(A+.02),H*(A+.02)/X,0),[0,.13,0],D(0,0,t),k,2)}
   // gable end
   const y0=h-.02,y1=h+H-th+.02;T.tri('h'+T.hi,[P(-A,y0,s*(Bn-g)),P(A,y0,s*(Bn-g)),P(0,y1,s*(Bn-g))],D(0,0,s));for(const t of[1,-1])T.tri('h'+T.hi,[P(t*A,y0,s*(Bn-g)),P(t*A,h+H*e/X-th+.02,s*(Bn-g)),P(0,y1,s*(Bn-g))],D(0,0,s))}
  const r=this.r;if(r()<.8){const cx=x+(r()-.5)*w*.4,cz=z+(r()-.5)*d*.4;this.box(T,'cap',[cx-.28,h,cz-.28],[cx+.28,h+H+.75,cz+.28],.4);this.box(T,'trim',[cx-.36,h+H+.75,cz-.36],[cx+.36,h+H+.84,cz+.36]);T.aerial(cx+.1,h+H+.8,cz,1.5+r(),r()*3)}}
};

// Decorative targets stay outside the player, bot and scoring systems.
const Crowd={
 people:[],ray:new THREE.Raycaster(),time:0,
 clear(){this.people.length=0},
 add(group,F,u,y){
  const id=this.people.length,[nx,nz]=F.n;
  const x=F.o[0]+F.u[0]*u,z=F.o[1]+F.u[1]*u;
  if(nx?Math.abs(x)>9||Math.abs(z)>12:Math.abs(z)>14||Math.abs(x)>7)return;
  const shirt=[0xe5a739,0x439995,0xede2c7,0x8571ac][id%4],skin=[0xb86c44,0xe3a579,0x905238][id%3],hair=0x302328;
  // Bake the rounded parts into one mesh per person.
  const pos=[],colors=[];
  const part=(color,x,y,z,w,h,d,tilt=0)=>{
   const geo=new THREE.SphereGeometry(1,12,8).scale(w,h,d).rotateX(tilt).translate(x,y,z);
   const p=geo.attributes.position,c=new THREE.Color(color);
   for(const i of geo.index.array){pos.push(p.getX(i),p.getY(i),p.getZ(i));colors.push(c.r,c.g,c.b)}
   geo.dispose()
  };
  part(shirt,0,.19,.055,.245,.32,.15,.22);
  part(skin,0,.47,.12,.09,.13,.085);
  part(skin,0,.61,.16,.143,.18,.149);
  part(hair,0,.714,.13,.154,.11,.16);
  part(skin,0,.57,.301,.031,.039,.032);
  for(const s of[-1,1]){
   part(hair,s*.054,.615,.299,.018,.014,.009);
   part(skin,s*.14,.59,.15,.027,.045,.03);
   part(shirt,s*.224,.256,.085,.084,.19,.087,-.25);
   part(skin,s*.238,.115,.204,.068,.073,.152);
   part(skin,s*.215,.094,.337,.073,.065,.077)
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  this.mat??=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88});
  const m=new THREE.Mesh(geo,this.mat);
  m.userData={own:true,id,down:null};m.position.set(x,y,z);m.rotation.order='YXZ';m.rotation.y=Math.atan2(nx,nz);
  group.add(m);this.people.push(m)
 },
 reset(){for(const m of this.people){m.visible=true;m.userData.down=null;m.scale.y=1}},
 drop(id){if(Number.isInteger(id)){const m=this.people[id];if(m&&m.userData.down===null)m.userData.down=0}},
 hit(o,d,max){
  if(!this.people.length)return null;
  this.ray.set(o,d);this.ray.far=max;
  const h=this.ray.intersectObjects(this.people,false).find(h=>h.object.userData.down===null);
  if(h)this.drop(h.object.userData.id);
  return h
 },
 tick(dt){
  this.time+=dt;
  for(const m of this.people){
   const a=m.userData;if(!m.visible)continue;
   if(a.down===null){m.rotation.z=.065*Math.sin(this.time*1.4+a.id*3);continue}
   a.down+=dt;
   const t=Math.min(1,a.down/.32);
   m.rotation.z=t*.65;m.scale.y=Math.max(.01,1-t*t);m.visible=t<1
  }
 }
};
