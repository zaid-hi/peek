// Which key, mouse button or wheel turn does what. main.js asks BIND.of(code); the page for changing them is at the bottom.
// Codes are the browser's own key names (KeyW, ShiftLeft), plus Mouse0 to Mouse4, WheelUp, WheelDown, and Wheel for either way.
const BIND=(()=>{
const ACT=[['Moving','forward','Forward','KeyW'],['Moving','back','Back','KeyS'],['Moving','left','Left','KeyA'],['Moving','right','Right','KeyD'],['Moving','jump','Jump','Space'],['Moving','crouch','Crouch','KeyC','ControlLeft'],['Moving','walk','Walk silently','ShiftLeft'],
  ['Fighting','fire','Fire','Mouse0'],['Fighting','alt','Scope, stab or lob','Mouse2'],['Fighting','reload','Reload','KeyR'],['Fighting','inspect','Inspect','KeyF'],
  ['Weapons','main','Main gun','Digit1'],['Weapons','pistol','Pistol','Digit2'],['Weapons','knife','Knife','Digit3'],['Weapons','molotov','Power-up','Digit4'],['Weapons','last','Last weapon','KeyQ'],['Weapons','next','Next weapon','WheelDown'],['Weapons','prev','Previous weapon','WheelUp'],['Weapons','buy','Shop and guns','KeyB'],['Other','score','Scoreboard, while held','Tab'],['Other','clip','Save the last round as a clip','F5']];
const IDS=ACT.map(a=>a[1]),LAB={},STD={};for(const[,k,l,a,b='']of ACT){LAB[k]=l;STD[k]=[a,b]}
// Esc, F11, F12, Backspace, Delete and the Windows key are left out on purpose
const KEYS=/^(Key[A-Z]|Digit\d|Numpad(\d|Add|Subtract|Multiply|Divide|Decimal|Enter|Equal|Comma)|F([1-9]|10|1[3-9]|2[0-4])|Arrow(Up|Down|Left|Right)|(Control|Shift|Alt)(Left|Right)|Bracket(Left|Right)|Intl(Backslash|Ro|Yen)|Page(Up|Down)|Space|Tab|Enter|Insert|Home|End|CapsLock|Backquote|Minus|Equal|Backslash|Semicolon|Quote|Comma|Period|Slash|ScrollLock|Pause|NumLock|ContextMenu)$/,
  OK=c=>typeof c==='string'&&(KEYS.test(c)||/^(Mouse[0-4]|Wheel(Up|Down)?)$/.test(c));
let cur={},at={};
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
function keep(){at=Object.create(null);S.kb={};for(const k of IDS){for(const c of cur[k])if(c)at[c]=k;if(!same(cur[k],STD[k]))S.kb[k]=[...cur[k]]}}
// Saved keys can be damaged or out of date: a row that makes no sense goes back to standard, and no key ends up in two places. The player's own choices win.
function load(){const o=S.kb&&typeof S.kb==='object'&&!Array.isArray(S.kb)?S.kb:{},used=new Set();cur={};
  const taken=c=>used.has(c)||(c==='Wheel'?used.has('WheelUp')||used.has('WheelDown'):/^Wheel/.test(c)&&used.has('Wheel')),
    put=(k,l)=>cur[k]=l.map(c=>{if(!c||taken(c))return'';used.add(c);return c});
  for(const k of IDS){const l=Object.prototype.hasOwnProperty.call(o,k)&&o[k];if(Array.isArray(l)&&l.length===2&&l.every(c=>c===''||OK(c)))put(k,l)}
  for(const k of IDS)if(!cur[k])put(k,STD[k]);keep()}
// the old "mouse wheel jumps" setting becomes two ordinary choices, once
if('wj'in S){if(+S.wj)S.kb={...(S.kb&&typeof S.kb==='object'?S.kb:{}),jump:['Space','Wheel'],next:['',''],prev:['','']};delete S.wj;load();save()}else load();
// the right Ctrl key does what the left one does, until it gets its own job
const of=c=>at[c]||(c==='ControlRight'?at.ControlLeft:/^Wheel/.test(c)?at.Wheel:undefined);

/* ---------- names ---------- */
const NM={Mouse0:'Left click',Mouse1:'Middle click',Mouse2:'Right click',Mouse3:'Mouse 4',Mouse4:'Mouse 5',Wheel:'Mouse wheel',WheelUp:'Wheel up',WheelDown:'Wheel down',ControlLeft:'Ctrl',ControlRight:'Right Ctrl',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',AltLeft:'Left Alt',AltRight:'Right Alt',CapsLock:'Caps Lock',ScrollLock:'Scroll Lock',NumLock:'Num Lock',PageUp:'Page Up',PageDown:'Page Down',ContextMenu:'Menu key',
  ArrowUp:'Up arrow',ArrowDown:'Down arrow',ArrowLeft:'Left arrow',ArrowRight:'Right arrow',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',IntlBackslash:'<',IntlRo:'Ro',IntlYen:'Yen',
  NumpadAdd:'Numpad +',NumpadSubtract:'Numpad -',NumpadMultiply:'Numpad *',NumpadDivide:'Numpad /',NumpadDecimal:'Numpad .',NumpadEqual:'Numpad =',NumpadComma:'Numpad ,'};
let lay=null;
function name(c){if(/^(Key|Back[qs]|Minus|Equal|Bracket|Semi|Quote|Comma|Period|Slash|Intl)/.test(c)){let l='';try{l=lay&&lay.get(c)||''}catch(e){}l=l.trim();if(l){const u=l.toUpperCase();return u.length===l.length?u:l}}
  return NM[c]||c.replace(/^(Key|Digit)/,'').replace(/^Numpad/,'Numpad ')}
// one key to show for an action, a real key before the wheel. mid: in the middle of a sentence. Empty when it has none
function key(k,mid){const l=cur[k].filter(Boolean),c=l.find(c=>!/^Wheel/.test(c))||l[0];if(!c)return'';const n=name(c);return mid&&/^(Mouse|Wheel)/.test(c)?n.toLowerCase():n}
const keys=k=>cur[k].filter(Boolean).map(name).join(' or ');
// the list on the menu. "a b,c" shows the keys of a and b together, then those of c
function list(s){const r=s.split(',').map(g=>{const l=g.split(' ');if(l.length===1)return keys(l[0]);if(g==='next prev'&&at.WheelUp==='prev'&&at.WheelDown==='next'&&!cur.next[1]&&!cur.prev[1])return'wheel';const n=l.map(k=>key(k)).filter(Boolean);return n.join(n.some(x=>x.length>1)?', ':' ')}).filter(Boolean).join(', ');return r||'No key'}

/* ---------- changing them ---------- */
const left=k=>keys(k)?LAB[k]+' still has '+keys(k)+'.':LAB[k]+' has no key now.',
  stuck=()=>(keys('fire')?'':' You cannot shoot until Fire has a key.')+(['forward','back','left','right'].some(keys)?'':' You cannot move until the moving rows have keys.');
let told=()=>{};
function done(m){keep();save();draw();told();return m}
// Puts a code in slot 0 or 1 of an action, or empties the slot when code is ''. Returns what happened, in words for the player.
function set(k,i,c){if(!cur[k]||i!==0&&i!==1)return'';if(c&&!OK(c))return'That key cannot be used here. Pick another one.';
  if(!c){cur[k][i]='';return done(left(k)+stuck())}
  if(cur[k][i]===c)return name(c)+' is '+LAB[k]+' already.';
  let m=LAB[k]+' is now '+name(c)+'.';const old=at[c];
  if(old)cur[old]=cur[old].map(x=>x===c?'':x);
  // half of the wheel, or all of it, may be somewhere already
  const hit=new Set(old&&old!==k?[old]:[]);if(/^Wheel/.test(c))for(const q of IDS)cur[q]=cur[q].map((x,j)=>{if(q===k&&j===i||!/^Wheel/.test(x)||x!=='Wheel'&&c!=='Wheel')return x;if(q!==k)hit.add(q);return c==='Wheel'?'':c==='WheelUp'?'WheelDown':'WheelUp'});
  cur[k][i]=c;for(const q of hit)m+=' '+name(c)+' was '+LAB[q]+'. '+left(q);
  return done(m+stuck())}
function reset(){S.kb={};load();return done('All keys are back to standard.')}

/* ---------- the page ---------- */
let wait=null,ate='',ateM=false,ateW=0,mT=0;
const say=t=>{$('#bmsg').textContent=t},stop=e=>{e.preventDefault();e.stopImmediatePropagation()};
function draw(){for(const e of document.querySelectorAll('dt[data-k]'))e.textContent=list(e.dataset.k);
  for(const b of document.querySelectorAll('#blist button')){const k=b.dataset.a,i=+b.dataset.i,c=cur[k][i],w=wait&&wait.k===k&&wait.i===i;b.textContent=w?'Press a key':c?name(c):'None';b.classList.toggle('wait',!!w);b.classList.toggle('none',!c&&!w);b.parentElement.classList.toggle('nokey',!keys(k));b.setAttribute('aria-label',LAB[k]+(i?', second key: ':', first key: ')+b.textContent)}}
function ask(k,i){wait={k,i};draw();say('Press a key or mouse button for '+LAB[k]+', or turn the wheel. Esc cancels, Backspace clears.')}
function took(m){wait=null;draw();say(m)}
const open=()=>wait&&!$('#bset').hidden?wait:(wait=null);
function ui(f){told=f;
  let g='',box;for(const[h,k,l]of ACT){if(h!==g){g=h;const t=document.createElement('h3');t.textContent=h;box=document.createElement('div');box.setAttribute('role','group');box.setAttribute('aria-label',h);$('#blist').append(t,box)}
    const r=document.createElement('div'),s=document.createElement('span');r.className='kr';s.textContent=l;r.append(s);for(const i of[0,1]){const b=document.createElement('button');b.dataset.a=k;b.dataset.i=i;b.onclick=()=>{b.focus();ask(k,i)};r.append(b)}box.append(r)}
  $('#breset').onclick=()=>say(reset());
  // These run before everything else on the page. While a row waits, they take the key and nothing else hears it.
  // The same key held down or let go afterwards is swallowed too, or it would press the button again.
  addEventListener('keydown',e=>{const w=open();if(!w){if(ate===e.code&&e.repeat)stop(e);else ate='';return}
    stop(e);if(e.repeat)return;ate=e.code;if(e.code==='Escape'||e.key==='Escape')took('Nothing changed.');else if(e.code==='Backspace'||e.code==='Delete')took(set(w.k,w.i,''));else if(!OK(e.code))say('That key cannot be used here. Pick another one.');else took(set(w.k,w.i,e.code))},true);
  addEventListener('keyup',e=>{if(ate&&ate===e.code){ate='';stop(e)}},true);
  addEventListener('mousedown',e=>{const w=open();if(!w){ateM=false;return}stop(e);clearTimeout(mT);ateM=true;const c='Mouse'+e.button;if(OK(c))took(set(w.k,w.i,c))},true);
  for(const n of['mouseup','click','auxclick','contextmenu','dblclick'])addEventListener(n,e=>{if(!ateM||n==='click'&&!e.detail)return;stop(e);if(n==='mouseup'){clearTimeout(mT);mT=setTimeout(()=>ateM=false,120)}},true);
  addEventListener('wheel',e=>{const w=open(),t=performance.now();if(!w){if(t-ateW<300&&!$('#bset').hidden){ateW=t;stop(e)}return}stop(e);const d=e.deltaY||e.deltaX;if(!d)return;ateW=t;took(set(w.k,w.i,d>0?'WheelDown':'WheelUp'))},{capture:true,passive:false});
  addEventListener('blur',()=>{ate='';if(open())took('Nothing changed.')});
  try{if(navigator.keyboard&&navigator.keyboard.getLayoutMap)navigator.keyboard.getLayoutMap().then(m=>{lay=m;draw();told()}).catch(()=>{})}catch(e){}
  draw()}
return{set,reset,of,name,key,keys,list,ui,
  get all(){return JSON.parse(JSON.stringify(cur))},
  // keyboard keys in use, for the browser's key lock
  codes:()=>[...Object.keys(at).filter(c=>KEYS.test(c)),...(at.ControlLeft?['ControlRight']:[])],
  cancel(){if(wait)took('Nothing changed.')},hello(){wait=null;draw();say('Pick a box, then press the key you want.'+stuck())},get waiting(){return!!wait}}})();
