// The crosshair: every shape and option, ready-made ones, and Counter-Strike share codes in and out.
// Sizes use Counter-Strike's scale: length 1 is 1/480 of the screen height, gap 0 leaves four pixels.
const XK=['xs','cs','cg','ct','cd','cds','ca','co','cot','cc','cx','cr','cf'];
const XCOL={'#3dff7a':'Green','#ffffff':'White','#33f0ff':'Cyan','#ffe94d':'Yellow','#ff4d6d':'Red','#ff5af0':'Pink'};
// every ready-made one sets every option, so nothing is left over from the one before
const XPRE={};for(const[n,o]of Object.entries({Everyday:{},Tiny:{cs:1.5,cg:-3,co:0,cc:'#33f0ff'},Hairline:{cs:3,cg:-2,ct:1,co:0},Compact:{cs:2,cg:-2,ct:1,cc:'#ffffff'},'Cross and dot':{cs:2,cg:0,cd:1,cds:2,cc:'#33f0ff'},Classic:{cs:5,cg:0,ct:1},
  Dynamic:{cs:3,cg:0,cx:1},'Long thin':{cs:6,cg:2,ct:1,co:0,cc:'#ffffff'},Blocks:{cs:2,ct:4,cc:'#ffe94d'},Plus:{cs:2,cg:-4,cd:1,cds:2,cc:'#ffffff'},'T shape':{xs:1,cs:3},'Thin T':{xs:1,cs:3,cg:-2,ct:1,co:0,cc:'#33f0ff'},
  'Small dot':{xs:4,cs:0,cg:0,cd:1,cds:2,cc:'#33f0ff'},'Big dot':{xs:4,cs:0,cg:0,cd:1,cds:5,cc:'#ff5af0'},'Circle and dot':{xs:2,cs:3,cg:2,ct:1,cd:1,cds:3,cc:'#ffffff'},Square:{xs:3,cs:3,cg:1,cd:1,cds:2},'Wide gap':{cs:4,cg:5,cc:'#ffe94d'},Big:{cs:6,cg:2,ct:3,cc:'#ff5af0'}}))XPRE[n]={xs:0,cs:2.5,cg:-1,ct:2,cd:0,cds:3,ca:100,co:1,cot:1,cc:'#3dff7a',cx:0,cr:0,cf:0,...o};
const sameX=p=>XK.every(k=>!(k in p)||String(p[k])===String(S[k]));
// a sensible one by chance. Movement, recoil and the hit flash stay as the player has them
function randX(){const r=(...a)=>a[Math.floor(Math.random()*a.length)],s=r(0,0,0,0,0,0,1,1,2,4),t=s===2?r(1,2):r(1,1,2,2,2,3),d=s===4||s===2?1:r(0,0,0,1);return{xs:s,cs:s===4?0:s===2?r(2,3,4):r(1.5,2,2.5,3,4),cg:s===4?0:s===2?r(1,2,3):d?r(-1,0,1):r(-3,-2,-2,-1,0),ct:t,cd:d,cds:s===4?r(2,3,4,5):t,ca:100,co:t===1?r(0,1):1,cot:1,cc:r(...Object.keys(XCOL))}}
// the colour for a moment after a hit: red, or white on a crosshair that is red already
const hitC=c=>{const[r,g,b]=[1,3,5].map(i=>parseInt(c.substr(i,2),16));return r>180&&g<120&&b<150?'#ffffff':'#ff2626'};
// x: 2D canvas. cx, cy: centre. k: device pixels per page pixel. op: how far it opens, in device pixels. vh: screen height it is drawn for. p: whose settings
// Everything is built round one block of t by t whole pixels at a, b. The dot is odd or even like the block, or it could not sit in the middle
function drawX(x,cx,cy,k,op=0,vh=innerHeight,p=S,col=p.cc){const s=+p.xs,L=+p.cs>0?Math.max(1,Math.round(p.cs*vh/480*k)):0,g=Math.max(0,Math.round((4+ +p.cg)*k+op)),o=+p.co?Math.max(1,Math.round(p.cot*k)):0,R_=[];let D=Math.max(1,Math.round(p.cds*k));const t=s===4?D:Math.max(1,Math.round(p.ct*k));if((D-t)%2)D+=D>1&&p.cds*k<D?-1:1;
  const a=Math.round(cx-t/2),b=Math.round(cy-t/2),r=Math.max(2,Math.round(g+L*.5)),n=t+2*r,m=Math.max(0,n-2*t),e=(t-D)/2;
  if(s===3)R_.push([a-r,b-r,n,t],[a-r,b+r,n,t],[a-r,b-r+t,t,m],[a+r,b-r+t,t,m]);
  else if(s<2&&L){if(!s)R_.push([a,b-g-L,t,L]);R_.push([a,b+t+g,t,L],[a-g-L,b,L,t],[a+t+g,b,L,t])}
  if(+p.cd||s===4)R_.push([a+e,b+e,D,D]);
  // one path each for the outline and the colour, so parts that touch do not darken each other
  x.save();x.globalAlpha=clamp(p.ca/100,.05,1);for(let w=o;;w=0){const c=w?'#000c':col;if(s===2){x.lineWidth=t+2*w;x.strokeStyle=c;x.beginPath();x.arc(a+t/2,b+t/2,r,0,TAU);x.stroke()}if(R_.length){x.fillStyle=c;x.beginPath();for(const q of R_)x.rect(q[0]-w,q[1]-w,q[2]+2*w,q[3]+2*w);x.fill()}if(!w)break}x.restore()}

// Share codes. Layout from akiver/csgo-sharecode (MIT): 57 letters, eighteen bytes in the CSGO-xxxxx codes, thirty-two in the newer CS ones, the first byte is a check sum.
const XCODE={abc:'ABCDEFGHJKLMNOPQRSTUVWXYZabcdefhijkmnopqrstuvwxyz23456789',
  bytes(s,n){let v=0n;for(const c of[...s].reverse()){const i=this.abc.indexOf(c);if(i<0)throw 0;v=v*57n+BigInt(i)}const h=v.toString(16).padStart(n*2,'0');if(h.length>n*2)throw 0;return Array.from({length:n},(_,i)=>parseInt(h.substr(i*2,2),16))},
  read(t){const c=String(t).trim(),old=/^CSGO(-[A-Za-z0-9]{5}){5}$/.test(c);if(!old&&!/^CS[A-Za-z0-9]{44}$/.test(c))throw 0;const b=old?this.bytes(c.slice(4).replace(/-/g,''),18):this.bytes(c.slice(2),32);if(b.slice(1).reduce((a,v)=>a+v,0)%256!==b[0])throw 0;
    const i8=v=>v<<24>>24,hex=(r,g,b)=>'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join(''),h2=v=>Math.round(v*2)/2,ok=o=>({cs:clamp(h2(o.cs),0,20),cg:clamp(h2(o.cg),-4,20),ct:clamp(h2(o.ct),.5,8),cds:clamp(h2(o.ct),1,10),ca:clamp(Math.round(o.ca),5,100),xs:o.xs,cd:o.cd?1:0,co:o.co?1:0,cot:clamp(h2(o.cot),.5,3),cc:o.cc,cx:+o.cx||0,cr:o.cr?1:0});
    if(old&&b[1]===1){const col=b[10]&7,st=(b[13]&15)>>1;return ok({cs:b[14]/10,cg:i8(b[2])/10,ct:Math.max(1,b[12]/10*2.25),ca:b[13]&64?b[7]/2.55:100,xs:b[13]&128?1:0,cd:b[13]&16,co:b[10]&8,cot:b[3]/2||1,cc:['#fa3232','#32fa32','#fafa32','#3232fa','#32fafa'][col]||hex(b[4],b[5],b[6]),cx:st===5?2:st===2||st===3||st===0,cr:b[8]&128})}
    // newer codes count in pixels at the screen height they were made on
    let s,q;if(old&&(b[1]===3||b[1]===4)){const n=b[10]|b[11]<<8|b[12]<<16|b[13]<<24,H=b[14]|b[15]<<8;s=b[2]&15;q={H,g:b[7],l:b[8],t:n>>23&31,c:hex(b[3],b[4],b[5]),a:b[6],dot:b[2]&64,T:b[2]&128,o:b[1]===3?b[2]&32:b[13]>>4&3,r:b[2]&16}}
    else if(!old&&b[1]===1){s=b[4]&31;q={H:b[2]|b[3]<<8,g:(b[14]|b[15]<<8)<<16>>16,l:b[16],t:b[13]&63,c:hex(b[5],b[6],b[7]),a:b[8],dot:b[4]&64,T:b[4]&128,o:b[13]>>6,r:b[4]&32}}else throw 0;
    if(!q.H)throw 0;const f=1080/Math.max(240,q.H);return ok({cs:q.l*f/2.25,cg:q.g*f-4,ct:Math.max(1,q.t*f),ca:q.a/2.55,xs:s===6?4:s===1||s===3?2:s>6?3:q.T?1:0,cd:q.dot||s===6,co:q.o,cot:1,cc:q.c,cx:[0,1,2,7].includes(s),cr:q.r})},
  // writes the CSGO-xxxxx kind that counts in pixels
  write(){const s=[+S.cx?0:4,+S.cx?0:4,+S.cx?1:3,+S.cx?7:8,6][+S.xs],p=v=>clamp(Math.round(v),0,255),c=[1,3,5].map(i=>parseInt(S.cc.substr(i,2),16)),t=clamp(Math.round(+S.xs===4?S.cds:S.ct),1,31),n=(t<<23)|(14<<12),b=[0,4,s|(+S.cr?16:0)|(+S.cd?64:0)|(+S.xs===1?128:0),...c,p(S.ca*2.55),p(4+ +S.cg),p(S.cs*2.25),60,n&255,n>>8&255,n>>16&255,n>>>24&255|(+S.co?16:0),1080&255,1080>>8,0,0];b[0]=b.reduce((a,v)=>a+v,0)%256;
    let v=BigInt('0x'+b.map(q=>q.toString(16).padStart(2,'0')).join('')),o='';for(let i=0;i<25;i++){o+=this.abc[Number(v%57n)];v/=57n}return'CSGO-'+o.match(/.{5}/g).join('-')}};
