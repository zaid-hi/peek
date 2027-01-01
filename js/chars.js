// The characters a player can pick (Loadout, Character). The bodies are from the Microsoft Rocketbox library (MIT, data/chars/LICENSE-Microsoft-Rocketbox.md).
// Everybody has the same hit areas: those are built from the joints alone (mkCaps in js/body.js), and every body has the soldier's joints.
// tools/pack_chars.py fits each body onto them, tools/check_chars.py (stamp.py runs it) stops a publish if one differs, and Kit.body in js/body.js refuses one while the game runs.
// To add a new character: one line at the END of CHARS with the next number, `python3 -I tools/pack_chars.py . SOURCES that_key`, its number in CHARS_ON below, and `python tools/stamp.py .`.
//  n: its name on the menu. src: its folder in the library. hat: its helmet comes off at a shot in the head. drop: parts of the model that are left out.
//  t: how much of the enemy or team colour its clothes take (the soldier's helmet and gear take a lot, plain clothes need their own share to tell friend from foe as well
//     as he does). Measured in the darkest place of Courtyard so that every body shows its colour at least like the soldier. A new body without one gets .25.
//  e: how strong its bright outline is against the soldier's (1 when left out). Two bodies whose colours come close to a dark wall under the tint have more.
// The number is what clips, clip links and the other players' pages keep. Never change one and never use one twice. 0 to 99 are for library bodies, 100 and up for drawn ones.
// A character that is not in the game (not on CHARS_ON, or with no piece in data/p) keeps its line and its number here, is not offered and is drawn as the soldier:
// so is a saved pick, a player online, a clip or a clip link that names it. Nothing of it is ever downloaded.
// THE CHARACTERS IN THE GAME, by number, in the order of the Character page. The soldier, 0, always stays. To swap one, change its number in this line and run
// `python tools/stamp.py .`: that brings the new body and its card picture in from the branch characters-archive, where all 52 are kept, and takes the one that left out.
const CHARS_ON=[0,1,2,4];
// the card pictures in data/chars (tools/char_pics.cjs makes them from the game). Raise this when they are made again, so that nobody keeps an old one
const CHAR_PIC=2;
const CHARS=[
 {"id":0,"k":"soldier","n":"Soldier","src":"Professions/Military_Male_04","hat":1},
 {"id":1,"k":"military_female_01","n":"Army","src":"Professions/Military_Female_01","hat":1,"t":0.16},
 {"id":2,"k":"female_adult_04","n":"Leather jacket","src":"Adults/Female_Adult_04","t":0.21},
 {"id":3,"k":"sports_female_02","n":"Tank top","src":"Professions/Sports_Female_02","t":0.24},
 {"id":4,"k":"female_party_01","n":"Night out","src":"Professions/Female_Party_01","t":0.28},
 {"id":5,"k":"police_male_04","n":"Guard","src":"Professions/Police_Male_04","t":0.21},
 {"id":6,"k":"male_adult_04","n":"Bomber jacket","src":"Adults/Male_Adult_04","t":0.21},
 {"id":7,"k":"male_adult_10","n":"Track jacket","src":"Adults/Male_Adult_10","t":0.23},
 {"id":8,"k":"fire_male_04","n":"Firefighter","src":"Professions/Fire_Male_04","t":0.18},
 {"id":9,"k":"business_female_01","n":"Dark suit","src":"Professions/Business_Female_01","t":0.21},
 {"id":10,"k":"business_female_04","n":"Pinstripe suit","src":"Professions/Business_Female_04","t":0.21},
 {"id":11,"k":"business_male_01","n":"Black suit","src":"Professions/Business_Male_01","t":0.19},
 {"id":12,"k":"business_male_07","n":"Shirt and tie","src":"Professions/Business_Male_07","t":0.29},
 {"id":13,"k":"chef_female_01","n":"Chef","src":"Professions/Chef_Female_01","t":0.30},
 {"id":14,"k":"construction_female_01","n":"Site crew","src":"Professions/Construction_Female_01","t":0.21},
 {"id":15,"k":"construction_male_01","n":"Builder","src":"Professions/Construction_Male_01","t":0.22},
 {"id":16,"k":"construction_male_08","n":"Hi-vis","src":"Professions/Construction_Male_08","t":0.19},
 {"id":17,"k":"delivery_male_01","n":"Courier","src":"Professions/Delivery_Male_01","t":0.20},
 {"id":18,"k":"female_adult_01","n":"Pink shirt","src":"Adults/Female_Adult_01","t":0.25},
 {"id":19,"k":"female_adult_03","n":"Purple top","src":"Adults/Female_Adult_03","t":0.25},
 {"id":20,"k":"female_adult_05","n":"Pink blazer","src":"Adults/Female_Adult_05","t":0.26},
 {"id":21,"k":"female_adult_07","n":"Brown jacket","src":"Adults/Female_Adult_07","t":0.21},
 {"id":22,"k":"female_adult_08","n":"Grey tee","src":"Adults/Female_Adult_08","t":0.26},
 {"id":23,"k":"female_adult_12","n":"Black hoodie","src":"Adults/Female_Adult_12","t":0.22},
 {"id":24,"k":"female_adult_13","n":"Grey vest","src":"Adults/Female_Adult_13","t":0.25},
 {"id":25,"k":"female_adult_17","n":"Green tee","src":"Adults/Female_Adult_17","t":0.28},
 {"id":26,"k":"fire_female_02","n":"Smoke mask","src":"Professions/Fire_Female_02","t":0.15},
 {"id":27,"k":"fire_male_02","n":"Face shield","src":"Professions/Fire_Male_02","t":0.17},
 {"id":28,"k":"fire_male_06","n":"Fire crew","src":"Professions/Fire_Male_06","t":0.18},
 {"id":29,"k":"gardener_male_01","n":"Gardener","src":"Professions/Gardener_Male_01","t":0.21},
 {"id":30,"k":"male_adult_01","n":"Striped polo","src":"Adults/Male_Adult_01","t":0.25},
 {"id":31,"k":"male_adult_05","n":"Field vest","src":"Adults/Male_Adult_05","t":0.19},
 {"id":32,"k":"male_adult_06","n":"Red sweater","src":"Adults/Male_Adult_06","t":0.17},
 {"id":33,"k":"male_adult_12","n":"Denim jacket","src":"Adults/Male_Adult_12","t":0.23},
 {"id":34,"k":"male_adult_13","n":"Argyle","src":"Adults/Male_Adult_13","t":0.23},
 {"id":35,"k":"male_adult_17","n":"Rain jacket","src":"Adults/Male_Adult_17","t":0.22},
 {"id":36,"k":"male_adult_18","n":"Hood up","src":"Adults/Male_Adult_18","t":0.22},
 {"id":37,"k":"medical_female_02","n":"Doctor","src":"Professions/Medical_Female_02","t":0.25},
 {"id":38,"k":"medical_female_03","n":"Paramedic","src":"Professions/Medical_Female_03","t":0.30},
 {"id":39,"k":"medical_male_02","n":"Medic","src":"Professions/Medical_Male_02","t":0.29},
 {"id":40,"k":"medical_male_03","n":"Consultant","src":"Professions/Medical_Male_03","t":0.24},
 {"id":41,"k":"medical_male_04","n":"Surgeon","src":"Professions/Medical_Male_04","t":0.24,"e":2},
 {"id":42,"k":"pilot_female_01","n":"Captain","src":"Professions/Pilot_Female_01","t":0.25},
 {"id":43,"k":"pilot_male_01","n":"Pilot","src":"Professions/Pilot_Male_01","t":0.19},
 {"id":44,"k":"pilot_male_03","n":"First officer","src":"Professions/Pilot_Male_03","t":0.25},
 {"id":45,"k":"police_female_01","n":"Riot gear","src":"Professions/Police_Female_01","drop":"machinegun shotgun","t":0.20},
 {"id":46,"k":"police_male_01","n":"Patrol","src":"Professions/Police_Male_01","t":0.24,"e":1.5},
 {"id":47,"k":"police_male_06","n":"Police vest","src":"Professions/Police_Male_06","t":0.23},
 {"id":48,"k":"security_female_01","n":"Security","src":"Professions/Security_Female_01","t":0.20},
 {"id":49,"k":"security_male_01","n":"Night watch","src":"Professions/Security_Male_01","t":0.21},
 {"id":50,"k":"sports_male_02","n":"Footballer","src":"Professions/Sports_Male_02","t":0.24},
 {"id":51,"k":"sports_male_04","n":"Runner","src":"Professions/Sports_Male_04","t":0.27},
 {"id":52,"k":"wood_male_01","n":"Carpenter","src":"Professions/Wood_Male_01","t":0.25}
];
const CHAR=(()=>{const P=typeof PARTS==='undefined'?null:PARTS,on=[...new Set([0,...CHARS_ON])].map(i=>CHARS.find(c=>c.id===i)).filter(c=>c&&!c.off&&(c.k==='soldier'||!P||P['c_'+c.k])),by=Object.fromEntries(on.map(c=>[c.k,c])),num=Object.fromEntries(on.map(c=>[c.id,c.k]));
 return{
  // the ones in the game
  list:on,
  // the Character page: [heading, [keys]]. So few that they need no headings
  menu:[['',on.map(c=>c.k)]],
  // what is drawn for this pick: itself, or the soldier if the game does not have it (any more, or yet)
  key:k=>typeof k==='string'&&Object.hasOwn(by,k)?k:'soldier',
  get:k=>by[CHAR.key(k)],
  name:k=>by[CHAR.key(k)].n,
  // to and from the number that is sent and stored. Anything unknown is the soldier
  id:k=>by[CHAR.key(k)].id,
  of:n=>Number.isInteger(n)&&Object.hasOwn(num,n)?num[n]:'soldier',
  // a body for the computer: any of them, but not one of these (the player first)
  any(not=[]){let L=on.map(c=>c.k).filter(k=>!not.includes(k));/* more computer players than bodies: they may look alike, but not like the first of these, the player */if(!L.length)L=on.map(c=>c.k).filter(k=>k!==not[0]);return L.length?L[Math.floor(Math.random()*L.length)]:'soldier'}}})();
