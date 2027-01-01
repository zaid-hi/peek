// A clip inside a link. A round is a few kilobytes of numbers, so the link itself carries all of it: nothing is uploaded and nothing is stored anywhere.
// What comes out of a link may have been written by anybody, so unpack() takes only known names, limited sizes and plain values.
// Old links must keep working: only add to the END of NAMES, WORDS and GKEY (gadget.js), and give a changed layout a new VER (unpack then has to know both).
const CLIP=(()=>{
const VER=1,CAM=7,ACT=19,W1=CAM+ACT*4,HZ=40,LEAD=.6,MAXB=3e6,MAXF=4000,MAXE=6000;
const NAMES=[...['shot','dry','reload','hush','draw','swing','knife','cut','clang','step','land','hit','kill','hurt','wall','zoom','pin','throwIt','sizzle','lux'].map(n=>['S',n]),...['flashMe','lit','tracer','shell','flashFoe','wall','spark'].map(n=>['F',n]),
  ...['fire','attack','look','landed'].map(n=>['V',n]),...['blood','sparks','number','feed','card'].map(n=>['J',n]),['C','drop'],['M','throwIt'],['K','play'],['H','pop'],['X','mark'],['D','die'],...['flinch','slash','shove','die'].map(n=>['B',n]),...['act','boom','pop'].map(n=>['G',n])];
const IX=Object.fromEntries(NAMES.map((n,i)=>[n.join(' '),i]));
const JO=['Pelvis','Spine2','Neck','Head',...['L','R'].flatMap(s=>['UpperArm','Forearm','Hand','Thigh','Calf','Foot'].map(n=>s+n)),'g0','g1','g2'],VE=['gp','gv','gp2','gv2'],RO=['gr','gr2'];
const WORDS=['head','chest','stomach','arm','leg','ak','usp','awp','m4','m4s','deagle','glock','p250','scout','mp9','p90','fly','kar','Headshot','One tap','Kill','concrete','wood','metal','wall','floor',...JO];
const can=typeof CompressionStream!=='undefined'&&typeof DecompressionStream!=='undefined';
let odd=[];// what could not be written down, for the tests

/* ---------- bytes ---------- */
class Out{constructor(){this.b=[];this.w=[...WORDS]}
  u(v){v=Math.max(0,Math.round(v)||0);while(v>127){this.b.push(v%128|128);v=Math.floor(v/128)}this.b.push(v)}
  i(v){v=Math.round(v)||0;this.u(v<0?-2*v-1:2*v)}
  s(t){t=String(t).slice(0,80);const n=this.w.indexOf(t);if(n>=0){this.u(n+1);return}this.u(0);const q=new TextEncoder().encode(t);this.u(q.length);for(const x of q)this.b.push(x);this.w.push(t)}
  v3(v,q){this.i(v.x*q);this.i(v.y*q);this.i(v.z*q)}
  // one value of a call
  a(x,hit){if(x===undefined)this.u(0);else if(x===null)this.u(1);else if(x===true)this.u(2);else if(x===false)this.u(3);
    else if(typeof x==='number'){if(!Number.isFinite(x))this.u(x!==x?1:x>0?11:12);else if(Number.isInteger(x)&&Math.abs(x)<2**45){this.u(4);this.i(x)}else{this.u(5);this.i(clamp(x,-1e9,1e9)*1e4)}}
    else if(typeof x==='string'){this.u(6);this.s(x)}else if(x.isVector3&&hit){/* where the marks of a hit end up follows from these numbers, rounded just like this (hseed in juice.js) */this.u(9);this.v3(x,8192)}else if(x.isVector3){/* a direction needs more places than a position */const d=Math.abs(x.lengthSq()-1)<.01;this.u(d?13:7);this.v3(x,d?1e4:1e3)}
    else if(x.isColor){this.u(8);this.i(x.r*1e3);this.i(x.g*1e3);this.i(x.b*1e3)}else if(Array.isArray(x)){this.u(10);this.u(x.length);for(const y of x)this.a(y)}else if(Object.getPrototypeOf(x)===Object.prototype){/* what a power-up did */const k=Object.keys(x);this.u(14);this.u(k.length);for(const n of k){this.s(n);this.a(x[n])}}else{odd.push(x.constructor&&x.constructor.name);this.u(0)}}
  // how a body was falling: every joint and, much finer, how fast it goes
  f(r){this.u(r.t*1e4);this.u(r.acc*1e6);this.u(r.l.length);for(const q of r.l)this.i(q*1e5);const k=Object.keys(r.p);this.u(k.length);let z=null;
    for(const n of k){const[a,o]=r.p[n];this.s(n);this.v3(z?a.clone().sub(z):a,1e5);this.v3(o.clone().sub(a),1e7);z=a}
    for(const n of VE){this.u(r[n]?1:0);if(r[n])this.v3(r[n],1e4)}for(const n of RO){const q=r[n];this.u(q?q.isQuaternion?1:2:0);if(q){this.v3(q,1e4);if(q.isQuaternion)this.i(q.w*1e4);else if(!q.isVector3)odd.push(n)}}}}
const bad=()=>{throw new Error('not a clip')};
class In{constructor(b){this.b=b;this.p=0;this.w=[...WORDS]}
  u(){let v=0,m=1;for(let i=0;i<8;i++){if(this.p>=this.b.length)bad();const x=this.b[this.p++];v+=(x&127)*m;if(x<128)return v;m*=128}bad()}
  i(){const v=this.u();return v%2?-(v+1)/2:v/2}
  n(max){const v=this.u();return v<=max?v:bad()}
  s(){const n=this.u();if(n)return this.w[n-1]??bad();const l=this.n(320);if(this.p+l>this.b.length)bad();const t=new TextDecoder().decode(this.b.subarray(this.p,this.p+=l)).slice(0,80);this.w.push(t);return t}
  v3(q){return new V3(this.i()/q,this.i()/q,this.i()/q)}
  a(d=0){const k=this.n(14);switch(k){case 0:return undefined;case 1:return null;case 2:return true;case 3:return false;case 4:return this.i();case 5:return this.i()/1e4;case 6:return this.s();case 7:return this.v3(1e3);case 9:return this.v3(8192);case 13:return this.v3(1e4);
    case 8:return new THREE.Color().setRGB(this.i()/1e3,this.i()/1e3,this.i()/1e3,THREE.ColorManagement.workingColorSpace);case 10:if(d>2)bad();return Array.from({length:this.n(32)},()=>this.a(d+1));case 14:{if(d>2)bad();const r={};for(let i=this.n(16);i--;){const n=this.s();if(!/^[a-z]{1,8}$/i.test(n))bad();r[n]=this.a(d+1)}return r}case 11:return Infinity;case 12:return-Infinity}bad()}
  f(){const r={t:this.u()/1e4,acc:this.u()/1e6,l:[],p:{}};for(let n=this.n(200);n--;)r.l.push(this.i()/1e5);/* added up as whole numbers and divided once: the very same numbers as in the clip, to the last digit, or the body falls another way */const z=[0,0,0];
    for(let n=this.n(30);n--;){const k=this.s(),A=z.map((v,i)=>z[i]=v+this.i()),a=new V3(...A.map(v=>v/1e5)),o=new V3(...A.map(v=>(v*100+this.i())/1e7));if(!JO.includes(k))bad();r.p[k]=[a,o]}
    for(const n of VE)if(this.u())r[n]=this.v3(1e4);for(const n of RO){const k=this.n(2);if(k){const v=this.v3(1e4);r[n]=k===1?new THREE.Quaternion(v.x,v.y,v.z,this.i()/1e4).normalize():v}}return r}}

/* ---------- the pictures: each column of numbers on its own, as the difference with a guess ---------- */
const Q=w=>{if(w<3)return 1e3;if(w<6)return 5e3;if(w<7)return 20;const o=(w-CAM)%ACT;return o<3?1e3:o<5?5e3:o===5?50:o<9?20:o<13?1:o<16?200:o===16?100:10};
// guesses: 0 nothing, 1 as before, 2 goes on as before, 3 a clock running down, 4 running up, 5 the speed the places tell, 6 moves along with your own player
const modes=w=>{if(w<3||w===3||w===4)return[1,2,6];if(w<7)return[0,1,2];const o=(w-CAM)%ACT;return o===13||o===14?[1,3]:o===15?[1,4]:o>5&&o<9?[1,2,5]:[1,2]};
const twin=w=>w<3?CAM+w:w===3?CAM+4:CAM+3;
const guess=(m,C,t,w,i)=>{const c=C[w],a=i?c[i-1]:0;if(m===0)return 0;if(m===2)return i>1?2*a-c[i-2]:a;const dt=i?t[i]-t[i-1]:0;
  if(m===3)return i?Math.round(Math.max(a>0?0:-1e9,a-dt*Q(w)/1e3)):0;if(m===4)return Math.round(a+dt*Q(w)/1e3);
  if(m===5){const p=C[w-6];return i&&dt?Math.round((p[i]-p[i-1])/dt*Q(w)):0}if(m===6){const p=C[twin(w)];return a+p[i]-(i?p[i-1]:0)}return a};
// your own player first: the camera is guessed from it
const ORDER=[...Array(W1-CAM).keys()].map(i=>i+CAM).concat([...Array(CAM).keys()]);

/* ---------- packing ---------- */
function thin(c,from){const keep=new Set(),D=c.D,hot=new Set(c.E.filter(e=>'VDBMG'.includes(e.k)).map(e=>e.t)),L=[];let l=-9;
  const same=(i,j)=>{for(let p=0;p<4;p++){const a=i*W1+CAM+ACT*p,b=j*W1+CAM+ACT*p;for(let o=9;o<13;o++)if(D[a+o]!==D[b+o])return false;if(Math.hypot(D[a]-D[b],D[a+2]-D[b+2])>1)return false}return true};
  for(let i=from;i<c.n;i++){const first=i===from;if(!first&&!same(i,i-1)){keep.add(i-1);keep.add(i);l=c.t[i]}else if(first||i===c.n-1||hot.has(c.t[i])||c.t[i]-l>=1/HZ-1e-3){keep.add(i);l=c.t[i]}}
  // a quick flick needs the pictures in between: wherever a straight line between two kept ones would miss somebody's view, the one it misses most is kept as well
  const A=[3,...[0,1,2,3].map(p=>CAM+ACT*p+3)],wr=v=>v-Math.PI*2*Math.round(v/Math.PI/2),fill=(i,j)=>{if(j-i<2)return;let m=.008,x=-1;for(let n=i+1;n<j;n++){const k=(c.t[n]-c.t[i])/(c.t[j]-c.t[i]);for(const q of A)for(let o=q;o<q+2;o++){const a=D[i*W1+o],e=Math.abs(wr(D[n*W1+o]-a-wr(D[j*W1+o]-a)*k));if(e>m){m=e;x=n}}}if(x>0){keep.add(x);fill(i,x);fill(x,j)}};
  const K=[...keep].sort((a,b)=>a-b);for(let i=1;i<K.length;i++)fill(K[i-1],K[i]);
  for(const i of[...keep].sort((a,b)=>a-b))L.push(i);return L}
function bytes(c){odd=[];const o=new Out(),t0=Math.max(c.a,c.s-LEAD);let from=0;while(from<c.n-9&&c.t[from+1]<=t0)from++;
  const down=i=>!!(c.D[from*W1+CAM+ACT*i+9]&2),T=c.t[from];
  // from before the clip only what is still there when it starts: bodies, blood, holes, fires, power-ups
  const old=c.E.filter(e=>e.t<T),E=[...old.filter(e=>e.k==='B'&&(e.n==='die'||e.n==='shove')&&down(e.i)||e.k==='D'&&down(0)),...old.filter(e=>e.k==='J'&&e.n==='blood').slice(-12),...old.filter(e=>e.k==='F'&&e.n==='wall').slice(-24),...old.filter(e=>'MG'.includes(e.k)&&e.t>T-15)].sort((a,b)=>a.t-b.t).concat(c.E.filter(e=>e.t>=T));
  const a=Math.min(T,E.length?E[0].t:T),ms=t=>Math.round((t-a)*1e3),L=thin(c,from);
  const G_=[],K_=[],at=(L_,v)=>{let i=L_.indexOf(v);if(i<0)i=L_.push(v)-1;return i},C=Array.from({length:W1},(_,w)=>{const q=Q(w),x=(w-CAM)%ACT;return L.map(i=>{const v=c.D[i*W1+w];return w>=CAM&&x===10?at(G_,GID[v]):w>=CAM&&x===11?at(K_,KID[v]):Math.round(v*q)||0})});
  const you=c.by||'A player';o.u(ms(c.s));o.u(ms(c.end));o.u((c.net?1:0)|(c.team?2:0)|(c.arm?4:0));o.s(you);o.s(c.sti||c.ti);o.u(c.names.length);for(const n of c.names)o.s(n||'');
  /* the characters (their numbers, js/chars.js) follow the six finishes in the same list: an older page reads the first six and shows soldiers */const fin=c.ch&&c.ch.length?[0,1,2,3,4,5].map(i=>c.fin[i]??0).concat(c.ch.slice(0,4)):c.fin;
  for(const l of[c.ktr,fin]){o.u(l.length);for(const v of l)o.a(v)}for(const l of[G_,K_]){o.u(l.length);for(const v of l)o.s(v)}
  const t=L.map(i=>ms(c.t[i]));o.u(t.length);t.forEach((v,i)=>o.u(v-(i?t[i-1]:0)));
  for(const w of ORDER){if(!C[w].some(v=>v)){o.u(0);continue}let m=-1,r=null,best=1e99;for(const k of modes(w)){const e=C[w].map((v,i)=>v-guess(k,C,t,w,i)),s=e.reduce((n,v)=>n+Math.log2(1+Math.abs(v)),0);if(s<best){best=s;m=k;r=e}}o.u(m+1);for(const v of r)o.i(v)}
  o.u(E.length);let l=0;for(const e of E){const q=ms(e.t),k=IX[e.k+' '+e.n];if(k===undefined)throw new Error('unknown '+e.k+' '+e.n);o.u(k);o.u(q-l);l=q;const x=e.k==='J'&&e.n==='feed'?e.a.map((v,i)=>(i===0||i===2)&&v===c.you?you:v):e.a;
    o.u(e.w||0);o.u((e.i===undefined?0:1)|(e.s===undefined?0:2)|(e.f?4:0));if(e.i!==undefined)o.u(e.i);if(e.s!==undefined)o.u(e.s);if(e.f)o.f(e.f);o.u(x.length);for(const v of x)o.a(v,e.k==='J'&&e.n==='blood')}
  return new Uint8Array(o.b)}
const pipe=async(b,S,max)=>{const r=new Blob([b]).stream().pipeThrough(S).getReader(),L=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>max){r.cancel().catch(()=>{});bad()}L.push(value)}const o=new Uint8Array(n);let p=0;for(const q of L){o.set(q,p);p+=q.length}return o};
async function pack(c){const z=await pipe(bytes(c),new CompressionStream('deflate-raw'),MAXB);let s='';for(const x of z)s+=String.fromCharCode(x);return VER+'.'+c.map+'.'+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
const FORM=/^(\d+)\.(\d{1,3})\.([\w-]{40,200000})$/;
async function unpack(text){const m=FORM.exec(text)||bad();if(+m[1]!==VER||!MAPS[m[2]%100]||m[2]>=200)bad();const z=Uint8Array.from(atob(m[3].replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0)),o=new In(await pipe(z,new DecompressionStream('deflate-raw'),MAXB));
  const c={map:+m[2],a:0,s:o.u()/1e3,end:o.u()/1e3,kept:true};const f=o.n(7);c.net=!!(f&1);c.team=!!(f&2);c.arm=!!(f&4);c.by=o.s();c.ti=o.s();c.names=Array.from({length:o.n(3)},()=>o.s());
  const nums=()=>Array.from({length:o.n(12)},()=>{const v=o.a();return typeof v==='number'?v:-1});c.ktr=nums();c.fin=nums();if(c.fin.length<4)bad();c.ch=c.fin.slice(6,10);c.fin=c.fin.slice(0,6);const own=(T,L)=>Array.from({length:o.n(40)},()=>{const k=o.s();return Math.max(0,L.indexOf(k))}),G_=own(0,GID),K_=own(0,KID);
  const n=c.n=o.n(MAXF);if(n<2)bad();const t=[];for(let i=0,v=0;i<n;i++)t.push(v+=o.u());c.t=Float64Array.from(t,v=>v/1e3);c.e=c.t[n-1];if(!(c.e<120&&c.s<c.e&&c.end<=c.e+.01))bad();
  const C=Array.from({length:W1},()=>new Array(n).fill(0));for(const w of ORDER){const k=o.n(7)-1;if(k<0)continue;if(!modes(w).includes(k))bad();const q=C[w];for(let i=0;i<n;i++)q[i]=o.i()+guess(k,C,t,w,i)}
  c.D=new Float32Array(n*W1);for(let w=0;w<W1;w++){const q=Q(w),x=(w-CAM)%ACT;for(let i=0;i<n;i++){const v=C[w][i];if(!(Math.abs(v)<1e9))bad();c.D[i*W1+w]=w>=CAM&&x===10?G_[v]||0:w>=CAM&&x===11?K_[v]||0:v/q}}
  if(!(c.D[CAM+9]&256))bad();c.E=[];let l=0;for(let k=o.n(MAXE);k--;){const[K,N]=NAMES[o.n(NAMES.length-1)],e={k:K,n:N,t:(l+=o.u())/1e3,w:o.n(8)},g=o.n(7);if(g&1)e.i=o.n(3);if(g&2)e.s=o.u();if(g&4)e.f=o.f();e.a=Array.from({length:o.n(12)},()=>o.a());c.E.push(e)}
  return c}

/* ---------- the link ---------- */
const base=()=>/^https?:$/.test(location.protocol)?new URL('.',location.href).href:SHARE.url;
const link=async c=>base()+'c.html#'+(c.code||(c.code=await pack(c)));
const here=()=>{const m=/^#clip=(.+)$/.exec(location.hash);return m&&m[1]};
const gone=()=>{try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}};
// opened from a link: bring the arena and the weapons in, then show it over the menu
async function start(){const h=here();if(!h)return;const say=t=>$('#lm').textContent=t;say('Loading the clip');document.body.classList.add('loading');let c=null;
  try{c=await unpack(h);c.code=h;c.sh=true;const use=new Set();for(let i=0;i<c.n;i++)for(let p=0;p<4;p++){const o=i*W1+CAM+ACT*p;if(c.D[o+9]&256){use.add(GID[c.D[o+10]]);use.add(KID[c.D[o+11]])}}
    await Promise.all([W.need(c.map%100),...[...use].filter(Boolean).map(k=>Late.want(k))])}
  catch(e){console.warn('clip link:',e.message);c=null}
  document.body.classList.remove('loading');if(c&&REP.show(c))return;gone();fail()}
function fail(){$('#cerr').textContent='That clip link is broken or was cut off. Ask for it again.';addEventListener('click',()=>{$('#cerr').textContent=''},{once:true})}
addEventListener('hashchange',()=>{if(here()&&!(G.on&&G.st!=='end'))location.reload()});
return{can,pack,unpack,link,start,gone,fail,get odd(){return odd}}})();
