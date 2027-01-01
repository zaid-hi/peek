// Which piece of data/p is fetched when. The big pictures, models and sounds come in pieces (listed in data/parts.js): what the menu and the first match need first, the rest quietly afterwards.
// ?all=1 fetches everything but the characters before the menu, as it used to be. A page opened from disk does that too, there is nothing to save there (?all=0 for the pieces).
window.ASSETS=window.ASSETS||{};
var Load=(()=>{const P=typeof PARTS==='undefined'?null:PARTS,/* a character's body (c_...) is never fetched ahead: only when somebody in the match wears it (Kit.body in js/body.js) */own=p=>!p.startsWith('c_'),Q=new URLSearchParams(location.search),a=Q.get('all'),all=!!P&&(a==='1'||a!=='0'&&location.protocol==='file:'),at={},J={},keys={},bg=[],gone={};let now=0,low=0,busy=()=>false,open=false;
 for(const p in P||{})for(const k of keys[p]=P[p][2].split(' '))at[k]=p;
 // what each arena shows. base: the surfaces they all share. This is also the one list of the arenas you can pick (Load.list), by their place in MAPS in js/maps.js:
 // a new arena is a line here, its two layouts at the end of MAPS, its button in index.html and its picture in data/arenas
 const BASE=['plastered_wall','damaged_plaster','concrete_wall_008','weathered_brown_planks','painted_metal_shutter'],SKY={sky2:'sky0',sky3:'sky1'},PROPS=['mcrate','barrel','barrier'],PAIR=15,
  A={0:['base','clay_roof_tiles_02','concrete_pavers_02',...PROPS,'sky0'],1:['base','clay_roof_tiles_02','asphalt_04',...PROPS,'sky1'],2:['base','clay_roof_tiles_02','rock_tile_floor',...PROPS,'sky0'],
   9:['base','clay_roof_tiles_02','asphalt_04','sky3'],10:['base','clay_roof_tiles_02','concrete_pavers_02','barrier','sky0'],11:['base','asphalt_04','barrel','barrier','sky2'],15:['base','clay_roof_tiles_02','asphalt_04',...PROPS,'sky0'],17:['base','clay_roof_tiles_02','rock_tile_floor','concrete_pavers_02',...PROPS,'sky0'],19:['base','clay_roof_tiles_02','concrete_pavers_02','rock_tile_floor','barrier','sky1']};
 // one piece. A request that fails is tried again, at once at first, then every quarter of a minute, for as long as it takes.
 // Not a character's body: after four tries that one is given up. Whoever wears it stays the soldier (Kit.body in js/body.js) and nothing else waits behind it.
 // If somebody still wears it a minute later it gets four more tries, for a connection that was only gone for a moment, and after those it is left alone for good
 const send=j=>{const s=document.createElement('script');j.on=1;j.t=0;s.src='data/p/'+j.p+'.js?v='+P[j.p][0]+(j.n?'&r='+j.n:'');s.async=true;s.fetchPriority=j.now?'high':'low';
   const bad=()=>{s.remove();j.n++;if(j.n>3&&!own(j.p)){delete J[j.p];gone[j.p]={t:Date.now(),n:(gone[j.p]?gone[j.p].n:0)+1};if(j.now)now--;if(j.bg)low--;j.ok();pump();return}if(j.n>2&&j.now&&own(j.p))T.slow(true);j.t=setTimeout(()=>send(j),Math.min(15000,300*2**j.n))};
   s.onerror=bad;s.onload=()=>{/* a login page of a hotel network also loads, but brings nothing */if(!ASSETS['#'+j.p])return bad();s.remove();j.here=1;if(j.now)now--;if(j.bg)low--;if(j.n>2)T.slow(false);j.ok();if(T.on)T.on(j.p);pump()};document.head.append(s)};
 // the quiet ones wait until the menu is up and while something is needed now, and go one at a time during an online match
 const pump=()=>{while(open&&bg.length&&!now&&low<(busy()?1:2)){const j=bg.shift();if(j.on)continue;j.bg=1;low++;send(j)}};
 // on: called for every piece that arrives. slow: says so on the loading screen while one keeps failing
 const T={P,all,on:null,
  slow(v){const e=document.getElementById('lm'),w='Your connection is slow or gone. Still trying.';if(!e)return;if(v){if(e.textContent!==w)T.said=e.textContent;e.textContent=w}else if(e.textContent===w)e.textContent=T.said||'Loading'},
  get(p,q=1){if(!P||!P[p]||gone[p]&&(gone[p].n>1||Date.now()-gone[p].t<6e4))return Promise.resolve();let j=J[p];if(!j){j=J[p]={p,n:0};j.done=new Promise(r=>j.ok=r)}if(j.here)return j.done;
   if(q){if(!j.now){j.now=1;now++}if(!j.on)send(j);else if(j.t){clearTimeout(j.t);send(j)}}else if(!j.on&&!bg.includes(j)){bg.push(j);pump()}return j.done},
  here:p=>!P||!P[p]||!!(J[p]&&J[p].here),
  has:k=>P?k in at:k in ASSETS,
  asset:(k,q)=>T.get(at[k],q),
  // relief that is not here yet: a flat stand-in will do
  later:k=>!!P&&at[k]==='fine'&&!T.first.includes('fine')&&!T.here('fine'),
  BASE,photo:k=>SKY[k]||k,
  // which arena a layout belongs to, and the deathmatch layout of an arena. The first three arenas have a deathmatch layout three further on and one for four players six further on,
  // the next three a deathmatch layout three further on; every arena since (from PAIR) is followed at once by its deathmatch layout. A place in MAPS never changes: saved clips and links hold it
  list:Object.keys(A).map(Number),kin:i=>i<9?i%3:i<12?i:i<PAIR?i-3:i-(i-PAIR)%2,big:m=>+m+(m<PAIR?3:1),
  arena:i=>A[T.kin(i)],
  parts:i=>A[T.kin(i)].flatMap(k=>k==='base'?BASE:SKY[k]||k),
  arenas:()=>all?Object.keys(A).map(Number):[T.map],
  // how much of these pieces is here, 0 to 1
  done(L){let h=0,n=1;for(const p of new Set(L))if(P[p]){n+=P[p][1];if(T.here(p))h+=P[p][1]}return h/n},
  // the rest, in this order. q: true while a match online should not be disturbed
  rest(L,q){busy=q;open=true;pump();if(!P||navigator.connection&&navigator.connection.saveData)return;for(const p of new Set([...L,...Object.keys(P).filter(own)]))if(!T.here(p))T.get(p,0)},pump};
 if(!P){T.map=0;T.first=T.guns=[];T.count=0;return T}
 // the first ones: from what this player has saved, or from the invite or clip link (its arena is in it)
 let S={},old=false;try{const s=localStorage.getItem('peek');old=!!s;S=JSON.parse(s)||{}}catch(e){}
 const h=/^#clip=\d+\.(\d+)\./.exec(location.hash),m=h?h[1]%100:Q.get('join')&&Q.get('m')||S.map;T.map=A[+m]?+m:0;T.guns=[at[S.prim+'.glb']?S.prim:'ak',at[S.sec+'.glb']?S.sec:'usp'];if(S.mode==='snipe'&&!/awp|scout/.test(T.guns[0]))T.guns.push('awp');
 if(all)T.guns=Object.keys(P).filter(p=>p.startsWith('g_')).map(p=>p.slice(2));T.knives=all?Object.keys(P).filter(p=>p.startsWith('k_')).map(p=>p.slice(2)):P['k_'+S.knife]?[S.knife]:[];
 T.first=[...new Set(all?Object.keys(P).filter(own):['soldier','snd',...T.guns.map(g=>'g_'+g),...T.parts(T.map),...T.knives.map(k=>'k_'+k),...(old?['fine']:[]),/* the body this player picked, if it is not the soldier */...(typeof S.char==='string'&&P['c_'+S.char]?['c_'+S.char]:[])])];T.count=T.first.reduce((n,p)=>n+keys[p].filter(k=>!k.endsWith('.snd')).length,0);
 if(window.LOADP&&LOADP.more)LOADP.more(Object.fromEntries(T.first.map(p=>['data/p/'+p+'.js',P[p][1]])));
 for(const p of T.first)T.get(p);addEventListener('online',()=>{for(const p in J){const j=J[p];if(j.t&&!j.here){clearTimeout(j.t);send(j)}}});return T})();
