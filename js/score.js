// The scoreboard you hold a key for (Tab unless changed), in every mode. Deathmatch keeps its own count in dm.js, a duel is counted here.
// k, d: kills and deaths, you first. dmg: damage of the rounds before this one, the round being played is in RD.
const BOARD=(()=>{
// sk, sd: the same for the four seats of a team match
let on=false,was='',k=[0,0],d=[0,0],dmg=[0,0],sk=[0,0,0,0],sd=[0,0,0,0];
const pc=(a,b)=>b?Math.round(a/b*100)+'%':'None yet';
const side=(t,n,l)=>[[t+', '+n+(n===1?' round':' rounds')],...l.filter(q=>q[0]).map(([n,i,me])=>[n,!!me,sk[i],sd[i]]).sort((a,b)=>b[2]-a[2]||a[3]-b[3])];
const rows=()=>{if(DM.team){const[a,b,m]=DM.all;return{h:['Kills','Deaths'],r:[...side('Your team',G.sc[0],[[net.name||'You',net.room?net.room.id:0,1],[m.name,m.id]]),...side('Rivals',G.sc[1],[[a.name,a.id],[b.name,b.id]])]}}
  if(DM.on)return{h:['Kills','Deaths'],r:DM.rank().map(q=>[q.name,!!q.me,q.k,q.d])};
  if(G.cfg.range)return{h:['Targets','Shots','Hits'],r:[['You',true,G.sc[0],ST.shots,ST.hits]]};
  const w=[RD.dealt||0,RD.took||0],r=[0,1].map(i=>[$('#n'+i).textContent,!i,G.sc[i],k[i],d[i],Math.round(dmg[i]+w[i])]);if(G.sc[1]>G.sc[0])r.reverse();return{h:['Rounds','Kills','Deaths','Damage'],r}};
const cell=(t,x)=>{const e=document.createElement(t);e.textContent=x;return e};
function draw(){const e=$('#board');if(e.hidden===on)e.hidden=!on;if(!on){was='';return}
  const c=G.cfg,{h,r}=rows(),head=(c.range?'Practice range':DM.team?(DM.all[2].name?2:1)+'v'+(DM.all[1].name?2:1):DM.ffa?'Free for all':DM.on?'Deathmatch':'Duel')+', '+MAPS[G.mapI].name,sub=c.range?'':'First to '+(DM.on&&!DM.team?c.dk+' kills':c.to+' rounds'),foot='Your accuracy: '+pc(ST.hits,ST.shots)+'. Hits to the head: '+pc(ST.heads,ST.hits)+'.',key=JSON.stringify([h,r,head,sub,foot]);
  if(key===was)return;was=key;$('#bdh').textContent=head;$('#bds').textContent=sub;$('#bdf').textContent=foot;
  const t=document.createElement('tr');t.append(cell('th',''),...h.map(x=>cell('th',x)));$('#bdt thead').replaceChildren(t);
  $('#bdt tbody').replaceChildren(...r.map(([n,me,...v])=>{const l=document.createElement('tr');l.className=me===undefined?'side':me?'me':'';l.append(cell('th',n),...v.map(x=>cell('td',x)));return l}))}
return{draw,get on(){return on},show(v){v=!!v&&G.on&&G.st!=='end';if(v===on)return;on=v;draw()},
  start(){k=[0,0];d=[0,0];dmg=[0,0];sk=[0,0,0,0];sd=[0,0,0,0];RD={};this.show(0)},
  // a new round is about to clear RD
  round(){dmg[0]+=RD.dealt||0;dmg[1]+=RD.took||0},
  // a team match: seat a got seat b
  seat(a,b){if(b in sd)sd[b]++;if(Number.isInteger(a)&&a in sk&&a!==b)sk[a]++},
  // i: who died, 0 you, 1 them. own: by their own fire
  died(i,own){d[i]++;if(!own)k[1-i]++}}})();
