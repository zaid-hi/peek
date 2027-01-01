// What the game does about weapons and arenas that are not here yet (js/load.js says why that happens).
// A gun or knife on its way: another of its kind stands in, and the real one takes its place the moment it is ready. A match waits behind the loading bar for its arena and the guns it starts with.
const Late=(()=>{const ALL=!Load.P||Load.all,fitted=new Set(),J={},WEP=[...Object.keys(HOLD),...Object.keys(LUX)],piece=k=>(HOLD[k]?'g_':'k_')+k;
 const fit=k=>ALL||!WEP.includes(k)||fitted.has(k);
 // ---- stand-ins. Its parts get the names the animations know, so any reload can play on them
 {const kg=Kit.gun,mk=Knife.make,ps=k=>GUNS[k].c==='pistol';
  const kin=k=>{const L=Object.keys(Kit.guns);return L.find(q=>GUNS[q].c===GUNS[k].c)||L.find(q=>ps(q)===ps(k))||L[0]};
  Kit.gun=function(k,u='me'){if(this.here(k)||!HOLD[k])return kg.call(this,k,u);const g=kg.call(this,kin(k),u),own=n=>/^(body|frame)$/.test(n)?ps(k)?'frame':'body':/^(slide|ch)$/.test(n)?/^(m4s?|mp9|p90)$/.test(k)?'ch':'slide':n;for(const c of g.children)c.name=own(c.name);return g};
  Knife.make=function(k,u='me',gh=0){return mk.call(this,Kit.here(k)?k:LUX[k].base,u,gh)}}
 // whoever is about to hold one that is missing asks for it
 {const P=Soldier.prototype,sg=P.setGun,sh=View.prototype.show;P.setGun=function(k){if(!fit(k))want(k);return sg.call(this,k)};View.prototype.show=function(k){if(!fit(k))want(k);return sh.call(this,k)}}
 // its shaders are made ready beside the running game, so the first picture with it in does not take longer
 const warm=async k=>{if(!R.compileAsync)return;const t=R.getRenderTarget(),L=[];R.setRenderTarget(post.rt);try{L.push(R.compileAsync(Kit.gun(k,'foe'),cam,W.scene),R.compileAsync(Kit.gun(k),vcam,vs))}finally{R.setRenderTarget(t)}await Promise.race([Promise.all(L),wait(3000)])};
 const mark=(k,on)=>document.querySelectorAll('.cards [data-v="'+k+'"]').forEach(b=>on?b.setAttribute('aria-busy','true'):b.removeAttribute('aria-busy'));
 // the real one goes wherever its stand-in was
 const put=(o,g)=>{g.visible=o.visible;g.position.copy(o.position);g.quaternion.copy(o.quaternion);const p=o.parent;if(p){p.remove(o);p.add(g)}return g};
 function swapIn(k){fitted.add(k);
  if(HOLD[k]){const U=V.k[k].userData;U.gun=put(U.gun,Kit.gun(k));for(const n in U.P)delete U.P[n];for(const c of U.gun.children)U.P[c.name]=c}
  else{const o=V.k[k],n=V.k[k]=put(o,Knife.make(k));if(V.cur===o)V.cur=n;V.gh[k]=V.gh[k].map((g,i)=>put(g,Knife.make(k,'me',i+1)));LX.sh.filter(s=>s.k===k).forEach((s,i)=>s.m.geometry=LX.bit(k,i))}
  delete Soldier.gb[k];for(const s of Soldier.all)if(s.gc&&(s.gc[k]||s.gc['me'+k])){const had=s.gk===k,t=s.swT;if(had)s.gun.remove(s.gm);delete s.gc[k];delete s.gc['me'+k];if(had){s.gk=null;s.setGun(k);s.swT=t}}
  delete PIC.g[k];if(ENG.big)delete ENG.big.g[k];icons(R,[k]);for(const e of document.querySelectorAll('canvas.pic[data-k="'+k+'"]'))PIC.put(e);T.sl='';if(!$('#kit').hidden&&S.knife===k)ENG.look()}
 const make=k=>fit(k)?Promise.resolve():J[k]||(J[k]=(async()=>{mark(k,1);try{await Kit.make(k);await warm(k);swapIn(k)}catch(e){delete J[k];throw e}finally{mark(k,0)}})());
 const want=k=>make(k).catch(e=>console.warn('not ready:',k,e));
 // ---- waiting for a match
 let tok=null,q=[],bar=0;
 // the guns both players start with. c: the rules of the match about to begin
 const guns=c=>{const was=G.cfg,L=[];G.cfg=c;try{for(const[a,b]of[[S.prim,S.sec],net.live&&net.foeLo||[S.prim,S.sec]])L.push(...loadout(0,a,b))}finally{G.cfg=was}return[...new Set([...L,S.knife])].filter(k=>k&&!fit(k))};
 const end=()=>{tok=null;clearInterval(bar);document.body.classList.remove('loading')};
 // f runs at once if everything is here, otherwise as soon as it is, with the seconds that took. after: only in that case. False: it has to wait
 function go(c,f,after){if(tok)end();const L=guns(c),i=+c.map;if((ALL||W.ready(i))&&!L.length){f(0);return true}
  const t0=now(),me=tok={live:net.live,t:t0},parts=[...Load.parts(i),...L.map(piece)];q=[];$('#lm').textContent='Loading '+MAPS[i].name;LOADP(0);document.body.classList.add('loading');bar=setInterval(()=>LOADP(.03+.92*Load.done(parts)),100);
  Promise.all([W.need(i),...L.map(make)]).then(()=>{if(tok!==me)return;end();if(me.live&&!net.live)return;f((now()-t0)/1000);for(const g of q.splice(0))g();if(after)after()},
   e=>{if(tok!==me)return;console.error(e);end();net.leave();toMenu('Part of the game did not load. Check your internet and try again.')});return false}
 // giving up on it
 const quit=()=>{if(!tok)return;/* online that ends the match for the others too, so not by accident in the first moments */if(tok.live){if(now()-tok.t<3000)return;end();net.leave();toMenu();return}end();if(document.pointerLockElement)document.exitPointerLock();if(!G.on)toMenu()};
 addEventListener('keydown',e=>{if(!tok)return;if(e.key==='Escape')quit();else if(e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();e.stopImmediatePropagation()},true);
 // what the others say while you wait for a match that has begun is kept, apart from what only counts at that moment
 const hold=(m,f)=>{if(!tok)return false;if(['round','end','dead','deal','up','clock','re','gd'].includes(m.k)&&q.length<400)q.push(f);return true};
 // ---- everything else, quietly
 const DECK=[S.prim,S.sec,'awp','deagle','m4','glock','m4s','mp9','p250','scout','p90'],MAPQ=[0,1,2,9,10,11,15];
 function start(){SFX.load();if(ALL)return;for(const k of WEP)if(Kit.here(k))fitted.add(k);PIC.mine();
  Load.rest(['fine','snd2',piece(DECK[0]),piece(DECK[1]),...DECK.slice(2).map(piece),...MAPQ.flatMap(Load.parts),...Object.keys(LUX).map(piece)],()=>net.live&&G.on)}
 // one at a time what has arrived is got ready: weapons in the menu, between rounds and while you are down, arenas only in the menu
 let nt=0,busy=false;function tick(n){if(ALL||busy||tok||n-nt<350||REP.on||G.on&&G.st==='live'&&!me.dead)return;nt=n;let f=null;const k=[...DECK,...Object.keys(LUX)].find(k=>!fit(k)&&!J[k]&&Load.here(piece(k)));
  if(k)f=want(k);else if(!G.on){const k=MAPQ.flatMap(i=>Load.arena(i)).find(k=>!W.has[k]&&!W.kept_[k]&&Load.here(Load.photo(k)));if(k)f=W.mk(k).catch(()=>{})}if(f){busy=true;f.then(()=>{busy=false})}}
 Load.on=()=>SFX.load();
 return{fit,want,go,hold,end,start,tick,get on(){return!!tok},
  // only those of a list that are here, or all of them if none is
  some:L=>{const h=L.filter(fit);return h.length?h:L},
  // the arena a friend has picked, before they press Start
  arena(i){if(Number.isFinite(i)&&!G.on)W.need(arena(i)).catch(()=>{})}}})();
