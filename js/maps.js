// Arenas. Every layout is written for one half and turned 180 degrees for the other, so both sides are identical.
// solid: [x, z, width, depth, height, look, bottom]
const MAPS=[
 {name:'Courtyard',sky:'sky0',sun:[.42,.8,.36],sunC:'#fff0d8',sunI:3.5,exp:.92,W:16,L:26,floor:'concrete_pavers_02',fs:.32,paint:{c1:'#cdbfa3',c2:'#86988f',band:1.15,wear:.56},spawn:[1.2,11.4],
  mid:[[0,0,3.4,.7,3.1,'plaster']],
  half:[[-5.3,4.1,1.3,1.3,1.3,'crate'],[-5.25,4.15,1.05,1.05,1.05,'crate',1.3],[-3.95,4.35,1.2,1.2,1.2,'crate'],[4.7,5.4,.6,3,3.1,'plaster'],[.8,7.6,1.55,.45,1.1,'barrier'],[7.2,2.1,.56,.56,.88,'barrel'],[7.25,2.8,.56,.56,.88,'barrel'],[-2.6,9.2,1.24,.52,.46,'mcrate'],[-7.4,8.6,1.2,1.2,1.2,'crate']]},
 {name:'Depot',sky:'sky1',sun:[-.62,.42,.5],sunC:'#ffd9a8',sunI:4,exp:1,W:15,L:34,floor:'asphalt_04',fs:.3,paint:{c1:'#bfb6a4',c2:'#a88e5e',band:1.15,wear:.7},spawn:[3.4,15.4],
  mid:[],
  half:[[2.3,3.6,2.44,6.06,2.6,'boxr'],[-5.9,5.2,2.44,6.06,2.6,'boxb'],[-.1,9.4,1.55,.45,1.1,'barrier'],[6.6,8.4,1.3,1.3,1.3,'crate'],[-2.6,7.4,1.24,.52,.46,'mcrate'],[-2.6,7.4,1.24,.52,.46,'mcrate',.46],[5.2,2.3,.56,.56,.88,'barrel'],[2.6,11.6,1.2,1.2,1.2,'crate'],[-6.6,12.6,1.55,.45,1.1,'barrier']]},
 {name:'Passage',sky:'sky0',sun:[.5,.86,-.28],sunC:'#fff0d8',sunI:3.5,exp:.92,W:10.4,L:30,floor:'rock_tile_floor',fs:.36,paint:{c1:'#aeb8b1',c2:'#cdbf9f',band:1.15,wear:.5},spawn:[-3.2,13.4],
  mid:[[0,0,1.3,1.3,1.3,'crate']],
  half:[[-4.55,4.6,1.3,.5,3.2,'plaster'],[-3.1,4.6,1.6,.5,1.05,'plaster'],[-3.1,4.6,1.6,.5,1.25,'plaster',1.95],[-.65,4.6,3.3,.5,3.2,'plaster'],[1.8,4.6,1.6,.5,.95,'plaster',2.25],[3.9,4.6,2.6,.5,3.2,'plaster'],[-4.1,1.3,1.2,1.2,1.2,'crate'],[2.7,9.4,1.55,.45,1.1,'barrier'],[-1.6,8.6,1.3,1.3,1.3,'crate'],[4.6,7.6,.56,.56,.88,'barrel']]}
];
// Deathmatch has arenas of its own, about three times the floor: houses, longer lanes and always more than one way round. Same places, same surfaces, so nothing extra to load
MAPS.push(
 {...MAPS[0],W:30,L:42,spawn:[2,19.4],
  mid:[[0,0,5.5,6.5,8.4,'house']],
  half:[[-9,11.5,6,6.5,8.2,'house'],[6.5,8,.6,5,3.1,'plaster'],[10.5,13.2,5,.6,3.1,'plaster'],[.4,12.6,4.5,.5,1.05,'plaster'],[-11,4.4,4,.6,3.1,'plaster'],[-5.3,5.1,1.3,1.3,1.3,'crate'],[-5.25,5.15,1.05,1.05,1.05,'crate',1.3],[-3.95,5.35,1.2,1.2,1.2,'crate'],
   [10,4.6,1.55,.45,1.1,'barrier'],[14.2,9.6,.56,.56,.88,'barrel'],[14.25,10.3,.56,.56,.88,'barrel'],[14.1,17,1.3,1.3,1.3,'crate'],[12.8,17.3,1.1,1.1,1.1,'crate'],[-3.2,16.8,1.24,.52,.46,'mcrate'],[-14.2,8.6,1.2,1.2,1.2,'crate'],[5.6,17,1.3,1.3,1.3,'crate'],[5.6,17,1.05,1.05,1.05,'crate',1.3],[-8,18,1.55,.45,1.1,'barrier'],[2.9,8.6,1.2,1.2,1.2,'crate']]},
 {...MAPS[1],W:30,L:50,spawn:[4,23.4],
  mid:[[0,0,2.44,6.06,2.6,'boxr'],[0,0,2.44,6.06,2.6,'boxb',2.6]],
  half:[[-10,13,6.4,8,8.2,'house'],[5.2,4.8,2.44,6.06,2.6,'boxr'],[9.4,5.6,2.44,6.06,2.6,'boxb'],[9.4,5.6,2.44,6.06,2.6,'boxr',2.6],[-5.4,4.4,2.44,6.06,2.6,'boxb'],[-10.6,4,2.44,6.06,2.6,'boxr'],[1.9,13,2.44,6.06,2.6,'boxr'],[6.6,15.4,2.44,6.06,2.6,'boxb'],[12.5,14,2.44,6.06,2.6,'boxr'],[12.5,14,2.44,6.06,2.6,'boxb',2.6],
   [-2.2,9.4,1.55,.45,1.1,'barrier'],[-1.4,18.4,1.55,.45,1.1,'barrier'],[-4.6,12.6,1.3,1.3,1.3,'crate'],[-4.6,13.95,1.2,1.2,1.2,'crate'],[9.6,20.6,1.3,1.3,1.3,'crate'],[-13.8,21,1.2,1.2,1.2,'crate'],[-7.6,20.4,1.24,.52,.46,'mcrate'],[-7.6,20.4,1.24,.52,.46,'mcrate',.46],[14.2,3.2,.56,.56,.88,'barrel'],[14.2,3.9,.56,.56,.88,'barrel'],[4,10,.56,.56,.88,'barrel']]},
 {...MAPS[2],W:26,L:40,spawn:[-4,18.6],
  mid:[[0,0,1.4,1.4,1.4,'crate']],
  half:[[-11.6,6.5,2.8,.5,3.2,'plaster'],[-9.3,6.5,1.8,.5,1.05,'plaster'],[-9.3,6.5,1.8,.5,1.25,'plaster',1.95],[-5.9,6.5,5,.5,3.2,'plaster'],[-2.5,6.5,1.8,.5,.95,'plaster',2.25],[1.3,6.5,5.8,.5,3.2,'plaster'],[9,6.5,4,.5,3.2,'plaster'],[12,6.5,2,.5,.95,'plaster',2.25],
   [6.6,12.8,5.4,6,8,'house'],[-6,10.4,.5,7.3,3.2,'plaster'],[-8.8,1.9,4.2,3.8,8.3,'house'],[4.6,2.9,.5,3.6,3.2,'plaster'],[-3.1,3.4,1.3,1.3,1.3,'crate'],[-3.05,3.45,1.05,1.05,1.05,'crate',1.3],[12.4,9,.56,.56,.88,'barrel'],[11.8,9.4,.56,.56,.88,'barrel'],[-.6,10.8,1.55,.45,1.1,'barrier'],[-10.4,13.6,1.3,1.3,1.3,'crate'],[-9.1,13.9,1.1,1.1,1.1,'crate'],[-1.4,15,1.24,.52,.46,'mcrate'],[1.6,16.4,1.2,1.2,1.2,'crate'],[12.2,18,1.2,1.2,1.2,'crate']]});
MAPS.slice(3).forEach((M,i)=>M.of=i);
// Two covered starts and a lane around either edge of each four-player arena.
for(const M of MAPS.slice(3,6)){
  const x=M.W/2+2.5,z=M.L/2,half=M.half.slice();
  half.push([0,z+1,10,.65,3.2,'plaster'],[-8,z+2,1.55,.45,1.1,'barrier'],
    [8,z+2,1.3,1.3,1.3,'crate'],[8,z+2,1.1,1.1,1.1,'crate',1.3],
    [-x,z-4,3,.6,3.1,'plaster'],[x,z-9,1.55,.45,1.1,'barrier']);
  if(M.of===1)half.push([x,2,2.44,6.06,2.6,'boxb']);
  else if(M.of===0)half.push([x,3,3.6,4,8.2,'house']);
  else half.push([x,1,4,.55,3.2,'plaster'],[-x,9,1.3,1.3,1.3,'crate']);
  MAPS.push({...M,W:M.W+10,L:M.L+12,spawn:[3,z+4],half});
}
// Three places that look nothing like the first three, each as a small arena and a big deathmatch one. Ideas from the arenas people keep going back to: a rooftop with a raised pad,
// an emptied swimming pool you can drop into, four blocks in the snow. deck: raised floor you can stand on, step: a stair up to it. y0: where the ground by the walls is, pose: where the soldier on the menu stands
{const ROOF={name:'Rooftop',sky:'sky3',sun:[-.62,.38,.5],sunC:'#ffcfa6',sunI:3.9,fog:'#cbb3b6',exp:1,floor:'roof',fs:.3,paint:{c1:'#b4b3b0',c2:'#6b7480',band:.5,wear:.5},roof:13,dk:.9,deck:'pad',ds:.42,mat:{glassl:'glow'}},
 POOL={name:'Pool Party',sky:'sky0',sun:[.38,.86,.3],sunC:'#fff4e2',sunI:3.7,exp:.88,floor:'pool',fs:.5,paint:{c1:'#ece4d6',c2:'#4f9aa3',band:2.3,wear:.3},dk:1.2,deck:'concrete_pavers_02',ds:.32,side:'pool',y0:1.2,H:5.8},
 SNOW={name:'Snowyard',sky:'sky2',sun:[.44,.6,-.5],sunC:'#fff3e4',sunI:2.1,fog:'#d3dbe2',far:[16,95],exp:.86,floor:'snowf',fs:.3,paint:{c1:'#8d9aa3',c2:'#5d6b78',band:1.15,wear:.55},snow:1,mat:{tile:'snow',cap:'snow'}};
MAPS.push(
 {...ROOF,W:16,L:28,spawn:[-1.6,12.6],pose:[1.6,10.9],
  mid:[[0,0,5,5,.9,'deck']],
  half:[[0,2.85,2.6,.7,.45,'step'],[2.85,0,.7,2.6,.45,'step'],[.3,8.6,3.6,2.3,2.7,'plaster'],[-5.7,5.1,2.1,2.1,2.3,'tank'],[5.2,5.3,2,1.2,1.35,'ac'],[-5,10,1.2,1.9,1.35,'ac'],[6.3,9.6,.8,3,.95,'duct'],[-6.9,.9,1.2,1.2,1.2,'crate'],[1.5,1.5,1.3,.6,.9,'duct',.9]]},
 {...POOL,W:18,L:28,spawn:[-1.8,12.7],pose:[4.6,9.6],
  mid:[[0,0,2.8,.5,2.7,'tilew']],
  half:[[7,0,4,28,1.2,'deck'],[0,10,10,8,1.2,'deck'],[3.3,5.7,2.6,.6,.8,'step'],[3.3,5.1,2.6,.6,.4,'step'],[4.7,-2.4,.6,2.2,.8,'step'],[4.1,-2.4,.6,2.2,.4,'step'],
   [0,9.4,4.2,.5,2.5,'plaster',1.2],[-5.9,7.3,2.4,.8,.95,'planter',1.2],[7.6,5.2,.8,2.6,.95,'planter',1.2],[5.7,10.7,1.2,1.2,1.2,'crate',1.2],[6.6,.9,.6,2.6,2.5,'plaster',1.2],[-7.1,3.4,.14,.14,2.3,'shade',1.2],[-7.4,11.2,.14,.14,2.3,'shade',1.2],[-2.6,2.7,1.2,1.2,1.2,'crate'],[1.1,3.3,1.55,.45,1.1,'barrier']]},
 {...SNOW,W:18,L:28,spawn:[4.2,12.7],pose:[1,10.6],
  mid:[[0,0,1.5,1.5,3,'plaster']],
  half:[[4.3,4.6,4.4,4.2,3.1,'plaster'],[-3.2,5.1,2.44,6.06,2.6,'boxr'],[-5.66,5.1,2.44,6.06,2.6,'boxb'],[2.7,9.3,1.55,.45,1.1,'barrier'],[7.9,1.4,1.2,1.2,1.2,'crate'],[-8.2,9.6,1.3,1.3,1.3,'crate'],[-2.7,10.6,1.3,1.3,1.3,'crate'],[.3,3.4,.56,.56,.88,'barrel'],[8.3,8.9,.56,.56,.88,'barrel']]},
 {...ROOF,W:30,L:42,spawn:[4,19.4],
  mid:[[0,0,7,7,.9,'deck'],[0,0,1.6,1.6,1.3,'ac',.9]],
  half:[[0,3.85,3.4,.7,.45,'step'],[3.85,0,.7,3.4,.45,'step'],[2.3,2.3,1.3,.6,.9,'duct',.9],[-8.8,6.6,4.8,4,3.1,'plaster'],[7,8.4,2.8,2.8,2.6,'tank'],[1,12.6,5.4,2.6,2.8,'plaster'],[10.8,3.2,1.2,2.4,1.4,'ac'],[-2.8,7.8,2.4,1.2,1.4,'ac'],[11.6,13,2.4,1.3,1.4,'ac'],[-13.4,12.4,.8,4.4,.95,'duct'],[7.4,17.2,4.4,.8,.95,'duct'],[-9,15.4,2.4,2.4,2.3,'tank'],[-13.4,2.4,1.3,1.3,1.4,'ac'],[-4.2,17.4,1.3,1.3,1.3,'crate'],[-4.2,17.4,1.05,1.05,1.05,'crate',1.3],[6.4,12.7,1.2,1.2,1.2,'crate'],[13.9,8.2,1.2,1.2,1.2,'crate']]},
 {...POOL,W:32,L:44,spawn:[3,20],
  mid:[[0,0,5,5,1.2,'deck'],[0,0,.6,3,2.5,'plaster',1.2]],
  half:[[12,0,8,44,1.2,'deck'],[0,16,16,12,1.2,'deck'],[4.6,9.7,3.4,.6,.8,'step'],[4.6,9.1,3.4,.6,.4,'step'],[7.7,-4,.6,3,.8,'step'],[7.1,-4,.6,3,.4,'step'],[0,2.8,2.6,.6,.8,'step'],[0,3.4,2.6,.6,.4,'step'],
   [-5.4,6.6,.5,4,2.7,'tilew'],[5.3,3.4,2.6,.5,2.7,'tilew'],[1.4,7.2,1.3,1.3,1.3,'crate'],[-2.6,4.9,1.55,.45,1.1,'barrier'],
   [-1.6,15.4,6,4,3.1,'plaster',1.2],[11.6,4.6,3.4,4.4,3.1,'plaster',1.2],[9.2,13.4,.6,4.2,2.6,'plaster',1.2],[-9.6,10.9,2.6,.8,.95,'planter',1.2],[5,12.4,2.6,.8,.95,'planter',1.2],[-9.6,16.4,.8,2.6,.95,'planter',1.2],[13.6,10.6,1.2,1.2,1.2,'crate',1.2],[6,18.2,1.3,1.3,1.3,'crate',1.2],[-12.8,8.4,.14,.14,2.3,'shade',1.2],[-13,13.6,.14,.14,2.3,'shade',1.2],[13.2,17.6,.14,.14,2.3,'shade',1.2],[-13.6,18.8,2.4,.8,.95,'planter',1.2],[9.4,-1.4,1.2,1.2,1.2,'crate',1.2]]},
 {...SNOW,W:32,L:44,spawn:[4.6,20.2],
  mid:[[0,0,5.6,5.6,8.2,'house']],
  half:[[-9.6,8.4,6,6.2,8.4,'house'],[9.9,0,4.4,4.2,3.1,'plaster'],[1.5,9.4,2.44,6.06,2.6,'boxr'],[3.96,9.4,2.44,6.06,2.6,'boxb'],[3.96,9.4,2.44,6.06,2.6,'boxr',2.6],[10.6,8.8,3.6,3.8,3.1,'plaster'],[-3,15.8,4.6,2.6,3.1,'plaster'],[9.4,16.6,6.06,2.44,2.6,'plaster'],[-12.4,16.4,2.44,6.06,2.6,'boxb'],
   [-4.4,8.2,1.3,1.3,1.3,'crate'],[-5.2,3.6,1.55,.45,1.1,'barrier'],[14.6,4.4,1.3,1.3,1.3,'crate'],[14.6,4.4,1.05,1.05,1.05,'crate',1.3],[6.6,4,1.2,1.2,1.2,'crate'],[-7.6,17.4,1.3,1.3,1.3,'crate'],[2.6,18.4,1.55,.45,1.1,'barrier'],[14.8,12.4,.56,.56,.88,'barrel'],[14.4,13,.56,.56,.88,'barrel'],[-14.8,6,1.2,1.2,1.2,'crate'],[6.6,13.6,.56,.56,.88,'barrel']]});
MAPS.slice(12).forEach((M,i)=>M.of=i+9)}
// An arena added since those: its duel layout, then its deathmatch layout straight after it, with the same walls. Always both, always at the end: a place in MAPS is what
// saved clips, links and friends' pages hold, so it can never change (Load.kin in js/load.js). The arena also needs its line in the list in js/load.js, a button in index.html and a picture
const arenaPair=(duel,big)=>{MAPS.push(duel,{...big,of:MAPS.length})};
// Underpass: a yard with a road bridge across the middle, open sun at both ends and shade between the piers. Nobody gets up on the deck: its top is higher than a jump from anything here,
// and higher than a grapple or a teleport may go (GSET.grap.top). span: the bridge for an arena W wide and d deep, piers at every x, z from the middle, a beam across their heads and a parapet along the edge.
// hazard: stripes round the foot of each pier. deco: see World.fittings. lid: as high as feet may go, so that a rocket jump cannot end on the deck (GAD.actor in js/gadget.js)
{const UNDER={name:'Underpass',sky:'sky0',sun:[.55,.7,.2],sunC:'#fff0d8',sunI:3.6,exp:.95,H:5.6,floor:'asphalt_04',fs:.3,paint:{c1:'#bdbab2',c2:'#5b6670',band:1.15,wear:.7},deco:'road',hazard:1,lid:5},
 span=(W,d,z,X)=>[...X.map(x=>[x,z,1.1,1.1,4.1,'pier']),[0,z,W+1,1.3,.5,'slab',4.1],[0,d/2-.18,W+1,.36,.9,'slab',5.7]];
arenaPair(
 {...UNDER,W:20,L:30,spawn:[3.5,13.6],pose:[-1.2,9.4],
  mid:[[0,0,1.55,.45,1.1,'barrier'],[0,0,21,11,1.1,'slab',4.6]],
  half:[...span(20,11,3.4,[-7.2,-2.4,2.4,7.2]),
   [-4.8,.7,1.3,1.3,1.3,'crate'],[4.7,1.7,1.55,.45,1.1,'barrier'],[-.9,2.4,.56,.56,.88,'barrel'],[7.6,.5,1.24,.52,.46,'mcrate'],[7.6,.5,1.24,.52,.46,'mcrate',.46],
   [2.6,9,3.6,.5,2.4,'pwall'],[-5.8,10.4,2.44,6.06,2.6,'boxb'],[6.3,7.6,1.3,1.3,1.3,'crate'],[6.35,7.65,1.05,1.05,1.05,'crate',1.3],[7.2,11.4,1.55,.45,1.1,'barrier'],[-1.6,11.9,1.24,.52,.46,'mcrate'],[8.7,9.4,.56,.56,.88,'barrel'],[-8.7,6.4,.56,.56,.88,'barrel'],[-2.6,6.9,1.55,.45,1.1,'barrier']]},
 {...UNDER,W:32,L:44,spawn:[4,20.4],
  mid:[[0,0,1.55,.45,1.1,'barrier'],[0,0,33,13,1.1,'slab',4.6]],
  half:[...span(32,13,4.2,[-12,-7.2,-2.4,2.4,7.2,12]),
   [-9.6,0,2.44,6.06,2.6,'boxr'],[-4.8,.8,1.3,1.3,1.3,'crate'],[4.7,1.9,1.55,.45,1.1,'barrier'],[-.9,2.7,.56,.56,.88,'barrel'],[13.6,.6,1.24,.52,.46,'mcrate'],[13.6,.6,1.24,.52,.46,'mcrate',.46],[5.4,5.6,1.2,1.2,1.2,'crate'],[-14.6,3,.56,.56,.88,'barrel'],
   [-10,15,6,7,8.2,'house'],[5.6,12.2,2.44,6.06,2.6,'boxb'],[-1.6,10,4,.5,2.4,'pwall'],[11.6,16.4,.5,5,2.4,'pwall'],[10.2,8.6,1.3,1.3,1.3,'crate'],[10.25,8.65,1.05,1.05,1.05,'crate',1.3],
   [1.8,16.6,1.55,.45,1.1,'barrier'],[-4.6,7.8,1.55,.45,1.1,'barrier'],[-3.2,19.6,1.24,.52,.46,'mcrate'],[14.9,10.8,.56,.56,.88,'barrel'],[-14.9,8.4,.56,.56,.88,'barrel'],[14.2,20.2,1.3,1.3,1.3,'crate'],[-1,14.4,1.2,1.2,1.2,'crate'],[-5.4,20.6,1.55,.45,1.1,'barrier']]})}
// Terraces: paved terraces on three levels joined by stairs, with low painted walls along their edges. dk2: how high the upper terrace is, pwall: a painted wall with a stone cap, any height,
// sideWall: the sides of raised floors and stairs are painted like the walls, lips: a stone lip along the top edge of every raised floor
// a flight of stairs as step boxes. cx, cz: its middle, across: its width, run: its length, dir: the way it climbs (n: towards +z, s, e: towards +x, w), from and to: the heights it joins, n: steps
const flight=(cx,cz,across,run,dir,from,to,n)=>{const o=[],r=run/n;for(let i=0;i<n;i++){const h=+(from+(to-from)*(i+1)/(n+1)).toFixed(3),t=(i+.5)/n-.5,al=(dir==='n'||dir==='e'?t:-t)*run;o.push(dir==='n'||dir==='s'?[cx,+(cz+al).toFixed(3),across,r,+(h-from).toFixed(3),'step',from]:[+(cx+al).toFixed(3),cz,r,across,+(h-from).toFixed(3),'step',from])}return o};
{const TERR={name:'Terraces',sky:'sky0',sun:[.42,.8,.36],sunC:'#fff0d8',sunI:3.5,exp:.92,floor:'rock_tile_floor',fs:.36,paint:{c1:'#e6d8bf',c2:'#b2654f',band:1.15,wear:.5},dk:.8,dk2:1.6,deck:'concrete_pavers_02',ds:.32,sideWall:1,lips:1};
arenaPair(
 {...TERR,W:18,L:28,spawn:[.5,12.4],pose:[4.6,4.4],
  mid:[[0,0,6,7,.8,'deck'],[0,0,3.4,.55,2.5,'pwall',.8]],
  half:[[0,10.5,6,7,.8,'deck'],[-6,8.5,6,11,1.6,'deck'],
   ...flight(-2.52,8.2,2.4,.96,'w',.8,1.6,3),...flight(3.48,9,2.4,.96,'w',0,.8,3),...flight(-1.4,6.52,2.4,.96,'n',0,.8,3),...flight(1.4,3.98,2.4,.96,'s',0,.8,3),...flight(3.48,-1.4,2.4,.96,'w',0,.8,3),...flight(-4.7,1.88,2.6,2.24,'n',0,1.6,7),
   [-7.6,3.22,2.8,.4,1,'pwall',1.6],[-3.22,11.7,.4,4.2,1,'pwall',1.6],[-3.22,5.1,.4,3.8,1,'pwall',1.6],[1.6,7.22,2.6,.4,1,'pwall',.8],[2.8,12.4,.4,3,1,'pwall',.8],[6.9,3.2,2.4,.5,2.4,'pwall'],
   [-7.5,11.6,1.3,1.3,1.3,'crate',1.6],[-6.9,7.1,2.2,.8,.95,'planter',1.6],[-.4,13.5,2.2,.8,.95,'planter',.8],[-1.7,10.3,1.2,1.2,1.2,'crate',.8],[-8.5,4.9,.8,2.2,.95,'planter',1.6],
   [5.6,6.8,1.55,.45,1.1,'barrier'],[8.3,10.2,.56,.56,.88,'barrel'],[8.3,10.9,.56,.56,.88,'barrel'],[5.2,12.6,1.3,1.3,1.3,'crate'],[8,.6,1.24,.52,.46,'mcrate'],[-2.3,2.9,1.2,.8,.95,'planter',.8],[-1.9,5,.56,.56,.88,'barrel'],[7.9,5.6,.8,2.2,.95,'planter']]},
 // deathmatch: a high terrace in two corners with a lower one beside it, a house in the other two, a stepped platform in the middle and a raised walk along each side
 {...TERR,W:32,L:44,spawn:[3,20],
  mid:[[0,0,10,9,.8,'deck'],[0,0,3.6,3.2,1.6,'deck'],[0,0,2.6,.45,1,'pwall',1.6]],
  half:[[-11.5,15.5,9,13,1.6,'deck'],[-3,18,8,8,.8,'deck'],[-14.25,-1,3.5,8,.8,'deck'],
   ...flight(-6.52,17,2.6,.96,'w',.8,1.6,3),...flight(-3,13.52,2.6,.96,'n',0,.8,3),...flight(1.48,19,2.6,.96,'w',0,.8,3),...flight(-13,7.88,2.8,2.24,'n',0,1.6,7),...flight(-5.88,11,2.6,2.24,'w',0,1.6,7),
   ...flight(2.28,0,2.2,.96,'w',.8,1.6,3),...flight(2.4,4.98,2.6,.96,'s',0,.8,3),...flight(5.48,-2,2.6,.96,'w',0,.8,3),...flight(-12.02,-1,2.6,.96,'w',0,.8,3),
   [-9.4,9.22,4.2,.4,1,'pwall',1.6],[-15.3,9.22,1.4,.4,1,'pwall',1.6],[-7.22,13.2,.4,1.6,1,'pwall',1.6],[-7.22,20.2,.4,3.4,1,'pwall',1.6],
   [-.4,14.22,2.4,.4,1,'pwall',.8],[-5.9,14.22,2.2,.4,1,'pwall',.8],[.78,15.5,.4,2.6,1,'pwall',.8],[.78,21.2,.4,1.5,1,'pwall',.8],
   [-4.78,-1.6,.4,3,1,'pwall',.8],[-12.72,1.9,.4,2.2,1,'pwall',.8],[-12.72,-3.9,.4,2.2,1,'pwall',.8],[-9,4,3.4,.5,2.4,'pwall'],[8.5,8.2,.5,3.4,2.4,'pwall'],
   [-14.5,20.3,1.3,1.3,1.3,'crate',1.6],[-10.5,15.6,2.2,.8,.95,'planter',1.6],[-15.5,13.4,.8,2.2,.95,'planter',1.6],[-4.6,20.5,1.2,1.2,1.2,'crate',.8],[-1.6,21.4,2.2,.8,.95,'planter',.8],[-3.9,3.6,1.6,.8,.95,'planter',.8],[-14.8,2,1.2,1.2,1.2,'crate',.8],
   [10.5,15.6,6,6.4,8.2,'house'],[1.6,9.4,2.6,2.2,2.6,'plaster'],[4.6,20.4,1.3,1.3,1.3,'crate'],[4.65,20.45,1.05,1.05,1.05,'crate',1.3],[4.4,11.6,1.55,.45,1.1,'barrier'],[15.3,9.6,.56,.56,.88,'barrel'],[15.3,10.3,.56,.56,.88,'barrel'],
   [10.5,20.6,1.24,.52,.46,'mcrate'],[9.4,10.6,2.2,.8,.95,'planter'],[-8.6,-1.5,1.3,1.3,1.3,'crate'],[-7.2,6.4,.56,.56,.88,'barrel'],[11.5,7,1.55,.45,1.1,'barrier']]});
}
// Stepwell: both players start up on the rim and the fight goes down the steps into a sunken court with a small pavilion in the middle. Three floors: the court, a terrace half way up, the rim.
// lows: other heights things stand on. stairs: like flight above, but every step is a box that stands on the ground
{const stairs=(cx,cz,across,run,dir,from,to,n)=>{const o=[],r=run/n;for(let i=0;i<n;i++){const h=+(from+(to-from)*(i+1)/(n+1)).toFixed(3),t=(i+.5)/n-.5,al=(dir==='n'||dir==='e'?t:-t)*run;o.push(dir==='n'||dir==='s'?[cx,+(cz+al).toFixed(3),across,r,h,'step']:[+(cx+al).toFixed(3),cz,r,across,h,'step'])}return o},
 WELL={name:'Stepwell',sky:'sky1',sun:[-.5,.62,.45],sunC:'#ffe2b8',sunI:3.8,exp:.96,floor:'concrete_pavers_02',fs:.32,paint:{c1:'#dcc9a4',c2:'#dcc9a4',band:.1,wear:.6},dk:1.8,y0:1.8,H:6.2,deck:'rock_tile_floor',ds:.36,sideWall:1,lips:1,lows:[.3,.9]};
arenaPair(
 // Each start is behind a head-high wall on the rim, and the pavilion is closed towards both ends and taller than a head on the rim: without those the two saw each other from where they start
 {...WELL,W:20,L:30,spawn:[4.8,13.9],pose:[3.4,10.4],
  mid:[[0,0,5,5,.3,'deck'],[1.7,1.7,.55,.55,3.05,'col',.3],[-1.7,1.7,.55,.55,3.05,'col',.3],[1.7,-1.7,.55,.55,3.05,'col',.3],[-1.7,-1.7,.55,.55,3.05,'col',.3],[0,0,4.6,4.6,.35,'slab',3.35],[0,1.7,2.85,.3,3.05,'pwall',.3],[0,-1.7,2.85,.3,3.05,'pwall',.3]],
  half:[[0,13.7,20,2.6,1.8,'deck'],[8.8,0,2.4,24.8,1.8,'deck'],[0,11,15.2,2.8,.9,'deck'],[6.3,0,2.6,19.2,.9,'deck'],
   ...stairs(0,11.8,15.2,1.2,'n',.9,1.8,3),...stairs(0,9,10,1.2,'n',0,.9,3),...stairs(7,3.6,1.2,1.2,'n',.9,1.8,3),...stairs(4.4,-3.6,1.2,1.2,'s',0,.9,3),
   [-2.9,5.8,1.3,1.3,1.3,'crate'],[2.7,5,1.55,.45,1.1,'barrier'],[6.3,7.4,.8,2.4,.95,'planter',.9],[-6.4,10.5,2.4,.8,.95,'planter',.9],
   [4.8,12.62,3.2,.4,2.1,'pwall',1.8],[-7.4,12.62,2.4,.4,1,'pwall',1.8],[7.82,-5,.4,3.4,1,'pwall',1.8],[7.82,8.2,.4,3,2.1,'pwall',1.8],[8.9,13.8,1.8,1.8,2.5,'pwall',1.8],[-9.1,14.1,1.2,1.2,1.2,'crate',1.8],[6.2,-7.2,1.2,1.2,1.2,'crate',.9]]},
 // the deathmatch one: a longer well with a bigger pavilion, a small one towards each end, and more ways up and down
 {...WELL,W:32,L:46,spawn:[-4,21.7],
  mid:[[0,0,7,7,.3,'deck'],[2.7,2.7,.55,.55,3.05,'col',.3],[-2.7,2.7,.55,.55,3.05,'col',.3],[2.7,-2.7,.55,.55,3.05,'col',.3],[-2.7,-2.7,.55,.55,3.05,'col',.3],[0,0,6.6,6.6,.35,'slab',3.35],[0,2.7,4.85,.3,3.05,'pwall',.3],[0,-2.7,4.85,.3,3.05,'pwall',.3]],
  half:[[0,21.6,32,2.8,1.8,'deck'],[14.6,0,2.8,40.4,1.8,'deck'],[0,18.5,26.4,3.4,.9,'deck'],[11.5,0,3.4,33.6,.9,'deck'],
   ...stairs(0,19.6,14,1.2,'n',.9,1.8,3),...stairs(12.6,6,1.2,1.2,'n',.9,1.8,3),...stairs(12.6,-10,1.2,1.2,'s',.9,1.8,3),
   ...stairs(0,16.2,10,1.2,'n',0,.9,3),...stairs(9.2,-5,1.2,1.2,'s',0,.9,3),...stairs(9.2,10,1.2,1.2,'n',0,.9,3),
   [0,10.4,3.6,3.6,.3,'deck'],[1.25,11.65,.5,.5,3.05,'col',.3],[-1.25,11.65,.5,.5,3.05,'col',.3],[1.25,9.15,.5,.5,3.05,'col',.3],[-1.25,9.15,.5,.5,3.05,'col',.3],[0,10.4,3.3,3.3,.35,'slab',3.35],[1.25,10.4,.3,2,3.05,'pwall',.3],[-1.25,10.4,.3,2,3.05,'pwall',.3],
   [-5.8,5.4,2.4,2.4,3.1,'pwall'],[5.4,6.6,3.4,.45,1.05,'pwall'],[6.9,12.8,1.3,1.3,1.3,'crate'],[-7.4,12.6,1.2,1.2,1.2,'crate'],[-7.4,12.6,1,1,1,'crate',1.2],[-3.6,13.6,1.55,.45,1.1,'barrier'],[4.4,1.2,1.2,1.2,1.2,'crate'],[-1.2,5.6,1.55,.45,1.1,'barrier'],
   [11.5,2.2,.8,2.6,.95,'planter',.9],[11.2,13.4,1.2,1.2,1.2,'crate',.9],[-9.6,18.4,2.6,.8,.95,'planter',.9],[9.6,18.4,1.3,1.3,1.3,'crate',.9],[11.4,-12.6,.5,3,2.4,'pwall',.9],
   [8.6,20.42,3.4,.4,2.1,'pwall',1.8],[-10.4,20.42,3,.4,1,'pwall',1.8],[13.42,-2,.4,3.6,1,'pwall',1.8],[13.42,11.4,.4,3.4,2.1,'pwall',1.8],[13.42,-15,.4,3.2,2.1,'pwall',1.8],[14.75,21.75,1.9,1.9,2.5,'pwall',1.8],[-15.1,22.1,1.2,1.2,1.2,'crate',1.8],[15.1,4.4,1.2,1.2,1.2,'crate',1.8],[-1.4,21.6,1.55,.45,1.1,'barrier',1.8]]});
}
function solids(M){const o=[],add=(x,z,w,d,h,k,y=0,f)=>o.push({a:[x-w/2,y,z-d/2],b:[x+w/2,y+h,z+d/2],k,f});
  for(const r of M.mid)add(...r.slice(0,6),r[6]||0);for(const r of M.half){add(...r.slice(0,6),r[6]||0);add(-r[0],-r[1],...r.slice(2,6),r[6]||0,1)}
  const{W,L}=M,h=M.H||4.6,t=.5;add(0,L/2+t/2,W+1,t,h,'wall');add(0,-L/2-t/2,W+1,t,h,'wall');add(W/2+t/2,0,t,L,h,'wall');add(-W/2-t/2,0,t,L,h,'wall');
  // a rooftop has a low parapet with a fence on it, and the fence stops you and everything else
  if(M.roof)for(const b of o.slice(-4)){b.b[1]=1.1;o.push({a:[b.a[0],1.1,b.a[2]],b:[b.b[0],h,b.b[2]],k:'net'})}
  o.push({a:[-60,-1,-60],b:[60,0,60],k:'floor'});return o}
// painted lettering for the shipping containers: a made-up line, its number and the small print
function boxText(){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),T=(t,px,py,f,w)=>{x.font=f;x.fillText(t,px,py,w)};x.fillStyle='#fff';
  // top half: 3.6 by .9 m on the long sides
  x.fillRect(24,60,150,150);x.globalCompositeOperation='destination-out';T('1',74,184,'900 150px Arial');x.globalCompositeOperation='source-over';T('1V1 LINE',204,196,'900 168px Arial',780);
  // bottom half: 1 by .5 m, number and weights
  T('ONVU 471508',14,330,'700 74px Arial',430);x.lineWidth=5;x.strokeStyle='#fff';x.strokeRect(452,272,46,66);T('3',459,328,'700 62px Arial');T('22G1',14,400,'700 62px Arial');T('MAX GROSS   30 480 KG',14,440,'700 26px Arial',330);T('TARE               2 230 KG',14,470,'700 26px Arial',330);T('NET              28 250 KG',14,500,'700 26px Arial',330);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t}
// builds and holds everything you can see of one map
// The soft light asks for hundreds of thousands of rays when an arena is built. Same answers as cast(), without its small objects
const STEEL=/^box[rb]f?$|^iron$/,METAL=/^(box[rb]|barrel|ac|duct|tank)$/;
// The boxes are sorted into a grid seen from above and a ray only asks the ones in the squares it crosses, so a big arena takes no longer per ray than a small one.
// Of two boxes hit at exactly the same distance the first one in the list counts, as if all had been asked in turn: the light comes out the same to the last bit
const RAY={n:0,b:null,i:0,ax:0,s:0,C:2,
  set(B){const n=this.n=B.length,f=this.b=new Float64Array(n*6),C=this.C,big=[];this.st=new Int32Array(n);this.k=0;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9,top=0;
    B.forEach((q,i)=>{for(let k=0;k<3;k++){f[i*6+k]=q.a[k];f[i*6+3+k]=q.b[k]}if(q.k==='floor'){big.push(i*6);return}x0=Math.min(x0,q.a[0]);z0=Math.min(z0,q.a[2]);x1=Math.max(x1,q.b[0]);z1=Math.max(z1,q.b[2]);top=Math.max(top,q.b[1])});
    this.x0=x0-=.01;this.z0=z0-=.01;this.x1=x1+=.01;this.z1=z1+=.01;this.top=top+.01;this.big=big;const w=this.w=Math.max(1,Math.ceil((x1-x0)/C)),h=this.h=Math.max(1,Math.ceil((z1-z0)/C)),L=Array.from({length:w*h},()=>[]),e=.001,at=(v,m)=>Math.max(0,Math.min(m-1,Math.floor(v/C)));
    B.forEach((q,i)=>{if(q.k!=='floor')for(let z=at(q.a[2]-z0-e,h);z<=at(q.b[2]-z0+e,h);z++)for(let x=at(q.a[0]-x0-e,w);x<=at(q.b[0]-x0+e,w);x++)L[z*w+x].push(i*6)});
    this.of=new Int32Array(w*h+1);const all=[];L.forEach((l,i)=>{all.push(...l);this.of[i+1]=all.length});this.li=Int32Array.from(all)},
  hit(ox,oy,oz,dx,dy,dz,max,any){const f=this.b,nx=Math.abs(dx)<1e-9,ny=Math.abs(dy)<1e-9,nz=Math.abs(dz)<1e-9,{C,w,h,x0,z0,st,of,li,big}=this,id=++this.k;let best=max,bi=-1,
      L=big,p=0,e=big.length,cx=0,cz=0,sx=0,sz=0,tx=Infinity,tz=Infinity,ux=0,uz=0,t=0,end=max,go=true;
    if(dy>1e-9)end=Math.min(max,(this.top-oy)/dy);
    // from outside the grid: start in the square where it comes in, if it ever does
    if(!(ox>x0&&ox<this.x1&&oz>z0&&oz<this.z1)){let out=end;if(nx){if(ox<x0||ox>this.x1)go=false}else{const a=(x0-ox)/dx,b=(this.x1-ox)/dx;t=Math.max(t,Math.min(a,b));out=Math.min(out,Math.max(a,b))}if(nz){if(oz<z0||oz>this.z1)go=false}else{const a=(z0-oz)/dz,b=(this.z1-oz)/dz;t=Math.max(t,Math.min(a,b));out=Math.min(out,Math.max(a,b))}if(t>out)go=false}
    if(go){cx=Math.max(0,Math.min(w-1,Math.floor((ox+dx*t-x0)/C)));cz=Math.max(0,Math.min(h-1,Math.floor((oz+dz*t-z0)/C)));if(!nx){sx=dx>0?1:-1;ux=C/Math.abs(dx);tx=(x0+(cx+(dx>0?1:0))*C-ox)/dx}if(!nz){sz=dz>0?1:-1;uz=C/Math.abs(dz);tz=(z0+(cz+(dz>0?1:0))*C-oz)/dz}}
    for(;;){
      for(;p<e;p++){const k=L[p];if(L!==big){const i=k/6;if(st[i]===id)continue;st[i]=id}let t0=0,t1=best,ax=-1,sg=0,n,g;
        if(ny){if(oy<f[k+1]||oy>f[k+4])continue}else{n=(f[k+1]-oy)/dy;g=(f[k+4]-oy)/dy;let s=-1;if(n>g){const q=n;n=g;g=q;s=1}if(n>t0){t0=n;ax=1;sg=s}if(g<t1)t1=g;if(t0>t1)continue}
        if(nx){if(ox<f[k]||ox>f[k+3])continue}else{n=(f[k]-ox)/dx;g=(f[k+3]-ox)/dx;let s=-1;if(n>g){const q=n;n=g;g=q;s=1}if(n>t0){t0=n;ax=0;sg=s}if(g<t1)t1=g;if(t0>t1)continue}
        if(nz){if(oz<f[k+2]||oz>f[k+5])continue}else{n=(f[k+2]-oz)/dz;g=(f[k+5]-oz)/dz;let s=-1;if(n>g){const q=n;n=g;g=q;s=1}if(n>t0){t0=n;ax=2;sg=s}if(g<t1)t1=g;if(t0>t1)continue}
        if(ax>=0&&(t0<best||t0===best&&k<bi)){if(any)return 0;best=t0;bi=k;this.i=k/6;this.ax=ax;this.s=sg}}
      if(!go)return best;
      // the square the ray is in now, then on to the next. t: where it came in
      if(L===big){if(t>best)return best}else{if(tx<tz){t=tx;tx+=ux;cx+=sx}else{t=tz;tz+=uz;cz+=sz}if(t>best+1e-6||t>end||cx<0||cz<0||cx>=w||cz>=h)return best}
      const c=cz*w+cx;L=li;p=of[c];e=of[c+1]}},
  any(x,y,z,a,b,c,m){return this.hit(x,y,z,a,b,c,m,1)<m}};
const SURF={sun:.32};
class World{
  constructor(R){this.R=R;this.scene=new THREE.Scene();this.g=new THREE.Group();this.scene.add(this.g);
    this.sun=new THREE.DirectionalLight('#fff',3);this.sun.castShadow=true;this.scene.add(this.sun,this.sun.target);const c=this.sun.shadow;c.mapSize.set(MOB?1024:2048,MOB?1024:2048);c.bias=-.0004;c.normalBias=.025;
    this.sd=new V3();this.still()}
  // The arena never moves, so its shadow is drawn once per map and kept. Each frame starts from that copy and adds only what moves.
  still(){const R=this.R,sm=R.shadowMap,draw=sm.render,sh=this.sun.shadow,gl=R.getContext(),fb=t=>R.properties.get(t).__webglFramebuffer;
    const copy=(from,to)=>{const w=to.width,h=to.height;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb(from));gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb(to));gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb(sh.map));gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb(sh.map))};
    sm.render=(L,sc,cam)=>{if(sc!==this.scene||!L.includes(this.sun))return draw(L,sc,cam);
      if(this.kept!==this.M){const v=sc.children.filter(o=>o!==this.g&&o.visible);for(const o of v)o.visible=false;draw(L,sc,cam);for(const o of v)o.visible=true;
        if(!this.keep){this.keep=new THREE.WebGLRenderTarget(sh.map.width,sh.map.height);R.initRenderTarget(this.keep)}const t=R.getRenderTarget();R.setRenderTarget(sh.map);copy(sh.map,this.keep);R.setRenderTarget(t);this.kept=this.M}
      const clear=R.clear;this.g.visible=false;R.clear=()=>copy(this.keep,sh.map);try{draw(L,sc,cam)}finally{R.clear=clear;this.g.visible=true}}}
  // each thing an arena is made of is made once, when the first arena that shows it needs it. Load.arena says what that is
  async load(){Skin.n.value=noiseTex();this.T={};this.mt={};this.prop={};this.sky={};this.kept_={};this.has={};await Promise.all(Load.arenas().map(i=>this.need(i)))}
  mk(k){return this.kept_[k]||(this.kept_[k]=this.make(k).then(()=>{this.has[k]=true},e=>{delete this.kept_[k];throw e}))}
  need(i){return Promise.all(Load.arena(i).map(k=>this.mk(k)))}
  ready(i){return!Load.P||Load.arena(i).every(k=>this.has[k])}
  async make(k){const T=this.T,m=this.mt,v=(t,c,o={},dirt=.35)=>{const q=Skin.plain(T[t].clone(),dirt);if(Array.isArray(c))q.color.setRGB(...c);else q.color.set(c);Object.assign(q,o);return q},pl=(c,o,dirt)=>{const q=Skin.plain(new THREE.MeshStandardMaterial({color:c,...o}),dirt);return q};
    // one after the other: two skies can come from the same photo
    if(/^sky/.test(k))return this.skyQ=(this.skyQ||Promise.resolve()).catch(()=>{}).then(async()=>{this.sky[k]=await this.mkSky(Load.photo(k),k)});
    if(/^(mcrate|barrel|barrier)$/.test(k)){const[P,q]=await Promise.all([glb({mcrate:'wooden_military_crate',barrel:'Barrel_01',barrier:'concrete_road_barrier_02'}[k]+'.glb'),pbr(k)]);if(k==='barrel'){q.map=await this.grey('barrel_d',.95,false);q.color.set('#5f8794')}P.scene.traverse(o=>{if(o.isMesh){o.material=q;o.castShadow=o.receiveShadow=true}});this.prop[k]=P.scene;return}
    if(k!=='base'){T[k]=await pbr(k,true);
      if(k==='concrete_pavers_02')m[k]=Skin.floor(T[k],{lum:.124,dust:'#a98f6c',amt:.55,tint:new THREE.Color(1.5,1.62,1.75)});
      else if(k==='asphalt_04'){m[k]=Skin.floor(T[k],{lum:.226,dust:'#9a8462',amt:.5,stain:.4,tint:new THREE.Color(1.02,.94,.8)});Town.ground(T,m)}
      else if(k==='rock_tile_floor')m[k]=Skin.floor(T[k],{lum:.278,dust:'#ab916c',amt:.6,stain:.3,tint:new THREE.Color(.92,.86,.78)});
      else m.tile=v(k,[1.25,2.1,3.4],{},.6);return}
    // what every arena has
    const[kit]=await Promise.all([pbr('kit',false,{roughness:.75,metalness:0}),this.fit(),...Load.BASE.map(async n=>{T[n]=await pbr(n,true)})]),P0=T.plastered_wall,D0=T.damaged_plaster;
    MAPS.forEach((M,i)=>{if(M.of===undefined)m['w'+i]=Skin.wall(P0,D0,M.paint)});Town.extra(T,m,v,pl);
    [['#d6cab0',.35],['#c29a78',.5],['#dfd9cb',.45],['#ad7560',.4],['#98a6a2',.45],['#c8ae7c',.4]].forEach(([c,w],i)=>{m['h'+i]=Skin.wall(P0,D0,{c1:c,wear:w,top:99})});
    m.trim=v('concrete_wall_008',[1.9,1.85,2.05]);m.cap=v('concrete_wall_008',[1.35,1.3,1.4],{},.5);{const K=boxText();[['boxr','#cfc7b2','#27465a',.5],['boxb','#36646b','#e4e0d2',.62]].forEach(([k,c,ink,w])=>{m[k]=Skin.steel(c,ink,w,K);m[k+'f']=Skin.steel(c,ink,w+.18,null)})}
    m.wood=v('weathered_brown_planks',[3.1,3.5,3.9],{},.7);m.woodd=v('weathered_brown_planks',[2.1,2.35,2.6]);m.painted_metal_shutter=v('painted_metal_shutter',[1.5,1.42,1.3],{},.5);
    ['#4f6d58','#5b7d8c','#7a5236'].forEach((c,i)=>{const q=v('painted_metal_shutter','#fff');q.color.set(c).multiplyScalar(2.6);m['shut'+i]=q});
    m.frame=pl('#d8d0be',{roughness:.7});m.framew=pl('#6b4a33',{roughness:.8});m.iron=pl('#2b2a29',{roughness:.6,metalness:.6});m.zinc=pl('#8d8f8d',{roughness:.5,metalness:.55},.6);m.glass=pl('#12181b',{roughness:.12,metalness:.1},.1);m.glassl=pl('#5d5a50',{roughness:.25},.5);
    m.tankb=pl('#2d3236',{roughness:.6},.5);m.tankw=pl('#c9c6bb',{roughness:.65},.6);m.wire=pl('#1b1a19',{roughness:.9},0);
    ['#d9d5cb','#6f8494','#a35646','#c7b48a'].forEach((c,i)=>{m['cloth'+i]=pl(c,{roughness:.95,side:2},.3)});m.kit=Skin.plain(kit,.3)}
  async fit(){const a=atob(KITZ),z=new Uint8Array(a.length);for(let i=0;i<a.length;i++)z[i]=a.charCodeAt(i);const b=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();let o=0;this.kit={};
    for(const k in KITM){const[n,m]=KITM[k],v=new Int16Array(b,o,n*8),i=new Uint16Array(b,o+n*16,m),p=[],q=[],u=[];o+=n*16+m*2;let z0=9,z1=-9;for(let j=0;j<n;j++){for(let c=0;c<3;c++){p.push(v[c*n+j]/8000);q.push(v[(c+3)*n+j]/30000)}u.push(v[6*n+j]/32767,1-v[7*n+j]/32767);z0=Math.min(z0,p[j*3+2]);z1=Math.max(z1,p[j*3+2])}this.kit[k]={p,n:q,u,i:[...i],z0,z1}}}
  async grey(n,b=2.1,rep=true){const t=await tex(n,true,rep),c=document.createElement('canvas');c.width=t.image.width;c.height=t.image.height;const x=c.getContext('2d');tone(x,0,b,()=>x.drawImage(t.image,0,0));const r=t.clone();r.image=c;r.needsUpdate=true;return r}
  // the sky photo, a little paler, with haze near the horizon
  // two more are made from the same two: grey snow clouds, and the sun going down. n: which one
  async mkSky(k,n=k){const own=n===k,t=await tex(k,true),c=document.createElement('canvas'),z=MOB?.5:1;c.width=4096*z;c.height=2048*z;const x=c.getContext('2d',{willReadFrequently:true});tone(x,...{sky0:[.62,1.12],sky1:[.8,1.05],sky2:[.12,1.18],sky3:[.7,.92]}[n],()=>x.drawImage(t.image,0,0,4096*z,1100*z));t.image.width=t.image.height=1;delete texC[k];x.scale(z,z);if(!own){this.paintSky(x,n);if(n==='sky2'){const e=this.half(c);c.width=1;return e}return c}
    let g=x.createLinearGradient(0,520,0,1040);g.addColorStop(0,'rgba(226,226,218,0)');g.addColorStop(1,'rgba(228,222,208,.8)');x.fillStyle=g;x.fillRect(0,520,4096,560);
    g=x.createLinearGradient(0,1010,0,1100);g.addColorStop(0,'rgba(168,146,116,0)');g.addColorStop(1,'rgb(168,146,116)');x.fillStyle=g;x.fillRect(0,1010,4096,90);x.fillStyle='rgb(168,146,116)';x.fillRect(0,1099,4096,949);
    return c}
  paintSky(x,n){const G=(y0,y1,S)=>{const g=x.createLinearGradient(0,y0,0,y1);S.forEach(([a,c])=>g.addColorStop(a,c));x.fillStyle=g;x.fillRect(0,y0,4096,y1-y0)};
    if(n==='sky2'){G(0,1100,[[0,'rgba(176,187,198,.74)'],[.55,'rgba(201,209,217,.8)'],[1,'rgba(216,222,227,.96)']]);x.fillStyle='rgb(200,206,212)';x.fillRect(0,1099,4096,949);return}
    x.globalCompositeOperation='multiply';G(0,1100,[[0,'#8d97cc'],[.5,'#c0aad0'],[.8,'#f2c3bd'],[1,'#ffc4a0']]);x.globalCompositeOperation='source-over';G(420,1100,[[0,'rgba(244,150,130,0)'],[.7,'rgba(248,166,128,.3)'],[1,'rgba(214,170,162,.86)']]);x.fillStyle='rgb(128,112,116)';x.fillRect(0,1099,4096,949)}
  half(c){const e=document.createElement('canvas');e.width=MOB?1024:2048;e.height=e.width/2;const y=e.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(c,0,0,e.width,e.height);return e}
  // Keep the painted canvas for return visits. Only one sky needs graphics memory.
  useSky(sk){if(this.activeSky===sk)return;
    if(this.cube){this.cube.dispose();this.lightMap.dispose()}
    const of=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t},bg=of(sk);
    this.cube=new THREE.WebGLCubeRenderTarget(sk.width/4,{depthBuffer:false});
    this.cube.fromEquirectangularTexture(this.R,bg);bg.dispose();
    const e=sk.width===(MOB?1024:2048)?sk:this.half(sk),s=of(e),p=new THREE.PMREMGenerator(this.R);s.mapping=THREE.EquirectangularReflectionMapping;
    this.lightMap=p.fromEquirectangular(s);s.dispose();p.dispose();if(e!==sk)e.width=1;
    this.scene.background=this.cube.texture;this.scene.environment=this.lightMap.texture;this.activeSky=sk}
  build(i){const M=this.M=MAPS[i];M.wall='w'+(M.of??i);if(M.sideWall)M.side=M.wall;this.g.traverse(o=>{if(o.isMesh&&o.userData.own)o.geometry.dispose()});this.g.clear();Crowd.clear();BOX=this.box=solids(M);RAY.set(this.lb=BOX.filter(b=>b.k!=='net'));this.seen=new Map();
    this.useSky(this.sky[M.sky]);this.scene.environmentIntensity=1.5;this.scene.backgroundIntensity=1.28;this.scene.fog=new THREE.Fog(M.fog||'#d6d2c6',...M.far||[26,170]);
    this.sd.set(...M.sun).normalize();this.sun.color.set(M.sunC);this.sun.intensity=M.sunI;this.sun.position.copy(this.sd).multiplyScalar(40);const s=Math.hypot(M.W,M.L)/2+2,c=this.sun.shadow.camera;c.left=c.bottom=-s;c.right=c.top=s;c.near=5;c.far=80;c.updateProjectionMatrix();
    this.bat={};this.rays=[];for(let k=0;k<32;k++){const y=1-(k+.5)/32,r=Math.sqrt(1-y*y),a=k*2.39996;this.rays.push([Math.cos(a)*r,y,Math.sin(a)*r])}const sc=this.sun.color;this.lit=[sc.r*M.sunI/Math.PI,sc.g*M.sunI/Math.PI,sc.b*M.sunI/Math.PI];
    for(const b of BOX)this.solid(b,M);if(M.roof)this.city(M);else this.dress(M);this.fittings(M);this.contact(M);
    for(const k in this.bat){const q=this.bat[k],h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));h.setAttribute('normal',new THREE.Float32BufferAttribute(q.n,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(q.u,2));h.setAttribute('shade',new THREE.Float32BufferAttribute(q.s,4));h.setIndex(q.i);
      const m=new THREE.Mesh(h,this.mt[M.mat&&M.mat[k]||k]);if(!this.mt[M.mat&&M.mat[k]||k])console.error('no surface',k);m.castShadow=k!==M.floor&&k!=='mesh'&&k!=='sign'&&k!=='road';m.receiveShadow=true;m.userData.own=1;m.matrixAutoUpdate=false;this.g.add(m)}
    this.bat=this.seen=null}
  // light reaching one corner: how open the sky is, and sunlight bounced once off whatever else it sees
  shade(x,y,z,n){const N=n,f=Math.abs(N[1])>.9,u=_su.set(f?1:0,f?0:1,0).cross(_n.set(N[0],N[1],N[2])).normalize(),w=_sw.set(N[0],N[1],N[2]).cross(u),ox=x+N[0]*.02,oy=y+N[1]*.02,oz=z+N[2]*.02,d=_sd,L=this.lit,S=this.sd;let a=0,r0=0,g0=0,b0=0,W=0;
    for(const r of this.rays){d.set(u.x*r[0]+N[0]*r[1]+w.x*r[2],u.y*r[0]+N[1]*r[1]+w.y*r[2],u.z*r[0]+N[2]*r[1]+w.z*r[2]);const c=r[1],k=RAY.hit(ox,oy,oz,d.x,d.y,d.z,40);W+=c;
      if(k>=40){a+=c*(d.y>-.05?1:.4);continue}const h=this.lb[RAY.i],A=ALB[h.k]||ALB.wall,ax=RAY.ax,s=RAY.s,q=(ax===0?this.sd.x:ax===1?this.sd.y:this.sd.z)*s;let e=.10;
      if(q>.02){const v=k-.01;if(!RAY.any(ox+d.x*v,oy+d.y*v,oz+d.z*v,S.x,S.y,S.z,40))e+=q}r0+=c*A[0]*e*L[0];g0+=c*A[1]*e*L[1];b0+=c*A[2]*e*L[2];a+=c*.04}
    return[r0/W,g0/W,b0/W,clamp(a/W,.03,1)]}
  // the same for the many thin strips of a container. In the big arenas everything within a hand's length gets one answer
  share(x,y,z,n){const f=this.M.of===undefined?500:4,k=Math.round(x*f)+','+Math.round(y*f)+','+Math.round(z*f)+n;let S=this.seen.get(k);if(!S)this.seen.set(k,S=this.shade(x,y,z,n));return S}
  // a flat panel split into a grid so the soft shading has somewhere to live. flat 2: open to the sky, 3: deep in shade
  face(mat,o,U,V,n,sc,flat){const q=this.bat[mat]||(this.bat[mat]={p:[],n:[],u:[],s:[],i:[]}),lu=Math.hypot(...U),lv=Math.hypot(...V),st=flat?99:this.M.of===undefined?.42:.6,a=Math.max(1,Math.round(lu/st)),b=Math.max(1,Math.round(lv/st)),B=q.p.length/3;
    const{p:P,n:Q,u:X,s:H}=q,[n0,n1,n2]=n,nx=Math.abs(n0)>.5,ny=Math.abs(n1)>.5,SL=STEEL.test(mat),Z=flat===2?FAR:flat===3?DEEP:null,L=sc.L,r=L&&(L.r||[n2,-n0]);
    for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const p0=o[0]+U[0]*i/a+V[0]*j/b,p1=o[1]+U[1]*i/a+V[1]*j/b,p2=o[2]+U[2]*i/a+V[2]*j/b;P.push(p0,p1,p2);Q.push(n0,n1,n2);
        let u=nx?p2:p0,v=ny?p2:p1;if(sc.r){const e=u;u=v;v=e}if(L)X.push((p0-L.c[0])*r[0]+(p2-L.c[2])*r[1]+L.k*100,p1-L.c[1]);else X.push(u*sc.s+(sc.x||0),v*sc.s+(sc.y||0));
        if(sc.N){/* neighbouring strips of steel share their edges */const S=this.share(p0+sc.N[0]*.07,clamp(p1,.05,9),p2+sc.N[1]*.07,[sc.N[0],0,sc.N[1]]),d=sc.d;H.push(S[0]*d,S[1]*d,S[2]*d,S[3]*d);continue}
        let S=Z;if(!S){const g=i===0?.03:i===a?-.03:0,h=j===0?.03:j===b?-.03:0,x=p0+(U[0]/lu)*g+(V[0]/lv)*h,y=p1+(U[1]/lu)*g+(V[1]/lv)*h,z=p2+(U[2]/lu)*g+(V[2]/lv)*h;S=SL?this.share(x,y,z,n):this.shade(x,y,z,n)}H.push(S[0],S[1],S[2],S[3])}
    for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=B+j*(a+1)+i;q.i.push(k,k+1,k+a+2,k,k+a+2,k+a+1)}}
  tri(mat,P,n){const q=this.bat[mat]||(this.bat[mat]={p:[],n:[],u:[],s:[],i:[]}),B=q.p.length/3,[a,b,c]=P,x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    for(const p of P){q.p.push(...p);q.n.push(...n);q.u.push((Math.abs(n[0])>.5?p[2]:p[0])*.4,p[1]*.4);q.s.push(...FAR)}q.i.push(...(x*n[0]+z*n[2]>0?[B,B+1,B+2]:[B,B+2,B+1]))}
  // any ready-made shape, one shade value for all of it
  geo(mat,h,s=FAR){const q=this.bat[mat]||(this.bat[mat]={p:[],n:[],u:[],s:[],i:[]}),B=q.p.length/3,P=h.attributes.position,I=h.index;for(let i=0;i<P.count;i++)q.s.push(...s);for(const[a,k]of[['position','p'],['normal','n'],['uv','u']]){const x=h.attributes[a].array;for(let i=0;i<x.length;i++)q[k].push(x[i])}if(I)for(let i=0;i<I.count;i++)q.i.push(B+I.array[i]);else for(let i=0;i<P.count;i++)q.i.push(B+i);h.dispose()}
  pipe(pts,r,mat,s,seg=8){const v=pts.map(p=>new V3(...p));for(let i=0;i+1<v.length;i++){const a=v[i],b=v[i+1],l=a.distanceTo(b),h=new THREE.CylinderGeometry(r,r,l,seg,1,true);h.applyQuaternion(new Q4().setFromUnitVectors(new V3(0,1,0),_n.subVectors(b,a).normalize()));h.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);this.geo(mat,h,s)}}
  // a rain pipe whose top bends into the wall
  spout(a,b,c,r,s,seg=8){this.pipe([a,b,c],r,'zinc',s,seg);const g=new THREE.SphereGeometry(r,seg,6);g.translate(...b);this.geo('zinc',g,s)}
  // where a wire can be fixed: an iron arm on the front of the nearest house, clear of its edges, windows and roof. ax 0: a house beside the arena, 2: behind one end. s: which side
  hook(s,ax,at,y,low){const H=ax?this.homes.slice(this.homes.end):this.homes.slice(0,this.homes.end),o=ax?0:2;let B=null;
    for(const h of H){if(s*(h[ax]+h[ax+1])<0)continue;const q=clamp(at,h[o]+.4,h[o+1]-.4),e=Math.abs(q-at)+(ax&&Math.abs(q)>this.M.W/2+.45?9:0);if(!B||e<B.e)B={e,q,h}}
    const{q,h}=B,f=s>0?h[ax]:h[ax+1],t=clamp((y-7)/2.2,0,1),tall=h[4]>9.65;y=low?Math.min(y,tall?6.6:h[4]-.8):tall?9.45+t*.45:Math.min(6.9+t*.6,h[4]-.8);
    const p=d=>ax?[q,y,f-s*d]:[f-s*d,y,q],b=p(.16),m=p(0),i=ax?.05:.02,j=ax?.02:.05;this.pipe([p(-.02),b],.013,'iron',FAR,6);const g=new THREE.CylinderGeometry(.028,.034,.09,8);g.translate(...b);this.geo('trim',g);this.block('iron',[m[0]-i,y-.07,m[2]-j],[m[0]+i,y+.07,m[2]+j],{s:.5},2);return b}
  // a slack cable
  cable(a,b,sag,r=.011){const A=new V3(...a),B=new V3(...b),P=[];for(let i=0;i<=14;i++){const t=i/14,p=A.clone().lerp(B,t);p.y-=sag*4*t*(1-t);P.push(p)}this.geo('wire',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),28,r,5))}
  tank(x,y,z,r,h,m){for(const[a,b,c,d]of[[r,r,h,.28],[r*1.03,r*1.03,.05,.28+h*.3],[r*1.03,r*1.03,.05,.28+h*.62],[r*.34,r*.98,.2,.28+h],[r*.3,r*.3,.08,.28+h+.2]]){const g=new THREE.CylinderGeometry(a,b,c,22);g.translate(x,y+d+c/2,z);this.geo(m,g)}for(const s of[-1,1])this.block('cap',[x+s*r*.6-.08,y,z-r*.8],[x+s*r*.6+.08,y+.28,z+r*.8],{s:.5},2);this.pipe([[x+r+.05,y,z],[x+r+.05,y+.28+h*.8,z],[x+r*.9,y+.28+h*.8,z]],.025,'zinc')}
  aerial(x,y,z,h,a){const c=Math.cos(a),s=Math.sin(a),P=(u,v)=>[x+c*u,v,z+s*u];this.pipe([[x,y,z],[x,y+h,z]],.016,'iron',FAR,5);this.pipe([P(-.55,y+h-.1),P(.6,y+h-.1)],.01,'iron',FAR,4);for(let i=0;i<7;i++){const u=-.5+i*.17,l=.3-.022*i;this.pipe([[x+c*u-s*l,y+h-.1,z+s*u+c*l],[x+c*u+s*l,y+h-.1,z+s*u-c*l]],.006,'iron',FAR,3)}}
  // a ready-made fitting from data/kit.js, its back against the wall. a: turn, s: size
  put(k,F,u,y,d=0,a=0,s=1){if(this.M.snow&&/pot|bush|flower/.test(k))return;const K=this.kit[k],q=this.bat.kit||(this.bat.kit={p:[],n:[],u:[],s:[],i:[]}),B=q.p.length/3,A=Math.atan2(F.n[0],F.n[1])+a,c=Math.cos(A),e=Math.sin(A),D=d-(a||d?0:K.z0*s),x=F.o[0]+F.u[0]*u+F.n[0]*D,z=F.o[1]+F.u[1]*u+F.n[1]*D,h=this.shade(x+F.n[0]*(K.z1*s+.05),y+.1,z+F.n[1]*(K.z1*s+.05),[F.n[0],0,F.n[1]]);
    for(let i=0;i<K.p.length;i+=3){const X=K.p[i]*s,Z=K.p[i+2]*s,m=K.n[i],o=K.n[i+2];q.p.push(x+X*c+Z*e,y+K.p[i+1]*s,z-X*e+Z*c);q.n.push(m*c+o*e,K.n[i+1],-m*e+o*c);q.s.push(...h)}for(const v of K.u)q.u.push(v);for(const v of K.i)q.i.push(B+v)}
  // washing hung on a line between two walls
  laundry(a,b,r){const A=new V3(...a),D=new V3(...b).sub(A),L=D.length(),sag=.05*L;this.cable(a,b,sag,.006);D.divideScalar(L);const n=[-D.z,0,D.x],at=t=>[A.x+D.x*t,A.y+D.y*t-sag*4*(t/L)*(1-t/L),A.z+D.z*t];
    for(let t=.8+r()*2;t<L-1.6;){const big=r()<.3,w=big?1.1+r()*.5:.34+r()*.3,h=big?1+r()*.35:.4+r()*.45,c='cloth'+[0,0,0,1,1,3,3,2][r()*8|0],q=this.bat[c]||(this.bat[c]={p:[],n:[],u:[],s:[],i:[]}),B=q.p.length/3,f=r()*6,NX=8,NY=6,sh=this.shade(...at(t+w/2),[0,1,0]);
      for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=i/NX,v=j/NY,p=at(t+u*w),k=Math.sin(u*9+f)*.035*v+Math.sin(u*4+f*2+v*2)*.03*v+.05*v*v,pin=.02*Math.sin(u*PI)*(1-v),sl=Math.cos(u*9+f)*.3*v+Math.cos(u*4+f*2+v*2)*.14*v;q.p.push(p[0]+n[0]*k,p[1]-v*h-pin,p[2]+n[2]*k);const g=new V3(n[0]-D.x*sl,.05,n[2]-D.z*sl).normalize();q.n.push(g.x,g.y,g.z);q.u.push(u*w,v*h);q.s.push(...sh)}
      for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=B+j*(NX+1)+i;q.i.push(k,k+NX+1,k+1,k+1,k+NX+1,k+NX+2)}t+=w+.05+r()*.12+(r()<.3?1.2+r()*2.2:0)}}
  block(mat,a,b,sc={s:.5},flat,skip=''){const[x,y,z]=a,w=b[0]-x,h=b[1]-y,d=b[2]-z,X=b[0],Y=b[1],Z=b[2];
    skip.includes('f')||this.face(mat,[x,y,Z],[w,0,0],[0,h,0],[0,0,1],sc,flat);skip.includes('b')||this.face(mat,[X,y,z],[-w,0,0],[0,h,0],[0,0,-1],sc,flat);
    skip.includes('r')||this.face(mat,[X,y,Z],[0,0,-d],[0,h,0],[1,0,0],sc,flat);skip.includes('l')||this.face(mat,[x,y,z],[0,0,d],[0,h,0],[-1,0,0],sc,flat);
    skip.includes('t')||this.face(mat,[x,Y,Z],[w,0,0],[0,0,-d],[0,1,0],sc,flat);if(y>.01&&!skip.includes('u'))this.face(mat,[x,y,z],[w,0,0],[0,0,d],[0,-1,0],sc,flat)}
  solid(b,M){const{a,b:e,k}=b,w=e[0]-a[0],h=e[1]-a[1],d=e[2]-a[2],cx=(a[0]+e[0])/2,cz=(a[2]+e[2])/2;
    if(k==='floor'){this.face(M.floor,[-M.W/2,0,M.L/2],[M.W,0,0],[0,0,-M.L],[0,1,0],{s:M.fs});const y=-.03-(M.roof||0);this.face(M.roof?'asphalt_04':M.floor,[-60,y,60],[120,0,0],[0,0,-120],[0,1,0],{s:M.fs},2);return}
    if(k==='wall'){this.block(M.wall,a,e,{s:.4},0,'tu');const o=.06;this.block('cap',[a[0]-o,e[1],a[2]-o],[e[0]+o,e[1]+.12,e[2]+o],{s:.5},2);this.block('cap',[a[0]-.025,0,a[2]-.025],[e[0]+.025,.13,e[2]+.025],{s:.5},0);return}
    // a house you can walk round: dress() adds everything from the first floor up
    if(k==='house'){this.block(M.wall,a,[e[0],4.3,e[2]],{s:.4},0,'tu');this.block('cap',[a[0]-.025,0,a[2]-.025],[e[0]+.025,.13,e[2]+.025],{s:.5},0);return}
    const low=b.low=a[1]<.01||a[1]===M.dk||a[1]===M.dk2||!!M.lows&&M.lows.includes(a[1]);if(Town.odd(this,b,M))return;
    if(k==='plaster'||k==='tilew'){this.block(k==='tilew'?'pool':M.wall,a,e,{s:k==='tilew'?.5:.4},0,'');const o=.035,slab=(m,y,z,p=o)=>this.block(m,[a[0]-p,y,a[2]-p],[e[0]+p,z,e[2]+p],{s:.5},0);
      if(low)slab('cap',a[1],a[1]+.13,.02);else{const lw=w>d;this.block('woodd',[a[0]-(lw?.0:o),a[1]-.004,a[2]-(lw?o:0)],[e[0]+(lw?0:o),a[1]+.15,e[2]+(lw?o:0)],{s:.55,r:!lw},0)}
      if(low&&h<1.6)slab('trim',e[1]-.07,e[1]+.004,.05);else if(h>2.4&&low||e[1]>2.9)slab('cap',e[1],e[1]+.09,.045);return}
    if(k==='crate'){const f=.1,i=.03,R=Math.abs(cx*7.3+cz*3.1+a[1]*2.7)%1,s=R>.5?-.55:.55;this.block('wood',[a[0]+i,a[1]+i,a[2]+i],[e[0]-i,e[1]-i,e[2]-i],{s,x:cx*.37+R*3.7,y:cz*.21+R*1.9},0);
      const B=(p,q,r)=>this.block('woodd',p,q,{s,r,x:p[0]*.3+R,y:p[2]*.7},0);
      for(const x of[a[0],e[0]-f])for(const z of[a[2],e[2]-f])B([x,a[1],z],[x+f,e[1],z+f],1);
      for(const y of[a[1]+.001,e[1]-f-.001]){for(const z of[a[2]+.002,e[2]-f-.002])B([a[0]+f,y,z],[e[0]-f,y+f,z+f]);for(const x of[a[0]+.002,e[0]-f-.002])B([x,y,a[2]+f],[x+f,y+f,e[2]-f])}
      return}
    if(k==='boxr'||k==='boxb'){const i=.05,p=.09,B=(x,y,z,X,Y,Z,m=k+'f',f=0,sc={s:1})=>this.block(m,[x,y,z],[X,Y,Z],sc,f),id=3*BOX.indexOf(b),L=q=>({c:[cx,a[1],cz],k:id+q});this.block(k+'f',[a[0]+i,a[1]+.06,a[2]+i],[e[0]-i,e[1]-.03,e[2]-i],{s:1},0,b.f?'lrb':'lrf');
      // frame: four posts, rails top and bottom, a cast block on each corner
      for(const x of[a[0],e[0]-p])for(const z of[a[2],e[2]-p]){B(x,a[1],z,x+p,e[1],z+p);for(const y of[a[1],e[1]-.11])B(x-.008,y,z-.008,x+p+.008,y+.115,z+p+.008,'iron')}
      for(const y of[a[1]+.03,e[1]-.1]){for(const x of[a[0]+.006,e[0]-p-.006+.02])B(x,y,a[2]+p,x+p-.02,y+.085,e[2]-p);for(const z of[a[2]+.006,e[2]-p+.014])B(a[0]+p,y,z,e[0]-p,y+.085,z+p-.02)}
      // pressed ribs down both long sides
      this.ribs(k,[a[0]+i,a[1]+.1,a[2]+p],d-2*p,h-.19,[-1,0],L(0));this.ribs(k,[e[0]-i,a[1]+.1,e[2]-p],d-2*p,h-.19,[1,0],L(0));
      // doors at one end, plain ribs at the other
      const s1=b.f?1:-1,zd=s1>0?e[2]:a[2],zp=s1>0?a[2]:e[2],zz=(z,u,v)=>s1>0?[z-v,z-u]:[z+u,z+v];{const[z0,z1]=zz(zd,.022,.05);for(const q of[-1,1]){const x0=q<0?a[0]+.11:cx+.008,x1=q<0?cx-.008:e[0]-.11;B(x0,a[1]+.12,z0,x1,e[1]-.11,z1,k,0,{s:1,L:L(1)});for(let y=a[1]+.3;y<e[1]-.45;y+=.5){const[u,v]=zz(zd,.006,.03);B(x0+.06,y,u,x1-.06,y+.32,v,k,0,{s:1,L:L(1)})}}
        const zb=zd-s1*-.004;for(const x of[a[0]+.32,cx-.2,cx+.2,e[0]-.32]){this.pipe([[x,a[1]+.05,zb],[x,e[1]-.04,zb]],.016,'zinc',this.shade(x,1.2,zb+s1*.05,[0,0,s1]),8);B(x-.035,a[1]+1.02,Math.min(zb,zb+s1*.03),x+.16,a[1]+1.055,Math.max(zb,zb+s1*.03),'zinc')}}
      this.ribs(k,s1>0?[e[0]-p,a[1]+.1,zp+i]:[a[0]+p,a[1]+.1,zp-i],w-2*p,h-.19,[0,-s1],L(2));return}
    const o=this.prop[k].clone();o.position.set(cx,a[1]+.005,cz);o.rotation.y=(k==='barrel'?cx*3:0)+(b.f?Math.PI:0);if(k==='barrier'){o.position.y=a[1]}this.g.add(o)}
  // pressed steel: in, slope, out, slope. O: left end of the inner sheet at the bottom, seen from outside. N: which way it faces
  ribs(k,O,w,h,N,L){const R=[N[1],-N[0]],n=Math.round(w/.278),t=w/n,D=.034,s=.042,o=.105,g=t-o-2*s,V=[0,h,0];L.r=R;
    const f=(u,a,l,b,d)=>{const P=[O[0]+R[0]*u+N[0]*a,O[1],O[2]+R[1]*u+N[1]*a],U=[R[0]*l+N[0]*(b-a),0,R[1]*l+N[1]*(b-a)],q=Math.hypot(l,b-a);this.face(k,P,U,V,[(N[0]*l-R[0]*(b-a))/q,0,(N[1]*l-R[1]*(b-a))/q],{s:1,L,N,d},0)};
    for(let i=0;i<n;i++){const u=i*t;f(u,0,g/2,0,.6);f(u+g/2,0,s,D,.78);f(u+g/2+s,D,o,D,1);f(u+g/2+s+o,D,s,0,.78);f(u+t-g/2,0,g/2,0,.6)}}
  // soft dark ring where things stand on the ground, too fine for the corner shading to catch
  contact(M){const p=[],c=[],ix=[],R=[[-.05,.62],[.0,.6],[.05,.34],[.13,.14],[.27,0]];for(const b of BOX){if(b.k==='floor'||b.k==='shade'||b.a[1]>.02&&!b.low)continue;const Y=b.a[1]+.007;const w=b.k==='wall',m=w||b.k==='plaster'||b.k==='house'?.75:1,g=b.k==='barrel'?.02:b.k==='barrier'?.07:0;
      const N=R.length,S=20,B=p.length/3,hx=(b.b[0]-b.a[0])/2-g,hz=(b.b[2]-b.a[2])/2-g,cx=(b.a[0]+b.b[0])/2,cz=(b.a[2]+b.b[2])/2,rd=b.k==='barrel';
      for(const[o,a]of R)for(let i=0;i<S;i++){const q=Math.floor(i/5),t=(q+(i%5)/4)*PI/2,sx=q===0||q===3?1:-1,sz=q<2?1:-1;p.push(...(rd?[cx+Math.cos(i/S*TAU)*(hx+o),Y,cz+Math.sin(i/S*TAU)*(hx+o)]:[cx+sx*hx+Math.cos(t)*o,Y,cz+sz*hz+Math.sin(t)*o]));c.push(0,0,0,a*m)}
      for(let r=0;r<N-1;r++)for(let i=0;i<S;i++){const u=B+r*S+i,v=B+r*S+(i+1)%S;ix.push(u,v,u+S,v,v+S,u+S)}if(!w)for(let i=1;i<S-1;i++)ix.push(B,B+i+1,B+i)}
    const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(p,3));h.setAttribute('color',new THREE.Float32BufferAttribute(c,4));h.setIndex(ix);const m=new THREE.Mesh(h,this.cm||(this.cm=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:2,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));m.userData.own=1;m.renderOrder=1;this.g.add(m)}
  // the city around a rooftop: built standing on the ground like any other house, then lowered
  city(M){const{W,L}=M,B=this.bat,at={};for(const k in B)at[k]=B[k].p.length;this.homes=[];Town.seed(41+W*10|0);const r=Town.r;let n=W|0;const D=M.roof;
    for(const s of[1,-1])for(let z=-L/2-14;z<L/2+14;){const d=8+r()*4;this.hi=n%6;Town.house(this,s*(W/2+12+r()*4),z+d/2,9+r()*3,d-1.2,[11,17.5,9.5,14.5,12.2][n%5]+r()*1.4,n++,[[-s,0],[0,1],[0,-1]]);z+=d}
    for(const s of[1,-1])for(let x=-W/2-4;x<W/2+4;){const d=8+r()*4;this.hi=n%6;Town.house(this,x+d/2,s*(L/2+12+r()*4),d-1.2,9+r()*3,[16.5,10.5,13.2,9.4][n%4]+r()*1.4,n++,[[0,-s],[1,0],[-1,0]]);x+=d}
    for(let i=0;i<34;i++){const a=i/34*TAU+.07,R=Math.max(W,L)/2+34+r()*26,h=12+r()*13+(i%7===0?9:0),x=Math.cos(a)*R,z=Math.sin(a)*R,w=5+r()*4;this.hi=i%6;this.block('h'+i%6,[x-w,0,z-w],[x+w,h,z+w],{s:.4},2);if(i%3===0)this.aerial(x,h,z,2.6,a);if(i%4===1)this.tank(x+1,h,z-1,.9,1.6,'tankb')}
    for(const k in B){const p=B[k].p;for(let i=(at[k]||0)+1;i<p.length;i+=3)p[i]-=D}}
  // doors on the small buildings, snow on whatever is out in it, markings
  fittings(M){for(const b of this.box){const{a,b:e,k}=b,w=e[0]-a[0],d=e[2]-a[2],cx=(a[0]+e[0])/2,cz=(a[2]+e[2])/2;
      if(M.dk!==undefined||M.snow)if(k==='plaster'&&b.low&&w>=2&&d>=2&&e[1]-a[1]>2.4){for(const s of[1,-1]){const F=w>=d?{o:[cx,s>0?e[2]:a[2]],u:[s,0],n:[0,s]}:{o:[s>0?e[0]:a[0],cz],u:[0,-s],n:[s,0]},y=a[1],c=(b.f?-1:1)*s*.35;
          Town.pane(this,F,'shut'+(M.snow?1:0),c-.48,c+.48,y+.02,y+2.1,.014,.5,0);for(const[p,q,u,v]of[[c-.6,c-.48,0,2.1],[c+.48,c+.6,0,2.1],[c-.64,c+.64,2.1,2.24]])Town.slab(this,F,'trim',p,q,y+u,y+v,0,.05,.5,1);Town.slab(this,F,'iron',c+.32,c+.4,y+1,y+1.05,0,.07);if(e[1]-y>2.6)this.put('lamp',F,c,y+2.42)}
        if(M.roof)this.aerial(cx+w*.25,e[1],cz,1.9,cx)}
      if(M.snow&&/^(crate|box[rb]|barrier|mcrate)$/.test(k)&&!this.box.some(q=>q!==b&&Math.abs(q.a[1]-e[1])<.01&&q.a[0]<cx&&q.b[0]>cx&&q.a[2]<cz&&q.b[2]>cz)){const o=k==='barrier'?-.13:.02,p=k==='barrier'?-.02:.02;this.block('snow',[a[0]-p,e[1]-.01,a[2]-o],[e[0]+p,e[1]+.055,e[2]+o],{s:.5},0)}}
    if(M.lips)Town.lips(this,M);
    if(M.roof){const b=this.box.find(b=>b.k==='deck'),s=b.b[0]*1.62,y=b.b[1]+.006;this.face('sign',[-s/2,y,s/2],[s,0,0],[0,0,-s],[0,1,0],{s:1/s,x:.5,y:.5},0)}
    // the pool: a stone lip round the edge, dark lane lines on the bottom
    if(M.side==='pool'){this.poolParty(M);const E=this.box.filter(b=>b.k==='deck'),X=Math.min(...E.map(b=>b.a[0]).filter(x=>x>3)),Z=Math.min(...E.map(b=>b.a[2]).filter(z=>z>3)),y=M.dk,I=(m,p,q)=>this.block(m,p,q,{s:.5},0);
      for(const s of[1,-1]){I('trim',s>0?[X-.05,y-.09,-Z]:[-X-.34,y-.09,-Z],s>0?[X+.34,y+.012,Z]:[-X+.05,y+.012,Z]);I('trim',s>0?[-X-.34,y-.09,Z-.05]:[-X-.34,y-.09,-Z-.34],s>0?[X+.34,y+.012,Z+.34]:[X+.34,y+.012,-Z+.05]);
        // a ladder on each long side
        const x=s*(X-.02),z=s*(Z-1.3);for(const q of[-.24,.24])this.pipe([[x+s*.42,y,z+q],[x+s*.42,y+.62,z+q],[x-s*.1,y+.62,z+q],[x-s*.1,.25,z+q]],.02,'zinc',FAR,8);for(const h of[.35,.65,.95])this.pipe([[x-s*.1,h,z-.24],[x-s*.1,h,z+.24]],.018,'zinc',FAR,6)}
      for(const f of[-.68,-.34,.34,.68])for(const s of[1,-1]){const x=f*X,z0=s>0?.6:-Z+1.6;this.face('pool2',[x-.13,.004,z0+Z-2.2],[.26,0,0],[0,0,-(Z-2.2)],[0,1,0],{s:.5},0)}}
    // Underpass: the road under the bridge has a line along each row of piers and a broken one down the middle, and every bay between the piers has two strip lights under the deck
    if(M.deco==='road'){const z=Math.max(...this.box.filter(b=>b.k==='pier').map(b=>b.a[2]))+.25,W=M.W,y=this.box.find(b=>b.k==='slab').a[1],w=.16,line=(x,z,l)=>this.face('road',[x,.004,z+w/2],[l,0,0],[0,0,-w],[0,1,0],{s:1},2);
      for(const s of[1,-1])line(-W/2,s*z,W);for(let x=-W/2;x<W/2-.1;x+=2.4)line(x,0,Math.min(1.3,W/2-x));
      for(let x=0;x<W/2-3;x+=4.8)for(const s of x?[1,-1]:[1])for(const q of[1,-1])this.block('glow',[s*x-.6,y-.08,q*(z-1.5)-.06],[s*x+.6,y,q*(z-1.5)+.06],{s:.5},2)}}
  poolParty({W,L}){
    // One batch for the pennants and striped rescue rings.
    const pos=[],rgb=[],colors=['#ff4765','#ffcf49','#15bbc3','#fff7dc'].map(v=>new THREE.Color(v));
    const tri=(a,b,c,i)=>{pos.push(...a,...b,...c);for(let j=0;j<3;j++)colors[i].toArray(rgb,rgb.length)};
    if(!this.partySign){
      const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=320;
      const c=canvas.getContext('2d');c.fillStyle='#fff4cb';c.fillRect(0,0,1024,320);
      c.fillStyle='#075469';c.fillRect(9,9,1006,302);
      c.fillStyle='#ffb947';c.beginPath();c.arc(150,147,98,0,Math.PI*2);c.fill();
      for(let i=0;i<4;i++){c.fillStyle=i%2?'#075469':'#32c8bb';c.fillRect(40,154+23*i,220,23)}
      c.font='italic 900 112px Arial';c.textAlign='center';
      for(const [v,y] of [['#ed5266',193],['#fff4cb',185]]){c.fillStyle=v;c.fillText('POOL PARTY',626,y,680)}
      const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
      this.partySign=new THREE.MeshBasicMaterial({map});
      this.partyMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide});
    }
    for(const s of [-1,1]){
      const z=s*(L/2-.08),sign=new THREE.Mesh(new THREE.PlaneGeometry(5,1.56),this.partySign);
      sign.position.set(0,4.65,z);sign.rotation.y=s>0?Math.PI:0;sign.userData.own=true;this.g.add(sign);
      const line=t=>[(t-.5)*W,5.78-3.8*t*(1-t),s*L*.16];
      const n=Math.round(W/.68);
      for(let i=0;i<n;i++){
        const a=line(i/n),b=line((i+1)/n),p=line((i+.5)/n);p[1]-=.61;
        tri(a,b,p,i%4);
        const u=a.slice(),v=b.slice();u[1]+=.025;v[1]+=.025;tri(a,b,u,3);tri(u,b,v,3);
      }
      for(const side of [-1,1]){
        const ring=new THREE.TorusGeometry(.45,.115,8,48).toNonIndexed(),a=ring.attributes.position;
        for(let i=0;i<a.count;i+=3){
          const point=j=>[side*(W/2-.17+a.getZ(j)),2.7+a.getY(j),s*L*.27+a.getX(j)];
          const angle=Math.atan2(a.getY(i)+a.getY(i+1)+a.getY(i+2),a.getX(i)+a.getX(i+1)+a.getX(i+2));
          tri(point(i),point(i+1),point(i+2),Math.cos(4*angle)>.5?3:0);
        }
        ring.dispose();
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
    const m=new THREE.Mesh(g,this.partyMat);m.userData.own=true;this.g.add(m);
  }
  // the street around the arena: looks only, nothing here can be touched
  dress(M){const{W,L}=M;this.homes=[];Town.seed(77+W*10|0);const r=Town.r;let n=W|0;
    for(const s of[1,-1])for(let z=-L/2-1;z<L/2+2;){const d=5.5+r()*3.5,h=[7.6,10.6,8.2,10.9][n%4]+r()*.6;this.hi=n%6;Town.house(this,s*(W/2+.5+3.1+r()*.3),z+d/2,6,d-.25,h,n++,[[-s,0],[0,1],[0,-1]]);z+=d}
    this.homes.end=this.homes.length;
    for(const s of[1,-1])for(let x=-W/2-1;x<W/2+1;){const d=5+r()*3;this.hi=n%6;Town.house(this,x+d/2,s*(L/2+.5+3.2),d-.25,6,[8,11,7.7][n%3]+r()*.6,n++,[[0,-s],[1,0],[-1,0]]);x+=d}
    // houses inside the arena, set in a touch so their lower walls stand proud, with a shutter and a lamp
    for(const b of this.box)if(b.k==='house'){const[x0,,z0]=b.a,[x1,h,z1]=b.b,keep=this.homes;this.homes=[];this.hi=n%6;Town.house(this,(x0+x1)/2,(z0+z1)/2,x1-x0-.06,z1-z0-.06,h,n++,[[1,0],[-1,0],[0,1],[0,-1]]);this.homes=keep;
      for(const s of[1,-1])for(const F of[{o:[(x0+x1)/2,s>0?z1:z0],u:[s,0],n:[0,s],l:x1-x0},{o:[s>0?x1:x0,(z0+z1)/2],u:[0,-s],n:[s,0],l:z1-z0}]){const c=(b.f?-1:1)*s*(F.l>5?.18:0)*F.l,g=F.n[0]===0;Town.pane(this,F,g?'painted_metal_shutter':'shut'+n%3,c-(g?1.15:.5),c+(g?1.15:.5),.02,g?2.5:2.15,.012,.5,0);const w=g?1.15:.5,t=g?2.5:2.15;for(const[p,q,y,Y]of[[c-w-.14,c-w,0,t],[c+w,c+w+.14,0,t],[c-w-.19,c+w+.19,t,t+.2]])Town.slab(this,F,'trim',p,q,y,Y,0,.05,.5,1);this.put('lamp',F,c,3.05)}}
    // a second row further off, lost in the haze
    for(let i=0;i<22;i++){const a=i/22*TAU+.1,R=Math.max(W,L)/2+20+r()*16,h=9+r()*8;this.hi=i%6;this.block('h'+i%6,[Math.cos(a)*R-4,0,Math.sin(a)*R-4],[Math.cos(a)*R+4+r()*3,h,Math.sin(a)*R+4+r()*3],{s:.4},2);if(i%3===0)this.aerial(Math.cos(a)*R,h,Math.sin(a)*R,2.4,a)}
    // wires over the street
    for(let i=0;i<5;i++){const z=-L*.42+i*L*.21+(r()-.5)*2,y=7+r()*1.6;this.cable(this.hook(-1,0,z,y),this.hook(1,0,z+(r()-.5)*5,y-.6+r()*1.2),.45+r()*.4,.012)}
    this.cable(this.hook(-1,2,-W/2-.4,6.6,1),this.hook(1,2,-W/2-.4,6.9,1),.5);this.cable(this.hook(-1,2,W/2+.4,6.8,1),this.hook(1,2,W/2+.4,6.4,1),.6);
    // closed shutters and pipes on the arena walls. Passage has a cross wall where the second shutter would go, so there it sits nearer the middle
    const up=M.name==='Passage'?.06:.13,Y0=M.y0||0;
    for(const s of[1,-1]){const F={o:[s*W/2,0],u:[0,s],n:[-s,0]};for(const z of[-L*.28,L*up]){Town.pane(this,F,'painted_metal_shutter',z-1.15,z+1.15,Y0+.02,Y0+2.5,.012,.5,0);for(const[a,b,c,d]of[[z-1.29,z-1.15,Y0,Y0+2.5],[z+1.15,z+1.29,Y0,Y0+2.5],[z-1.34,z+1.34,Y0+2.5,Y0+2.72]])Town.slab(this,F,'trim',a,b,c,d,0,.05,.5,1)}
      this.spout([s*(W/2-.06),0,s*L*.36],[s*(W/2-.06),Y0+4.2,s*L*.36],[s*(W/2+.1),Y0+4.4,s*L*.36],.05,[.05,.045,.035,.6],12);for(const y of[.6,2.3,4])Town.slab(this,F,'iron',L*.36-.08,L*.36+.08,Y0+y,Y0+y+.04,0,.115);
      this.put('box',F,L*.36-.45*s-.35,Y0+1.5);this.put('lamp',F,-L*.28,Y0+3.05);this.put('lamp',F,L*up,Y0+3.05)}
    // washing across the street, above anything that matters
    if(M.snow)return;
    this.laundry(this.hook(-1,0,-L*.4,6.6,1),this.hook(1,0,-L*.4+2,7,1),r);this.laundry(this.hook(-1,0,L*.4,6.9,1),this.hook(1,0,L*.4-2,6.5,1),r);}
}
const _n=new V3(),_sd=new V3(),_su=new V3(),_sw=new V3(),FAR=[.05,.042,.03,.85],DEEP=[.05,.042,.03,.22];
