// The crosshair: every shape and option, ready-made ones, and Counter-Strike share codes in and out.
// Sizes use Counter-Strike's scale: length 1 is 1/480 of the screen height, gap 0 leaves four pixels.
const XK=['xs','cs','cg','ct','cd','cds','ca','co','cot','cc','cx','cr'];
const XPRE={Classic:{xs:0,cs:3,cg:0,ct:2,cd:0,ca:100,co:1,cot:1,cx:1},Small:{xs:0,cs:1.5,cg:-2.5,ct:2,cd:0,ca:100,co:1,cot:1,cx:0},Tight:{xs:0,cs:2,cg:-3,ct:1,cd:0,ca:100,co:0,cot:1,cx:0},'T shape':{xs:1,cs:3,cg:-1,ct:2,cd:0,ca:100,co:1,cot:1,cx:0},Dot:{xs:4,cs:0,cg:0,ct:2,cd:1,cds:4,ca:100,co:1,cot:1,cx:0},Circle:{xs:2,cs:3,cg:2,ct:2,cd:1,cds:2,ca:100,co:1,cot:1,cx:0},Square:{xs:3,cs:3,cg:1,ct:2,cd:1,cds:2,ca:90,co:1,cot:1,cx:0},Big:{xs:0,cs:6,cg:2,ct:3,cd:0,ca:100,co:1,cot:1,cx:1}};
// x: 2D canvas. cx, cy: centre. k: device pixels per page pixel. op: how far it opens, in device pixels. vh: screen height it is drawn for
function drawX(x,cx,cy,k,op=0,vh=innerHeight){const u=vh/480*k,L=Math.round(S.cs*u),g=Math.max(0,Math.round((4+ +S.cg)*k+op)),t=Math.max(1,Math.round(S.ct*k)),h=Math.floor(t/2),o=+S.co?Math.max(1,Math.round(S.cot*k)):0,R_=[],s=+S.xs,dot=+S.cd||s===4,D=Math.max(1,Math.round(S.cds*k)),dh=Math.floor(D/2);x.save();x.globalAlpha=clamp(S.ca/100,.05,1);
  if(s===2){const r=Math.max(2,g+L*.5);x.lineWidth=t+2*o;x.strokeStyle='#000c';x.beginPath();x.arc(cx+.5,cy+.5,r,0,TAU);if(o)x.stroke();x.lineWidth=t;x.strokeStyle=S.cc;x.stroke()}
  else if(s===3){const r=Math.max(2,Math.round(g+L*.5)),b=(w,c)=>{x.lineWidth=w;x.strokeStyle=c;x.strokeRect(cx-r+.5,cy-r+.5,r*2,r*2)};if(o)b(t+2*o,'#000c');b(t,S.cc)}
  else if(s<2&&L>0){if(!s)R_.push([cx-h,cy-g-L-h,t,L]);R_.push([cx-h,cy+g-h+t,t,L],[cx-g-L-h,cy-h,L,t],[cx+g-h+t,cy-h,L,t])}
  if(dot)R_.push([cx-dh,cy-dh,D,D]);if(o){x.fillStyle='#000c';for(const r of R_)x.fillRect(r[0]-o,r[1]-o,r[2]+2*o,r[3]+2*o)}x.fillStyle=S.cc;for(const r of R_)x.fillRect(...r);x.restore()}

// Share codes. Layout from akiver/csgo-sharecode (MIT): 57 letters, eighteen bytes in the CSGO-xxxxx codes, thirty-two in the newer CS ones, the first byte is a check sum.
const XCODE={abc:'ABCDEFGHJKLMNOPQRSTUVWXYZabcdefhijkmnopqrstuvwxyz23456789',
  bytes(s,n){let v=0n;for(const c of[...s].reverse()){const i=this.abc.indexOf(c);if(i<0)throw 0;v=v*57n+BigInt(i)}const h=v.toString(16).padStart(n*2,'0');if(h.length>n*2)throw 0;return Array.from({length:n},(_,i)=>parseInt(h.substr(i*2,2),16))},
  read(t){const c=String(t).trim(),old=/^CSGO(-[A-Za-z0-9]{5}){5}$/.test(c);if(!old&&!/^CS[A-Za-z0-9]{44}$/.test(c))throw 0;const b=old?this.bytes(c.slice(4).replace(/-/g,''),18):this.bytes(c.slice(2),32);if(b.slice(1).reduce((a,v)=>a+v,0)%256!==b[0])throw 0;
    const i8=v=>v<<24>>24,hex=(r,g,b)=>'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join(''),h2=v=>Math.round(v*2)/2,ok=o=>({cs:clamp(h2(o.cs),0,20),cg:clamp(h2(o.cg),-4,20),ct:clamp(h2(o.ct),.5,8),cds:clamp(h2(o.ct),1,10),ca:clamp(Math.round(o.ca),5,100),xs:o.xs,cd:o.cd?1:0,co:o.co?1:0,cot:clamp(h2(o.cot),.5,3),cc:o.cc,cx:o.cx?1:0,cr:o.cr?1:0});
    if(old&&b[1]===1){const col=b[10]&7,st=(b[13]&15)>>1;return ok({cs:b[14]/10,cg:i8(b[2])/10,ct:Math.max(1,b[12]/10*2.25),ca:b[13]&64?b[7]/2.55:100,xs:b[13]&128?1:0,cd:b[13]&16,co:b[10]&8,cot:b[3]/2||1,cc:['#fa3232','#32fa32','#fafa32','#3232fa','#32fafa'][col]||hex(b[4],b[5],b[6]),cx:st===2||st===3||st===0||st===5,cr:b[8]&128})}
    // newer codes count in pixels at the screen height they were made on
    let s,q;if(old&&(b[1]===3||b[1]===4)){const n=b[10]|b[11]<<8|b[12]<<16|b[13]<<24,H=b[14]|b[15]<<8;s=b[2]&15;q={H,g:b[7],l:b[8],t:n>>23&31,c:hex(b[3],b[4],b[5]),a:b[6],dot:b[2]&64,T:b[2]&128,o:b[1]===3?b[2]&32:b[13]>>4&3,r:b[2]&16}}
    else if(!old&&b[1]===1){s=b[4]&31;q={H:b[2]|b[3]<<8,g:(b[14]|b[15]<<8)<<16>>16,l:b[16],t:b[13]&63,c:hex(b[5],b[6],b[7]),a:b[8],dot:b[4]&64,T:b[4]&128,o:b[13]>>6,r:b[4]&32}}else throw 0;
    if(!q.H)throw 0;const f=1080/Math.max(240,q.H);return ok({cs:q.l*f/2.25,cg:q.g*f-4,ct:Math.max(1,q.t*f),ca:q.a/2.55,xs:s===6?4:s===1||s===3?2:s>6?3:q.T?1:0,cd:q.dot||s===6,co:q.o,cot:1,cc:q.c,cx:[0,1,2,7].includes(s),cr:q.r})},
  // writes the CSGO-xxxxx kind that counts in pixels
  write(){const s=[+S.cx?0:4,+S.cx?0:4,+S.cx?1:3,+S.cx?7:8,6][+S.xs],p=v=>clamp(Math.round(v),0,255),c=[1,3,5].map(i=>parseInt(S.cc.substr(i,2),16)),t=clamp(Math.round(+S.xs===4?S.cds:S.ct),1,31),n=(t<<23)|(14<<12),b=[0,4,s|(+S.cr?16:0)|(+S.cd?64:0)|(+S.xs===1?128:0),...c,p(S.ca*2.55),p(4+ +S.cg),p(S.cs*2.25),60,n&255,n>>8&255,n>>16&255,n>>>24&255|(+S.co?16:0),1080&255,1080>>8,0,0];b[0]=b.reduce((a,v)=>a+v,0)%256;
    let v=BigInt('0x'+b.map(q=>q.toString(16).padStart(2,'0')).join('')),o='';for(let i=0;i<25;i++){o+=this.abc[Number(v%57n)];v/=57n}return'CSGO-'+o.match(/.{5}/g).join('-')}};
