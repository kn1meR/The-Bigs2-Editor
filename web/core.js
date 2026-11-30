/* ===== Core: format parsing + editing logic (no DOM) ===== */
const rd16=(b,o)=>(b[o]<<8)|b[o+1];
const rd32=(b,o)=>(b[o]*16777216)+(b[o+1]<<16)+(b[o+2]<<8)+b[o+3];
const be32=v=>[(v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255];
const getStr=(b,o,n)=>{let s='';for(let i=0;i<n&&b[o+i];i++)s+=String.fromCharCode(b[o+i]);return s};
const strBytes=(s,n)=>{const a=new Uint8Array(n);s=String(s||'');for(let i=0,j=0;i<s.length&&j<n-1;i++){let c=s.charCodeAt(i);if(c<32||c>126)c=63;a[j++]=c}return a};
const PLAYER_BLOB=32780; // extra block that follows some placeholder/created-player records

function detectKind(b){
  if(b.length<8)return null;
  if(b[0]===1&&rd16(b,1)===476)return 'teams';
  if(b[0]===2&&rd16(b,1)===214)return 'players';
  if(b[0]===5&&rd16(b,1)===1300)return 'rosters';
  if(b[0]===3&&rd16(b,1)===90)return 'stadiums';
  if(b[0]===4&&rd16(b,1)===145)return 'uniforms';
  return null;
}
function parseTeams(b){
  const rs=rd16(b,1),n=rd32(b,3),offs=[];
  if(7+n*rs>b.length)throw Error('file is shorter than its header says');
  for(let k=0;k<n;k++)offs.push(7+k*rs);
  return {rs,n,offs};
}
function parseRosters(b){
  const rs=rd16(b,1),n=rd16(b,3),st=rs+4,offs=[];
  if(5+n*st>b.length)throw Error('rosters file is shorter than its header says');
  for(let k=0;k<n;k++)offs.push(5+k*st);
  return {rs,n,offs};
}
function parsePlayers(b){
  const rs=rd16(b,1),n=rd32(b,3),L=b.length;
  const ok=o=>o+rs<=L&&b[o]===b[o+2]&&b[o+1]===b[o+3]&&(b[o]|b[o+1]);
  const endOk=o=>o<=L&&L-o<=4&&b.subarray(o).every(x=>x===0);
  const dead=new Set(),res=new Array(n);let warn='';
  const go=(k,o)=>{
    if(k===n)return endOk(o);
    const key=k*1e7+o; if(dead.has(key)||!ok(o)){dead.add(key);return false}
    res[k]=o;
    if(go(k+1,o+rs))return true;
    if(go(k+1,o+rs+PLAYER_BLOB))return true;
    dead.add(key);return false;
  };
  if(!go(0,7)){ // fallback: scan forward for the next plausible record
    warn='Player table layout was irregular; records were located by scanning.';
    let o=7;
    for(let k=0;k<n;k++){while(o<L&&!ok(o))o++;if(o>=L)throw Error('could not find all '+n+' player records');res[k]=o;o+=rs}
  }
  const byId=new Map();res.forEach(o=>byId.set(rd16(b,o),o));
  return {rs,n,offs:res,byId,warn};
}

/* Player fields (offsets inside a 214-byte record). "?" = best guess, verify in game. */
const POS=['P','C','1B','2B','3B','SS','LF','CF','RF','DH'];
const enumOf=a=>Object.fromEntries(a.map((v,i)=>[i,v]));
const PITCH={0:'0 · None',1:'1 · Fastball',2:'2 · Curve',3:'3 · Changeup',4:'4 · Slider',5:'5 · Sinker',6:'6 · Knuckleball',7:'7 · 2-seam',8:'8 · Cutter',9:'9 · Splitter',10:'10 · Gyro',11:'11 · Fuego',12:'12 · Screwball'}; // names from the game's own string table
/* Power-ups: byte 0x8B; text = globstr string 6499 + id (the game's own descriptions) */
const POWERUP={"0": "0 · None", "1": "1 · None (no power-up)", "2": "2 · +3 Glove for 1B,2B,3B,SS", "3": "3 · +3 Glove for Outfielders", "4": "4 · P and C can't be wounded", "5": "5 · +2 Glove for 1B,2B,3B,SS", "6": "6 · +2 Glove for Outfielders", "7": "7 · +2 Glove for C", "8": "8 · +1 Glove for 1B,2B,3B,SS", "9": "9 · +1 Glove for Outfielders", "10": "10 · +2 Glove for P", "11": "11 · Free Turbo when at bat", "12": "12 · 2 free Turbos at bat", "13": "13 · More Turbo when pitching", "14": "14 · +2 to attribs when behind", "15": "15 · +2 to attribs last inning", "16": "16 · +1 Contact for prev batter", "17": "17 · Wheelhouses shrink slower", "18": "18 · +1 Arm for 1B and 3B", "19": "19 · +1 Glove for 3B", "20": "20 · +1 Power for prev batter", "21": "21 · +1 to attribs last inning", "22": "22 · +1 Glove for C", "23": "23 · +1 Arm for 3B", "24": "24 · +1 Glove for SS", "25": "25 · +1 Power for team", "26": "26 · +1 Speed for Outfielders", "27": "27 · +2 Speed for Outfielders", "28": "28 · +1 for Pitching attribs", "29": "29 · +1 to attribs when behind", "30": "30 · +1 Speed for Infielders", "31": "31 · +1 Speed for 1B,2B,3B,SS", "32": "32 · +1 Glove for team", "33": "33 · Can't be wounded", "34": "34 · Free Turbo before 1st pitch", "35": "35 · Full Turbo before 1st pitch", "36": "36 · All HR's are No-Doubters", "37": "37 · 25K when pinch hitting", "38": "38 · 25K when relieving", "39": "39 · Large Wheelhouse for team", "40": "40 · Big Slam for his team", "41": "41 · Shrinks Wheelhouse fast", "42": "42 · +3 Arm for Outfielders", "43": "43 · +3 Arm for 1B,2B,3B,SS", "44": "44 · +3 Arm for C", "45": "45 · +2 Arm for Outfielders", "46": "46 · +2 Arm for 1B,2B,3B,SS", "47": "47 · +2 Arm for C", "48": "48 · +1 Arm for Outfielders", "49": "49 · +1 Arm for 1B,2B,3B,SS", "50": "50 · +1 Arm for C", "51": "51 · Can't lose Fastball", "52": "52 · Can't lose Curveball", "53": "53 · Can't lose Changeup", "54": "54 · Can't lose Slider", "55": "55 · Can't lose Sinker", "56": "56 · Can't lose Knuckleball", "57": "57 · Can't lose 2 Seam", "58": "58 · Can't lose Cutter", "59": "59 · Can't lose Splitter", "60": "60 · Can't lose Gyro", "61": "61 · +3 to attribs when behind", "62": "62 · Can't lose Screwball", "63": "63 · +5 Glove for 1B,2B,3B,SS", "64": "64 · +5 Glove for OF", "65": "65 · +5 Arm for 1B,2B,3B,SS", "66": "66 · +5 Speed for team", "67": "67 · +3 Contact for team", "68": "68 · +3 Power for team", "69": "69 · 100K when relieving", "70": "70 · 100K when at bat", "71": "71 · 100K when in last inning", "72": "72 · +6 Glove for team", "73": "73 · +6 Batting for team", "74": "74 · +1 to attribs for team", "75": "75 · +1 Contact for team", "76": "76 · +1 Speed for team", "77": "77 · +1 Arm for team", "78": "78 · +1 All for team", "79": "79 · +1 Arm for 3B and SS"};
/* stance byte 0x31 and pitching motion byte 0x30 -> animation names (checked against the players who own them) */
const STANCES=['wiggle_loop','generic_wiggle_1','generic_wiggle_2','generic_wiggle_3','generic_wiggle_4','generic_wiggle_5','generic_wiggle_6','generic_wiggle_7','generic_wiggle_8','generic_wiggle_9',
  'm_alou','j_bagwell','counsell','carlos','damon','everett','garciaparra','howard','maurer','mccan','ordonez','a_rodriguez','i_rodriguez','sanchez','sexon','sheffield','sizemore','soriano','suzuki','thome','wright','young','v_guerrero'];
const STANCE_L=['Generic 0','Generic 1','Generic 2','Generic 3','Generic 4','Generic 5','Generic 6','Generic 7','Generic 8','Generic 9',
  'Moises Alou','Jeff Bagwell','Craig Counsell','Carlos Lee','Johnny Damon','Adam Everett','Nomar Garciaparra','Ryan Howard','Joe Mauer','Brian McCann','Magglio Ordóñez','Alex Rodriguez','Iván Rodríguez','Freddy Sanchez','Richie Sexson','Gary Sheffield','Grady Sizemore','Alfonso Soriano','Ichiro Suzuki','Jim Thome','David Wright','Michael Young','Vladimir Guerrero'];
const MOTIONS=['generic_3q_highhands_highknee','generic_3q_highhands_lowknee','generic_3q_lowhands_highknee','generic_3q_lowhands_lowknee','generic_asian','generic_overhand','generic_tornado','generic_sub','generic_side',
  'cc_sabathia','b_arroyo','b_colon','j_smoltz','f_garcia','g_maddux','j_peavy','k_rogers','j_santana','c_schilling','m_mussina','m_rivera','r_clemens','r_halladay','r_johnson','t_glavine','t_hoffman','b_zito','c_carpenter','p_martinez','r_oswalt','j_schmidt','h_street','d_matsuzaka','b_ruth'];
const MOTION_L=['Generic ¾, high hands, high knee','Generic ¾, high hands, low knee','Generic ¾, low hands, high knee','Generic ¾, low hands, low knee','Generic Japanese style','Generic overhand','Generic tornado','Generic submarine','Generic sidearm',
  'CC Sabathia','Bronson Arroyo','Bartolo Colón','John Smoltz','Freddy García','Greg Maddux','Jake Peavy','Kenny Rogers','Johan Santana','Curt Schilling','Mike Mussina','Mariano Rivera','Roger Clemens','Roy Halladay','Randy Johnson','Tom Glavine','Trevor Hoffman','Barry Zito','Chris Carpenter','Pedro Martínez','Roy Oswalt','Jason Schmidt','Huston Street','Daisuke Matsuzaka','Babe Ruth'];
const STANCE_E=Object.fromEntries(STANCE_L.map((l,i)=>[i,i+' · '+l])),MOTION_E=Object.fromEntries(MOTION_L.map((l,i)=>[i,i+' · '+l]));
const PF=[
 {k:'first',o:5,l:'First name',t:'str',n:16,g:'id'},
 {k:'last',o:21,l:'Last name',t:'str',n:16,g:'id'},
 {k:'num',o:4,l:'Jersey #',t:'u8',g:'id'},
 {k:'pos',o:0x25,l:'Position',t:'enum',e:enumOf(POS),g:'id'},
 {k:'bats',o:0x27,l:'Bats',t:'enum',e:{0:'Left',1:'Right',2:'Switch'},g:'body'},
 {k:'throws',o:0x28,l:'Throws',t:'enum',e:{0:'Left',1:'Right'},g:'body'},
 {k:'height',o:0x2a,l:'Height (inches)',t:'u8',g:'body'},
 {k:'weight',o:0x2b,l:'Weight byte',t:'u8',g:'body'},
 {k:'stance',o:0x31,l:'Batting stance',t:'enum',e:STANCE_E,g:'body'},
 {k:'uniform',o:0x37,l:'Legend uniform code',t:'str',n:5,g:'body'},
 {k:'is_pitcher',o:0x2c,l:'Is a pitcher',t:'enum',e:{0:'No',1:'Yes'},g:'pit'},
 {k:'pitcher_role',o:0x26,l:'Pitcher role',t:'enum',e:{0:'None',1:'Starter',2:'Reliever',3:'Closer'},g:'pit'},
 {k:'pitch1',o:0x2d,l:'2nd pitch',t:'enum',e:PITCH,g:'pslot'},
 {k:'pitch2',o:0x2e,l:'3rd pitch',t:'enum',e:PITCH,g:'pslot'},
 {k:'pitch3',o:0x2f,l:'4th pitch',t:'enum',e:PITCH,g:'pslot'},
 {k:'motion',o:0x30,l:'Pitching motion',t:'enum',e:MOTION_E,g:'pit'},
 {k:'powerup',o:0x8b,l:'Power-up',t:'enum',e:POWERUP,g:'pu'},
 {k:'power',o:0x94,l:'Power',t:'rate',g:'bat'},
 {k:'contact',o:0x95,l:'Contact',t:'rate',g:'bat'},
 {k:'arm',o:0x96,l:'Arm',t:'rate',g:'bat'},
 {k:'fielding',o:0x97,l:'Fielding',t:'rate',g:'bat'},
 {k:'speed',o:0x98,l:'Speed',t:'rate',g:'bat'},
 {k:'velocity',o:0x99,l:'Fastball stars',t:'rate',g:'pslot'},
 {k:'control',o:0x9a,l:'2nd pitch stars',t:'rate',g:'pslot'},
 {k:'movement',o:0x9b,l:'3rd pitch stars',t:'rate',g:'pslot'},
 {k:'stamina',o:0x9c,l:'4th pitch stars',t:'rate',g:'pslot'},
 {k:'overall',o:0x9d,l:'Overall stars',t:'rate',g:'pit'},
];
const PFK=Object.fromEntries(PF.map(f=>[f.k,f]));
/* Look, gear & animation bytes. Not documented anywhere: worked out from patterns in the retail data
   (glasses wearers, legends, players with/without their own face, etc.). c: hi = clear pattern, md = probable, lo = guess */
const FACE_T=Object.fromEntries([...Array(16)].map((_,i)=>[i,`${i} · ${['African','Latin','Asian','Caucasian'][i>>2]} tone ${(i&3)+1}`]));
const APF=[
 {o:0x9e,l:'Skin & face template',g:'look',c:'hi',e:FACE_T,n:'Picks one of the 16 generic faces in models/players/cp/headtex.tex (African, Latin, Asian, Caucasian × 4 tones). Used for the arms’ skin tone and for players without their own head.'},
 {o:0xa8,l:'Generic head variant',g:'look',c:'md',n:'Almost only set (1–4) on players who have no head file of their own.'},
 {o:0xa4,l:'Tattoo, left arm',g:'look',c:'md',n:'pregen_cps.txt lists TattooLeft/TattooRight for created players with 66 meaning none; every shipped player has 66 here.'},
 {o:0xa5,l:'Tattoo, right arm',g:'look',c:'md',n:'Same list as the left arm (0–65 are designs, 66 is none).'},
 {o:0xb2,l:'Facial hair slot 1',g:'look',c:'md',n:'Created players stack up to four facial-hair pieces (FacialHair1–4 in pregen_cps.txt, 30 = none). Shipped players have their beards painted into their own face scans, so all four are 30.'},
 {o:0xb3,l:'Facial hair slot 2',g:'look',c:'md'},
 {o:0xb4,l:'Facial hair slot 3',g:'look',c:'md'},
 {o:0xb5,l:'Facial hair slot 4',g:'look',c:'md'},
 {o:0xa7,l:'Body type',g:'look',c:'hi',e:{0:'0 · Bruiser',1:'1 · Athletic',2:'2 · Stocky',3:'3 · Stout',4:'4 · Average'},n:'Follows real builds: Pedroia, Jeter, Lincecum are Athletic; Fielder, Sabathia, Sandoval are Stout; Thome, Pujols, Dunn are Bruiser. Same order as the game’s create-a-player list.'},
 {o:0xd3,l:'Face shape (generic heads?)',g:'look',c:'lo',n:'Five values used about equally, likely one of the five face-shape maps per ethnicity in headtex.tex (e.g. Latin_1…5_nm). Earlier versions mislabelled this as body type.'},
 {o:0xce,l:'Glasses / shades',g:'gear',c:'hi',e:{0:'0 · none',1:'1 · wears glasses',2:'2 · shades (on cap?)',3:'3 · shades (alt?)'},n:'1 is used by Reggie Jackson, Kent Tekulve and Kevin Gregg, who wore glasses.'},
 {o:0xcc,l:'Shades type',g:'gear',c:'md',n:'8 on everyone without shades.'},
 {o:0xcd,l:'Shades colour',g:'gear',c:'lo'},
 {o:0xc9,l:'Helmet style',g:'gear',c:'md',n:'Legends use 2 and 5 (old-style helmets); most others 7, 1 or 0.'},
 {o:0xc5,l:'Left wristband',g:'gear',c:'md',n:'4 on every pitcher (probably “none”).'},
 {o:0xc6,l:'Left wristband colour',g:'gear',c:'md'},
 {o:0xc7,l:'Right wristband',g:'gear',c:'md',n:'4 on every pitcher (probably “none”).'},
 {o:0xc8,l:'Right wristband colour',g:'gear',c:'md'},
 {o:0xba,l:'Left sleeve',g:'gear',c:'md',n:'Always equal to the right sleeve in the data; legends use 51.'},
 {o:0xbb,l:'Right sleeve',g:'gear',c:'md'},
 {o:0xbc,l:'Sleeve visibility',g:'gear',c:'lo'},
 {o:0xca,l:'Bat colour',g:'gear',c:'md',n:'Mostly 11, 0 or 23, grouped by team in places.'},
 {o:0xc4,l:'Socks',g:'gear',c:'md',e:{0:'0 · High',1:'1 · Low',2:'2 · Covered (pants over the socks)'},n:'The game’s socks options are High, Low and Covered. 0 is set on players known for high socks (Curtis Granderson, Grady Sizemore, Troy Tulowitzki, Juan Pierre, Coco Crisp, Eric Byrnes); 2 on long-pants players (David Ortiz, Paul Konerko, Aramis Ramirez).'},
 {o:0xd4,l:'Eye black',g:'gear',c:'lo',e:{0:'0 · none?',1:'1 · light?',2:'2 · medium?',3:'3 · heavy?'},n:'Never set on pitchers.'},
 {o:0xbd,l:'Elbow pad',g:'gear',c:'lo'},
 {o:0xbe,l:'Gear slot D',g:'gear',c:'lo',n:'Not socks (tested in-game). Set to 2, together with slot E, on a group of players including Vladimir Guerrero, Jason Bay and Jackie Robinson.'},
 {o:0xbf,l:'Gear slot E',g:'gear',c:'lo'},
 {o:0xc0,l:'Gear slot A',g:'gear',c:'lo'},
 {o:0xc1,l:'Gear slot B',g:'gear',c:'lo'},
 {o:0xc2,l:'Gear slot C',g:'gear',c:'lo'},
 {o:0xab,l:'Old-time look A',g:'gear',c:'md',n:'Set on legends only.'},
 {o:0xac,l:'Old-time look B',g:'gear',c:'md',n:'Set on legends only.'},
 {o:0x43,l:'Batting animation set',g:'anim',c:'lo'},
 {o:0x33,l:'Animation flag',g:'anim',c:'lo'},
 {o:0x36,l:'Animation flag 2',g:'anim',c:'lo'},
 {o:0x40,l:'Celebration / walk-up A',g:'anim',c:'lo'},
 {o:0x42,l:'Celebration / walk-up B',g:'anim',c:'lo'},
 {o:0x44,l:'Celebration / walk-up C',g:'anim',c:'lo'},
];
const LOOK_RANGE=[0x9e,0xd6]; // bytes copied by "copy look & gear"

function readPlayer(b,o){
  const p={id:rd16(b,o),off:o};
  for(const f of PF)p[f.k]=f.t==='str'?getStr(b,o+f.o,f.n):b[o+f.o];
  return p;
}
const pName=p=>p?((p.first.trim()+' '+p.last).trim()||'(blank #'+p.id+')'):'?';

/* Roster record: u32 team id, 3 rotation SPs, 18-man roster, 3 bullpen (player, role), 4 lineups */
const ROLE={0:'—',1:'1 · Long relief?',2:'2 · Middle relief?',4:'4 · Setup',5:'5 · Closer'};
const RO={rot:4,roster:0x10,pen:0x58,lu:0xb8,luSize:0x70,end:0x278};
function readRoster(b,o){
  const r={team:rd32(b,o),rot:[],roster:[],pen:[],lu:[]};
  for(let i=0;i<3;i++)r.rot.push(rd32(b,o+RO.rot+4*i));
  for(let i=0;i<18;i++)r.roster.push(rd32(b,o+RO.roster+4*i));
  for(let i=0;i<3;i++)r.pen.push([rd32(b,o+RO.pen+8*i),rd32(b,o+RO.pen+8*i+4)]);
  for(let L=0;L<4;L++){const a=o+RO.lu+RO.luSize*L,x={name:getStr(b,a,32),pos:[],bat:[]};
    for(let j=0;j<10;j++){x.pos.push(rd32(b,a+32+4*j));x.bat.push(rd32(b,a+72+4*j))}
    x.dh=!/^NODH/i.test(x.name); r.lu.push(x)}
  return r;
}
function rosterBytes(b,o,r){ // bytes for o+4 .. o+RO.end (keeps team id + names untouched)
  const out=b.slice(o+4,o+RO.end),put=(at,v)=>out.set(be32(v>>>0),at-4);
  r.rot.forEach((v,i)=>put(RO.rot+4*i,v));
  r.roster.forEach((v,i)=>put(RO.roster+4*i,v));
  r.pen.forEach(([p,role],i)=>{put(RO.pen+8*i,p);put(RO.pen+8*i+4,p?role:0)});
  r.lu.forEach((x,L)=>{const a=RO.lu+RO.luSize*L;x.pos.forEach((v,j)=>put(a+32+4*j,v));x.bat.forEach((v,j)=>put(a+72+4*j,v))});
  return out;
}
function validateRoster(r,getP){
  const m=[],R=new Set(r.roster.filter(Boolean)),nm=id=>pName(getP(id))+' (#'+id+')';
  const ids=r.roster.filter(Boolean);
  if(ids.length<18)m.push(`Roster has ${ids.length} of 18 players.`);
  if(new Set(ids).size!==ids.length)m.push('The same player is on the roster twice.');
  ids.forEach(id=>{if(!getP(id))m.push(`Roster slot points to player #${id}, which is not in players.bcd.`)});
  r.rot.forEach((id,i)=>{if(!id)m.push(`Rotation slot ${i+1} is empty.`);else if(!R.has(id))m.push(`Starter ${i+1}, ${nm(id)}, is not on the roster.`)});
  if(new Set(r.rot.filter(Boolean)).size!==r.rot.filter(Boolean).length)m.push('The same pitcher is in the rotation twice.');
  r.pen.forEach(([id])=>{if(id&&!R.has(id))m.push(`Reliever ${nm(id)} is not on the roster.`)});
  r.lu.forEach(x=>{
    const t=x.name||'Lineup',bats=x.bat.slice(1);
    const used=new Set([...x.pos,...bats].filter(Boolean));
    used.forEach(id=>{if(!R.has(id))m.push(`${t}: ${nm(id)} is not on the roster.`)});
    if(bats.some(v=>!v))m.push(`${t}: batting order has an empty spot.`);
    if(new Set(bats.filter(Boolean)).size!==bats.filter(Boolean).length)m.push(`${t}: a player bats twice.`);
    const need=x.dh?10:9;
    for(let j=0;j<need;j++)if(!x.pos[j])m.push(`${t}: nobody is playing ${POS[j]}.`);
    if(!x.dh&&x.pos[9])m.push(`${t}: has a DH but is a no-DH lineup.`);
    const fielders=x.pos.slice(1,need).filter(Boolean);
    if(new Set(fielders).size!==fielders.length)m.push(`${t}: one player is at two positions.`);
    fielders.forEach(id=>{if(!bats.includes(id))m.push(`${t}: ${nm(id)} is in the field but not in the batting order.`)});
    if(!x.dh&&x.pos[0]&&!bats.includes(x.pos[0]))m.push(`${t}: the pitcher must bat in a no-DH lineup.`);
    bats.forEach(id=>{if(id&&!x.pos.slice(x.dh?1:0).includes(id))m.push(`${t}: ${nm(id)} bats but has no position.`)});
  });
  return [...new Set(m)];
}
function autoLineups(r,getP){
  const P=id=>getP(id),R=r.roster.filter(id=>id&&P(id));
  const hitters=R.filter(id=>!P(id).is_pitcher&&P(id).pos!==0);
  const sc=id=>{const p=P(id);return p.contact*1.2+p.power+p.speed*.4+p.fielding*.3+p.overall*.5};
  const sp=(r.rot[0]&&R.includes(r.rot[0]))?r.rot[0]:(R.find(id=>P(id).is_pitcher)||0);
  const pos=new Array(10).fill(0),taken=new Set();
  const pick=(cands,f)=>{let best=0,bv=-1e9;cands.forEach(id=>{if(!taken.has(id)&&f(id)>bv){bv=f(id);best=id}});if(best)taken.add(best);return best};
  for(const j of [1,5,3,7,4,2,6,8]){
    let id=pick(hitters.filter(h=>P(h).pos===j),sc);
    if(!id){const grp=j>=2&&j<=5?[2,3,4,5]:j>=6?[6,7,8]:[1];id=pick(hitters.filter(h=>grp.includes(P(h).pos)),h=>sc(h)+P(h).fielding)}
    if(!id)id=pick(hitters,h=>sc(h)+P(h).fielding);
    pos[j]=id;
  }
  const dh=pick(hitters.filter(h=>P(h).pos===9),sc)||pick(hitters,h=>P(h).contact+P(h).power);
  const order=(nine,pitcher)=>{
    const left=new Set(nine.filter(Boolean)),take=f=>{let b=0,v=-1e9;left.forEach(id=>{if(f(P(id))>v){v=f(P(id));b=id}});left.delete(b);return b};
    const third=take(p=>p.contact+p.power),clean=take(p=>p.power*1.5+p.contact*.5),lead=take(p=>p.speed*1.5+p.contact),two=take(p=>p.contact*1.5+p.speed*.5);
    const rest=[...left].sort((a,b)=>(P(b).contact+P(b).power)-(P(a).contact+P(a).power));
    const bat=[0,lead,two,third,clean,...rest];if(pitcher)bat.push(pitcher);
    while(bat.length<10)bat.push(0);return bat.slice(0,10);
  };
  r.lu.forEach(x=>{
    const p=pos.slice();p[0]=sp;
    if(x.dh){p[9]=dh;x.pos=p;x.bat=order([...p.slice(1,9),dh],0)}
    else{p[9]=0;x.pos=p;x.bat=order(p.slice(1,9),sp)}
  });
  return r;
}

/* Teams */
const TF=[
 {k:'city',o:8,l:'City / first line',t:'str',n:32},
 {k:'name',o:40,l:'Team name',t:'str',n:32},
 {k:'abbr',o:72,l:'Abbreviation (asset key?)',t:'str',n:4},
 {k:'abbr2',o:76,l:'Abbreviation 2',t:'str',n:4},
 {k:'league',o:0x58,l:'League',t:'enum32',e:{0:'American',1:'National'}},
 {k:'division',o:0x5c,l:'Division',t:'enum32',e:{0:'East',1:'Central',2:'West',3:'None'}},
 {k:'kind',o:0x50,l:'Team type ?',t:'u32'},
 {k:'park',o:0x54,l:'Home ballpark',t:'park32'},
];
const SF=[
 {k:'name',o:4,l:'Stadium name',t:'str',n:35},
 {k:'code',o:39,l:'Asset code (model key?)',t:'str',n:8,warn:1},
 {k:'mlb',o:74,l:'MLB ballpark flag ?',t:'u8'},
 {k:'dome',o:75,l:'Closed dome ?',t:'u8'},
 {k:'street',o:76,l:'Street / city venue ?',t:'u8'},
];
const UF=[
 {k:'team',o:4,l:'Team',t:'team32'},
 {k:'label',o:8,l:'Label',t:'str',n:10,sug:1},
 {k:'away',o:46,l:'Home or away',t:'enum8',e:{0:'Home',1:'Away'}},
 {k:'style',o:47,l:'Style',t:'str',n:10,sug:1},
 {k:'asset',o:18,l:'Texture ID (asset key)',t:'str',n:10,warn:1},
 {k:'code',o:28,l:'Short code (asset key)',t:'str',n:10,warn:1},
 {k:'c1',o:71,l:'Color 1 (cap/helmet?)',t:'str',n:10,sug:1},
 {k:'c2',o:81,l:'Color 2 ?',t:'str',n:10,sug:1},
 {k:'c3',o:91,l:'Color 3 (accent?)',t:'str',n:10,sug:1},
 {k:'c4',o:101,l:'Glove / leather color ?',t:'str',n:10,sug:1},
];
const TBL={teams:{F:null,rs:476},stadiums:{F:SF,rs:90},uniforms:{F:UF,rs:145}};
function readRec(b,o,F){const r={id:rd32(b,o),off:o};for(const f of F)r[f.k]=f.t==='str'?getStr(b,o+f.o,f.n):(f.t==='u8'||f.t==='enum8')?b[o+f.o]:rd32(b,o+f.o);return r}
function readTeam(b,o){return readRec(b,o,TF)}
TBL.teams.F=TF;

/* CSV */
function csvLine(a){return a.map(v=>{v=String(v??'');return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')}
function csvParse(s){
  const rows=[];let row=[],f='',q=false;
  for(let i=0;i<s.length;i++){const c=s[i];
    if(q){if(c==='"'){if(s[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;else if(c===','){row.push(f);f=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&s[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}
    else f+=c}
  if(f!==''||row.length){row.push(f);rows.push(row)}
  return rows.filter(r=>r.some(x=>x.trim()!==''));
}
const CSV_P=['id','first','last','num','pos','bats','throws','height','weight','is_pitcher','pitcher_role','pitch1','pitch2','pitch3','motion','stance','powerup','power','contact','arm','fielding','speed','velocity','control','movement','stamina','overall','uniform'];
const toCsvVal=(k,v)=>k==='pos'?POS[v]??v:k==='bats'?(['L','R','S'][v]??v):k==='throws'?(['L','R'][v]??v):v;
function fromCsvVal(k,s){
  s=String(s).trim();const u=s.toUpperCase();
  if(k==='pos'){const i=POS.indexOf(u);return i>=0?i:+s}
  if(k==='bats'){const i=['L','R','S'].indexOf(u[0]);return i>=0&&isNaN(+s)?i:+s}
  if(k==='throws'){const i=['L','R'].indexOf(u[0]);return i>=0&&isNaN(+s)?i:+s}
  return PFK[k].t==='str'?s:+s;
}

/* Minimal ZIP (stored, no compression) */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=a=>{let c=~0;for(let i=0;i<a.length;i++)c=CRC[(c^a[i])&255]^(c>>>8);return(~c)>>>0};
function makeZip(files){
  const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  const le=(n,v)=>{const a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=(v>>>(8*i))&255;return a};
  for(const f of files){
    const nm=enc.encode(f.name),c=crc32(f.data),sz=f.data.length;
    const lh=[le(4,0x04034b50),le(2,20),le(2,0),le(2,0),le(2,0),le(2,0x21),le(4,c),le(4,sz),le(4,sz),le(2,nm.length),le(2,0),nm];
    const ch=[le(4,0x02014b50),le(2,20),le(2,20),le(2,0),le(2,0),le(2,0),le(2,0x21),le(4,c),le(4,sz),le(4,sz),le(2,nm.length),le(2,0),le(2,0),le(2,0),le(2,0),le(4,0),le(4,off),nm];
    lh.forEach(x=>{parts.push(x);off+=x.length});parts.push(f.data);off+=sz;cen.push(...ch);
  }
  const cs=cen.reduce((s,x)=>s+x.length,0);
  const all=[...parts,...cen,le(4,0x06054b50),le(2,0),le(2,0),le(2,files.length),le(2,files.length),le(4,cs),le(4,off),le(2,0)];
  const out=new Uint8Array(all.reduce((s,x)=>s+x.length,0));let p=0;all.forEach(x=>{out.set(x,p);p+=x.length});return out;
}
/* ===== Head textures (.tex): little-endian container of zlib-compressed DXT textures ===== */
const le32=(b,o)=>(b[o]|(b[o+1]<<8)|(b[o+2]<<16)|(b[o+3]<<24))>>>0;
const putLe32=(b,o,v)=>{b[o]=v&255;b[o+1]=(v>>>8)&255;b[o+2]=(v>>>16)&255;b[o+3]=(v>>>24)&255};
function parseTexFile(b){
  if(le32(b,0)!==0x01020304)throw Error('not a Bigs 2 .tex file');
  const hdr=le32(b,4),size=le32(b,8),n=le32(b,12),tab=le32(b,16),ents=[];
  if(size!==b.length)throw Error('.tex size field does not match the file (damaged upload?)');
  for(let i=0;i<n;i++){const e=tab+20*i,nameOff=le32(b,e),comp=le32(b,e+4),off=le32(b,e+8),align=le32(b,e+12);
    let nm='';for(let j=nameOff;b[j];j++)nm+=String.fromCharCode(b[j]);
    ents.push({name:nm,comp:b.slice(off,off+comp),rawLen:rd32(b,off),align:align||16,flag:le32(b,e+16),entry:e});}
  return {hdr,n,tab,ents,head:b.slice(0,hdr),sorted:ents.every((x,i)=>!i||ents[i-1].name<=x.name)};
}
function buildTexFile(t){ // t.ents[i].comp = 4-byte BE raw length + zlib stream
  if(t.ents.length!==t.n||t.ents.some(e=>e.entry==null))return rebuildTexFile(t);
  let pos=t.hdr;const offs=[];
  t.ents.forEach(e=>{pos=Math.ceil(pos/e.align)*e.align;offs.push(pos);pos+=e.comp.length});
  const out=new Uint8Array(pos);out.set(t.head,0);putLe32(out,8,pos);
  t.ents.forEach((e,i)=>{putLe32(out,e.entry+4,e.comp.length);putLe32(out,e.entry+8,offs[i]);out.set(e.comp,offs[i])});
  return out;
}
/* full rebuild (entries added/removed): new table + name block, data re-laid out */
function rebuildTexFile(t){
  const n=t.ents.length,tab=0x18,namesOff=tab+20*n,enc=t.ents.map(e=>{const u=new Uint8Array(e.name.length+1);for(let i=0;i<e.name.length;i++)u[i]=e.name.charCodeAt(i)&255;return u});
  let namesEnd=namesOff;enc.forEach(u=>namesEnd+=u.length);
  const hdr=t.hdr%2048===0?Math.ceil(namesEnd/2048)*2048:namesEnd;
  let pos=hdr;const offs=[];t.ents.forEach(e=>{pos=Math.ceil(pos/e.align)*e.align;offs.push(pos);pos+=e.comp.length});
  const out=new Uint8Array(pos);[0x01020304,hdr,pos,n,tab,namesOff].forEach((v,i)=>putLe32(out,4*i,v));
  let np=namesOff;t.ents.forEach((e,i)=>{const r=tab+20*i;putLe32(out,r,np);putLe32(out,r+4,e.comp.length);putLe32(out,r+8,offs[i]);putLe32(out,r+12,e.align);putLe32(out,r+16,e.flag??1);out.set(enc[i],np);np+=enc[i].length;out.set(e.comp,offs[i])});
  return out}
/* insert a new item (keeps name order when the file is sorted); returns its index */
function texInsert(t,name,comp,like){const e={name,comp,rawLen:rd32(comp,0),align:like?like.align:16,flag:like?like.flag:1,entry:null};
  let i=t.ents.length;if(t.sorted){i=t.ents.findIndex(x=>x.name>name);if(i<0)i=t.ents.length}
  t.ents.splice(i,0,e);return i}
/* ---------- head model (heads/headXXXX.big): BCG3ZIPd + BE size + zlib -> container with a skinned head mesh ---------- */
function headMeshRaw(b){if(getStr(b,0,8)!=='BCG3ZIPd')throw Error('not a compressed model');return zInflate(b.subarray(12))}
function parseHeadMesh(raw){
  if(le32(raw,0)!==0x01020304)throw Error('not a model container');
  const n=le32(raw,12),tab=le32(raw,16),E={};
  for(let i=0;i<n;i++){const e=tab+20*i;let nm='';for(let j=le32(raw,e);raw[j];j++)nm+=String.fromCharCode(raw[j]);E[nm]={size:le32(raw,e+4),off:le32(raw,e+8)}}
  const vk=Object.keys(E).find(k=>/ Vertices 0$/.test(k)),ik=vk&&vk.replace(/Vertices 0$/,'Indices 0');
  if(!vk||!E[ik])throw Error('no head mesh in this model');
  const I=E[ik],ni=I.size>>1,idx=new Uint16Array(ni);let mx=0;
  for(let j=0;j<ni;j++){const v=rd16(raw,I.off+2*j);idx[j]=v;if(v!==0xffff&&v>mx)mx=v}
  const nv=mx+1,V=E[vk],stride=V.size/nv;if(stride%4||stride<20)throw Error('unexpected vertex layout');
  const dv=new DataView(raw.buffer,raw.byteOffset,raw.byteLength),pos=new Float32Array(nv*3),uv=new Float32Array(nv*2);let nrm=null;
  for(let v=0;v<nv;v++){const b=V.off+v*stride;for(let k=0;k<3;k++)pos[v*3+k]=dv.getFloat32(b+4*k);uv[v*2]=dv.getFloat32(b+12);uv[v*2+1]=dv.getFloat32(b+16)}
  const tris=[];for(let j=0;j+2<ni;j++){const a=idx[j],b=idx[j+1],c=idx[j+2];if(a===b||b===c||a===c||a===0xffff||b===0xffff||c===0xffff)continue;if(j&1)tris.push(a,c,b);else tris.push(a,b,c)}
  if(stride>=40){nrm=new Float32Array(nv*3);let good=0;for(let v=0;v<nv;v++){const b=V.off+v*stride;let l=0;for(let k=0;k<3;k++){const x=dv.getFloat32(b+28+4*k);nrm[v*3+k]=x;l+=x*x}if(Math.abs(l-1)<.05)good++}if(good<nv*.9)nrm=null}
  if(!nrm)nrm=meshNormals(pos,tris,nv);
  return {pos,uv,nrm,tris:new Uint16Array(tris),nv,eyes:eyeFill(pos,tris)}}
function meshNormals(pos,tris,nv){const n=new Float32Array(nv*3);
  for(let i=0;i<tris.length;i+=3){const a=tris[i]*3,b=tris[i+1]*3,c=tris[i+2]*3,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    for(const q of [a,b,c]){n[q]+=x;n[q+1]+=y;n[q+2]+=z}}
  let cx=0,cy=0,cz=0;for(let v=0;v<nv;v++){cx+=pos[v*3];cy+=pos[v*3+1];cz+=pos[v*3+2]}cx/=nv;cy/=nv;cz/=nv;let out=0;
  for(let v=0;v<nv;v++){const q=v*3,l=Math.hypot(n[q],n[q+1],n[q+2])||1;n[q]/=l;n[q+1]/=l;n[q+2]/=l;out+=n[q]*(pos[q]-cx)+n[q+1]*(pos[q+1]-cy)+n[q+2]*(pos[q+2]-cz)}
  if(out<0)for(let i=0;i<n.length;i++)n[i]=-n[i];return n}
/* the eyeballs are a shared model; close the two eye holes with simple eyes so the preview doesn't look hollow */
function eyeFill(pos,tris){
  const cnt=new Map(),nxt=new Map(),key=(a,b)=>a<b?a*65536+b:b*65536+a;
  for(let i=0;i<tris.length;i+=3)for(let k=0;k<3;k++){const a=tris[i+k],b=tris[i+(k+1)%3],K=key(a,b);cnt.set(K,(cnt.get(K)||0)+1)}
  for(let i=0;i<tris.length;i+=3)for(let k=0;k<3;k++){const a=tris[i+k],b=tris[i+(k+1)%3];if(cnt.get(key(a,b))===1)nxt.set(b,a)}
  const loops=[],seen=new Set();
  for(const s of nxt.keys()){if(seen.has(s))continue;const L=[];let v=s;while(v!=null&&!seen.has(v)&&L.length<2000){seen.add(v);L.push(v);v=nxt.get(v)}if(L.length>=5)loops.push(L)}
  let mn=[1e9,1e9,1e9],mxv=[-1e9,-1e9,-1e9];for(let i=0;i<pos.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],pos[i+k]);mxv[k]=Math.max(mxv[k],pos[i+k])}
  const W=mxv[0]-mn[0],D=mxv[2]-mn[2],H=mxv[1]-mn[1];
  const info=loops.map(L=>{let c=[0,0,0],lo=[1e9,1e9],hi=[-1e9,-1e9];L.forEach(v=>{for(let k=0;k<3;k++)c[k]+=pos[v*3+k];lo[0]=Math.min(lo[0],pos[v*3]);hi[0]=Math.max(hi[0],pos[v*3]);lo[1]=Math.min(lo[1],pos[v*3+1]);hi[1]=Math.max(hi[1],pos[v*3+1])});c=c.map(x=>x/L.length);return {L,c,w:hi[0]-lo[0],h:hi[1]-lo[1]}})
    .filter(o=>o.c[2]>mn[2]+D*.6&&o.w<W*.35&&o.w>W*.03&&o.c[1]>mn[1]+H*.3);
  let best=null;for(let i=0;i<info.length;i++)for(let j=i+1;j<info.length;j++){const a=info[i],b=info[j];if(a.c[0]*b.c[0]>=0)continue;const s=Math.abs(a.c[0]+b.c[0])+Math.abs(a.c[1]-b.c[1])+Math.abs(a.c[2]-b.c[2]);if(!best||s<best.s)best={s,a,b}}
  if(!best||best.s>W*.15)return null;
  const P=[],R=[],T=[];
  for(const o of [best.a,best.b]){const base=P.length/3,rr=Math.max(o.w,o.h)/2;
    o.L.forEach(v=>{P.push(pos[v*3],pos[v*3+1],pos[v*3+2]);const dx=pos[v*3]-o.c[0],dy=pos[v*3+1]-o.c[1];R.push(dx/rr,dy/rr)});
    P.push(o.c[0],o.c[1],o.c[2]-rr*.25);R.push(0,0);const ci=base+o.L.length;
    for(let k=0;k<o.L.length;k++)T.push(base+k,base+(k+1)%o.L.length,ci)}
  return {pos:new Float32Array(P),rc:new Float32Array(R),tris:new Uint16Array(T)}}
/* ---------- 3D models: body / accessory / head .big (container of shapes, vertex+index buffers, materials, bones) ---------- */
function readContainer(raw){if(le32(raw,0)!==0x01020304)throw Error('not a model container');const n=le32(raw,12),tab=le32(raw,16),E=new Map();
  for(let i=0;i<n;i++){const e=tab+20*i;let nm='';for(let j=le32(raw,e);raw[j];j++)nm+=String.fromCharCode(raw[j]);const off=le32(raw,e+8),size=le32(raw,e+4);E.set(nm,{name:nm,off,size,flag:le32(raw,e+16),data:raw.subarray(off,off+size)})}
  return E}
async function unwrapBCG(b){return getStr(b,0,8)==='BCG3ZIPd'?zInflate(b.subarray(12)):b}
/* an item inside playerbodies.big / hatsandfaceparts.big: 4-byte BE length + zlib */
async function itemRaw(d){return d.length>6&&d[4]===0x78?zInflate(d.subarray(4)):d}
const f32be=(b,o)=>new DataView(b.buffer,b.byteOffset+o,4).getFloat32(0);
/* Xbox 360 models describe vertices with D3DVERTEXELEMENT9 {u16 stream, u16 offset, u32 type, u8 method, usage, usage index}
   instead of the PS3's GCMVertexDesc; mapped here to the same attribute slots (0 position, 1 blend weights, 2 normal,
   7 blend indices, 8+ texture coordinates). The data itself is big-endian floats and bytes, as on PS3. */
const D3D_DECL={0x2a23b9:{t:2,n:3},0x2c23a5:{t:2,n:2},0x1a23a6:{t:2,n:4},0x1a2086:{t:4,n:4},0x1a2286:{t:4,n:4},0x182886:{t:4,n:4}};
function d3dAttrs(d,attrs){for(let i=0;i+12<=d.length;i+=12){const stream=rd16(d,i);if(stream===0xff)break;if(stream)continue;
    const f=D3D_DECL[rd32(d,i+4)],usage=d[i+9],idx=d[i+10],slot=usage===0&&!idx?0:usage===1?1:usage===2?7:usage===3&&!idx?2:usage===5?8+idx:-1;
    if(f&&slot>=0&&!attrs[slot])attrs[slot]={t:f.t,n:f.n,o:rd16(d,i+2)}}}
function parseModel(raw){
  const E=readContainer(raw),P=E.has('persistent.big')?readContainer(E.get('persistent.big').data):new Map();
  const shapes={},names=new Set();for(const k of E.keys()){const m=k.match(/^(.*) Vertices \d+$/);if(m)names.add(m[1])}
  const TS={2:4,4:1,7:1};
  for(const s of names){const vbs=[];
    for(let k=0;E.has(`${s} Vertices ${k}`);k++){if(!E.has(`${s} Indices ${k}`)){vbs.push({v:new Uint8Array(0),ib:new Uint8Array(0),attrs:{},stride:1,n:0});continue}const v=E.get(`${s} Vertices ${k}`).data,ib=E.get(`${s} Indices ${k}`).data,desc=P.get(`${s} GCMVertexDesc ${k}`),attrs={};
      if(desc){for(let i=0;i+8<=desc.size;i+=8){const d=desc.data,a=d[i+1];if(a===0xff)break;attrs[a]={t:d[i+2],n:d[i+3],o:d[i+4]}}}
      const xd=!desc&&P.get(`${s} D3DVertexDesc ${k}`);if(xd)d3dAttrs(xd.data,attrs);
      let stride=0;for(const a of Object.values(attrs))stride=Math.max(stride,a.o+a.n*(TS[a.t]||4));
      const vh=xd&&P.get(`${s} VBHeader`);if(vh&&vh.size>=56*(k+1)&&rd32(vh.data,56*k+44))stride=rd32(vh.data,56*k+44); // Xbox 360: {name[36], -1, count, stride, 0, 0}
      if(!stride){let mx=0;for(let i=0;i<ib.length;i+=2)mx=Math.max(mx,rd16(ib,i));stride=Math.round(v.length/(mx+1));attrs[0]={t:2,n:3,o:0};attrs[8]={t:2,n:2,o:12};if(stride>=40)attrs[2]={t:2,n:3,o:28}}
      vbs.push({v,ib,attrs,stride,n:Math.floor(v.length/stride)})}
    const draws=[],cb=P.get(s+' CommandBuffer'),rs=P.get(s+' RenderStrip');
    if(cb&&rs){const recs=[];for(let i=0;i+20<=rs.size;i+=20)recs.push([0,1,2,3,4].map(k=>rd32(rs.data,i+4*k)));
      recs.forEach((r,j)=>{const a=r[4],b=j+1<recs.length?recs[j+1][4]:cb.size;let vb=0;
        for(let q=a;q+4<=b;q+=4){const x=rd32(cb.data,q);
          if((x&0xff)===0x0b&&q+8<=b&&(rd32(cb.data,q+4)&0xff)===0x0c)vb=x>>>16;
          if(x<0x10000&&(x&0xff)===0x08&&(((x>>8)&0xff)===3||((x>>8)&0xff)===4)&&q+24<=b){draws.push({mat:r[0]+1,bone0:r[2],vb,prim:(x>>8)&0xff,vstart:rd32(cb.data,q+8),vcount:rd32(cb.data,q+12),istart:rd32(cb.data,q+16),icount:rd32(cb.data,q+20)});break}}})}
    if(!draws.length&&vbs.length){vbs.forEach((vb,k)=>{const ni=vb.ib.length>>1;let strip=false;for(let i=0;i+2<Math.min(ni,60);i++){const x=rd16(vb.ib,2*i),y=rd16(vb.ib,2*i+2);if(x===y){strip=true;break}}draws.push({mat:k+1,bone0:0,vb:k,prim:strip?4:3,vstart:0,vcount:vb.n,istart:0,icount:ni})})}
    shapes[s]={vbs,draws}}
  const mats={},MA=E.get('MatArray'),MT=E.get('MatTextureInfoArray');
  if(MA&&MT)for(let i=0;i+32<=MA.size;i+=32){const id=rd32(MA.data,i),cnt=rd32(MA.data,i+4),off=rd32(MA.data,i+8),tex=[];for(let j=0;j<cnt;j++)tex.push(getStr(MT.data,off+100*j+4,52));mats[id]=tex}
  const bones=[];for(const [k,e] of E)if(e.size===52&&(k.startsWith('Reference')||!k.includes(' '))&&!names.has(k+'Shape')||e.size===52&&k.startsWith('Reference')){const d=e.data,f=i=>f32be(d,8+4*i);const i=rd32(d,0)|0,p=rd32(d,4)|0;if(k.startsWith('Reference'))bones.push({name:k,i,p,s:[f(1),f(2),f(3)],t:[f(4),f(5),f(6)],q:[f(7),f(8),f(9),f(10)]})}
  bones.sort((a,b)=>a.i-b.i);const world=[];
  for(const b of bones){const L=m4trs(b.t,b.q,b.s);world[b.i]=b.p>=0&&world[b.p]?m4mul(world[b.p],L):L}
  const attach={},TR=E.get('_TRANSFORMS_');if(TR)for(let i=0;i+96<=TR.size;i+=96){const nm=getStr(TR.data,i,32),m=[];for(let k=0;k<12;k++)m.push(f32be(TR.data,i+32+4*k));attach[nm]=m}
  return {shapes,mats,bones,world,attach}}
/* 4x4 column-major helpers */
function m4trs(t,q,s){const [x,y,z,w]=q,m=new Float64Array(16);
  m[0]=(1-2*(y*y+z*z))*s[0];m[1]=2*(x*y+z*w)*s[0];m[2]=2*(x*z-y*w)*s[0];
  m[4]=2*(x*y-z*w)*s[1];m[5]=(1-2*(x*x+z*z))*s[1];m[6]=2*(y*z+x*w)*s[1];
  m[8]=2*(x*z+y*w)*s[2];m[9]=2*(y*z-x*w)*s[2];m[10]=(1-2*(x*x+y*y))*s[2];m[12]=t[0];m[13]=t[1];m[14]=t[2];m[15]=1;return m}
function m4mul(a,b){const o=new Float64Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let v=0;for(let k=0;k<4;k++)v+=a[k*4+r]*b[c*4+k];o[c*4+r]=v}return o}
function m4rot(axis,ang,p){const [x,y,z]=axis,l=Math.hypot(x,y,z),X=x/l,Y=y/l,Z=z/l,c=Math.cos(ang),s=Math.sin(ang),t=1-c,m=new Float64Array(16);
  m[0]=c+X*X*t;m[1]=Y*X*t+Z*s;m[2]=Z*X*t-Y*s;m[4]=X*Y*t-Z*s;m[5]=c+Y*Y*t;m[6]=Z*Y*t+X*s;m[8]=X*Z*t+Y*s;m[9]=Y*Z*t-X*s;m[10]=c+Z*Z*t;m[15]=1;
  m[12]=p[0]-(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]);m[13]=p[1]-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]);m[14]=p[2]-(m[2]*p[0]+m[6]*p[1]+m[10]*p[2]);return m}
const m4pt=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
/* per-bone world-space deltas for a pose ('t' = bind pose, 'relaxed' = arms down, slight elbow bend) */
function poseDeltas(model,pose){const n=model.world.length,D=[];for(let i=0;i<n;i++){const m=new Float64Array(16);m[0]=m[5]=m[10]=m[15]=1;D.push(m)}
  if(pose!=='relaxed'||n<62)return D;
  const kids=[...Array(n)].map(()=>[]);model.bones.forEach(b=>{if(b.p>=0)kids[b.p].push(b.i)});
  const sub=r=>{const out=[],st=[r];while(st.length){const x=st.pop();out.push(x);st.push(...kids[x])}return out};
  const pos=i=>[model.world[i][12],model.world[i][13],model.world[i][14]];
  for(const [arm,fore,sg] of [[19,21,-1],[41,43,1]]){const Ra=m4rot([0,0,1],sg*68*Math.PI/180,pos(arm));for(const b of sub(arm))D[b]=m4mul(Ra,D[b]);
    const pe=m4pt(Ra,...pos(fore)),Re=m4rot([1,0,0],-12*Math.PI/180,pe);for(const b of sub(fore))D[b]=m4mul(Re,D[b])}
  return D}
/* one draw call -> compact triangle mesh (positions/normals/uv/indices), skinned with the pose deltas */
function drawMesh(model,shape,draw,D,xf,uvA,uv2){const vb=model.shapes[shape].vbs[draw.vb],a=vb.attrs,st=vb.stride,v=vb.v,dv=new DataView(v.buffer,v.byteOffset,v.byteLength);
  const n=draw.vcount,v0=draw.vstart,pos=new Float32Array(n*3),nrm=new Float32Array(n*3),uv=new Float32Array(n*2),uvb=uv2?new Float32Array(n*2):null,u2a=uv2&&a[uv2.a];
  const pa=a[0]||{o:0},na=a[2],ta=a[uvA||8]||a[8],wa=a[1],ia=a[7];
  for(let i=0;i<n;i++){const b=(v0+i)*st;let x=dv.getFloat32(b+pa.o),y=dv.getFloat32(b+pa.o+4),z=dv.getFloat32(b+pa.o+8),nx=0,ny=1,nz=0;
    if(na){nx=dv.getFloat32(b+na.o);ny=dv.getFloat32(b+na.o+4);nz=dv.getFloat32(b+na.o+8)}
    if(ta){uv[i*2]=dv.getFloat32(b+ta.o);uv[i*2+1]=dv.getFloat32(b+ta.o+4)}
    if(u2a){uvb[i*2]=dv.getFloat32(b+u2a.o+uv2.o);uvb[i*2+1]=dv.getFloat32(b+u2a.o+uv2.o+4)}
    if(D&&wa&&ia){let X=0,Y=0,Z=0,NX=0,NY=0,NZ=0,ws=0;for(let k=0;k<4;k++){const w=v[b+wa.o+k]/255;if(!w)continue;const m=D[Math.min(D.length-1,(v[b+ia.o+k]>>2)+draw.bone0)];if(!m)continue;
        X+=w*(m[0]*x+m[4]*y+m[8]*z+m[12]);Y+=w*(m[1]*x+m[5]*y+m[9]*z+m[13]);Z+=w*(m[2]*x+m[6]*y+m[10]*z+m[14]);NX+=w*(m[0]*nx+m[4]*ny+m[8]*nz);NY+=w*(m[1]*nx+m[5]*ny+m[9]*nz);NZ+=w*(m[2]*nx+m[6]*ny+m[10]*nz);ws+=w}
      if(ws>0){x=X/ws;y=Y/ws;z=Z/ws;nx=NX;ny=NY;nz=NZ}}
    if(xf){const p=m4pt(xf,x,y,z);x=p[0];y=p[1];z=p[2];const q=[xf[0]*nx+xf[4]*ny+xf[8]*nz,xf[1]*nx+xf[5]*ny+xf[9]*nz,xf[2]*nx+xf[6]*ny+xf[10]*nz];nx=q[0];ny=q[1];nz=q[2]}
    const l=Math.hypot(nx,ny,nz)||1;pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;nrm[i*3]=nx/l;nrm[i*3+1]=ny/l;nrm[i*3+2]=nz/l}
  const ib=vb.ib,idx=[];
  if(draw.prim===4){for(let j=0;j+2<draw.icount;j++){const p=draw.istart+j,x=rd16(ib,2*p),y=rd16(ib,2*p+2),z=rd16(ib,2*p+4);if(x===y||y===z||x===z||x===0xffff||y===0xffff||z===0xffff)continue;if(j&1)idx.push(x-v0,z-v0,y-v0);else idx.push(x-v0,y-v0,z-v0)}}
  else for(let j=0;j+2<draw.icount;j+=3){const p=draw.istart+j;idx.push(rd16(ib,2*p)-v0,rd16(ib,2*p+2)-v0,rd16(ib,2*p+4)-v0)}
  return {pos,nrm,uv,uv2:uvb,idx:new Uint16Array(idx.filter(i=>i>=0&&i<n).length===idx.length?idx:idx.map(i=>Math.max(0,Math.min(n-1,i))))}}
/* ---------- animations: anim/default.big holds fullbody.big (62-bone body tracks) and root.big (Hips position/turn) ----------
   .anm: u32 skeleton sig, u32 frames, f32 seconds, u32 dataOff, 3 f32 translation ranges, u16 bones; then (frames-1) x (u16 words, u16 time/65535);
   2 empty masks, (frames-4) channel masks (one bit per bone, u32 words), 2 empty masks; data: first frame full precision, then per key one record per
   changed channel. Rotation: 8 bytes (x16 y15 z16 w16) or, when the top bit is set, a 4-byte delta (x8 y7 z8 w8, x16 units). Props/hips also carry a
   translation of the same length (x22 y21 z21 scaled by the ranges, or an 11/10/11 delta). */
const ANM_FB=[4,4,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,1,2,2,2,2,2,2,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,1];
const ANM_ROOT=[1,2];
/* hand.big: 32-bone hand skeleton, channels 0-14 = left thumb/index/middle/ring/pinky (bones 24-38), 15-29 = right (bones 46-60) */
const ANM_HAND=[2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,4],HAND_MAP=[24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60];

const sxN=(v,n)=>(v&(1<<(n-1)))?v-(1<<n):v;
function anmDecode(b,types){const nb=types.length,dv=new DataView(b.buffer,b.byteOffset,b.byteLength),u32=o=>dv.getUint32(o),u16=o=>dv.getUint16(o);
  const nf=u32(4),dur=dv.getFloat32(8),doff=u32(12),f=[dv.getFloat32(16),dv.getFloat32(20),dv.getFloat32(24)],nk=nf-1,mw=Math.ceil(nb/32),mp=0x20+4*nk+8*mw;
  const anim=[];for(let j=0;j<nb;j++)if(types[j]===1||types[j]===2)anim.push(j);
  // a channel only has a key when its mask bit is set; between its keys the game blends, so each channel keeps its own key list
  const DS=13.1,R=new Float64Array(nb*4),T=new Float64Array(nb*3),ch={};let p=doff;
  const rl=j=>{const hi=u32(p),lo=u32(p+4);R[j*4]=sxN((hi>>>15)&0xffff,16);R[j*4+1]=sxN(hi&0x7fff,15)*2;R[j*4+2]=sxN(lo>>>16,16);R[j*4+3]=sxN(lo&0xffff,16);p+=8};
  const rs=j=>{const v=u32(p);R[j*4]+=DS*sxN((v>>>23)&0xff,8);R[j*4+1]+=2*DS*sxN((v>>>16)&0x7f,7);R[j*4+2]+=DS*sxN((v>>>8)&0xff,8);R[j*4+3]+=DS*sxN(v&0xff,8);p+=4};
  const tl=j=>{const hi=u32(p),lo=u32(p+4);T[j*3]=sxN(hi>>>10,22);T[j*3+1]=sxN(((hi&0x3ff)<<11)|(lo>>>21),21)*2;T[j*3+2]=sxN(lo&0x1fffff,21)*2;p+=8};
  const ts=j=>{const v=u32(p);T[j*3]+=128*sxN((v>>>21)&0x7ff,11);T[j*3+1]+=256*sxN((v>>>11)&0x3ff,10);T[j*3+2]+=128*sxN(v&0x7ff,11);p+=4};
  const push=(j,t)=>{const c=ch[j]||(ch[j]={t:[],q:[],tr:types[j]===1?[]:null});c.t.push(t);const x=R[j*4],y=R[j*4+1],z=R[j*4+2],w=R[j*4+3],l=Math.hypot(x,y,z,w)||1;c.q.push(x/l,y/l,z/l,w/l);
    if(c.tr)for(let k=0;k<3;k++)c.tr.push(T[j*3+k]/2097152*f[k])};
  for(const j of anim){rl(j);if(types[j]===1)tl(j);push(j,0)}
  for(let k=0;k<nk;k++){const cnt=u16(0x20+4*k),t=u16(0x22+4*k)/65535*dur,end=p+4*cnt;let mask=null;
    if(k>0&&k<nk-2){mask=[];for(let i=0;i<mw;i++)mask.push(u32(mp+4*mw*(k-1)+4*i))}
    for(const j of anim){if(mask&&!((mask[j>>5]>>>(j&31))&1))continue;if(p>=end)break;
      if(b[p]&0x80){rs(j);if(types[j]===1)ts(j)}else{rl(j);if(types[j]===1)tl(j)}push(j,t)}
    if(p!==end)throw Error('animation data is not in the expected layout')}
  for(const j in ch){const c=ch[j];c.t=Float32Array.from(c.t);c.q=Float32Array.from(c.q);if(c.tr)c.tr=Float32Array.from(c.tr)}
  return {nf,dur,ch,types}}
/* sample an animation at time t (seconds): per channel, blend between its two surrounding keys */
function anmSample(a,t){const nb=a.types.length,r=new Float32Array(nb*4),tr=new Float32Array(nb*3);
  for(const j in a.ch){const c=a.ch[j],T=c.t,n=T.length;let i0=0,i1=0,u=0;
    if(n>1&&t>T[0]){if(t>=T[n-1])i0=i1=n-1;else{let lo=0,hi=n-1;while(hi-lo>1){const m=(lo+hi)>>1;if(T[m]<=t)lo=m;else hi=m}i0=lo;i1=hi;u=(t-T[lo])/Math.max(1e-6,T[hi]-T[lo])}}
    const A=i0*4,B=i1*4,q=c.q;let d=q[A]*q[B]+q[A+1]*q[B+1]+q[A+2]*q[B+2]+q[A+3]*q[B+3];const s=d<0?-1:1;let l=0;
    for(let k=0;k<4;k++){const v=q[A+k]*(1-u)+s*q[B+k]*u;r[j*4+k]=v;l+=v*v}l=Math.sqrt(l)||1;for(let k=0;k<4;k++)r[j*4+k]/=l;
    if(c.tr)for(let k=0;k<3;k++)tr[j*3+k]=c.tr[i0*3+k]*(1-u)+c.tr[i1*3+k]*u}
  return {t,r,tr}}
function m4inv(m){const a=m,o=new Float64Array(16);
  const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],
    b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];
  let det=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!det)return o;det=1/det;
  o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*det;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*det;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*det;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*det;
  o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*det;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*det;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*det;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*det;
  o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*det;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*det;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*det;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*det;
  o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*det;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*det;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*det;o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*det;return o}
/* posed world matrices + skinning deltas for a body model from one body frame and one root frame */
function anmPose(model,fr,root,hand){const n=model.world.length,W=[],D=[];model._inv=model._inv||model.world.map(m=>m?m4inv(m):null);
  for(const b of model.bones){let q=b.q,t=b.t;const j=b.i;
    if(fr&&j<62&&(ANM_FB[j]===1||ANM_FB[j]===2)){q=[fr.r[j*4],fr.r[j*4+1],fr.r[j*4+2],fr.r[j*4+3]];if(ANM_FB[j]===1&&(fr.tr[j*3]||fr.tr[j*3+1]||fr.tr[j*3+2]))t=[fr.tr[j*3],fr.tr[j*3+1],fr.tr[j*3+2]]}
    if(hand){const c=HAND_MAP.indexOf(j);if(c>=0)q=[hand.r[c*4],hand.r[c*4+1],hand.r[c*4+2],hand.r[c*4+3]]}
    if(j===2&&root){W[j]=m4trs([root.tr[0],root.tr[1],root.tr[2]],[root.r[0],root.r[1],root.r[2],root.r[3]],b.s);continue}
    const L=m4trs(t,q,b.s);W[j]=b.p>=0&&W[b.p]?m4mul(W[b.p],L):L}
  for(let i=0;i<n;i++)D[i]=W[i]&&model._inv[i]?m4mul(W[i],model._inv[i]):(()=>{const m=new Float64Array(16);m[0]=m[5]=m[10]=m[15]=1;return m})();
  return {W,D}}
/* fast re-skinning into existing arrays (decoded vertex data is cached on the draw) */
function skinPrep(model,shape,draw,uvA){if(draw._sk)return draw._sk;const vb=model.shapes[shape].vbs[draw.vb],a=vb.attrs,st=vb.stride,v=vb.v,dv=new DataView(v.buffer,v.byteOffset,v.byteLength),n=draw.vcount,v0=draw.vstart;
  const pa=a[0]||{o:0},na=a[2],wa=a[1],ia=a[7],P=new Float32Array(n*3),N=new Float32Array(n*3),Wt=new Float32Array(n*4),J=new Uint16Array(n*4);
  for(let i=0;i<n;i++){const b=(v0+i)*st;for(let k=0;k<3;k++){P[i*3+k]=dv.getFloat32(b+pa.o+4*k);N[i*3+k]=na?dv.getFloat32(b+na.o+4*k):(k===1?1:0)}
    if(wa&&ia)for(let k=0;k<4;k++){Wt[i*4+k]=v[b+wa.o+k]/255;J[i*4+k]=(v[b+ia.o+k]>>2)+draw.bone0}}
  return draw._sk={P,N,Wt,J,n,skinned:!!(wa&&ia)}}
function skinInto(sk,D,xf,mirror,pos,nrm){const {P,N,Wt,J,n}=sk,nd=D?D.length:0;
  for(let i=0;i<n;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2],nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2];
    if(D&&sk.skinned){let X=0,Y=0,Z=0,NX=0,NY=0,NZ=0,ws=0;for(let k=0;k<4;k++){const w=Wt[i*4+k];if(!w)continue;const m=D[Math.min(nd-1,J[i*4+k])];if(!m)continue;
        X+=w*(m[0]*x+m[4]*y+m[8]*z+m[12]);Y+=w*(m[1]*x+m[5]*y+m[9]*z+m[13]);Z+=w*(m[2]*x+m[6]*y+m[10]*z+m[14]);NX+=w*(m[0]*nx+m[4]*ny+m[8]*nz);NY+=w*(m[1]*nx+m[5]*ny+m[9]*nz);NZ+=w*(m[2]*nx+m[6]*ny+m[10]*nz);ws+=w}
      if(ws>0){x=X/ws;y=Y/ws;z=Z/ws;nx=NX;ny=NY;nz=NZ}}
    if(xf){const X=xf[0]*x+xf[4]*y+xf[8]*z+xf[12],Y=xf[1]*x+xf[5]*y+xf[9]*z+xf[13],Z=xf[2]*x+xf[6]*y+xf[10]*z+xf[14];x=X;y=Y;z=Z;
      const NX=xf[0]*nx+xf[4]*ny+xf[8]*nz,NY=xf[1]*nx+xf[5]*ny+xf[9]*nz,NZ=xf[2]*nx+xf[6]*ny+xf[10]*nz;nx=NX;ny=NY;nz=NZ}
    const l=Math.hypot(nx,ny,nz)||1,s=mirror?-1:1;pos[i*3]=s*x;pos[i*3+1]=y;pos[i*3+2]=z;nrm[i*3]=s*nx/l;nrm[i*3+1]=ny/l;nrm[i*3+2]=nz/l}}
function texInfo(raw){ // 0x30-byte big-endian texture header; raw[0]: 3 PS3, 5 Xbox 360; raw[8]: 0x08 DXT1, 0x0a DXT5, 0x00 ARGB8888
  const w=rd16(raw,4),h=rd16(raw,6),code=raw[8],mips=raw[10],dataOff=rd32(raw,0x18),dataLen=rd32(raw,0x1c);
  if(raw[0]===5){const bw=X360_BLOCK.has(code)?4:1;
    return {w,h,fmt:X360_FMT[code]||'?',code,mips,dataOff,dataLen,x360:true,tiled:(raw[3]&2)!==0,bw,bpb:bw*bw*raw[11]/8}}
  const fmt=code===8?'DXT1':code===10?'DXT5':code===0?'ARGB':'?';
  return {w,h,fmt,code,mips,dataOff,dataLen};
}
const isTexRaw=r=>r.length>=0x30&&(r[0]===3||r[0]===5)&&r[1]===1&&r[2]===1;
/* ===== Xbox 360 textures (header version 5) =====
   Same header as PS3 plus raw[3] bit 1 = tiled and raw[11] = bits per pixel. The data is in the Xenos GPU layout:
   - values are big-endian: 32/16/64-bit texels read as such; DXT-style blocks need their 16-bit words swapped;
   - tiled textures are stored in 32x32-block tiles; linear rows are padded to 256 bytes;
   - every level is padded to 32x32 blocks and 4 KB; mips use power-of-two sizes and follow the base;
   - levels of 16 texels or smaller (in either direction) are packed together into one "mip tail".
   The rules follow Xenia's texture_util.cc (GetGuestTextureLayout, GetPackedMipOffset, GetTiledOffset2D); they
   reproduce the data size of every texture in the game. */
const X360_FMT={0:'ARGB',1:'XRGB',3:'RGB565',8:'DXT1',10:'DXT5',19:'RGBA16F',27:'DXN',28:'CTX1'};
const X360_BLOCK=new Set([8,10,27,28]);
const xLog2c=v=>{let l=0;while((1<<l)<v)l++;return l},xAlign=(v,a)=>Math.ceil(v/a)*a;
function xTiledOff(x,y,pitch,l2){pitch=xAlign(pitch,32); // byte offset of block (x,y) in a tiled surface with a pitch of `pitch` blocks
  const macro=((x>>5)+(y>>5)*(pitch>>5))<<(l2+7),micro=((x&7)+((y&0xE)<<2))<<l2,o=macro+((micro&~0xF)<<1)+(micro&0xF)+((y&1)<<4);
  return ((o&~0x1FF)<<3)+((y&16)<<7)+((o&0x1C0)<<2)+(((((y&8)>>2)+(x>>3))&3)<<6)+(o&0x3F)}
function xPackedOff(w,h,mip){ // texel offset of a mip inside the packed mip tail
  const lw=xLog2c(w),lh=xLog2c(h),pm=mip-Math.max(0,Math.min(lw,lh)-4);
  if(pm<3)return lw>lh?[0,16>>pm]:[16>>pm,0];
  const o=(1<<((lw>lh?lw:lh)-(mip-pm)))>>(pm-2);return lw>lh?[o,0]:[0,o]}
function x360Levels(inf){ // every level: its size and where its blocks are {w,h,off,pitch (blocks),x0,y0 (blocks)}; .total = data size
  const {w,h,bw,bpb,tiled}=inf,maxL=Math.max(0,inf.mips-1),packedL=Math.max(0,xLog2c(Math.min(w,h))-4);
  const mipPitch=t=>{const p=xAlign(Math.ceil(t/bw),32);return tiled?p:xAlign(p*bpb,256)/bpb},rows=t=>xAlign(Math.ceil(t/bw),32);
  const areas=[];let off=0;const area=(pitch,r)=>{const a={off,pitch};off+=xAlign(pitch*bpb*r,4096);areas.push(a);return a};
  if(packedL===0)area(mipPitch(1<<xLog2c(w)),rows(1<<xLog2c(h))); // all of it is one tail, stored at power-of-two size
  else{area(xAlign(Math.ceil(w/bw),tiled?32:Math.max(32,256/bpb)),rows(h));
    for(let l=1;l<=Math.min(maxL,packedL);l++)area(mipPitch(Math.max(1,(1<<xLog2c(w))>>l)),rows(Math.max(1,(1<<xLog2c(h))>>l)))}
  const L=[];for(let l=0;l<=maxL;l++){const a=areas[Math.min(l,packedL,areas.length-1)];let x0=0,y0=0;
    if(l>=packedL){const [px,py]=xPackedOff(w,h,l);x0=px/bw|0;y0=py/bw|0}
    L.push({l,w:Math.max(1,w>>l),h:Math.max(1,h>>l),off:a.off,pitch:a.pitch,x0,y0})}
  L.total=off;return L}
function xSwap16(b){const o=new Uint8Array(b.length);for(let i=0;i+1<b.length;i+=2){o[i]=b[i+1];o[i+1]=b[i]}return o}
function x360GetLevel(inf,data,lv){ // the level's blocks, row by row, in PC/PS3 byte order
  const {bpb}=inf,nx=Math.ceil(lv.w/inf.bw),ny=Math.ceil(lv.h/inf.bw),out=new Uint8Array(nx*ny*bpb),l2=Math.log2(bpb);
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const X=x+lv.x0,Y=y+lv.y0,s=lv.off+(inf.tiled?xTiledOff(X,Y,lv.pitch,l2):(Y*lv.pitch+X)*bpb);
    if(s+bpb<=data.length)out.set(data.subarray(s,s+bpb),(y*nx+x)*bpb)}
  return inf.bw===4?xSwap16(out):out}
function x360SetLevel(inf,data,lv,blocks){if(inf.bw===4)blocks=xSwap16(blocks);
  const {bpb}=inf,nx=Math.ceil(lv.w/inf.bw),ny=Math.ceil(lv.h/inf.bw),l2=Math.log2(bpb);
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const X=x+lv.x0,Y=y+lv.y0,d=lv.off+(inf.tiled?xTiledOff(X,Y,lv.pitch,l2):(Y*lv.pitch+X)*bpb);
    data.set(blocks.subarray((y*nx+x)*bpb,(y*nx+x+1)*bpb),d)}}
function bc4Decode(d,o){const a0=d[o],a1=d[o+1],pal=[a0,a1]; // one BC4 (DXT5 alpha) block -> 16 values
  if(a0>a1)for(let i=1;i<7;i++)pal.push(((7-i)*a0+i*a1)/7|0);else{for(let i=1;i<5;i++)pal.push(((5-i)*a0+i*a1)/5|0);pal.push(0,255)}
  const lo=d[o+2]|(d[o+3]<<8)|(d[o+4]<<16),hi=d[o+5]|(d[o+6]<<8)|(d[o+7]<<16),v=[];for(let i=0;i<16;i++)v.push(pal[i<8?(lo>>(3*i))&7:(hi>>(3*(i-8)))&7]);return v}
function bc4Encode(v,out,o){let mn=255,mx=0;for(const x of v){if(x<mn)mn=x;if(x>mx)mx=x}out[o]=mx;out[o+1]=mn;const pal=[mx,mn];for(let i=1;i<7;i++)pal.push(((7-i)*mx+i*mn)/7);
  let lo=0,hi=0;v.forEach((x,i)=>{let best=0,bd=1e9;if(mx!==mn)for(let s=0;s<8;s++){const e=Math.abs(x-pal[s]);if(e<bd){bd=e;best=s}}if(i<8)lo|=best<<(3*i);else hi|=best<<(3*(i-8))});
  out[o+2]=lo&255;out[o+3]=(lo>>8)&255;out[o+4]=(lo>>16)&255;out[o+5]=hi&255;out[o+6]=(hi>>8)&255;out[o+7]=(hi>>16)&255}
const blkTexels=(px,w,h,bx,by,k)=>{const v=[];for(let i=0;i<16;i++){const x=Math.min(w-1,bx*4+(i&3)),y=Math.min(h-1,by*4+(i>>2));v.push(px[(y*w+x)*4+k])}return v};
function decodeDXN(d,w,h){ // two BC4 blocks (X then Y) per 4x4; decoded as X,Y in red/green, blue 0 (the editor's "rg" normal map layout)
  const o=new Uint8ClampedArray(w*h*4),bw=Math.ceil(w/4),bh=Math.ceil(h/4);
  for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++){const b=(by*bw+bx)*16,X=bc4Decode(d,b),Y=bc4Decode(d,b+8);
    for(let i=0;i<16;i++){const x=bx*4+(i&3),y=by*4+(i>>2);if(x>=w||y>=h)continue;const q=(y*w+x)*4;o[q]=X[i];o[q+1]=Y[i];o[q+2]=0;o[q+3]=255}}return o}
function encodeDXN(px,w,h){const bw=Math.ceil(w/4),bh=Math.ceil(h/4),out=new Uint8Array(bw*bh*16);
  for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++){const o=(by*bw+bx)*16;bc4Encode(blkTexels(px,w,h,bx,by,0),out,o);bc4Encode(blkTexels(px,w,h,bx,by,1),out,o+8)}return out}
function decodeCTX1(d,w,h){ // Xbox 360 two-channel 4bpp: bytes G0 R0 G1 R1 + 2-bit indices (after the 16-bit swap)
  const o=new Uint8ClampedArray(w*h*4),bw=Math.ceil(w/4),bh=Math.ceil(h/4);
  for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++){const b=(by*bw+bx)*8,r0=d[b+1],g0=d[b],r1=d[b+3],g1=d[b+2],idx=(d[b+4]|(d[b+5]<<8)|(d[b+6]<<16)|(d[b+7]<<24))>>>0;
    const R=[r0,r1,2/3*r0+1/3*r1|0,1/3*r0+2/3*r1|0],G=[g0,g1,2/3*g0+1/3*g1|0,1/3*g0+2/3*g1|0];
    for(let i=0;i<16;i++){const x=bx*4+(i&3),y=by*4+(i>>2);if(x>=w||y>=h)continue;const s=(idx>>>(2*i))&3,q=(y*w+x)*4;o[q]=R[s];o[q+1]=G[s];o[q+2]=0;o[q+3]=255}}return o}
function encodeCTX1(px,w,h){const bw=Math.ceil(w/4),bh=Math.ceil(h/4),out=new Uint8Array(bw*bh*8);
  for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++){const o=(by*bw+bx)*8,R=blkTexels(px,w,h,bx,by,0),G=blkTexels(px,w,h,bx,by,1);
    let rmn=255,rmx=0,gmn=255,gmx=0,mr=0,mg=0,cov=0;for(let i=0;i<16;i++){rmn=Math.min(rmn,R[i]);rmx=Math.max(rmx,R[i]);gmn=Math.min(gmn,G[i]);gmx=Math.max(gmx,G[i]);mr+=R[i]/16;mg+=G[i]/16}
    for(let i=0;i<16;i++)cov+=(R[i]-mr)*(G[i]-mg);const r0=rmx,r1=rmn,g0=cov>=0?gmx:gmn,g1=cov>=0?gmn:gmx;
    const pr=[r0,r1,2/3*r0+1/3*r1,1/3*r0+2/3*r1],pg=[g0,g1,2/3*g0+1/3*g1,1/3*g0+2/3*g1];let idx=0;
    for(let i=15;i>=0;i--){let best=0,bd=1e9;for(let s=0;s<4;s++){const e=(R[i]-pr[s])**2+(G[i]-pg[s])**2;if(e<bd){bd=e;best=s}}idx=(idx*4+best)>>>0}
    out[o]=g0;out[o+1]=r0;out[o+2]=g1;out[o+3]=r1;out[o+4]=idx&255;out[o+5]=(idx>>>8)&255;out[o+6]=(idx>>>16)&255;out[o+7]=(idx>>>24)&255}return out}
function decodeXRGB(d,w,h){const o=decodeARGB(d,w,h);for(let i=3;i<o.length;i+=4)o[i]=255;return o}
function encodeXRGB(px,w,h){const o=encodeARGB(px,w,h);for(let i=0;i<o.length;i+=4)o[i]=0;return o}
function decodeRGB565BE(d,w,h){const o=new Uint8ClampedArray(w*h*4);for(let i=0;i<w*h;i++){const c=rgb565((d[i*2]<<8)|d[i*2+1]);o[i*4]=c[0];o[i*4+1]=c[1];o[i*4+2]=c[2];o[i*4+3]=255}return o}
function encodeRGB565BE(px,w,h){const o=new Uint8Array(w*h*2);for(let i=0;i<w*h;i++){const c=to565(px[i*4],px[i*4+1],px[i*4+2]);o[i*2]=c>>8;o[i*2+1]=c&255}return o}
const halfF=v=>{const e=(v>>10)&31,m=v&1023,s=v&0x8000?-1:1;return e===0?s*m/16777216:e===31?(m?NaN:s*Infinity):s*(1+m/1024)*2**(e-15)};
function decodeRGBA16F(d,w,h){const o=new Uint8ClampedArray(w*h*4);for(let i=0;i<w*h*4;i++)o[i]=Math.round(Math.min(1,Math.max(0,halfF((d[i*2]<<8)|d[i*2+1])))*255);return o}
const X360_DEC={DXT1:decodeDXT1,DXT5:decodeDXT5,DXN:decodeDXN,CTX1:decodeCTX1,ARGB:decodeARGB,XRGB:decodeXRGB,RGB565:decodeRGB565BE,RGBA16F:decodeRGBA16F};
/* RGBA16F holds HDR values above 1, which an 8-bit picture can't carry back: those stay read-only */
const X360_ENC={DXT1:(p,w,h)=>encodeDXT1(p,w,h),DXT5:(p,w,h)=>encodeDXT5(p,w,h),DXN:encodeDXN,CTX1:encodeCTX1,ARGB:(p,w,h)=>encodeARGB(p,w,h),XRGB:encodeXRGB,RGB565:encodeRGB565BE};
function x360Decode(raw,inf){const dec=X360_DEC[inf.fmt];if(!dec)throw Error('unknown Xbox 360 texture format code '+inf.code);
  const lv=x360Levels(inf)[0];return dec(x360GetLevel(inf,raw.subarray(inf.dataOff,inf.dataOff+inf.dataLen),lv),inf.w,inf.h)}
function x360Encode(px,inf,orig){const enc=X360_ENC[inf.fmt];if(!enc)throw Error(`editing ${inf.fmt} (code ${inf.code}) textures is not supported`);
  const L=x360Levels(inf);if(L.total!==inf.dataLen)throw Error('Xbox 360 texture layout '+L.total+' does not match the texture data size '+inf.dataLen);
  const data=orig&&orig.length===inf.dataLen?orig.slice():new Uint8Array(inf.dataLen);let cur=px,cw=inf.w,ch=inf.h;
  for(const lv of L){x360SetLevel(inf,data,lv,enc(cur,cw,ch));[cur,cw,ch]=halve(cur,cw,ch)}return data}
async function zInflate(u8){const ds=new DecompressionStream('deflate');return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer())}
async function zDeflate(u8){const cs=new CompressionStream('deflate');return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(cs)).arrayBuffer())}
async function texRaw(e){return zInflate(e.comp.subarray(4))}
async function packRaw(raw){const z=await zDeflate(raw),o=new Uint8Array(4+z.length);o.set(be32(raw.length),0);o.set(z,4);return o}
function rgb565(c){return [((c>>11)&31)*255/31|0,((c>>5)&63)*255/63|0,(c&31)*255/31|0]}
function decodeDXT1(d,w,h,out,stride){ // writes RGBA; stride=16 for DXT5 colour part
  out=out||new Uint8ClampedArray(w*h*4);stride=stride||8;const off=stride-8,bw=Math.ceil(w/4),bh=Math.ceil(h/4),pal=new Int32Array(12),opaque=stride===8;
  for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++){
    const o=(by*bw+bx)*stride+off,c0=d[o]|(d[o+1]<<8),c1=d[o+2]|(d[o+3]<<8),idx=(d[o+4]|(d[o+5]<<8)|(d[o+6]<<16)|(d[o+7]<<24))>>>0;
    const p0=rgb565(c0),p1=rgb565(c1),four=c0>c1||!opaque;
    for(let k=0;k<3;k++){pal[k]=p0[k];pal[3+k]=p1[k];
      if(four){pal[6+k]=(2*p0[k]+p1[k])/3|0;pal[9+k]=(p0[k]+2*p1[k])/3|0}else{pal[6+k]=(p0[k]+p1[k])>>1;pal[9+k]=0}}
    for(let i=0;i<16;i++){const x=bx*4+(i&3),y=by*4+(i>>2);if(x>=w||y>=h)continue;const sx=((idx>>>(2*i))&3),s3=sx*3,q=(y*w+x)*4;
      out[q]=pal[s3];out[q+1]=pal[s3+1];out[q+2]=pal[s3+2];if(opaque)out[q+3]=(!four&&sx===3)?0:255}}
  return out;
}
function decodeDXT5(d,w,h){
  const out=decodeDXT1(d,w,h,null,16),bw=Math.ceil(w/4),bh=Math.ceil(h/4),pal=new Uint8Array(8);
  for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++){const o=(by*bw+bx)*16,a0=d[o],a1=d[o+1];pal[0]=a0;pal[1]=a1;
    if(a0>a1)for(let i=1;i<7;i++)pal[1+i]=((7-i)*a0+i*a1)/7|0;else{for(let i=1;i<5;i++)pal[1+i]=((5-i)*a0+i*a1)/5|0;pal[6]=0;pal[7]=255}
    let lo=d[o+2]|(d[o+3]<<8)|(d[o+4]<<16),hi=d[o+5]|(d[o+6]<<8)|(d[o+7]<<16);
    for(let i=0;i<16;i++){const x=bx*4+(i&3),y=by*4+(i>>2),sel=i<8?(lo>>(3*i))&7:(hi>>(3*(i-8)))&7;if(x<w&&y<h)out[(y*w+x)*4+3]=pal[sel]}}
  return out;
}
function decodeARGB(d,w,h){const o=new Uint8ClampedArray(w*h*4);for(let i=0;i<w*h;i++){o[i*4]=d[i*4+1];o[i*4+1]=d[i*4+2];o[i*4+2]=d[i*4+3];o[i*4+3]=d[i*4]}return o}
function decodeTex(raw){const inf=texInfo(raw),d=raw.subarray(inf.dataOff,inf.dataOff+inf.dataLen);
  if(inf.x360)return {px:x360Decode(raw,inf),inf};
  const px=inf.fmt==='DXT1'?decodeDXT1(d,inf.w,inf.h):inf.fmt==='DXT5'?decodeDXT5(d,inf.w,inf.h):inf.fmt==='ARGB'?decodeARGB(d,inf.w,inf.h):null;
  if(!px)throw Error('unknown texture format code '+inf.code);return {px,inf}}
const to565=(r,g,b)=>((Math.round(r*31/255)<<11)|(Math.round(g*63/255)<<5)|Math.round(b*31/255));
function colorBlock(px,w,h,bx,by,out,o){ // DXT colour block (always 4-colour mode) at out[o..o+8]
  const blk=new Float32Array(48);let mn=[255,255,255],mx=[0,0,0],mean=[0,0,0];
  for(let i=0;i<16;i++){const x=Math.min(w-1,bx*4+(i&3)),y=Math.min(h-1,by*4+(i>>2)),q=(y*w+x)*4;
    for(let k=0;k<3;k++){const v=px[q+k];blk[i*3+k]=v;mean[k]+=v/16;if(v<mn[k])mn[k]=v;if(v>mx[k])mx[k]=v}}
  const cov=[0,0,0],dom=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]],dk=dom.indexOf(Math.max(...dom));
  for(let i=0;i<16;i++){const dd=blk[i*3+dk]-mean[dk];for(let k=0;k<3;k++)cov[k]+=dd*(blk[i*3+k]-mean[k])}
  const a=[],b=[];for(let k=0;k<3;k++){if(cov[k]>=0){a[k]=mx[k];b[k]=mn[k]}else{a[k]=mn[k];b[k]=mx[k]}const ins=(a[k]-b[k])/16;a[k]-=ins;b[k]+=ins}
  let c0=to565(...a),c1=to565(...b);if(c0<c1){const t=c0;c0=c1;c1=t}
  if(c0===c1&&c0>0)c1=c0-1; // keep 4-colour mode
  out[o]=c0&255;out[o+1]=c0>>8;out[o+2]=c1&255;out[o+3]=c1>>8;
  const p0=rgb565(c0),p1=rgb565(c1),pal=[p0,p1,p0.map((v,k)=>(2*v+p1[k])/3),p0.map((v,k)=>(v+2*p1[k])/3)];let idx=0;
  for(let i=15;i>=0;i--){let best=0,bd=1e9;for(let s=0;s<4;s++){const dr=blk[i*3]-pal[s][0],dg=blk[i*3+1]-pal[s][1],db=blk[i*3+2]-pal[s][2],d2=dr*dr*0.3+dg*dg*0.59+db*db*0.11;if(d2<bd){bd=d2;best=s}}idx=(idx*4+best)>>>0}
  out[o+4]=idx&255;out[o+5]=(idx>>>8)&255;out[o+6]=(idx>>>16)&255;out[o+7]=(idx>>>24)&255;
}
function encodeDXT1(px,w,h){const bw=Math.ceil(w/4),bh=Math.ceil(h/4),out=new Uint8Array(bw*bh*8);for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++)colorBlock(px,w,h,bx,by,out,(by*bw+bx)*8);return out}
function encodeDXT5(px,w,h){const bw=Math.ceil(w/4),bh=Math.ceil(h/4),out=new Uint8Array(bw*bh*16);
  for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++){const o=(by*bw+bx)*16,al=[];let mn=255,mx=0;
    for(let i=0;i<16;i++){const x=Math.min(w-1,bx*4+(i&3)),y=Math.min(h-1,by*4+(i>>2)),v=px[(y*w+x)*4+3];al.push(v);if(v<mn)mn=v;if(v>mx)mx=v}
    out[o]=mx;out[o+1]=mn;const pal=[mx,mn];for(let i=1;i<7;i++)pal.push(((7-i)*mx+i*mn)/7);
    let lo=0,hi=0;al.forEach((v,i)=>{let best=0,bd=1e9;if(mx!==mn)for(let s=0;s<8;s++){const d=Math.abs(v-pal[s]);if(d<bd){bd=d;best=s}}
      if(i<8)lo|=best<<(3*i);else hi|=best<<(3*(i-8))});
    out[o+2]=lo&255;out[o+3]=(lo>>8)&255;out[o+4]=(lo>>16)&255;out[o+5]=hi&255;out[o+6]=(hi>>8)&255;out[o+7]=(hi>>16)&255;
    colorBlock(px,w,h,bx,by,out,o+8)}
  return out}
function encodeARGB(px,w,h){const o=new Uint8Array(w*h*4);for(let i=0;i<w*h;i++){o[i*4]=px[i*4+3];o[i*4+1]=px[i*4];o[i*4+2]=px[i*4+1];o[i*4+3]=px[i*4+2]}return o}
function halve(px,w,h){const nw=Math.max(1,w>>1),nh=Math.max(1,h>>1),o=new Uint8ClampedArray(nw*nh*4);
  for(let y=0;y<nh;y++)for(let x=0;x<nw;x++)for(let k=0;k<4;k++){let s=0,c=0;for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const xx=Math.min(w-1,2*x+dx),yy=Math.min(h-1,2*y+dy);s+=px[(yy*w+xx)*4+k];c++}o[(y*nw+x)*4+k]=s/c}
  return [o,nw,nh]}
function encodeTexData(px,inf,orig){ // full mip chain matching the original data size exactly (orig: the current data, kept in padding on Xbox 360)
  if(inf.x360)return x360Encode(px,inf,orig);
  const enc=inf.fmt==='DXT1'?encodeDXT1:inf.fmt==='DXT5'?encodeDXT5:inf.fmt==='ARGB'?encodeARGB:null;if(!enc)throw Error('cannot encode format '+inf.code);
  const parts=[];let total=0,cw=inf.w,ch=inf.h,cur=px;
  while(total<inf.dataLen){const e=enc(cur,cw,ch);parts.push(e);total+=e.length;if(cw===1&&ch===1)break;[cur,cw,ch]=halve(cur,cw,ch)}
  if(total!==inf.dataLen)throw Error('mip chain size '+total+' does not match texture data size '+inf.dataLen);
  const out=new Uint8Array(total);let p=0;parts.forEach(e=>{out.set(e,p);p+=e.length});return out}
function encodeDXT1Chain(px,w,h,dataLen){return encodeTexData(px,{fmt:'DXT1',w,h,dataLen})}
/* ===== globstr.bcs: little-endian string table (count, ids[], offsets[], cp1252 strings) ===== */
const CP={0x80:'€',0x82:'‚',0x83:'ƒ',0x84:'„',0x85:'…',0x86:'†',0x87:'‡',0x88:'ˆ',0x89:'‰',0x8a:'Š',0x8b:'‹',0x8c:'Œ',0x8e:'Ž',0x91:'‘',0x92:'’',0x93:'“',0x94:'”',0x95:'•',0x96:'–',0x97:'—',0x98:'˜',0x99:'™',0x9a:'š',0x9b:'›',0x9c:'œ',0x9e:'ž',0x9f:'Ÿ'};
const CPR=Object.fromEntries(Object.entries(CP).map(([k,v])=>[v,+k]));
const cpDec=a=>{let s='';for(const c of a)s+=CP[c]||String.fromCharCode(c);return s};
const cpEnc=s=>Uint8Array.from([...s].map(ch=>{const c=ch.charCodeAt(0);return CPR[ch]??(c>0&&c<256&&!(c>=0x80&&c<0xa0)?c:63)}));
function parseStrings(b){
  const n=le32(b,0);if(!n||4+8*n>b.length)throw Error('not a string table');
  const L=[];for(let i=0;i<n;i++){const id=le32(b,4+4*i),o=le32(b,4+4*n+4*i);let e=o;while(e<b.length&&b[e])e++;L.push({id,s:cpDec(b.subarray(o,e))})}
  return L;
}
function buildStrings(L){
  const enc=L.map(x=>cpEnc(x.s)),n=L.length,head=4+8*n,total=head+enc.reduce((s,e)=>s+e.length+1,0),out=new Uint8Array(total);
  putLe32(out,0,n);let p=head;L.forEach((x,i)=>{putLe32(out,4+4*i,x.id);putLe32(out,4+4*n+4*i,p);out.set(enc[i],p);p+=enc[i].length+1});
  return out;
}
/* ===== filetbl.txt: first line = count, then "path,number" ===== */
function filetblAdd(text,lines){ // inserts next to files in the same folder, keeping the game's own order
  const rows=text.replace(/\r/g,'').split('\n').filter(Boolean),head=rows.shift();
  const path=r=>r.split(',')[0],dir=p=>p.slice(0,p.lastIndexOf('/')),have=new Set(rows.map(path));
  let added=0;
  lines.forEach(l=>{const p=path(l);if(have.has(p))return;const d=dir(p);
    let at=-1,last=-1;rows.forEach((r,i)=>{if(dir(path(r))===d){last=i;if(at<0&&path(r)>p)at=i}});
    rows.splice(at>=0?at:(last>=0?last+1:rows.length),0,l);have.add(p);added++});
  return {text:[String(rows.length),...rows].join('\r\n')+'\r\n',added,oldCount:+head};
}

/* ===== thumbnails + zip reading (used by the worker and the mod installer) ===== */
function thumbPx(px,w,h,max){const sc=Math.min(1,max/Math.max(w,h)),tw=Math.max(1,Math.round(w*sc)),th=Math.max(1,Math.round(h*sc));if(sc===1)return {px,w,h};
  const o=new Uint8ClampedArray(tw*th*4),fx=w/tw,fy=h/th;
  for(let y=0;y<th;y++)for(let x=0;x<tw;x++){let r=0,g=0,b=0,a=0,n=0;const x0=Math.floor(x*fx),x1=Math.max(x0+1,Math.floor((x+1)*fx)),y0=Math.floor(y*fy),y1=Math.max(y0+1,Math.floor((y+1)*fy));
    const sx=Math.max(1,(x1-x0)>>2),sy=Math.max(1,(y1-y0)>>2);
    for(let yy=y0;yy<y1;yy+=sy)for(let xx=x0;xx<x1;xx+=sx){const q=(yy*w+xx)*4;r+=px[q];g+=px[q+1];b+=px[q+2];a+=px[q+3];n++}
    const q=(y*tw+x)*4;o[q]=r/n;o[q+1]=g/n;o[q+2]=b/n;o[q+3]=a/n}
  return {px:o,w:tw,h:th}}
async function readZip(u8){ // returns [{name,data}] for stored/deflated entries
  let e=u8.length-22;while(e>=0&&le32(u8,e)!==0x06054b50)e--;if(e<0)throw Error('not a zip file');
  const n=u8[e+10]|(u8[e+11]<<8),cd=le32(u8,e+16),out=[];let p=cd;
  for(let i=0;i<n;i++){if(le32(u8,p)!==0x02014b50)throw Error('damaged zip');
    const meth=u8[p+10]|(u8[p+11]<<8),csz=le32(u8,p+20),nl=u8[p+28]|(u8[p+29]<<8),xl=u8[p+30]|(u8[p+31]<<8),cl=u8[p+32]|(u8[p+33]<<8),lo=le32(u8,p+42);
    const name=new TextDecoder().decode(u8.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;if(name.endsWith('/'))continue;
    const lnl=u8[lo+26]|(u8[lo+27]<<8),lxl=u8[lo+28]|(u8[lo+29]<<8),start=lo+30+lnl+lxl,raw=u8.subarray(start,start+csz);
    let data;if(meth===0)data=raw.slice();else if(meth===8){const ds=new DecompressionStream('deflate-raw');data=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(ds)).arrayBuffer())}else throw Error(name+': unsupported zip compression');
    out.push({name,data})}
  return out}
if(typeof module!=='undefined')module.exports={ANM_HAND,HAND_MAP,anmDecode,anmSample,anmPose,m4inv,skinPrep,skinInto,ANM_FB,ANM_ROOT,STANCES,STANCE_L,MOTIONS,MOTION_L,readContainer,unwrapBCG,itemRaw,parseModel,poseDeltas,drawMesh,m4mul,m4rot,m4trs,m4pt,APF,LOOK_RANGE,rebuildTexFile,texInsert,parseHeadMesh,headMeshRaw,thumbPx,readZip,decodeTex,encodeTexData,encodeDXT5,decodeDXT5,isTexRaw,parseTexFile,buildTexFile,texInfo,zInflate,zDeflate,texRaw,packRaw,decodeDXT1,encodeDXT1,encodeDXT1Chain,parseStrings,buildStrings,cpDec,cpEnc,filetblAdd,le32,detectKind,parseTeams,parseRosters,parsePlayers,readPlayer,readRoster,rosterBytes,validateRoster,autoLineups,readTeam,readRec,SF,UF,TBL,PF,PFK,TF,strBytes,getStr,be32,csvParse,csvLine,CSV_P,toCsvVal,fromCsvVal,makeZip,crc32,pName,POS};
