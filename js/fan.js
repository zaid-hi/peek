// Artist models and paints. See credits.html for the sources and changes.
// Register after dual.js so old knife IDs still mean the same thing online.
const Fan = {
  knives:{
    cyb:['Neon Edge','ske','vol','#00dcd8','#a4fff4',.186,0,9],
    kuk:['Hooked Claw','hun','hel','#278cff','#82ffff',.137,.106,6],
    dam:['Blue Damascus','bay','sha','#1345ee','#59deff',.188,0,1],
    ara:['Arabian Dagger','bay','ecl','#f79b0d','#fff0a4',.183,0,7],
    bal:['Folding Karambit','fly','twi','#9aa8c0','#f0f6ff',.047,-.076,11],
    blk:['Black Fighter','ske','red','#8895bf','#e6f9ff',.213,0,4],
    cos:['Space Butterfly','fly','mon','#843dff','#ff85dc',.103,-.016,0]
  },
  owners:{me:{value:0},foe:{value:0},pic:{value:0}},
  time:{value:0}, pulse:{value:0}, fade:3, maps:{}, heads:[],
  code(){return (+S.fanak||0)+4*(+S.fanawp||0)},
  selected(k){return k==='ak'||k==='awp'?+S['fan'+k]||0:0},
  tick(dt){
    this.time.value=(this.time.value+dt)%600;
    this.pulse.value=Math.max(0,this.pulse.value-dt*this.fade);
    this.owners.pic.value=this.code();
    if(!REP.on){ // a clip shows the skins of the match it was cut from
      this.owners.me.value=this.owners.pic.value;
      // the soldier behind the menu carries your gun, a computer player does not
      if(!net.live)this.owners.foe.value=G.on?0:this.owners.pic.value;
    }
    this.crests();
  },
  // the dragon on top of the AK. It hangs on the gun only while its owner wears that skin, so other AKs have no shadow or outline of it
  hang(g,m,u){
    const head=new THREE.Mesh(this.crest,m),on=g.getObjectByName('body')||g.children[0];
    head.castShadow=head.receiveShadow=true;head.userData.crest=true;
    on.add(head);this.heads.push({head,on,u:this.owners[u]||this.owners.foe});
  },
  bare(g){this.heads=this.heads.filter(h=>{let o=h.on;while(o&&o!==g)o=o.parent;if(o)h.head.removeFromParent();return !o})},
  crests(){for(const h of this.heads)if((h.u.value%4===1)!==!!h.head.parent){if(h.head.parent)h.head.removeFromParent();else h.on.add(h.head)}},
  glow(v,fade=3){this.pulse.value=v;this.fade=fade},
  // the colour of the flash and the bullet for the gun k of 'me' or 'foe'
  tint(k,u){
    const v=this.owners[u].value,id=k==='ak'?v%4:k==='awp'?v>>2:0;
    return !id?undefined:k==='ak'?id===1?'#ff680e':'#ff273c':id===1?'#48bcff':'#ff1644';
  },
  snd(k){return k==='ak'?this.selected(k)===1?'fd':'rs':this.selected(k)===1?'iq':'bh'},
  look(k){if(!this.selected(k)||performance.now()-(this.lt||0)<900)return;this.lt=performance.now();this.glow(.9,.8);SFX.lux&&SFX.lux(this.snd(k),'open')},
  // the kill that ends a duel. With more people in the game it would cover the next opponent
  kill(k,pos,d){
    const id=this.selected(k);if(!id||DM.on||!kfx)return;
    const c=L=>L.map(x=>new THREE.Color(x)),[e,col]=k==='ak'?id===1?['wyr']:['red']:id===1?['vol',c(['#ff3dbd','#48bcff'])]:['fau',c(['#ff1230','#ff8a8a'])];
    kfx.play(e,pos,d,col);SFX.lux&&SFX.lux(e,'kill');
  },
  shot(k){
    const id=this.selected(k);
    if(!id)return;
    this.glow(1);SFX.lux&&SFX.lux(this.snd(k),'shot');
    if(k==='ak')return id===1?'#ff680e':'#ff273c';
    this.blue=!this.blue;
    return id===1?(this.blue?'#48bcff':'#ff3dbd'):'#ff1644';
  },
  async loadKnife(k){
    const scene=(await glb(k+'.glb')).scene,geo={},maps={};
    for(const mesh of scene.children){
      const [part,id,i]=mesh.name.split('_'),key=k+'_'+id;
      if(id!=='9'&&!maps[key]){
        const t=maps[key]=await tex(key,true);
        t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;
      }
      (geo[part]??={})[key+'_'+i]=mesh.geometry;
    }
    Object.assign(LUX[k],{geo,maps});
  },
  // the daylight on the hands is strong, so pale metal needs to be darker than the artist drew it
  steel:{
    blk:'diffuseColor.rgb*=.3;',
    kuk:'diffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.)),vec3(1.5))*.5;',
    dam:'float bl=smoothstep(.04,.2,diffuseColor.b-diffuseColor.r);diffuseColor.rgb*=mix(.5,1.,bl);metalnessFactor=mix(.85,.15,bl);',
    bal:'diffuseColor.rgb*=.75;',
    cos:'float neb=smoothstep(.05,.22,max(diffuseColor.r,diffuseColor.b)-diffuseColor.g);diffuseColor.rgb*=mix(.3,1.,neb);glint+=neb*(.03+.3*fanAct);'
  },
  materials(k,m,u,ghost){
    const U=LUXU[u.replace(/\d+$/,'')]||LUXU.me;
    for(const group of Object.values(LUX[k].geo))for(const name in group){
      const key=name.slice(0,name.lastIndexOf('_')),id='x'+name;
      if(m[id])continue;
      const cached='fan_'+key;
      if(!m[cached]){
        const map=LUX[k].maps[key];
        const x=new THREE.MeshStandardMaterial({map:map||null,color:map?0xffffff:0x555569,
          metalness:k==='ara'?.55:.7,roughness:.36,side:THREE.DoubleSide,...(ghost?{transparent:true,opacity:.2,depthWrite:false}:{})});
        x.onBeforeCompile=s=>{
          Object.assign(s.uniforms,{fanA:U.a,fanB:U.b,fanAct:U.p,fanTime:Fan.time});
          s.vertexShader='varying float fanY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfanY=position.y;');
          s.fragmentShader='varying float fanY; uniform vec3 fanA,fanB; uniform float fanAct,fanTime;\n'+s.fragmentShader.replace('#include <lights_physical_fragment>',`
            float edge=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
            float wave=pow(max(0.,.5+.5*cos(fanY*38.-fanTime*3.)),10.);
            // at rest only a breath of light: it should look like real metal. The glow comes with a slash or a look
            float glint=.006+edge*(.05+fanAct*.5)+wave*(.022+.34*fanAct);
            ${k==='cyb'?'float neon=smoothstep(.03,.15,diffuseColor.g-diffuseColor.r);glint+=neon*(.8+.5*fanAct);diffuseColor.rgb*=.5;':''}
            ${this.steel[k]||''}
            totalEmissiveRadiance+=mix(fanA,fanB,wave)*glint;
            #include <lights_physical_fragment>`);
        };
        x.customProgramCacheKey=()=>k==='cyb'?'fanNeon':this.steel[k]?'fan-'+k:'fanSteel';m[cached]=x;
      }
      m[id]=m[cached];
    }
  },
  async loadGun(k){
    if(k==='awp')this.maps.awp=await Promise.all([tex('paint72',true),tex('paint73',true)]);
    if(k==='ak'){
      const [t,g]=await Promise.all([tex('paint79',true),glb('crest.glb')]);
      this.maps.ak=[t,t];this.crest=g.scene.children[0].geometry;
    }
  },
  finish(m,k,u,crest=false){
    const prev=m.onBeforeCompile,cache=m.customProgramCacheKey(),awp=k==='awp';
    m.customProgramCacheKey=()=>cache+'fan'+k+crest;
    m.onBeforeCompile=s=>{
      prev.call(m,s);
      Object.assign(s.uniforms,{fanID:this.owners[u]||this.owners.foe,fanTime:this.time,
        fanPulse:u==='me'?this.pulse:{value:0},paintA:{value:this.maps[k][0]},paintB:{value:this.maps[k][1]}});
      s.vertexShader='varying vec3 fanPos,fanN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfanPos=position;fanN=normal;');
      s.fragmentShader='varying vec3 fanPos,fanN; uniform int fanID; uniform float fanTime,fanPulse; uniform sampler2D paintA,paintB;\n'+s.fragmentShader.replace('#include <lights_physical_fragment>',`
        int skin=${awp?'fanID/4':'fanID%4'};
        if(skin>0){
          vec2 st=${awp?'vec2((.34-fanPos.z)/1.18,(fanPos.y+.114)/.29)':'vec2((.32-fanPos.z)/.93,(fanPos.y+.177)/.27)'};
          // painted from the side: where the metal turns away, a softer picture instead of long stripes
          vec3 on=normalize(fanN);float soft=5.*smoothstep(.35,.9,1.-abs(on.x));
          vec3 ink=skin==1?texture2D(paintA,st,soft).rgb:texture2D(paintB,st,soft).rgb;
          // only the strong colours glow: white and black paint stay paint
          float sat=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b)),metal=.2,rough=.45;vec3 hot=ink*smoothstep(.12,.45,sat);
          float wave=pow(max(0.,.5+.5*cos(19.*fanPos.z+fanTime*2.)),8.);
          float glow=.04+.16*wave+fanPulse*(.5+wave);
          ${awp?'':crest?`{ // dragon: dark red scales with gold edges, heat between them
            float u=fanPos.z*78.,v=(fanPos.y+fanPos.x*.6)*96.;
            float e=max(abs(fract(u+v)-.5),abs(fract(u-v)-.5))*2.,line=smoothstep(.66,.8,e)*(1.-smoothstep(.86,.93,e)),gap=smoothstep(.88,.96,e);
            float ridge=smoothstep(.5,.95,on.y);
            ink=mix(mix(vec3(.05,.0022,.002)*(1.1-.35*e),vec3(.2,.07,.01),max(line*.3,ridge*.45)),vec3(.006,.001,.001),gap*.45);
            hot=vec3(1.,.16,.012)*gap*(.12+.75*fanPulse)+vec3(.6,.06,.008)*fanPulse*(.18+.5*ridge);metal=.6;rough=.37;
          }`:`if(skin==1){ // the gun under it: black steel, ember cracks that fade towards the stock
            vec2 q=fanPos.zy*vec2(34.,52.);float v=abs(sin(q.x+1.9*sin(q.y*1.3))+sin(q.y*1.7+.8*sin(q.x*2.1)));
            float crack=(1.-smoothstep(.01,.05,v))*smoothstep(.16,-.12,fanPos.z);
            ink=mix(vec3(.034,.03,.033),vec3(.2,.03,.01),crack);hot=vec3(1.,.22,.02)*crack*1.7;metal=.7;rough=.37;
          }`}
          diffuseColor.rgb=ink;metalnessFactor=metal;roughnessFactor=rough;
          #ifdef USE_AOMAP
          diffuseColor.rgb*=mix(.35,1.,texture2D(aoMap,vAoMapUv).r);// creases stay dark in the sun, as on every gun
          #endif
          totalEmissiveRadiance+=hot*glow;
        }
        #include <lights_physical_fragment>`);
    };
  }
};
for(const [k,[n,base,fx,a,b,tip,f,trail]] of Object.entries(Fan.knives)){
  LUX[k]={n,base,fx,col:[a,b],c:[new THREE.Color(a),new THREE.Color(b)]};
  CLIPS[k]=CLIPS[base];KAT[k]=KAT[base];KNAME[k]=n;
  const fly=base==='fly';
  LUXR[k]=[fly?0:.041,0,[f,tip-(fly?0:.041)],[0,fly?.005:.024],trail];
}
