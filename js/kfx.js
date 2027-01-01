// What the world does when a premium knife kills, and those knives' own sounds.
// Every mesh, texture and shader is made once at the start and reused: a kill creates nothing. Nothing is drawn or worked out while no effect plays.
// main, highlight. play() can be given other colours
const KFX_COL={mon:['#ff3fa4','#cfa6ff'],sha:['#4fc3ff','#eafcff'],wyr:['#ff2410','#ffb54a'],ovr:['#ff7a14','#ffe2a8'],red:['#ff1020','#ffd2cc'],fau:['#ff6410','#ffe28c'],hel:['#28ff78','#dcffe8'],ecl:['#ffb020','#b070ff'],neb:['#3a6cff','#ff6ad8'],vol:['#ffe428','#5aeaff'],koi:['#ff4a1c','#ffd070'],twi:['#36ff1a','#d8ff90']},
  KFX_LEN={mon:1.75,sha:1.65,wyr:1.7,ovr:1.5,red:1.3,fau:1.75,hel:1.45,ecl:1.45,neb:1.5,vol:1.2,koi:1.75,twi:1.15},
  // the fire serpent's path round the body. The shader and the head use the same numbers
  KFX_W={turn:2.3,r0:.6,r1:.3,y0:.08,h:2.02,wob:.03,len:.78,w:.085},KFX_H={turn:2.5,r0:.55,y0:.05,h:2.0,len:.55,w:.065};
// the picture is exposed about twice over, so colours go in at under half strength to stay coloured, and only the hot cores reach white
const KFX_G=.45;
const kx01=x=>x<0?0:x>1?1:x,kxS=x=>x*x*(3-2*x),kxE=x=>1-(1-x)*(1-x),kxB=x=>1+2.70158*(x-1)**3+1.70158*(x-1)**2,kxR=(a,b)=>a+Math.random()*(b-a),kxP=(t,a,w)=>t<a?0:Math.exp(-(t-a)/w);
const kxTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
// One butterfly wing, painted: membrane, veins from the root, a bright rim and spots. pts: root, then (bend, point) pairs and a last bend back to the root, in 0..1 with y up
const kxWing=(x,ox,oy,S,pts,veins,spots)=>{const P=p=>[ox+p[0]*S,oy+(1-p[1])*S],r=P(pts[0]),path=()=>{x.beginPath();x.moveTo(r[0],r[1]);for(let i=1;i<pts.length;i+=2){const c=P(pts[i]),e=P(pts[(i+1)%pts.length]);x.quadraticCurveTo(c[0],c[1],e[0],e[1])}x.closePath()};
  x.save();path();x.clip();const g=x.createRadialGradient(r[0],r[1],0,r[0],r[1],S*1.15);g.addColorStop(0,'rgba(190,190,190,.8)');g.addColorStop(.4,'rgba(90,90,90,.42)');g.addColorStop(.8,'rgba(120,120,120,.5)');g.addColorStop(1,'rgba(210,210,210,.8)');x.fillStyle=g;x.fillRect(ox,oy,S,S);
  x.strokeStyle='#fff';x.lineCap='round';x.lineWidth=S*.013;for(const v of veins){const e=P(v),mx=(r[0]+e[0])/2,my=(r[1]+e[1])/2;x.beginPath();x.moveTo(r[0],r[1]);x.quadraticCurveTo(mx+(e[1]-r[1])*.08,my-(e[0]-r[0])*.08,e[0],e[1]);x.stroke()}
  x.lineWidth=S*.008;x.strokeStyle='rgba(255,255,255,.8)';for(const k of[.42,.68]){x.beginPath();x.arc(r[0],r[1],S*k,0,TAU);x.stroke()}
  path();x.lineWidth=S*.075;x.strokeStyle='rgba(255,255,255,.92)';x.stroke();x.fillStyle='#fff';for(const s of spots||[]){const e=P(s);x.beginPath();x.arc(e[0],e[1],S*(s[2]||.022),0,TAU);x.fill()}x.restore()};
const kxMerge=L=>{let n=0;const P=L.map(([g,m])=>{const q=g.index?g.toNonIndexed():g;q.applyMatrix4(m);n+=q.attributes.position.count;return q.attributes.position.array}),a=new Float32Array(n*3);let o=0;for(const p of P){a.set(p,o);o+=p.length}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));return g};
const KFX_VS='varying vec2 vu;void main(){vu=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const _kxA=new V3(),_kxB=new V3(),_kxC=new V3(),_kxU=new V3(0,1,0),_kxD=new V3(0,-1,0),_kxO=new V3(),_kxV=new V3(),_kxQ=new Q4(),_kxQ2=new Q4(),_kxM=new THREE.Matrix4(),_kxE=new THREE.Euler();
class KFX{
  constructor(scene){const T=THREE,add=T.AdditiveBlending,lo=MOB;this.s=scene;this.k=null;this.t=0;this.T=0;this.ev=0;this.acc=0;this.ln=0;this.ph=0;
    this.P=new V3();this.F=new V3(0,0,-1);this.Rt=new V3(1,0,0);this.C=new V3();this.gy=0;const cA=this.cA=new T.Color('#fff'),cB=this.cB=new T.Color('#fff'),uT=this.uT={value:0},uA={value:cA},uB={value:cB};
    this.all=[];const put=(m,ro)=>{m.visible=false;m.frustumCulled=false;m.renderOrder=ro;scene.add(m);this.all.push(m);return m},F=v=>({value:v});
    /* ---- pictures, painted once ---- */
    const noise=canvasTex(128,(x,n)=>{x.fillStyle='#000';x.fillRect(0,0,n,n);x.globalCompositeOperation='lighter';let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<90;i++){const X=r()*n,Y=r()*n,R=6+r()*20,a=.1+r()*.22;for(let ox=-n;ox<=n;ox+=n)for(let oy=-n;oy<=n;oy+=n){const g=x.createRadialGradient(X+ox,Y+oy,0,X+ox,Y+oy,R);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(X+ox-R,Y+oy-R,R*2,R*2)}}});noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.colorSpace=T.NoColorSpace;
    // small things, eight to a sheet: glow dot, butterfly wing, glass shard, filled square, hollow square, streak, sparkle, ring
    const atlas=kxTex(512,256,x=>{const tile=(i,f)=>{x.save();x.translate(i%4*128,(i>>2)*128);x.beginPath();x.rect(0,0,128,128);x.clip();f();x.restore()},glow=(r,a)=>{const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#fff');g.addColorStop(.35,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-r,-r*9,r*2,r*18)};
      tile(0,()=>{x.translate(64,64);glow(60,.5)});
      tile(1,()=>kxWing(x,3,3,122,[[0,.5],[.2,.95],[.75,.98],[1.05,.92],[.86,.56],[.98,.3],[.62,.08],[.25,0],[.1,.2],[.02,.35]],[[.75,.98],[.95,.8],[.86,.56],[.8,.25],[.5,.1]],[[.8,.82,.035],[.72,.3,.03]]));
      tile(2,()=>{const g=x.createLinearGradient(40,0,90,128);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(150,150,150,.75)');g.addColorStop(1,'rgba(235,235,235,.9)');x.fillStyle=g;x.beginPath();x.moveTo(64,5);x.lineTo(90,58);x.lineTo(72,123);x.lineTo(50,116);x.lineTo(38,50);x.closePath();x.fill();x.strokeStyle='#fff';x.lineWidth=3;x.stroke();x.lineWidth=1.5;x.beginPath();x.moveTo(64,5);x.lineTo(60,118);x.stroke()});
      tile(3,()=>{x.fillStyle='rgba(255,255,255,.5)';x.fillRect(12,12,104,104);x.strokeStyle='#fff';x.lineWidth=9;x.strokeRect(16,16,96,96)});
      tile(4,()=>{x.strokeStyle='#fff';x.lineWidth=10;x.strokeRect(20,20,88,88);x.fillStyle='#fff';x.fillRect(52,52,24,24)});
      tile(5,()=>{x.translate(64,64);x.scale(1,.16);glow(62,.7)});
      tile(6,()=>{x.translate(64,64);for(let i=0;i<2;i++){x.save();x.rotate(i*Math.PI/2);x.scale(1,.09);glow(60,.7);x.restore()}glow(18,.6)});
      tile(7,()=>{x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=16;x.beginPath();x.arc(64,64,48,0,TAU);x.stroke();x.strokeStyle='#fff';x.lineWidth=5;x.stroke()})});atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter;
    // the two big wings of one side: upper on the left half, lower on the right
    const wingT=kxTex(512,256,x=>{kxWing(x,2,2,252,[[0,.25],[.22,.74],[.6,.93],[.9,1.03],[.98,.9],[1.02,.6],[.82,.38],[.72,.2],[.5,.12],[.2,.07]],[[.42,.84],[.6,.93],[.85,.97],[.98,.85],[.96,.62],[.82,.38],[.62,.17],[.4,.11]],[[.86,.84,.03],[.9,.7,.022],[.84,.55,.018],[.6,.6,.05]]);
      kxWing(x,258,2,252,[[0,.25],[.4,.1],[.72,.3],[.92,.5],[.7,.78],[.62,.95],[.5,.98],[.44,.8],[.3,.62],[.04,.5]],[[.72,.3],[.82,.52],[.7,.78],[.5,.98],[.3,.62]],[[.68,.5,.045],[.55,.8,.025]])});
    const frost=this.frost=canvasTex(512,(x,n)=>{let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;x.fillStyle='#000';x.fillRect(0,0,n,n);x.translate(n/2,n/2);x.globalCompositeOperation='lighter';const g=x.createRadialGradient(0,0,0,0,0,250);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.7,'rgba(255,255,255,.1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-256,-256,512,512);x.lineCap='round';
      for(let i=0;i<90;i++){x.save();x.rotate(r()*TAU);const a=20+r()*90,l=50+r()*150,e=Math.min(246,a+l);x.strokeStyle=`rgba(255,255,255,${.3+r()*.55})`;x.lineWidth=1+r()*1.6;x.beginPath();x.moveTo(a,0);x.lineTo(e,0);for(let d=a+8;d<e;d+=9+r()*8){const b=(4+r()*13)*(1-(d-a)/(e-a)*.6);x.moveTo(d,0);x.lineTo(d+b*.6,b);x.moveTo(d,0);x.lineTo(d+b*.6,-b)}x.stroke();x.restore()}
      x.fillStyle='#fff';for(let i=0;i<260;i++){const a=r()*TAU,d=30+r()*215;x.globalAlpha=.3+r()*.7;x.fillRect(Math.cos(a)*d,Math.sin(a)*d,1+r()*2,1+r()*2)}});
    const crack=this.crack=canvasTex(512,(x,n)=>{let s=23;const r=()=>(s=s*16807%2147483647)/2147483647,L=[];x.fillStyle='#000';x.fillRect(0,0,n,n);x.translate(n/2,n/2);
      const br=(px,py,a,len,w,dp)=>{let d=0;while(d<len){const st=10+r()*12;a+=(r()-.5)*.75;const qx=px+Math.cos(a)*st,qy=py+Math.sin(a)*st;if(Math.hypot(qx,qy)>246)return;L.push([px,py,qx,qy,Math.max(.8,w*(1-d/len*.8))]);px=qx;py=qy;d+=st;if(dp<2&&r()<.24)br(px,py,a+(r()<.5?-1:1)*(.5+r()*.6),(len-d)*.7,w*.6,dp+1)}};
      for(let i=0;i<7;i++){const a=i/7*TAU+(r()-.5)*.5;br(Math.cos(a)*5,Math.sin(a)*5,a,205+r()*40,7,0)}x.lineCap='round';x.globalCompositeOperation='lighter';
      x.strokeStyle='rgba(255,255,255,.16)';for(const l of L){x.lineWidth=l[4]*4+5;x.beginPath();x.moveTo(l[0],l[1]);x.lineTo(l[2],l[3]);x.stroke()}x.globalCompositeOperation='source-over';x.strokeStyle='#fff';for(const l of L){x.lineWidth=l[4];x.beginPath();x.moveTo(l[0],l[1]);x.lineTo(l[2],l[3]);x.stroke()}
      const g=x.createRadialGradient(0,0,0,0,0,34);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-40,-40,80,80)});
    /* ---- every small flying thing is one draw: dots, sparks, streaks, shards, squares, rings and the little butterflies ---- */
    const NP=this.NP=lo?90:170,NI=NP*2,bg=this.bg=new T.InstancedBufferGeometry(),pg=new T.PlaneGeometry(2,2);bg.setIndex(pg.index);bg.setAttribute('position',pg.attributes.position);bg.setAttribute('uv',pg.attributes.uv);
    const ia=(n,k)=>{const b=new T.InstancedBufferAttribute(new Float32Array(NI*k),k);b.setUsage(T.DynamicDrawUsage);bg.setAttribute(n,b);return b.array};this.IC=ia('ic',3);this.IA=ia('ia',4);this.IB=ia('ib',3);this.IK=ia('icol',4);this.IT=ia('it',1);bg.instanceCount=0;
    // ia.w says how a piece faces: 0 its own two edges, 1 turned to the camera, 2 a streak along its flight
    this.bm=put(new T.Mesh(bg,new T.ShaderMaterial({uniforms:{m:F(atlas)},blending:add,transparent:true,depthWrite:false,side:2,
      vertexShader:`attribute vec3 ic,ib;attribute vec4 ia,icol;attribute float it;varying vec2 vu;varying vec4 vc;
        void main(){vec3 p;if(ia.w<.5)p=ic+ia.xyz*position.x+ib*position.y;
          else if(ia.w<1.5){vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);float c=cos(ia.y),s=sin(ia.y);p=ic+(r*(position.x*c-position.y*s)+u*(position.x*s+position.y*c))*ia.x;}
          else{vec3 d=normalize(cross(ia.xyz,cameraPosition-ic)+vec3(0.,1e-5,0.));p=ic+ia.xyz*position.x+d*ib.x*position.y;}
          vu=(vec2(mod(it,4.),1.-floor(it/4.))+uv*.94+.03)*vec2(.25,.5);vc=icol;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:'uniform sampler2D m;varying vec2 vu;varying vec4 vc;void main(){vec4 t=texture2D(m,vu);gl_FragColor=vec4(vc.rgb*t.rgb*(t.a*vc.a),1.);}'})),5);
    this.q=Array.from({length:NP},()=>({on:0,k:0,tile:0,t:0,l:1,s:.1,g:0,dr:0,gs:1,m:0,e:1,o:1,fi:1e-4,fo:2,rot:0,vr:0,b:0,gy:0,fk:0,len:.1,asp:1,a:0,rad:0,wv:0,vy:0,ph:0,fl:0,p:new V3(),v:new V3(),ax:new V3(0,1,0),e1:new V3(1,0,0),c:new V3()}));this.qi=0;
    /* ---- solid pieces: ice crystals, cubes, rock plates and the serpent's head share one shader. uM picks the look. Each piece carries (glow, see-through) ---- */
    const facet=(m,o)=>new T.ShaderMaterial({uniforms:{uA,uB,uM:F(m)},...o,
      vertexShader:`varying vec3 vp,lp,vi;void main(){lp=position;vec4 w=vec4(position,1.);
        #ifdef USE_INSTANCING
        w=instanceMatrix*w;
        #endif
        #ifdef USE_INSTANCING_COLOR
        vi=instanceColor;
        #else
        vi=vec3(1.);
        #endif
        vec4 mv=modelViewMatrix*w;vp=mv.xyz;gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`uniform vec3 uA,uB;uniform float uM;varying vec3 vp,lp,vi;
        void main(){vec3 n=normalize(cross(dFdx(vp),dFdy(vp))),v=normalize(-vp);float f=1.-abs(dot(n,v)),a=1.;vec3 c;
          if(uM<.5){float sp=pow(abs(dot(n,normalize(vec3(.35,.8,.45)))),9.);c=(uA*(.45+1.3*f)+uB*(pow(f,3.)*1.6+sp*2.2))*vi.x;a=.9;}
          else if(uM<1.5){vec3 q=abs(lp);float e=max(max(min(q.x,q.y),min(q.y,q.z)),min(q.x,q.z)),ed=smoothstep(.36,.46,e);c=uA*.05+(uA*2.4+uB*.5)*ed*vi.x;}
          else if(uM<2.5){float g=smoothstep(.1,-.09,lp.y);c=vec3(.15,.12,.1)*(.3+.7*max(0.,n.y*.75+.25))*(1.-g)+mix(uA,uB,g*g*.35)*g*2.4*vi.x;}
          else{float l=.5+.5*n.y;c=mix(uA*.9,uB,clamp(pow(1.-f,3.)*.45+.3*l*l,0.,1.))*(.7+1.6*l)*vi.x;}
          gl_FragColor=vec4(c,a*vi.y);}`});
    const im=(g,m,n,ro)=>{const o=put(new T.InstancedMesh(g,m,n),ro);for(let i=0;i<n;i++)o.setColorAt(i,cA);o.count=0;return o};
    this.crN=lo?8:12;this.cry=im(new T.LatheGeometry([[.42,0],[.5,.62],[0,1]].map(p=>new T.Vector2(p[0],p[1])),6),facet(0,{transparent:true}),this.crN,2);this.crS=Array.from({length:this.crN},()=>({p:new V3(),q:new Q4(),up:new V3(),h:1,w:.1,d:0}));
    this.cuN=lo?14:26;this.cub=im(new T.BoxGeometry(1,1,1),facet(1,{transparent:true}),this.cuN,2);this.cuS=Array.from({length:this.cuN},()=>({p:new V3(),v:new V3(),ax:new V3(0,1,0),a:0,vr:0,s:.1}));
    this.plN=lo?7:11;this.plm=im(new T.CylinderGeometry(.5,.4,.22,5,1),facet(2,{}),this.plN,2);this.plS=Array.from({length:this.plN},()=>({p:new V3(),w:.3,th:1,h:.3,d:0,td:1,yaw:0,tx:0,tz:0,hit:0,zz:1}));
    // a horned head, looking along +z: skull, snout, open jaw, two swept horns
    const M=(x,y,z,rx,sx=1,sy=1,sz=1,q)=>new T.Matrix4().compose(new V3(x,y,z),q||new Q4().setFromEuler(new T.Euler(rx,0,0)),new V3(sx,sy,sz)),horn=s=>{const d=new V3(s*.42,.62,-.66).normalize();return[new T.ConeGeometry(.032,.34,4),M(s*.06+d.x*.17,.07+d.y*.17,-.04+d.z*.17,0,1,1,1,new Q4().setFromUnitVectors(_kxU,d))]};
    this.head=im(kxMerge([[new T.IcosahedronGeometry(.1,0),M(0,0,0,0,1,.85,1.25)],[new T.ConeGeometry(.085,.32,5),M(0,.012,.2,Math.PI/2)],[new T.ConeGeometry(.055,.25,4),M(0,-.075,.15,Math.PI/2+.33)],horn(1),horn(-1)]),facet(3,{}),1,2);
    /* ---- ribbons and the serpent's body: a strip or tube bent along a rising spiral by the shader, so moving it costs nothing here ---- */
    const strip=(nu,nj)=>{const p=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nj;j++)p.push(i/nu,j/nj,0);for(let i=0;i<nu;i++)for(let j=0;j<nj;j++){const a=i*(nj+1)+j,b=a+nj+1;ix.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g};
    const rib=(flat,mode,v,o)=>{const u={uN:F(noise),uA,uB,uT,uC:F(new V3()),uHead:F(1),uLen:F(1),uPh:F(0),uTurn:F(1),uY0:F(0),uH:F(0),uR0:F(.5),uR1:F(.5),uRp:F(1),uW:F(.05),uTa:F(0),uFlat:F(flat),uWob:F(0),uO:F(1),uMode:F(mode),uDis:F(0)};for(const k in v)u[k].value=v[k];
      return new T.ShaderMaterial({uniforms:u,...o,
        vertexShader:`uniform vec3 uC;uniform float uHead,uLen,uPh,uTurn,uY0,uH,uR0,uR1,uRp,uW,uTa,uFlat,uWob,uT;varying vec2 vu;
          vec3 path(float s){float a=uPh+uTurn*6.2832*s,r=mix(uR0,uR1,pow(max(s,0.),uRp))+uWob*sin(s*21.+uT*6.);return uC+vec3(cos(a)*r,uY0+uH*s,sin(a)*r);}
          void main(){float u=position.x,s=uHead-(1.-u)*uLen,sc=clamp(s,0.,1.);vec3 c=path(sc),t=normalize(path(sc+.003)-path(sc-.003)),n=normalize(vec3(c.x-uC.x,0.,c.z-uC.z)+vec3(1e-4,0.,0.)),b=normalize(cross(t,n));n=cross(b,t);
            float w=uW*smoothstep(0.,max(uTa,.001),u)*step(0.,s),a=position.y*6.2832;vec3 p=uFlat>.5?c+b*w*(position.y*2.-1.):c+(n*cos(a)+b*sin(a))*w;vu=vec2(u,position.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
        fragmentShader:`uniform sampler2D uN;uniform vec3 uA,uB;uniform float uT,uO,uMode,uDis,uTa;varying vec2 vu;
          void main(){vec3 c;
            if(uMode<.5){vec2 q=vec2(vu.x*5.-uT*1.3,vu.y*2.);float f=texture2D(uN,q).r*.65+texture2D(uN,q*2.3+vec2(uT*.6,.3)).r*.5;if(f*.9<uDis)discard;
              float h=clamp(f*1.5+vu.x*.25-.1,0.,1.3);c=mix(uA*.55,uB,smoothstep(.35,.95,h))*(.5+2.4*h*h)*(.8+.4*sin(vu.y*6.2832));c+=mix(uA,uB,.6)*2.*(1.-smoothstep(uDis,uDis+.045,f*.9))*step(.001,uDis);gl_FragColor=vec4(c*uO,1.);}
            else{float v=vu.y*2.-1.,core=exp(-v*v*5.),edge=smoothstep(.72,.95,abs(v)),tail=smoothstep(0.,max(uTa,.001),vu.x);
              if(uMode>1.5)c=(uA*(.5+core)+uB*edge*1.4)*(.3+.7*step(.35,fract(vu.x*20.-uT*2.5)));
              else c=uA*(core*.8+.2)+uB*(edge*1.1+core*core*texture2D(uN,vec2(vu.x*2.5-uT*1.8,.5)).r*2.+smoothstep(.93,1.,vu.x)*2.5);
              gl_FragColor=vec4(c*tail*uO,1.);}}`})};
    const glowM={blending:add,transparent:true,depthWrite:false,side:2},sg=strip(lo?48:96,1),W=KFX_W,H=KFX_H;
    this.tube=put(new T.Mesh(strip(lo?56:90,lo?6:8),rib(0,0,{uTurn:W.turn,uY0:W.y0,uH:W.h,uR0:W.r0,uR1:W.r1,uW:W.w,uTa:.7,uWob:W.wob,uLen:W.len},{side:2})),2);this.su=this.tube.material.uniforms;
    this.hx=[0,1].map(()=>put(new T.Mesh(sg,rib(1,1,{uTurn:H.turn,uY0:H.y0,uH:H.h,uR0:H.r0,uR1:0,uRp:4,uW:H.w,uTa:.5,uLen:H.len},glowM)),3));
    this.rg=[0,1].map(()=>put(new T.Mesh(sg,rib(1,2,{uW:.035},glowM)),3));
    /* ---- the big wings: four planes hinged on the back, opened and beaten by the shader ---- */
    {const p=[],uv=[],w=[],ix=[];for(let i=0;i<4;i++){for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]]){p.push(x,y,0);uv.push(x,y);w.push(i&1?1:-1,i>>1)}ix.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('w',new T.Float32BufferAttribute(w,2));g.setIndex(ix);
      this.wu={uM:F(wingT),uN:F(noise),uA,uB,uT,uC:F(new V3()),uR:F(new V3(1,0,0)),uF:F(new V3(0,0,1)),uOpen:F(1),uFlap:F(0),uS:F(1),uDis:F(0),uO:F(1)};
      this.wing=put(new T.Mesh(g,new T.ShaderMaterial({uniforms:this.wu,...glowM,
        vertexShader:`attribute vec2 w;uniform vec3 uC,uR,uF;uniform float uOpen,uFlap,uS;varying vec2 vu;varying float vx;
          void main(){float low=w.y,th=uFlap*(low<.5?1.:.8);vec2 sz=low<.5?vec2(1.15,1.1):vec2(.82,.85),q=vec2(position.x*sz.x,(position.y-.25)*sz.y*(low<.5?1.:-1.))*uOpen*uS;
            vec3 p=uC+(uR*w.x*cos(th)+uF*sin(th))*q.x+vec3(0.,q.y,0.);vu=vec2((low+uv.x)*.5,uv.y);vx=position.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
        fragmentShader:`uniform sampler2D uM,uN;uniform vec3 uA,uB;uniform float uT,uDis,uO;varying vec2 vu;varying float vx;
          void main(){vec4 t=texture2D(uM,vu);float k=texture2D(uN,vu*vec2(3.,1.5)).r*.6+(1.-vx)*.55,on=step(.001,uDis),m=mix(1.,smoothstep(uDis-.02,uDis+.1,k),on),burn=(1.-smoothstep(uDis+.1,uDis+.3,k))*on;
            vec3 c=mix(uA,uB,t.r)*(.5+1.7*t.r)*(.75+.45*sin(vx*8.-uT*6.))+uB*burn*1.5;gl_FragColor=vec4(c*t.a*m*uO,1.);}`})),3)}
    /* ---- the two hanging slashes: a thin crescent drawn on a flat sheet ---- */
    const q1=new T.PlaneGeometry(2,2);this.rd=[0,1].map(()=>{const u={uN:F(noise),uA,uB,uT,uW:F(1),uS:F(0),uO:F(1)};return{u,X:new V3(),Y:new V3(),m:put(new T.Mesh(q1,new T.ShaderMaterial({uniforms:u,...glowM,vertexShader:KFX_VS,
      fragmentShader:`uniform sampler2D uN;uniform vec3 uA,uB;uniform float uW,uS,uO,uT;varying vec2 vu;
        void main(){vec2 p=vu*2.-1.;float x=p.x/.96,tp=max(0.,1.-x*x),d=length(p-vec2(0.,-.5))-1.2,th=.13*pow(tp,.8)+1e-4;
          float body=smoothstep(-th,0.,d)*step(d,0.)*step(abs(p.x),.96);body*=body;float line=exp(-d*d/(.00006+.00022*tp))*pow(tp,.3),halo=exp(-abs(d)*16.)*.22*tp;
          float wipe=smoothstep(uW,uW-.1,vu.x),lead=exp(-pow((vu.x-uW+.05)/.06,2.));float n=texture2D(uN,vec2(vu.x*2.,.37)).r,sp=mix(1.,smoothstep(uS-.05,uS+.05,(1.-abs(fract(vu.x*10.)-.5)*2.)*.75+n*.45),step(.001,uS));
          vec3 c=uA*(body*3.+halo*2.)+uB*(line*2.4+lead*line*4.);gl_FragColor=vec4(c*wipe*sp*uO,1.);}`})),3)}});
    /* ---- one sheet on the floor: frost that spreads as a ring, or cracks that race out and cool ---- */
    this.du={uM:F(frost),uN:F(noise),uA,uB,uT,uR:F(1),uO:F(1),uMode:F(0),uK:F(1)};
    this.dec=put(new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:this.du,blending:add,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,vertexShader:KFX_VS,
      fragmentShader:`uniform sampler2D uM,uN;uniform vec3 uA,uB;uniform float uR,uO,uMode,uK,uT;varying vec2 vu;
        void main(){float r=length(vu*2.-1.),t=texture2D(uM,vu).r,front=smoothstep(uR,uR-.07,r),ring=exp(-pow((r-uR)/.04,2.));vec3 c;
          if(uMode<.5)c=uA*(t*3.+.25*(1.-r))*front+uB*(ring*(.5+t*2.)*step(uR,.94)+pow(t,3.)*front*.9);
          else{float fl=.75+.5*texture2D(uN,vu*3.+uT*.25).r;c=mix(uA*.5,mix(uA,uB,t*t),uK)*t*front*3.2*fl+uB*ring*t*3.*uK;}
          gl_FragColor=vec4(c*uO*smoothstep(1.,.86,r),1.);}`})),1);this.dec.rotation.x=-Math.PI/2;
    // one small light, always in the scene at nothing so no material has to be rebuilt when an effect starts. Phones go without
    this.L=lo?null:new T.PointLight('#fff',0,5.5,2);if(this.L)scene.add(this.L)}
  /* ---- helpers ---- */
  at(i,x){if(this.t>=x&&!(this.ev>>i&1)){this.ev|=1<<i;return 1}return 0}
  lit(x,y,z,i,hi){const L=this.L;if(!L)return;L.position.set(x,y,z);L.intensity=Math.max(0,i);L.color.copy(hi?this.cB:this.cA).multiplyScalar(1/KFX_G)}
  inst(m,i,p,q,sx,sy,sz){m.setMatrixAt(i,_kxM.compose(p,q,_kxV.set(sx,sy,sz)))}
  // one flying piece. k: 0 faces the camera, 1 streak, 2 spinning shard, 3 butterfly, 4 lies flat. Everything else is set by the caller
  sp(k,tile,l,s){const q=this.q[this.qi=(this.qi+1)%this.NP];q.on=1;q.k=k;q.tile=tile;q.l=l;q.s=s;q.t=0;q.g=0;q.dr=0;q.gs=1;q.m=0;q.e=1;q.o=1;q.fi=1e-4;q.fo=2;q.rot=0;q.vr=0;q.b=0;q.gy=this.gy+.02;q.fk=0;q.len=.1;q.asp=1;q.v.set(0,0,0);return q}
  ball(o,a,b){const y=kxR(-1,1),r=Math.sqrt(1-y*y),t=kxR(0,TAU);return o.set(Math.cos(t)*r,y,Math.sin(t)*r).multiplyScalar(kxR(a,b))}
  parts(dt){const Q=this.q,C=this.IC,A=this.IA,B=this.IB,K=this.IK,T=this.IT,ca=this.cA,cb=this.cB;let n=0,live=0;
    for(let i=0;i<Q.length;i++){const q=Q[i];if(!q.on)continue;q.t+=dt;if(q.t>=q.l){q.on=0;continue}live++;if(q.t<0)continue;
      const k=q.t/q.l,p=q.p,v=q.v;let al=q.o*Math.min(1,q.t/q.fi)*(1-k**q.fo);if(q.fk)al*=.55+.45*Math.sin(q.t*q.fk+i);const E=q.e*1.8,cr=(ca.r+(cb.r-ca.r)*q.m)*E,cg=(ca.g+(cb.g-ca.g)*q.m)*E,cl=(ca.b+(cb.b-ca.b)*q.m)*E;
      if(q.k===3){ // a butterfly circles the body and climbs, wings beating about its own line of flight
        q.a+=q.wv*dt;q.rad+=q.dr*dt;p.y+=q.vy*dt;q.ph+=q.fl*dt;const c=Math.cos(q.a),s=Math.sin(q.a),sg=q.wv<0?-1:1,th=Math.sin(q.ph)*1.1+.25,ct=Math.cos(th)*q.s,st=Math.sin(th)*q.s,z=q.s;p.x=q.c.x+c*q.rad;p.z=q.c.z+s*q.rad;
        for(let w=-1;w<2;w+=2){const j=n*3,h=n*4,ax=w*c*ct,az=w*s*ct;C[j]=p.x+ax;C[j+1]=p.y+st;C[j+2]=p.z+az;A[h]=ax;A[h+1]=st;A[h+2]=az;A[h+3]=0;B[j]=-s*sg*z;B[j+1]=.35*z;B[j+2]=c*sg*z;K[h]=cr;K[h+1]=cg;K[h+2]=cl;K[h+3]=al;T[n++]=q.tile}continue}
      v.y-=q.g*dt;if(q.dr)v.multiplyScalar(Math.exp(-q.dr*dt));p.addScaledVector(v,dt);if(q.b&&p.y<q.gy){p.y=q.gy;v.y=Math.abs(v.y)>.6?-v.y*q.b:0;v.x*=.55;v.z*=.55;q.vr*=.5}
      const j=n*3,h=n*4;C[j]=p.x;C[j+1]=p.y;C[j+2]=p.z;
      if(q.k===0){A[h]=q.s*(1+(q.gs-1)*k);A[h+1]=q.rot+=q.vr*dt;A[h+2]=0;A[h+3]=1}
      else if(q.k===1){const l=q.len*(1-k*.4)/(v.length()||1);A[h]=v.x*l;A[h+1]=v.y*l;A[h+2]=v.z*l;A[h+3]=2;B[j]=q.s}
      else if(q.k===2){q.rot+=q.vr*dt;const z=q.s*q.asp,c=Math.cos(q.rot)*z,s=Math.sin(q.rot)*z,e=q.e1,x=q.ax;A[h]=e.x*c+(x.y*e.z-x.z*e.y)*s;A[h+1]=e.y*c+(x.z*e.x-x.x*e.z)*s;A[h+2]=e.z*c+(x.x*e.y-x.y*e.x)*s;A[h+3]=0;B[j]=x.x*q.s;B[j+1]=x.y*q.s;B[j+2]=x.z*q.s;al*=.3+.7*Math.abs(Math.cos(q.rot*.5))}
      else{const z=q.s*(1+(q.gs-1)*k);A[h]=z;A[h+1]=0;A[h+2]=0;A[h+3]=0;B[j]=0;B[j+1]=0;B[j+2]=z}
      K[h]=cr;K[h+1]=cg;K[h+2]=cl;K[h+3]=al;T[n++]=q.tile}
    this.bg.instanceCount=n;if(n||this.ln){const a=this.bg.attributes;a.ic.needsUpdate=a.ia.needsUpdate=a.ib.needsUpdate=a.icol.needsUpdate=a.it.needsUpdate=true}this.ln=n;return live}
  /* ---- the four calls main.js makes ---- */
  // k: knife id. pos: where the blade landed, on the chest. dir: the way the blow went. col: [main, highlight] THREE.Color, or nothing for the knife's own
  play(k,pos,dir,col){if(!KFX_LEN[k]||!Object.hasOwn(KFX_COL,k)||typeof this[k]!=='function'||!pos)return false;this.wipe();const D=KFX_COL[k];this.cA.set(D[0]);this.cB.set(D[1]);if(col){if(col[0])this.cA.copy(col[0]);if(col[1])this.cB.copy(col[1])}this.cA.multiplyScalar(KFX_G);this.cB.multiplyScalar(KFX_G);
    this.P.copy(pos);this.F.set(dir?dir.x:0,0,dir?dir.z:-1);if(this.F.lengthSq()<1e-4)this.F.set(0,0,-1);this.F.normalize();this.Rt.set(-this.F.z,0,this.F.x);
    let gy=pos.y-1.25;if(typeof cast==='function'){const d=cast(pos,_kxD,3);if(d<3)gy=pos.y-d}this.gy=gy;this.k=k;this.t=0;this.ev=0;this.acc=0;this.T=KFX_LEN[k];this.bm.visible=true;if(this[k+'0'])this[k+'0']();this.tick(0);return true}
  tick(dt){if(!this.k)return;const t=this.t+=dt;this.uT.value+=dt;this[this.k](t,dt);const n=this.parts(dt);if(t>this.T&&!n)this.wipe()}
  wipe(){for(const m of this.all)m.visible=false;for(const q of this.q)q.on=0;this.bg.instanceCount=0;this.ln=0;if(this.L)this.L.intensity=0;this.k=null}
  // shows one of everything so main.js can build the shaders before the first round. Call wipe() after the frame
  warm(){this.wipe();for(const m of this.all){m.visible=true;if(m.isInstancedMesh)m.count=1}this.bg.instanceCount=1;this.IK.fill(0,0,4)}
  get busy(){return!!this.k}
  /* ---- Monarch: wings of light open from the back, beat once, and come apart into butterflies ---- */
  mon0(){const u=this.wu;this.C.copy(this.P).addScaledVector(this.F,.2);u.uC.value.copy(this.C);u.uR.value.copy(this.Rt);u.uF.value.copy(this.F).negate();this.wing.visible=true}
  mon(t){const u=this.wu,C=this.C,P=this.P,o=kx01(t/.26),bt=kx01((t-.3)/.42),br=kx01((t-.74)/.36);
    u.uOpen.value=kxB(o);u.uFlap.value=(1-kxS(o))*1.3+Math.sin(bt*Math.PI)**1.4*1.05-Math.sin(kx01((t-.62)/.2)*Math.PI)*.12;u.uDis.value=br*1.25;u.uO.value=1+.8*Math.sin(bt*Math.PI);if(br>=1)this.wing.visible=false;
    if(this.at(0,.76)){const n=MOB?16:26;for(let i=0;i<n;i++){const top=i%3>0,sd=i&1?1:-1,q=this.sp(3,1,kxR(.65,.88),kxR(.05,.085));q.p.copy(C).addScaledVector(this.Rt,sd*(top?kxR(.25,1.05):kxR(.15,.65)));q.p.y+=top?kxR(-.05,.75):kxR(-.6,.05);q.c.copy(P);q.a=Math.atan2(q.p.z-P.z,q.p.x-P.x);q.rad=Math.hypot(q.p.x-P.x,q.p.z-P.z);q.wv=sd*kxR(1.8,4);q.dr=kxR(.1,.5);q.vy=kxR(.5,1.4);q.ph=kxR(0,6);q.fl=kxR(22,34);q.m=Math.random();q.e=1.6;q.fi=.08;q.fo=3;q.t=-kxR(0,.12)}
      for(let i=0;i<(MOB?6:14);i++){const q=this.sp(0,6,kxR(.5,.9),kxR(.015,.035));q.p.copy(C).addScaledVector(this.Rt,kxR(-1,1));q.p.y+=kxR(-.5,.7);q.v.set(kxR(-.2,.2),kxR(-.6,-.15),kxR(-.2,.2));q.fk=20;q.m=1;q.e=2}}
    this.lit(C.x,C.y+.3,C.z,5*kxS(o)*(1-br)+10*kxP(t,.76,.15),t>.76)}
  /* ---- Shardglass: crystals burst out of the floor in a ring, frost spreads, then it all shatters ---- */
  sha0(){const n=this.crN,P=this.P;for(let i=0;i<n;i++){const c=this.crS[i],a=i/n*TAU+kxR(-.2,.2),r=kxR(.42,.72),big=i%3===0;c.p.set(P.x+Math.cos(a)*r,this.gy-.04,P.z+Math.sin(a)*r);c.h=big?kxR(1,1.5):kxR(.45,.8);c.w=big?kxR(.3,.4):kxR(.18,.28);c.d=kxR(0,.2);c.q.setFromAxisAngle(_kxA.set(Math.sin(a),0,-Math.cos(a)),kxR(.12,.5)).multiply(_kxQ.setFromAxisAngle(_kxU,kxR(0,6)));c.up.set(0,1,0).applyQuaternion(c.q)}
    this.cry.count=n;this.cry.visible=true;const d=this.dec,u=this.du;d.position.set(P.x,this.gy+.02,P.z);d.scale.setScalar(3.2);d.rotation.z=kxR(0,6);u.uM.value=this.frost;u.uMode.value=0;u.uK.value=1;u.uR.value=0;d.visible=true}
  sha(t){const n=this.crN,m=this.cry,P=this.P,sh=t>=.9,u=this.du;
    if(sh)m.visible=false;else{for(let i=0;i<n;i++){const c=this.crS[i],g=kx01((t-c.d)/.16),e=kxB(g),w=c.w*(.6+.4*e)*(g>0?1:0);this.inst(m,i,c.p,c.q,w,c.h*e,w);m.instanceColor.setXYZ(i,1.5+2.5*(1-g)+.3*Math.sin(t*9+i),1,0)}m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
    u.uR.value=kxE(kx01(t/.5))*.96;u.uO.value=1-kx01((t-1.05)/.55);if(t>1.6)this.dec.visible=false;
    if(this.at(1,.03))for(let i=0;i<(MOB?6:14);i++){const c=this.crS[i%n],q=this.sp(0,0,kxR(.3,.5),kxR(.04,.09));q.p.copy(c.p);q.p.y+=.1;q.v.set(kxR(-.4,.4),kxR(.5,1.6),kxR(-.4,.4));q.dr=2;q.gs=2.6;q.o=.3;q.m=.6}
    if(this.at(0,.9)){const per=MOB?3:6;for(let i=0;i<n;i++){const c=this.crS[i];_kxA.set(c.p.x-P.x,0,c.p.z-P.z).normalize();for(let j=0;j<per;j++){const q=this.sp(2,2,kxR(.45,.72),kxR(.06,.12)*(1+c.h*.4));q.p.copy(c.p).addScaledVector(c.up,c.h*(j+Math.random())/per);q.v.copy(_kxA).multiplyScalar(kxR(.6,2.8)).add(_kxB.set(kxR(-1,1),kxR(.8,3.6),kxR(-1,1)));q.g=11;q.b=.38;q.dr=.4;q.ax.set(kxR(-1,1),kxR(-1,1),kxR(-1,1)).normalize();q.e1.crossVectors(q.ax,_kxU);if(q.e1.lengthSq()<.01)q.e1.set(1,0,0);q.e1.normalize();q.vr=kxR(8,22)*(j&1?1:-1);q.asp=kxR(.45,.8);q.m=Math.random()*.7;q.e=kxR(1.6,3);q.fo=4}}
      {const q=this.sp(4,7,.4,.3);q.p.set(P.x,this.gy+.04,P.z);q.gs=6;q.e=2;q.m=.5;q.fo=1.5}for(let i=0;i<(MOB?5:12);i++){const q=this.sp(0,6,kxR(.3,.6),kxR(.03,.07));q.p.copy(P).add(this.ball(_kxB,.2,.8));q.v.copy(_kxB).multiplyScalar(1.5);q.fk=30;q.m=1;q.e=2.5}}
    this.lit(P.x,this.gy+.7,P.z,(sh?0:3)+5*kxP(t,.02,.2)+16*kxP(t,.9,.1),sh)}
  /* ---- Wyrm: a serpent of fire winds up the body and bursts into embers at the top ---- */
  path(s,o){const W=KFX_W,a=this.ph+W.turn*TAU*s,r=lerp(W.r0,W.r1,s)+W.wob*Math.sin(s*21+this.uT.value*6);return o.set(this.P.x+Math.cos(a)*r,this.gy+W.y0+W.h*s,this.P.z+Math.sin(a)*r)}
  wyr0(){const u=this.su;u.uC.value.set(this.P.x,this.gy,this.P.z);u.uPh.value=this.ph=kxR(0,TAU);u.uDis.value=0;u.uHead.value=0;this.tube.visible=this.head.visible=true;this.head.count=1}
  wyr(t,dt){const u=this.su,W=KFX_W,hs=kxS(kx01(t/.95)),rear=kx01((t-.9)/.2),bu=kx01((t-1.12)/.3),m=this.head;u.uHead.value=hs;u.uDis.value=bu*1.15;u.uO.value=1+bu*.5;
    this.path(hs,_kxA);this.path(hs-.02,_kxB);_kxC.subVectors(_kxA,_kxB).normalize();_kxC.y+=rear*.9;_kxC.normalize();_kxQ.setFromRotationMatrix(_kxM.lookAt(_kxC,_kxO.set(0,0,0),_kxU));const sc=1.3*kx01(t/.12)*(1+.35*rear)*(1-kx01(bu*2.2));
    _kxA.addScaledVector(_kxC,.05);this.inst(m,0,_kxA,_kxQ,sc,sc,sc);m.instanceColor.setXYZ(0,1+rear*1.2+bu*5,1,0);m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;if(bu>=1)this.tube.visible=m.visible=false;
    if(t<1.1){this.acc+=dt*(MOB?22:50);while(this.acc>1){this.acc--;const s=hs-Math.random()*W.len*.8;if(s<0)continue;const q=this.sp(0,0,kxR(.25,.45),kxR(.02,.045));this.path(s,q.p);q.p.x+=kxR(-.06,.06);q.p.z+=kxR(-.06,.06);q.v.set(kxR(-.3,.3),kxR(.4,1.3),kxR(-.3,.3));q.m=Math.random();q.e=2.2;q.fo=1.5}}
    if(this.at(0,1.12)){const n=MOB?30:64;for(let i=0;i<n;i++){const st=i%3===0,q=this.sp(st?1:0,st?5:i%3===1?6:0,kxR(.35,.57),st?.016:kxR(.03,.075));this.path(Math.max(0,hs-Math.random()*W.len),q.p);_kxB.set(q.p.x-this.P.x,0,q.p.z-this.P.z).normalize();q.v.copy(_kxB).multiplyScalar(kxR(.5,3.2)).add(_kxC.set(kxR(-1,1),kxR(.5,3.6),kxR(-1,1)));q.g=-1.5;q.dr=2;q.m=Math.random();q.e=2.6;q.len=.14;q.fk=st?0:18}}
    this.lit(_kxA.x,_kxA.y,_kxA.z,(7+rear*4)*(1-bu)+12*kxP(t,1.12,.12),bu>0)}
  /* ---- Overclock: glitch squares and two scan rings climb the body, then it pops into cubes ---- */
  ovr0(){for(const m of this.rg){m.material.uniforms.uC.value.set(this.P.x,this.gy,this.P.z);m.visible=true}}
  ovr(t,dt){const P=this.P,gy=this.gy,m=this.cub;let top=0;
    for(let i=0;i<2;i++){const u=this.rg[i].material.uniforms,k=kx01((t-i*.17)/.52),y=.05+1.9*kxS(k),on=k>0&&k<1&&t<.74;u.uY0.value=y;u.uR0.value=u.uR1.value=.44+.04*Math.sin(t*30+i*2);u.uO.value=Math.min(1,k*8,(1-k)*8)*1.7;this.rg[i].visible=on;if(on)top=Math.max(top,y)}
    if(t<.72){this.acc+=dt*(MOB?60:170);while(this.acc>1){this.acc--;const bar=Math.random()<.45,a=kxR(0,TAU),r=kxR(.2,.46),q=this.sp(bar?1:0,bar||Math.random()<.5?3:4,kxR(.1,.3),bar?kxR(.012,.03):kxR(.03,.085));q.p.set(P.x+Math.cos(a)*r,gy+kxR(.05,Math.max(.3,top+.1)),P.z+Math.sin(a)*r);if(bar){q.v.copy(this.Rt).multiplyScalar(Math.random()<.5?.02:-.02);q.len=kxR(.08,.3)}q.fk=kxR(40,90);q.m=Math.random()<.25?.8:0;q.e=kxR(1.6,3);q.fo=8}}
    if(this.at(0,.74)){const n=this.cuN;for(let i=0;i<n;i++){const c=this.cuS[i],a=kxR(0,TAU),r=kxR(0,.22),cs=Math.cos(a),sn=Math.sin(a);c.p.set(P.x+cs*r,gy+kxR(.2,1.75),P.z+sn*r);c.v.set(cs*kxR(.8,2.8)+kxR(-.6,.6),kxR(.5,3.4),sn*kxR(.8,2.8)+kxR(-.6,.6));c.ax.set(kxR(-1,1),kxR(-1,1),kxR(-1,1)).normalize();c.a=kxR(0,6);c.vr=kxR(3,12);c.s=kxR(.06,.15)}m.count=n;m.visible=true;
      for(let i=0;i<(MOB?8:18);i++){const q=this.sp(0,3,kxR(.25,.45),kxR(.012,.03));q.p.copy(P);q.p.y+=kxR(-.8,.5);q.v.copy(this.ball(_kxB,3,7));q.dr=3;q.m=Math.random();q.e=2.5}
      let q=this.sp(4,7,.45,.2);q.p.set(P.x,gy+.03,P.z);q.gs=7;q.e=2.5;q.fo=1.5;q=this.sp(0,7,.3,.15);q.p.copy(P);q.gs=6;q.e=2.5;q.m=.5}
    if(t>=.74&&m.visible){const k=kx01((t-.74)/(this.T-.76)),sc=1-k*k*k,gl=1+3*Math.exp(-(t-.74)*7);for(let i=0;i<this.cuN;i++){const c=this.cuS[i],p=c.p,v=c.v,z=c.s*sc;v.y-=10*dt;p.addScaledVector(v,dt);if(p.y<gy+c.s*.5){p.y=gy+c.s*.5;v.y=Math.abs(v.y)*.4;v.x*=.6;v.z*=.6;c.vr*=.6}c.a+=c.vr*dt;this.inst(m,i,p,_kxQ.setFromAxisAngle(c.ax,c.a),z,z,z);m.instanceColor.setXYZ(i,gl,1,0)}m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;if(k>=1)m.visible=false}
    this.lit(P.x,t<.74?gy+top:P.y,P.z,(t<.74?2.5:0)+16*kxP(t,.74,.12),t>=.74)}
  /* ---- Redline: one huge thin crescent hangs along the cut, a second crosses it, both split into streaks ---- */
  red0(){const s=Math.random()<.5?1:-1,S=1.15;this.C.copy(this.P).addScaledVector(this.F,-.15);for(let i=0;i<2;i++){const d=this.rd[i],a=i?-s*kxR(.45,.8):s*kxR(.5,.75),c=Math.cos(a),n=Math.sin(a),m=d.m;d.X.copy(this.Rt).multiplyScalar(c).addScaledVector(_kxU,n);d.Y.copy(this.Rt).multiplyScalar(-n).addScaledVector(_kxU,c);if(i){d.X.negate();d.Y.negate()}
      m.quaternion.setFromRotationMatrix(_kxM.makeBasis(d.X,d.Y,_kxA.crossVectors(d.X,d.Y)));m.scale.setScalar(S);m.position.copy(this.C).addScaledVector(d.Y,-.62*S);d.u.uW.value=0;d.u.uS.value=0}}
  red(t){const C=this.C,S=1.15;for(let i=0;i<2;i++){const d=this.rd[i],t0=i*.2,u=d.u,m=d.m;m.visible=t>=t0&&t<1.02;u.uW.value=kx01((t-t0)/.09)*1.2;u.uS.value=kx01((t-.66)/.34)*1.1;u.uO.value=(1+1.5*kxP(t,t0,.08))*(1-kx01((t-.72)/.3));
      if(this.at(i,t0))for(let j=0;j<(MOB?4:9);j++){const q=this.sp(1,5,kxR(.15,.3),kxR(.01,.018));q.p.copy(C);q.v.copy(d.X).multiplyScalar(kxR(2,7)).add(this.ball(_kxB,0,1.5));q.dr=5;q.len=kxR(.06,.16);q.m=Math.random();q.e=2.6}
      if(this.at(2+i,.66+i*.03))for(let j=0;j<(MOB?12:24);j++){const x=kxR(-.94,.94),y=-.5+Math.sqrt(1.44-x*x)-Math.random()*.15*(1-x*x),rx=x/1.2,ry=(y+.5)/1.2,sg=Math.random()<.5?-1:1,sv=kxR(2,6)*sg,ov=kxR(0,1),q=this.sp(1,5,kxR(.25,.5),kxR(.012,.03));
        q.p.copy(m.position).addScaledVector(d.X,x*S).addScaledVector(d.Y,y*S);q.v.copy(d.X).multiplyScalar(ry*sv+rx*ov).addScaledVector(d.Y,-rx*sv+ry*ov);q.dr=3;q.len=kxR(.15,.45);q.m=Math.random()*.6;q.e=3}}
    this.lit(C.x,C.y,C.z,12*kxP(t,0,.1)+12*kxP(t,.2,.1)+2*(t<.7?1:0))}
  /* ---- Faultline: molten cracks race out from the feet, rock plates lift, then drop ---- */
  fau0(){const P=this.P,n=this.plN,d=this.dec,u=this.du;d.position.set(P.x,this.gy+.02,P.z);d.scale.setScalar(3.8);d.rotation.z=kxR(0,6);u.uM.value=this.crack;u.uMode.value=1;u.uK.value=1;u.uR.value=0;d.visible=true;
    for(let i=0;i<n;i++){const c=this.plS[i],a=i/n*TAU+kxR(-.25,.25),r=kxR(.45,1.3);c.p.set(P.x+Math.cos(a)*r,this.gy,P.z+Math.sin(a)*r);c.w=kxR(.17,.32);c.th=kxR(.5,.85);c.h=kxR(.28,.65);c.d=.2+r*.2+kxR(0,.08);c.td=kxR(1.02,1.14);c.yaw=kxR(0,6);c.tx=kxR(-.9,.9);c.tz=kxR(-.9,.9);c.zz=kxR(.65,1.4);c.hit=0}this.plm.count=n;this.plm.visible=true}
  fau(t,dt){const P=this.P,gy=this.gy,u=this.du,m=this.plm,R=u.uR.value=kxE(kx01(t/.42)),K=u.uK.value=1-kx01((t-1.15)/.5)*.85;u.uO.value=1-kx01((t-1.35)/.38);
    for(let i=0;i<this.plN;i++){const c=this.plS[i];let y,k;if(t<c.td){k=kxE(kx01((t-c.d)/.3));y=c.h*k+(k>=1?.02*Math.sin(t*7+i):0)}else{y=c.h-16*(t-c.td)**2;if(y<=0){y=0;if(!c.hit){c.hit=1;for(let j=0;j<(MOB?2:5);j++){const q=this.sp(0,0,kxR(.25,.5),j<2?kxR(.06,.11):kxR(.01,.02));q.p.copy(c.p);q.p.y+=.04;q.v.set(kxR(-1,1),kxR(.3,1.4),kxR(-1,1));q.dr=3;if(j<2){q.gs=2.5;q.o=.22;q.e=.6}else{q.m=Math.random();q.e=2.4}}}}k=y/c.h}
      const z=c.w*kx01((t-c.d)/.08)*(1-kx01((t-1.45)/.27)),sy=c.th;_kxA.copy(c.p);_kxA.y=gy+y+.11*sy*(.2+.8*k);this.inst(m,i,_kxA,_kxQ.setFromEuler(_kxE.set(c.tx*k,c.yaw,c.tz*k)),z,sy*(z>0?1:0),z*c.zz);m.instanceColor.setXYZ(i,(.6+1.4*k)*K,1,0)}m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
    if(t>.08&&t<1.1){this.acc+=dt*(MOB?12:30);while(this.acc>1){this.acc--;const a=kxR(0,TAU),r=Math.random()*R*1.6,q=this.sp(0,0,kxR(.4,.62),kxR(.012,.028));q.p.set(P.x+Math.cos(a)*r,gy+.03,P.z+Math.sin(a)*r);q.v.set(kxR(-.2,.2),kxR(.4,1.6),kxR(-.2,.2));q.m=Math.random();q.e=2.4}}
    if(t>this.T-.02){m.visible=this.dec.visible=false}this.lit(P.x,gy+.35,P.z,(5+2*Math.sin(t*23))*K*R*(1-kx01((t-1.35)/.3))+8*kxP(t,0,.12))}
  /* ---- Helix: two ribbons of light wind up the body and snap shut above the head ---- */
  hxSet(o){for(const m of this.hx)for(const k in o)m.material.uniforms[k].value=o[k]}
  hel0(){const H=KFX_H;this.hxSet({uTurn:H.turn,uY0:H.y0,uH:H.h,uR0:H.r0,uR1:0,uRp:4,uTa:.5});this.ph=kxR(0,TAU);for(let i=0;i<2;i++){const u=this.hx[i].material.uniforms;u.uC.value.set(this.P.x,this.gy,this.P.z);u.uPh.value=this.ph+i*Math.PI;u.uHead.value=0;this.hx[i].visible=true}}
  hel(t,dt){const H=KFX_H,P=this.P,hs=kx01(t/.8)**1.5,sn=kx01((t-.8)/.1),ty=this.gy+H.y0+H.h;for(let i=0;i<2;i++){const u=this.hx[i].material.uniforms;u.uHead.value=hs;u.uLen.value=H.len*(1-sn);u.uW.value=H.w*(1+sn*1.5);u.uO.value=1.2+sn*2;if(sn>=1)this.hx[i].visible=false}
    if(t<.8){this.acc+=dt*(MOB?18:40);while(this.acc>1){this.acc--;const a=this.ph+(Math.random()<.5?Math.PI:0)+H.turn*TAU*hs,r=H.r0*(1-hs**4),q=this.sp(0,6,kxR(.25,.4),kxR(.015,.03));q.p.set(P.x+Math.cos(a)*r,this.gy+H.y0+H.h*hs,P.z+Math.sin(a)*r);q.v.set(kxR(-.2,.2),kxR(-.3,.1),kxR(-.2,.2));q.g=.6;q.m=1;q.e=2;q.fk=24}}
    if(this.at(0,.88)){let q=this.sp(0,7,.32,.08);q.p.set(P.x,ty,P.z);q.gs=9;q.e=3;q=this.sp(0,0,.2,.1);q.p.set(P.x,ty,P.z);q.gs=2.2;q.e=3;q.m=1;
      for(let i=0;i<(MOB?14:28);i++){q=this.sp(1,5,kxR(.25,.5),kxR(.012,.024));q.p.set(P.x,ty,P.z);q.v.copy(this.ball(_kxB,2,6));q.dr=4;q.g=3;q.len=kxR(.08,.22);q.e=2.6;q.m=Math.random()}
      for(let i=0;i<(MOB?6:12);i++){q=this.sp(0,6,kxR(.35,.55),kxR(.02,.04));q.p.set(P.x,ty,P.z);q.v.copy(this.ball(_kxB,.3,1.3));q.g=1.5;q.fk=25;q.m=1;q.e=2}}
    this.lit(P.x,this.gy+H.y0+H.h*hs,P.z,5*(1-sn)+16*kxP(t,.88,.1),sn>0)}
  /* ---- the four newer knives are put together from the pieces above ---- */
  spin(q){q.ax.set(kxR(-1,1),kxR(-1,1),kxR(-1,1)).normalize();q.e1.crossVectors(q.ax,_kxU);if(q.e1.lengthSq()<.01)q.e1.set(1,0,0);q.e1.normalize();q.vr=kxR(4,12)*(Math.random()<.5?1:-1);q.asp=kxR(.55,.85)}
  /* ---- Eclipse: a ring of light closes on the chest while rays stream off it; at totality it goes out in one flash ---- */
  ecl0(){const C=this.C.copy(this.P).addScaledVector(this.F,-.12);let q=this.sp(0,7,.78,.62);q.p.copy(C);q.gs=.1;q.e=2.6;q.fo=6;q.fi=.06;q=this.sp(0,7,.78,.7);q.p.copy(C);q.gs=.1;q.e=1.2;q.m=1;q.fo=6;q.fi=.1;q=this.sp(0,0,.78,.5);q.p.copy(C);q.gs=.25;q.o=.35;q.m=1;q.fo=3}
  ecl(t,dt){const C=this.C,k=kx01(t/.78),r=.44*(1-.9*k);
    if(t<.74){this.acc+=dt*(MOB?40:95);while(this.acc>1){this.acc--;const a=kxR(0,TAU),q=this.sp(1,5,kxR(.18,.34),kxR(.008,.016));_kxA.copy(this.Rt).multiplyScalar(Math.cos(a)).addScaledVector(_kxU,Math.sin(a));q.p.copy(C).addScaledVector(_kxA,r);q.v.copy(_kxA).multiplyScalar(kxR(.6,2.4));q.dr=2.5;q.len=kxR(.06,.2);q.m=Math.random()<.3?1:0;q.e=2.4}}
    if(this.at(0,.8)){let q=this.sp(0,6,.3,.7);q.p.copy(C);q.e=3;q.gs=1.6;q.fo=1.5;q=this.sp(0,0,.22,.45);q.p.copy(C);q.e=3;q.m=.3;q=this.sp(4,7,.5,.25);q.p.set(this.P.x,this.gy+.03,this.P.z);q.gs=8;q.e=2.4;q.fo=1.5;
      for(let i=0;i<(MOB?18:40);i++){const st=i%2,q=this.sp(st?1:0,st?5:6,kxR(.3,.6),st?kxR(.01,.02):kxR(.02,.05));q.p.copy(C);q.v.copy(this.ball(_kxB,st?2.5:.6,st?7:2.2));q.dr=st?4:2;q.g=st?0:1.2;q.len=kxR(.1,.3);q.m=Math.random();q.e=2.6;q.fk=st?0:22}}
    this.lit(C.x,C.y,C.z,(t<.78?3*(1-k):0)+18*kxP(t,.8,.12),t>.8)}
  /* ---- Nebula: stars and gas turn round the body like a small galaxy, fall inwards, and go out in a ring ---- */
  neb0(){const P=this.P,sg=Math.random()<.5?1:-1,n=MOB?20:44,C=this.C.set(P.x,this.gy+1.05,P.z);
    for(let i=0;i<n;i++){const gas=i%4===0,r=kxR(.45,1.15),l=kxR(.85,1.02),q=this.sp(3,gas||i%3===0?0:6,l,gas?kxR(.1,.2):kxR(.02,.05));q.c.copy(P);q.p.set(P.x,this.gy+kxR(.25,1.8),P.z);q.a=kxR(0,TAU);q.rad=r;q.dr=-r/l*.92;q.wv=sg*kxR(3.2,6);q.vy=(C.y-q.p.y)/l*.9;q.ph=kxR(0,6);q.fl=gas?0:kxR(2,6);q.m=Math.random();q.e=gas?.9:2.4;q.o=gas?.3:1;q.fi=.15;q.fo=4;q.fk=gas?0:kxR(14,26);q.t=-kxR(0,.25)}}
  neb(t){const C=this.C,k=kx01(t/1.02);
    if(this.at(0,1.02)){let q=this.sp(0,6,.3,.55);q.p.copy(C);q.e=3;q.m=1;q.fo=1.5;q=this.sp(0,7,.5,.12);q.p.copy(C);q.gs=9;q.e=2.6;q.fo=1.6;q=this.sp(4,7,.55,.2);q.p.set(this.P.x,this.gy+.03,this.P.z);q.gs=9;q.e=1.8;q.m=1;q.fo=1.5;
      for(let i=0;i<(MOB?16:36);i++){const q=this.sp(0,i%2?6:0,kxR(.4,.75),kxR(.015,.04));q.p.copy(C);q.v.copy(this.ball(_kxB,.5,3));q.dr=2.5;q.m=Math.random();q.e=2.4;q.fk=kxR(14,30)}}
    this.lit(C.x,C.y,C.z,(t<1.02?2+5*k*k:0)+16*kxP(t,1.02,.14),t>1.02)}
  /* ---- Volt: three bolts come down on the spot, hoops of current run down the body, sparks skip over the floor ---- */
  // one bolt: a broken line of streaks from above the head to the feet, d seconds from now
  bolt(d){const P=this.P,top=this.gy+4.2,n=9;let ax=P.x+kxR(-.6,.6),ay=top,az=P.z+kxR(-.6,.6);
    for(let i=1;i<=n;i++){const k=i/n,j=(1-k)*.3,bx=lerp(ax,P.x,.3)+kxR(-j,j),by=lerp(top,this.gy+.03,k),bz=lerp(az,P.z,.3)+kxR(-j,j),q=this.sp(1,5,kxR(.11,.17),.06);
      q.p.set((ax+bx)/2,(ay+by)/2,(az+bz)/2);q.v.set(bx-ax,by-ay,bz-az);q.len=q.v.length()*.58;q.v.setLength(.02);q.e=3.2;q.m=i%3?0:1;q.fk=80;q.t=-d;ax=bx;ay=by;az=bz}}
  vol0(){const P=this.P,d=this.dec,u=this.du;for(const m of this.rg)m.material.uniforms.uC.value.set(P.x,this.gy,P.z);d.position.set(P.x,this.gy+.02,P.z);d.scale.setScalar(2.7);d.rotation.z=kxR(0,6);u.uM.value=this.crack;u.uMode.value=1;u.uK.value=1;u.uR.value=0;d.visible=true;this.bolt(0);this.bolt(.13);this.bolt(.33)}
  vol(t){const P=this.P,gy=this.gy,u=this.du;u.uR.value=kxE(kx01(t/.16));u.uK.value=1-kx01((t-.5)/.5)*.8;u.uO.value=(1+2*kxP(t,.33,.08))*(1-kx01((t-.75)/.4));if(t>1.15)this.dec.visible=false;
    for(let i=0;i<2;i++){const w=this.rg[i].material.uniforms,k=kx01((t-.05-i*.15)/.42);w.uY0.value=1.95-1.9*kxS(k);w.uR0.value=w.uR1.value=.42+.05*Math.sin(t*40+i*2);w.uO.value=Math.min(1,k*8,(1-k)*8)*1.8;this.rg[i].visible=k>0&&k<1}
    for(let i=0;i<3;i++)if(this.at(i,[0,.13,.33][i])){for(let j=0;j<(MOB?6:13);j++){const q=this.sp(1,5,kxR(.25,.5),kxR(.008,.016));q.p.set(P.x,gy+.05,P.z);q.v.set(kxR(-1,1),0,kxR(-1,1)).setLength(kxR(1.5,5));q.v.y=kxR(.5,3);q.g=10;q.b=.45;q.dr=1;q.len=kxR(.05,.14);q.m=Math.random()<.4?1:0;q.e=2.8}
      const q=this.sp(0,0,.16,.5);q.p.set(P.x,gy+.9,P.z);q.e=1.6;q.o=.5;q.m=i&1}
    this.lit(P.x,gy+1,P.z,14*kxP(t,0,.07)+12*kxP(t,.13,.07)+16*kxP(t,.33,.09),t>.33)}
  /* ---- Koi: two fish of light chase each other up round the body over spreading ripples, meet, and burst into falling scales ---- */
  koi0(){const P=this.P;this.ph=kxR(0,TAU);this.hxSet({uTurn:1.9,uY0:.45,uH:.85,uR0:.62,uR1:.08,uRp:3,uTa:.75,uLen:.34,uW:.085,uO:1.3});for(let i=0;i<2;i++){const u=this.hx[i].material.uniforms;u.uC.value.set(P.x,this.gy,P.z);u.uPh.value=this.ph+i*Math.PI;u.uHead.value=0;this.hx[i].visible=true}}
  koi(t,dt){const P=this.P,gy=this.gy,hs=kxS(kx01(t/1.0)),dv=kx01((t-1.0)/.14),ty=gy+1.3;
    for(let i=0;i<2;i++){const u=this.hx[i].material.uniforms;u.uHead.value=hs;u.uLen.value=.34*(1-dv);u.uO.value=1.3+dv*1.5;if(dv>=1)this.hx[i].visible=false}
    for(let i=0;i<3;i++)if(this.at(i,i*.3)){const q=this.sp(4,7,.8,.16);q.p.set(P.x,gy+.03,P.z);q.gs=9;q.e=1.5;q.m=i&1;q.fo=1.5}
    if(t<1){this.acc+=dt*(MOB?10:24);while(this.acc>1){this.acc--;const a=this.ph+(Math.random()<.5?Math.PI:0)+1.9*TAU*hs-kxR(.2,1.2),r=lerp(.62,.08,hs**3),q=this.sp(2,2,kxR(.5,.8),kxR(.02,.04));q.p.set(P.x+Math.cos(a)*r,gy+.45+.85*hs,P.z+Math.sin(a)*r);q.v.set(kxR(-.2,.2),kxR(0,.4),kxR(-.2,.2));this.spin(q);q.g=1.2;q.dr=1.5;q.m=Math.random()<.6?0:1;q.e=2;q.fo=3}}
    if(this.at(3,1.1)){let q=this.sp(0,6,.3,.5);q.p.set(P.x,ty,P.z);q.e=3;q.m=1;q.fo=1.5;q=this.sp(4,7,.6,.2);q.p.set(P.x,gy+.03,P.z);q.gs=10;q.e=2.2;q.fo=1.5;
      for(let i=0;i<(MOB?18:38);i++){const sc=i%3>0,q=this.sp(sc?2:0,sc?2:0,kxR(.45,.8),sc?kxR(.03,.06):kxR(.015,.035));q.p.set(P.x,ty,P.z);q.v.copy(this.ball(_kxB,.6,2.6));q.v.y=Math.abs(q.v.y)+.6;q.g=sc?5:8;q.b=.35;q.dr=sc?1.2:.5;if(sc)this.spin(q);q.m=Math.random()<.55?0:1;q.e=2.4;q.fo=3}}
    this.lit(P.x,gy+.5+.85*hs,P.z,4*(1-dv)+15*kxP(t,1.1,.12),dv>0)}
  /* ---- Twinclaw: a green ring spins up tight round the chest and snaps outward ---- */
  twi0(){const P=this.P,C=this.C.copy(P).addScaledVector(this.F,-.15);for(const m of this.rg)m.material.uniforms.uC.value.set(P.x,this.gy,P.z);const y=P.y-this.gy;this.ph=y;let q=this.sp(0,7,.27,.62);q.p.copy(C);q.gs=.42;q.e=2.4;q.fo=9;q.fi=.05;
    for(let i=0;i<(MOB?14:30);i++){const l=kxR(.2,.27),r=kxR(.45,.75),q=this.sp(3,i%3?0:6,l,kxR(.012,.03));q.c.copy(P);q.p.set(P.x,P.y+kxR(-.12,.12),P.z);q.a=i/30*TAU*3;q.rad=r;q.dr=-(r-.22)/l;q.wv=16;q.vy=0;q.fl=0;q.m=Math.random();q.e=2.6;q.fo=8}}
  twi(t){const P=this.P,C=this.C,s=.26,y=this.ph;
    // the hoop: closes in, then goes out fast and slows
    for(let i=0;i<2;i++){const w=this.rg[i].material.uniforms,t0=s+i*.12,o=kxE(kxE(kx01((t-t0)/.5))),pre=i?0:kx01(t/s);w.uY0.value=y+(i?-.35:0);w.uR0.value=w.uR1.value=t<t0?.62-.4*kxS(pre):.22+(i?1.15:1.75)*o;w.uO.value=t<t0?(i?0:pre*1.6):2.6*(1-kx01((t-t0)/.55))**1.3;this.rg[i].visible=w.uO.value>.01}
    if(this.at(0,s)){let q=this.sp(0,7,.42,.16);q.p.copy(C);q.gs=8;q.e=2.8;q.fo=1.3;q=this.sp(0,7,.5,.1);q.p.copy(C);q.gs=7;q.e=1.6;q.m=1;q.fo=1.3;q=this.sp(0,6,.2,.36);q.p.copy(C);q.e=2;q.m=.3;q.fo=1.5;q=this.sp(4,7,.55,.2);q.p.set(P.x,this.gy+.03,P.z);q.gs=9;q.e=2.2;q.fo=1.5;
      for(let i=0;i<(MOB?18:42);i++){const a=i/42*TAU+kxR(-.1,.1),q=this.sp(1,5,kxR(.25,.5),kxR(.012,.026));q.p.set(P.x+Math.cos(a)*.25,P.y+kxR(-.05,.05),P.z+Math.sin(a)*.25);const v=kxR(3,7.5);q.v.set(Math.cos(a)*v-Math.sin(a)*2.5,kxR(-.5,1.1),Math.sin(a)*v+Math.cos(a)*2.5);q.dr=4;q.g=2;q.len=kxR(.1,.28);q.m=Math.random()*.8;q.e=2.8}}
    if(this.at(1,s+.12))for(let i=0;i<(MOB?8:18);i++){const a=kxR(0,TAU),q=this.sp(0,i%2?6:0,kxR(.35,.65),kxR(.014,.034));q.p.set(P.x+Math.cos(a)*.8,P.y+kxR(-.4,.3),P.z+Math.sin(a)*.8);q.v.set(Math.cos(a)*.8,kxR(-.2,.6),Math.sin(a)*.8);q.dr=1.5;q.g=1.6;q.m=Math.random();q.e=2.2;q.fk=20}
    this.lit(P.x,P.y,P.z,4*kx01(t/s)*(t<s?1:0)+9*kxP(t,s,.13),t>s)}
}
/* ---------- the premium knives' own sounds ---------- */
// SFX.lux(knife, what, at): what is 'draw' (pulled out), 'slash' (a swing), 'open' (the flourish when you look at it) or 'kill' (timed to the effect above, call both together).
// at: a place in the world when it is the opponent's knife. Made from tones and noise with the engine in audio.js, quiet enough to sit under the recorded knife sounds, and never the same twice.
(()=>{const A=SFX,R=Math.random,jit=c=>2**((R()-.5)*c/6),pk=(k,n)=>{let i=Math.floor(R()*n);if(i===A.last['lx'+k])i=(i+1)%n;A.last['lx'+k]=i;return i};
  // a tone that swells in instead of clicking, then dies away
  const tn=(d,t,len,type,f0,f1,v,att=.004)=>{const c=A.c,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(att,len*.5));g.gain.exponentialRampToValueAtTime(.0005,t+len);o.connect(g).connect(d);o.start(t);o.stop(t+len+.03)};
  // a growl: three saws beating against each other through a filter that opens
  const gr=(d,t,len,f0,f1,v,cut)=>{const c=A.c,f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.Q.value=2;f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(cut*2.2,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+len*.6);g.gain.exponentialRampToValueAtTime(.0005,t+len);f.connect(g).connect(d);for(const m of[1,1.037,.5]){const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0*m,t);o.frequency.exponentialRampToValueAtTime(f1*m,t+len);o.connect(f);o.start(t);o.stop(t+len+.03)}};
  const chime=(d,t,f,v=1,len=.7)=>{tn(d,t,len,'sine',f,f*.998,.16*v);tn(d,t,len*.5,'sine',f*2.01,f*2,.055*v);tn(d,t,len*.25,'sine',f*3.02,f*3,.025*v)},
    flut=(d,t,n,v=1)=>{for(let i=0;i<n;i++)A.air(d,t+i*.046+R()*.008,.05,2500,5200*jit(2),3000,.1*v*(1-i/n*.6),2)},
    ice=(d,t,v=1)=>{const j=jit(2);A.noise(d,t,.012,'highpass',5000,3000,.7,.5*v);A.noise(d,t+.008,.05,'bandpass',3400*j,1800,2.5,.32*v);A.noise(d,t+.02+R()*.03,.008,'highpass',6500,4000,.7,.3*v)},
    ping=(d,t,f,v=1,len=.5)=>{tn(d,t,len,'sine',f,f*.999,.13*v,.002);tn(d,t,len*.45,'sine',f*2.76,f*2.75,.04*v,.002);tn(d,t,len*.2,'sine',f*5.4,f*5.38,.015*v,.002)},
    whoosh=(d,t,len,v=1)=>{const j=jit(3);A.air(d,t,len,180*j,900*j,260,.5*v,.8);A.air(d,t+len*.1,len*.8,1200,3800*j,1500,.1*v,1.5)},
    blip=(d,t,f,v=1,len=.035)=>{tn(d,t,len,'square',f,f,.035*v,.002);tn(d,t,len*1.6,'sine',f,f,.07*v,.002)},thump=(d,t,v=1,len=.16)=>tn(d,t,len,'sine',100,36,.5*v,.006),
    sing=(d,t,f,v=1,len=.6)=>{tn(d,t,len,'sine',f,f*.999,.09*v,.012);tn(d,t,len,'sine',f*1.004,f*1.003,.07*v,.012);tn(d,t,len*.5,'sine',f*2.41,f*2.4,.02*v,.01)},shing=(d,t,v=1)=>A.air(d,t,.15,3500,9000*jit(2),6000,.16*v,4),
    rock=(d,t,v=1)=>{const j=jit(3);A.noise(d,t,.03,'lowpass',2600,500,.9,.5*v);A.noise(d,t+.01,.09,'bandpass',750*j,300,1.6,.4*v);for(let i=0;i<3;i++)A.noise(d,t+R()*.07,.012,'bandpass',1800+R()*1500,1200,3,.22*v)},
    rumble=(d,t,len,v=1)=>{A.noise(d,t,len,'lowpass',170,60,.9,.6*v);tn(d,t,len,'sine',54,38,.32*v,.05)},
    whirl=(d,t,len,f0,f1,v=1)=>{tn(d,t,len,'sine',f0,f1,.1*v,len*.6);tn(d,t,len,'sine',f0*1.5,f1*1.5,.06*v,len*.7);tn(d,t,len,'triangle',f0*2.02,f1*2.02,.02*v,len*.8);A.air(d,t,len,500,1800,4200,.12*v,2.2)},
    snap=(d,t,v=1)=>{A.noise(d,t,.015,'highpass',4000,2500,.7,.3*v);tn(d,t,.4,'sine',2637,2630,.1*v,.002);tn(d,t,.25,'sine',3951,3940,.05*v,.002)},
    zap=(d,t,v=1)=>{const j=jit(3);A.noise(d,t,.02,'highpass',5000,3000,.7,.55*v);A.noise(d,t+.012,.11,'bandpass',2400*j,5200,3,.3*v);tn(d,t,.09,'sawtooth',1900*j,140,.05*v,.002)},
    drop=(d,t,f,v=1)=>{tn(d,t,.13,'sine',f*.7,f*1.5,.14*v,.004);tn(d,t+.02,.3,'sine',f*1.5,f*1.48,.05*v,.01)};
  const LV={mon:1,sha:.9,wyr:.9,ovr:1.1,red:1.6,fau:1,hel:1.3,ecl:1.2,neb:1,vol:1,koi:1.1,twi:1.1,iq:.42,bh:.42,fd:.34,rs:.34},MON=[1318.5,1568,1760,1975.5,2349.3,2637],SHA=[2093,2349.3,2793.8,3136],OVR=[1760,2093,2637,3136,3520],RED=[2217.5,2489,2793.8,3322.4];
  const L={
    // Monarch: airy glass chimes and a soft flutter of wings
    mon:{draw(d,t){flut(d,t,3);chime(d,t+.03,MON[1],.8,.5);chime(d,t+.11,MON[4],.8,.6)},slash(d,t){chime(d,t+.02,MON[pk('mon',6)]*jit(.3),.8,.45);A.air(d,t,.16,3000,7000*jit(2),4000,.12,2)},
      open(d,t){[0,2,3,5].forEach((n,i)=>chime(d,t+i*.07,MON[n],.75,.7));flut(d,t+.05,5)},
      kill(d,t){[[0,0],[3,.09],[1,.2],[4,.32],[5,.46]].forEach(([n,w])=>chime(d,t+w,MON[n],.9,.9));flut(d,t+.28,4,.8);for(let i=0;i<7;i++)chime(d,t+.76+i*.035+R()*.02,MON[pk('monk',6)]*2,.3,.4);flut(d,t+.8,11)}},
    // Shardglass: ice cracking, then a crystal ping
    sha:{draw(d,t){ice(d,t,.7);ping(d,t+.04,SHA[1],.8,.4)},slash(d,t){ice(d,t,.8);ping(d,t+.03,SHA[pk('sha',4)]*jit(.3),.8,.28)},open(d,t){ice(d,t,.7);ice(d,t+.13,.5);ping(d,t+.05,SHA[0],.8);ping(d,t+.2,SHA[3],.8,.6)},
      kill(d,t){ice(d,t,1.2);ping(d,t+.05,1568,.9,.7);[.12,.22,.31].forEach((w,i)=>ice(d,t+w,.5+i*.1));ping(d,t+.3,SHA[1],.6,.5);A.noise(d,t+.9,.28,'highpass',5200,2600,.7,.4);tn(d,t+.9,.2,'sine',180,60,.2,.004);for(let i=0;i<10;i++)ping(d,t+.9+R()*.26,3000+R()*4200,.32,.22)}},
    // Wyrm: a low growl and a rush of fire
    wyr:{draw(d,t){whoosh(d,t,.3,.8);gr(d,t,.28,62,84,.16,260)},slash(d,t){whoosh(d,t,.22);gr(d,t,.17,70*jit(3),92,.14,300)},open(d,t){gr(d,t,.7,55,96,.2,240);whoosh(d,t+.1,.6,.9)},
      kill(d,t){gr(d,t,1.12,50,118,.3,200);whoosh(d,t+.1,1,.9);A.noise(d,t+1.12,.42,'lowpass',1900,150,.7,.8);tn(d,t+1.12,.3,'sine',95,40,.45,.006);for(let i=0;i<9;i++)A.noise(d,t+1.14+R()*.45,.01,'bandpass',2200+R()*3000,1500,3,.2)}},
    // Overclock: tight digital blips over a thump you feel
    ovr:{draw(d,t){[0,2,4].forEach((n,i)=>blip(d,t+i*.04,OVR[n]));thump(d,t+.1,.4)},slash(d,t){const a=pk('ovr',5);blip(d,t,OVR[a]*jit(.2));blip(d,t+.035,OVR[(a+2)%5]);thump(d,t+.01,.45,.1);A.noise(d,t,.03,'bandpass',6000,6000,8,.1)},
      open(d,t){[0,3,1,4,2,4].forEach((n,i)=>blip(d,t+i*.05,OVR[n],1.8))},
      kill(d,t){let w=0;for(let i=0;i<11;i++){blip(d,t+w,OVR[i%5]*(i>4?2:1)*(i>9?2:1),.8);w+=.11-i*.007}thump(d,t+.74,1.1,.32);A.noise(d,t+.74,.05,'highpass',3000,2000,.7,.35);tn(d,t+.74,.13,'square',3520,440,.04,.002);for(let i=0;i<4;i++)blip(d,t+.8+i*.06,OVR[4-i],.35)}},
    // Redline: one clean note off the edge of the blade
    red:{draw(d,t){shing(d,t);sing(d,t+.03,RED[0],.9,.5)},slash(d,t){shing(d,t,.9);sing(d,t+.02,RED[pk('red',4)]*jit(.25),.8,.3)},open(d,t){shing(d,t);sing(d,t+.03,RED[0],.9,.8);sing(d,t+.15,RED[3],.8,.9)},
      kill(d,t){shing(d,t,1.2);sing(d,t+.02,RED[0],1,.85);shing(d,t+.2,1.2);sing(d,t+.22,RED[3],1,.8);A.air(d,t+.66,.26,5000,11000,7000,.1,3);sing(d,t+.68,RED[0]*2,.35,.35)}},
    // Faultline: rock splitting and the ground rumbling under it
    fau:{draw(d,t){rock(d,t,.6);rumble(d,t,.25,.6)},slash(d,t){rock(d,t,.8);rumble(d,t,.16,.6)},open(d,t){rock(d,t,.7);rock(d,t+.15,.5);rumble(d,t,.6,.8)},
      kill(d,t){rock(d,t,1.2);[.1,.2,.31].forEach(w=>rock(d,t+w,.5));rumble(d,t,1.15,1.1);tn(d,t+1.16,.24,'sine',72,34,.5,.005);A.noise(d,t+1.16,.16,'lowpass',900,120,.8,.6);rock(d,t+1.18,.5)}},
    // Helix: a whirl that climbs and clicks shut
    hel:{draw(d,t){whirl(d,t,.22,400,1000,.9);snap(d,t+.22,.5)},slash(d,t){const j=jit(2);whirl(d,t,.17,500*j,1300*j)},open(d,t){whirl(d,t,.5,330,1320);snap(d,t+.5,.8)},
      kill(d,t){whirl(d,t,.84,262,1568,1.2);whirl(d,t+.3,.54,523,2093,.5);snap(d,t+.86,1.2);for(let i=0;i<5;i++)ping(d,t+.95+i*.07,2637*jit(1)*(1+i*.12),.25,.25)}},
    // Eclipse: a low hum that falls, then one dark bell
    ecl:{draw(d,t){rumble(d,t,.3,.5);sing(d,t+.04,RED[0]/4,1,.6)},slash(d,t){shing(d,t,.7);sing(d,t+.02,RED[pk('ecl',4)]/4*jit(.25),.9,.35)},open(d,t){rumble(d,t,.5,.6);sing(d,t+.05,RED[0]/4,1,.9);sing(d,t+.2,RED[2]/4,.8,.9)},
      kill(d,t){whirl(d,t,.8,440,110,.9);rumble(d,t,.8,.9);thump(d,t+.8,1.1,.3);sing(d,t+.8,RED[0]/2,1,.8);shing(d,t+.8,1)}},
    // Nebula: slow glass tones that drift apart
    neb:{draw(d,t){chime(d,t,MON[0]/2,.8,.7);chime(d,t+.09,MON[3]/2,.7,.8)},slash(d,t){chime(d,t+.01,MON[pk('neb',6)]/2*jit(.3),.8,.5);A.air(d,t,.2,900,2600*jit(2),1800,.12,1.5)},open(d,t){[0,2,4,5].forEach((n,i)=>chime(d,t+i*.11,MON[n]/2,.7,.9))},
      kill(d,t){whirl(d,t,1.02,196,784,1);[[0,0],[2,.25],[4,.5],[5,.75]].forEach(([n,w])=>chime(d,t+w,MON[n]/2,.6,.8));snap(d,t+1.02,.9);for(let i=0;i<6;i++)ping(d,t+1.06+R()*.3,2000+R()*3000,.25,.3)}},
    // Volt: a crack and a fizz
    vol:{draw(d,t){zap(d,t,.8);blip(d,t+.05,OVR[3],.8)},slash(d,t){zap(d,t,.9)},open(d,t){zap(d,t,.7);zap(d,t+.12,.5);blip(d,t+.05,OVR[4])},
      kill(d,t){[0,.13,.33].forEach((w,i)=>{zap(d,t+w,1.2+i*.2);thump(d,t+w,.6+i*.25,.18)});A.noise(d,t+.36,.5,'highpass',4200,2400,.7,.3)}},
    // Koi: drops into still water
    koi:{draw(d,t){drop(d,t,880);drop(d,t+.09,1320,.8)},slash(d,t){drop(d,t,[880,988,1175,1320][pk('koi',4)]*jit(.3));A.air(d,t,.16,1500,4200*jit(2),2500,.1,2)},open(d,t){[880,1175,1320,1760].forEach((f,i)=>drop(d,t+i*.09,f,.8))},
      kill(d,t){[0,.3,.6].forEach((w,i)=>drop(d,t+w,[660,880,1100][i],1));whirl(d,t+.2,.85,330,880,.6);A.noise(d,t+1.1,.3,'bandpass',2600,900,.9,.5);thump(d,t+1.1,.7,.2);for(let i=0;i<6;i++)drop(d,t+1.12+R()*.3,1500+R()*1800,.4)}},
    // Twinclaw: a ring spun up on the finger, and a bright double click
    twi:{draw(d,t){whirl(d,t,.3,700,1250,.7);snap(d,t+.68,.5)},slash(d,t){shing(d,t,.8);shing(d,t+.045,.7);sing(d,t+.02,RED[pk('twi',4)]/2*jit(.25),.8,.28)},open(d,t){whirl(d,t,.4,600,1500,.8);snap(d,t+.4,.6)},
      kill(d,t){whirl(d,t,.27,520,2090,1.3);snap(d,t+.26,1.3);snap(d,t+.33,.7);thump(d,t+.26,1,.2);sing(d,t+.27,RED[0]/2,1.1,.8);shing(d,t+.27,1.2);A.air(d,t+.26,.4,5200,1200,600,.3,1.2);for(let i=0;i<5;i++)ping(d,t+.36+i*.06,2637*(1+i*.12)*jit(.5),.22,.25)}}};
  // the fan-made gun skins: a quiet layer under the recorded shot, never instead of it
  L.iq={shot(d,t){zap(d,t,.7);chime(d,t+.05,MON[pk('iq',6)],.7,.5)},open(d,t){[1,3,5].forEach((n,i)=>chime(d,t+i*.08,MON[n],.9,.6));zap(d,t+.02,.3)}};
  L.bh={shot(d,t){gr(d,t+.02,.42,58*jit(2),40,.3,240);thump(d,t,.5,.2)},open(d,t){gr(d,t,.55,52,74,.34,230)}};
  L.fd={shot(d,t){whoosh(d,t,.12,.55)},open(d,t){gr(d,t,.5,55,90,.3,240);whoosh(d,t+.05,.5,1)}};
  L.rs={shot(d,t){shing(d,t,.5)},open(d,t){shing(d,t);sing(d,t+.03,RED[0],.9,.6)}};
  SFX.lux=function(k,what,at){if(!A.c||!L[k]||!L[k][what])return;try{const d=A.dst(at,.16,2.5);d.gain.value=(at?1.1:.7)*(LV[k]||1);L[k][what](d,A.t)}catch(e){}}})();
