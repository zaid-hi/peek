// What stands between a sound and your ear, how closed in the place around you is, and what is under somebody's feet. audio.js asks, nothing in here makes a sound.
const HEAR=(()=>{
// Sound bends round corners. The further out of its way it has to go, the duller it gets, so it clears up bit by bit as you come round one instead of switching.
// 0: nothing in the way. 1: no short way round. a: the ear, b: the sound
const NEAR=.35,G=.08;
const open=(ax,ay,az,bx,by,bz)=>{const x=bx-ax,y=by-ay,z=bz-az,d=Math.hypot(x,y,z);return d<.02||!RAY.any(ax,ay,az,x/d,y/d,z/d,d-.01)};
function wall(ax,ay,az,bx,by,bz){
  if(!RAY.b||!RAY.n)return 0;const X=bx-ax,Y=by-ay,Z=bz-az,d=Math.hypot(X,Y,Z);if(d<NEAR||open(ax,ay,az,bx,by,bz))return 0;
  // every box on the straight line, and the ways past each: over its top, under it, past its two sides or round one of its corners
  let best=Infinity;const way=(x,y,z)=>{const e=Math.hypot(x-ax,y-ay,z-az)+Math.hypot(bx-x,by-y,bz-z)-d;if(e<best&&open(ax,ay,az,x,y,z)&&open(x,y,z,bx,by,bz))best=e};
  for(const q of W_()){const A=q.a,B=q.b;let t0=0,t1=1;
    for(const[o,v,l,h]of[[ax,X,A[0],B[0]],[ay,Y,A[1],B[1]],[az,Z,A[2],B[2]]]){if(Math.abs(v)<1e-9){if(o<l||o>h)t1=-1;continue}const m=(l-o)/v,n=(h-o)/v;t0=Math.max(t0,Math.min(m,n));t1=Math.min(t1,Math.max(m,n))}
    if(t0>t1)continue;const x0=A[0]-G,x1=B[0]+G,z0=A[2]-G,z1=B[2]+G;
    for(const t of[t0,(t0+t1)/2,t1]){const x=ax+X*t,y=ay+Y*t,z=az+Z*t;way(x,B[1]+G,z);if(A[1]>.3)way(x,A[1]-G,z);way(x0,y,z);way(x1,y,z);way(x,y,z0);way(x,y,z1)}
    const y=ay+Y*(t0+t1)/2;way(x0,y,z0);way(x0,y,z1);way(x1,y,z0);way(x1,y,z1)}
  return best===Infinity?1:1-Math.exp(-best/.55)}
const W_=()=>BOX.filter(b=>b.k!=='net'&&b.k!=='floor');
// a place just under the top of something solid: an opponent over the line rises up a step a moment late. Gives the height on top of it, where they really are.
// A step up is never more than .48, so whatever sits deeper in a wall is left alone
function out(x,y,z){for(let n=0;n<3;n++){const q=BOX.find(b=>b.k!=='net'&&b.k!=='floor'&&b.k!=='shade'&&y>b.a[1]&&y<b.b[1]&&b.b[1]-y<.5&&x>b.a[0]+.02&&x<b.b[0]-.02&&z>b.a[2]+.02&&z<b.b[2]-.02);if(!q)break;y=q.b[1]+.03}return y}
// 0: out in the open. 1: a narrow lane with walls on both sides
function tight(x,y,z){if(!RAY.b||!RAY.n)return 0;let s=0;for(let i=0;i<16;i++){const a=i*Math.PI/8+.1,d=RAY.hit(x,y,z,Math.cos(a),0,Math.sin(a),12);s+=1/Math.max(.5,d)}const m=16/s;return clamp((4.2-m)/2.9,0,1)}
// floors by ear: '' concrete, w wood, m metal, t tile, g grit, s snow
const FLOOR={concrete_pavers_02:'',asphalt_04:'g',rock_tile_floor:'t',roof:'g',pool:'t',snowf:'s',pad:'',deck:''},ON={crate:'w',mcrate:'w',barrel:'m',boxr:'m',boxb:'m',ac:'m',duct:'m',tank:'m'};
function foot(p){const M=typeof W!=='undefined'&&W.M;if(!M)return'';let k='floor';
  // the edge of a box still carries you, as in Actor.hits. Of two things under your feet the one under the middle counts
  for(const b of BOX)if(b.k!=='floor'&&Math.abs(b.b[1]-p.y)<.09){const r=p.x>b.a[0]&&p.x<b.b[0]&&p.z>b.a[2]&&p.z<b.b[2]?0:HALF;if(p.x>b.a[0]-r&&p.x<b.b[0]+r&&p.z>b.a[2]-r&&p.z<b.b[2]+r){k=b.k;if(!r)break}}
  // crates and containers lying in the snow have snow on top, barrels do not
  if(M.snow&&/^(crate|mcrate|box[rb]|barrier)$/.test(k))return's';
  return k==='floor'?FLOOR[M.floor]||'':k==='deck'?FLOOR[M.deck]||'':k==='step'?M.side==='pool'?'t':'':ON[k]||''}
// snow on the ground swallows echoes
const soft=()=>typeof W!=='undefined'&&W.M&&W.M.snow?.5:1;
return{wall,tight,foot,soft,out,open}})();
