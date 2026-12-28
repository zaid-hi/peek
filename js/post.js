// The picture after it is drawn: glow around bright things, film-like contrast, a little sharpening and a soft dark edge.
// Scene and hands go into one high-range image first, so flashes can be brighter than white.
const VS_FULL='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
class Post{
  constructor(R){this.R=R;this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc=new THREE.Scene();this.sc.add(this.q);
    const M=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS_FULL,fragmentShader:'varying vec2 u;'+f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false}),T=()=>({value:null}),px=()=>({value:new THREE.Vector2()});
    this.br=M('uniform sampler2D t;uniform vec2 p;uniform float e;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=min(texture2D(t,u+p*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb*e,vec3(24.));float l=max(s.r,max(s.g,s.b));c+=s*max(0.,l-1.15)/(l+.001)/(1.+l*.12);}gl_FragColor=vec4(c*.25,1.);}',{t:T(),p:px(),e:{value:1}});
    this.dn=M('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u-vec2(p.x,-p.y)).rgb;gl_FragColor=vec4(c*.125,1.);}',{t:T(),p:px()});
    this.up=M('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u+vec2(-p.x*2.,0.)).rgb+texture2D(t,u+vec2(p.x*2.,0.)).rgb+texture2D(t,u+vec2(0.,p.y*2.)).rgb+texture2D(t,u-vec2(0.,p.y*2.)).rgb;c+=(texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u-vec2(p.x,-p.y)).rgb)*2.;gl_FragColor=vec4(c/12.,1.);}',{t:T(),p:px()});this.up.blending=THREE.AdditiveBlending;this.up.transparent=true;
    this.fin=M(`uniform sampler2D t,b;uniform vec2 p;uniform float e,k,sh,v,n;
      vec3 aces(vec3 c){c*=e/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,d=c*(.983729*c+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/d),0.,1.);}
      float lu(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
      void main(){vec3 c=texture2D(t,u).rgb;
        if(sh>0.){float m=lu(c),s=(lu(texture2D(t,u+vec2(p.x,0.)).rgb)+lu(texture2D(t,u-vec2(p.x,0.)).rgb)+lu(texture2D(t,u+vec2(0.,p.y)).rgb)+lu(texture2D(t,u-vec2(0.,p.y)).rgb))*.25;c*=clamp(1.+sh*(m-s)/(max(m,s)+.02),.7,1.35);}
        c+=texture2D(b,u).rgb*k/max(e,.01);c=aces(c);
        float l=lu(c);c=mix(vec3(l),c,1.09);c=mix(c,c*c*(3.-2.*c),.12);c+=(vec3(.99,1.,1.02)-1.)*(1.-l)*.5;
        vec2 d=(u-.5)*vec2(1.05,.95);c*=1.-v*smoothstep(.16,.62,dot(d,d)*1.35);
        c=mix(c*12.92,1.055*pow(max(c,0.),vec3(.41666))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+n)*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`,{t:T(),b:T(),p:px(),e:{value:1},k:{value:.11},sh:{value:.35},v:{value:.2},n:{value:0}});
    this.on=true}
  size(w,h,q){for(const r of[this.rt,...(this.b||[])])r&&r.dispose();const o={type:THREE.HalfFloatType,depthBuffer:false},mk=(d)=>new THREE.WebGLRenderTarget(Math.max(2,w>>d),Math.max(2,h>>d),o);this.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:q?4:2});this.b=[2,3,4,5].map(mk);this.q0=q;this.fin.uniforms.k.value=q?.11:0;this.fin.uniforms.sh.value=q?.32:.5}
  pass(m,s,to,sx=1){const U=m.uniforms;U.t.value=s.texture;U.p.value.set(sx/s.width,sx/s.height);this.q.material=m;this.R.setRenderTarget(to);this.R.render(this.sc,this.cam)}
  begin(){this.R.setRenderTarget(this.rt);this.R.clear()}
  end(exp){const B=this.b;this.br.uniforms.e.value=this.fin.uniforms.e.value=exp;
    if(this.q0){this.pass(this.br,this.rt,B[0]);for(let i=0;i<3;i++)this.pass(this.dn,B[i],B[i+1]);for(let i=3;i>0;i--)this.pass(this.up,B[i],B[i-1])}
    this.fin.uniforms.b.value=B[0].texture;this.fin.uniforms.n.value=(this.fin.uniforms.n.value+.37)%7;this.pass(this.fin,this.rt,null)}
}
// specks of dust hanging in the sunlight around you
class Motes{
  constructor(sc){const n=170,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=Math.random();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));this.u={f:{value:0},t:{value:0},c:{value:new V3()},s:{value:1},k:{value:new THREE.Color('#fff')}};
    this.m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'uniform float t,s,f;uniform vec3 c;varying float a;void main(){vec3 b=vec3(9.,4.,9.),p=position*b+vec3(sin(t*.21+position.y*9.)*.4+t*.08,sin(t*.16+position.x*12.)*.25,cos(t*.18+position.z*9.)*.4);p.y-=f*t*(.7+.5*position.x);p=mod(p-c,b)-b*.5+c;p.y=f>0.?p.y:clamp(p.y,.05,5.);vec4 v=modelViewMatrix*vec4(p,1.);float d=-v.z;a=smoothstep(.5,1.4,d)*(1.-smoothstep(2.8,4.4,d))*(f>0.?1.:.5+.5*sin(t*1.3+position.x*40.));gl_PointSize=s*(1.+position.y*1.5)*(1.+f*2.)/max(d,.3);gl_Position=projectionMatrix*v;}',fragmentShader:'uniform vec3 k;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(k*.2*a*smoothstep(.5,.05,d),1.);}'}));this.m.frustumCulled=false;sc.add(this.m)}
  tick(dt,p,h){this.u.t.value+=dt;this.u.c.value.copy(p);this.u.s.value=h*.0036}
}
