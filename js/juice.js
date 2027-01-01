// What makes a hit and a kill feel like one: blood, the helmet flying off, numbers, the kill card and the kill feed.
// ---- the blood picture: one 512 canvas painted once. Every square holds three pictures, one each in red, green and blue, so it is as good as three canvases.
// 256 wide: nine marks for walls and floors (the last three run down). 128 wide: six torn mists, then six splashes of strings and drops
function bloodTex(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,512,512);let s=77,C=0;const r=()=>(s=s*16807%2147483647)/2147483647,RGB=['255,0,0','0,255,0','0,0,255'],NOT=['0,255,255','255,0,255','255,255,0'];
  // add paint to this picture, or take it away again. Coordinates run from -1 to 1
  const ink=a=>{x.globalCompositeOperation='lighter';x.fillStyle=`rgba(${RGB[C]},${a})`},cut=a=>{x.globalCompositeOperation='multiply';x.fillStyle=`rgba(${NOT[C]},${a})`};
  const at=(X,Y,R,k,f)=>{C=k;x.save();x.beginPath();x.rect(X+1,Y+1,2*R-2,2*R-2);x.clip();x.translate(X+R,Y+R);x.scale(R,R);f();x.restore()};
  const loop=P=>{const n=P.length,m=i=>[(P[i%n][0]+P[(i+1)%n][0])/2,(P[i%n][1]+P[(i+1)%n][1])/2];x.beginPath();x.moveTo(...m(0));for(let i=1;i<=n;i++)x.quadraticCurveTo(...P[i%n],...m(i));x.fill()};
  const blob=(X,Y,R,j=.45)=>{const P=[],o=r()*TAU;for(let i=0;i<11;i++){const a=o+i/11*TAU,q=R*(1-j+r()*j*1.6);P.push([X+Math.cos(a)*q,Y+Math.sin(a)*q])}loop(P)};
  const dot=(X,Y,R,a,k)=>{x.beginPath();x.ellipse(X,Y,R*k,R,a,0,TAU);x.fill()};
  // a string of it, thinning out on the way and often ending in a drop
  const str=(X,Y,a,l,w,b)=>{const L=[],M=[];for(let i=0;i<7;i++){const u=i/6,A=a+b*u,q=w*(1-u*.8)*(.55+r()*.8);X+=i?Math.cos(A)*l/6:0;Y+=i?Math.sin(A)*l/6:0;L.push([X-Math.sin(A)*q,Y+Math.cos(A)*q]);M.unshift([X+Math.sin(A)*q,Y-Math.cos(A)*q])}loop([...L,...M]);if(r()<.6)dot(X+Math.cos(a+b)*w,Y+Math.sin(a+b)*w,w*(.5+r()*.6),a+b,1.2+r()*.8)};
  const soft=(X,Y,R,a,not)=>{const q=(not?NOT:RGB)[C],g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,`rgba(${q},${a})`);g.addColorStop(.5,`rgba(${q},${a*.45})`);g.addColorStop(1,`rgba(${q},0)`);x.globalCompositeOperation=not?'multiply':'lighter';x.fillStyle=g;x.fillRect(X-R,Y-R,2*R,2*R)};
  // most of it is thrown to one side and in a few bunches, or the marks look like stars
  for(let k=0;k<9;k++)at(k<3?0:k<6?256:0,k<6?0:256,128,k%3,()=>{const run=k>5,Y0=run?-.3:0,a0=r()*TAU,sx=.8+r()*.5,J=Array.from({length:6},()=>a0+(r()+r()-1)*2.6),way=()=>r()<.3?r()*TAU:J[r()*6|0]+(r()+r()-1)*.55,pos=(a,d)=>[Math.cos(a)*d*sx,Y0+Math.sin(a)*d/sx];
    for(let i=0;i<9;i++)soft(...pos(r()*TAU,r()*.26),.14+r()*.2,.2);ink(.3);for(let i=0;i<34;i++)blob(...pos(i%2?way():r()*TAU,r()**.8*.3),.035+r()*.1,.6);for(let i=0;i<70;i++)blob(...pos(way(),.2+r()*.3),.008+r()**2*.05,.6);
    ink(.4);for(let i=0;i<16;i++){const a=way();str(...pos(a,.16+r()*.16),a+(r()-.5)*.7,.05+r()**2*.3,.006+r()*.018,(r()-.5)*.9)}
    if(run)for(let i=0;i<6;i++){const X=(r()-.5)*.56,w=.007+r()*.011,y=Y0+.04+r()*.16,l=.16+r()**1.5*.74;str(X,y,PI/2,l,w*1.3,(r()-.5)*.06);str(X,y,PI/2,l*.9,w,(r()-.5)*.06);dot(X,y+l,w*1.1,PI/2,2)}
    for(let i=0;i<300;i++){const a=way(),d=.24+r()**1.7*.7,q=(.003+r()**5*.03)*(1.3-d);ink(.25+r()*.6);dot(Math.cos(a)*d,Y0*(1-d*.6)+Math.sin(a)*d*(run?.66:1),q,a+(r()-.5)*.4,1+r()*1.2)}
    // small bare spots, where it did not take
    for(let i=0;i<60;i++){cut(.3+r()*.7);blob(...pos(r()*TAU,.1+r()*.38),.004+r()**2*.022,.7)}});
  for(let k=0;k<12;k++)at(256+128*(Math.floor(k/3)&1),k<6?256:384,64,k%3,()=>{const a0=r()*TAU,ox=Math.cos(a0)*.1,oy=Math.sin(a0)*.1;
    if(k<6){for(let i=0;i<10;i++){const a=a0+i*.63+(r()-.5),b=(r()-.5)*2.2,l=.25+r()*.5;for(let n=0;n<8;n++){const u=n/7,d=u*l;soft(ox+Math.cos(a+b*u)*d,oy+Math.sin(a+b*u)*d,(.08+r()*.2)*(1-u*.3),.16+r()*.2)}}
      for(let i=0;i<30;i++){const a=r()*TAU,d=.06+r()*.6,R=.035+r()*.1,b=a+(r()-.5)*1.6;for(let n=0;n<4;n++)soft(Math.cos(a)*d+Math.cos(b)*n*R*.7,Math.sin(a)*d+Math.sin(b)*n*R*.7,R*(1-n*.17),.55+r()*.4,1)}
      for(let i=0;i<20;i++){const a=r()*TAU,d=.05+r()*.5;ink(.08+r()*.12);str(Math.cos(a)*d,Math.sin(a)*d,a+(r()-.5)*1.4,.1+r()*.25,.01+r()*.03,(r()-.5)*2)}
      for(let i=0;i<110;i++){const a=r()*TAU,d=.1+r()*.78;ink(.1+r()*.35);dot(Math.cos(a)*d,Math.sin(a)*d,.006+r()*r()*.014,a,1+r())}}
    else{for(let i=0;i<5;i++)soft(ox+(r()-.5)*.4,oy+(r()-.5)*.4,.12+r()*.2,.3);ink(.42);for(let i=0;i<14;i++)blob(ox+(r()-.5)*.4,oy+(r()-.5)*.4,.02+r()*.07,.8);for(let i=0;i<26;i++){const a=a0+(r()+r()-1)*3.1,d=r()**1.5*.5;ink(.3+r()*.4);str(ox*.6+Math.cos(a)*d,oy*.6+Math.sin(a)*d,a+(r()-.5)*.6,.1+r()*.34,.008+r()**2*.03,(r()-.5)*1.8)}
      for(let i=0;i<120;i++){const a=a0+(r()+r()-1)*3.1,d=.12+r()**.8*.76;ink(.35+r()*.6);dot(Math.cos(a)*d,Math.sin(a)*d,.006+r()**3*.034,a,1+r()*1.8)}}});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=MOB?2:6;return slim(t)}
// where a mark lands comes from the bullet alone, so a clip shows the same marks as the match did
let _jhs=0;const hseed=(p,d,k)=>{_jhs=k*7919+17|0;const f=v=>{_jhs=Math.imul(_jhs^Math.round(v*8192),16777619);_jhs^=_jhs>>>15};f(p.x);f(p.y);f(p.z);f(d.x);f(d.y);f(d.z)},hr=()=>{_jhs=_jhs+0x6D2B79F5|0;let t=Math.imul(_jhs^_jhs>>>15,1|_jhs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// how many marks a wound leaves, and how wide they spread
const rays=(dm,helm)=>helm||dm<10?1:dm<25?2:4,THIN=/^(net|shade)$/;
class Juice{
  constructor(sc){this.s=sc;const tex=bloodTex(),quad=new THREE.PlaneGeometry(2,2),inst=(n,o)=>{const g=new THREE.InstancedBufferGeometry();g.index=quad.index;g.setAttribute('position',quad.attributes.position);for(const k in o){const b=new THREE.InstancedBufferAttribute(new Float32Array(n*o[k]),o[k]);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b)}return g};
    // all puffs, drops, chips and sparks are one cloud of small pictures, so a big hit costs one draw. aP: place and size, aV: speed and how far it is drawn out along it, aC: colour, aD: which picture (-1 a round drop, -2 a glow), turn, age, how much it only adds light
    const N=this.N=MOB?130:280,g=this.g=inst(N,{aP:4,aV:4,aC:4,aD:4}),A=g.attributes;this.P=A.aP.array;this.V=A.aV.array;this.C=A.aC.array;this.D=A.aD.array;
    this.q=Array.from({length:N},()=>({t:9,l:1,v:new V3(),g:9,dr:1.2,s:.02,c:[1,0,0],o:1,gr:1,k:-1,r:0,w:0,ad:0,b:0}));this.i=0;this.U={uT:{value:tex},h:{value:900},fc:{value:new THREE.Color()},fr:{value:new THREE.Vector2(1e3,2e3)}};
    this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:this.U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:BLOOD_VS,fragmentShader:BLOOD_FS}));this.m.frustumCulled=false;this.m.renderOrder=2;sc.add(this.m);
    // marks left on the wall and floor behind, one draw for all of them. iP: middle and half its size, iN: way it faces and which picture, iA: turn, stretch, mirrored, iB: the piece of the wall it may cover, iS: light in that corner, as on the walls themselves
    const M=this.M=MOB?56:120,mg=this.mg=inst(M,{iP:4,iN:4,iA:4,iB:4,iS:4,iT:1}),mm=new THREE.MeshStandardMaterial({color:'#fff',roughness:.3,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});mg.instanceCount=0;this.mi=this.last=0;/* seconds, for how old each mark is */this.now={value:0};
    mm.onBeforeCompile=s=>{s.uniforms.uT=this.U.uT;s.uniforms.uN=Skin.n;s.uniforms.now=this.now;s.vertexShader='uniform float now;attribute float iT;attribute vec4 iP,iN,iA,iB,iS;varying vec2 vU,vT;varying vec3 vG;varying vec3 vM,vTu,vTv;varying vec4 vS;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=iN.xyz;').replace('#include <begin_vertex>',`
      // T runs sideways, B up the wall. The square is cut to the face here, so nothing sticks out past an edge
      vec3 T=abs(iN.y)>.9?vec3(1.,0.,0.):normalize(vec3(iN.z,0.,-iN.x)),B=cross(iN.xyz,T);vec2 R=iP.w*vec2(abs(iA.x)*iA.z+abs(iA.y),abs(iA.y)*iA.z+abs(iA.x)),l=clamp(position.xy*R,iB.xy,iB.zw);float age=now-iT;/* fades out at the end of its three seconds */vG.z=1.-smoothstep(2.4,3.,age);if(age>=3.)l=vec2(0.);
      vU=vec2(l.x*iA.x+l.y*iA.y,l.y*iA.x-l.x*iA.y)/(iP.w*vec2(iA.z*iA.w,1.));float q=floor(iN.w/3.+.01),z=iN.w-q*3.;vM=vec3(z<.5,z>.5&&z<1.5,z>1.5);vT=(vec2(q==1.?1.5:.5,q==2.?.5:1.5)+vU*.5)*.5;
      vTu=(viewMatrix*vec4((T*iA.x+B*iA.y)*iA.w,0.)).xyz;vTv=(viewMatrix*vec4(B*iA.x-T*iA.y,0.)).xyz;vS=iS;vG.xy=vU*iP.w*1.7+iP.xz*.37;vec3 transformed=iP.xyz+T*l.x+B*l.y;`);
      s.fragmentShader='uniform sampler2D uT,uN;varying vec2 vU,vT;varying vec3 vG;varying vec3 vM,vTu,vTv;varying vec4 vS;float gT;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      // a thin film at the edge, darker where it lies thick. More red than wet, or it mirrors the blue sky and turns purple. The noise of the walls roughens it
      vec4 gn=texture2D(uN,vG.xy);float hv=dot(texture2D(uT,vT).rgb,vM)*(.45+gn.b*.65+gn.a*.45),cov=smoothstep(.07,.46,hv)*step(max(abs(vU.x),abs(vU.y)),.985);gT=smoothstep(.3,.95,hv);if(cov<.012)discard;diffuseColor=vec4(mix(vec3(.195,.006,.0045),vec3(.085,.0024,.002),gT),cov*.96*vG.z);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.8,.5,gT);').replace('#include <normal_fragment_maps>',MOB?'':'{vec2 e=vec2(1.3/512.,0.);normal=normalize(normal-(vTu*dot(texture2D(uT,vT+e).rgb-texture2D(uT,vT-e).rgb,vM)+vTv*dot(texture2D(uT,vT+e.yx).rgb-texture2D(uT,vT-e.yx).rgb,vM))*.45);}')
      .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*vS.a+diffuseColor.rgb*vS.rgb;reflectedLight.indirectSpecular*=vS.a*vS.a*.25;')};mm.customProgramCacheKey=()=>'blood';
    const mk=this.mk=new THREE.Mesh(mg,mm);mk.frustumCulled=false;mk.receiveShadow=true;mk.visible=false;mk.renderOrder=.5;sc.add(mk);/* later bullet holes show on top of it */for(const h of fx.ho)h.renderOrder=1;
    this.hm=null;this.num=[];this.box=$('#nums');for(let i=0;i<6;i++){const e=document.createElement('b');e.onanimationend=()=>e.className='';this.box.append(e);this.num.push(e)}$('#kc').onanimationend=e=>{if(e.animationName==='kco')$('#kc').className=''};this.ni=0;this.fd=[]}
  // the helmet as its own object, cut from the soldier once
  build(sol){const m=sol.helmet(true);if(!m)return;const g=m.geometry,b=new THREE.BufferGeometry();for(const k of['position','normal','uv'])b.setAttribute(k,g.attributes[k].clone());b.setIndex(g.index);b.computeBoundingBox();const c=b.boundingBox.getCenter(new V3());b.translate(-c.x,-c.y,-c.z);this.hc=c;this.h0={geo:b,c};this.hm=new THREE.Mesh(b,m.material);this.hm.castShadow=true;this.hm.visible=false;this.s.add(this.hm);this.hv=new V3();this.hr=new V3()}
  // the next free one, as a plain drop
  put(p,v){const q=this.q[this.i=(this.i+1)%this.N],j=this.i*4;this.P[j]=p.x;this.P[j+1]=p.y;this.P[j+2]=p.z;q.v.copy(v);q.t=0;q.g=9;q.dr=1.2;q.k=-1;q.r=q.w=q.ad=q.b=0;q.o=q.gr=1;return q}
  drop(p,v,o){const q=Object.assign(this.put(p,v),o);if(q.g<=0)q.dr=5}
  tint(q,r,g,b){const c=q.c;c[0]=r;c[1]=g;c[2]=b}
  // one torn cloud. v: where it drifts to, f: how long it stays, o: how thick. It jumps to its size at once and then only thins out
  puff(p,v,s,f,o,L,wet){const q=this.put(p,v),R=Math.random,k=(wet?.7+R()*.5:.85+R()*1.15)*L;q.l=f;q.g=.9;q.dr=9;q.s=s;q.o=o;q.k=(wet?6:0)+Math.floor(R()*6);q.r=R()*TAU;this.tint(q,.117*k,.0006*k,.003*k)}
  // one drop, drawn out along its flight. It is gone when it meets the floor or a wall
  bead(p,v,L){const q=this.put(p,v),R=Math.random,k=(.6+R()*.5)*L;q.l=.35+R()*.4;q.g=14;q.s=.009+R()*R()*.02;q.o=.95;q.w=.022;q.gr=.7;q.b=1;this.tint(q,.117*k,.0006*k,.003*k)}
  // in the shade of a wall the cloud is darker too
  lit(p){if(typeof W==='undefined'||!W.sd)return 1;const t=cast(p,W.sd,40),b=hitInfo.b;return b&&t<40&&b.k!=='net'?.5:.4+.6*Math.min(1,W.sun.intensity/3.5)}
  // d: the way the bullet flew. big: 0 body, 1 head, 2 a kill, which comes on top of the hit that did it. dm: health it cost, helm: a helmet took it, so little blood (the sparks are a call of their own)
  blood(p,d,big,dm=big?60:9,helm=false){const R=Math.random,kill=big===2,head=big===1&&!helm,few=MOB?.55:1,L=this.lit(p),S=helm?kill?.4:.2:head?.6+.2*clamp(dm/100,0,1):dm<=20?.34:dm<=40?.48:.62,out=_jv,o=_jw,n=Math.ceil((kill?helm?3:1:helm?2:head?8:dm<=20?4:dm<=40?5:6)*few),m=Math.ceil((kill?2:head||dm>40&&!helm?2:1)*few);
    // back at the shooter and to the sides. The far side only gets a thin spray, from where the bullet comes out
    for(let i=0;i<n;i++){const w=i%5===1||i%5===3;out.set(R()-.5,R()*.9-.3,R()-.5).multiplyScalar(8*S).addScaledVector(d,-(1+R()*3.2)*S);this.puff(p,out,S*(w?.95+R()*.45:.85+R()*.45),w?.25+R()*.13:.3+R()*.2,w?.92:.78,L,w)}
    o.copy(p).addScaledVector(d,.3);for(let i=0;i<m;i++){out.set(R()-.5,R()*.7-.25,R()-.5).multiplyScalar(3*S).addScaledVector(d,(3+R()*5)*S);this.puff(o,out,S*(.8+R()*.4),i?.5+R()*.25:.3+R()*.15,i?.35:.7,L,!i)}
    const b=Math.ceil((kill?9:helm?5:head?28:dm<=20?8:dm<=40?14:20)*few);for(let i=0;i<b;i++){const far=kill||i%5<2;out.set(R()-.5,R()*.9-.25,R()-.5).multiplyScalar(far?2.2:4.4).addScaledVector(d,far?1.5+R()*5.5:-(.4+R()*2.8));this.bead(far?o:p,out,L)}
    // the marks: a few rays go on from the wound. A kill always leaves four or more, counting those of the hit, and some on the floor
    hseed(p,d,big);const h=rays(dm,helm),z=dm<10?.1:dm<25?.2:.3,N=kill?Math.max(2,4-h):h,sz=clamp((kill?.62:.45)+.45*clamp((dm-8)/60,0,1),.45,.9);
    for(let i=0;i<N;i++){const y=kill?.3:z;_jd.set(d.x+(hr()*2-1)*y,d.y+(hr()*2-1)*y,d.z+(hr()*2-1)*y).normalize();this.stain(p,_jd,3.3,clamp(sz*(.82+hr()*.36),.45,.9))}
    if(kill){const l=Math.hypot(d.x,d.z)||1;_jf.set(d.x/l,0,d.z/l);for(let i=0;i<2;i++){const w=i?.55+hr()*.5:.08,t=Math.max(0,Math.min(w,cast(p,_jf,w+.1)-.1));_jw.copy(p).addScaledVector(_jf,t);this.stain(_jw,_dn,3.2,i?.62+hr()*.2:.7+hr()*.2,_jf)}}}
  // a mark where this ray ends, if it ends on something. along: on the floor, the way it was thrown
  stain(p,d,far,sz,along){const t=cast(p,d,far),b=hitInfo.b,x=hitInfo.ax,s=hitInfo.s;if(!b||t>=far)return;/* through the fence */if(THIN.test(b.k))return;const q=_jq.copy(p).addScaledVector(d,t),n=_jn,H=sz*.62,run=x!==1&&hr()<.42,k=run?6+Math.floor(hr()*3):Math.floor(hr()*6),fl=hr()<.5?-1:1,a=run?0:along&&x===1?Math.atan2(-s*along.z,along.x):hr()*TAU,c=Math.cos(a),e=Math.sin(a),st=along&&x===1?1.2:1,cx=(b.a[0]+b.b[0])/2,cz=(b.a[2]+b.b[2])/2;
    // the concrete barriers lean back, each side its own way
    if(b.k==='barrier'){if(x!==2)return;const o=s>0===!b.f,A=o?.2:.272,m=o?.088:.213,w=s*d.z+m*d.y,T=(A-s*(p.z-cz)-m*(p.y-b.a[1]))/w;if(!(w<0&&T<far))return;q.copy(p).addScaledVector(d,T);const y=q.y-b.a[1],g=Math.hypot(1,m);if(y<0||y>1.08||Math.abs(q.x-cx)>.73)return;n.set(0,m/g,s/g);q.addScaledVector(n,.01);const u=s*(cx-q.x);this.lay(q,n,k,H,c,e,st,fl,u-.73,-y*g,u+.73,(1.09-y)*g,this.glum(q,n));return}
    // barrels are round: the mark is laid round them in narrow strips
    if(b.k==='barrel'&&x!==1){const r=.283,ox=p.x-cx,oz=p.z-cz,A=d.x*d.x+d.z*d.z,B=ox*d.x+oz*d.z,D=B*B-A*(ox*ox+oz*oz-r*r);if(D<0||A<1e-6)return;const T=(-B-Math.sqrt(D))/A;if(T<0||T>far)return;q.copy(p).addScaledVector(d,T);const y=q.y,h=Math.atan2(q.x-cx,q.z-cz),f=PI/6,w=2*r*Math.tan(f/2);if(y<b.a[1]||y>b.a[1]+.87)return;const S=this.glum(q,n.set(Math.sin(h),0,Math.cos(h)));
      for(let i=-2;i<=2;i++){if((Math.abs(i)-.5)*w>H*1.42)continue;const g=h+i*f,X=Math.sin(g),Z=Math.cos(g);n.set(X,0,Z);q.set(cx+X*(r+.004)-Z*i*w,y,cz+Z*(r+.004)+X*i*w);this.lay(q,n,k,H,c,e,st,fl,(i-.5)*w,b.a[1]-y,(i+.5)*w,b.a[1]+.87-y,S)}return}
    // everything else is a box. u, v: the two directions of this face
    const u=x===0?2:0,v=x===1?2:1,us=x===0?-s:x===2?s:1,vs=x===1?-s:1,pl=s>0?b.b[x]:b.a[x],pu=q.getComponent(u),pv=q.getComponent(v);let u0=-1e3,u1=1e3,v0=-1e3,v1=1e3;
    // it also ends where something stands in front of this face, and does not come out on the other side of a thin wall
    for(const o of BOX)if(o!==b&&o.k!=='barrel'&&!THIN.test(o.k)&&o.a[x]<pl+s*.03&&o.b[x]>pl+s*.03){if(o.a[v]<=pv&&o.b[v]>=pv){if(o.a[u]>=pu)u1=Math.min(u1,o.a[u]);else if(o.b[u]<=pu)u0=Math.max(u0,o.b[u])}if(o.a[u]<=pu&&o.b[u]>=pu){if(o.a[v]>=pv)v1=Math.min(v1,o.a[v]);else if(o.b[v]<=pv)v0=Math.max(v0,o.b[v])}}
    n.set(0,0,0).setComponent(x,s);const S=this.glum(q,n),rad=H*st*1.42;
    // and goes on over the next box if the two lie flush, like the slabs round the pool
    for(const o of BOX){if(o!==b&&(THIN.test(o.k)||/^barr/.test(o.k)||Math.abs((s>0?o.b[x]:o.a[x])-pl)>.002))continue;const g=b.k==='barrel'?.08:0,a0=Math.max(u0,o.a[u]+g),a1=Math.min(u1,o.b[u]-g),b0=Math.max(v0,o.a[v]+g),b1=Math.min(v1,o.b[v]-g);if(a1<=a0||b1<=b0||a0>pu+rad||a1<pu-rad||b0>pv+rad||b1<pv-rad)continue;
      _jp.copy(q).setComponent(x,pl+s*this.off(o,x,s));this.lay(_jp,n,k,H,c,e,st,fl,us>0?a0-pu:pu-a1,vs>0?b0-pv:pv-b1,us>0?a1-pu:pu-a0,vs>0?b1-pv:pv-b0,S)}}
  // how far in front of its box a surface really is: shutters and doors stick out of the walls, the sheet of a container lies behind its frame, snow lies on top
  off(b,x,s){const k=b.k,box=/^box/.test(k);if(x===1)return s<0?.006:W.M.snow&&/^(crate|box[rb]|mcrate)$/.test(k)?.06:k==='deck'?.015:box?-.02:k==='pwall'?.09:.009;return/^(wall|house|plaster|pwall|tilew|deck)$/.test(k)?.017:box?x===2&&s===(b.f?1:-1)?.004:-.011:k==='mcrate'?-.015:.006}
  // the light in this corner, worked out like that of the walls (World.shade)
  glum(q,n){return W.rays?W.shade(q.x,q.y,q.z,[n.x,n.y,n.z]):[.05,.042,.03,.85]}
  lay(p,n,k,H,c,e,st,fl,u0,v0,u1,v1,S){const g=this.mg,j=(this.mi++%this.M)*4,A=g.attributes,w=(a,x,y,z,o)=>{const q=a.array;q[j]=x;q[j+1]=y;q[j+2]=z;q[j+3]=o;a.needsUpdate=true};w(A.iP,p.x,p.y,p.z,H);w(A.iN,n.x,n.y,n.z,k);w(A.iA,c,e,st,fl);w(A.iB,u0,v0,u1,v1);w(A.iS,S[0],S[1],S[2],S[3]);A.iT.array[j/4]=this.last=this.now.value;A.iT.needsUpdate=true;g.instanceCount=Math.min(this.mi,this.M);this.mk.visible=true}
  // the marks grow older. With the last one gone nothing of them is drawn any more
  age(dt){if(this.mi&&(this.now.value+=dt)-this.last>=3)this.clean()}
  clean(){this.mk.visible=false;this.mi=this.mg.instanceCount=this.now.value=this.last=0}
  // bright drawn-out sparks off a helmet, and a glow that is gone at once
  sparks(p,d,n=16){const R=Math.random;if(MOB)n=Math.ceil(n*.6);for(let i=0;i<n;i++){_jv.set(R()-.5,R()*.9-.15,R()-.5).multiplyScalar(6).addScaledVector(d,-.6-R()*2.6);const q=this.put(p,_jv);q.l=.12+R()*.24;q.g=10;q.s=.007+R()*.009;q.w=.02;q.gr=.3;q.ad=.7;this.tint(q,6,3.7,1.3)}
    _jv.set(0,0,0);for(let i=0;i<2;i++){const q=this.put(p,_jv);q.k=-2;q.g=0;q.ad=1;q.l=i?.24:.12;q.s=i?.55:.2;q.gr=i?1.5:.6;q.o=i?.4:1;this.tint(q,i?3:8,i?1.5:6,i?.45:3)}}
  // one of each in the picture while the shaders are made ready
  warm(p){_jv.set(0,0,0);this.puff(p,_jv,.1,1,1,1,0);this.lay(p,_jn.set(0,1,0),0,.1,1,0,1,1,-1,-1,1,1,[.05,.04,.03,.8])}
  // only off a head that wears one that can come off (hat in js/chars.js): the soldier's own, or the one made for that body (Kit.bake)
  popHelmet(sol,d,pow){if(!this.hm)return;const m=sol.helmet(true),f=sol.ch==='soldier'?this.h0:Kit.bodies[sol.ch]&&Kit.bodies[sol.ch].fly;if(!m||!f)return;this.hm.geometry=f.geo;this.hm.material=m.material;this.hc=f.c;const h=sol.B.Head,q=h.getWorldQuaternion(new Q4()).multiply(sol.rq.Head.clone().invert());this.hm.quaternion.copy(q);this.hm.position.copy(this.hc).sub(sol.rp.Head).applyQuaternion(q).add(sol.wp('Head'));m.visible=false;this.hm.visible=true;this.hv.copy(d).multiplyScalar(1.7*pow).add(_jv.set((Math.random()-.5)*1.6,3+Math.random()*.9,(Math.random()-.5)*1.6));this.hr.set(d.z*11+Math.random()*4,(Math.random()-.5)*10,-d.x*11);this.ht=0}
  // a new number always starts in the same place, and lifts the ones still showing out of its way
  number(dm,head,kill){if(!+S.dn)return;const e=this.num[this.ni=(this.ni+1)%this.num.length],up=head||kill?34:28;for(const o of this.num)if(o!==e&&o.className){o.up=(o.up||0)+up;o.style.translate='0 -'+o.up+'px'}e.up=0;e.className='';e.style.transition='none';e.style.translate='none';e.textContent=dm;void e.offsetWidth;e.style.transition='';e.className=kill?'k':head?'h':'n'}
  // the feed in the corner. mine: this player did it
  feed(a,g,b,head,mine,note,ns){const l=document.createElement('li'),s=t=>{const e=document.createElement('span');e.textContent=t;return e};l.append(s(a));const i=document.createElement('i');i.className='gi';if(ICON[g])i.style.setProperty('--i',`url(${ICON[g]})`);l.append(i);if(ns){const n=document.createElement('i');n.className='ns';n.append(s('No scope'));l.append(n)}if(head){const h=document.createElement('i');h.className='hs';l.append(h)}l.append(s(b));if(mine)l.className='mine';l.title=note||'';const u=$('#feed');u.append(l);while(u.children.length>4)u.firstChild.remove();setTimeout(()=>l.remove(),7000)}
  card(n,head,word){if(!+S.kc)return;const e=$('#kc');e.className='';void e.offsetWidth;const streak=e.querySelector('strong');
    streak.hidden=n<2;
    streak.textContent=n===2?'Double kill':n===3?'Triple kill':n===4?'Quad kill':n>=5?'Unstoppable · '+n:'';
    e.querySelector('b').textContent=word;$('#kcn').replaceChildren(...Array.from({length:Math.min(n,7)},()=>document.createElement('u')));e.className=head?'on head':'on'}
  wipe(){for(const q of this.q)q.t=9;this.C.fill(0);this.m.visible=false;this.clean();if(this.hm)this.hm.visible=false;$('#kc').className='';for(const e of this.num)e.className='';this.live=0}
  tick(dt,h){this.age(dt);const U=this.U,fg=this.s.fog,P=this.P,V=this.V,C=this.C,D=this.D;U.h.value=h;if(fg){U.fc.value.copy(fg.color);U.fr.value.set(fg.near,fg.far)}let on=0;
    for(let i=0;i<this.N;i++){const q=this.q[i],j=i*4;if(q.t>q.l){C[j+3]=0;continue}q.t+=dt;on=1;const k=Math.min(1,q.t/q.l),v=q.v,cl=q.k>=0;v.y-=q.g*dt;v.multiplyScalar(Math.exp(-dt*q.dr));P[j]+=v.x*dt;P[j+1]=Math.max(.01,P[j+1]+v.y*dt);P[j+2]+=v.z*dt;
      if(q.b){const x=P[j],y=P[j+1],z=P[j+2];if(y<=.011)q.t=9;else for(const b of BOX)if(x>b.a[0]&&x<b.b[0]&&y>b.a[1]&&y<b.b[1]&&z>b.a[2]&&z<b.b[2]&&b.k!=='net'){q.t=9;break}}
      // a cloud starts an eighth of its size
      P[j+3]=q.s*(cl?.125+.875*(1-Math.exp(-q.t*17))+.3*q.t:1+(q.gr-1)*k);V[j]=v.x;V[j+1]=v.y;V[j+2]=v.z;V[j+3]=q.w;C[j]=q.c[0];C[j+1]=q.c[1];C[j+2]=q.c[2];C[j+3]=q.t>8?0:q.o*(cl?1-k:1-k*k);D[j]=q.k;D[j+1]=q.r;D[j+2]=k;D[j+3]=q.ad}
    if(on||this.live){const a=this.g.attributes;a.aP.needsUpdate=a.aV.needsUpdate=a.aC.needsUpdate=a.aD.needsUpdate=true}this.live=on;this.m.visible=!!on;
    const m=this.hm;if(m&&m.visible&&this.ht<6){this.ht+=dt;this.hv.y-=13*dt;for(const a of['x','y','z']){const o=m.position[a];m.position[a]+=this.hv[a]*dt;const p=m.position;for(const b of BOX)if(p.x>b.a[0]-.1&&p.x<b.b[0]+.1&&p.y>b.a[1]-.1&&p.y<b.b[1]+.1&&p.z>b.a[2]-.1&&p.z<b.b[2]+.1){p[a]=o;if(Math.abs(this.hv[a])>1.2)SFX.clink&&SFX.clink(p);this.hv[a]*=-.36;this.hr.multiplyScalar(.6);if(a==='y'){this.hv.x*=.6;this.hv.z*=.6}break}}
      m.rotateX(this.hr.x*dt);m.rotateY(this.hr.y*dt);m.rotateZ(this.hr.z*dt);if(Math.abs(this.hv.y)<.4)this.hr.multiplyScalar(Math.exp(-dt*6))}}
}
const _jv=new V3(),_jn=new V3(),_jw=new V3(),_jd=new V3(),_jf=new V3(),_jq=new V3(),_jp=new V3(),_dn=new V3(0,-1,0);
const BLOOD_VS=`attribute vec4 aP,aV,aC,aD;uniform float h;uniform vec2 fr;varying vec2 vU,vT;varying vec3 vM;varying vec4 vC;varying vec4 vK;
 void main(){vC=aC;vU=position.xy;vT=vec2(0.);vM=vec3(0.);vec4 v=viewMatrix*vec4(aP.xyz,1.);float z=-v.z,s=aP.w,a=1.,pull=0.;gl_Position=vec4(2.,2.,2.,1.);vK=vec4(aD.x,aD.z,aD.w,smoothstep(fr.x,fr.y,z));if(aC.a<=0.||z<.06)return;
  if(aD.x>-.5){// a cloud. Close to your eyes it is small and thin, so it never covers the picture at knife range. Far away it is a little larger, or you would not see the hit. A scope counts as being nearer
   float q=floor(aD.x/3.+.01),m=aD.x-q*3.,c=cos(aD.y),d=sin(aD.y),e=z*1.33/projectionMatrix[1][1];vM=vec3(m<.5,m>.5&&m<1.5,m>1.5);vT=(vec2(mod(q,2.)<.5?2.5:3.5,q<1.5?1.5:.5)+position.xy*.49)*.25;
   s*=mix(.55,1.,smoothstep(.6,2.2,z))*(1.+.8*smoothstep(7.,22.,e));a=smoothstep(.6,2.2,z);pull=min(.2,s*.4);v.xy+=mat2(c,d,-d,c)*position.xy*s*.5;}
  else if(aD.x<-1.5){a=smoothstep(.3,1.3,z);pull=.12;v.xy+=position.xy*s*.5;}
  else{// a drop or a spark is never thinner than a pixel, only fainter. Blood does not fly into your face
   vec2 w=(viewMatrix*vec4(aV.xyz,0.)).xy*aV.w;float l=length(w),n=min(max(s,1.5*z/h),.4*z);vec2 u=l>1e-5?w/l:vec2(1.,0.);a=mix(1.,s/n,.45)*(aV.w>0.&&aD.w<.5?smoothstep(.6,1.7,z):smoothstep(.2,.6,z));v.xy+=u*(position.x*(n+l)-l)*.5+vec2(-u.y,u.x)*position.y*n*.5;}
  vC.a*=a;gl_Position=projectionMatrix*v;
  // measured a little nearer than it is, so the body it comes from does not cut it in half
  if(pull>0.){vec4 p=projectionMatrix*vec4(v.xyz*(1.-min(.5,pull/z)),1.);gl_Position.z=p.z/p.w*gl_Position.w;}}`;
const BLOOD_FS=`uniform sampler2D uT;uniform vec3 fc;varying vec2 vU,vT;varying vec3 vM;varying vec4 vC;varying vec4 vK;
 void main(){vec3 c=vC.rgb;float a,t=dot(texture2D(uT,vT).rgb,vM);if(vK.x>-.5){/* it tears apart as it ages */float e=vK.y*.45;a=smoothstep(e,e+.4,t);c*=mix(1.25,.7,t);}else{float r=length(vU);a=vK.x<-1.5?pow(max(0.,1.-r),2.):smoothstep(1.,.5,r);}
  a*=vC.a;if(a<.008)discard;gl_FragColor=vec4(mix(c,fc*(1.-vK.z),vK.w)*a,a*(1.-vK.z));}`;
// white side-on pictures of every weapon, drawn once from the real models
const ICON={};
function icons(R,L=[...Object.keys(HOLD),...Object.keys(CLIPS)].filter(k=>Kit.here(k))){const W=300,H=100,rt=new THREE.WebGLRenderTarget(W,H,{samples:4}),sc=new THREE.Scene(),m=new THREE.MeshBasicMaterial({color:'#fff'}),cam=new THREE.OrthographicCamera(-1,1,1,-1,-3,3),px=new Uint8Array(W*H*4),c=document.createElement('canvas'),x=c.getContext('2d'),bg=R.getClearAlpha();c.width=W;c.height=H;R.setClearAlpha(0);
  for(const k of L){const g=Kit.gun(k,'foe');Fan.bare(g);if(g.userData.wick)g.userData.wick.removeFromParent();g.traverse(o=>{if(o.isMesh)o.material=m});const w=new THREE.Group();w.add(g);if(!HOLD[k])g.rotation.x=-PI/2;sc.add(w);sc.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),y=(b.max.y+b.min.y)/2,z=(b.max.z+b.min.z)/2,s=Math.max((b.max.z-b.min.z)/W,(b.max.y-b.min.y)/H)*.53;cam.left=-W*s;cam.right=W*s;cam.top=H*s;cam.bottom=-H*s;cam.position.set(1,y,z);cam.lookAt(0,y,z);cam.updateProjectionMatrix();
    R.setRenderTarget(rt);R.clear();R.render(sc,cam);R.readRenderTargetPixels(rt,0,0,W,H,px);const d=x.createImageData(W,H);for(let r=0;r<H;r++)d.data.set(px.subarray((H-1-r)*W*4,(H-r)*W*4),r*W*4);x.putImageData(d,0,0);ICON[k]=c.toDataURL();sc.remove(w)}
  R.setRenderTarget(null);R.setClearAlpha(bg);rt.dispose();m.dispose()}
// the same side view in full colour, with the player's own finish. The pictures are made ahead of time: one sheet per finish in data/pics, listed in data/pics.js.
// Until a sheet is here the outline shows. If one is missing, or a weapon is not on it, the picture is drawn from the model instead
const PIC={w:288,h:108,c:{},q:[],g:{},s:[],
  fin(k){return LUX[k]?+S.kglow:HOLD[k]?+S.gfin:+S.kfin},
  key(k){const f=Fan.selected(k);return k+this.fin(k)+(f?'-'+f:'')},
  // fetch the sheet of one finish. ok: 0 on its way, 1 here, -1 not to be had
  sheet(f){if(this.s[f])return this.s[f];const i=new Image(),o=this.s[f]={i,ok:0,w:[]},end=v=>{o.ok=v;for(const e of o.w.splice(0))this.put(e)};if(typeof PICS==='undefined'){o.ok=-1;return o}i.src='data/pics/'+f+'.webp?v='+PICS.v;i.decode().then(()=>end(1),()=>end(-1));return o},
  mine(){for(const f of new Set([+S.gfin,+S.kfin,+S.kglow]))this.sheet(f)},
  all(){for(let f=0;f<11;f++)this.sheet(f)},
  el(k){const e=document.createElement('canvas');e.width=this.w;e.height=this.h;e.className='pic';e.dataset.k=k;this.put(e);return e},
  show(e,i,x,y){const c=e.getContext('2d');c.clearRect(0,0,this.w,this.h);c.drawImage(i,x,y,this.w,this.h,0,0,this.w,this.h);e.dataset.on=this.key(e.dataset.k)},
  put(e){const k=e.dataset.k,id=this.key(k);if(e.dataset.on===id)return;const o=this.sheet(this.fin(k)),n=typeof PICS==='undefined'?-1:PICS.k.indexOf(k);
    if(o.ok===1&&n>=0&&!Fan.selected(k))return this.show(e,o.i,n%PICS.cols*this.w,Math.floor(n/PICS.cols)*this.h);if(this.c[id])return this.show(e,this.c[id],0,0);
    if(!e.dataset.on&&!e.dataset.o&&ICON[k]){e.dataset.o=1;const i=new Image();i.onload=()=>{if(e.dataset.on)return;const c=e.getContext('2d');c.globalAlpha=.45;c.drawImage(i,0,(this.h-this.w/3)/2,this.w,this.w/3);c.globalAlpha=1};i.src=ICON[k]}
    if(o.ok===0){if(!o.w.includes(e))o.w.push(e)}else this.q.push(e)},
  // finish or effect colour changed: the old picture stays until the new one is here
  again(root){for(const e of root.querySelectorAll('canvas.pic'))this.put(e)},
  tick(){let e;const t=performance.now();while((e=this.q.shift())){if(!e.isConnected)continue;const k=e.dataset.k;if(!Late.fit(k)){Late.want(k).then(()=>{if(Late.fit(k))this.put(e)});continue}const id=this.key(k);this.show(e,this.c[id]||(this.c[id]=this.draw(k)),0,0);if(performance.now()-t>5)return}},
  draw(k){const W=this.w,H=this.h,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    if(!this.rt){this.rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4});this.out=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false});this.px=new Uint8Array(W*H*4);this.cam=new THREE.OrthographicCamera(-1,1,1,-1,.01,4);this.sc=new THREE.Scene();
      this.m=new THREE.ShaderMaterial({vertexShader:VS_FULL,fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){vec4 q=texture2D(t,u);vec3 c=q.rgb/max(q.a,.004)*1.5;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),q.a);}',uniforms:{t:{value:this.rt.texture}},depthTest:false,depthWrite:false,toneMapped:false});const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.m);q.frustumCulled=false;this.sc.add(q)}
    const gun=!!HOLD[k],g=this.g[k]||(this.g[k]=Kit.gun(k,'pic')),w=new THREE.Group();if(g.userData.wick)g.userData.wick.removeFromParent();if(!gun)g.rotation.x=-PI/2;w.add(g);w.updateMatrixWorld(true);
    FINU.gpic.value=+S.gfin;FINU.kpic.value=+S.kfin;if(LUX[k])luxPaint('pic',k,+S.kglow);Fan.owners.pic.value=Fan.code();Fan.crests();
    const b=new THREE.Box3().setFromObject(g),o=b.getCenter(new V3());w.position.copy(o).negate();const s=Math.max((b.max.z-b.min.z)/W,(b.max.y-b.min.y)/H)*.54,cam=this.cam;cam.left=-W*s;cam.right=W*s;cam.top=H*s;cam.bottom=-H*s;cam.position.set(1.5,0,0);cam.lookAt(0,0,0);cam.updateProjectionMatrix();
    // in the scene of the hands, so it has the same light and needs no new shaders
    const hid=vs.children.filter(o=>!o.isLight&&o!==vsun.target&&o.visible),p=vsun.position.clone(),t=vsun.target.position.clone(),I=vsun.intensity,a=R.getClearAlpha(),old=R.getRenderTarget();for(const o of hid)o.visible=false;vsun.target.position.set(0,0,0);vsun.position.set(1.4,1.5,-.6);vsun.intensity=3;vs.add(w);vs.updateMatrixWorld(true);
    try{R.setClearAlpha(0);R.setRenderTarget(this.rt);R.clear();R.render(vs,cam);R.setRenderTarget(this.out);R.clear();R.render(this.sc,cam);R.readRenderTargetPixels(this.out,0,0,W,H,this.px);const d=x.createImageData(W,H);for(let r=0;r<H;r++)d.data.set(this.px.subarray((H-1-r)*W*4,(H-r)*W*4),r*W*4);x.putImageData(d,0,0)}
    finally{vs.remove(w);w.remove(g);for(const o of hid)o.visible=true;vsun.position.copy(p);vsun.target.position.copy(t);vsun.intensity=I;vs.updateMatrixWorld(true);R.setClearAlpha(a);R.setRenderTarget(old)}return c}};
if(!Load.P||Load.all)PIC.mine();
