// The trail a knife leaves on a slash: the player's own pick in the loadout, for every knife. 0 the knife's own, 1 clean, 2 smoke, 3 sparks, 4 flame, 5 none.
// The opponent's trail is drawn too. Its style comes in the finish number of the state (see finBits in main.js); a page that doesn't say shows none, as before.
const TRL={N:['own','clean','smoke','sparks','flame','none'],
 // two colours for each finish of a plain knife. Light-effect knives use their effect colour
 C:[['#7fb0ff','#ffffff'],['#ff3a8a','#ffb030'],['#2b4dff','#ff4a9a'],['#e8780f','#ffd060'],['#ff3a20','#ffc21a'],['#0fbf55','#b0ffca'],['#e00a24','#ff9a8a'],['#ff5a00','#ffd060'],['#12c090','#9a60ff'],['#ff9fd2','#dff0ff'],['#ff2a6a','#ffd21f']].map(c=>c.map(x=>new THREE.Color(x))),
 hot:['#ff5208','#ffd884'].map(x=>new THREE.Color(x)),
 // how far apart the samples lie, how long it hangs after the swing
 T:{0:[.0046,.12],1:[.0052,.13],2:[.0072,.22],3:[.0058,.15],4:[.0064,.18]},
 style(){const s=+S.ktr|0;return s>0&&s<6?s:0},
 paint(u,fin,st){const c=(st===3||st===4)&&!fin?this.hot:this.C[fin]||this.C[0];LUXU[u].a.value.copy(c[0]);LUXU[u].b.value.copy(c[1])},
 m:{},
 mat(u){return this.m[u]||(this.m[u]=new THREE.ShaderMaterial({uniforms:{a:LUXU[u].a,b:LUXU[u].b,t:LUXT,n:NOISE,k:{value:1},f:{value:1}},transparent:true,depthWrite:false,side:2,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:'attribute float ln;varying float w;varying vec2 u;void main(){u=uv;w=ln;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  // x runs from the blade back along the trail, y from the guard to the tip. Alpha hides what is behind (smoke), the rest only adds light
  fragmentShader:`uniform sampler2D n;uniform vec3 a,b;uniform float t,k,f;varying vec2 u;varying float w;
float h1(float x){return fract(sin(x*78.233)*43758.5453);}
void main(){float x=clamp(u.x,0.,1.),y=clamp(u.y,0.,1.),g=pow(1.-x,1.4),al=0.,ff=smoothstep(0.,k>1.5&&k<3.5?.34:.16,w);vec3 c;
 if(k<1.5){c=b*smoothstep(.93,.985,y)*2.6*g+a*(pow(y,3.)*1.25+smoothstep(.03,0.,abs(y-.74-.10*x))*1.2+smoothstep(.02,0.,abs(y-.52-.2*x))*.6)*g;}
 else if(k<2.5){float p=texture2D(n,vec2(x*.55-t*.10,y*.45+t*.03)).r,q=texture2D(n,vec2(x*1.5-t*.22,y*1.2+.3)).r,r=p*.65+q*.35,e=smoothstep(.0,.22,y)*smoothstep(1.02,.80,y+(q-.5)*.3);
  float d=smoothstep(.28,.62,r+.22*(1.-x)-(1.-f)*.35)*e*smoothstep(1.,.55,x);c=mix(mix(vec3(.05),a,.30),mix(vec3(.55),b,.35),smoothstep(.35,.68,r+y*.12))*d*.8;al=d*.72;c+=a*smoothstep(.10,.0,x)*y*.5;}
 else if(k<3.5){float s=0.;for(int i=0;i<3;i++){float N=15.+float(i)*11.,r=floor(y*N+x*(float(i)-1.)*2.5),h=h1(r+float(i)*17.),q=fract(x*(1.3+h*1.8)+h*9.-t*(1.5+h*2.)),v=abs(fract(y*N+x*(float(i)-1.)*2.5)-.5);
   s+=smoothstep(.42,.05,v)*smoothstep(.0,.05,q)*smoothstep(.10+h*.28,.04,q)*step(.30,h);}
  c=(mix(a,b,.55)*s*3.6+a*pow(y,2.)*.45+b*smoothstep(.95,1.,y)*1.5)*(.35+.65*y)*g;}
 else{float p=texture2D(n,vec2(x*.8-t*1.4,y*.7)).r,q=texture2D(n,vec2(x*1.9-t*2.3,y*1.7+.4)).r,h=p*.62+q*.38+y*.34-x*.72-(1.-f)*.25;
  c=mix(a*1.15,b*1.9,smoothstep(.45,.85,h))*smoothstep(.24,.52,h)*(.3+y)*1.35+b*smoothstep(.9,1.,y)*g*g;}
 // holds its colour in front of a sunlit wall as well
 c*=1.35;al=max(al,min(.8,max(c.r,max(c.g,c.b))*.55));gl_FragColor=vec4(c,al)*f*ff;}`}))},
 // ---- your own hand. Returns the style in use for this frame
 begin(V){const L=LUX[V.name],s=V.name==='mol'?0:this.style(),T=V.tr;if(!s||s===5){T.material=L?LX.tm:LX.tm0;if(s===5)T.visible=false;if(!L&&LX.pm.visible){LX.pm.visible=false;for(const q of LX.q)q.t=9}return s}
  if(!L)this.paint('me',+S.kfin,s);T.material=this.mat('me');T.material.uniforms.k.value=s;return s},
 // loose sparks and tongues of fire off the edge. A: the trail's points
 em:0,
 bits(V,s,dt,cut){const L=LUX[V.name];if(cut&&s>2){const A=V.tr.geometry.attributes.position.array,R=Math.random;this.em+=(s===3?230:120)*(MOB?.5:1)*dt;while(this.em>=1){this.em--;const i=Math.floor(R()*4)*6,y=.35+.65*Math.sqrt(R());_la.set(lerp(A[i],A[i+3],y),lerp(A[i+1],A[i+4],y),lerp(A[i+2],A[i+5],y));
    _lb.set(A[3]-A[15],A[4]-A[16],A[5]-A[17]).multiplyScalar(s===3?9:3);_lb.x+=(R()-.5)*.5;_lb.y+=(R()-.3)*.5;_lb.z+=(R()-.5)*.5;LX.spawn(_la,_lb,s===3?{s:.003+R()*.0055,l:.22+R()*.4,g:1.5}:{k:3,s:.012+R()*.014,l:.16+R()*.2,g:-.4,gr:1.5})}}else this.em=0;
  if(!L){LX.pm.visible=true;LX.sim(dt)}},
 // ---- the opponent: where the blade was over the last moments, in the world
 foe:null,h:[],
 mesh(){if(this.foe)return this.foe;const N=this.fn=26,g=new THREE.BufferGeometry(),id=[],uv=new Float32Array(N*4);for(let i=0;i<N;i++)for(let j=0;j<2;j++){uv[(i*2+j)*2]=i/(N-1);uv[(i*2+j)*2+1]=j}for(let i=0;i<N-1;i++)id.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('ln',new THREE.BufferAttribute(new Float32Array(N*2),1).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(id);
  const m=this.foe=new THREE.Mesh(g,this.mat('foe'));m.frustumCulled=false;m.visible=false;W.scene.add(m);
  // the light-effect knives' own trails, in the opponent's colours
  this.own=new THREE.ShaderMaterial({uniforms:{...LX.tm.uniforms,a:LUXU.foe.a,b:LUXU.foe.b,k:{value:0},f:{value:1}},transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,vertexShader:LX.tm.vertexShader,fragmentShader:LX.tm.fragmentShader});return m},
 off(){if(this.foe)this.foe.visible=false;this.h.length=0},
 follow(s,a){const st=a.ktr??-1,k=a.kk||'fly';if(st<0||st===5||a.kn!==1||!s.gm||!CLIPS[k]||s.slT>.9)return this.off();
  const m=this.mesh(),H=this.h,t=s.slT;if(H.length&&t<H[H.length-1].t)H.length=0;const G=k==='dua'&&s.sl===1&&s.gl||s.gm,U=G.userData,q=H.length>40?H.shift():{b:new V3(),e:new V3()};q.t=t;G.updateWorldMatrix(true,true);U.at.localToWorld(q.b.set(0,U.base[1],-U.base[0]));U.at.localToWorld(q.e.set(0,U.tip[1],-U.tip[0]));H.push(q);
  const end=(s.sl>2?.55:.36)*.56,[dt,fd]=this.T[st],fade=1-clamp((t-end)/fd,0,1),lead=Math.min(t,end);m.visible=H.length>2&&fade>0;if(!m.visible)return;
  const L=LUX[k];if(!st&&L){m.material=this.own;this.own.uniforms.k.value=k==='mon'?0:LUXR[k][4];this.own.uniforms.f.value=fade}else{const M=m.material=this.mat('foe');if(!L)this.paint('foe',st?FINU.kfoe.value:0,st);M.uniforms.k.value=st||1;M.uniforms.f.value=fade*(st===2?.6:st?1:.35)/* never enough smoke to hide behind */}
  const P=m.geometry.attributes.position,A=P.array,W2=m.geometry.attributes.ln.array,N=this.fn,sp=Math.min(dt*30/N,(lead-H[0].t)/(N-1));let j=H.length-1;
  for(let i=0;i<N;i++){const z=lead-i*sp;while(j>0&&H[j-1].t>=z)j--;const y=H[j],x=H[Math.max(0,j-1)],r=y.t>x.t?clamp((z-x.t)/(y.t-x.t),0,1):1,o=i*6;A[o]=lerp(x.b.x,y.b.x,r);A[o+1]=lerp(x.b.y,y.b.y,r);A[o+2]=lerp(x.b.z,y.b.z,r);A[o+3]=lerp(x.e.x,y.e.x,r);A[o+4]=lerp(x.e.y,y.e.y,r);A[o+5]=lerp(x.e.z,y.e.z,r)}
  let d=0;for(let i=N-1;i>=0;i--){const e=i*6+3;if(i<N-1)d+=Math.hypot(A[e]-A[e+6],A[e+1]-A[e+7],A[e+2]-A[e+8]);W2[i*2]=W2[i*2+1]=d}P.needsUpdate=true;m.geometry.attributes.ln.needsUpdate=true}};
{const P=Soldier.prototype,wk=P.walk,di=P.die,rv=P.revive;P.walk=function(a,dt){const r=wk.call(this,a,dt);if(this===foeS)TRL.follow(this,a);return r};P.die=function(...a){if(this===foeS)TRL.off();return di.apply(this,a)};P.revive=function(){if(this===foeS)TRL.off();return rv.call(this)};
 // drawn once behind the loading screen, so the first slash doesn't stutter
 const w=LX.warm,h=LX.hide;LX.warm=function(V){w.call(this,V);const m=TRL.mesh();m.visible=true;TRL.x=new THREE.Mesh(V.tr.geometry,TRL.mat('me'));TRL.x.frustumCulled=false;V.root.add(TRL.x)};LX.hide=function(){if(TRL.x){TRL.x.removeFromParent();TRL.x=null;TRL.off()}return h.call(this)}}
