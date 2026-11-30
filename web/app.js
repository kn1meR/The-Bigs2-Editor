/* Bigs 2 Editor: application UI.
   Runs in two modes:
   - native: served by Bigs2Editor.exe (URL has ?t=token). Reads/writes the game folder directly.
   - browser: opened as a plain page. Files are loaded by the user and saved as downloads. */
{
/* ======================= basics ======================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],main=$('#main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hx=id=>id.toString(16).padStart(4,'0');
const fmtSize=n=>n>1048576?(n/1048576).toFixed(1)+' MB':n>1024?Math.round(n/1024)+' KB':n+' B';
function toast(t,ms){if(window.UI&&UI.toast&&$('#toast')&&$('#toast').create)return UI.toast(t,ms);const el=$('#toast');el.innerHTML=t;el.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>el.style.display='none',ms||3600)}
const TOKEN=new URLSearchParams(location.search).get('t');
const NATIVE=!!TOKEN;
/* HEADS_FALLBACK: face files in the retail PS3 game (used only in browser mode) */
const HEADS_FALLBACK=new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 1501, 1502, 1503, 1504, 1505, 1506, 1507, 1508, 1509, 1510, 1511, 1512, 1513, 1514, 1515, 1516, 1517, 1518, 1519, 1520, 1521, 1522, 1523, 1524, 1525, 1526, 1527, 1528, 1529, 1530, 1531, 1532, 1533, 1534, 1535, 1536, 1537, 1538, 1539, 1540, 1541, 1542, 1543, 1544, 1545, 1546, 1547, 1548, 1549, 1550, 1551, 1552, 1553, 1554, 1555, 1556, 1557, 1558, 1559, 1560, 1561, 1562, 1563, 1564, 1565, 1566, 1567, 1568, 1569, 1570, 1571, 1572, 1573, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2009, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2033, 2034, 2035, 2036, 2037, 2038, 2039, 2040, 2041, 2042, 2044, 2045, 2047, 2048, 2049, 2050, 2051, 2052, 2053, 2054, 2055, 2056, 2057, 2058, 2060, 2061, 2062, 2063, 2066, 2067, 2068, 2069, 2070, 3932, 3933, 3974, 4122, 4232, 4267, 4268, 4279, 4288, 4305, 4306, 4517, 4527, 4576, 4621, 4680, 4715, 4718, 4762, 4815, 4826, 4848, 4875, 4906, 4975, 5051, 5095, 5118, 5132, 5151, 5164, 5177, 5178, 5275, 5289, 5315, 5323, 5331, 5340, 5359, 5386, 5400, 5406, 5427, 5449, 5454, 5468, 5484, 5492, 5502, 5504, 5513, 5521, 5523, 5536, 5543, 5547, 5562, 5586, 5602, 5610, 5634, 5665, 5668, 5676, 5681, 5687, 5698, 5699, 5706, 5734, 5737, 5753, 5756, 5763, 5765, 5771, 5773, 5775, 5801, 5823, 5838, 5841, 5846, 5848, 5870, 5884, 5888, 5889, 5900, 5907, 5908, 5909, 5921, 5930, 5931, 5947, 5948, 5966, 5979, 5982, 5995, 5998, 6006, 6014, 6019, 6023, 6026, 6039, 6049, 6063, 6077, 6080, 6088, 6094, 6098, 6105, 6109, 6111, 6114, 6117, 6127, 6132, 6133, 6134, 6138, 6140, 6146, 6154, 6161, 6167, 6168, 6186, 6200, 6205, 6210, 6223, 6239, 6241, 6245, 6248, 6257, 6258, 6266, 6269, 6276, 6279, 6294, 6299, 6300, 6305, 6307, 6310, 6314, 6318, 6320, 6327, 6331, 6342, 6368, 6375, 6389, 6390, 6393, 6394, 6396, 6400, 6401, 6403, 6404, 6406, 6411, 6415, 6419, 6423, 6441, 6451, 6480, 6485, 6489, 6493, 6498, 6500, 6522, 6525, 6545, 6550, 6558, 6559, 6560, 6578, 6603, 6610, 6613, 6615, 6618, 6619, 6621, 6626, 6631, 6634, 6636, 6637, 6638, 6639, 6645, 6646, 6662, 6679, 6681, 6685, 6688, 6693, 6696, 6698, 6730, 6733, 6735, 6741, 6742, 6751, 6763, 6766, 6767, 6773, 6775, 6787, 6788, 6793, 6798, 6805, 6811, 6815, 6843, 6851, 6853, 6857, 6862, 6863, 6864, 6870, 6871, 6872, 6875, 6880, 6892, 6899, 6909, 6910, 6913, 6922, 6930, 6935, 6936, 6943, 6945, 6953, 6966, 6980, 6981, 6983, 6986, 6987, 6992, 6999, 7014, 7016, 7024, 7025, 7026, 7028, 7029, 7040, 7041, 7042, 7043, 7046, 7047, 7048, 7049, 7053, 7054, 7056, 7057, 7062, 7063, 7066, 7072, 7104, 7106, 7118, 7121, 7129, 7133, 7143, 7145, 7151, 7156, 7163, 7172, 7180, 7184, 7205, 7207, 7213, 7221, 7223, 7228, 7231, 7232, 7233, 7241, 7245, 7250, 7253, 7254, 7256, 7257, 7264, 7269, 7276, 7278, 7283, 7284, 7285, 7290, 7292, 7293, 7294, 7295, 7302, 7311, 7322, 7325, 7333, 7336, 7345, 7348, 7365, 7371, 7372, 7373, 7380, 7382, 7383, 7386, 7388, 7392, 7398, 7411, 7412, 7414, 7415, 7420, 7425, 7427, 7435, 7437, 7439, 7455, 7461, 7467, 7468, 7481, 7483, 7485, 7486, 7487, 7488, 7489, 7490, 7492, 7493, 7495, 7497, 7498, 7502, 7503, 7504, 7509, 7510, 7511, 7512, 7513, 7521, 7524, 7527, 7547, 7552, 7558, 7560, 7564, 7567, 7569, 7577, 7578, 7585, 7590, 7594, 7595, 7597, 7598, 7603, 7612, 7613, 7614, 7621, 7623, 7627, 7628, 7630, 7631, 7634, 7635, 7636, 7639, 7644, 7649, 7658, 7661, 7662, 7669, 7670, 7684, 7687, 7692, 7703, 7704, 7705, 7706, 7707, 7708, 7710, 7711, 7720, 7725, 7726, 7731, 7736, 7738, 7743, 7744, 7746, 7754, 7757, 7777, 7779, 7780, 7789, 7790, 7802, 7807, 7808, 7812, 7814, 7817, 7823, 7828, 7832, 7845, 7846, 7850, 7854, 7855, 7858, 7859, 7862, 7864, 7890, 7900, 7905, 7906, 7907, 7908, 7912, 7913, 7914, 7916, 7922, 7926, 7928, 7929, 7936, 7937, 7938, 7939, 7944, 7946, 7947, 7948, 7963, 7964, 7968, 7981, 7984, 7990, 7993, 8002, 8023, 8025, 8030, 8034, 8052, 8057, 8067, 8069, 8077, 8080, 8082, 8084, 8090, 8091, 8107, 8112, 8148, 8159, 8165, 8167, 8169, 8171, 8172, 8175, 8180, 8194, 8200, 8213, 8239, 8242, 8260, 8285, 8395]);

const S={tab:'home',f:{},undo:[],files:[],info:null,team:0,lu:0,player:null,pq:'',pf:'all',sel:{},
  tex:{},fileSet:new Set(),fsel:null,tgrp:'faces',tq:'',heads:new Set(),str:null,ftbl:null,txt:{},txtSel:null,vfs:new Map(),busy:false,sq:'',mesh:{}};

/* ======================= file access ======================= */
async function api(path,opt={}){const r=await fetch('/api/'+path,{...opt,headers:{'X-Token':TOKEN,...(opt.headers||{})}});
  if(!r.ok){let m=r.status+' '+r.statusText;try{m=(await r.json()).error||m}catch(_){}throw Error(m)}return r}
let dl=null; // artifact download capability (hosted page only)
try{window.claude&&window.claude.use&&window.claude.use('downloads').then(x=>{dl=x}).catch(()=>{})}catch(_){}
function anchorSave(name,data){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
async function download(name,data){
  if(dl){try{await dl.save({filename:name,data:data instanceof Uint8Array?data.slice():data});toast('Saved '+esc(name))}catch(e){toast(e&&e.code==='declined'?'Save cancelled':'Could not save: '+esc(e.message||e.code))}return}
  anchorSave(name,data);toast('Downloaded '+esc(name));
}
const FS={
  async read(p){if(NATIVE)return new Uint8Array(await (await api('file?p='+encodeURIComponent(p))).arrayBuffer());
    const v=S.vfs.get(p);if(!v)throw Error(p+' is not loaded');return v.slice()},
  async write(p,bytes){if(NATIVE)return (await api('file?p='+encodeURIComponent(p),{method:'PUT',body:bytes})).json();
    S.vfs.set(p,bytes.slice());FS.pending.push({name:p.split('/').pop(),data:bytes});return {ok:true}},
  pending:[],
  async flush(){if(NATIVE||!FS.pending.length)return;const list=FS.pending;FS.pending=[];
    if(dl||list.length>1)await download(dl&&list.length===1&&/\.(txt|csv|png)$/i.test(list[0].name)?list[0].name:'bigs2-edited.zip',dl&&list.length===1&&/\.(txt|csv|png)$/i.test(list[0].name)?list[0].data:makeZip(list));
    else for(const f of list)anchorSave(f.name,f.data)},
  has(p){return S.fileSet.has(p)},
  async patch(p,off,bytes){if(!NATIVE)throw Error('Patching large files needs the desktop app');return (await api('file?p='+encodeURIComponent(p)+'&off='+off,{method:'PATCH',body:bytes})).json()},
  async range(p,off,n){if(NATIVE)return new Uint8Array(await (await api('file?p='+encodeURIComponent(p)+'&off='+off+'&max='+n)).arrayBuffer());const v=S.vfs.get(p);if(!v)throw Error(p+' is not loaded');return v.slice(off,off+n)},
  async head(p,n){if(NATIVE)return new Uint8Array(await (await api('file?p='+encodeURIComponent(p)+'&max='+n)).arrayBuffer());const v=S.vfs.get(p);if(!v)throw Error(p+' is not loaded');return v.slice(0,n)}
};
async function refreshListing(){if(NATIVE){const info=await (await api('info')).json();S.info=info;S.files=info.files||[]}
  else S.files=[...S.vfs.entries()].map(([p,b])=>({p,s:b.length,m:0})).sort((a,b)=>a.p<b.p?-1:1);
  S.fileSet=new Set(S.files.map(f=>f.p));computeHeads()}
function computeHeads(){const h=new Set();let any=false;for(const f of S.files){const m=f.p.match(/^heads\/head([0-9a-f]{4})\.tex$/i);if(m){h.add(parseInt(m[1],16));any=true}}
  S.heads=NATIVE||any?h:new Set(HEADS_FALLBACK)}

/* ======================= worker pool (textures) ======================= */
const WGLUE=`
self.onmessage=async e=>{const {id,op}=e.data;try{
 if(op==='decode'){const c0=e.data.comp,raw=isTexRaw(c0)?c0:await zInflate(c0.subarray(4));
   if(isTexRaw(raw)){const d=decodeTex(raw);
     if(e.data.thumb){const t=thumbPx(d.px,d.inf.w,d.inf.h,e.data.thumb);self.postMessage({id,kind:'tex',inf:d.inf,px:t.px,w:t.w,h:t.h},[t.px.buffer]);return}
     self.postMessage({id,kind:'tex',inf:d.inf,px:d.px,w:d.inf.w,h:d.inf.h,raw},[d.px.buffer,raw.buffer]);return}
   let txt=raw.length<4000000;for(let i=0;i<Math.min(raw.length,256)&&txt;i++){const c=raw[i];if(!(c===9||c===10||c===13||(c>=32&&c<127)))txt=false}
   self.postMessage({id,kind:txt?'text':'bin',raw},[raw.buffer]);return}
 if(op==='encode'){const {raw,inf,px}=e.data;const data=encodeTexData(px,inf,raw.subarray(inf.dataOff,inf.dataOff+inf.dataLen)),r2=raw.slice();r2.set(data,inf.dataOff);const comp=await packRaw(r2);
   const d=decodeTex(r2);self.postMessage({id,comp,raw:r2,px:d.px},[comp.buffer,d.px.buffer]);return}
 if(op==='inflate'){const raw=await zInflate(e.data.comp.subarray(4));self.postMessage({id,raw},[raw.buffer]);return}
 if(op==='pack'){const comp=await packRaw(e.data.raw);self.postMessage({id,comp},[comp.buffer]);return}
 throw Error('unknown op '+op)}catch(err){self.postMessage({id,error:String(err&&err.message||err)})}};`;
const Pool={ws:[],seq:0,cb:new Map(),
  async init(){if(this.ws.length)return;let core=document.getElementById('core')?.textContent||'';
    if(!core.trim())core=await (await fetch('core.js')).text();
    const url=URL.createObjectURL(new Blob([core,'\n',WGLUE],{type:'text/javascript'}));
    const n=Math.max(2,Math.min(4,(navigator.hardwareConcurrency||4)-1));
    for(let i=0;i<n;i++){const w=new Worker(url);w.busy=0;w.onmessage=e=>{const c=this.cb.get(e.data.id);if(!c)return;this.cb.delete(e.data.id);w.busy--;e.data.error?c.rej(Error(e.data.error)):c.res(e.data)};this.ws.push(w)}},
  async run(msg,transfer){await this.init();const w=this.ws.reduce((a,b)=>a.busy<=b.busy?a:b);w.busy++;const id=++this.seq;
    return new Promise((res,rej)=>{this.cb.set(id,{res,rej});w.postMessage({...msg,id},transfer||[])})}};
const decodeEntry=(comp,thumb)=>{const c=comp.slice();return Pool.run({op:'decode',comp:c,thumb},[c.buffer])};

/* ======================= documents ======================= */
const DBK=['players','teams','rosters','stadiums','uniforms'];
const has=k=>!!S.f[k];
const getP=id=>{const P=S.f.players;if(!P)return null;const o=P.meta.byId.get(id);return o==null?null:readPlayer(P.b,o)};
function openDb(p,b){const k=detectKind(b);if(!k)return null;const meta=k==='players'?parsePlayers(b):k==='rosters'?parseRosters(b):parseTeams(b);
  S.f[k]={kind:k,p,name:p.split('/').pop(),b,orig:b.slice(),meta};if(meta.warn)toast(esc(meta.warn));return k}
function write(kind,off,bytes){const f=S.f[kind],old=f.b.slice(off,off+bytes.length);let desc='';try{desc=describeWrite(kind,off,bytes)}catch(_){}
  S.undo.push({label:f.name,desc,undo:()=>f.b.set(old,off)});f.b.set(bytes,off);f._d=null;renderTop()}
/* "Daniel Cabrera · 3rd pitch: Curve → 2-seam", for the change history (computed before the bytes change) */
function describeWrite(k,off,bytes){const f=S.f[k],offs=f.meta.offs,rs=k==='players'?214:k==='rosters'?RO.end:TBL[k].rs;let o=-1;
  for(const x of offs)if(off>=x&&off<x+rs){o=x;break}if(o<0)return '';const name=recName(k,f.b,o),after=f.b.slice(o,o+rs);after.set(bytes,off-o);
  if(k==='rosters'){const diff=(x,n)=>{for(let i=x;i<x+n;i++)if(f.b[o+i]!==after[i])return true;return false},parts=[];
    if(diff(RO.roster,72))parts.push('18-man roster');if(diff(RO.rot,12))parts.push('rotation');if(diff(RO.pen,24))parts.push('bullpen');
    for(let L=0;L<4;L++)if(diff(RO.lu+RO.luSize*L,RO.luSize)){let nm='';try{nm=readRoster(f.b,o).lu[L].name}catch(_){}parts.push(nm?`lineup “${nm}”`:'lineup '+(L+1))}
    return `${name} · ${parts.join(', ')||'no change'}`}
  const F=k==='players'?PF.concat(APF.map(q=>({k:'a'+q.o,o:q.o,l:q.l,t:'u8',e:q.e}))):TBL[k].F,ch=[];
  for(const fd of F){const n=fieldSize(fd);if(fd.o+n<=off-o||fd.o>=off-o+bytes.length)continue;const a=fieldVal(f.b,o,fd),b=fieldVal(after,0,fd);if(a!==b&&!ch.some(c=>c[0]===fd.l))ch.push([fd.l,a,b])}
  if(!ch.length)return name;if(ch.length===1)return `${name} · ${ch[0][0]}: ${ch[0][1]||'—'} → ${ch[0][2]||'—'}`;return `${name} · ${ch.length} fields (${ch.slice(0,3).map(c=>c[0]).join(', ')}${ch.length>3?'…':''})`}
const dbDirty=f=>{if(f._d!=null)return f._d;const a=f.b,b=f.orig;let d=a.length!==b.length;for(let i=0;!d&&i<a.length;i++)if(a[i]!==b[i])d=true;return f._d=d};
function dirtyDocs(){const out=[];
  for(const k of DBK){const f=S.f[k];if(f&&dbDirty(f))out.push({p:f.p,label:f.name,bytes:()=>f.b.slice(),done:()=>{f.orig=f.b.slice();f._d=false}})}
  if(S.str&&S.str.L.some((x,i)=>x.s!==S.str.base[i])){const X=S.str;out.push({p:X.p,label:X.name,bytes:()=>buildStrings(X.L),done:()=>{X.base=X.L.map(x=>x.s)}})}
  for(const a of Object.values(S.tex))if(a.edited&&a.edited.size)out.push({p:a.p,label:a.name,bytes:()=>buildTexFile(a.t),done:b=>archiveSaved(a,b)});
  if(S.ftbl&&S.ftbl.text!==S.ftbl.orig){const F=S.ftbl;out.push({p:F.p,label:'filetbl.txt',bytes:()=>new TextEncoder().encode(F.text),done:()=>{F.orig=F.text}})}
  for(const t of Object.values(S.txt))if(t.text!==t.orig)out.push({p:t.p,label:t.name,bytes:()=>encodeText(t),done:()=>{t.orig=t.text}});
  for(const st of Object.values(BP))if(bpDirty(st))out.push({p:st.p,label:st.label+' (index)',patch:async()=>{let r={};if(st.tail&&!st.saved){r=await FS.patch(st.p,st.tailOff,st.tail);st.saved=true;st.size0=Math.max(st.size0,st.tailOff+st.tailLen)}const r2=await FS.patch(st.p,0,st.cur);return {backedUp:r.backedUp||r2.backedUp}},done:()=>{st.orig=st.cur.slice()}});
  return out}
const encodeText=t=>cpEnc(t.crlf?t.text.replace(/\r?\n/g,'\r\n'):t.text);
/* ======================= review changes + problem checks ======================= */
function fieldSize(f){return f.t==='str'?f.n:(f.t==='u8'||f.t==='enum8'||f.t==='enum'||f.t==='rate')?1:4}
function fieldVal(b,o,f){if(f.t==='str')return getStr(b,o+f.o,f.n);const v=fieldSize(f)===1?b[o+f.o]:rd32(b,o+f.o);
  if(f.e&&f.e[v]!=null)return f.e[v];if(f.t==='park32')return stadiumName(v)||String(v);if(f.t==='team32')return has('teams')?teamName(v):String(v);return String(v)}
function recName(k,b,o){if(k==='players'){const p=readPlayer(b,o);return pName(p)||'(blank) #'+p.id}if(k==='teams'){const r=readTeam(b,o);return (r.city+' '+r.name).replace(/\^/g,'').trim()||'Team '+r.id}
  if(k==='rosters')return (has('teams')?teamName(rd32(b,o)):'Team '+rd32(b,o))+' roster';const X=TBL[k];return X?recTitle(k,readRec(b,o,X.F)):'record'}
function changeList(){const out=[];
  for(const st of Object.values(BP)){if(!bpDirty(st))continue;const t0=parseToc(st.orig),t1=parseToc(st.cur);if(!t0||!t1)continue;
    t1.ents.forEach((e,i)=>{const o=t0.ents[i];if(o&&(o.off!==e.off||o.size!==e.size))out.push({file:st.label,rec:e.name,what:e.off===st.tailOff?'muted':'points elsewhere',from:'',to:'',revert:null})})}
  for(const k of DBK){const f=S.f[k];if(!f||!dbDirty(f))continue;const b=f.b,ob=f.orig;
    if(b.length!==ob.length){out.push({file:f.name,rec:'',what:'File size changed',from:ob.length+' bytes',to:b.length+' bytes',revert:null});continue}
    const offs=f.meta.offs,rs=k==='players'?214:k==='rosters'?RO.end:TBL[k].rs;
    for(const o of offs){let same=true;for(let i=0;i<rs;i++)if(b[o+i]!==ob[o+i]){same=false;break}if(same)continue;
      const name=recName(k,b,o),covered=new Set(),add=(what,from,to,a,len)=>out.push({file:f.name,rec:name,what,from,to,revert:()=>write(k,o+a,ob.slice(o+a,o+a+len))});
      if(k==='rosters'){const A=readRoster(ob,o),B=readRoster(b,o),pn=id=>{if(!id)return '—';const p=getP(id);return p?pName(p):'#'+id};
        const sec=(what,a,len,fa,fb)=>{for(let i=a;i<a+len;i++)covered.add(i);if(fa!==fb)add(what,fa,fb,a,len)};
        sec('Roster',RO.roster,72,A.roster.filter(Boolean).map(pn).join(', '),B.roster.filter(Boolean).map(pn).join(', '));
        sec('Rotation',RO.rot,12,A.rot.map(pn).join(', '),B.rot.map(pn).join(', '));
        sec('Bullpen',RO.pen,24,A.pen.map(x=>pn(x[0])+' ('+(ROLE[x[1]]||x[1])+')').join(', '),B.pen.map(x=>pn(x[0])+' ('+(ROLE[x[1]]||x[1])+')').join(', '));
        for(let L=0;L<4;L++){const la=A.lu[L],lb=B.lu[L];sec('Lineup '+(L+1)+(lb&&lb.name?' “'+lb.name+'”':''),RO.lu+RO.luSize*L,RO.luSize,la?la.name+': '+la.bat.filter(Boolean).map(pn).join(', '):'',lb?lb.name+': '+lb.bat.filter(Boolean).map(pn).join(', '):'')}}
      else{const F=k==='players'?PF.concat(APF.map(a=>({k:'a'+a.o,o:a.o,l:a.l,t:'u8',e:a.e}))):TBL[k].F;
        for(const fd of F){const n=fieldSize(fd);if(covered.has(fd.o))continue;for(let i=0;i<n;i++)covered.add(fd.o+i);let ch=false;for(let i=0;i<n;i++)if(b[o+fd.o+i]!==ob[o+fd.o+i]){ch=true;break}
          if(ch)add(fd.l,fieldVal(ob,o,fd),fieldVal(b,o,fd),fd.o,n)}}
      for(let i=0;i<rs;i++)if(!covered.has(i)&&b[o+i]!==ob[o+i])add('Byte 0x'+i.toString(16),String(ob[o+i]),String(b[o+i]),i,1)}}
  if(S.str){const X=S.str;X.L.forEach((x,i)=>{if(x.s!==X.base[i])out.push({file:X.name,rec:'Text #'+x.id,what:'',from:X.base[i],to:x.s,revert:()=>{const old=x.s;x.s=X.base[i];S.undo.push({label:'text',undo:()=>{x.s=old}});renderTop()}})})}
  for(const a of Object.values(S.tex)){if(!a.edited||!a.edited.size)continue;const aligned=a.t.ents.length===a.orig.length;
    for(const k of [...a.edited].sort((x,y)=>x-y)){const e=a.t.ents[k],added=!aligned&&k>=a.orig.length;
      out.push({file:a.name,rec:e?e.name:'item '+k,what:/\.\$\$\$$/.test(e&&e.name||'')?'cue table':added?'added':'changed',from:'',to:'',
        revert:aligned&&a.orig[k]?()=>{const old=e.comp,wasEd=a.edited.has(k);e.comp=a.orig[k];a.edited.delete(k);if(a.cache)delete a.cache[k];if(a.thumbs)delete a.thumbs[k];invalidateThumbs(a.p);
          S.undo.push({label:a.name,undo:()=>{e.comp=old;if(wasEd)a.edited.add(k);if(a.cache)delete a.cache[k];invalidateThumbs(a.p)}});S.aud=a.p===CACHE_P?null:S.aud;renderTop()}:null,
        revertFile:()=>{archiveRevert(a);if(a.p===CACHE_P)S.aud=null;renderTop()}})}}
  if(S.ftbl&&S.ftbl.text!==S.ftbl.orig)out.push({file:'filetbl.txt',rec:'',what:'text changed',from:'',to:'',revert:()=>{S.ftbl.text=S.ftbl.orig;renderTop()}});
  for(const t of Object.values(S.txt))if(t.text!==t.orig)out.push({file:t.name,rec:'',what:'text changed',from:'',to:'',revert:()=>{t.text=t.orig;renderTop()}});
  return out}
function problemList(all){const cur=problemScan(false);if(all)return cur;const was=new Set(problemScan(true).map(x=>x.text));return cur.filter(x=>!was.has(x.text))}
function problemScan(old){const out=[],P0=S.f.players,R0=S.f.rosters;if(!P0)return out;const P={meta:P0.meta,b:old?P0.orig:P0.b},R=R0&&{meta:R0.meta,b:old?R0.orig:R0.b,orig:R0.orig},byId=new Map(P.meta.offs.map(o=>{const p=readPlayer(P.b,o);return [p.id,p]}));
  const goP=id=>()=>{closeReview();S.player=id;S.ptab='info';go('players')},goR=()=>()=>{closeReview();go('rosters')};
  for(const p of byId.values()){if(!p.is_pitcher||!pName(p).trim())continue;const xs=[p.pitch1,p.pitch2,p.pitch3];
    if(xs.includes(1))out.push({lvl:'warn',text:`${esc(pName(p))}: Fastball is picked as an extra pitch, so he shows two fastballs (the first pitch is always a fastball).`,go:goP(p.id)});
    const d=xs.filter((x,i)=>x>1&&xs.indexOf(x)!==i);if(d.length)out.push({lvl:'warn',text:`${esc(pName(p))}: ${esc(String(PITCH[d[0]]).replace(/^\d+ · /,''))} is picked twice.`,go:goP(p.id)})}
  if(R){const seen=new Map();for(const o of R.meta.offs){const r=readRoster(R.b,o),tn=has('teams')?teamName(r.team):'Team '+r.team,ids=r.roster.filter(Boolean),nums=new Map();
      if(!r.team)continue;
      for(const id of ids){const p=byId.get(id);if(!p){out.push({lvl:'bad',text:`${tn}: roster slot points at player #${id}, who isn’t in players.bcd.`,go:goR()});continue}
        if(!pName(p).trim())out.push({lvl:'warn',text:`${tn}: ${'#'+id} on the roster has no name.`,go:goP(id)});
        if(nums.has(p.num))out.push({lvl:'warn',text:`${tn}: ${esc(pName(p))} and ${esc(pName(nums.get(p.num)))} both wear #${p.num}.`,go:goP(id)});else nums.set(p.num,p);
        seen.set(id,tn)}
      const orig=readRoster(R.orig,o).roster.filter(Boolean).length;if(!old&&ids.length!==orig&&R.orig.length===R.b.length)out.push({lvl:'warn',text:`${tn} now has ${ids.length} players on its roster (the game shipped with ${orig}).`,go:goR()});
      r.rot.forEach((id,i)=>{if(!id)return;const p=byId.get(id);if(p&&!p.is_pitcher)out.push({lvl:'warn',text:`${tn}: rotation slot ${i+1} is ${esc(pName(p))}, who isn’t set as a pitcher.`,go:goP(id)});if(id&&!ids.includes(id))out.push({lvl:'warn',text:`${tn}: rotation slot ${i+1} uses a player who isn’t on the roster.`,go:goR()})});
      r.lu.forEach((L,li)=>{L.bat.forEach(id=>{if(id&&!ids.includes(id))out.push({lvl:'warn',text:`${tn}: lineup ${li+1}${L.name?' “'+esc(L.name)+'”':''} uses ${esc(byId.get(id)?pName(byId.get(id)):'#'+id)}, who isn’t on the roster.`,go:goR()})})})}}
  for(const p of byId.values()){if(!(p.first||p.last))continue;const b=P.b,o=p.off;
    if(b[o+0x31]>=STANCES.length)out.push({lvl:'info',text:`${esc(pName(p))}: batting stance ${b[o+0x31]} isn’t one of the game’s 33 stances.`,go:goP(p.id)});
    if(p.is_pitcher&&b[o+0x30]>=MOTIONS.length)out.push({lvl:'info',text:`${esc(pName(p))}: pitching motion ${b[o+0x30]} isn’t one of the game’s 34 motions.`,go:goP(p.id)});
    if(S.heads.has(p.id)&&(FS.has(`heads/head${hx(p.id)}.tex`)!==FS.has(`heads/head${hx(p.id)}.big`)))out.push({lvl:'bad',text:`${esc(pName(p))}: only one of his two head files (heads/head${hx(p.id)}.tex / .big) exists, so his face may not load.`,go:goP(p.id)})}
  if(NATIVE&&S.f.uniforms&&FS.has('models/players/common2.tex')){const U=S.f.uniforms;for(const o of U.meta.offs){const u=readRec(old?U.orig:U.b,o,UF),code=String(u.code||'').trim().toLowerCase();if(!code)continue;
      if(!FS.has('models/players/'+code+'.tex'))out.push({lvl:'info',text:`Uniform “${esc(recTitle('uniforms',u))}”: no art file for code “${esc(code)}” in models/players.`,go:()=>{closeReview();go('uniforms')}})}}
  if(S.f.teams&&S.f.stadiums){const T=S.f.teams;for(const o of T.meta.offs){const t=readTeam(old?T.orig:T.b,o);if(t.park&&!stadiumName(t.park))out.push({lvl:'warn',text:`${esc(teamName(t.id))}: home ballpark ${t.park} isn’t in stadiums.bcd.`,go:()=>{closeReview();go('teams')}})}}
  return out}
let RV=null,RV_ALL=false;
function closeReview(){if(RV){RV.remove();RV=null}}
function openReview(){closeReview();const ch=changeList(),pr=problemList(RV_ALL),bad=pr.filter(x=>x.lvl==='bad').length,warn=pr.filter(x=>x.lvl==='warn').length;
  const el=RV=document.createElement('div');el.className='fpick rvw';const files=[...new Set(ch.map(c=>c.file))];
  el.innerHTML=`<div class="box rvbox"><div class="hd"><b>Review changes</b><span class="tag">${ch.length} change${ch.length===1?'':'s'} in ${files.length} file${files.length===1?'':'s'}${pr.length?` · ${bad?`<span class="bad">${bad} problem${bad>1?'s':''}</span> · `:''}${warn} warning${warn===1?'':'s'}`:' · no problems found'}</span><span style="flex:1"></span>
      <label class="tag" style="display:flex;gap:4px;align-items:center"><input type="checkbox" id="rvAlways" ${localStorage.getItem('b2e.reviewSave')==='0'?'':'checked'}> show this before saving</label>
      <button id="rvSave" class="pri" ${dirtyDocs().length?'':'disabled'}>Save all</button><button id="rvX" class="ghost">Close</button></div>
    <div class="rvbody"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:10px 0 4px">Problems &amp; warnings</h3><label class="tag" style="display:flex;gap:4px;align-items:center"><input type="checkbox" id="rvAll" ${RV_ALL?'checked':''}> also show ones already in the original game files</label></div>${pr.length?`<ul class="rvp">${pr.slice(0,300).map((x,i)=>`<li class="${x.lvl}"><span>${x.lvl==='bad'?'⛔':x.lvl==='warn'?'⚠️':'ℹ️'}</span><span>${x.text}</span>${x.go?`<button class="ghost" data-rvgo="${i}">Show</button>`:''}</li>`).join('')}${pr.length>300?`<li class="tag">…and ${pr.length-300} more</li>`:''}</ul>`:`<p class="note" style="margin:0 0 8px">${RV_ALL?'No problems found.':'Your changes don’t add any problems.'}</p>`}
      ${ch.length?files.map(fn=>{const rows=ch.map((c,i)=>[c,i]).filter(([c])=>c.file===fn),ff=rows.find(([c])=>c.revertFile);
        return `<h3>${esc(fn)} <span class="tag">${rows.length} change${rows.length===1?'':'s'}</span>${ff?` <button class="ghost" data-rvfile="${ff[1]}">Revert whole file</button>`:''}</h3><table class="rvt"><tbody>${rows.slice(0,500).map(([c,i])=>`<tr><td>${esc(c.rec)}</td><td>${esc(c.what)}</td><td class="from">${esc(String(c.from??''))}</td><td>${c.from!==''||c.to!==''?'→':''}</td><td class="to">${esc(String(c.to??''))}</td><td>${c.revert?`<button class="ghost" data-rvrev="${i}">Revert</button>`:''}</td></tr>`).join('')}</tbody></table>${rows.length>500?`<p class="tag">…and ${rows.length-500} more</p>`:''}`}).join(''):'<p class="note">Nothing is waiting to be saved.</p>'}</div></div>`;
  document.body.appendChild(el);
  el.querySelector('#rvX').onclick=closeReview;el.querySelector('#rvAll').onchange=e=>{RV_ALL=e.target.checked;openReview()};el.onclick=e=>{if(e.target===el)closeReview()};
  el.querySelector('#rvAlways').onchange=e=>{try{localStorage.setItem('b2e.reviewSave',e.target.checked?'1':'0')}catch(_){}};
  el.querySelector('#rvSave').onclick=()=>{closeReview();saveAll(true)};
  el.querySelectorAll('[data-rvgo]').forEach(b=>b.onclick=()=>pr[+b.dataset.rvgo].go());
  el.querySelectorAll('[data-rvrev]').forEach(b=>b.onclick=()=>{ch[+b.dataset.rvrev].revert();for(const k of DBK)if(S.f[k])S.f[k]._d=null;render();openReview()});
  el.querySelectorAll('[data-rvfile]').forEach(b=>b.onclick=()=>{ch[+b.dataset.rvfile].revertFile();render();openReview()})}

async function saveAll(direct){const list=dirtyDocs();if(!list.length)return toast('Nothing to save');
  if(!direct&&localStorage.getItem('b2e.reviewSave')!=='0')return openReview();
  $('#bSave').disabled=true;let backed=0;
  try{for(const d of list){if(d.patch){const r=await d.patch();if(r&&r.backedUp)backed++;d.done();continue}const b=d.bytes();const r=await FS.write(d.p,b);if(r&&r.backedUp)backed++;d.done(b)}
    await FS.flush();
    toast(NATIVE?`Saved ${list.length} file${list.length>1?'s':''}: ${list.map(d=>esc(d.label)).join(', ')}${backed?` · ${backed} original${backed>1?'s':''} backed up`:''}`:'Downloaded '+list.length+' file'+(list.length>1?'s':''),5000);
    if(NATIVE)refreshListing().catch(()=>{})}
  catch(e){toast('<b>Save failed:</b> '+esc(e.message)+(/denied|used by another|sharing violation/i.test(e.message)?'<br>The game is probably using the file. Close the game in RPCS3 and try again.':''),10000)}
  renderTop();render()}

/* ======================= shell ======================= */
const I={mixer:'<path d="M5 4v16M12 4v16M19 4v16"/><rect x="3" y="13" width="4" height="3" rx="1"/><rect x="10" y="7" width="4" height="3" rx="1"/><rect x="17" y="11" width="4" height="3" rx="1"/>',cameras:'<path d="M3 8h3l2-3h8l2 3h3v11H3z"/><circle cx="12" cy="13" r="3.5"/>',powerups:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',home:'<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>',rosters:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',players:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',teams:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',stadiums:'<ellipse cx="12" cy="9" rx="9" ry="4"/><path d="M3 9v6c0 2.2 4 4 9 4s9-1.8 9-4V9"/>',uniforms:'<path d="m8 3-5 3 2 5 3-1v11h8V10l3 1 2-5-5-3c-1 2-2.5 3-4 3S9 5 8 3z"/>',textures:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',strings:'<path d="M4 6h16M4 12h10M4 18h13"/>',data:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',audio:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',bulk:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16M15 4v16"/>',backups:'<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5M12 8v5l3 2"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7M12 17h.01"/>'};
const icon=(n,sz)=>window.UI?UI.svg(n,sz||18):`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[n]||''}</svg>`;
/* 2.0 menu: five labelled sections; Help lives in the top bar */
const NAV=[['League',[['home','Overview'],['rosters','Rosters & lineups'],['players','Players'],['teams','Teams']]],
  ['Looks & ballparks',[['uniforms','Uniforms'],['stadiums','Stadiums'],['textures','Textures & faces']]],
  ['Gameplay',[['powerups','Power-ups'],['cameras','Cameras']]],
  ['Sound',[['audio','Announcer & audio'],['mixer','Sound mix']]],
  ['Files & tools',[['strings','Game text'],['data','Data files'],['bulk','Bulk edit (CSV)'],['backups','Backups & mods']]]];
const TABS=[...NAV.flatMap(([g,items])=>items.map(t=>[t[0],t[1],g])),['help','Help','Help']];
function renderNav(){$('#nav').innerHTML=NAV.map(([g,items])=>`<div class="grp">${esc(g)}</div>`+items.map(t=>`<button data-tab="${t[0]}" class="${S.tab===t[0]?'on':''}">${icon(t[0])}<span>${esc(t[1])}</span></button>`).join('')).join('');
  $$('#nav [data-tab]').forEach(b=>b.onclick=()=>go(b.dataset.tab))}
function go(tab,extra){S.tab=tab;if(extra){Object.assign(S,extra);forgetScroll(tab)}renderNav();render()}
/* scroll memory: lists and the page keep their position across re-renders and tab switches */
const SC={};let mainWant=null;
const skey=k=>S.tab+'|'+(S.tab==='textures'?S.tgrp:'')+'|'+k;
function forgetScroll(tab){for(const k of Object.keys(SC))if(k.startsWith(tab+'|')||k==='main|'+tab)delete SC[k]}
function keepScroll(root){(root||main).querySelectorAll('[data-sk]').forEach(el=>{const k=skey(el.dataset.sk),v=SC[k];
  if(v)el.scrollTop=v;else{const on=el.querySelector('.on,[data-sel]');if(on)el.scrollTop=Math.max(0,on.offsetTop-el.clientHeight/3)}
  el.addEventListener('scroll',()=>{SC[k]=el.scrollTop},{passive:true})})}
const resetList=k=>{delete SC[skey(k)]};
main.addEventListener('scroll',()=>{const max=main.scrollHeight-main.clientHeight;if(mainWant!=null&&main.scrollTop<mainWant&&main.scrollTop>=max-1)return;SC['main|'+S.tab]=main.scrollTop;mainWant=null},{passive:true});
const settleMain=()=>{if(mainWant!=null&&main.scrollTop<mainWant)main.scrollTop=mainWant};
function renderTop(){stampUndo();const hb=$('#bHist');if(hb){hb.disabled=!S.undo.length;hb.innerHTML=icon('history',16)+'History'+(S.undo.length?`<span class="hcnt">${S.undo.length}</span>`:'')}recSchedule();const n=dirtyDocs().length,b=$('#bSave');b.disabled=!n;b.innerHTML=(n?'':icon('save',16))+(n?`Save all (${n})`:'Saved');b.classList.toggle('lit',!!n);$('#bUndo').disabled=!S.undo.length;
  $('#path').textContent=NATIVE&&S.info?S.info.dataDir||'':'Browser mode';$('#path').title=$('#path').textContent}
const calm=()=>{const a=document.activeElement;if(a&&main.contains(a)&&!a.dataset.keep)a.blur()};
function render(){renderTop();const t=TABS.find(x=>x[0]===S.tab);$('#title').textContent=t?t[1]:'';$('#crumb').textContent=t&&t[2]!=='Help'&&t[0]!=='home'?t[2]:'';
  const fn={home:renderHome,rosters:renderRosters,players:renderPlayers,powerups:renderPowerups,cameras:renderCameras,teams:()=>renderTable('teams'),stadiums:()=>renderTable('stadiums'),uniforms:()=>renderTable('uniforms'),
    textures:renderTextures,strings:renderStrings,data:renderData,audio:renderAudio,mixer:renderMixer,bulk:renderBulk,backups:renderBackups,help:renderHelp}[S.tab];
  calm();try{fn()}catch(e){console.error(e);main.innerHTML=`<div class="wrap"><div class="card"><h2 class="bad">Something went wrong</h2><p>${esc(e.message)}</p></div></div>`}}
const W=h=>{calm();main.innerHTML=`<div class="wrap">${h}</div>`;keepScroll();mainWant=SC['main|'+S.tab]||0;main.scrollTop=mainWant;if(!mainWant)mainWant=null};
$('#bSave').onclick=()=>saveAll();$('#bReview').onclick=openReview;
$('#bUndo').innerHTML=icon('undo',16)+'Undo';$('#bReview').innerHTML=icon('review',16)+'Review';$('#bHelp').innerHTML=icon('help',18);$('#bHelp').onclick=()=>go('help');
$('#bSearch').onclick=()=>openSearch();if(window.UI){const sb=$('#bSearch');sb.insertAdjacentHTML('afterbegin',UI.svg('search',16))}
$('#bUndo').onclick=()=>undoTo(S.undo.length-1);
if($('#bHist'))$('#bHist').onclick=()=>openHistory();
/* ---------- 2.1 change history ---------- */
function stampUndo(){const t=TABS.find(x=>x[0]===S.tab),ctx=S.tab==='players'&&S.player!=null&&getP(S.player)?pName(getP(S.player)):S.tab==='rosters'&&has('rosters')&&has('teams')?(()=>{try{return teamName(readRoster(S.f.rosters.b,S.f.rosters.meta.offs[S.team]).team)}catch(_){return ''}})():'';
  for(const u of S.undo){if(u.t)continue;u.t=Date.now();u.tab=t?t[1]:'';if(!u.desc)u.desc=(ctx?ctx+' · ':'')+(u.label?`${u.label} changed`:'Change');}}
function undoTo(i){if(i<0||i>=S.undo.length)return;while(S.undo.length>i){const u=S.undo.pop();try{u.undo()}catch(e){console.error(e)}}
  for(const k of DBK)if(S.f[k])S.f[k]._d=null;S.aud=null;render();if(HIST)openHistory()}
let HIST=null;
function closeHistory(){if(HIST){HIST.remove();HIST=null}}
function openHistory(){closeReview();closeHistory();stampUndo();const el=HIST=document.createElement('div');el.className='fpick rvw';
  const ago=t=>{const s2=Math.round((Date.now()-t)/1000);return s2<45?'just now':s2<3600?Math.round(s2/60)+' min ago':new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
  const L=S.undo.map((u,i)=>[u,i]).reverse();
  el.innerHTML=`<div class="box rvbox"><div class="hd"><b>Change history</b><span class="tag">${S.undo.length} change${S.undo.length===1?'':'s'} since ${NATIVE?'the last load':'loading'} · newest first</span><span style="flex:1"></span><button id="hsX" class="ghost">Close</button></div>
    <div class="rvbody"><p class="note">Every edit you can still undo. <b>Undo to here</b> takes back that change and everything after it. Saving keeps the history, so you can still step back before saving again.</p>
    ${L.length?`<ol class="hlist"><li class="now"><span class="hdot"></span><div><b>Now</b><span class="tag">current state${dirtyDocs().length?` · ${dirtyDocs().length} file${dirtyDocs().length>1?'s':''} unsaved`:' · saved'}</span></div></li>${L.map(([u,i])=>`<li><span class="hdot"></span><div><b>${esc(u.desc||'Change')}</b><span class="tag">${esc(u.label||'')}${u.tab?' · '+esc(u.tab):''} · ${ago(u.t)}</span></div><button class="ghost" data-hto="${i}">${icon('undo',14)} Undo to here</button></li>`).join('')}</ol>`:'<p class="tag">No changes yet.</p>'}</div></div>`;
  document.body.appendChild(el);el.querySelector('#hsX').onclick=closeHistory;el.onclick=e=>{if(e.target===el)closeHistory()};
  el.querySelectorAll('[data-hto]').forEach(b=>b.onclick=()=>undoTo(+b.dataset.hto))}
document.addEventListener('keydown',e=>{if(document.querySelector('.ie'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();return}
  if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!document.activeElement.isContentEditable){e.preventDefault();openSearch();return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();saveAll()}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('#bUndo').click()}});
window.addEventListener('beforeunload',e=>{if(dirtyDocs().length){e.preventDefault();e.returnValue=''}});
/* ---------- 2.0: search everything (Ctrl+K) ---------- */
function searchItems(){const out=[],add=o=>out.push(o);
  for(const t of TABS)add({group:'Screens',label:t[1],sub:t[2]==='Help'?'':t[2],icon:t[0],top:true,run:()=>go(t[0])});
  add({group:'Actions',label:'Save all changes',sub:'Ctrl+S',icon:'save',top:true,kw:'write disk',run:()=>saveAll()});
  add({group:'Actions',label:'Review changes',sub:'every edit and any problems',icon:'review',top:true,kw:'diff problems',run:()=>openReview()});
  add({group:'Actions',label:'Undo last change',sub:'Ctrl+Z',icon:'undo',kw:'revert',run:()=>$('#bUndo').click()});
  add({group:'Actions',label:'Change history',sub:'every edit, undo to any point',icon:'history',top:true,kw:'undo log edits',run:()=>openHistory()});
  try{if(has('players')){const P=S.f.players,tm=teamsOf();for(const o of P.meta.offs){const p=readPlayer(P.b,o);if(!p.first&&!p.last)continue;
      add({group:'Players',label:pName(p),sub:`${POS[p.pos]??''} · ${(tm.get(p.id)||['FA'])[0]} · #${p.num} · id ${p.id}`,icon:'players',kw:String(p.id),run:()=>{S.player=p.id;go('players')}})}}}catch(_){}
  for(const k of ['teams','stadiums','uniforms'])try{if(!has(k))continue;const X=S.f[k],{F}=TBL[k];X.meta.offs.forEach((o,i)=>{const r=readRec(X.b,o,F),l=recTitle(k,r);if(/empty/.test(l))return;
      add({group:k==='teams'?'Teams':k==='stadiums'?'Ballparks':'Uniforms',label:l,sub:k==='teams'?(r.abbr||''):k==='stadiums'?(r.code||''):(r.code||''),icon:k,run:()=>go(k,{sel:{...S.sel,[k]:i}})})})}catch(_){}
  for(const f of S.files.filter(isDataTxt))add({group:'Data files',label:f.p.split('/').pop(),sub:f.p,icon:'data',run:()=>go('data',{txtSel:f.p})});
  return out}
function openSearch(){if(!window.UI||!UI.paletteOpen)return go('players');UI.paletteOpen(searchItems)}
function need(...ks){const m=ks.filter(k=>!has(k));if(!m.length)return false;
  W(`<div class="empty"><h2>${m.map(k=>k+'.bcd').join(' and ')} ${m.length>1?'are':'is'} missing</h2>
   <p>${NATIVE?`Expected in <code>database/</code> of ${esc(S.info?.dataDir||'the game folder')}.`:`Load ${m.map(x=>'<b>'+x+'.bcd</b>').join(' and ')} to use this section.`}</p>
   ${NATIVE?'':'<button class="pri" onclick="document.getElementById(\'fin\').click()">Choose files</button>'}</div>`);return true}

/* ======================= helpers shared by views ======================= */
const teamRec=t=>{const T=S.f.teams;if(!T)return null;const o=T.meta.offs.find(o=>rd32(T.b,o)===t);return o==null?null:readTeam(T.b,o)};
const teamName=t=>{const x=teamRec(t);return x?((x.city+' '+x.name).replace(/\^/g,'').trim()||'Team '+t):'Team '+t};
const teamAbbr=t=>{const x=teamRec(t);return x?(x.abbr||String(t)).toUpperCase():String(t)};
function teamsOf(){const m=new Map(),R=S.f.rosters;if(!R)return m;R.meta.offs.forEach(o=>{const r=readRoster(R.b,o);r.roster.forEach(id=>{if(id){if(!m.has(id))m.set(id,[]);m.get(id).push(teamAbbr(r.team))}})});return m}
const label=p=>`${p.last||'(blank)'}${p.first.trim()?', '+p.first.trim():''} — ${POS[p.pos]??'?'} #${p.id}`;
let dlCache=null;
function datalist(){const P=S.f.players;if(!P)return '';const key=P.b;if(dlCache&&dlCache.key===key&&dlCache.ver===S.undo.length)return dlCache.html;
  const html='<datalist id="plist">'+P.meta.offs.map(o=>readPlayer(P.b,o)).map(p=>`<option value="${esc(label(p))}">`).join('')+'</datalist>';dlCache={key,ver:S.undo.length,html};return html}
const idFrom=s=>{s=String(s).trim();if(!s)return 0;const m=s.match(/#(\d+)\s*$/)||s.match(/^(\d+)$/);return m?+m[1]:null};
const opts=(e,v)=>{const ks=Object.keys(e).map(Number);if(!ks.includes(v))ks.push(v);return ks.sort((a,b)=>a-b).map(k=>`<option value="${k}"${k===v?' selected':''}>${esc(e[k]??k)}</option>`).join('')};
const listFilter=(inp,ul)=>{inp.oninput=e=>{const q=e.target.value.toLowerCase();ul.querySelectorAll('li').forEach(li=>li.style.display=li.classList.contains('lsep')?(q?'none':''):li.textContent.toLowerCase().includes(q)?'':'none')}};
/* MLB clubs first (team type 1), then everyone else (All-Stars, legends, international) */
const isMLB=t=>{const x=teamRec(t);return !!x&&x.kind===1};
function mlbFirst(arr,teamOf,nameOf){const e=arr.map((x,i)=>({x,i})),nm=nameOf||(z=>teamName(teamOf(z.x))),a=e.filter(z=>isMLB(teamOf(z.x))).sort((p,q)=>nm(p).localeCompare(nm(q))),b=e.filter(z=>!isMLB(teamOf(z.x)));return {mlb:a,other:b}}
const lsep=(t='Other teams')=>`<li class="lsep">${t}</li>`;
function groupedLis(arr,teamOf,li,nameOf){const g=mlbFirst(arr,teamOf,nameOf);if(!g.mlb.length||!g.other.length)return arr.map((x,i)=>li(x,i)).join('');return g.mlb.map(z=>li(z.x,z.i)).join('')+lsep()+g.other.map(z=>li(z.x,z.i)).join('')}
function teamOptions(v,withId){const ids=teamIds(),g=mlbFirst(ids,t=>t,z=>teamName(z.x)),o=t=>`<option value="${t}"${t===v?' selected':''}>${esc(teamName(t))}${withId?' ('+t+')':''}</option>`;
  let h=`<optgroup label="MLB">${g.mlb.map(z=>o(z.x)).join('')}</optgroup><optgroup label="Other teams">${g.other.map(z=>o(z.x)).join('')}</optgroup>`;if(v!=null&&!ids.includes(v))h=`<option value="${v}" selected>${v}</option>`+h;return h}
function drawTo(cv,px,w,h,box){cv.width=w;cv.height=h;cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer?px:px),w,h),0,0);if(box){cv.style.width=box+'px';cv.style.height=Math.round(box*h/w)+'px'}}
function pngBytes(px,w,h){return new Promise(r=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px),w,h),0,0);c.toBlob(b=>b.arrayBuffer().then(a=>r(new Uint8Array(a))),'image/png')})}

/* thumbnails of a single item inside an archive file, cached */
const thumbCache=new Map();
async function archiveFor(p){if(S.tex[p])return S.tex[p];if(!FS.has(p))return null;const b=await FS.read(p);if(le32(b,0)!==0x01020304)return null;
  const t=parseTexFile(b);return S.tex[p]={p,name:p.split('/').pop(),b,t,orig:t.ents.map(e=>e.comp),edited:new Set(),cache:{},thumbs:{}}}
async function itemThumb(p,match,size){const key=p+'|'+match+'|'+size;if(thumbCache.has(key))return thumbCache.get(key);
  const pr=(async()=>{const a=await archiveFor(p);if(!a)return null;const i=a.t.ents.findIndex(e=>typeof match==='string'?e.name.toLowerCase()===match.toLowerCase():match.test(e.name));if(i<0)return null;
    const d=await decodeEntry(a.t.ents[i].comp,size);return d.kind==='tex'?d:null})();
  thumbCache.set(key,pr);pr.catch(()=>thumbCache.delete(key));return pr}
function invalidateThumbs(p){for(const k of [...thumbCache.keys()])if(k.startsWith(p+'|'))thumbCache.delete(k)}
async function paintThumb(sel,p,match,size,crop){const cv=$(sel);if(!cv)return;try{const d=await itemThumb(p,match,size);const c=$(sel);if(!c)return;if(!d){c.replaceWith(Object.assign(document.createElement('span'),{className:'tag',textContent:''}));return}
  if(!crop){drawTo(c,d.px,d.w,d.h);return}
  const t=document.createElement('canvas');drawTo(t,d.px,d.w,d.h);const sx=crop[0]*d.w,sy=crop[1]*d.h,sw=crop[2]*d.w,sh=crop[3]*d.h;c.width=Math.round(sw);c.height=Math.round(sh);c.getContext('2d').drawImage(t,sx,sy,sw,sh,0,0,c.width,c.height)}catch(_){}}

/* ======================= overview ======================= */
function renderHome(){
  if(!NATIVE&&!S.files.length&&!Object.keys(S.f).length){W(`<div class="empty" id="drop"><h2>Open your game files</h2>
    <p>This page edits <b>The Bigs 2</b> (PS3) files. For the full experience, run <b>Bigs2Editor.exe</b> from inside the game folder: it finds and saves everything automatically and keeps backups.</p>
    <p>Here in the browser, drop files from <code>PS3_GAME/USRDIR/data</code> (any of: database <code>.bcd</code> files, <code>globstr.bcs</code>, <code>filetbl.txt</code>, <code>.tex</code>/<code>.big</code> texture files, <code>.txt</code> data files). Changes download as files.</p>
    <button class="pri" onclick="document.getElementById('fin').click()">Choose files</button></div>`);return}
  const nP=has('players')?S.f.players.meta.n:0,R=S.f.rosters,probs=[];
  if(R&&has('players'))R.meta.offs.forEach((o,i)=>{const r=readRoster(R.b,o),v=validateRoster(r,getP);if(v.length)probs.push({i,team:r.team,n:v.length})});
  const d=dirtyDocs(),faces=[...S.heads].length,named=has('players')?S.f.players.meta.offs.map(o=>readPlayer(S.f.players.b,o)).filter(p=>p.first||p.last):[];
  const noFace=named.filter(p=>!S.heads.has(p.id)).length;
  const cnt=(rx)=>S.files.filter(f=>rx.test(f.p)).length;
  W(`<div class="stats">
    <div class="stat"><span class="tag">Players</span><b>${nP||'—'}</b><span class="tag">${noFace} without their own face</span></div>
    <div class="stat"><span class="tag">Teams</span><b>${has('teams')?S.f.teams.meta.n:'—'}</b><span class="tag">${R?(probs.length?`<span class="bad">${probs.length} with roster problems</span>`:'all rosters consistent'):''}</span></div>
    <div class="stat"><span class="tag">Faces</span><b>${faces}</b><span class="tag">head files in heads/</span></div>
    <div class="stat"><span class="tag">Texture files</span><b>${cnt(/\.tex$/i)}</b><span class="tag">plus ${cnt(/^frontend\/.*\.big$/i)} menu/logo .big files</span></div>
    <div class="stat"><span class="tag">Unsaved changes</span><b class="${d.length?'':'ok'}">${d.length||'None'}</b><span class="tag">${d.length?esc(d.map(x=>x.label).join(', ')):'everything is saved'}</span></div></div>
   ${NATIVE?`<div class="card"><h3 style="margin-top:0">Game folder</h3><p><code>${esc(S.info.dataDir)}</code></p>
    <p class="note">Originals are copied to <code>${esc(S.info.backupDir||'')}</code> the first time a file is saved. Restore them any time from Backups &amp; mods.</p>
    <div class="row"><button id="hReveal">Show in Explorer</button><button id="hReload">Reload from disk</button></div></div>`:''}
   ${probs.length?`<div class="card"><h3 style="margin-top:0">Rosters that need attention</h3><div class="row">${probs.map(x=>`<button data-team="${x.i}">${esc(teamName(x.team))} <span class="bad">· ${x.n}</span></button>`).join('')}</div></div>`:''}
   <div class="card"><h3 style="margin-top:0">Where to start</h3><p class="note">Tip: press <kbd>Ctrl</kbd> <kbd>K</kbd> anywhere to jump straight to a player, team, ballpark, file or screen.</p><div class="grid">
    ${[['rosters','Update rosters','18-man rosters, rotation, bullpen, lineups'],['players','Edit players','names, ratings, pitches, power-ups'],['textures','Faces & logos','paint faces, logos, uniforms, menus'],['bulk','Bulk edit','spreadsheet export/import'],['strings','Game text','menus, blurbs, achievements'],['cameras','Cameras','batting view, fielding and replay cameras'],['powerups','Power-ups','what each power-up does'],['stadiums','Ballparks','3D view, signs, ads and field textures'],['backups','Backups & mods','restore originals, share your update']].map(([t,a,b])=>`<button data-go="${t}" class="gotile"><b>${icon(t,17)}${a}</b><span class="tag">${b}</span></button>`).join('')}</div></div>`);
  $$('[data-team]').forEach(b=>b.onclick=()=>go('rosters',{team:+b.dataset.team}));
  $$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  const rv=$('#hReveal');if(rv)rv.onclick=()=>api('reveal?p=database/players.bcd').catch(e=>toast(esc(e.message)));
  const rl=$('#hReload');if(rl)rl.onclick=async()=>{if(dirtyDocs().length)return toast('Save or undo your changes first');await loadGame();toast('Reloaded from disk')};
}

/* ======================= rosters ======================= */
function renderRosters(){
  if(need('rosters','players'))return;
  const R=S.f.rosters,ro=R.meta.offs.map(o=>readRoster(R.b,o));
  S.team=Math.min(S.team,ro.length-1);
  const r=ro[S.team],o=R.meta.offs[S.team],vm=validateRoster(r,getP),pl=id=>getP(id);
  const rosterOpts=(v,filter)=>{const ids=r.roster.filter(Boolean);let h=`<option value="0">— empty —</option>`;
    ids.filter(id=>!filter||filter(pl(id))).forEach(id=>{const p=pl(id);h+=`<option value="${id}"${id===v?' selected':''}>${esc(p?pName(p)+' · '+POS[p.pos]:'#'+id)}</option>`});
    if(v&&!ids.includes(v))h+=`<option value="${v}" selected>${esc(pName(pl(v)))} (not on roster)</option>`;return h};
  const x=r.lu[S.lu];
  const posOf=id=>{if(!id)return -1;for(let j=x.dh?1:0;j<10;j++)if(x.pos[j]===id)return j;return -1};
  const posChoices=x.dh?POS.map((p,j)=>[j,p]).slice(1):POS.map((p,j)=>[j,p]).slice(0,9);
  const logoP='frontend/logos.big',logoName=`L${String(r.team).padStart(3,'0')}a.bct`;
  W(datalist()+`<div class="two">
   <div class="list"><div class="tools"><input id="tq" placeholder="Filter teams" data-keep="1"></div><ul id="tl" data-sk="tl">${groupedLis(ro,t=>t.team,(t,i)=>{const n=validateRoster(t,getP).length;return `<li data-i="${i}" class="${i===S.team?'on':''}"><span>${esc(teamName(t.team))}</span>${n?`<span class="warn">⚠ ${n}</span>`:`<small>${esc(teamAbbr(t.team))}</small>`}</li>`})}</ul></div>
   <div class="card">
    <div class="hero">${FS.has(logoP)?'<canvas id="rLogo" class="checker" width="96" height="96"></canvas>':'<span></span>'}<div><div class="spread"><h2>${esc(teamName(r.team))}</h2><span class="tag">team id ${r.team}</span></div>
    <div class="msgs">${vm.length?`<b class="bad">${vm.length} problem${vm.length>1?'s':''} to fix</b><ul>${vm.slice(0,10).map(m=>`<li>${esc(m)}</li>`).join('')}${vm.length>10?`<li>…and ${vm.length-10} more</li>`:''}</ul>`:'<b class="ok">Roster and lineups are consistent.</b>'}</div></div></div>
    <div class="cols" style="margin-top:6px">
     <div><h3>18-man roster</h3><p class="note" style="margin:0 0 6px">Drag the handle to swap players, or drag a player onto a rotation, bullpen or lineup slot. You can still type a name or ID. Replacing a player also swaps him in the rotation, bullpen and lineups.</p>
      <div class="dl" id="dRos">${r.roster.map((id,i)=>{const p=id?pl(id):null;return `<div class="dr" data-kind="ros" data-i="${i}" data-id="${id||0}"><span class="grip" title="Drag">${window.UI?UI.svg('grip',14):'⋮'}</span><span class="n">${i+1}</span><input list="plist" data-slot="${i}" value="${esc(p?label(p):id?'#'+id:'')}" class="${id&&!p?'bad':''}"><span class="tag stars">${p?'★'.repeat(Math.min(6,p.overall)):''}</span></div>`}).join('')}</div></div>
     <div><h3>Starting rotation</h3><div class="dl" id="dRot">${r.rot.map((id,i)=>`<div class="dr" data-kind="rot" data-i="${i}" data-id="${id||0}"><span class="grip" title="Drag">${window.UI?UI.svg('grip',14):'⋮'}</span><span class="n">SP${i+1}</span><select data-rot="${i}">${rosterOpts(id,p=>p&&p.is_pitcher)}</select></div>`).join('')}</div>
      <h3>Bullpen</h3><div class="dl" id="dPen">${r.pen.map(([id,role],i)=>`<div class="dr" data-kind="pen" data-i="${i}" data-id="${id||0}"><span class="grip" title="Drag">${window.UI?UI.svg('grip',14):'⋮'}</span><select data-pen="${i}">${rosterOpts(id,p=>p&&p.is_pitcher)}</select><select data-role="${i}" style="max-width:44%">${opts(ROLE,role)}</select></div>`).join('')}</div>
      <h3>Tools</h3><div class="row"><button id="bAuto">Auto-build all 4 lineups</button></div>
      <p class="note">Fills positions from each player's primary position and orders the bats from their ratings. Use it after changing the roster, then fine-tune.</p>
      <h3>Player pool</h3><p class="note" style="margin:0 0 6px">Find anyone in the game and drag him onto a roster slot to sign him (the player in that slot leaves the roster).</p>
      <div class="row" style="gap:6px"><input id="poolQ" data-keep="1" placeholder="Search players…" value="${esc(S.poolQ||'')}" style="flex:1"><select id="poolF" style="max-width:150px"><option value="fa"${S.poolF!=='all'?' selected':''}>Free agents</option><option value="all"${S.poolF==='all'?' selected':''}>Everyone</option></select></div>
      <div class="dl pool" id="dPool"></div></div>
    </div>
    <h3>Lineups</h3><div class="subtabs">${r.lu.map((l,L)=>`<button data-lu="${L}" class="${L===S.lu?'on':''}">${esc(l.name||'Lineup '+(L+1))}</button>`).join('')}</div>
    <label class="f" style="max-width:380px"><span>Starting pitcher (P)</span><select id="luSP">${rosterOpts(x.pos[0],p=>p&&p.is_pitcher)}</select></label>
    <p class="note" style="margin:8px 0 4px">Drag batters to change the order; positions stay with the player.</p>
    <div class="dl" id="dBat">${[1,2,3,4,5,6,7,8,9].map(i=>{const id=x.bat[i],j=posOf(id);return `<div class="dr" data-kind="bat" data-i="${i}" data-id="${id||0}"><span class="grip" title="Drag">${window.UI?UI.svg('grip',14):'⋮'}</span><span class="n">${i}</span><select data-bat="${i}">${rosterOpts(id)}</select><select data-bpos="${i}" style="max-width:120px"><option value="-1">—</option>${posChoices.map(([k,pn])=>`<option value="${k}"${k===j?' selected':''}>${pn}</option>`).join('')}</select></div>`}).join('')}</div>
    <div class="row" style="margin-top:10px"><button id="bCopyLu">Copy this lineup to the other ${x.dh?'DH':'no-DH'} lineup</button></div>
   </div></div>`);
  if(FS.has(logoP))paintThumb('#rLogo',logoP,logoName,96);
  const save=()=>{write('rosters',o+4,rosterBytes(R.b,o,r));renderRosters()};
  listFilter($('#tq'),$('#tl'));
  $$('#tl li[data-i]').forEach(li=>li.onclick=()=>{S.team=+li.dataset.i;renderRosters()});
  $$('[data-slot]').forEach(el=>el.onchange=()=>{const id=idFrom(el.value);if(id===null||(id&&!getP(id))){el.classList.add('bad');return toast('Pick a player from the list (or type an ID that exists)')}
    const i=+el.dataset.slot,old=r.roster[i];r.roster[i]=id;
    if(old&&old!==id){r.rot=r.rot.map(v=>v===old?id:v);r.pen=r.pen.map(([v,ro2])=>[v===old?id:v,ro2]);r.lu.forEach(l=>{l.pos=l.pos.map(v=>v===old?id:v);l.bat=l.bat.map(v=>v===old?id:v)})}
    save()});
  $$('[data-rot]').forEach(el=>el.onchange=()=>{r.rot[+el.dataset.rot]=+el.value;save()});
  $$('[data-pen]').forEach(el=>el.onchange=()=>{const i=+el.dataset.pen;r.pen[i][0]=+el.value;if(+el.value&&!r.pen[i][1])r.pen[i][1]=4;save()});
  $$('[data-role]').forEach(el=>el.onchange=()=>{r.pen[+el.dataset.role][1]=+el.value;save()});
  $$('[data-lu]').forEach(el=>el.onclick=()=>{S.lu=+el.dataset.lu;renderRosters()});
  $('#luSP').onchange=e=>{const v=+e.target.value,old=x.pos[0];if(!x.dh&&old)x.bat=x.bat.map(b=>b===old?v:b);x.pos[0]=v;save()};
  $$('[data-bat]').forEach(el=>el.onchange=()=>{const i=+el.dataset.bat,old=x.bat[i],v=+el.value;x.bat[i]=v;if(old)for(let j=x.dh?1:0;j<10;j++)if(x.pos[j]===old)x.pos[j]=v;save()});
  $$('[data-bpos]').forEach(el=>el.onchange=()=>{const id=x.bat[+el.dataset.bpos],j=+el.value;if(!id)return;for(let k=x.dh?1:0;k<10;k++)if(x.pos[k]===id)x.pos[k]=0;if(j>=0)x.pos[j]=id;save()});
  $('#bAuto').onclick=()=>{autoLineups(r,getP);save();toast('Lineups rebuilt. Check them over.')};
  $('#bCopyLu').onclick=()=>{const t=r.lu.findIndex((l,L)=>L!==S.lu&&l.dh===x.dh);if(t<0)return;r.lu[t].pos=x.pos.slice();r.lu[t].bat=x.bat.slice();save();toast('Copied to '+esc(r.lu[t].name))};
  rosterDnD(r,x,save);
}
/* 2.1 drag and drop on the roster screen (SortableJS, swap mode): drop a player ON a slot to swap with it or assign him to it */
function rosterDnD(r,x,save){if(!window.UI||!UI.sortable)return;
  const tm=teamsOf(),onTeam=new Set(r.roster.filter(Boolean));
  const replaceOnRoster=(i,id)=>{const old=r.roster[i];r.roster[i]=id;if(old&&old!==id){r.rot=r.rot.map(v=>v===old?id:v);r.pen=r.pen.map(([v,ro2])=>[v===old?id:v,ro2]);r.lu.forEach(l=>{l.pos=l.pos.map(v=>v===old?id:v);l.bat=l.bat.map(v=>v===old?id:v)})}};
  const setBat=(i,v)=>{const old=x.bat[i];x.bat[i]=v;if(old)for(let j=x.dh?1:0;j<10;j++)if(x.pos[j]===old)x.pos[j]=v};
  const drop=e=>{const a=e.item,b=e.swapItem;if(!b||a===b){renderRosters();return}
    const ka=a.dataset.kind,kb=b.dataset.kind,ia=+a.dataset.i,ib=+b.dataset.i,id=+a.dataset.id,idb=+b.dataset.id;let did=true;
    if(ka===kb&&ka==='ros'){[r.roster[ia],r.roster[ib]]=[r.roster[ib],r.roster[ia]]}
    else if(ka===kb&&ka==='rot'){[r.rot[ia],r.rot[ib]]=[r.rot[ib],r.rot[ia]]}
    else if(ka===kb&&ka==='pen'){[r.pen[ia],r.pen[ib]]=[r.pen[ib],r.pen[ia]]}
    else if(ka===kb&&ka==='bat'){[x.bat[ia],x.bat[ib]]=[x.bat[ib],x.bat[ia]]}
    else if(!id)did=false;
    else if(ka==='pool'&&kb==='ros'){if(onTeam.has(id)){toast('He is already on this roster');did=false}else replaceOnRoster(ib,id)}
    else if(ka==='ros'&&kb==='rot'){if(r.rot.includes(id))[r.rot[r.rot.indexOf(id)],r.rot[ib]]=[r.rot[ib],id];else r.rot[ib]=id}
    else if(ka==='ros'&&kb==='pen'){const k=r.pen.findIndex(q=>q[0]===id);if(k>=0)[r.pen[k],r.pen[ib]]=[r.pen[ib],r.pen[k]];else{r.pen[ib]=[id,r.pen[ib][1]||4]}}
    else if(ka==='ros'&&kb==='bat'){const k=x.bat.indexOf(id);if(k>0&&k!==ib){[x.bat[k],x.bat[ib]]=[x.bat[ib],x.bat[k]]}else setBat(ib,id)}
    else did=false;
    if(did){const p=getP(id);if(p&&(kb==='rot'||kb==='pen')&&!p.is_pitcher&&ka!==kb)toast(esc(pName(p))+' isn’t set as a pitcher; the game may not use him there.');save()}else renderRosters()};
  const opt=(name,put,pull)=>({group:{name,pull,put},handle:'.grip',swap:true,swapClass:'dnd-swap',onEnd:drop,filter:'input,select',preventOnFilter:false});
  UI.sortable($('#dRos'),opt('ros',['pool'],'clone'));
  UI.sortable($('#dRot'),opt('rot',['ros'],false));UI.sortable($('#dPen'),opt('pen',['ros'],false));UI.sortable($('#dBat'),opt('bat',['ros'],false));
  const pool=$('#dPool');UI.sortable(pool,{group:{name:'pool',pull:'clone',put:false},sort:false,swap:true,swapClass:'dnd-swap',onEnd:drop});
  const fill=()=>{const q=(S.poolQ||'').trim().toLowerCase(),fa=S.poolF!=='all',P=S.f.players,out=[];
    for(const o of P.meta.offs){const p=readPlayer(P.b,o);if(!p.first&&!p.last)continue;if(onTeam.has(p.id))continue;if(fa&&tm.has(p.id))continue;if(q&&!(pName(p).toLowerCase().includes(q)||String(p.id)===q))continue;out.push(p);if(out.length>=40)break}
    pool.innerHTML=out.map(p=>`<div class="dr" data-kind="pool" data-id="${p.id}"><span class="grip">${window.UI?UI.svg('grip',14):'⋮'}</span><span>${esc(pName(p))}</span><span class="tag">${POS[p.pos]??''} · ${esc((tm.get(p.id)||['FA']).join(', '))}${p.overall?' · '+'★'.repeat(Math.min(6,p.overall)):''}</span></div>`).join('')||'<p class="tag" style="padding:8px">No players match.</p>'};
  fill();$('#poolQ').oninput=e=>{S.poolQ=e.target.value;fill()};$('#poolF').onchange=e=>{S.poolF=e.target.value;fill()}}


/* ---------- normal maps: shirts store X in ALPHA and Y in green (R=255, B=0, "DXT5nm"); caps etc. store X,Y in red/green with B=0.
   Editing them as pictures breaks them: the canvas premultiplies alpha, so nearly transparent texels lose their green. The editor shows and
   edits a standard blue normal map (X,Y,Z in R,G,B, alpha 255) and converts back exactly. ---------- */
function nmKind(name,inf,px){if(!/_nm/i.test(name))return null;let r255=0,b0=0,n=0;
  for(let i=0;i<px.length;i+=4*61){n++;if(px[i]>=250)r255++;if(px[i+2]<=6)b0++}
  if(inf&&inf.fmt==='DXT5'&&r255>n*.97&&b0>n*.97)return 'xa';if(b0>n*.97)return 'rg';return 'rgb'}
function nmToView(px,kind){if(!kind||kind==='rgb')return px;const o=new Uint8ClampedArray(px.length);
  for(let i=0;i<px.length;i+=4){const X=kind==='xa'?px[i+3]:px[i],Y=px[i+1],x=X/127.5-1,y=Y/127.5-1,z=Math.sqrt(Math.max(0,1-x*x-y*y));o[i]=X;o[i+1]=Y;o[i+2]=Math.round((z*.5+.5)*255);o[i+3]=255}return o}
function nmFromView(px,kind){if(!kind||kind==='rgb')return px;const o=new Uint8ClampedArray(px.length);
  for(let i=0;i<px.length;i+=4){const X=px[i],Y=px[i+1];
    if(kind==='xa'){o[i]=255;o[i+1]=Y;o[i+2]=0;o[i+3]=X}else{o[i]=X;o[i+1]=Y;o[i+2]=0;o[i+3]=255}}return o}
const NM_NOTE='Normal map (surface bumps such as the knit and stitching). It is shown and edited as a standard blue normal map and converted back to the game’s layout when you apply. Paint <b>flat blue (128, 128, 255)</b> to smooth out an old logo’s stitching; imported normal maps from other tools work too.';

/* ======================= archive helpers ======================= */
async function setEntryPixels(a,idx,px){toast('<span class="spin"></span> Compressing…',20000);const d=await fullEntry(a,idx),raw=d.raw.slice(),pxc=new Uint8ClampedArray(px);
  const r=await Pool.run({op:'encode',raw,inf:d.inf,px:pxc},[raw.buffer,pxc.buffer]);
  const old=a.t.ents[idx].comp,wasEdited=a.edited.has(idx),ent=a.t.ents[idx];
  ent.comp=r.comp;a.edited.add(idx);a.cache[idx]={kind:'tex',inf:d.inf,px:r.px,w:d.inf.w,h:d.inf.h,raw:r.raw};delete a.thumbs[idx];invalidateThumbs(a.p);
  S.undo.push({label:a.name,undo:()=>{ent.comp=old;const i=a.t.ents.indexOf(ent);if(i>=0){if(!wasEdited)a.edited.delete(i);delete a.cache[i];delete a.thumbs[i]}invalidateThumbs(a.p)}});
  $('#toast').style.display='none'}
function archiveSaved(a,b){if(a.t.ents.length!==a.t.n||a.t.ents.some(e=>e.entry==null)){a.t=parseTexFile(b);a.cache={};a.thumbs={};a.naming=undefined}
  a.orig=a.t.ents.map(e=>e.comp);a.edited.clear();a.b=b;invalidateThumbs(a.p);syncFiletbl(a.p,le32(b,4))}
/* filetbl.txt lists each container with its index (header) size; keep it right when items are added */
function syncFiletbl(p,hdr){const F=S.ftbl;if(!F)return;const rx=new RegExp('^(data/'+p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+',)(\\d+)','mi'),m=F.text.match(rx);if(!m||+m[2]===hdr)return;
  const wasClean=F.text===F.orig;F.text=F.text.replace(rx,'$1'+hdr);
  if(wasClean)FS.write(F.p,new TextEncoder().encode(F.text)).then(()=>{F.orig=F.text;renderTop()}).catch(e=>toast('<b>filetbl.txt not updated:</b> '+esc(e.message),8000))}
function archiveRevert(a){a.t=parseTexFile(a.b);a.orig=a.t.ents.map(e=>e.comp);a.edited.clear();a.cache={};a.thumbs={};a.naming=undefined;invalidateThumbs(a.p)}
/* add an item to a container (snapshot undo, keeps the edited-set aligned) */
function archiveInsert(a,name,comp,like){const prevEnts=a.t.ents.slice(),prevEd=new Set(a.edited),prevSel=a.sel;
  const i=texInsert(a.t,name,comp.slice(),like);const ed=new Set();for(const k of a.edited)ed.add(k>=i?k+1:k);ed.add(i);a.edited=ed;
  a.cache={};a.thumbs={};a.naming=undefined;invalidateThumbs(a.p);if(a.sel!=null&&a.sel>=i)a.sel++;
  S.undo.push({label:a.name,undo:()=>{a.t.ents=prevEnts;a.edited=prevEd;a.sel=prevSel;a.cache={};a.thumbs={};a.naming=undefined;invalidateThumbs(a.p)}});return i}

/* ======================= profile photos (frontend/photos.big) ======================= */
const PHOTO_P='frontend/photos.big';
/* Works out how photo items are named from the file itself: by player ID (decimal or hex, any prefix/suffix) or by player name. */
function photoNaming(a){if(a.naming!==undefined)return a.naming;return a.naming=nameScheme(a.t.ents.map(e=>e.name))}
function nameScheme(names){const P=S.f.players;if(!P)return null;
  const real=new Map();P.meta.offs.forEach(o=>{const p=readPlayer(P.b,o);if(p.first||p.last)real.set(p.id,p)});
  const T=new Map(),bump=(key,mk,id,i,name)=>{let t=T.get(key);if(!t)T.set(key,t={mk,hits:0,map:new Map(),byName:new Map(),lens:new Set(),zero:false});if(!t.map.has(id)){t.hits++;t.map.set(id,i)}t.byName.set(name,id);return t};
  const norm=x=>x.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');
  const forms={fl:p=>norm(p.first+p.last),lf:p=>norm(p.last+p.first),il:p=>norm(p.first.slice(0,1)+p.last),li:p=>norm(p.last+p.first.slice(0,1)),l:p=>norm(p.last),l_f:p=>norm(p.last)+'_'+norm(p.first)};
  const dict={};for(const [k,f] of Object.entries(forms)){const m=new Map(),dup=new Set();for(const p of real.values()){const v=f(p);if(!v)continue;if(m.has(v))dup.add(v);else m.set(v,p.id)}dup.forEach(v=>m.delete(v));dict[k]=m}
  names.forEach((nm,i)=>{
    for(const m of nm.matchAll(/\d+/g)){const id=parseInt(m[0],10);if(!real.has(id))continue;const pre=nm.slice(0,m.index),suf=nm.slice(m.index+m[0].length);
      const t=bump('d|'+pre+'|'+suf,null,id,i,nm);t.pre=pre;t.suf=suf;t.kind='d';t.lens.add(m[0].length);if(m[0][0]==='0'&&m[0].length>1)t.zero=true}
    for(const m of nm.matchAll(/(?<![0-9a-f])[0-9a-f]{4}(?![0-9a-f])/gi)){const id=parseInt(m[0],16);if(!real.has(id))continue;const pre=nm.slice(0,m.index),suf=nm.slice(m.index+4);
      const t=bump('h|'+pre+'|'+suf,null,id,i,nm);t.pre=pre;t.suf=suf;t.kind='h';t.upper=/[A-F]/.test(m[0])}
    const dot=nm.lastIndexOf('.'),base=dot>0?nm.slice(0,dot):nm,ext=dot>0?nm.slice(dot):'';
    for(const k of Object.keys(forms)){const id=dict[k].get(k==='l_f'?base.toLowerCase():norm(base));if(id!=null){const t=bump('n|'+k+'|'+ext,null,id,i,nm);t.kind='n';t.form=k;t.ext=ext}}});
  let best=null;for(const t of T.values())if(!best||t.hits>best.hits)best=t;
  if(!best||best.hits<Math.max(4,names.length*.15))return null;
  const w=best.zero?Math.max(...best.lens):0;
  best.make=best.kind==='d'?id=>best.pre+String(id).padStart(w,'0')+best.suf:best.kind==='h'?id=>best.pre+(best.upper?hx(id).toUpperCase():hx(id))+best.suf:id=>{const p=getP(id);return forms[best.form](p)+best.ext};
  best.desc=best.kind==='d'?`named by player ID (${esc(best.pre)}<i>id</i>${esc(best.suf)})`:best.kind==='h'?`named by player ID in hex (${esc(best.pre)}<i>hex</i>${esc(best.suf)})`:'named after the player';
  return best}
async function photoArc(){if(!FS.has(PHOTO_P)||!has('players'))return null;return archiveFor(PHOTO_P)}


/* ======================= announcer name calls (audio/paname.big) ======================= */
const ANN_P='audio/paname.big';
/* reads only the index of a (possibly huge) container: names, sizes, offsets */
async function readIndex(p){let b=await FS.head(p,65536);if(le32(b,0)!==0x01020304)throw Error(p+' is not a container');const hdr=le32(b,4);if(b.length<hdr)b=await FS.head(p,hdr);
  const n=le32(b,12),tab=le32(b,16),E=[];for(let i=0;i<n;i++){const e=tab+20*i;let nm='';for(let j=le32(b,e);b[j];j++)nm+=String.fromCharCode(b[j]);E.push({name:nm,size:le32(b,e+4),off:le32(b,e+8),align:le32(b,e+12),flag:le32(b,e+16)})}
  return {p,hdr,n,size:le32(b,8),ents:E}}
async function annIndex(){if(S.ann!==undefined)return S.ann;if(!FS.has(ANN_P))return S.ann=null;try{const x=await readIndex(ANN_P);x.scheme=nameScheme(x.ents.map(e=>e.name));return S.ann=x}catch(e){return S.ann={error:e.message}}}
async function exportAnnIndex(){const x=await annIndex();if(!x||x.error)return toast('Could not read '+ANN_P);
  const lines=[`${ANN_P}: ${x.n} entries, index ${x.hdr} bytes, file ${x.size} bytes`,'name\tsize\toffset\talign\tflag',...x.ents.map(e=>[e.name,e.size,e.off,e.align,e.flag].join('\t'))];
  download('paname-index.txt',new TextEncoder().encode(lines.join('\r\n')))}

/* ======================= 3D face preview ======================= */
async function headMesh(id){const p=`heads/head${hx(id)}.big`;if(S.mesh[p])return S.mesh[p];if(!FS.has(p))throw Error(`heads/head${hx(id)}.big is ${NATIVE?'missing':'not loaded'}`);
  const raw=await headMeshRaw(await FS.read(p));return S.mesh[p]=parseHeadMesh(raw)}
/* ---------- Face from photo: drag 8 landmarks onto a photo, fit the camera to the 3D head, project the photo into the head_cm layout,
   match skin tone and lighting to the base texture, fade at the edges, preview in 3D, apply ---------- */
const FP_LM=[['Right eye, outer corner',372,372],['Right eye, inner corner',462,378],['Left eye, inner corner',562,378],['Left eye, outer corner',655,372],['Nose tip',512,485],['Mouth, right corner',437,598],['Mouth, left corner',588,598],['Chin',512,770]];
const FP_COL=['#e5484d','#f76b15','#ffc53d','#46a758','#12a594','#0090ff','#8e4ec6','#d6409f'];
const FP={op:1,tone:.5,light:.6,soft:8,fade:.5,nm:.8,seam:1,eyes:0,detail:1};
/* rasterise the head mesh in texture space: 3D position + normal for every texel */
function fpRaster(g,W,H){const P=new Float32Array(W*H*3),N=new Float32Array(W*H*3),ok=new Uint8Array(W*H),uv=g.uv,pos=g.pos,nrm=g.nrm,idx=g.idx;
  for(let t=0;t<idx.length;t+=3){const a=idx[t],b=idx[t+1],c=idx[t+2],ax=uv[a*2]*W,ay=uv[a*2+1]*H,bx=uv[b*2]*W,by=uv[b*2+1]*H,cx=uv[c*2]*W,cy=uv[c*2+1]*H,den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<1e-9)continue;
    const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=x+.5,py=y+.5,w1=((by-cy)*(px-cx)+(cx-bx)*(py-cy))/den,w2=((cy-ay)*(px-cx)+(ax-cx)*(py-cy))/den,w3=1-w1-w2;if(w1<-.002||w2<-.002||w3<-.002)continue;
      const i=y*W+x;ok[i]=1;let nx=0,ny=0,nz=0;for(let k=0;k<3;k++){P[i*3+k]=w1*pos[a*3+k]+w2*pos[b*3+k]+w3*pos[c*3+k]}nx=w1*nrm[a*3]+w2*nrm[b*3]+w3*nrm[c*3];ny=w1*nrm[a*3+1]+w2*nrm[b*3+1]+w3*nrm[c*3+1];nz=w1*nrm[a*3+2]+w2*nrm[b*3+2]+w3*nrm[c*3+2];
      const l=Math.hypot(nx,ny,nz)||1;N[i*3]=nx/l;N[i*3+1]=ny/l;N[i*3+2]=nz/l}}
  // fill gaps a texel wide so lookups near seams still hit the mesh
  return {P,N,ok,W,H}}
function fpAt(R,u,v){const x=Math.min(R.W-1,Math.max(0,Math.round(u*R.W-.5))),y=Math.min(R.H-1,Math.max(0,Math.round(v*R.H-.5)));for(let r=0;r<6;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=R.W||yy>=R.H)continue;const i=yy*R.W+xx;if(R.ok[i])return [R.P[i*3],R.P[i*3+1],R.P[i*3+2],R.N[i*3],R.N[i*3+1],R.N[i*3+2]]}return null}
/* least-squares affine camera: photo = A · [X Y Z 1] */
function fpFit(X,Y){const solve=rhs=>{const M=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],b=[0,0,0,0];X.forEach((x,i)=>{const v=[x[0],x[1],x[2],1];for(let r=0;r<4;r++){b[r]+=v[r]*rhs[i];for(let c=0;c<4;c++)M[r][c]+=v[r]*v[c]}});
    for(let r=0;r<4;r++)M[r][r]+=1e-9;for(let c=0;c<4;c++){let p=c;for(let r=c+1;r<4;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];[b[c],b[p]]=[b[p],b[c]];for(let r=0;r<4;r++){if(r===c)continue;const f=M[r][c]/M[c][c];for(let k=c;k<4;k++)M[r][k]-=f*M[c][k];b[r]-=f*b[c]}}
    return b.map((v,i)=>v/M[i][i])};return [solve(Y.map(y=>y[0])),solve(Y.map(y=>y[1]))]}
function fpBlur(src,W,H,r){if(r<1)return src;let a=Float32Array.from(src);const b=new Float32Array(W*H),k=2*r+1;
  for(let pass=0;pass<3;pass++){for(let y=0;y<H;y++){const o=y*W;let s=0;for(let x=-r;x<=r;x++)s+=a[o+Math.min(W-1,Math.max(0,x))];for(let x=0;x<W;x++){b[o+x]=s/k;s+=a[o+Math.min(W-1,x+r+1)]-a[o+Math.max(0,x-r)]}}
    for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=b[Math.min(H-1,Math.max(0,y))*W+x];for(let y=0;y<H;y++){a[y*W+x]=s/k;s+=b[Math.min(H-1,y+r+1)*W+x]-b[Math.max(0,y-r)*W+x]}}}return a}
/* project the photo into texture space and blend it over the base */
/* ---------- 2.2 Face from photo engine ----------
   Landmarks: 68 points found on the photo and on a front render of the head (face-api, iBUG layout). Each pair links a texel's 3D point
   on the head to a photo position: an affine camera fitted on all pairs, plus a thin-plate spline for what is left (eyes, nose, mouth and jaw
   each land on the head's own). Blending is gradient-domain ("seamless") so the photo's skin meets the head's ears, neck and forehead
   without a patch, and the eye openings keep the head's own lids so the game's 3D eyeballs fit. */
const FP_IDX8=[36,39,42,45,30,48,54,8];
const FP_PART=k=>k<=16?'jaw '+(k+1):k<=21?'right brow':k<=26?'left brow':k<=30?'nose bridge':k<=35?'nose':k<=41?'right eye':k<=47?'left eye':k<=59?'lips (outer)':'lips (inner)';
/* cap brim in the photo: scanning up from the brows, the first strong step from skin to something darker across the brow span */
/* "not skin": much darker than the cheeks, or a clearly different colour (blue, red, orange brims); shadows on skin keep its colour */
function fpSkinTest(ph,p68){const d=Math.hypot(p68[45][0]-p68[36][0],p68[45][1]-p68[36][1]),ey=(p68[37][1]+p68[44][1])/2;let r=0,g=0,b=0,n=0;
  for(let y=Math.round(ey+d*.22);y<ey+d*.45;y++)for(let x=Math.round(p68[3][0]);x<p68[13][0];x+=2){if(y<0||y>=ph.h||x<0||x>=ph.w)continue;const i=(y*ph.w+x)*4;r+=ph.px[i];g+=ph.px[i+1];b+=ph.px[i+2];n++}
  n=n||1;r/=n;g/=n;b/=n;const S=r+g+b||1,sr=r/S,sg=g/S,sL=.3*r+.59*g+.11*b;
  const strip=(x,y,hw)=>{x=Math.round(x);y=Math.round(y);if(y<0||y>=ph.h)return true;let R=0,G=0,B=0,m=0;for(let xx=x-hw;xx<=x+hw;xx++){if(xx<0||xx>=ph.w)continue;const i=(y*ph.w+xx)*4;R+=ph.px[i];G+=ph.px[i+1];B+=ph.px[i+2];m++}if(!m)return true;R/=m;G/=m;B/=m;
    const T=R+G+B||1,L=.3*R+.59*G+.11*B,cd=Math.abs(R/T-sr)+Math.abs(G/T-sg)+Math.abs(B/T-(1-sr-sg));return L<sL*.55||(cd>.16&&L<sL*1.3)};
  return {d,ey,notSkin:strip}}
/* first sustained not-skin area above the eyes (a brow is a thin stripe with skin above it) */
function fpScanUp(T,x,hw,y0,y1){const run=Math.max(3,Math.round(T.d*.18));for(let y=Math.round(y0);y>y1;y--){let all=true;for(let j=0;j<run;j++)if(!T.notSkin(x,y-j,hw)){all=false;break}if(all)return y}return null}
/* the same test per column across the face, so a brim that curves down at the temples (or sideburn hair) is followed */
function fpCapCurve(ph,p68){const T=fpSkinTest(ph,p68),d=T.d,ey=T.ey,xa=Math.max(0,p68[0][0]),xb=Math.min(ph.w-1,p68[16][0]),N=24,hw=Math.max(1,Math.round(d*.03)),ys=[];
  for(let k=0;k<=N;k++){const x=xa+(xb-xa)*k/N,y=fpScanUp(T,x,hw,ey-d*.1,ey-d*1.2);ys.push(y==null?ey-d*1.2:y+d*.03)}
  const sm2=ys.map((v,k)=>(ys[Math.max(0,k-1)]+v*2+ys[Math.min(N,k+1)])/4);return {xa,xb,N,ys:sm2,at(x){const t=Math.max(0,Math.min(N,(x-xa)/(xb-xa)*N)),k=Math.min(N-1,t|0),f=t-k;return sm2[k]*(1-f)+sm2[k+1]*f}}}
function fpFindCap(ph,p68){const T=fpSkinTest(ph,p68),d=T.d,ey=T.ey,by=Math.min(...p68.slice(17,27).map(q=>q[1])),x0=p68[18][0],x1=p68[25][0];
  const y=fpScanUp(T,(x0+x1)/2,Math.max(2,Math.round((x1-x0)/2)),ey-d*.1,ey-d*1.2);
  if(y!=null)return {found:true,y:Math.min(ey-d*.12,y+d*.03)};return {found:false,y:Math.max(0,by-d*.45)}}
/* the steadier landmarks: jaw every other point, brow ends and middles, eye corners and lid middles, nose bridge/tip/wings, outer lips */
const FP_SUB=[0,2,4,6,8,10,12,14,16,17,19,21,22,24,26,27,30,31,33,35,36,37,39,41,42,44,45,46,48,51,54,57];
const FP_PRESETS={natural:{op:1,tone:.25,light:.6,soft:8,fade:.5,nm:.8,seam:1,eyes:0,detail:1},
  photo:{op:1,tone:0,light:.25,soft:6,fade:.4,nm:.8,seam:0,eyes:1,detail:1},
  game:{op:1,tone:.35,light:1,soft:10,fade:.55,nm:.6,seam:1,eyes:0,detail:.55}};
function gaussSolve(M,Bs){const n=M.length,A=M.map(r=>Float64Array.from(r)),B=Bs.map(b=>Float64Array.from(b));
  for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];for(const b of B)[b[c],b[p]]=[b[p],b[c]];
    const d=A[c][c]||1e-12;for(let r=c+1;r<n;r++){const f=A[r][c]/d;if(!f)continue;for(let k=c;k<n;k++)A[r][k]-=f*A[c][k];for(const b of B)b[r]-=f*b[c]}}
  return B.map(b=>{const x=new Float64Array(n);for(let r=n-1;r>=0;r--){let s=b[r];for(let k=r+1;k<n;k++)s-=A[r][k]*x[k];x[r]=s/(A[r][r]||1e-12)}return x})}
/* thin-plate spline src->dst (2D), coordinates normalised to the face size; evaluated through a lookup grid for speed */
function tpsFit(src,dst,lam=.02){const n=src.length;let cx=0,cy=0;for(const q of src){cx+=q[0];cy+=q[1]}cx/=n;cy/=n;let sc=0;for(const q of src)sc+=Math.hypot(q[0]-cx,q[1]-cy);sc=sc/n||1;
  const S=src.map(q=>[(q[0]-cx)/sc,(q[1]-cy)/sc]),U=r2=>r2<1e-12?0:r2*Math.log(r2),N=n+3,M=Array.from({length:N},()=>new Float64Array(N)),bx=new Float64Array(N),by=new Float64Array(N);
  for(let i=0;i<n;i++){for(let j=0;j<n;j++){const dx=S[i][0]-S[j][0],dy=S[i][1]-S[j][1];M[i][j]=U(dx*dx+dy*dy)}M[i][i]+=lam;M[i][n]=1;M[i][n+1]=S[i][0];M[i][n+2]=S[i][1];M[n][i]=1;M[n+1][i]=S[i][0];M[n+2][i]=S[i][1];bx[i]=dst[i][0];by[i]=dst[i][1]}
  const [wx,wy]=gaussSolve(M,[bx,by]);
  const f=(x,y)=>{const X=(x-cx)/sc,Y=(y-cy)/sc;let fx=wx[n]+wx[n+1]*X+wx[n+2]*Y,fy=wy[n]+wy[n+1]*X+wy[n+2]*Y;for(let i=0;i<n;i++){const dx=X-S[i][0],dy=Y-S[i][1],u=U(dx*dx+dy*dy);fx+=wx[i]*u;fy+=wy[i]*u}return [fx,fy]};
  // lookup grid over the area the source points span (x2.6), bilinear in between
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of src){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
  const gw=Math.max(x1-x0,y1-y0)*1.3,gx0=(x0+x1)/2-gw,gy0=(y0+y1)/2-gw,G=128,step=2*gw/(G-1),gx=new Float32Array(G*G),gy=new Float32Array(G*G);
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){const r=f(gx0+i*step,gy0+j*step);gx[j*G+i]=r[0];gy[j*G+i]=r[1]}
  return (x,y)=>{const u=(x-gx0)/step,v=(y-gy0)/step;if(u<0||v<0||u>=G-1||v>=G-1)return f(x,y);const i=u|0,j=v|0,a=u-i,b=v-j,k=j*G+i;
    return [(gx[k]*(1-a)+gx[k+1]*a)*(1-b)+(gx[k+G]*(1-a)+gx[k+G+1]*a)*b,(gy[k]*(1-a)+gy[k+1]*a)*(1-b)+(gy[k+G]*(1-a)+gy[k+G+1]*a)*b]}}
/* gradient-domain blend: solve lap(d) = div(w grad h), d=0 outside the mask, h = photo - base; cascadic multigrid (coarse to fine Gauss-Seidel) */
function fpPoisson(h,w,ok,W,H,g){const lv=[{W,H,h,w,ok,g:g||w}];
  while(lv[lv.length-1].W>96){const L=lv[lv.length-1],w2=L.W>>1,h2=L.H>>1,n2=w2*h2,hh=new Float32Array(n2*3),ww=new Float32Array(n2),gg=new Float32Array(n2),oo=new Uint8Array(n2);
    for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){let sw=0,sh0=0,sh1=0,sh2=0,anyOk=0;for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const k=(y*2+dy)*L.W+x*2+dx;if(!L.ok[k])continue;anyOk=1;const a=L.w[k];sw+=a;gg[y*w2+x]+=L.g[k]/4;sh0+=L.h[k*3]*a;sh1+=L.h[k*3+1]*a;sh2+=L.h[k*3+2]*a}
      const k2=y*w2+x;oo[k2]=anyOk;ww[k2]=sw/4;if(sw>0){hh[k2*3]=sh0/sw;hh[k2*3+1]=sh1/sw;hh[k2*3+2]=sh2/sw}}
    lv.push({W:w2,H:h2,h:hh,w:ww,ok:oo,g:gg})}
  let d=null;
  for(let li=lv.length-1;li>=0;li--){const L=lv[li],n=L.W*L.H,D=new Float32Array(n*3);
    if(d){const P=lv[li+1];for(let y=0;y<L.H;y++)for(let x=0;x<L.W;x++){const kp=Math.min(P.H-1,y>>1)*P.W+Math.min(P.W-1,x>>1),k=y*L.W+x;D[k*3]=d[kp*3];D[k*3+1]=d[kp*3+1];D[k*3+2]=d[kp*3+2]}}
    const dom=[];for(let k=0;k<n;k++)if(L.ok[k]&&L.w[k]>.002)dom.push(k);const inD=new Uint8Array(n);for(const k of dom)inD[k]=1;
    const its=li===lv.length-1?260:li===0?30:70,om=1.85,Wd=L.W,hh=L.h,ww=L.w,oo=L.ok,gw=L.g;
    for(let it=0;it<its;it++)for(const k of dom){let cnt=0,s0=0,s1=0,s2=0;const wp=gw[k];
      for(const q of [k-1,k+1,k-Wd,k+Wd]){if(q<0||q>=n||!oo[q])continue;if((q===k-1||q===k+1)&&((q/Wd|0)!==(k/Wd|0)))continue;cnt++;
        if(inD[q]){const wq=.5*(wp+gw[q]);s0+=D[q*3]+wq*(hh[k*3]-hh[q*3]);s1+=D[q*3+1]+wq*(hh[k*3+1]-hh[q*3+1]);s2+=D[q*3+2]+wq*(hh[k*3+2]-hh[q*3+2])}}
      if(!cnt)continue;D[k*3]+=om*(s0/cnt-D[k*3]);D[k*3+1]+=om*(s1/cnt-D[k*3+1]);D[k*3+2]+=om*(s2/cnt-D[k*3+2])}
    d=D}
  return d}
const fpPolyDist=(poly,x,y)=>{let inside=false,md=1e9;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  const ex=b[0]-a[0],ey=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(y-a[1])*ey)/(ex*ex+ey*ey||1))),dx=a[0]+t*ex-x,dy=a[1]+t*ey-y;md=Math.min(md,Math.hypot(dx,dy))}return inside?md:-md};
/* photo face outline: jaw 0..16, then the brows lifted toward the forehead, pushed out a little from the centre */
function fpFacePoly(p68,lf=.28){const c=p68[30],d=Math.hypot(p68[45][0]-p68[36][0],p68[45][1]-p68[36][1]),lift=d*lf,out=[];
  for(let i=0;i<=16;i++)out.push(p68[i]);for(let i=26;i>=17;i--)out.push([p68[i][0],p68[i][1]-lift]);return out.map(q=>[c[0]+(q[0]-c[0])*1.06,c[1]+(q[1]-c[1])*1.04])}
/* eye openings as ellipses in texture space (u,v in 0..1), from the head's own eye contour or its 4 eye-corner dots */
function fpEyeEllipses(st){const E=[];const mk=(a,b,pts)=>{const cx=pts.reduce((s,q)=>s+q[0],0)/pts.length,cy=pts.reduce((s,q)=>s+q[1],0)/pts.length,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1e-3;
    E.push({cx,cy,ux:dx/L,uy:dy/L,ra:L*.5*1.7,rb:L*.5*1.3})};
  if(st.h68&&st.h68.uv){const U=st.h68.uv;for(const [s0,s1] of [[36,42],[42,48]]){const P=U.slice(s0,s1).filter(Boolean);if(P.length>=4)mk(U[s0]||P[0],U[s0+3]||P[3],P)}}
  if(E.length<2){E.length=0;const T=st.tex.map(t=>[t[0]/1024,t[1]/1024]);mk(T[0],T[1],[T[0],T[1]]);mk(T[2],T[3],[T[2],T[3]])}
  return E}
function fpCompute(st,W,H){const R=st.ras[W]||(st.ras[W]=fpRaster(st.g,W,H)),base=st.baseAt(W,H),ph=st.photo,pw=ph.w,phh=ph.h;
  // correspondences: 68-point pairs when both sides were found, else the 8 dots
  const X=[],Y=[];
  if(st.p68&&st.h68&&st.h68.uv){for(const i of FP_SUB){const t=st.h68.uv[i],q=st.p68[i];if(!t||!q)continue;const s=fpAt(R,t[0],t[1]);if(s){X.push(s);Y.push(q)}}}
  if(X.length<16){X.length=0;Y.length=0;st.tex.forEach((t,i)=>{const s=fpAt(R,t[0]/1024,t[1]/1024);if(s&&st.pts&&st.pts[i]){X.push(s);Y.push(st.pts[i])}})}
  if(X.length<6)throw Error('the landmarks don’t land on the head; check the dots on the texture');
  const A=fpFit(X,Y),proj=P=>[A[0][0]*P[0]+A[0][1]*P[1]+A[0][2]*P[2]+A[0][3],A[1][0]*P[0]+A[1][1]*P[1]+A[1][2]*P[2]+A[1][3]];
  const r1=A[0].slice(0,3),r2=A[1].slice(0,3);let d=[r1[1]*r2[2]-r1[2]*r2[1],r1[2]*r2[0]-r1[0]*r2[2],r1[0]*r2[1]-r1[1]*r2[0]];const dl=Math.hypot(...d)||1;d=d.map(v=>v/dl);
  let fs=0;for(const x of X)fs+=x[3]*d[0]+x[4]*d[1]+x[5]*d[2];if(fs<0)d=d.map(v=>-v);
  // what the affine camera leaves: a thin-plate spline, pinned to zero on a ring well outside the face
  const src=X.map(proj),dst=Y.slice();let fcx=0,fcy=0;for(const q of dst){fcx+=q[0];fcy+=q[1]}fcx/=dst.length;fcy/=dst.length;const fr=Math.max(...dst.map(q=>Math.hypot(q[0]-fcx,q[1]-fcy)))*2.2;
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2,q=[fcx+Math.cos(a)*fr,fcy+Math.sin(a)*fr];src.push(q);dst.push(q)}
  const warp=tpsFit(src,dst,FP.lam!=null?FP.lam:.3);
  const eyeD=st.p68?Math.hypot(st.p68[45][0]-st.p68[36][0],st.p68[45][1]-st.p68[36][1]):Math.hypot(st.pts[3][0]-st.pts[0][0],st.pts[3][1]-st.pts[0][1]);
  const poly=st.p68?fpFacePoly(st.p68,st.capFound?.12:.28):null,pfe=eyeD*.1,eyes=FP.eyes?[]:fpEyeEllipses(st);
  const n=W*H,col=new Float32Array(n*3),w=new Float32Array(n),eyeK=new Float32Array(n),sm=(e0,e1,x)=>{const t=Math.max(0,Math.min(1,(x-e0)/(e1-e0)));return t*t*(3-2*t)},fe=Math.max(2,(st.chinY-st.capY)*.06),fc=Math.max(3,(st.chinY-st.capY)*.12),fadeLo=.1+.3*FP.fade,fadeHi=fadeLo+.35;
  const px=ph.px,samp=(x,y,k)=>{const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,i=(y0*pw+x0)*4+k;return (px[i]*(1-fx)+px[i+4]*fx)*(1-fy)+(px[i+pw*4]*(1-fx)+px[i+pw*4+4]*fx)*fy};
  for(let i=0;i<n;i++){if(!R.ok[i])continue;const P0=R.P[i*3],P1=R.P[i*3+1],P2=R.P[i*3+2],f=R.N[i*3]*d[0]+R.N[i*3+1]*d[1]+R.N[i*3+2]*d[2];if(f<=fadeLo)continue;
    const a0=A[0][0]*P0+A[0][1]*P1+A[0][2]*P2+A[0][3],a1=A[1][0]*P0+A[1][1]*P1+A[1][2]*P2+A[1][3],[sx,sy]=warp(a0,a1);if(sx<1||sy<1||sx>=pw-2||sy>=phh-2)continue;
    let top=st.capCurve?Math.max(st.capY,st.capCurve.at(sx)):st.capY;let ww=sm(fadeLo,fadeHi,f)*sm(top,top+fe,sy)*(1-sm(st.chinY-fc*.35,st.chinY+fc*.65,sy))*samp(sx,sy,3)/255;if(ww<=0)continue;
    if(poly){const pd=fpPolyDist(poly,sx,sy);ww*=sm(-pfe*.4,pfe,pd);if(ww<=0)continue}
    if(eyes.length){const u=(i%W+.5)/W,v=((i/W|0)+.5)/H;let kp=1;for(const e of eyes){const dx=u-e.cx,dy=v-e.cy,a=(dx*e.ux+dy*e.uy)/e.ra,b=(-dx*e.uy+dy*e.ux)/e.rb,r=Math.sqrt(a*a+b*b);if(r<1)kp*=sm(.7,1,r)}eyeK[i]=1-kp}
    w[i]=ww;col[i*3]=samp(sx,sy,0);col[i*3+1]=samp(sx,sy,1);col[i*3+2]=samp(sx,sy,2)}
  // softer photo detail for the game look
  if(FP.detail<1){const r=Math.max(1,Math.round(1.5*W/1024));for(let k=0;k<3;k++){const ch=new Float32Array(n);for(let i=0;i<n;i++)ch[i]=col[i*3+k];const b2=fpBlur(ch,W,H,r);for(let i=0;i<n;i++)if(w[i]>0)col[i*3+k]=col[i*3+k]*FP.detail+b2[i]*(1-FP.detail)}}
  const ws=fpBlur(w,W,H,Math.round(FP.soft*W/1024)),out=new Uint8ClampedArray(n*4);
  // lighting: swap the photo's broad light and shadow for the base's
  if(FP.light>0){const rr=Math.round(26*W/1024),lp=new Float32Array(n),lb=new Float32Array(n),wl=new Float32Array(n);for(let i=0;i<n;i++){const W0=w[i]>0?w[i]:0;wl[i]=W0;lp[i]=W0*(.3*col[i*3]+.59*col[i*3+1]+.11*col[i*3+2]);lb[i]=W0*(.3*base[i*4]+.59*base[i*4+1]+.11*base[i*4+2])}
    // relative shading only (each side against its own average), so a darker or lighter photo keeps its brightness
    let sP=0,sB=0,sW=0;for(let i=0;i<n;i++){sP+=lp[i];sB+=lb[i];sW+=wl[i]}const mP=sP/Math.max(1e-6,sW)+1,mB=sB/Math.max(1e-6,sW)+1;
    const bp=fpBlur(lp,W,H,rr),bb=fpBlur(lb,W,H,rr),bw=fpBlur(wl,W,H,rr);for(let i=0;i<n;i++)if(w[i]>0&&bw[i]>1e-3){const f=Math.pow(Math.max(.25,Math.min(4,((bb[i]/bw[i]+1)/mB)/((bp[i]/bw[i]+1)/mP))),FP.light);for(let k=0;k<3;k++)col[i*3+k]*=f}}
  /* skin tone: target = between the photo's face and the head's face (Match skin tone 0 = photo, 1 = head); the photo AND the whole head
     (ears, neck) are moved to it, so a darker or lighter player than the head he replaces still gets one consistent skin */
  const mp=[0,0,0],mb=[0,0,0];let cnt=0;for(let i=0;i<n;i++)if(w[i]>.6&&!eyeK[i]){cnt++;for(let k=0;k<3;k++){mp[k]+=col[i*3+k];mb[k]+=base[i*4+k]}}
  const gainP=[1,1,1],gainB=[1,1,1];if(cnt>50)for(let k=0;k<3;k++){mp[k]/=cnt;mb[k]/=cnt;const tg=mp[k]*(1-FP.tone)+mb[k]*FP.tone;gainP[k]=tg/Math.max(1,mp[k]);gainB[k]=tg/Math.max(1,mb[k])}
  for(let i=0;i<n;i++)if(w[i]>0)for(let k=0;k<3;k++)col[i*3+k]*=gainP[k];st.dbg={mp,mb,gainP,gainB,cnt};
  const bS=new Float32Array(n*3);for(let i=0;i<n;i++){const sk=R.ok[i]?1:0;for(let k=0;k<3;k++)bS[i*3+k]=base[i*4+k]*(1+(gainB[k]-1)*sk)}
  const mask=new Float32Array(n);
  if(FP.seam){const h=new Float32Array(n*3),okm=new Uint8Array(n);for(let i=0;i<n;i++){okm[i]=R.ok[i]?1:0;if(w[i]>0)for(let k=0;k<3;k++)h[i*3+k]=col[i*3+k]-bS[i*3+k]}
    const wd=new Float32Array(n);for(let i=0;i<n;i++)wd[i]=Math.min(1,ws[i]*FP.op);
    // where the soft edge reaches past the photo (w=0), carry the photo's values out (normalised blur) so the edge adds no false gradient
    const rr2=Math.max(2,Math.round((FP.soft+4)*W/1024)),den=fpBlur(w,W,H,rr2);for(let k=0;k<3;k++){const num=new Float32Array(n);for(let i=0;i<n;i++)num[i]=h[i*3+k]*w[i];const nb=fpBlur(num,W,H,rr2);for(let i=0;i<n;i++)if(w[i]===0&&wd[i]>0&&den[i]>1e-4)h[i*3+k]=nb[i]/den[i]}
    const wg=new Float32Array(n);for(let i=0;i<n;i++)wg[i]=wd[i]*(1-eyeK[i]);
    const dd=fpPoisson(h,wd,okm,W,H,wg);
    for(let i=0;i<n;i++){const a=wd[i];mask[i]=a*(1-eyeK[i]);for(let k=0;k<3;k++)out[i*4+k]=a>0?bS[i*3+k]+dd[i*3+k]:bS[i*3+k];out[i*4+3]=base[i*4+3]}}
  else for(let i=0;i<n;i++){const a=Math.min(1,ws[i]*FP.op)*(1-eyeK[i]);mask[i]=a;for(let k=0;k<3;k++)out[i*4+k]=bS[i*3+k]*(1-a)+col[i*3+k]*a;out[i*4+3]=base[i*4+3]}
  st.mask=mask;st.maskW=W;st.maskH=H;return out}
/* where the head's own face is: render it front-on with its texture, find the 68 points, read the texture position under each */
const FPV={canvas:null,viewer:null};
async function fpHeadMarks(pid){if(!window.UI||!UI.face)return null;const ms=await faceMeshes({id:pid});const heads=ms.filter(m=>m.head);if(!heads.length)return null;
  const R=512;if(!FPV.canvas){FPV.canvas=document.createElement('canvas');FPV.canvas.style.cssText=`width:${R}px;height:${R}px;position:fixed;left:-${R*3}px;top:0;pointer-events:none`;document.body.appendChild(FPV.canvas);FPV.viewer=Player3D.create(FPV.canvas)}
  const v=FPV.viewer;if(!v.ok)return null;let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const m of heads)for(let i=0;i<m.pos.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],m.pos[i+k]);mx[k]=Math.max(mx[k],m.pos[i+k])}
  const Hh=mx[1]-mn[1],cx=(mn[0]+mx[0])/2,cy=mn[1]+Hh*.6,viewH=Hh*.62,fov=18*Math.PI/180,D=viewH/2/Math.tan(fov/2);
  v.set(ms.map(m=>({...m,flat:true,uvpass:!!m.head})));v.st.noFloor=true;v.st.lit=0;v.st.bg=[.55,.55,.55];v.st.cam={eye:[cx,cy,mx[2]+D],fwd:[0,0,-1],fov,near:D*.3,far:D*3};
  const url=v.shot(),im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);
  const det=await UI.face.detect(c);if(!det)return null;const uv=v.uvShot();
  const at=(x,y)=>{for(let r=0;r<=10;r++)for(let a=0;a<(r?8*r:1);a++){const t=a/(r?8*r:1)*Math.PI*2,q=uv.at(x+Math.cos(t)*r,y+Math.sin(t)*r);if(q)return q}return null};
  return {pts:det.pts,score:det.score,uv:det.pts.map(q=>at(q[0],q[1])),render:c}}
/* The head's normal map carries the old face's fine detail (wrinkles, stubble, pores) as bumps. Where the photo went on, swap that fine detail
   for detail taken from the new face, keeping the broad shapes (nose, eyes, lips, ears) that match the mesh. Works in the standard blue view. */
function fpNormal(nm,Wn,Hn,col,Wc,Hc,mask,amt){const n=Wn*Hn,nx=new Float32Array(n),ny=new Float32Array(n),h=new Float32Array(n),m=new Float32Array(n);
  for(let y=0;y<Hn;y++)for(let x=0;x<Wn;x++){const i=y*Wn+x,j=(Math.min(Hc-1,Math.floor((y+.5)*Hc/Hn))*Wc+Math.min(Wc-1,Math.floor((x+.5)*Wc/Wn)));
    nx[i]=nm[i*4]/127.5-1;ny[i]=nm[i*4+1]/127.5-1;m[i]=mask[j]*amt;h[i]=.3*col[j*4]+.59*col[j*4+1]+.11*col[j*4+2]}
  const r=Math.max(1,Math.round(2*Wn/512)),lx=fpBlur(nx,Wn,Hn,r),ly=fpBlur(ny,Wn,Hn,r),hb=fpBlur(h,Wn,Hn,r);
  // which way is +Y? a real normal map is curl-free, so d(nx)/dy matches d(ny)/dx when +Y points down the picture and is opposite when it points up
  let c=0;for(let y=1;y<Hn-1;y++)for(let x=1;x<Wn-1;x++){const i=y*Wn+x;c+=(lx[i+Wn]-lx[i-Wn])*(ly[i+1]-ly[i-1])}const yDown=c>=0;
  const gx=new Float32Array(n),gy=new Float32Array(n);let so=0,sd=0,k=0;
  for(let y=1;y<Hn-1;y++)for(let x=1;x<Wn-1;x++){const i=y*Wn+x;const hp=q=>h[q]-hb[q];gx[i]=-(hp(i+1)-hp(i-1))/2;gy[i]=(yDown?-1:1)*(hp(i+Wn)-hp(i-Wn))/2;
    if(m[i]>.5*amt&&amt>0){const ox=nx[i]-lx[i],oy=ny[i]-ly[i];so+=ox*ox+oy*oy;sd+=gx[i]*gx[i]+gy[i]*gy[i];k++}}
  const sc=k>50&&sd>0?Math.min(.05,.8*Math.sqrt(so/sd)):.006,out=new Uint8ClampedArray(n*4);
  for(let i=0;i<n;i++){let x=nx[i],y=ny[i];const w=m[i];if(w>0){x=x*(1-w)+(lx[i]+gx[i]*sc)*w;y=y*(1-w)+(ly[i]+gy[i]*sc)*w;const l=x*x+y*y;if(l>.96){const f=Math.sqrt(.96/l);x*=f;y*=f}}
    out[i*4]=Math.round((x*.5+.5)*255);out[i*4+1]=Math.round((y*.5+.5)*255);out[i*4+2]=Math.round((Math.sqrt(Math.max(0,1-x*x-y*y))*.5+.5)*255);out[i*4+3]=255}
  return {px:out,yDown,sc}}
async function facePhotoOpen(p){if(!mvHas())return toast('The 3D files (models/players) are needed for Face from photo');
  const texP=`heads/head${hx(p.id)}.tex`,bigP=`heads/head${hx(p.id)}.big`;
  if(!(S.heads.has(p.id)&&FS.has(texP)&&FS.has(bigP))){const el=document.createElement('div');el.className='modal';el.innerHTML=`<div class="card"><h3 style="margin-top:0">Start from another player’s head</h3>
      <p class="note">${esc(pName(p))} uses a generic head, which is shared by many players, so his own face needs head files of his own. Pick a player with a similar face shape and skin tone; his head is copied to ${esc(pName(p))} (head${hx(p.id)}.big/.tex) and the photo goes on top.</p>
      ${datalist()}<div class="row"><input id="fpSrc" list="plist" placeholder="Search players…" style="flex:1"><button id="fpGo" class="pri">Copy and continue</button><button id="fpNo" class="ghost">Cancel</button></div></div>`;document.body.appendChild(el);
    el.querySelector('#fpNo').onclick=()=>el.remove();el.querySelector('#fpGo').onclick=async()=>{const sid=idFrom(el.querySelector('#fpSrc').value);if(sid==null||!S.heads.has(sid))return toast('Pick a player who has his own face');
      try{toast(await copyFace(sid,p.id),5000);el.remove();renderPlayers();setTimeout(()=>facePhotoOpen(getP(p.id)),300)}catch(e){toast('<b>Could not copy:</b> '+esc(e.message),7000)}};return}
  const a=await archiveFor(texP),ci=Math.max(0,a.t.ents.findIndex(e=>/_cm/.test(e.name))),baseTex=await fullEntry(a,ci),model=await mvHead(p.id),sh=model.shapes['basehead_LOD1Shape'];
  if(!sh)return toast('This head model has no basehead shape');const dr=sh.draws.find(x=>x.mat===1)||sh.draws[0],g=drawMesh(model,'basehead_LOD1Shape',dr,null,null,8,null);
  const st={g,ras:{},tex:FP_LM.map(l=>[l[1],l[2]]),pts:null,photo:null,capY:0,chinY:0,last:null,
    baseAt:(W,H)=>{const k='b'+W;if(st[k])return st[k];return st[k]=W===baseTex.w&&H===baseTex.h?baseTex.px:pxResize(baseTex.px,baseTex.w,baseTex.h,W,H)}};
  const el=document.createElement('div');el.className='fpick';document.body.appendChild(el);
  el.innerHTML=`<div class="box fpbox"><div class="hd"><b>Face from photo · ${esc(pName(p))}</b><span class="tag">1 load a photo · 2 his face is found automatically (fine-tune the dots if you like) · 3 apply</span><span class="grow"></span><button id="fpX" class="ghost">Close</button></div>
    <div class="fpbody"><div class="fpcol"><div class="spread"><b>Photo</b><button id="fpLoad" class="pri">Load photo…</button></div><div class="fpstage checker" id="fpPh"><canvas></canvas><div class="fpdrop">Load a front-facing photo (or drop one here)</div><div class="fphint" id="fpHint"></div></div>
        <div class="row"><button id="fpZoom" class="ghost">Zoom to face</button><button id="fpFit" class="ghost">Whole photo</button><button id="fpPFind" class="ghost" title="Find his face in the photo again (undoes your dot changes on this side)">Find again</button><button id="fpEyes" class="ghost" title="If his face wasn’t found: click his two eyes instead">Place by eyes</button><span class="tag">scroll to zoom · drag an empty spot to move</span></div>
        <div id="fpQ" class="fpq"></div>
        <p class="note">His face is found automatically (68 points). Drag a coloured dot to move a feature (nearby points follow), or zoom in and drag any small point on its own. Anything above the red line (cap brim) and below the blue line (chin) is left alone.</p></div>
      <div class="fpcol"><div class="spread"><b>His head <span class="tag" id="fpHeadS">finding the face…</span></b><button id="fpRes" class="ghost">Find again</button></div><div class="fpstage" id="fpTx"><canvas></canvas></div>
        <div class="row"><button id="fpTZoom" class="ghost">Zoom to face</button><button id="fpTFit" class="ghost">Whole texture</button><span class="tag">scroll to zoom · drag an empty spot to move · double-click to fit</span></div>
        <ol class="fplm">${FP_LM.map((l,i)=>`<li><i style="background:${FP_COL[i]}"></i>${l[0]}</li>`).join('')}</ol></div>
      <div class="fpcol fpright"><div class="spread"><b>Preview</b><button id="fpCap" class="ghost" title="The game’s cap covers the top of his head; the old head’s texture is painted dark under it">Cap: on</button></div><div class="fp3d" id="fp3d"></div>
        <div class="seg fppre">${[['natural','Natural'],['photo','Photo-accurate'],['game','Game-like']].map(([k,l])=>`<button data-pre="${k}">${l}</button>`).join('')}</div>
        <p class="tag" id="fpPreN"></p>
        <details class="fpadv"><summary>Advanced</summary>
        <label class="chk"><input type="checkbox" data-fpb="seam"> Seamless blend <span class="tag">(matches skin to his ears and neck)</span></label>
        <label class="chk"><input type="checkbox" data-fpb="eyes"> Use the photo’s eyes <span class="tag">(off keeps the head’s own eyelids, which fit the game’s eyeballs)</span></label>
        ${[['op','Photo strength',0,1,.05],['tone','Skin tone: photo ↔ head',0,1,.05],['light','Even out lighting',0,1,.05],['detail','Photo detail',0,1,.05],['soft','Edge softness',0,30,1],['fade','Fade toward the sides',0,1,.05],['nm','Update bump map',0,1,.05]].map(([k,l,a2,b,s])=>`<label class="f slider"><span>${l}</span><div class="sl"><input type="range" data-fp="${k}" min="${a2}" max="${b}" step="${s}" value="${FP[k]}"><output>${FP[k]}</output></div></label>`).join('')}
        <p class="tag" style="margin:-4px 0 0">Bump map: swaps the old face’s wrinkles and stubble in the head’s normal map for detail from the photo (0 leaves it alone).</p></details>
        <p class="tag" id="fpS">Load a photo to start.</p><div class="btns g2"><button id="fpApply" class="pri" disabled>Apply to his face</button><button id="fpPng" class="ghost" disabled>Export PNG</button></div>
        <p class="note">Works best with a straight-on, evenly lit photo. The head shape stays as it is; ears, hair and neck come from the current texture. Touch up afterwards with Edit in Textures &amp; faces.</p></div></div></div>`;
  const close=()=>{el.remove()};el.querySelector('#fpX').onclick=close;
  // stages: photo (left) and texture (right) with draggable dots
  /* a moved big dot drags the nearby small points with it (falls off with distance) */
  const onMoved=(hid,i,from,to)=>{const dx=to[0]-from[0],dy=to[1]-from[1];if(!dx&&!dy)return;
    if(hid==='fpPh'&&st.p68){const d=Math.hypot(st.p68[45][0]-st.p68[36][0],st.p68[45][1]-st.p68[36][1]),sg=d*.22;st.p68=st.p68.map((q,k)=>{if(k===FP_IDX8[i])return [to[0],to[1]];const g=Math.exp(-((q[0]-from[0])**2+(q[1]-from[1])**2)/(2*sg*sg));return [q[0]+dx*g,q[1]+dy*g]})}
    if(hid==='fpTx'&&st.h68&&st.h68.uv){const u0=from[0]/baseTex.w,v0=from[1]/baseTex.h,du=dx/baseTex.w,dv=dy/baseTex.h,sg=.035;st.h68.uv=st.h68.uv.map((t,k)=>{if(!t)return t;const g=k===FP_IDX8[i]?1:Math.exp(-((t[0]-u0)**2+(t[1]-v0)**2)/(2*sg*sg));return [t[0]+du*g,t[1]+dv*g]})}};
  const mkStage=(host,getImg,getPts,lines,zoomable)=>{const cv=host.querySelector('canvas'),ctx=cv.getContext('2d');let drag=null,fit=1;const V={z:1,cx:0,cy:0};
    const S=()=>fit*V.z,toC=(x,y)=>[(x-V.cx)*S()+cv.width/2,(y-V.cy)*S()+cv.height/2],toI=(px,py)=>[(px-cv.width/2)/S()+V.cx,(py-cv.height/2)/S()+V.cy];
    const draw=()=>{const im=getImg();if(!im){cv.width=1;cv.height=1;return}const box=host.clientWidth;fit=box/im.w;cv.width=Math.round(box);cv.height=Math.round(im.h*fit);host.style.height=cv.height+'px';
      if(V.z===1||!zoomable){V.cx=im.w/2;V.cy=im.h/2}ctx.fillStyle='#1e2421';ctx.fillRect(0,0,cv.width,cv.height);const [x0,y0]=toC(0,0);ctx.imageSmoothingQuality='high';ctx.drawImage(im.c,x0,y0,im.w*S(),im.h*S());
      if(lines){ctx.lineWidth=2;for(const [k,c] of [['capY','#e5484d'],['chinY','#0090ff']]){const y=toC(0,st[k])[1];ctx.strokeStyle=c;ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(cv.width,y);ctx.stroke()}ctx.setLineDash([])}
      const small=smallPts();if(small){const r=Math.min(4,1.6+V.z*.35);small.forEach((q,k)=>{if(!q)return;const [x,y]=toC(q[0],q[1]);ctx.fillStyle=k===hov||(drag&&drag.si===k)?'#ef7f5a':'#ffffffc8';ctx.beginPath();ctx.arc(x,y,k===hov?r+1.5:r,0,7);ctx.fill();if(V.z>1.6||k===hov){ctx.strokeStyle='#0008';ctx.lineWidth=1;ctx.stroke()}});
        if(hov!=null&&small[hov]){const [x,y]=toC(small[hov][0],small[hov][1]),lab=FP_PART(hov);ctx.font='bold 11px sans-serif';const tw=ctx.measureText(lab).width;ctx.fillStyle='#0b1825e6';ctx.fillRect(x+8,y-20,tw+10,17);ctx.fillStyle='#fff';ctx.textAlign='left';ctx.fillText(lab,x+13,y-8)}}
      getPts().forEach((q,i)=>{const [x,y]=toC(q[0],q[1]);ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fillStyle=FP_COL[i];ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.fillText(i+1,x,y+3)});
      if(st.eyes&&host.id==='fpPh'){st.eyes.forEach(q=>{const [x,y]=toC(q[0],q[1]);ctx.strokeStyle='#ffc53d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,9,0,7);ctx.stroke()})}};
    const pos=e=>{const r=cv.getBoundingClientRect();return toI(e.clientX-r.left,e.clientY-r.top)};
    const isPh=host.id==='fpPh';let hov=null;
    function smallPts(){const im=getImg();if(!im)return null;return isPh?st.p68:(st.h68&&st.h68.uv?st.h68.uv.map(t=>t&&[t[0]*im.w,t[1]*im.h]):null)}
    const setSmall=(k,x,y)=>{const im=getImg(),j=FP_IDX8.indexOf(k);if(isPh){st.p68[k]=[x,y];if(j>=0&&st.pts)st.pts[j]=[x,y]}else{st.h68.uv[k]=[x/im.w,y/im.h];if(j>=0)st.tex[j]=[x*1024/im.w,y*1024/im.h]}};
    const nearSmall=(x,y)=>{const L=smallPts();if(!L)return null;let b=null,bd=7/S();L.forEach((q,k)=>{if(!q)return;const d2=Math.hypot(q[0]-x,q[1]-y);if(d2<bd){bd=d2;b=k}});return b};
    cv.onpointerleave=()=>{if(hov!=null&&!drag){hov=null;draw()}};
    cv.onpointerdown=e=>{if(!getImg())return;const [x,y]=pos(e);
      if(st.eyes&&host.id==='fpPh'){st.eyes.push([x,y]);if(st.eyes.length===2){const E=st.eyes;st.eyes=null;eyeHint();placeByEyes(E[0],E[1])}else{eyeHint();draw()}return}
      const P=getPts();let best=-1,bd=14/S();P.forEach((q,i)=>{const d2=Math.hypot(q[0]-x,q[1]-y);if(d2<bd){bd=d2;best=i}});
      const sk=best<0?nearSmall(x,y):null;
      if(best>=0)drag={i:best,from:P[best].slice()};else if(sk!=null)drag={si:sk};else if(lines&&['capY','chinY'].some(k=>Math.abs(st[k]-y)<8/S()))drag={line:['capY','chinY'].find(k=>Math.abs(st[k]-y)<8/S())};else if(zoomable&&V.z>1)drag={pan:[e.clientX,e.clientY,V.cx,V.cy]};
      if(drag)cv.setPointerCapture(e.pointerId)};
    cv.onpointermove=e=>{const [x,y]=pos(e);if(!drag){const P=getPts(),bigHit=P.some(q=>Math.hypot(q[0]-x,q[1]-y)<14/S()),h=bigHit?null:nearSmall(x,y);if(h!==hov){hov=h;draw()}
        cv.style.cursor=st.eyes&&host.id==='fpPh'?'crosshair':bigHit||h!=null?'grab':lines&&['capY','chinY'].some(k=>Math.abs(st[k]-y)<8/S())?'ns-resize':zoomable&&V.z>1?'move':'default';return}
      if(drag.pan){V.cx=drag.pan[2]-(e.clientX-drag.pan[0])/S();V.cy=drag.pan[3]-(e.clientY-drag.pan[1])/S()}else if(drag.line)st[drag.line]=y;else if(drag.si!=null)setSmall(drag.si,x,y);else{const P=getPts();P[drag.i]=[x,y]}draw()};
    cv.onpointerup=()=>{if(drag){const was=drag;drag=null;if(was.i!=null&&onMoved){const P=getPts();onMoved(host.id,was.i,was.from,P[was.i])}if(!was.pan)update()}};
    if(zoomable){cv.addEventListener('wheel',e=>{if(!getImg())return;e.preventDefault();const r=cv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,[ix,iy]=toI(mx,my);
        V.z=Math.max(1,Math.min(12,V.z*(e.deltaY>0?1/1.15:1.15)));if(V.z===1){draw();return}V.cx=ix-(mx-cv.width/2)/S();V.cy=iy-(my-cv.height/2)/S();draw()},{passive:false});
      cv.ondblclick=()=>{V.z=1;draw()}}
    const focus=(pts,margin=.9)=>{const im=getImg();if(!im||!pts.length)return;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of pts){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
      const w=(x1-x0)*(1+2*margin),h=(y1-y0)*(1+margin*1.4);V.z=Math.max(1,Math.min(12,Math.min(im.w/w,im.h/h)));V.cx=(x0+x1)/2;V.cy=(y0+y1)/2;draw()};
    return {draw,focus,V,toC,small:smallPts}};
  const texImg={w:baseTex.w,h:baseTex.h,c:(()=>{const c=document.createElement('canvas');drawTo(c,baseTex.px,baseTex.w,baseTex.h);return c})()};
  /* place every dot (and the two lines) from the two eye centres: template geometry scaled and rotated to the photo */
  /* typical face layout in a photo, in units of the outer-eye-corner distance, from the eye midpoint (x right, y down) */
  const FP_PHOTO=[[-.5,0],[-.18,0],[.18,0],[.5,0],[0,.41],[-.31,.67],[.31,.67],[0,1.19]];
  const placeByEyes=(eR,eL)=>{const dx=eL[0]-eR[0],dy=eL[1]-eR[1],d=Math.hypot(dx,dy)/.68,c=dx/Math.hypot(dx,dy),sn=dy/Math.hypot(dx,dy),mx=(eR[0]+eL[0])/2,my=(eR[1]+eL[1])/2;
    const T=(u,v)=>[mx+(u*c-v*sn)*d,my+(u*sn+v*c)*d],im=st.photo,cl=q=>[Math.max(0,Math.min(im.w-1,q[0])),Math.max(0,Math.min(im.h-1,q[1]))];
    st.p68=null;st.capCurve=null;st.pts=FP_PHOTO.map(q=>cl(T(q[0],q[1])));st.capY=Math.max(0,T(0,-.35)[1]);st.chinY=Math.min(im.h-1,T(0,1.29)[1]);
    redraw();S1.focus([...st.pts,[st.pts[0][0],st.capY],[st.pts[7][0],st.chinY]],.35);update()};
  const eyeHint=()=>{const h=el.querySelector('#fpHint');if(!h)return;h.style.display=st.eyes?'block':'none';h.textContent=st.eyes?(st.eyes.length?'Now click the centre of his LEFT eye (on your right).':'Click the centre of his RIGHT eye (on your left).'):''};
  const S1=mkStage(el.querySelector('#fpPh'),()=>st.photo,()=>st.pts||[],true,true);
  // texture dots live in 1024-texel space; the stage edits pixel positions, so translate both ways
  const texView={get:()=>{const P=st.tex.map(t=>[t[0]*baseTex.w/1024,t[1]*baseTex.h/1024]);return new Proxy(P,{set:(o,k,v)=>{o[k]=v;if(!isNaN(+k))st.tex[+k]=[v[0]*1024/baseTex.w,v[1]*1024/baseTex.h];return true}})}};
  const S2b=mkStage(el.querySelector('#fpTx'),()=>texImg,texView.get,false,true);
  // 3D preview
  const v3={canvas:document.createElement('canvas')};v3.canvas.className='mvcanvas';v3.viewer=Player3D.create(v3.canvas);el.querySelector('#fp3d').appendChild(v3.canvas);
  let meshes=null;try{meshes=await faceMeshes({id:p.id},[['cap','baseball_cap_LOD1',{plain:true,color:[.16,.18,.22],cap:true}]])}catch(_){try{meshes=await faceMeshes({id:p.id})}catch(_){}}
  st.capOn=true;
  const show3d=px=>{if(!meshes||!v3.viewer.ok)return;const tx={px,w:st.lastW,h:st.lastH,id:'fp'+Date.now()};const ms=meshes.map(m=>m.tex&&m.tex===baseTex||m.tex&&m.tex.px===baseTex.px?{...m,tex:tx}:m);
    const first=!v3.inited;v3.viewer.set(ms.filter(m=>st.capOn||!m.cap).map(m=>({...m,flat:!m.cap,push:m.cap?.12:0})),{keepView:!first});v3.viewer.st.noFloor=true;v3.viewer.st.lit=0;v3.viewer.st.bg=[.12,.14,.13];if(first){v3.inited=true;const c=v3.viewer.st.center;v3.viewer.view({yaw:0,pitch:0,dist:.62,focus:[c[0],c[1]+v3.viewer.st.size*.06,c[2]]})}};
  show3d(baseTex.px);st.lastW=baseTex.w;st.lastH=baseTex.h;show3d(baseTex.px);
  let tmr=0;const update=()=>{clearTimeout(tmr);tmr=setTimeout(()=>{if(!st.photo)return;const s=el.querySelector('#fpS');try{const W=512,H=Math.round(512*baseTex.h/baseTex.w),out=fpCompute(st,W,H);st.lastW=W;st.lastH=H;st.lastOut=out;show3d(out);s.textContent='Preview at half size; Apply uses full size.';el.querySelector('#fpApply').disabled=false;el.querySelector('#fpPng').disabled=false}catch(e){s.innerHTML='<span class="bad">'+esc(e.message)+'</span>'}},120)};
  const redraw=()=>{S1.draw();S2b.draw()};window.__fp={st,FP,fpCompute,S1,S2b,update:()=>{redraw();update()}};
  /* 2.2: photo landmarks found automatically; the old "click his eyes" stays as the fallback */
  const quality=(p68,det)=>{const q=[],d=Math.hypot(p68[45][0]-p68[36][0],p68[45][1]-p68[36][1]),mid=[(p68[36][0]+p68[45][0])/2,(p68[36][1]+p68[45][1])/2],yaw=(p68[30][0]-mid[0])/d,roll=Math.atan2(p68[45][1]-p68[36][1],p68[45][0]-p68[36][0])*180/Math.PI;
    if(d<55)q.push(['warn',`His face is small in this photo (${Math.round(d)} px between the eyes). A closer or larger photo gives a sharper face.`]);
    if(Math.abs(yaw)>.12)q.push(['warn',`He’s turned to his ${yaw>0?'left':'right'}. A straight-on photo fits best; the far side of his face will be stretched.`]);
    if(Math.abs(roll)>10)q.push(['ok',`His head is tilted ${Math.round(Math.abs(roll))}°; that’s corrected automatically.`]);
    if(det.score<.6)q.push(['warn','The face was hard to find. Check that the dots sit on his eyes, nose, mouth and chin.']);
    if(!q.length)q.push(['ok','Good photo: straight on and large enough.']);return q};
  const showQ=q=>{el.querySelector('#fpQ').innerHTML=q.map(([k,t])=>`<div class="${k}">${k==='ok'?icon('check',14):icon('warn',14)}<span>${esc(t)}</span></div>`).join('')};
  const setPhoto=async file=>{st.photoFile=file;try{const bmp=await createImageBitmap(file),c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height;const g2=c.getContext('2d');g2.drawImage(bmp,0,0);
      st.photo={w:c.width,h:c.height,c,px:g2.getImageData(0,0,c.width,c.height).data};st.pts=null;st.p68=null;st.eyes=null;S1.V.z=1;el.querySelector('.fpdrop').style.display='none';eyeHint();
      const s=el.querySelector('#fpS');s.innerHTML='<span class="spin"></span> Finding his face…';redraw();
      let det=null;try{det=window.UI&&UI.face?await UI.face.detect(c):null}catch(e){console.warn(e)}
      if(!det){showQ([['warn','His face wasn’t found automatically. Click the centre of each eye and the dots are placed from those.']]);st.eyes=[];eyeHint();s.textContent='';redraw();return}
      st.p68=det.pts;st.pts=FP_IDX8.map(k=>det.pts[k].slice());const d=Math.hypot(det.pts[45][0]-det.pts[36][0],det.pts[45][1]-det.pts[36][1]);
      const cap=fpFindCap(st.photo,det.pts);st.capY=cap.y;st.capFound=cap.found;st.capCurve=fpCapCurve(st.photo,det.pts);st.chinY=Math.min(c.height-1,det.pts[8][1]+d*.15);
      const q=quality(det.pts,det);q.push(['ok',cap.found?'Cap brim found: the red line sits just below it, so the brim and its shadow stay out.':'No cap brim found: his forehead is included. Drag the red line down if something above the brows shouldn’t come along.']);showQ(q);redraw();S1.focus([...st.pts,[st.pts[0][0],st.capY],[st.pts[7][0],st.chinY]],.35);update()}catch(e){toast('Could not read that image')}};
  const findHead=async()=>{const hs=el.querySelector('#fpHeadS');hs.textContent='finding the face…';try{const h=await fpHeadMarks(p.id);
      if(h&&h.uv.filter(Boolean).length>=40){st.h68=h;st.tex=FP_IDX8.map((k,i)=>h.uv[k]?[h.uv[k][0]*1024,h.uv[k][1]*1024]:[FP_LM[i][1],FP_LM[i][2]]);hs.textContent='face found automatically'}
      else{st.h68=null;st.tex=FP_LM.map(l=>[l[1],l[2]]);hs.textContent='not found: drag the dots onto his features'}}catch(e){console.warn(e);st.h68=null;hs.textContent='not found: drag the dots onto his features'}redraw();update()};
  /* presets, remembered per player */
  const PK='b2e.fp.'+p.id,saveFP=()=>{try{localStorage.setItem(PK,JSON.stringify({pre:st.pre,FP}))}catch(_){}};
  const syncCtl=()=>{el.querySelectorAll('[data-fp]').forEach(sl=>{sl.value=FP[sl.dataset.fp];sl.nextElementSibling.textContent=FP[sl.dataset.fp]});el.querySelectorAll('[data-fpb]').forEach(c=>c.checked=!!FP[c.dataset.fpb]);
    el.querySelectorAll('[data-pre]').forEach(b=>b.classList.toggle('on',b.dataset.pre===st.pre));
    el.querySelector('#fpPreN').textContent={natural:'Blends the photo into his head: skin matched to his ears and neck, the game’s own eyes.',photo:'Keeps the photo’s colours and eyes as they are; edges are softened only.',game:'Flatter light and softer detail, closer to how the game’s own faces look.',custom:'Custom settings (see Advanced).'}[st.pre]||''};
  const usePreset=k=>{st.pre=k;Object.assign(FP,FP_PRESETS[k]);syncCtl();saveFP();update()};
  try{const sv=JSON.parse(localStorage.getItem(PK)||'null');if(sv&&sv.FP){Object.assign(FP,sv.FP);st.pre=sv.pre||'custom'}else{st.pre='natural';Object.assign(FP,FP_PRESETS.natural)}}catch(_){st.pre='natural';Object.assign(FP,FP_PRESETS.natural)}
  el.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>usePreset(b.dataset.pre));
  el.querySelectorAll('[data-fpb]').forEach(cb=>cb.onchange=()=>{FP[cb.dataset.fpb]=cb.checked?1:0;st.pre='custom';syncCtl();saveFP();update()});
  syncCtl();findHead();
  el.querySelector('#fpLoad').onclick=async()=>{const f=await pickImage();if(f)setPhoto(f)};
  el.querySelector('#fpPFind').onclick=()=>{if(st.photoFile)setPhoto(st.photoFile)};
  const ph=el.querySelector('#fpPh');ph.ondragover=e=>{e.preventDefault()};ph.ondrop=e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)setPhoto(f)};
  el.querySelector('#fpRes').onclick=()=>findHead();
  el.querySelector('#fpTZoom').onclick=()=>{const im=texImg,L=st.h68&&st.h68.uv?st.h68.uv.filter(Boolean).map(t=>[t[0]*im.w,t[1]*im.h]):texView.get().slice();S2b.focus(L,.25)};el.querySelector('#fpTFit').onclick=()=>{S2b.V.z=1;S2b.draw()};
  el.querySelector('#fpCap').onclick=e=>{st.capOn=!st.capOn;e.target.textContent='Cap: '+(st.capOn?'on':'off');show3d(st.lastOut||baseTex.px)};
  el.querySelector('#fpEyes').onclick=()=>{if(!st.photo)return;st.eyes=[];S1.V.z=1;eyeHint();redraw()};
  el.querySelector('#fpZoom').onclick=()=>{if(st.pts)S1.focus([...st.pts,[st.pts[0][0],st.capY],[st.pts[7][0],st.chinY]],.35)};el.querySelector('#fpFit').onclick=()=>{S1.V.z=1;redraw()};
  el.querySelectorAll('[data-fp]').forEach(sl=>{const o=sl.nextElementSibling;sl.oninput=()=>{FP[sl.dataset.fp]=+sl.value;o.textContent=sl.value;st.pre='custom';syncCtl();saveFP();update()}});
  el.querySelector('#fpApply').onclick=async()=>{const s=el.querySelector('#fpS');s.innerHTML='<span class="spin"></span> Building the full-size texture…';await new Promise(r=>setTimeout(r,30));
    try{const out=fpCompute(st,baseTex.w,baseTex.h);await setEntryPixels(a,ci,out);let nmDone='';
      const ni=a.t.ents.findIndex(e=>/_nm/i.test(e.name));if(FP.nm>0&&ni>=0){const d=await fullEntry(a,ni);if(d&&d.kind==='tex'){const kind=nmKind(a.t.ents[ni].name,d.inf,d.px)||'rgb',r=fpNormal(nmToView(d.px,kind),d.w,d.h,out,baseTex.w,baseTex.h,st.mask,FP.nm);await setEntryPixels(a,ni,nmFromView(r.px,kind));nmDone=' and his bump map';window.__fpnm=r}}
      renderTop();toast('Face'+nmDone+' applied. Save all to write '+esc(texP.split('/').pop())+'.');close();if(S.tab==='players')renderPlayers();else if(S.tab==='textures')renderTextures()}catch(e){s.innerHTML='<span class="bad">'+esc(e.message)+'</span>'}};
  el.querySelector('#fpPng').onclick=async()=>{try{const out=fpCompute(st,baseTex.w,baseTex.h);download(`head${hx(p.id)}_cm.png`,await pngBytes(out,baseTex.w,baseTex.h))}catch(e){toast(esc(e.message))}};
  new ResizeObserver(redraw).observe(el.querySelector('#fpPh'));redraw()}

/* inline 3D face on Textures & faces: no spin, no lighting, so the texture reads as painted */
const FV={canvas:null,viewer:null,gen:0};
async function faceView(id){const host=$('#fv3d');if(!host)return;const gen=++FV.gen;
  if(!FV.canvas){FV.canvas=document.createElement('canvas');FV.canvas.className='mvcanvas';FV.viewer=Player3D.create(FV.canvas);if(!FV.viewer.ok){host.innerHTML='<p class="note">WebGL is not available.</p>';return}}
  try{const ms=await faceMeshes({id});if(gen!==FV.gen||!$('#fv3d'))return;host.innerHTML='';host.appendChild(FV.canvas);const v=FV.viewer;
    v.set(ms.map(m=>({...m,flat:true})));v.st.spin=false;v.st.lit=0;v.st.noFloor=true;v.st.bg=[.12,.14,.13];
    const c=v.st.center;v.view({yaw:0,pitch:0,dist:.62,focus:[c[0],c[1]+v.st.size*.06,c[2]]});v.st.onReset=()=>v.view({yaw:0,pitch:0,dist:.62,focus:[c[0],c[1]+v.st.size*.06,c[2]]});
    host.insertAdjacentHTML('beforeend','<div class="fvhint">Drag to turn · scroll to zoom · double-click to reset</div>')}
  catch(e){if($('#fv3d'))host.innerHTML=`<p class="note">3D preview unavailable: ${esc(e.message)}</p>`}}
async function open3D(id){
  try{toast('<span class="spin"></span> Loading the 3D head…',15000);const texP=`heads/head${hx(id)}.tex`;
    const a=await archiveFor(texP);if(!a)throw Error(texP+' is not available');
    const i=Math.max(0,a.t.ents.findIndex(e=>/_cm/.test(e.name))),d=await fullEntry(a,i),mesh=await headMesh(id);$('#toast').style.display='none';
    const pl=getP(id);Face3D.open({title:(pl?pName(pl):'head'+hx(id))+' · 3D face',mesh,tex:{px:d.px,w:d.w,h:d.h},edited:a.edited.size>0,
      onEdit:S.tab==='textures'&&S.fsel===texP?null:()=>go('textures',{tgrp:'faces',fsel:texP})})}
  catch(e){toast('<b>3D preview unavailable:</b> '+esc(e.message),7000)}}

/* ======================= players ======================= */
async function copyFace(srcId,dstId){
  const s=hx(srcId),d=hx(dstId),src=`heads/head${s}`,dst=`heads/head${d}`;
  if(!FS.has(src+'.tex')||!FS.has(src+'.big'))throw Error(`head${s}.tex/.big are not ${NATIVE?'in the heads folder':'loaded'}`);
  const arc=S.tex[src+'.tex'],tex=arc&&arc.edited.size?buildTexFile(arc.t):await FS.read(src+'.tex'),big=await FS.read(src+'.big');
  await FS.write(dst+'.big',big);await FS.write(dst+'.tex',tex);
  let msg=`Copied the face of ${esc(pName(getP(srcId))||'head'+s)} to ${esc(pName(getP(dstId))||'head'+d)}.`;
  if(S.ftbl){const num=ext=>{const m=S.ftbl.text.match(new RegExp('data/heads/head'+s+'\\.'+ext+',(\\d+)'));return m?m[1]:null};
    const r=filetblAdd(S.ftbl.text,[`data/heads/head${d}.big,${num('big')||3205}`,`data/heads/head${d}.tex,${num('tex')||le32(tex,4)}`]);
    if(r.added){S.ftbl.text=r.text;await FS.write(S.ftbl.p,new TextEncoder().encode(r.text));S.ftbl.orig=r.text;msg+=` filetbl.txt updated (${r.text.split('\r\n')[0]} entries).`}}
  await FS.flush();await refreshListing();if(!NATIVE){S.heads.add(dstId)}invalidateThumbs(dst+'.tex');delete S.tex[dst+'.tex'];delete S.mesh[dst+'.big'];return msg}


/* ======================= face picker: every own head + the 16 generic faces, with a 3D preview ======================= */
const FTH=new Map();let fthBusy=0;const fthQ=[];
function faceThumbPx(src){const key=src.id!=null?'h'+src.id:'g'+src.tone;if(FTH.has(key))return FTH.get(key);
  const pr=new Promise((res,rej)=>{fthQ.push(async()=>{try{let d=null;
      if(src.id!=null){const p=`heads/head${hx(src.id)}.tex`;const a=S.tex[p];let t;if(a)t=a.t;else{const b=await FS.read(p);t=parseTexFile(b)}const i=Math.max(0,t.ents.findIndex(e=>/_cm/.test(e.name)));d=await decodeEntry(t.ents[i].comp,256)}
      else{const a=await archiveFor('models/players/cp/headtex.tex');const want=`${['african','latin','asian','caucasian'][src.tone>>2]}_tone_${(src.tone&3)+1}_cm.bct`,i=a?a.t.ents.findIndex(e=>e.name.toLowerCase()===want):-1;if(i>=0)d=await decodeEntry(a.t.ents[i].comp,256)}
      res(d&&d.kind==='tex'?d:null)}catch(e){rej(e)}});fthPump()});
  FTH.set(key,pr);pr.catch(()=>FTH.delete(key));return pr}
function fthPump(){while(fthBusy<4&&fthQ.length){const f=fthQ.shift();fthBusy++;f().finally(()=>{fthBusy--;fthPump()})}}
function paintFace(cv,d,crop=[.25,.1,.5,.5]){if(!d||!cv)return;const t=document.createElement('canvas');drawTo(t,d.px,d.w,d.h);const n=Math.max(128,cv.width>1?cv.width:0);cv.width=n;cv.height=n;cv.getContext('2d').drawImage(t,crop[0]*d.w,crop[1]*d.h,crop[2]*d.w,crop[3]*d.h,0,0,n,n)}
const attachXf=(a,hp)=>{const m=new Float64Array(16);m[0]=a[0];m[4]=a[1];m[8]=a[2];m[12]=a[3]+hp[0];m[1]=a[4];m[5]=a[5];m[9]=a[6];m[13]=a[7]+hp[1];m[2]=a[8];m[6]=a[9];m[10]=a[10];m[14]=a[11]+hp[2];m[15]=1;return m};
async function genericFaceTex(t){const a=await archiveFor('models/players/cp/headtex.tex');if(!a)return null;const want=`${['african','latin','asian','caucasian'][t>>2]}_tone_${(t&3)+1}_cm.bct`,i=a.t.ents.findIndex(e=>e.name.toLowerCase()===want);if(i<0)return null;const d=await fullEntry(a,i);return d&&d.kind==='tex'?d:null}
async function faceMeshes(src,extra=[]){const body=await mvItem(MP.bodies,'generic.big'),out=[];let model,mat,tex=null,attach=HEAD_ATTACH;
  if(src.id!=null){model=await mvHead(src.id);mat=1;const a=await archiveFor(`heads/head${hx(src.id)}.tex`);if(a){const i=Math.max(0,a.t.ents.findIndex(e=>/_cm/.test(e.name)));tex=await fullEntry(a,i)}if(Object.keys(model.attach).length)attach=Object.assign({},HEAD_ATTACH,model.attach)}
  else{model=body;mat=47;tex=await genericFaceTex(src.tone)}
  const S0='basehead_LOD1Shape',sh=model.shapes[S0];if(sh)for(const d of sh.draws){if(d.mat!==mat)continue;const m=drawMesh(model,S0,d,null,null,8,null);out.push({pos:m.pos,nrm:m.nrm,uv:m.uv,uv2:null,idx:m.idx,tex:tex&&tex.kind==='tex'?tex:null,color:[.8,.62,.5],head:true})}
  const hp=[body.world[16][12],body.world[16][13],body.world[16][14]],srcs=[await mvSrc(MP.com),await mvSrc(MP.ind)];
  if(FS.has(MP.hats))for(const [f,k,o] of [['leye','leye_LOD1',{mat:1}],['reye','reye_LOD1',{mat:1}],...extra]){try{const m=await mvItem(MP.hats,f+'.big'),a=attach[k];if(!a)continue;const xf=attachXf(a,hp);
      for(const s of Object.keys(m.shapes))for(const d of m.shapes[s].draws){if(o.mat!=null&&d.mat!==o.mat)continue;const g=drawMesh(m,s,d,null,xf,8,null),nm=(m.mats[d.mat]||[]).find(t=>/_cm$/i.test(t)&&!/mask/i.test(t)),tx=nm&&!o.plain?await mvTex(nm,srcs):null;
        out.push({pos:g.pos,nrm:g.nrm,uv:g.uv,uv2:null,idx:g.idx,tex:tx,color:tx?[1,1,1]:(o.color||[.6,.6,.62]),alpha:!!o.alpha,cap:!!o.cap})}}catch(_){}}
  return out}
const PTH=new Map();
function photoThumbPx(id,size=128){const key=id+'|'+size+'|'+S.undo.length;if(PTH.has(key))return PTH.get(key);
  const pr=new Promise((res,rej)=>{fthQ.push(async()=>{try{const a=await photoArc();if(!a)return res(null);const N=photoNaming(a),i=N?N.map.get(id):null;if(i==null)return res(null);
      const d=await decodeEntry(a.t.ents[i].comp,size);res(d&&d.kind==='tex'?d:null)}catch(e){rej(e)}});fthPump()});PTH.set(key,pr);pr.catch(()=>PTH.delete(key));return pr}
function plFacePaint(li){const cv=li.querySelector('canvas.plf');if(!cv)return;
  const id=+li.dataset.id,src=cv.dataset.own==='1'?{id}:FS.has('models/players/cp/headtex.tex')?{tone:+cv.dataset.tone}:null,face=()=>{if(!src){cv.style.visibility='hidden';return}faceThumbPx(src).then(d=>{if(d&&cv.isConnected)paintFace(cv,d)}).catch(()=>{cv.style.visibility='hidden'})};
  if(FS.has(PHOTO_P))photoThumbPx(id).then(d=>{if(!cv.isConnected)return;if(d)paintFace(cv,d,[0,0,1,1]);else face()}).catch(face);else face()}
function plFaces(){const ul=$('#pl');if(!ul||!('IntersectionObserver' in window))return;if(S._plio)S._plio.disconnect();
  const io=S._plio=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;const li=e.target;io.unobserve(li);const cv=li.querySelector('canvas.plf');if(!cv)continue;
    const id=+li.dataset.id,src=cv.dataset.own==='1'?{id}:FS.has('models/players/cp/headtex.tex')?{tone:+cv.dataset.tone}:null,face=()=>{if(!src){cv.style.visibility='hidden';return}faceThumbPx(src).then(d=>{if(d&&cv.isConnected)paintFace(cv,d)}).catch(()=>{cv.style.visibility='hidden'})};
    if(FS.has(PHOTO_P))photoThumbPx(id).then(d=>{if(!cv.isConnected)return;if(d)paintFace(cv,d,[0,0,1,1]);else face()}).catch(face);else face()}},{root:ul,rootMargin:'300px'});
  ul.querySelectorAll('li[data-id]').forEach(li=>io.observe(li))}
function openFacePicker(p){const P=S.f.players,b=P.b,hasOwn=S.heads.has(p.id),cur=b[p.off+0x9e];
  const heads=P.meta.offs.map(o=>readPlayer(b,o)).filter(x=>S.heads.has(x.id)&&x.id!==p.id&&FS.has(`heads/head${hx(x.id)}.tex`)&&FS.has(`heads/head${hx(x.id)}.big`)).sort((x,y)=>pName(x).localeCompare(pName(y)));
  const gen=FS.has('models/players/cp/headtex.tex');
  const el=document.createElement('div');el.className='fpick';
  el.innerHTML=`<div class="box"><div class="hd"><b>Choose a face for ${esc(pName(p))}</b><input id="fpQ" placeholder="Filter by name…" style="flex:1;max-width:320px"><span class="tag">${heads.length} players with their own face${gen?' · 16 generic faces':''}</span><span style="flex:1"></span><button id="fpX" class="ghost">Close</button></div>
    <div class="grid2">${gen?`<h3 style="margin-top:0">Generic faces <span class="tag">(skin &amp; face template, byte 0x9e)</span></h3><div class="tiles">${[...Array(16)].map((_,t)=>`<button class="tile${!hasOwn&&cur===t?' on':''}" data-tone="${t}"><canvas></canvas>${esc(FACE_T[t]||String(t))}</button>`).join('')}</div>`:''}
      <h3>Players’ own faces <span class="tag">(copies the head files)</span></h3><div class="tiles" id="fpHeads">${heads.map(x=>`<button class="tile" data-fid="${x.id}" data-n="${esc(pName(x).toLowerCase())}"><canvas></canvas>${esc(pName(x))}</button>`).join('')||'<p class="note">No other player has a face of his own in the loaded files.</p>'}</div></div>
    <div class="side"><div id="fpPv" class="pv"></div><div id="fpInfo" class="note">Pick a face on the left to see it in 3D.</div><div id="fpAct" class="row" style="gap:6px"></div>
      <p class="tag">${hasOwn?`${esc(pName(p))} has his own head file (<code>heads/head${hx(p.id)}</code>). The game shows that instead of a generic face.`:`${esc(pName(p))} uses a generic face (now: ${esc(FACE_T[cur]||String(cur))}).`}</p></div></div>`;
  document.body.appendChild(el);const close=()=>{io.disconnect();if(pv)pv.dispose();el.remove()};el.querySelector('#fpX').onclick=close;el.onclick=e=>{if(e.target===el)close()};
  const io=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;const t=e.target;io.unobserve(t);const src=t.dataset.tone!=null?{tone:+t.dataset.tone}:{id:+t.dataset.fid};
    faceThumbPx(src).then(d=>paintFace(t.querySelector('canvas'),d)).catch(()=>{})}},{root:el.querySelector('.grid2'),rootMargin:'200px'});
  [...el.querySelectorAll('.tile')].forEach(t=>io.observe(t));
  el.querySelector('#fpQ').oninput=e=>{const q=e.target.value.trim().toLowerCase();[...el.querySelectorAll('#fpHeads .tile')].forEach(t=>t.style.display=!q||t.dataset.n.includes(q)?'':'none')};
  const cv=document.createElement('canvas');cv.className='mvcanvas';el.querySelector('#fpPv').appendChild(cv);const pv=Player3D.create(cv);let pick=null,seq=0;
  const act=el.querySelector('#fpAct'),info=el.querySelector('#fpInfo');
  const choose=async t=>{[...el.querySelectorAll('.tile')].forEach(x=>x.classList.toggle('on',x===t));const src=t.dataset.tone!=null?{tone:+t.dataset.tone}:{id:+t.dataset.fid};pick=src;const my=++seq;
    info.innerHTML='<span class="spin"></span> Loading…';act.innerHTML='';
    try{const ms=await faceMeshes(src);if(my!==seq)return;if(pv.ok){pv.set(ms);pv.view({yaw:.35,pitch:-.05,dist:.9})}
      if(src.id!=null){const o=getP(src.id);info.innerHTML=`<b>${esc(pName(o))}</b>’s face · <code>heads/head${hx(src.id)}</code>`;
        act.innerHTML=`<button class="pri" id="fpUse">${hasOwn?'Replace his face with this one':'Give him this face'}</button><button id="fpEdit">Open in Textures</button>`;
        el.querySelector('#fpUse').onclick=async e=>{const bt=e.target;if(hasOwn&&!bt.dataset.sure){bt.dataset.sure=1;bt.textContent='Click again to overwrite his head files';return}
          try{toast(await copyFace(src.id,p.id),6000);close();MV.sig='';renderPlayers()}catch(err){toast('<b>Could not copy:</b> '+esc(err.message),7000)}};
        el.querySelector('#fpEdit').onclick=()=>{close();go('textures',{tgrp:'faces',fsel:`heads/head${hx(src.id)}.tex`})}}
      else{info.innerHTML=`<b>${esc(FACE_T[src.tone]||'')}</b> · generic face from <code>cp/headtex.tex</code>. It also sets the arms’ skin tone.`;
        act.innerHTML=`<button class="pri" id="fpUse">Use this template</button>`;
        el.querySelector('#fpUse').onclick=()=>{write('players',p.off+0x9e,[src.tone]);toast(hasOwn?`Template set to ${esc(FACE_T[src.tone])}. His own head file still takes priority for the face; the arms use the new tone.`:`Face set to ${esc(FACE_T[src.tone])}.`,6000);close();renderPlayers()}}}
    catch(e){if(my===seq)info.innerHTML='<span class="bad">'+esc(e.message)+'</span>'}};
  [...el.querySelectorAll('.tile')].forEach(t=>t.onclick=()=>choose(t));
  const first=el.querySelector('.tile.on');if(first)choose(first)}

/* ======================= gear pictures: little renders of each choice, under the Look & gear rows ======================= */
const GT={cache:new Map(),viewer:null,cv:null,busy:Promise.resolve()};
function gearShotViewer(){if(GT.viewer)return GT.viewer;const box=document.createElement('div');box.style.cssText='position:fixed;left:-2000px;top:0;width:136px;height:136px;pointer-events:none';
  GT.cv=document.createElement('canvas');GT.cv.style.cssText='width:136px;height:136px';box.appendChild(GT.cv);document.body.appendChild(box);GT.viewer=Player3D.create(GT.cv);return GT.viewer}
function gearShot(key,build,view){if(GT.cache.has(key))return GT.cache.get(key);
  const pr=GT.busy=GT.busy.then(async()=>{const v=gearShotViewer();if(!v.ok)return '';const ms=await build();if(!ms||!ms.length)return '';v.set(ms);v.view(Object.assign({yaw:.6,pitch:-.12,dist:1,focus:null,spin:false},view||{}));return v.shot()}).catch(()=>'');
  GT.cache.set(key,pr);return pr}
const GEAR_PICS={
  0xa7:{vals:[0,1,2,3,4],key:v=>'body'+v,view:{yaw:.5,pitch:-.05},build:async v=>{const m=await mvItem(MP.bodies,(BODIES[v]||'generic')+'.big'),D=poseDeltas(m,'relaxed'),out=[];
      for(const s of ['pants','shirt','basehead','lshoe','rshoe','larm_nohand','rarm_nohand','lhand','rhand','lshort_sleeve','rshort_sleeve']){const sh=m.shapes[s+'_LOD1Shape'];if(!sh)continue;for(const d of sh.draws){if(s==='basehead'&&d.mat!==47)continue;const g=drawMesh(m,s+'_LOD1Shape',d,D,null,8,null);
        out.push({pos:g.pos,nrm:g.nrm,uv:g.uv,uv2:null,idx:g.idx,tex:null,color:/arm|hand|head/.test(s)?[.78,.6,.48]:/shoe/.test(s)?[.15,.15,.17]:[.86,.87,.9]})}}return out}},
  0xc9:{vals:[0,1,2,3,5,7],key:v=>'helm'+v,view:{yaw:.9,pitch:-.1},build:v=>{const h={0:'bhelmet',1:'bhelmet',2:'bnhelmet',3:'bvhelmet',5:'bnhelmet',7:'bdhelmet'}[v]||'bhelmet';return faceMeshes({tone:12},[[h,/vhelmet/.test(h)?'batter_helmet_vent_LOD1':'batter_helmet_LOD1',{color:[.12,.16,.35],plain:true}]])}},
  0xcc:{vals:[0,1,2,3,4,5,6],key:v=>'gl'+v,view:{yaw:.25,pitch:-.05},build:v=>faceMeshes({tone:12},[['glasses'+(v+1),'sunglasses1_LOD1',{alpha:true,color:[.1,.1,.12]}]])},
  0x9e:{vals:[...Array(16).keys()],key:v=>'tone'+v,face:true}};
function fillGearPics(p,P){if(!$('table.gear'))return;
  for(const [o,g] of Object.entries(GEAR_PICS)){const sel=$(`[data-ak="${o}"]`);if(!sel)continue;if(g.face&&!FS.has('models/players/cp/headtex.tex'))continue;if(!g.face&&!FS.has(MP.bodies))continue;
    const td=sel.closest('td'),cur=P.b[p.off+(+o)],box=document.createElement('div');box.className='gtiles';
    box.innerHTML=g.vals.map(v=>`<button class="gtile${v===cur?' on':''}" data-gv="${v}" title="${esc((APF.find(f=>f.o===+o)||{}).e?.[v]||String(v))}">${g.face?'<canvas></canvas>':'<img alt="">'}${v}</button>`).join('');td.appendChild(box);
    [...box.querySelectorAll('.gtile')].forEach(t=>{const v=+t.dataset.gv;t.onclick=()=>{sel.value=String(v);sel.dispatchEvent(new Event('change'))};
      if(g.face)faceThumbPx({tone:v}).then(d=>paintFace(t.querySelector('canvas'),d)).catch(()=>{});
      else gearShot(g.key(v),()=>g.build(v),g.view).then(u=>{const im=t.querySelector('img');if(im&&u)im.src=u})})}}

/* ======================= 3D player model (models/players/*.big) ======================= */
const MP={bodies:'models/players/playerbodies.big',hats:'models/players/hatsandfaceparts.big',skin:'models/players/skinbase.big',ind:'models/players/individual.tex',com:'models/players/common2.tex',team:'models/players/team.tex'};
const BODIES=['big','skinny','stocky','bigfat','generic']; // byte 0xa7, in the game's order: Bruiser, Athletic, Stocky, Stout, Average
const BODY_LABEL={big:'Bruiser',skinny:'Athletic',stocky:'Stocky',bigfat:'Stout',generic:'Average'};
const HEAD_ATTACH={mouthbag_LOD1:[1.0263,0,0,0,0,1.0263,0,-0.0427,0,0,1.0263,0.6385],batter_helmet_LOD1:[1.0663,0,0,0.0549,0,1.0659,0,0.6112,0,0,1.0659,0.3099],batter_helmet_vent_LOD1:[1.0683,0,0,0.0548,0,1.0684,0,0.6214,0,0,1.0684,0.298],baseball_cap_LOD1:[1.0789,0,0,0.0073,0,1.116,0,0.8204,0,0,1.116,0.3196],leye_LOD1:[1.0263,0,0,0.2069,0,1.0263,0,0.4074,0,0,1.0263,0.6459],reye_LOD1:[1.0263,0,0,-0.2075,0,1.0263,0,0.4055,0,0,1.0263,0.6386],sunglasses1_LOD1:[1.0652,0,0,0.0083,0,1.0263,0,0.3567,0,0,1.0263,0.334],catcher_helmet_LOD1:[1.0569,0,0,-0.0023,0,1.0569,0,0.2084,0,0,1.0569,0.2208],catcher_mask_LOD1:[0.8498,0,0,0.0011,0,0.8498,0,0.2953,0,0,0.8515,0.1794]};
const MV={anim:{kind:'',hand:'auto',mirror:false,playing:true,speed:1,t:0,name:'',a:null,r:null,err:'',note:''},anmCache:{},pinned:false,canvas:null,viewer:null,sig:'',gen:0,ov:{mode:'field',pose:'relaxed',body:'auto',helmet:'auto',parts:{}},cache:{cont:{},models:{},wrapped:{},skin:null},status:''};
const mvHas=()=>FS.has(MP.bodies);
async function mvContainer(p){return MV.cache.cont[p]||(MV.cache.cont[p]=FS.read(p).then(b=>readContainer(b)))}
async function mvItem(p,name){const k=p+'|'+name;return MV.cache.models[k]||(MV.cache.models[k]=(async()=>{const c=await mvContainer(p),e=c.get(name);if(!e)throw Error(name+' not found in '+p);return parseModel(await itemRaw(e.data))})())}
async function mvHead(id){const k='head|'+id;return MV.cache.models[k]||(MV.cache.models[k]=(async()=>parseModel(await unwrapBCG(await FS.read(`heads/head${hx(id)}.big`))))())}
/* texture sources: normal containers share the Textures screen's cache (so unsaved edits show); common2.tex is zlib-wrapped */
async function mvSrc(p){if(!FS.has(p))return null;
  const b0=await FS.head(p,8);if(getStr(b0,0,8)==='BCG3ZIPd'){if(!MV.cache.wrapped[p])MV.cache.wrapped[p]=(async()=>{const raw=await unwrapBCG(await FS.read(p)),t=parseTexFile(raw);return {p,t,cache:{},names:new Map(t.ents.map((e,i)=>[e.name.toLowerCase().replace(/\.bct$/,''),i])),get(i){return this.cache[i]||(this.cache[i]=decodeEntry(t.ents[i].comp))}}})();return MV.cache.wrapped[p]}
  const a=await archiveFor(p);if(!a)return null;if(!a._names||a._n!==a.t.ents.length){a._names=new Map(a.t.ents.map((e,i)=>[e.name.toLowerCase().replace(/\.bct$/,''),i]));a._n=a.t.ents.length}
  return {p,t:a.t,names:a._names,get:i=>fullEntry(a,i)}}
const COLW={black:'bl',white:'wt',darkblue:'db',blue:'bu',red:'rd',green:'gr',orange:'or',yellow:'ye',brown:'br',beige:'oa',lightbrown:'br'},ALIAS={batterelbowpad:'belbowpad'};
function mvFuzzy(names,want){const tok=want.replace(/_cm$/,'').split('_').map(t=>ALIAS[t]||t),key=tok.filter(t=>t!=='generic'&&!COLW[t]).sort((a,b)=>b.length-a.length)[0];if(!key)return -1;
  let best=-1,bs=-1e9;for(const [n,i] of names){if(!n.endsWith('_cm'))continue;const nt=n.replace(/_cm$/,'').split('_');if(!nt.includes(key))continue;let sc=10;
    for(const t of tok){if(nt.includes(t))sc+=2;if(COLW[t]&&nt.includes(COLW[t]))sc+=3}if(nt.includes('mlb1'))sc+=1;sc-=Math.abs(nt.length-tok.length)*.5;if(sc>bs){bs=sc;best=i}}
  return best}
async function mvTex(name,srcs){if(!name)return null;const want=name.toLowerCase();
  for(const s of srcs){if(!s)continue;const i=s.names.get(want);if(i!=null){const d=await s.get(i);return d&&d.kind==='tex'?d:null}}
  for(const s of srcs){if(!s)continue;const i=mvFuzzy(s.names,want);if(i>=0){const d=await s.get(i);return d&&d.kind==='tex'?d:null}}
  return null}
/* team fonts: models/players/teamfont/<uniform code>_f.tex — num_cm (1024×128, 10 digits × 64px), numf_cm (512×64, 10 × 32px), chr_cm (512×128, A–Z in 2 rows of 13 × 32×64) */
async function mvFont(uniP){if(!uniP)return null;const fp=uniP.replace(/^models\/players\/([^/]+)\.tex$/i,'models/players/teamfont/$1_f.tex');if(!FS.has(fp))return null;
  const a=await archiveFor(fp);if(!a)return null;const get=async n=>{const i=a.t.ents.findIndex(e=>e.name.toLowerCase()===n);if(i<0)return null;const d=await fullEntry(a,i);return d&&d.kind==='tex'?d:null};
  return {p:fp,num:await get('num_cm.bct'),numf:await get('numf_cm.bct'),chr:await get('chr_cm.bct')}}
const glyphCanvas=t=>{if(t._cv)return t._cv;const c=document.createElement('canvas');c.width=t.w;c.height=t.h;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(t.px),t.w,t.h),0,0);return t._cv=c};
/* compose a decal picture: glyphs side by side, centred, fitted to the decal's aspect ratio (width/height) */
function decalTex(atlas,text,kind,aspect){if(!atlas||!text)return null;const cv=glyphCanvas(atlas),gw=kind==='num'?64:32,gh=kind==='num'?128:64;
  const cells=[...text].map(ch=>{if(kind==='chr'){const k=ch.charCodeAt(0)-65;return k>=0&&k<26?{x:(k%13)*32,y:Math.floor(k/13)*64}:null}const k=ch.charCodeAt(0)-48;return k>=0&&k<10?{x:k*gw,y:0}:null});
  const H=256,W=Math.max(64,Math.min(2048,Math.round(H*aspect/8)*8)),o=document.createElement('canvas');o.width=W;o.height=H;const g=o.getContext('2d');
  const pitch=gw*(kind==='chr'?.86:.9),totalW=pitch*(cells.length-1)+gw;let sc=Math.min((H*.96)/gh,(W*.96)/totalW);const x0=(W-totalW*sc)/2,y0=(H-gh*sc)/2;
  cells.forEach((c,i)=>{if(c)g.drawImage(cv,c.x,c.y,gw,gh,x0+i*pitch*sc,y0,gw*sc,gh*sc)});
  const d=g.getImageData(0,0,W,H);return {kind:'tex',px:d.data,w:W,h:H,clamp:true}}
/* width/height of a decal patch, from its positions and its 0..1 decal UVs */
function decalAspect(m){let best=null;for(let i=0;i<m.idx.length;i+=3){const a=m.idx[i],b=m.idx[i+1],c=m.idx[i+2];const P=k=>[m.pos[k*3],m.pos[k*3+1],m.pos[k*3+2]],U=k=>[m.uv2[k*2],m.uv2[k*2+1]];
    const p0=P(a),p1=P(b),p2=P(c),u0=U(a),u1=U(b),u2=U(c),e1=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],e2=[p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2]],du1=[u1[0]-u0[0],u1[1]-u0[1]],du2=[u2[0]-u0[0],u2[1]-u0[1]],det=du1[0]*du2[1]-du2[0]*du1[1];
    if(Math.abs(det)<1e-6)continue;const T=[0,1,2].map(k=>(e1[k]*du2[1]-e2[k]*du1[1])/det),B=[0,1,2].map(k=>(e2[k]*du1[0]-e1[k]*du2[0])/det),r=Math.hypot(...T)/Math.max(1e-6,Math.hypot(...B));if(isFinite(r)){best=best||[];best.push(r)}}
  if(!best)return 2;best.sort((x,y)=>x-y);return best[best.length>>1]}
async function mvSkin(){if(MV.cache.skin)return MV.cache.skin;if(!FS.has(MP.skin))return null;return MV.cache.skin=(async()=>{const c=readContainer(await FS.read(MP.skin)),e=[...c.values()][0];if(!e)return null;const raw=e.data.slice();if(!isTexRaw(raw))return null;const d=decodeTex(raw);return {kind:'tex',px:d.px,w:d.inf.w,h:d.inf.h}})()}
function avgColor(t,u0,u1,v0,v1){let r=0,g=0,b=0,n=0;const x0=Math.floor(u0*t.w),x1=Math.floor(u1*t.w),y0=Math.floor(v0*t.h),y1=Math.floor(v1*t.h);for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){const i=(y*t.w+x)*4;r+=t.px[i];g+=t.px[i+1];b+=t.px[i+2];n++}return n?[r/n/255,g/n/255,b/n/255]:[.8,.6,.5]}
const SKIN_T=i=>i<8?[[.36,.24,.17],[.42,.28,.2],[.47,.31,.22],[.5,.34,.24],[.55,.38,.27],[.58,.41,.3],[.62,.45,.33],[.66,.48,.36]][i]:i<12?[.86,.7,.55]:[[.93,.76,.64],[.9,.72,.6],[.95,.8,.7],[.88,.7,.58]][i-12];
function playerTeam(id){const R=S.f.rosters;if(!R)return null;for(const o of R.meta.offs){const r=readRoster(R.b,o);if(r.roster.includes(id))return r.team}return null}
function uniformPath(team){const files=S.files.filter(f=>/^models\/players\/[a-z0-9]+_h\.tex$/i.test(f.p));let p=null;
  if(team!=null&&has('uniforms')){const u=S.f.uniforms.meta.offs.map(o=>readRec(S.f.uniforms.b,o,UF)).find(x=>x.team===team&&!x.away);if(u){const c=`models/players/${u.code.toLowerCase()}.tex`;if(FS.has(c))p=c}}
  return {p:p||(files[0]&&files[0].p)||null,exact:!!p}}
/* what the player wears, from his record (best guesses, each can be overridden in the viewer) */
function mvLook(p,opt){const P=S.f.players,b=P.b,o=p.off,g=k=>b[o+k],ov=opt&&opt.ov||MV.ov;
  const mir=!(opt&&opt.still)&&!!(MV.anim&&MV.anim.kind&&MV.anim.mirror),body=ov.body!=='auto'?ov.body:BODIES[g(0xa7)]||'generic',bats=mir?1:g(0x27),throwsL=mir?false:g(0x28)===0,catcher=p.pos===1;
  const hv=g(0xc9),hbase={0:'bhelmet',1:'bhelmet',2:'bnhelmet',3:'bvhelmet',5:'bnhelmet',7:'bdhelmet'}[hv]||'bhelmet';
  let helmet=ov.helmet!=='auto'?ov.helmet:hbase;if(ov.helmet==='auto'&&bats===0)helmet=helmet==='bhelmet'?'lbhelm':helmet==='bvhelmet'?'lbvhelmet':helmet;
  const sl=v=>v===1||v===3?'long':v===2?'short':'none';
  const gl=g(0xce)===1?'glasses'+((g(0xcc)<7?g(0xcc):0)+1):null;
  const auto={pantsock:g(0xc4)===0,lsleeve:sl(g(0xba)),rsleeve:sl(g(0xbb)),lwrist:g(0xc5)!==4,rwrist:g(0xc7)!==4,elbow:g(0xbd)===9,glasses:gl,
    turtleneck:false,necklace:false,eyes:true,backNumber:true,name:true,frontNumber:false,sleeveNumber:false,cap:ov.mode==='field'&&!catcher,helmet:ov.mode==='bat',catcherGear:ov.mode==='field'&&catcher,battingGloves:ov.mode==='bat',fieldGlove:ov.mode==='field'};
  const parts=Object.assign({},auto,ov.parts);
  return {body,helmet,bats,throwsL,catcher,parts,auto,skinT:g(0x9e)}}
const MVPARTS=[['pantsock','High socks'],['lsleeve','Left sleeve'],['rsleeve','Right sleeve'],['lwrist','Left wristband'],['rwrist','Right wristband'],['elbow','Elbow pad'],['turtleneck','Turtleneck'],['necklace','Necklace'],['glasses','Glasses'],['eyes','Eyes'],['cap','Cap'],['helmet','Helmet'],['battingGloves','Batting gloves'],['fieldGlove','Fielding glove'],['catcherGear','Catcher gear'],['backNumber','Back number'],['name','Name on back'],['frontNumber','Front number'],['sleeveNumber','Sleeve number']];
async function mvScene(p,gen,opt){const still=!!(opt&&opt.still),G=()=>opt&&opt.gen?opt.gen():MV.gen;
  const L=mvLook(p,opt),pt=L.parts,team=playerTeam(p.id),uni=opt&&opt.uni?{p:opt.uni,exact:true}:uniformPath(team),hasFace=S.heads.has(p.id)&&FS.has(`heads/head${hx(p.id)}.big`)&&FS.has(`heads/head${hx(p.id)}.tex`);
  const body=await mvItem(MP.bodies,L.body+'.big');if(gen!==G())return null;
  const D=poseDeltas(body,still?'relaxed':MV.ov.pose);
  const srcs=[uni.p?await mvSrc(uni.p):null,await mvSrc(MP.com),await mvSrc(MP.ind),await mvSrc(MP.team),await mvSrc('models/players/createplayer.tex')];
  const skinTex=await mvSkin();let skin=SKIN_T(Math.min(15,L.skinT));let faceTex=null;
  if(hasFace){const a=await archiveFor(`heads/head${hx(p.id)}.tex`);if(a){const i=Math.max(0,a.t.ents.findIndex(e=>/_cm/.test(e.name)));faceTex=await fullEntry(a,i);if(faceTex&&faceTex.kind==='tex')skin=avgColor(faceTex,.42,.58,.5,.64)}}
  let genFace=null;if(!hasFace&&FS.has('models/players/cp/headtex.tex')){const a=await archiveFor('models/players/cp/headtex.tex');if(a){const t=Math.min(15,L.skinT),want=`${['african','latin','asian','caucasian'][t>>2]}_tone_${(t&3)+1}_cm.bct`,i=a.t.ents.findIndex(e=>e.name.toLowerCase()===want);if(i>=0){const d=await fullEntry(a,i);if(d&&d.kind==='tex'){genFace=d;skin=avgColor(d,.42,.58,.5,.64)}}}}
  const font=await mvFont(uni.p),num=String(p.num??''),last=(p.last||'').toUpperCase().replace(/[^A-Z ]/g,'');
  const skinTint=skinTex?(()=>{const s0=avgColor(skinTex,.2,.8,.2,.8);return skin.map((c,k)=>Math.min(2.2,c/Math.max(.05,s0[k])))})():null;
  const out=[],warn=[];
  const texFor=async mats=>{const nm=(mats||[]).find(t=>/_cm$/i.test(t)&&!/mask/i.test(t));if(!nm)return {tex:null};
    if(/^generic_r?arm_cm$/i.test(nm))return skinTex?{tex:skinTex,tint:skinTint}:{tex:null,color:skin};
    if(/^head_cm$/i.test(nm))return faceTex?{tex:faceTex}:{tex:null,color:skin};
    if(/^generic_head_cm$/i.test(nm))return genFace?{tex:genFace}:{tex:null,color:skin};
    if(/(wristband|armband)_cm$/i.test(nm))return {tex:null,color:[.95,.95,.95]};
    const t=await mvTex(nm,srcs);if(!t)warn.push(nm);return t?{tex:t}:{tex:null,color:[.62,.62,.64]}};
  const add=async(model,shape,o={})=>{const sh=model.shapes[shape];if(!sh)return;for(const d of sh.draws){if(o.vb!=null&&d.vb!==o.vb)continue;if(o.mat!=null&&d.mat!==o.mat)continue;const mats=model.mats[d.mat]||[];
      const dec=mats.map(t=>(t.match(/^(rfrontnumber|lfrontnumber|backnumber|sleevenumber|name)_cm$/i)||[])[1]).find(Boolean);
      const m=drawMesh(model,shape,d,o.skin===false?null:D,o.xf,8,dec?{a:9,o:8}:null);if(m.uv2&&!still&&MV.anim.kind&&MV.anim.mirror)for(let i=0;i<m.uv2.length;i+=2)m.uv2[i]=1-m.uv2[i];const tx=await texFor(mats);let tex2=null;
      if(dec&&font){const k=dec.toLowerCase(),show=k==='backnumber'?pt.backNumber:k==='name'?pt.name:/front/.test(k)?pt.frontNumber:pt.sleeveNumber;
        if(show){const asp=decalAspect(m);tex2=k==='backnumber'?decalTex(font.num,num,'num',asp):k==='name'?decalTex(font.chr,last.replace(/ /g,''),'chr',asp):decalTex(font.numf,num,'numf',asp)}}
      out.push({sk:{model,shape,d,skin:o.skin!==false,xf:o.xf||null,bone:o.bone??null},key:shape+d.mat+d.vb,pos:m.pos,nrm:m.nrm,uv:m.uv,uv2:m.uv2,idx:m.idx,tex:tx.tex,tex2,decal:!!dec,tint:tx.tint||null,color:tx.color||[1,1,1],alpha:!!o.alpha,cut:o.cut||0,push:o.push||0})}};
  const B=s=>s+'_LOD1Shape';
  await add(body,B(pt.pantsock?'pantsock':'pants'));await add(body,B('shirt'));await add(body,B('collar'));await add(body,B('buttons'));await add(body,B('lshoe'));await add(body,B('rshoe'));
  if(pt.turtleneck)await add(body,B('turtleneck'));if(pt.necklace)await add(body,B('mlbnecklace'));
  for(const [side,key] of [['l','lsleeve'],['r','rsleeve']]){const v=pt[key];if(v==='long'||v===true)await add(body,B(side+'arm_sleeve'));else{await add(body,B(side+'arm_nohand'));if(v==='short')await add(body,B(side+'short_sleeve'))}
    const gloveSide=L.throwsL?'r':'l';
    if(pt.battingGloves&&!pt.fieldGlove)await add(body,B('batter_'+side+'glove'));
    else if(pt.fieldGlove&&side===gloveSide)await add(body,B(L.catcher?(side==='l'?'catcher_lglove':'rglove_outfielder'):(side+'glove_outfielder')));
    else await add(body,B(side+'hand'))}
  if(pt.lwrist)await add(body,B('lwristband'),{vb:1});if(pt.rwrist)await add(body,B('rwristband'),{vb:1});
  if(pt.elbow)await add(body,B(L.bats===0?'relbow_pad':'lelbow_pad'));
  if(pt.catcherGear){await add(body,B('catcher_chestguard'));await add(body,B('catcher_lshinguard'));await add(body,B('catcher_rshinguard'))}
  // head
  let attach=HEAD_ATTACH;
  if(hasFace){try{const hm=await mvHead(p.id);if(gen!==G())return null;await add(hm,B('basehead'),{mat:1});if(Object.keys(hm.attach).length)attach=Object.assign({},HEAD_ATTACH,hm.attach)}catch(e){warn.push('head model: '+e.message);await add(body,B('basehead'),{mat:47})}}
  else await add(body,B('basehead'),{mat:47});
  const hp=[body.world[16][12],body.world[16][13],body.world[16][14]];
  const at=k=>{const a=attach[k];if(!a)return null;const m=new Float64Array(16);m[0]=a[0];m[4]=a[1];m[8]=a[2];m[12]=a[3]+hp[0];m[1]=a[4];m[5]=a[5];m[9]=a[6];m[13]=a[7]+hp[1];m[2]=a[8];m[6]=a[9];m[10]=a[10];m[14]=a[11]+hp[2];m[15]=1;return m};
  const acc=async(file,key,o={})=>{if(!FS.has(MP.hats))return;try{const m=await mvItem(MP.hats,file+'.big'),xf=at(key);if(!xf)return;for(const s of Object.keys(m.shapes))await add(m,s,Object.assign({skin:false,xf,bone:16},o))}catch(e){warn.push(file+': '+e.message)}};
  if(pt.eyes){await acc('leye','leye_LOD1',{mat:1});await acc('reye','reye_LOD1',{mat:1})}
  if(pt.catcherGear){await acc('chelmet','catcher_helmet_LOD1');await acc('cmask','catcher_mask_LOD1')}
  else if(pt.helmet)await acc(L.helmet,/vhelmet/.test(L.helmet)?'batter_helmet_vent_LOD1':'batter_helmet_LOD1',{push:.12});
  else if(pt.cap)await acc('cap','baseball_cap_LOD1',{push:.12});
  if(pt.glasses)await acc(typeof pt.glasses==='string'?pt.glasses:'glasses1','sunglasses1_LOD1',{alpha:true});
  if(!still&&MV.anim&&mvAnimBat())try{out.push(...await mvBat(srcs))}catch(e){warn.push('bat: '+e.message)}
  return {meshes:out,warn,uni,L,hasFace,font:!!font,body}}
/* the bat for batting stances: the game's models/bat.big (knob at its origin, barrel up +y) drawn as-is on L_Hand_PROP, the way the game attaches it;
   without the file, a simple turned bat of the same size and placement */
async function mvBat(srcs){const out=[];
  if(FS.has('models/bat.big')){try{const mm=await (MV.cache.models.bat||(MV.cache.models.bat=(async()=>parseModel(await unwrapBCG(await FS.read('models/bat.big'))))()));
      for(const sh of Object.keys(mm.shapes).filter(k=>!/LOD[2-9]/i.test(k)))for(const d of mm.shapes[sh].draws){const g=drawMesh(mm,sh,d,null,null,8,null),nm=(mm.mats[d.mat]||[]).find(t=>/_cm$/i.test(t)),tex=nm?await mvTex(nm,srcs):null;
        out.push({sk:{model:mm,shape:sh,d,skin:false,xf:null,bone:39},key:'bat'+sh+d.mat,pos:g.pos,nrm:g.nrm,uv:g.uv,uv2:null,idx:g.idx,tex,tex2:null,decal:false,tint:null,color:tex?[1,1,1]:[.78,.6,.38],alpha:false,cut:0})}
      if(out.length)return out}catch(e){console.warn('bat.big',e)}}
  const prof=[[0,0],[0,.22],[.08,.22],[.14,.12],[1.5,.12],[2.5,.165],[3.5,.23],[4.6,.29],[5.5,.296],[5.68,.25],[5.75,0]],seg=16,pos=[],nrm=[],uv=[],idx=[];
  prof.forEach(([y,r],i)=>{for(let k=0;k<=seg;k++){const a=k/seg*Math.PI*2,c=Math.cos(a),sn=Math.sin(a);pos.push(r*c,y,r*sn);nrm.push(c,r?0:(i?1:-1),sn);uv.push(k/seg,i/(prof.length-1))}});
  for(let i=0;i+1<prof.length;i++)for(let k=0;k<seg;k++){const a=i*(seg+1)+k,b=a+seg+1;idx.push(a,b,a+1,a+1,b,b+1)}
  const g={pos:new Float32Array(pos),nrm:new Float32Array(nrm),uv:new Float32Array(uv),idx:new Uint16Array(idx)};
  const fake={P:g.pos.slice(),N:g.nrm.slice(),Wt:new Float32Array(g.pos.length/3*4),J:new Uint16Array(g.pos.length/3*4),n:g.pos.length/3,skinned:false};
  out.push({sk:{prep:fake,skin:false,xf:null,bone:39},key:'bat',pos:g.pos,nrm:g.nrm,uv:g.uv,uv2:null,idx:g.idx,tex:null,tex2:null,decal:false,tint:null,color:[.8,.62,.4],alpha:false,cut:0});
  return out}
function mvSig(p){const P=S.f.players;return [p.id,[...P.b.slice(p.off+0x25,p.off+0xd6)].join(','),JSON.stringify(MV.ov),MV.anim.kind+MV.anim.hand+'|'+(MV.anim.other||'')+'|'+(MV.anim.bat||''),playerTeam(p.id),Object.values(S.tex).reduce((n,a)=>n+(a.edited?a.edited.size:0),0),S.undo.length].join('|')}
async function mvUpdate(p,force){if(!MV.viewer)return;const sig=mvSig(p);if(!force&&sig===MV.sig)return;MV.sig=sig;const gen=++MV.gen,st=$('#mvStatus');if(st)st.innerHTML='<span class="spin"></span> Building the model…';
  try{await mvAnimResolve(p);if(gen!==MV.gen)return;const r=await mvScene(p,gen);if(!r||gen!==MV.gen)return;const keep=MV.lastId===p.id&&!MV.anim.refit;MV.lastId=p.id;MV.viewer.set(r.meshes,{keepView:keep});MV.last=r;
    if(MV.anim.kind&&MV.anim.a){mvAnimFit(r);mvAnimApply();mvAnimLoop()}else if(MV.anim.refit){MV.viewer.view({focus:null})}MV.anim.refit=false;mvAnimInfo();
    const s2=$('#mvStatus');if(s2)s2.innerHTML=`${esc(BODY_LABEL[r.L.body]||r.L.body)} body · ${r.hasFace?'own face':'generic head'} · ${r.uni.p?esc(r.uni.p.split('/').pop())+(r.uni.exact?'':' (team uniform file not found, showing another)'):'no uniform file'}${r.font?'':' · no team font file'}${r.warn.length?` · <span class="tag" title="${esc(r.warn.join(', '))}">${r.warn.length} texture${r.warn.length>1?'s':''} not found</span>`:''}`;
    mvSyncParts(r.L)}
  catch(e){const s2=$('#mvStatus');if(s2)s2.innerHTML='<span class="bad">'+esc(e.message)+'</span>';console.error(e)}}
function mvSyncParts(L){$$('[data-mvp]').forEach(el=>{const k=el.dataset.mvp,v=L.parts[k];el.checked=!!v&&v!=='none';el.parentElement.classList.toggle('ovr',k in MV.ov.parts)})}
function mvHtml(){if(!mvHas())return '';
  return `<h3>3D player</h3><div class="mvwrap"><div id="mvHost" class="mvcv${MV.pinned?' pinned':''}">${MV.pinned?'<button class="mvunpin" title="Unpin">×</button>':''}</div><div class="mvside">
    <div class="seg" id="mvMode"><button data-mode="field" class="${MV.ov.mode==='field'?'on':''}">Fielding</button><button data-mode="bat" class="${MV.ov.mode==='bat'?'on':''}">Batting</button></div>
    <label class="f"><span>Body</span><select id="mvBody"><option value="auto">From his record (body type)</option>${BODIES.map(b=>`<option value="${b}"${MV.ov.body===b?' selected':''}>${esc(BODY_LABEL[b])}</option>`).join('')}</select></label>
    <label class="f"><span>Helmet</span><select id="mvHelm"><option value="auto">From his record (byte 0xc9)</option>${['bhelmet','lbhelm','bvhelmet','lbvhelmet','bnhelmet','bdhelmet'].map(h=>`<option${MV.ov.helmet===h?' selected':''}>${h}</option>`).join('')}</select></label>
    ${mvAnimHas()?`<label class="f"><span>Animation</span><select id="mvAnim"><option value="">Still pose</option><option value="stance"${MV.anim.kind==='stance'?' selected':''}>Batting stance (from his stance)</option><option value="swing"${MV.anim.kind==='swing'?' selected':''}>Practice swing (from his stance)</option><option value="stretch"${MV.anim.kind==='stretch'?' selected':''}>Pitching motion, from the stretch</option><option value="full"${MV.anim.kind==='full'?' selected':''}>Pitching motion, full windup</option><option value="other"${MV.anim.kind==='other'?' selected':''}>Any animation in the game…</option></select></label>
    <div class="mvany" style="${MV.anim.kind==='other'?'':'display:none'}"><div class="row" style="gap:6px"><select id="mvAnyCat" style="flex:1"><option value="">All categories</option>${ANIM_CATS.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('')}<option value="other">Other</option></select><input id="mvAnyQ" placeholder="Search…" style="flex:1;min-width:90px"></div>
     <select id="mvAnySel" size="7" style="width:100%;margin-top:6px;font-family:var(--mono);font-size:12px"><option>Loading the list…</option></select>
     <label class="tag" style="display:flex;gap:6px;align-items:center;margin-top:4px">Bat <select id="mvBat" style="width:auto"><option value="auto">Automatic</option><option value="on"${MV.anim.bat==='on'?' selected':''}>Always</option><option value="off"${MV.anim.bat==='off'?' selected':''}>Never</option></select></label></div>
    <div class="row mvplay" style="gap:6px;align-items:center;${MV.anim.kind?'':'display:none'}"><button id="mvPlay" class="ghost">${MV.anim.playing?'Pause':'Play'}</button><input type="range" id="mvScrub" min="0" max="1000" value="0" style="flex:1;min-width:80px"><select id="mvSpeed" style="width:auto">${[[1,'1×'],[.5,'½×'],[.25,'¼×']].map(([v,l])=>`<option value="${v}"${MV.anim.speed==v?' selected':''}>${l}</option>`).join('')}</select></div>
    <label class="f mvplay" style="${MV.anim.kind?'':'display:none'}"><span>Hand</span><select id="mvHand"><option value="auto">From his record (bats / throws)</option><option value="R"${MV.anim.hand==='R'?' selected':''}>Right-handed</option><option value="L"${MV.anim.hand==='L'?' selected':''}>Left-handed (mirrored)</option></select></label>
    <p class="tag" id="mvAnimInfo" style="margin:0"></p>`:''}
    <label class="f"><span>Pose</span><select id="mvPose"><option value="relaxed"${MV.ov.pose==='relaxed'?' selected':''}>Relaxed</option><option value="t"${MV.ov.pose==='t'?' selected':''}>T-pose (as modelled)</option></select></label>
    <div class="mvparts">${MVPARTS.map(([k,l])=>`<label><input type="checkbox" data-mvp="${k}"> ${esc(l)}</label>`).join('')}</div>
    <div class="row" style="gap:6px"><button id="mvReset" class="ghost">Use his record</button><button id="mvSpin" class="ghost">Spin</button><button id="mvPng" class="ghost">Save PNG</button><button id="mvPin" class="ghost" title="Keep the 3D player in the corner while you scroll and edit">${MV.pinned?'Unpin':'Pin to corner'}</button></div>
    <p class="tag" style="margin:4px 0 0">Ticks start from his record; a bold tick is your override (preview only, not saved). If a tick changes the wrong thing, the byte label is wrong: tell me and I’ll fix it.</p></div></div>
   <p class="tag" id="mvStatus" style="margin-top:4px"></p>`}
function mvMount(p){if(!mvHas())return;const host=$('#mvHost');if(!host)return;
  if(!MV.canvas){MV.canvas=document.createElement('canvas');MV.canvas.className='mvcanvas';MV.viewer=Player3D.create(MV.canvas);if(!MV.viewer.ok){host.innerHTML='<p class="note">WebGL is not available, so the 3D player can’t be shown.</p>';return}}
  host.appendChild(MV.canvas);MV.viewer.refresh();
  $$('#mvMode [data-mode]').forEach(b=>b.onclick=()=>{MV.ov.mode=b.dataset.mode;MV.ov.parts={};$$('#mvMode [data-mode]').forEach(x=>x.classList.toggle('on',x===b));mvUpdate(p)});
  $('#mvBody').onchange=e=>{MV.ov.body=e.target.value;mvUpdate(p)};$('#mvHelm').onchange=e=>{MV.ov.helmet=e.target.value;mvUpdate(p)};$('#mvPose').onchange=e=>{MV.ov.pose=e.target.value;mvUpdate(p)};
  $$('[data-mvp]').forEach(el=>el.onchange=()=>{const k=el.dataset.mvp,L=mvLook(p);let v=el.checked;if(k==='lsleeve'||k==='rsleeve')v=el.checked?'long':'none';if(k==='glasses')v=el.checked?(L.auto.glasses||'glasses1'):null;
    if((L.auto[k]||false)==v||(!L.auto[k]&&!v))delete MV.ov.parts[k];else MV.ov.parts[k]=v;mvUpdate(p)});
  $('#mvReset').onclick=()=>{MV.ov.parts={};MV.ov.body='auto';MV.ov.helmet='auto';$('#mvBody').value='auto';$('#mvHelm').value='auto';mvUpdate(p)};
  $('#mvSpin').onclick=()=>{MV.viewer.st.spin=!MV.viewer.st.spin;MV.viewer.refresh()};
  $('#mvPng').onclick=()=>MV.viewer.png((pName(p)||'player').replace(/[^\w.-]+/g,'_')+'_3d.png');
  $('#mvPin').onclick=()=>{MV.pinned=!MV.pinned;renderPlayers()};const up=$('.mvunpin');if(up)up.onclick=()=>{MV.pinned=false;renderPlayers()};
  const an=$('#mvAnim');if(an){an.onchange=e=>mvAnimStart(p,e.target.value);
    $('#mvPlay').onclick=()=>{const A=MV.anim;A.playing=!A.playing;if(A.playing&&A.a&&A.t>=A.a.dur)A.t=0;$('#mvPlay').textContent=A.playing?'Pause':'Play'};
    $('#mvScrub').oninput=e=>{const A=MV.anim;if(!A.a)return;A.playing=false;$('#mvPlay').textContent='Play';A.t=e.target.value/1000*A.a.dur;A.dirty=true};
    $('#mvSpeed').onchange=e=>{MV.anim.speed=+e.target.value};
    const fillAny=async()=>{const sel=$('#mvAnySel');if(!sel)return;let ix;try{ix=await anmIndex()}catch(e){sel.innerHTML='<option>'+esc(e.message)+'</option>';return}if(!$('#mvAnySel'))return;
      const all=[...ix['fullbody.big'].keys()].map(n=>n.replace(/\.anm$/i,'')).sort(),cat=$('#mvAnyCat').value,q=$('#mvAnyQ').value.trim().toLowerCase(),list=all.filter(n=>(!cat||animCat(n)===cat)&&(!q||n.toLowerCase().includes(q)));
      $('#mvAnySel').innerHTML=list.slice(0,1500).map(n=>`<option value="${esc(n)}"${n===MV.anim.other?' selected':''}>${esc(n)}</option>`).join('')||'<option disabled>No matches</option>'};
    if($('#mvAnySel')){fillAny();$('#mvAnyCat').onchange=fillAny;$('#mvAnyQ').oninput=fillAny;
      $('#mvAnySel').onchange=e=>{MV.anim.other=e.target.value;mvAnimStart(p,'other')};$('#mvBat').onchange=e=>{MV.anim.bat=e.target.value;mvUpdate(p)}}$('#mvHand').onchange=e=>{MV.anim.hand=e.target.value;MV.anim.refit=true;mvUpdate(p)};mvAnimInfo();if(MV.anim.kind)mvAnimLoop()}
  if(MV.last&&MV.lastId===p.id)mvSyncParts(mvLook(p));
  mvUpdate(p)}

/* ---------- 3D ballpark viewer (models/stadiums/<code>/<code>[_n].big + .tex) ---------- */
const SV={canvas:null,viewer:null,gen:0,night:false,cache:new Map(),hideSky:true};window.__SV=SV;
function stadiumBase(code,night){const c=String(code||'').trim().toLowerCase();if(!c)return null;const p=`models/stadiums/${c}/${c}${night?'_n':''}`;return FS.has(p+'.big')&&FS.has(p+'.tex')?p:null}
function svHtml(r){const day=stadiumBase(r.code,false),night=stadiumBase(r.code,true);if(!day&&!night)return `<h3>3D ballpark</h3><p class="note">No model at <code>models/stadiums/${esc(String(r.code||'').trim().toLowerCase())}/</code>.</p>`;
  return `<h3>3D ballpark</h3><div class="mvwrap"><div id="svHost" class="mvcv svcv"></div><div class="mvside">
    ${day&&night?`<div class="f"><span>Time</span><div class="seg" id="svTime"><button data-n="0" class="${SV.night?'':'on'}">Day</button><button data-n="1" class="${SV.night?'on':''}">Night</button></div></div>`:''}
    <div class="f"><span>View</span><div class="seg" id="svCam"><button data-c="home">Home plate</button><button data-c="cf">Outfield</button><button data-c="top">Overhead</button></div></div>
    <label class="tag" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="svSky" ${SV.hideSky?'':'checked'}> show sky dome</label>
    <div class="row"><button id="svSpin" class="ghost">Spin</button><button id="svPng" class="ghost">Save PNG</button></div>
    <p class="tag" id="svStatus"></p><p class="note">Drag to orbit, scroll to zoom, click a sign or wall to find its texture. Lit with the park’s own baked lightmaps. The first load takes a few seconds.</p></div></div>${stxHtml()}`}
async function stadiumScene(base,prog){if(SV.cache.has(base))return SV.cache.get(base);
  const raw=await unwrapBCG(await FS.read(base+'.big')),m=parseModel(raw);prog('Reading textures…');
  // scene nodes: "<name>" places shape "mesh<name>" (translation, rotation, scale; Y-up world, home plate at the origin)
  const C2=readContainer(raw),nodes=new Map(),byId=new Map();for(const [k,e] of C2){if(e.size!==52||k.includes(' '))continue;const d=e.data,f=i=>f32be(d,8+4*i);const n={k,i:rd32(d,0)|0,p:rd32(d,4)|0,L:m4trs([f(4),f(5),f(6)],[f(7),f(8),f(9),f(10)],[f(1),f(2),f(3)])};nodes.set(k,n);byId.set(n.i,n)}
  const W=n=>{if(n.W)return n.W;const par=n.p>=0&&n.p!==n.i?byId.get(n.p):null;return n.W=par?m4mul(W(par),n.L):n.L};
  // child nodes can be named "Parent.Child" (Nationals Park: Dirt_WarnTrack.Grass01), so index the last segment too
  const low=new Map([...[...nodes].map(([k,n])=>[k.split('.').pop().toLowerCase(),n]),...[...nodes].map(([k,n])=>[k.toLowerCase(),n])]),norm=x=>x.toLowerCase().replace(/^mesh_?/,'').replace(/shape$/,'').replace(/[_\s]+$/,'');
  const nodeFor=s0=>{const k=s0.replace(/^mesh/,'');return nodes.get(k)||nodes.get(s0)||low.get(k.toLowerCase())||low.get(norm(s0))||[...low].find(([kk])=>norm(kk)===norm(s0))?.[1]||null};
  // pieces with no placement node get the park's usual orientation (most nodes share one rotation), so nothing stands on its edge
  const qc=new Map();for(const n of nodes.values()){const d=C2.get(n.k).data,q=[7,8,9,10].map(i=>Math.round(f32be(d,8+4*i)*100)/100).join(',');qc.set(q,(qc.get(q)||0)+1)}
  const qm=[...qc].sort((a,b)=>b[1]-a[1])[0],qDef=qm?qm[0].split(',').map(Number):[0,0,0,1],XF0=m4trs([0,0,0],qDef,[1,1,1]);let unplaced=0;
  const a=await archiveFor(base+'.tex');const byName=new Map();a.t.ents.forEach((e,i)=>byName.set(e.name.toLowerCase().replace(/\.bct$/,''),i));
  const tc=new Map(),tex=nm=>{const k=String(nm).toLowerCase();if(!byName.has(k))return Promise.resolve(null);if(!tc.has(k))tc.set(k,decodeEntry(a.t.ents[byName.get(k)].comp,256).then(d=>d&&d.kind==='tex'?d:null).catch(()=>null));return tc.get(k)};
  const out=[];let done=0;const draws=[];for(const [s0,sh] of Object.entries(m.shapes))for(const d of sh.draws)draws.push([s0,d]);
  for(const [s0,d] of draws){const mats=m.mats[d.mat]||[],cm=mats.find(t=>!/^lm_|_(nm|sm|rm|si|ne|bm|ad)$/i.test(t)&&!/^g[A-Z]/.test(t)),lm=mats.find(t=>/^lm_/i.test(t)),sky=/sky|dome|cloud/i.test(s0+' '+(cm||''));
    const nd=nodeFor(s0);if(!nd)unplaced++;const at=(m.shapes[s0].vbs[d.vb]||{attrs:{}}).attrs,uvOf=t=>{const j=mats.indexOf(t);return at[8+j]?8+j:8},lastUV=(()=>{let k=8;for(let q=9;q<14;q++)if(at[q]&&!(at[q].o===at[8].o))k=q;return k})(),lmA=lm?(at[8+mats.indexOf(lm)]?8+mats.indexOf(lm):lastUV):0;const shadowMap=/shadow/i.test(cm||'');let g;try{g=drawMesh(m,s0,d,null,nd?W(nd):XF0,cm?(shadowMap?lastUV:uvOf(cm)):8,lm&&lmA!==8?{a:lmA,o:0}:lm?{a:8,o:0}:null)}catch(_){continue}if(!g.idx.length)continue;
    const [t1,t2]=await Promise.all([cm?tex(cm):null,lm?tex(lm):null]);
    let over=/shadow|glow|glass|night_window|rooflight/i.test(s0+' '+(cm||''));const mul=/shadow/i.test(s0+' '+(cm||''));const ground=/grass|dirt|field|warn/i.test(cm||'')&&!/line|check|decal|shadow/i.test(cm||'');
    let ma=255;if(t1){let sum=0,n=0;for(let i=3;i<t1.px.length;i+=4*61){sum+=t1.px[i];n++}ma=sum/Math.max(1,n)}
    out.push({tn:(cm||'').toLowerCase(),ln:(lm||'').toLowerCase(),nm:s0+'|'+cm+'|'+lm,pos:g.pos,nrm:g.nrm,uv:g.uv,uv2:g.uv2||null,idx:g.idx,mul,tex:t1,tex2:over?null:t2,lm:!over&&!!t2,flat:true,cut:t1&&!over&&!ground?.35:0,alpha:over,hidden:over&&!t1,color:t1?[1,1,1]:[.45,.46,.45],sky});
    if(++done%40===0)prog(`Building ${done} / ${draws.length} pieces…`)}
  out.unplaced=unplaced;SV.cache.clear();SV.cache.set(base,out);return out}
async function svMount(r){const host=$('#svHost');if(!host)return;
  if(!SV.canvas){SV.canvas=document.createElement('canvas');SV.canvas.className='mvcanvas';SV.viewer=Player3D.create(SV.canvas);if(!SV.viewer.ok){host.innerHTML='<p class="note">WebGL is not available.</p>';return}SV.viewer.st.bg=[.62,.75,.9]}
  host.appendChild(SV.canvas);SV.viewer.refresh();
  const cam=c=>{const v=SV.viewer;if(c==='home')v.view({center:[110,0,110],focus:[110,0,110],size:900,yaw:3*Math.PI/4,pitch:.28,dist:.16});else if(c==='cf')v.view({center:[50,0,50],focus:[50,0,50],size:900,yaw:-Math.PI/4,pitch:.3,dist:.22});else v.view({center:[150,0,150],focus:[150,0,150],size:900,yaw:-Math.PI/4,pitch:1.25,dist:.5});v.st.bg=/_n$/.test(SV.base||'')?[.04,.05,.09]:[.62,.75,.9];SV.cam=c;$$('#svCam [data-c]').forEach(b=>b.classList.toggle('on',b.dataset.c===c))};
  const load=async()=>{const base=stadiumBase(r.code,SV.night)||stadiumBase(r.code,!SV.night);if(!base)return;const gen=++SV.gen,st=t=>{const e=$('#svStatus');if(e&&gen===SV.gen)e.innerHTML=t?'<span class="spin"></span> '+esc(t):''};
    st('Reading the model…');try{const ms=await stadiumScene(base,st);SV.base=base;if(gen!==SV.gen)return;ms.forEach(x=>x.hidden=(x.sky&&SV.hideSky)||(x.alpha&&!x.tex)||(!/_n$/.test(base)&&/night_|rooflight|floodlightglow/i.test(x.nm||'')));SV.viewer.set(ms,{keepView:true});SV.viewer.st.noFloor=true;cam(SV.cam||'home');st('');
      const e=$('#svStatus');if(e)e.textContent=`${base.split('/').pop()}.big · ${ms.length} pieces${ms.unplaced?` · ${ms.unplaced} without placement data (shown in the park’s usual orientation)`:''}`;stxMount(r)}catch(e){const el=$('#svStatus');if(el)el.innerHTML='<span class="bad">'+esc(e.message)+'</span>'}};
  $$('#svTime [data-n]').forEach(b=>b.onclick=()=>{SV.night=b.dataset.n==='1';$$('#svTime [data-n]').forEach(x=>x.classList.toggle('on',x===b));load()});
  $$('#svCam [data-c]').forEach(b=>b.onclick=()=>cam(b.dataset.c));
  SV.viewer.st.onReset=()=>cam(SV.cam||'home');
  const sk=$('#svSky');if(sk)sk.onchange=e=>{SV.hideSky=!e.target.checked;SV.viewer.st.meshes.forEach(m=>{if(m.sky)m.hidden=SV.hideSky});SV.viewer.refresh()};
  $('#svSpin').onclick=()=>{SV.viewer.st.spin=!SV.viewer.st.spin;SV.viewer.refresh()};$('#svPng').onclick=()=>SV.viewer.png('ballpark_'+String(r.code).trim()+'.png');
  if(STX.code!==r.code){STX.code=r.code;STX.sel=null;STX.q='';STX.src='park'}stxMount(r);load()}

/* ---------- picture strips from frontend containers (team uniform cards, stadium cards) ---------- */
const tokMatch=(name,keys,id)=>{const n=name.toLowerCase().replace(/\.\w+$/,''),toks=n.split(/[^a-z0-9]+|(?<=[a-z])(?=[0-9])|(?<=[0-9])(?=[a-z])/).filter(Boolean);
  if(keys.some(k=>k&&toks.includes(k.toLowerCase())))return true;if(id!=null&&toks.some(t=>/^\d+$/.test(t)&&+t===id))return true;return keys.some(k=>k&&k.length>=3&&n.startsWith(k.toLowerCase()))};
function picStripHtml(id,title){return `<h3>${title}</h3><div id="${id}" class="picstrip"><span class="spin"></span></div>`}
/* exact names: teamunis.big = uni<team 3 digits><slot a-d>[_l] (shirt card for the menus, _l faces the other way); festads.big = stad_<stadium 4 digits>[_n] (day / night) */
function frontPics(names,kind,num){const out=[];const re=kind==='team'?new RegExp('^uni0*'+num+'([a-d])(_l)?\\.bct$','i'):new RegExp('^stad_0*'+num+'(_n)?\\.bct$','i');
  const SLOT={a:'Slot A · home',b:'Slot B · away',c:'Slot C · alternate',d:'Slot D · alternate'};
  for(const n of names){const m=n.match(re);if(!m)continue;out.push({n,cap:kind==='team'?SLOT[m[1].toLowerCase()]+(m[2]?' · facing left':''):(m[1]?'Night':'Day')})}return out}
async function picStripFill(id,path,keys,num,label){const box=$('#'+id);if(!box)return;let ix;try{ix=await readIndex(path)}catch(e){box.innerHTML=`<span class="tag">${esc(e.message)}</span>`;return}if(!$('#'+id))return;
  const names=ix.ents.map(e=>e.name),exact=frontPics(names,/teamunis/.test(path)?'team':'stad',num),hit=exact.length?exact.map(x=>x.n):names.filter(n=>tokMatch(n,keys,num)),cap=new Map(exact.map(x=>[x.n,x.cap]));
  if(!hit.length){box.innerHTML=`<span class="tag">No picture in <code>${esc(path)}</code> matched ${esc(label)} by name (it has ${names.length}: ${esc(names.slice(0,8).join(', '))}${names.length>8?'…':''}).</span> <button class="ghost" id="${id}Open">Open ${esc(path.split('/').pop())}</button>`;}
  else box.innerHTML=hit.slice(0,24).map((n,i)=>`<figure><canvas id="${id}_${i}" width="160" height="160"></canvas><figcaption>${cap.has(n)?`<b>${esc(cap.get(n))}</b><br>`:''}${esc(n)}</figcaption></figure>`).join('')+`<button class="ghost" id="${id}Open" style="align-self:center">Edit in Textures</button>`;
  hit.slice(0,24).forEach((n,i)=>paintThumb('#'+id+'_'+i,path,n,256));
  const ob=$('#'+id+'Open');if(ob)ob.onclick=()=>go('textures',{tgrp:'logos',fsel:path,tq:'',aq:exact.length?exact[0].n.replace(/[a-d]?(_[ln])?\.bct$/i,''):hit.length?keys[0]||'':''})}

/* ---------- 3D on the Uniforms and Teams screens: a still player wearing the chosen uniform ---------- */
const UV={canvas:null,viewer:null,gen:0,model:{},mode:'field',sig:''};
function teamUniforms(team){if(!has('uniforms'))return [];const U=S.f.uniforms,seen=new Set();return U.meta.offs.map(o=>readRec(U.b,o,UF)).filter(u=>{const c=String(u.code||'').trim().toLowerCase();if(u.team!==team||!c||seen.has(c))return false;seen.add(c);return true})}
function teamPlayers(team){const R=S.f.rosters;if(!R||!S.f.players)return [];for(const o of R.meta.offs){const r=readRoster(R.b,o);if(r.team===team)return r.roster.filter(Boolean).map(getP).filter(Boolean)}return []}
function uvHtml(team,unis,cur){if(!mvHas()||!has('players'))return '';const ps=teamPlayers(team),pid=UV.model[team]&&getP(UV.model[team])?UV.model[team]:(ps.find(p=>!p.is_pitcher)||ps[0]||{}).id;
  return `<h3>3D preview</h3><div class="mvwrap"><div id="uvHost" class="mvcv"></div><div class="mvside">
    ${unis.length>1?`<label class="f"><span>Uniform</span><select id="uvUniSel">${unis.map(u=>`<option value="${esc(u.code)}"${u.code===cur?' selected':''}>${esc(u.label||u.code)}${u.style&&u.style.toLowerCase()!==String(u.label).toLowerCase()?' · '+esc(u.style):''} (${esc(u.code)})</option>`).join('')}</select></label>`:''}
    <label class="f"><span>Model</span><select id="uvModel">${(ps.length?ps:[S.f.players.meta.offs.map(o=>readPlayer(S.f.players.b,o)).find(p=>p.first||p.last)]).filter(Boolean).map(p=>`<option value="${p.id}"${p.id===pid?' selected':''}>${esc(pName(p))} · ${POS[p.pos]??''} #${p.num}</option>`).join('')}</select></label>
    <div class="f"><span>Gear</span><div class="seg" id="uvMode"><button data-m="field" class="${UV.mode==='field'?'on':''}">Cap &amp; glove</button><button data-m="bat" class="${UV.mode==='bat'?'on':''}">Helmet</button></div></div>
    <div class="row"><button id="uvSpin" class="ghost">Spin</button><button id="uvPng" class="ghost">Save PNG</button></div>
    <p class="tag" id="uvStatus"></p><p class="note">Uses <code>models/players/${esc(cur||'')}.tex</code>, the team font for the number and name, and the model player’s face, body and gear. Edits to the uniform art show here after you come back from Textures.</p></div></div>`}
async function uvMount(team,code){const host=$('#uvHost');if(!host)return;
  if(!UV.canvas){UV.canvas=document.createElement('canvas');UV.canvas.className='mvcanvas';UV.viewer=Player3D.create(UV.canvas);if(!UV.viewer.ok){host.innerHTML='<p class="note">WebGL is not available.</p>';return}}
  host.appendChild(UV.canvas);UV.viewer.refresh();
  const draw=async()=>{const pid=+$('#uvModel').value,p=getP(pid);if(!p)return;UV.model[team]=pid;const path=`models/players/${String(code).toLowerCase()}.tex`,sig=[pid,path,UV.mode,S.undo.length].join('|');
    if(sig===UV.sig)return;UV.sig=sig;const gen=++UV.gen,st=$('#uvStatus');if(st)st.innerHTML='<span class="spin"></span> Building…';
    try{const r=await mvScene(p,gen,{still:true,uni:FS.has(path)?path:null,ov:{mode:UV.mode,body:'auto',helmet:'auto',pose:'relaxed',parts:{}},gen:()=>UV.gen});if(!r||gen!==UV.gen)return;
      UV.viewer.set(r.meshes,{keepView:UV.lastTeam===team});UV.lastTeam=team;const s2=$('#uvStatus');if(s2)s2.textContent=FS.has(path)?'':`${path} not found, showing another uniform`}catch(e){const s2=$('#uvStatus');if(s2)s2.innerHTML='<span class="bad">'+esc(e.message)+'</span>'}};
  $('#uvModel').onchange=draw;$$('#uvMode [data-m]').forEach(b=>b.onclick=()=>{UV.mode=b.dataset.m;$$('#uvMode [data-m]').forEach(x=>x.classList.toggle('on',x===b));draw()});
  const us=$('#uvUniSel');if(us)us.onchange=()=>{code=us.value;S.uvUni=S.uvUni||{};S.uvUni[team]=code;draw()};
  $('#uvSpin').onclick=()=>{UV.viewer.st.spin=!UV.viewer.st.spin;UV.viewer.refresh()};$('#uvPng').onclick=()=>UV.viewer.png('uniform_'+code+'.png');
  UV.sig='';draw()}

/* ---------- stance / pitching motion playback (anim/default.big) ---------- */
const ANIM_P='anim/default.big';
const mvAnimHas=()=>FS.has(ANIM_P)&&S.f.players;
async function anmIndex(){return MV.anmIdx||(MV.anmIdx=(async()=>{
  const hdr=async off=>{const h=await FS.range(ANIM_P,off,24);if(le32(h,0)!==0x01020304)throw Error('anim/default.big is not a container');const b=await FS.range(ANIM_P,off,le32(h,4));return b};
  const ents=(b,base)=>{const m=new Map(),n=le32(b,12),tab=le32(b,16);for(let i=0;i<n;i++){const e=tab+20*i;let nm='';for(let j=le32(b,e);b[j];j++)nm+=String.fromCharCode(b[j]);m.set(nm,{off:base+le32(b,e+8),size:le32(b,e+4)})}return m};
  const top=ents(await hdr(0),0),out={};for(const k of ['fullbody.big','root.big','hand.big']){const e=top.get(k);if(!e){if(k==='hand.big')continue;throw Error(k+' is missing from anim/default.big')}out[k]=ents(await hdr(e.off),e.off)}return out})().catch(e=>{MV.anmIdx=null;throw e}))}
async function anmGet(name){return MV.anmCache[name]||(MV.anmCache[name]=(async()=>{const ix=await anmIndex(),e=ix['fullbody.big'].get(name);if(!e)throw Error(name+' is not in anim/default.big');
  const a=anmDecode(await FS.range(ANIM_P,e.off,e.size),ANM_FB),er=ix['root.big'].get(name);let r=null;if(er)try{r=anmDecode(await FS.range(ANIM_P,er.off,er.size),ANM_ROOT)}catch(_){}
  let hd=null;const eh=ix['hand.big']&&ix['hand.big'].get(name);if(eh)try{hd=anmDecode(await FS.range(ANIM_P,eh.off,eh.size),ANM_HAND)}catch(_){}
  return {a,r,h:hd}})().catch(e=>{delete MV.anmCache[name];throw e}))}
const ANIM_CATS=[['bat','Batting',/^(batter|bunt|practice_swing|swing|wbht|contact|early|avoid|beanball|watch|home_run|sib|power|generic_wiggle|bigblast|strikeout|walk|homerun)|wiggle/i],
  ['pitch','Pitching',/^(pitch|pitcher|pip|cp_|comebacker|stand_to_pitch)/i],['field','Fielding & catching',/^(fielding|fielder|catcher|catch|dive|wall|cover|dp_|throw|bare|glove|low|high|quick|short|running_wall|jump)/i],
  ['run','Running & base paths',/^(run|runner|running|slide|leadoff|getup|step|onbase|on_|rsri|sdl|steal|lead)/i],['scene','Cut-scenes, celebrations & crowd',/^(nis|world|playoff|celebr|dugout|umpire|ambient|casual|dartthrowing|pinball|new|attributes)/i]];
const animCat=n=>{for(const c of ANIM_CATS)if(c[2].test(n))return c[0];return 'other'};
const mvAnimBat=()=>{const A=MV.anim;if(A.kind==='stance'||A.kind==='swing')return A.bat!=='off';if(A.kind==='other')return A.bat==='on'||(A.bat!=='off'&&animCat(A.other||'')==='bat');return false};
function mvAnimName(p,kind){const b=S.f.players.b,o=p.off;
  if(kind==='other')return MV.anim.other?MV.anim.other+'.anm':null;
  if(kind==='swing'){const s=STANCES[b[o+0x31]];if(!s)return null;const g=s.match(/^generic_wiggle_(\d)$/);return 'practice_swing_'+(s==='wiggle_loop'?'wiggle_0':g?'wiggle_'+g[1]:s==='v_guerrero'?'guerrero':s)+'.anm'}
  if(kind==='stance'){const s=STANCES[b[o+0x31]];return s?(/^(generic_|wiggle_)/.test(s)?s:s+'_wiggle')+'.anm':null}
  const m=MOTIONS[b[o+0x30]];return m?(kind==='full'?'pitch_full_':'pitch_stretch_')+m+'.anm':null}
async function mvAnimResolve(p){const A=MV.anim;if(!A.kind||!mvAnimHas()){A.a=null;A.name='';return}
  const b=S.f.players.b,batting=A.kind==='stance'||A.kind==='swing'||(A.kind==='other'&&animCat(A.other||'')==='bat');A.mirror=A.hand==='auto'?(A.kind==='other'&&/(^|_)(left|right)(_|$)|handed/i.test(A.other||'')?false:batting?b[p.off+0x27]===0:b[p.off+0x28]===0):A.hand==='L';
  let nm=mvAnimName(p,A.kind);A.note='';
  if(!nm){A.a=null;A.name='';A.err=A.kind==='other'?'Pick an animation from the list.':A.kind==='swing'?`Stance ${b[p.off+0x31]} has no practice swing.`:A.kind==='stance'?`Stance ${b[p.off+0x31]} has no animation (0–32 are known).`:`Motion ${b[p.off+0x30]} has no animation (0–33 are known).`;return}
  if(A.kind==='full'){const ix=await anmIndex().catch(()=>null);if(ix&&!ix['fullbody.big'].has(nm)){nm=nm.replace('pitch_full_','pitch_stretch_');A.note='this motion has no full windup in the game files, so the stretch is shown'}}
  if(nm===A.name&&A.a)return;A.name=nm;A.a=null;A.r=null;A.h=null;A.t=0;A.err='';A.refit=true;
  try{const x=await anmGet(nm);A.a=x.a;A.r=x.r;A.h=x.h}catch(e){A.err=e.message}}
function mvAnimFit(r){const A=MV.anim;if(!A.a||!r.body)return;let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];const s=A.mirror?-1:1;
  for(let i=0;i<=16;i++){const tt=A.a.dur*i/16,fr=anmSample(A.a,tt),ro=A.r?anmSample(A.r,tt):null,{W}=anmPose(r.body,fr,ro);
    const pts=W.filter(Boolean).map(m=>[m[12],m[13],m[14]]);if(mvAnimBat()&&W[39])pts.push(m4pt(W[39],0,5.8,0))
    for(const q of pts){const x=s*q[0],y=q[1],z=q[2];mn=[Math.min(mn[0],x),Math.min(mn[1],y),Math.min(mn[2],z)];mx=[Math.max(mx[0],x),Math.max(mx[1],y),Math.max(mx[2],z)]}}
  if(mn[0]>1e8)return;A.follow=Math.max(mx[0]-mn[0],mx[2]-mn[2])>9;if(A.follow){MV.viewer.view({size:Math.max(13,mx[1]+1.5),floor:0,focus:null});return}const h=mx[1]-Math.min(0,mn[1])+1.2;MV.viewer.view({center:[(mn[0]+mx[0])/2,(Math.min(0,mn[1])+mx[1]+.6)/2,(mn[2]+mx[2])/2],size:Math.max(h,mx[0]-mn[0]+1.2,mx[2]-mn[2]+1.2),floor:0,focus:null})}
function mvAnimApply(){const A=MV.anim,r=MV.last;if(!A.kind||!A.a||!r||!r.body||!MV.viewer)return;const t=Math.min(A.t,A.a.dur),fr=anmSample(A.a,t),ro=A.r?anmSample(A.r,t):null,ha=A.h?anmSample(A.h,t):null,{W,D}=anmPose(r.body,fr,ro,ha);
  for(const m of r.meshes){const s=m.sk;if(!s)continue;let xf=s.xf;if(s.bone!=null){const B=s.bone===39||s.bone===61?W[s.bone]:D[s.bone];if(!B)continue;xf=xf?m4mul(B,xf):B}
    skinInto(s.prep||skinPrep(s.model,s.shape,s.d),s.skin?D:null,xf,A.mirror,m.pos,m.nrm)}
  if(A.follow&&W[2]){const sz=MV.viewer.st.size||13;MV.viewer.view({center:[(A.mirror?-1:1)*W[2][12],sz*.45,W[2][14]]})}
  MV.viewer.update()}
function mvAnimLoop(){if(MV.animRaf)return;let last=performance.now();
  const tick=now=>{const A=MV.anim;if(!A.kind){MV.animRaf=null;return}MV.animRaf=requestAnimationFrame(tick);const dt=Math.min(.1,(now-last)/1000);last=now;
    if(!A.a||!MV.canvas||!MV.canvas.isConnected||!MV.last||!MV.last.body)return;
    if(A.playing){A.t+=dt*A.speed;const hold=A.kind==='stance'||/wiggle|loop|idle/.test(A.name)?0:.7;if(A.t>A.a.dur+hold)A.t=0}
    if(A.playing||A.dirty){A.dirty=false;mvAnimApply();const sc=$('#mvScrub');if(sc&&document.activeElement!==sc)sc.value=Math.round(Math.min(1,A.t/A.a.dur)*1000)}};
  MV.animRaf=requestAnimationFrame(tick)}
function mvAnimInfo(){const el=$('#mvAnimInfo'),A=MV.anim;$$('.mvplay').forEach(x=>x.style.display=A.kind?'':'none');if(!el)return;
  if(!A.kind){el.textContent='';return}
  if(A.err){el.innerHTML='<span class="bad">'+esc(A.err)+'</span>';return}
  if(!A.a){el.innerHTML='<span class="spin"></span> Loading the animation…';return}
  el.innerHTML=`<code>${esc(A.name)}</code> · ${A.a.dur.toFixed(2)} s · ${A.a.nf} frames${A.mirror?' · mirrored for a left-hander (lettering on the shirt reads backwards)':''}${A.note?' · '+esc(A.note):''}`}
function mvAnimStart(p,kind){const A=MV.anim;A.kind=kind;A.playing=true;A.refit=true;A.name='';if(kind)MV.ov.mode=(kind==='stance'||kind==='swing'||(kind==='other'&&animCat(A.other||'')==='bat'))?'bat':'field';$$('.mvany').forEach(x=>x.style.display=kind==='other'?'':'none');
  const sel=$('#mvAnim');if(sel)sel.value=kind;$$('#mvMode [data-mode]').forEach(x=>x.classList.toggle('on',x.dataset.mode===MV.ov.mode));const pb=$('#mvPlay');if(pb)pb.textContent='Pause';mvAnimInfo();mvUpdate(p)}

/* ---------- look & gear ---------- */
let lookCnt=null;
function lookCounts(P){if(lookCnt&&lookCnt.b===P.b&&lookCnt.v===S.undo.length)return lookCnt.c;const c={};APF.forEach(f=>c[f.o]=new Map());
  P.meta.offs.forEach(o=>{if(!P.b[o+5]&&!P.b[o+21])return;APF.forEach(f=>{const v=P.b[o+f.o];c[f.o].set(v,(c[f.o].get(v)||0)+1)})});lookCnt={b:P.b,v:S.undo.length,c};return c}
const CONF={hi:'clear',md:'probable',lo:'guess'};
function lookHtml(p,P){const cnt=lookCounts(P);
  const row=f=>{const v=P.b[p.off+f.o],n=cnt[f.o].get(v)||0,mixed=f.pair!=null&&P.b[p.off+f.pair]!==v;
    const ctl=f.e?`<select data-ak="${f.o}">${opts(f.e,v)}</select>`:`<input type="number" min="0" max="255" data-ak="${f.o}" value="${v}" style="max-width:96px">`;
    return `<tr><td>${esc(f.l)}<span class="conf ${f.c}" title="How sure the label is">${CONF[f.c]}</span>${f.n?`<br><span class="tag">${esc(f.n)}</span>`:''}${mixed?`<br><span class="tag bad">Legs differ (right leg is ${P.b[p.off+f.pair]}); choosing a value sets both.</span>`:''}</td><td><div class="row" style="gap:8px;flex-wrap:nowrap">${ctl}<span class="tag" style="white-space:nowrap">${n} player${n===1?'':'s'} use ${v}</span></div></td></tr>`};
  const tbl=g=>`<table class="gear"><tbody>${APF.filter(f=>f.g===g).map(row).join('')}</tbody></table>`;
  return `<h3>Look &amp; gear</h3>
   <p class="note" style="margin:0 0 8px">The game doesn’t document these bytes; they were decoded from patterns across all ${P.meta.n} players, so each label says how sure it is. The quickest way to dress a new player is to copy everything from someone who already looks right, then fine-tune. The face picture itself is separate (Copy face, above).</p>
   <div class="row" style="margin-bottom:8px"><input id="lkFrom" list="plist" placeholder="Copy look &amp; gear from another player…" style="flex:1;min-width:240px"><button id="lkCopy">Copy look &amp; gear</button></div>
   <h3 style="font-size:15px">Skin, face &amp; body</h3>${tbl('look')}
   <h3 style="font-size:15px">Gear &amp; accessories</h3>${tbl('gear')}
   <details style="margin-top:8px"><summary>Animations &amp; celebrations (guesses)</summary>${tbl('anim')}</details>`}
function bindLook(p,P){
  $$('[data-ak]').forEach(el=>el.onchange=()=>{const v=Math.round(+el.value);if(!(v>=0&&v<=255))return toast('Enter 0–255');const o=+el.dataset.ak,f=APF.find(x=>x.o===o);
    if(f&&f.pair!=null){const lo=Math.min(o,f.pair);const bytes=P.b.slice(p.off+lo,p.off+Math.max(o,f.pair)+1);bytes[o-lo]=v;bytes[f.pair-lo]=v;write('players',p.off+lo,bytes)}else write('players',p.off+o,[v]);renderPlayers()});
  const b=$('#lkCopy');if(b)b.onclick=()=>{const src=idFrom($('#lkFrom').value);const sp=src&&getP(src);if(!sp)return toast('Pick the player to copy from');if(src===p.id)return toast('Pick a different player');
    write('players',p.off+LOOK_RANGE[0],P.b.slice(sp.off+LOOK_RANGE[0],sp.off+LOOK_RANGE[1]));renderPlayers();toast(`Copied skin, body and gear from ${esc(pName(sp))}. Undo with Ctrl+Z.`)}}

/* ---------- profile photo ---------- */
async function imageToPx(file,w,h){const img=await createImageBitmap(file),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  const s=Math.max(w/img.width,h/img.height),dw=img.width*s,dh=img.height*s;g.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);return g.getImageData(0,0,w,h).data}
const pickImage=()=>new Promise(r=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>r(i.files[0]||null);i.click()});
/* ---------- player photos from the 3D model: head and shoulders in his uniform and cap, transparent background (like the game's own 256×256 renders) ---------- */
/* framing measured from the game's own photos (e.g. P06401): cap top ~4% from the top, eyes just below the middle, head turned ~25° to his left,
   camera a little below eye level so the underside of the brim shows, moderate perspective */
const PH3_DEF={yaw:.42,zoom:1,pitch:-.06};
const PH3={canvas:null,viewer:null,...PH3_DEF,cap:true,lit:true};
async function photoRender(p,o={}){o={...PH3,...o};const R=512;
  if(!PH3.canvas){PH3.canvas=document.createElement('canvas');PH3.canvas.width=R;PH3.canvas.height=R;PH3.canvas.style.cssText=`width:${R}px;height:${R}px;position:fixed;left:-${R*2}px;top:0`;document.body.appendChild(PH3.canvas);PH3.viewer=Player3D.create(PH3.canvas)}
  const v=PH3.viewer;if(!v.ok)throw Error('WebGL is not available');
  const ov={mode:'field',pose:'relaxed',body:'auto',helmet:'auto',parts:{cap:o.cap,catcherGear:false,fieldGlove:false,battingGloves:false,helmet:false,frontNumber:false}};
  const sc=await mvScene(p,0,{still:true,ov,gen:()=>0});if(!sc||!sc.meshes.length)throw Error('could not build the 3D player');
  const ms=sc.meshes.map(m=>({...m}));v.set(ms);v.st.noFloor=true;v.st.lit=o.lit?1:0;
  // frame on his eyes and the top of his cap, the way the game's photos are framed
  const bb=(f)=>{let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],sm=[0,0,0],n=0;for(const m of ms){if(!f(m))continue;for(let i=0;i<m.pos.length;i+=3){for(let k=0;k<3;k++){const q=m.pos[i+k];if(q<mn[k])mn[k]=q;if(q>mx[k])mx[k]=q;sm[k]+=q}n++}}return n?{mn,mx,c:sm.map(x=>x/n)}:null};
  const head=bb(m=>/^basehead/.test(m.key)),eyes=bb(m=>/^[lr]eye/.test(m.key)),gear=bb(m=>m.push>0);if(!head)throw Error('no head in the 3D model');
  const eyeY=eyes?eyes.c[1]:head.mx[1]-.38*(head.mx[1]-head.mn[1]),capTop=gear?gear.mx[1]:head.mx[1]+.14;
  const viewH=(capTop-eyeY)/.44/o.zoom,fov=22*Math.PI/180,D=viewH/2/Math.tan(fov/2),fwd=PH3_FWD;
  const cosY=Math.cos(o.yaw),sinY=Math.sin(o.yaw),dir=[fwd[0]*cosY-fwd[2]*sinY,0,fwd[0]*sinY+fwd[2]*cosY],rt=[dir[2],0,-dir[0]],sh=.1*viewH*Math.sign(o.yaw||0)*Math.min(1,Math.abs(o.yaw)/.42),tgt=[head.c[0]+rt[0]*sh,eyeY+.01*viewH,head.c[2]+rt[2]*sh];
  const cp=Math.cos(o.pitch),sp=Math.sin(o.pitch),eye=[tgt[0]+dir[0]*D*cp,tgt[1]+sp*D,tgt[2]+dir[2]*D*cp];
  v.st.cam={eye,fwd:[tgt[0]-eye[0],tgt[1]-eye[1],tgt[2]-eye[2]],fov,near:D*.3,far:D*3};
  const grab=bg=>{v.st.bg=bg;v.shot();const c=document.createElement('canvas');c.width=R;c.height=R;const g=c.getContext('2d');g.drawImage(PH3.canvas,0,0);return g.getImageData(0,0,R,R).data};
  const B=grab([0,0,0]),Wt=grab([1,1,1]);
  // difference matting, then a 2×2 alpha-weighted downsample to 256
  const S2=R/2,out=new Uint8ClampedArray(S2*S2*4);
  for(let y=0;y<S2;y++)for(let x=0;x<S2;x++){let r=0,gg=0,bb=0,a=0;for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const i=((y*2+dy)*R+x*2+dx)*4;
      const al=Math.max(0,Math.min(1,1-((Wt[i]-B[i])+(Wt[i+1]-B[i+1])+(Wt[i+2]-B[i+2]))/765));r+=B[i];gg+=B[i+1];bb+=B[i+2];a+=al}
    const j=(y*S2+x)*4,A=a/4;out[j]=A>.003?r/4/A:255;out[j+1]=A>.003?gg/4/A:255;out[j+2]=A>.003?bb/4/A:255;out[j+3]=Math.round(A*255)}
  return {px:out,w:S2,h:S2}}
let PH3_FWD=[0,0,1];
async function photoSave(p,px){const a=await photoArc();if(!a)throw Error('photos.big is not available');const N=photoNaming(a);if(!N)throw Error('photos.big names don’t follow player IDs, so a new photo can’t be named');
  let i=N.map.get(p.id);if(i==null){const like=a.t.ents[N.map.values().next().value];i=archiveInsert(a,N.make(p.id),like.comp,like)}
  const d=await fullEntry(a,i);await setEntryPixels(a,i,(d.w===256&&d.h===256)?px:pxResize(px,256,256,d.w,d.h));return i}
function photo3dOpen(p){const el=document.createElement('div');el.className='fpick';document.body.appendChild(el);let busy=false,last=null;
  const draw=async()=>{if(busy)return;busy=true;const st=el.querySelector('#p3s');if(st)st.innerHTML='<span class="spin"></span> Rendering…';
    try{last=await photoRender(p);const c=el.querySelector('#p3cv');if(c)drawTo(c,last.px,last.w,last.h);if(st)st.textContent='256 × 256 · transparent background'}catch(e){if(st)st.innerHTML='<span class="bad">'+esc(e.message)+'</span>'}busy=false};
  el.innerHTML=`<div class="box p3box"><div class="hd"><b>Photo from the 3D model · ${esc(pName(p))}</b><span class="grow"></span><button id="p3x" class="ghost">Close</button></div>
    <div class="p3body"><div class="p3pv checker"><canvas id="p3cv" width="256" height="256"></canvas></div>
      <div class="p3side"><label class="f slider"><span>Turn</span><div class="sl"><input type="range" id="p3yaw" min="-0.8" max="0.8" step="0.02" value="${PH3.yaw}"><output></output></div></label>
        <label class="f slider"><span>Zoom</span><div class="sl"><input type="range" id="p3zoom" min="0.7" max="1.6" step="0.02" value="${PH3.zoom}"><output></output></div></label>
        <label class="f slider"><span>Camera height</span><div class="sl"><input type="range" id="p3pitch" min="-0.3" max="0.3" step="0.01" value="${PH3.pitch}"><output></output></div></label>
        <button id="p3def" class="ghost" style="justify-self:start">Game’s framing</button>
        <label class="chk"><input type="checkbox" id="p3cap"${PH3.cap?' checked':''}> Cap</label><label class="chk"><input type="checkbox" id="p3lit"${PH3.lit?' checked':''}> Studio lighting</label>
        <label class="chk"><input type="checkbox" id="p3flip"${PH3_FWD[2]<0?' checked':''}> Face the other way (if you see his back)</label>
        <p class="tag" id="p3s"></p>
        <div class="btns g2"><button id="p3use" class="pri">Use this photo</button><button id="p3png" class="ghost">Export PNG</button></div>
        <p class="note">Uses his face, skin, uniform and cap from the game files, like the game’s own player renders. The settings are kept for the next player.</p>
        <h4 style="margin:14px 0 4px">All at once</h4><button id="p3all">Make photos for every player without one…</button><p class="tag" id="p3allS"></p></div></div></div>`;
  const close=()=>el.remove();el.querySelector('#p3x').onclick=close;el.onclick=e=>{if(e.target===el)close()};
  const bind=(id,k)=>{const s=el.querySelector(id),o=s.nextElementSibling;const show=()=>o.textContent=(+s.value).toFixed(2);show();s.oninput=show;s.onchange=()=>{PH3[k]=+s.value;draw()}};
  bind('#p3yaw','yaw');bind('#p3zoom','zoom');bind('#p3pitch','pitch');
  el.querySelector('#p3def').onclick=()=>{Object.assign(PH3,PH3_DEF);for(const [id,k] of [['#p3yaw','yaw'],['#p3zoom','zoom'],['#p3pitch','pitch']]){const s=el.querySelector(id);s.value=PH3[k];s.oninput()}draw()};
  el.querySelector('#p3cap').onchange=e=>{PH3.cap=e.target.checked;draw()};el.querySelector('#p3lit').onchange=e=>{PH3.lit=e.target.checked;draw()};
  el.querySelector('#p3flip').onchange=e=>{PH3_FWD=e.target.checked?[0,0,-1]:[0,0,1];draw()};
  el.querySelector('#p3png').onclick=async()=>{if(last)download((pName(p)||'player').replace(/\W+/g,'_')+'.png',await pngBytes(last.px,last.w,last.h))};
  el.querySelector('#p3use').onclick=async()=>{if(!last)return;try{await photoSave(p,last.px);renderTop();toast('Photo set. Save all to write photos.big.');close();renderPlayers()}catch(e){toast('<b>Could not save the photo:</b> '+esc(e.message),7000)}};
  el.querySelector('#p3all').onclick=async e=>{const a=await photoArc(),N=a&&photoNaming(a);if(!N)return toast('photos.big names don’t follow player IDs');
    const P=S.f.players,todo=P.meta.offs.map(o=>readPlayer(P.b,o)).filter(q=>(q.first||q.last)&&!N.map.has(q.id));const bt=e.target,stx=el.querySelector('#p3allS');
    if(!todo.length)return stx.textContent='Every named player already has a photo.';if(bt.dataset.sure!=='1'){bt.dataset.sure='1';bt.textContent=`Make ${todo.length} photos (click again)`;return}
    bt.disabled=true;let k=0,fail=0;for(const q of todo){if(!el.isConnected)break;stx.innerHTML=`<span class="spin"></span> ${k+1} / ${todo.length}: ${esc(pName(q))}`;try{const r=await photoRender(q);await photoSave(q,r.px)}catch(_){fail++}k++}
    renderTop();if(S.tab==='players')renderPlayers();stx.textContent=`Made ${k-fail} photos${fail?` (${fail} failed)`:''}. Save all to write photos.big.`;bt.disabled=false;bt.textContent='Make photos for every player without one…';delete bt.dataset.sure};
  draw()}

async function fillPhoto(p){const box=$('#photoBox');if(!box)return;
  try{const a=await photoArc();if(!a||!$('#photoBox')||S.player!==p.id)return;const N=photoNaming(a),bx=$('#photoBox');
    if(!N){bx.innerHTML=`<span class="tag">photos.big has ${a.t.n} pictures, but their names don’t match player IDs or names, so they can’t be linked to players automatically. You can still edit them in Textures.</span><button id="phOpen">Open photos.big</button>`;$('#phOpen').onclick=()=>go('textures',{tgrp:'logos',fsel:PHOTO_P});return}
    const i=N.map.get(p.id),e=i!=null?a.t.ents[i]:null;
    bx.innerHTML=`${e?'<canvas id="phCv" width="96" height="96"></canvas>':'<div style="width:96px;height:96px;border-radius:10px;border:1px dashed var(--line);display:grid;place-items:center" class="tag">no photo</div>'}
     <div style="flex:1;min-width:260px"><div class="tag">${e?`<code>${esc(e.name)}</code> in photos.big${a.edited.has(i)?' · <b class="ok">edited, not saved</b>':''}`:`No photo for this player yet. Photos are ${N.desc}; a new one would be <code>${esc(N.make(p.id))}</code>.`}</div>
      <div class="row" style="margin-top:6px">${mvHas()?`<button id="ph3d"${e?'':' class="pri"'}>Make from 3D model…</button>`:''}${e?'<button id="phEdit">Edit photo</button><button id="phImp">Replace with image…</button><button id="phPng" class="ghost">Export PNG</button>':'<button id="phAdd">Add photo from image…</button>'}<button id="phOpen" class="ghost">Open photos.big</button></div>
      <div class="row" style="margin-top:6px"><input id="phFrom" list="plist" placeholder="Copy photo from another player…" style="flex:1;min-width:200px"><button id="phCopy">Copy photo</button></div></div>`;
    const done=msg=>{renderTop();toast(msg+' Press Save all to write photos.big.');fillPhoto(p)};
    $('#phOpen').onclick=()=>go('textures',{tgrp:'logos',fsel:PHOTO_P,aq:e?e.name:''});const p3=$('#ph3d');if(p3)p3.onclick=()=>photo3dOpen(p);
    if(e){const d=await fullEntry(a,i),c=$('#phCv');if(c&&d.kind==='tex')drawTo(c,d.px,d.w,d.h,96);
      $('#phEdit').onclick=async()=>{const d2=await fullEntry(a,i),out=await ImageEditor.open({title:pName(p)+' · photo',w:d2.w,h:d2.h,px:d2.px,orig:d2.px,alpha:d2.inf.fmt!=='DXT1'});if(out){await setEntryPixels(a,i,out);done('Photo updated.')}};
      $('#phImp').onclick=async()=>{const f=await pickImage();if(!f)return;try{const d2=await fullEntry(a,i);await setEntryPixels(a,i,await imageToPx(f,d2.w,d2.h));done('Photo replaced.')}catch(_){toast('Could not read that image')}};
      $('#phPng').onclick=async()=>{const d2=await fullEntry(a,i);download(e.name.replace(/\.\w+$/,'')+'.png',await pngBytes(d2.px,d2.w,d2.h))}}
    else $('#phAdd').onclick=async()=>{const f=await pickImage();if(!f)return;const like=a.t.ents[N.map.values().next().value];
      try{const px0=await createImageBitmap(f);px0.close&&px0.close()}catch(_){return toast('Could not read that image')}
      const ni=archiveInsert(a,N.make(p.id),like.comp,like);const d2=await fullEntry(a,ni);await setEntryPixels(a,ni,await imageToPx(f,d2.w,d2.h));done('Photo added.')};
    $('#phCopy').onclick=()=>{const src=idFrom($('#phFrom').value),si=src!=null?N.map.get(src):null;if(!src||!getP(src))return toast('Pick the player whose photo to copy');if(si==null)return toast(esc(pName(getP(src)))+' has no photo to copy');
      const comp=a.t.ents[si].comp;
      if(e){const old=e.comp,was=a.edited.has(i);e.comp=comp.slice();a.edited.add(i);delete a.cache[i];delete a.thumbs[i];invalidateThumbs(a.p);
        S.undo.push({label:a.name,undo:()=>{e.comp=old;const j=a.t.ents.indexOf(e);if(j>=0){if(!was)a.edited.delete(j);delete a.cache[j]}invalidateThumbs(a.p)}})}
      else archiveInsert(a,N.make(p.id),comp,a.t.ents[si]);
      done(`Copied the photo of ${esc(pName(getP(src)))}.`)};
  }catch(err){const bx=$('#photoBox');if(bx)bx.innerHTML=`<span class="bad">${esc(err.message)}</span>`}}

/* ---------- announcer name call ---------- */
/* ---------- player name calls (PA announcer, paname bank) ----------
   Recordings are numbered in the same order as the player IDs they belong to, so a few known pairs predict where any player's call sits.
   Pairs the user confirms are kept on this PC and sharpen the guesses. */
const NAMECALL_SEEDS={4288:20913,5132:20957,5164:20959,5275:20973,5400:20990,5406:20991,7143:21305,7455:21379};
function nameCalls(){let u={};try{u=JSON.parse(localStorage.getItem('b2e.nameCalls')||'{}')}catch(_){}return Object.assign({},NAMECALL_SEEDS,u)}
function nameCallSet(pid,sid){let u={};try{u=JSON.parse(localStorage.getItem('b2e.nameCalls')||'{}')}catch(_){}if(sid==null){u[pid]=null}else u[pid]=sid;try{localStorage.setItem('b2e.nameCalls',JSON.stringify(u))}catch(_){}}
async function panameBank(){const st=await audioState().catch(()=>null),b=st&&st.banks.find(x=>x.label==='paname');if(!b)return null;const files=await bankFiles(b);if(!files)return {st,b,files:null};
  const sids=[],bySid=new Map();for(const r of b.info.recs){const n=files.get(r.off);if(!n)continue;const sid=parseInt(n,10);if(!isNaN(sid)){sids.push(sid);bySid.set(sid,r)}}sids.sort((x,y)=>x-y);return {st,b,files,sids,bySid}}
function nameCallGuess(pid,sids,known){const pids=S.f.players.meta.offs.map(o=>readPlayer(S.f.players.b,o).id).sort((x,y)=>x-y),rk=v=>{let lo=0,hi=pids.length;while(lo<hi){const m=(lo+hi)>>1;if(pids[m]<v)lo=m+1;else hi=m}return lo};
  const si=new Map(sids.map((s,i)=>[s,i])),A=Object.entries(known).filter(([pp,s])=>s!=null&&si.has(s)&&+pp!==pid).map(([pp,s])=>[rk(+pp),si.get(s)]).sort((x,y)=>x[0]-y[0]);if(!A.length)return [];
  const x=rk(pid);let lo=null,hi=null;for(const a of A){if(a[0]<=x)lo=a;else if(!hi)hi=a}
  let pred,gap;if(lo&&hi){pred=lo[1]+(x-lo[0])*(hi[1]-lo[1])/Math.max(1,hi[0]-lo[0]);gap=Math.min(x-lo[0],hi[0]-x)}
  if(!(lo&&hi)&&Math.min(lo?x-lo[0]:1e9,hi?hi[0]-x:1e9)>40)return null;
  if(lo&&hi);else if(lo){const p2=A.length>1?A[A.length-2]:null,sl=p2&&lo[0]>p2[0]?(lo[1]-p2[1])/(lo[0]-p2[0]):.75;pred=lo[1]+(x-lo[0])*sl;gap=x-lo[0]}
  else{const n2=A[1],sl=n2?(n2[1]-hi[1])/Math.max(1,n2[0]-hi[0]):.75;pred=hi[1]-(hi[0]-x)*sl;gap=hi[0]-x}
  if(pred<-1||pred>sids.length)return null;
  const w=Math.max(3,Math.min(30,Math.round(2+gap*.25))),taken=new Set(Object.values(known)),out=[];
  for(let i=Math.max(0,Math.floor(pred-w));i<=Math.min(sids.length-1,Math.ceil(pred+w));i++)if(!taken.has(sids[i]))out.push([sids[i],Math.abs(i-pred)]);
  return out.sort((a,b)=>a[1]-b[1]).map(a=>a[0])}
/* a record's last two words: PS3 has 0 and the size again; Xbox 360 has the play region in samples (384 and the decoded length
   in stereo banks, 0 and 0 in mono ones), so a re-pointed cue takes them from the source recording's own record */
function cueTail(b,put,src){if(b.info.stride<24)return;if(!AUD_XMA)return put(20,src.size);
  const q=src.play?null:b.info.recs.find(x=>x.off===src.off&&x.size===src.size),pl=src.play||(q?[q.p4,q.p5]:[0,0]);put(16,pl[0]);put(20,pl[1])}
function cueRepoint(a,b,r,src){const comp=a.t.ents[b.k].comp;if(a.orig[b.k]===comp)a.orig[b.k]=comp.slice();const old=comp.slice(r.o+4,r.o+b.info.stride),wasEd=a.edited.has(b.k);
  const put=(o,v)=>comp.set(be32(v),r.o+o);put(4,src.off);put(8,src.size);put(12,src.fmt);cueTail(b,put,src);
  const same=a.orig[b.k].every((v,i)=>v===comp[i]);if(same)a.edited.delete(b.k);else a.edited.add(b.k);
  S.undo.push({label:'cache.big',undo:()=>{comp.set(old,r.o+4);if(!wasEd)a.edited.delete(b.k);else a.edited.add(b.k)}});renderTop()}
/* XMA banks: a whole recording that decodes to silence (pa.big and announce.big keep some; the name banks don't) */
async function xmaSilentRec(b){if(b.xmaSilent!==undefined)return b.xmaSilent;const recs=b.info.recs.filter(r=>recInfo(r.fmt).xma&&r.size>0&&r.size<=8192).sort((x,y)=>x.off-y.off).slice(0,300);
  for(const r of recs){try{const f=recInfo(r.fmt),d=await FS.range(b.data,r.off,r.size),pcm=XMA.decode(d,f.ch,f.rate);let pk=0;for(const c of pcm)for(const v of c)if(Math.abs(v)>pk)pk=Math.abs(v);
    if(pcm[0].length>=.1*XMA.stdRate(f.rate)&&pk<1e-4)return b.xmaSilent={off:r.off,size:r.size,fmt:r.fmt}}catch(_){}}
  return b.xmaSilent=null}
/* ---------- muting a cue: point it at a short run of silent ATRAC3 frames that already exist in the bank (no audio data is written) ---------- */
async function silentClip(b){if(b.silent)return b.silent;if(!b.data)throw Error(b.label+'.big was not found in the audio folder');
  if(AUD_XMA){const r=await xmaSilentRec(b);if(r)return b.silent=r;throw Error('no silent recording was found in '+b.label+'.big (the desktop app adds one)')}
  const recs=b.info.recs.filter(r=>recInfo(r.fmt).atrac&&r.size>0).slice(0,120);
  const scan=async(r,th,tail)=>{const f=recInfo(r.fmt),fb=192*f.ch,tot=Math.floor(r.size/fb),nf=Math.min(tot,28);if(nf<4)return null;
    const start=tail?r.off+(tot-nf)*fb:r.off,bytes=await FS.range(b.data,start,nf*fb);if(!bytes||bytes.length<nf*fb)return null;
    const ch=await ATRAC3.decodeAsync(bytes,f.ch,192),peak=i=>{let m=0;for(const c of ch)for(let s=i*1024;s<Math.min(c.length,(i+1)*1024);s++){const v=Math.abs(c[s]);if(v>m)m=v}return m};
    const need=Math.ceil(.12*f.rate/1024),want=Math.ceil(.3*f.rate/1024);
    if(!tail){let run=0;while(run<nf&&peak(run)<th)run++;if(run>=need){const k=Math.min(run,want);return {off:start,size:k*fb,fmt:r.fmt}}}
    else{let run=0;while(run<nf-1&&peak(nf-1-run)<th)run++;if(run>=need+1){const k=Math.min(run-1,want);return {off:start+(nf-k)*fb,size:k*fb,fmt:r.fmt}}}return null};
  for(const th of [.003,.008])for(const tail of [false,true])for(const r of recs){try{const x=await scan(r,th,tail);if(x)return b.silent=x}catch(_){}}
  throw Error('no silent stretch was found in '+b.label+'.big')}
const cueMuted=(now,r)=>(now.off!==r.off||now.size!==r.size)&&recSecs(now.size,now.fmt)<.45;
let ORIGN=null;
async function origNames(){if(ORIGN)return ORIGN;const m=new Map(),P=S.f.players;let b=null;
  if(NATIVE){try{const r=await fetch('/api/original?p='+encodeURIComponent('database/players.bcd'),{headers:{'X-Token':TOKEN}});if(r.ok)b=new Uint8Array(await r.arrayBuffer())}catch(_){}}
  if(!b&&P)b=P.orig;if(b){try{const meta=parsePlayers(b);for(const o of meta.offs){const p=readPlayer(b,o);m.set(p.id,pName(p))}}catch(_){}}return ORIGN=m}
async function fillAnn(p){const box=$('#annBox');if(!box)return;const name=pName(p);
  const link=`<a href="#" id="annGo">Announcer &amp; audio</a>`,bind=()=>{const g=$('#annGo');if(g)g.onclick=ev=>{ev.preventDefault();AUD.bank='paname.$$$';AUD.q='';go('audio')}};
  box.innerHTML='<b>PA name call:</b> <span class="spin"></span>';
  const [B,ON]=await Promise.all([panameBank(),origNames()]);if(!$('#annBox'))return;
  if(!B){box.innerHTML=`<b>PA name call:</b> needs <code>audio/cache.big</code>. ${link}`;bind();return}
  if(!B.files){box.innerHTML=`<b>PA name call:</b> load <code>audio/paname.big</code> as well to find and play his call. ${link}`;bind();return}
  const was=(ON.get(p.id)||'').trim(),replaced=was&&was.toLowerCase()!==name.trim().toLowerCase();
  const known=nameCalls(),mine=known[p.id],{st,b,bySid}=B,play=(sid,btn)=>{const r=bySid.get(sid);if(!r)return;const now=recNow(st.a,b,r);audioPlay(b,now.off,now.size,now.fmt,btn)};
  const btn='style="min-height:28px;padding:2px 10px"';
  const mute=async(r,bt)=>{if(bt){bt.disabled=true;bt.innerHTML='<span class="spin"></span> Finding silence…'}
    try{const how=await muteCue(st,b,r);toast(how==='both'?'Muted: his PA call now plays a moment of silence. Save all writes paname.big’s index and cache.big.':'Muted in cache.big. Save all to write it.',6000);fillAnn(p)}
    catch(e){toast('<b>Could not mute:</b> '+esc(e.message),7000);if(bt){bt.disabled=false;bt.textContent='Mute his call'}}};
  const wasNote=replaced?`<div class="ncwas">This slot was <b>${esc(was)}</b> in the original game, so its PA call says <i>${esc(was)}</i>, not <i>${esc(name)}</i>.</div>`:'';
  if(mine!=null&&bySid.has(mine)){const r=bySid.get(mine),now=recNow(st.a,b,r),moved=now.off!==r.off||now.size!==r.size,muted=cueMuted(now,r),okBank=muted?await bankMuted(b,r):true;if(!$('#annBox'))return;
    const lab=(audLabels().paname||{})[mine];
    box.innerHTML=`${wasNote}<b>PA name call:</b> recording <b>${mine}</b>${lab&&lab!==name?` <span class="tag">(${esc(lab)})</span>`:''}
      ${muted?`<span class="ncmuted">🔇 muted</span>${okBank?'':' <span class="bad">only half muted: an older version changed cache.big but not paname.big</span>'}`:`<button class="ghost" data-ncp="${mine}" ${btn}>▶</button>${moved?' <span class="ok">re-pointed</span>':''}`}
      <span class="tag">${NAMECALL_SEEDS[p.id]===mine?'(known)':'(confirmed)'}</span>
      <div class="row ncrow">${muted?`${okBank?'':`<button id="ncMute" class="pri" ${btn}>Finish muting</button>`}<button id="ncRev" ${btn}>Unmute</button>`:`<button id="ncMute" ${btn}${replaced?' class="pri"':''}>Mute his call</button>${moved?`<button id="ncRev" class="ghost" ${btn}>Revert</button>`:''}`}
        <span class="tag">or make it say recording</span><input id="ncUse" placeholder="number" style="max-width:96px;min-height:28px;padding:2px 8px">
        <button class="ghost" id="ncForget" ${btn}>Wrong recording</button><span class="grow"></span>${link}</div>`;
    $$('[data-ncp]').forEach(bt=>bt.onclick=()=>play(+bt.dataset.ncp,bt));
    $('#ncForget').onclick=()=>{nameCallSet(p.id,null);fillAnn(p)};
    const mb=$('#ncMute');if(mb)mb.onclick=()=>mute(r,mb);
    $('#ncUse').onchange=e=>{const v=parseInt(e.target.value,10),src=bySid.get(v);if(!src)return toast('No recording '+esc(e.target.value)+' in paname');cueRepoint(st.a,b,r,{off:src.off,size:src.size,fmt:src.fmt});toast(`His call now plays recording ${v}. Save all to write cache.big.`);fillAnn(p)};
    const rv=$('#ncRev');if(rv)rv.onclick=async()=>{if(muted)await unmuteCue(st,b,r);else cueRepoint(st.a,b,r,{off:r.off,size:r.size,fmt:r.fmt});fillAnn(p)};bind();return}
  const who=replaced?was:name;
  const confirm=sid=>{nameCallSet(p.id,sid);const L=audLabels();(L.paname=L.paname||{})[sid]=who;audSaveLabels(L);toast(`Saved: recording ${sid} says ${esc(who)}.`);fillAnn(p)};
  const g=nameCallGuess(p.id,B.sids,known),cands=(g||[]).slice(0,10),manual=`<span class="row" style="display:inline-flex;gap:4px">Know the number? <input id="ncNum" placeholder="e.g. 20991" style="max-width:96px;min-height:28px;padding:2px 8px"><button class="ghost" id="ncTry" ${btn}>▶</button><button id="ncSave" ${btn}>That’s it</button></span>`;
  box.innerHTML=wasNote+(g&&cands.length?`<b>PA name call:</b> not identified yet. Recordings are numbered in player-ID order, so this slot’s call is most likely one of these. Listen and pick the one that says <i>${esc(who)}</i>${replaced?', then you can mute it':''}:
    <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">${cands.map(sid=>`<span class="ncc"><button class="ghost" data-ncp="${sid}" ${btn}>▶ ${sid}</button><button data-ncok="${sid}" ${btn} title="This recording says ${esc(who)}">This one</button></span>`).join('')}</div>
    <span class="tag">Each one you confirm makes the guesses for other players better. None of them? ${manual} ${link}</span>`
   :`<b>PA name call:</b> not identified, and this player ID is too far from any known call to guess (legends and newer players may have been recorded in another range, or not at all). ${manual} · ${link}`);
  const nn=$('#ncNum');if(nn){const val=()=>{const v=parseInt(nn.value,10);if(!B.bySid.has(v)){toast('No recording '+esc(nn.value)+' in paname');return null}return v};
    $('#ncTry').onclick=e=>{const v=val();if(v!=null)play(v,e.target)};$('#ncSave').onclick=()=>{const v=val();if(v!=null)confirm(v)}}
  $$('[data-ncp]').forEach(bt=>bt.onclick=()=>play(+bt.dataset.ncp,bt));
  $$('[data-ncok]').forEach(bt=>bt.onclick=()=>confirm(+bt.dataset.ncok));bind()}
/* ---------- play-by-play names (annoname bank). Not in player-ID order, so they are found by label; muting works per recording. ---------- */
const ANNO_SEEDS={13429:'Ryan Theriot',13441:'Willy Aybar',13471:'Aramis Ramirez',13570:'Curtis Granderson',13623:'Adam Jones'};
const annoLabels=()=>Object.assign({},ANNO_SEEDS,audLabels().annoname||{});
async function annoBank(){const st=await audioState().catch(()=>null),b=st&&st.banks.find(x=>x.label==='annoname');if(!b)return null;const files=await bankFiles(b);if(!files)return {st,b,files:null};
  const bySid=new Map();for(const r of b.info.recs){const n=files.get(r.off);if(!n)continue;const sid=parseInt(n,10);if(!isNaN(sid))bySid.set(sid,r)}return {st,b,files,bySid}}
async function fillPbp(p){const box=$('#pbpBox');if(!box)return;const name=pName(p).trim();box.innerHTML='<b>Play-by-play name:</b> <span class="spin"></span>';
  const [B,ON]=await Promise.all([annoBank(),origNames()]);if(!$('#pbpBox'))return;
  const link='<a href="#" id="pbpGo">Announcer &amp; audio</a>',bind=()=>{const g=$('#pbpGo');if(g)g.onclick=ev=>{ev.preventDefault();AUD.bank='annoname.$$$';AUD.q='';go('audio')}};
  if(!B){box.innerHTML='';return}
  if(!B.files){box.innerHTML=`<b>Play-by-play name:</b> load <code>audio/annoname.big</code> to find and play it. ${link}`;bind();return}
  const was=(ON.get(p.id)||'').trim(),last=s=>s.split(/\s+/).pop().toLowerCase(),L=annoLabels(),keys=[...new Set([name,was].filter(Boolean))];
  const hits=Object.entries(L).filter(([sid,l])=>B.bySid.has(+sid)&&keys.some(k=>{const a=String(l).toLowerCase();return a===k.toLowerCase()||a.split(/\s+/).pop()===last(k)})).map(([sid,l])=>({sid:+sid,l,old:was&&was.toLowerCase()!==name.toLowerCase()&&(String(l).toLowerCase()===was.toLowerCase()||String(l).toLowerCase().split(/\s+/).pop()===last(was))}));
  const {st,b,bySid}=B,btn='style="min-height:28px;padding:2px 10px"';
  if(!hits.length){box.innerHTML=`<b>Play-by-play name:</b> no recording in <code>annoname</code> is labelled <i>${esc(keys.map(last).join('</i> or <i>'))}</i> yet. These aren’t numbered in player order, so find it by listening on ${link} and type the name in its label; it then shows here with a Mute button.`;bind();return}
  box.innerHTML=`<b>Play-by-play name:</b> ${hits.map(h=>{const r=bySid.get(h.sid),now=recNow(st.a,b,r),muted=cueMuted(now,r);
    return `<span class="pbpi"><b>${h.sid}</b> <span class="tag">${esc(h.l)}${h.old?' · original player':''}</span> ${muted?'<span class="ncmuted">🔇 muted</span>':`<button class="ghost" data-pbpp="${h.sid}" ${btn}>▶</button>`} <button data-pbpm="${h.sid}" ${btn}${!muted&&h.old?' class="pri"':''}>${muted?'Unmute':'Mute'}</button></span>`}).join('')} <span class="tag">· ${link}</span>`;
  $$('[data-pbpp]').forEach(bt=>bt.onclick=()=>{const r=bySid.get(+bt.dataset.pbpp),now=recNow(st.a,b,r);audioPlay(b,now.off,now.size,now.fmt,bt)});
  $$('[data-pbpm]').forEach(bt=>bt.onclick=async()=>{const r=bySid.get(+bt.dataset.pbpm);bt.disabled=true;
    try{if(cueMuted(recNow(st.a,b,r),r))await unmuteCue(st,b,r);else{await muteCue(st,b,r);toast('Muted. Save all to write it.')}}catch(e){toast('<b>Could not mute:</b> '+esc(e.message),7000)}fillPbp(p)});bind()}
/* ---------- the game's speech database (data/audio/gasp.big): which recordings say which player's name ----------
   <voice>_bkt.txt buckets have an index keyword (batterID, pitcherID, …); their sound groups (<voice>_sg.txt) list samples, and each sample in
   <voice>_smp.txt has id = recording number and lid = the keyword's value, i.e. the PLAYER ID for player keywords. pa_a = PA announcer, comm = play-by-play. */
const GASP_P='audio/gasp.big';
const GASP_PK={batterID:'batting',incomingPlayerID:'entering the game',gameIntroFocusPlayer:'game intro',gameOutroFocusPlayer:'game wrap-up',pitcherID:'pitching',catchingFielderID:'fielding',
  throwingFielderID:'throwing',taggingFielderID:'tagging',focusRunnerID:'running',scoringRunnerID:'scoring',manAtFirstID:'on first',manAtSecondID:'on second',manAtThirdID:'on third',stealingPlayerID:'stealing',playerOfGameID:'player of the game'};
let GASP=null;
const gaspArc=()=>archiveFor(GASP_P);
async function loadGasp(){if(GASP)return GASP;if(!FS.has(GASP_P))return null;return GASP=(async()=>{const a=await gaspArc();if(!a)throw Error('gasp.big is not a container');
  const files={};for(const e of a.t.ents)files[e.name]=new TextDecoder('latin1').decode(e.comp);
  const blocks=t=>[...t.matchAll(/\{([^}]*)\}/g)].map(m=>{const d={};for(const mm of m[1].matchAll(/^\s*(\w+%?)\s*=[ \t]*([^\n]*)$/gm))d[mm[1]]=mm[2].trim();return d});
  const nums=s=>s?(s.split('#')[0].match(/-?\d+/g)||[]).map(Number):[];
  const out={byPid:new Map(),bySid:new Map()};
  for(const [voice,kind] of [['pa_a','pa'],['comm','comm']]){const B=files[voice+'_bkt.txt'],G=files[voice+'_sg.txt'],M=files[voice+'_smp.txt'];if(!B||!G||!M)continue;
    const sg=new Map(blocks(G).filter(x=>x.sid).map(x=>[+x.sid,nums(x.smp)])),lid=new Map(blocks(M).filter(x=>x.id&&x.lid&&x.lid!=='#0').map(x=>[+x.id,+x.lid]));out.off=out.off||new Set();
    for(const [k,v] of lid)if(v<0){lid.set(k,-v);out.off.add(k)}
    for(const bk of blocks(B)){const ind=bk.ind;if(!GASP_PK[ind])continue;for(const g of nums(bk.sgs))for(const s of sg.get(g)||[]){const pid=lid.get(s);if(pid==null)continue;
      let e=out.bySid.get(s);if(!e){e={sid:s,pid,kind,ctx:new Set(),off:out.off.has(s)};out.bySid.set(s,e);if(!out.byPid.has(pid))out.byPid.set(pid,{pa:[],comm:[]});out.byPid.get(pid)[kind].push(e)}e.ctx.add(ind)}}}
  for(const v of out.byPid.values())for(const k of ['pa','comm'])v[k].sort((x,y)=>x.sid-y.sid);return out})().catch(e=>{GASP=null;throw e})}
/* take a player's name lines out of (or back into) the speech tables: lid = -pid matches no player, so the game skips them like a created player's */
async function gaspSetPlayer(pid,on){const a=await gaspArc();if(!a)return 0;let n=0;
  for(const voice of ['pa_a','comm']){const i=a.t.ents.findIndex(e=>e.name===voice+'_smp.txt');if(i<0)continue;const old=a.t.ents[i].comp,txt=new TextDecoder('latin1').decode(old);
    const nt=txt.replace(/\{([^}]*)\}/g,(blk,body)=>{const lm=body.match(/(\blid\s*=\s*)(-?\d+)/);if(!lm||Math.abs(+lm[2])!==pid)return blk;const want=on?pid:-pid;if(+lm[2]===want)return blk;n++;return blk.replace(lm[0],lm[1]+want)});
    if(nt===txt)continue;const enc=new Uint8Array(nt.length);for(let k=0;k<nt.length;k++)enc[k]=nt.charCodeAt(k)&255;const ent=a.t.ents[i],wasEd=a.edited.has(i);
    ent.comp=enc;a.edited.add(i);if(a.orig[i].length===enc.length&&a.orig[i].every((v,k)=>v===enc[k]))a.edited.delete(i);
    S.undo.push({label:'gasp.big',undo:()=>{ent.comp=old;if(wasEd)a.edited.add(i);else a.edited.delete(i);GASP=null}})}
  GASP=null;renderTop();return n}
/* recording number → bank + cue, across the voice banks */
const VOICE_BANKS={pa:['paname'],comm:['annoname','announce']};
async function bankSidMap(b){if(b.sidMap)return b.sidMap;const files=await bankFiles(b),m=new Map();if(files)for(const r of b.info.recs){const n=files.get(r.off);if(n){const v=parseInt(n,10);if(!isNaN(v))m.set(v,r)}}return b.sidMap=m}
async function findRec(st,sid,kind){for(const lab of VOICE_BANKS[kind]){const b=st.banks.find(x=>x.label===lab);if(!b||!b.data)continue;const r=(await bankSidMap(b)).get(sid);if(r)return {b,r}}return null}
/* point a cue (bank index + cache.big) at another recording of the same bank */
async function pointCue(st0,b,r,src){cueRepoint(st0.a,b,r,src);if(!NATIVE)return;const st=await bankPatch(b),names=await bankOrigNames(b),nm=names.get(r.off),e=nm&&bpToc(st).byName.get(nm.toLowerCase());
  if(e&&(e.off!==src.off||e.size!==src.size))bpSetEntry(st,e,src.size,src.off);renderTop()}
let FNG=0;async function fillNames(p){const box=$('#annBox');if(!box)return;const fng=++FNG;let G;try{G=await loadGasp()}catch(e){G=null}
  if(!G){const pb=$('#pbpBox');if(pb)pb.style.display='';return fillAnn(p).then(()=>fillPbp(p))}
  const pb=$('#pbpBox');if(pb){pb.innerHTML='';pb.style.display='none'}
  box.innerHTML='<b>Name calls:</b> <span class="spin"></span>';const [st,ON]=await Promise.all([audioState(),origNames()]);if(!$('#annBox')||fng!==FNG)return;
  const name=pName(p).trim(),was=(ON.get(p.id)||'').trim(),replaced=was&&was.toLowerCase()!==name.toLowerCase(),mine=G.byPid.get(p.id)||{pa:[],comm:[]},btn='style="min-height:28px;padding:2px 10px"';
  const link='<a href="#" id="annGo">Announcer &amp; audio</a>';
  const items=[];for(const k of ['pa','comm'])for(const e of mine[k]){const fr=st?await findRec(st,e.sid,k):null;items.push({...e,fr})}if(!$('#annBox')||fng!==FNG)return;
  const stateOf=it=>{if(it.off)return 'muted';if(!it.fr)return 'missing';const now=recNow(st.a,it.fr.b,it.fr.r);return cueMuted(now,it.fr.r)?'muted':(now.off!==it.fr.r.off||now.size!==it.fr.r.size)?'moved':'own'};
  const ctxTxt=e=>[...e.ctx].map(c=>GASP_PK[c]).filter((v,i,a)=>a.indexOf(v)===i).slice(0,4).join(', ');
  const chip=it=>{const s=stateOf(it);return `<span class="pbpi" title="${esc(ctxTxt(it))}"><b>${it.sid}</b>${it.off?' <span class="ncmuted">🔇 not used</span>':s==='missing'?' <span class="tag">sound bank not found</span>':s==='muted'?' <span class="ncmuted">🔇 muted</span>':`${s==='moved'?' <span class="ok">re-pointed</span>':''} <button class="ghost" data-gp="${it.sid}" ${btn}>▶</button>`}<span class="tag">${esc(ctxTxt(it))}</span></span>`};
  const pa=items.filter(x=>x.kind==='pa'),cm=items.filter(x=>x.kind==='comm'),offT=items.some(x=>x.off),live=items.filter(x=>!x.off||(x.fr&&!cueMuted(recNow(st.a,x.fr.b,x.fr.r),x.fr.r))),changed=items.filter(x=>x.off||(x.fr&&stateOf(x)!=='own'));
  const who=replaced?`<div class="ncwas">This slot was <b>${esc(was)}</b> in the original game, so its name calls say <i>${esc(was)}</i>, not <i>${esc(name)}</i>. Mute them, or make them say another player’s name.</div>`:'';
  if(!items.length){box.innerHTML=`${who}<b>Name calls:</b> the game has no recorded name for this player ID (the announcers just won’t say his name). ${link}`;bindAnn();return}
  box.innerHTML=`<div class="nchead">Name calls</div>${who}<div class="ncgrid"><b>PA announcer</b><div>${pa.map(chip).join('')||'<span class="tag">none</span>'}</div><b>Play-by-play</b><div>${cm.map(chip).join('')||'<span class="tag">none</span>'}</div></div>
    <div class="row ncrow"><button id="gMute" ${btn}${replaced&&(live.length||!offT)?' class="pri"':''}${live.length||!offT?'':' disabled'}>${offT&&!live.length?'Muted':`Mute all ${items.length} name calls`}</button><button id="gRev" class="ghost" ${btn}${changed.length?'':' disabled'}>Back to his own recordings</button>
      <span class="tag">or make them say</span><input id="gUse" list="plist" placeholder="another player…" style="max-width:220px;min-height:28px;padding:2px 8px"><span class="grow"></span><span class="tag">from the game’s speech tables (gasp.big) ·</span> ${link}</div>`;
  $$('[data-gp]').forEach(bt=>bt.onclick=()=>{const it=items.find(x=>x.sid===+bt.dataset.gp);if(!it||!it.fr)return;const now=recNow(st.a,it.fr.b,it.fr.r);audioPlay(it.fr.b,now.off,now.size,now.fmt,bt)});
  $('#gMute').onclick=async e=>{const bt=e.target;bt.disabled=true;bt.innerHTML='<span class="spin"></span> Muting…';let n=0,warn='';
    try{n=await gaspSetPlayer(p.id,false)}catch(err){warn=' (speech tables: '+esc(err.message)+')'}
    try{for(const it of items)if(it.fr&&!cueMuted(recNow(st.a,it.fr.b,it.fr.r),it.fr.r))await muteCue(st,it.fr.b,it.fr.r)}catch(err){warn+=' (audio: '+esc(err.message)+')'}
    toast(`Muted: the speech tables no longer give this slot a name${n?` (${n} lines)`:''}, and the recordings are silenced as a backup. Save all to write gasp.big, the banks’ indexes and cache.big.${warn}`,8000);fillNames(p)};
  $('#gRev').onclick=async()=>{await gaspSetPlayer(p.id,true);for(const it of items){if(!it.fr)continue;const r=it.fr.r,now=recNow(st.a,it.fr.b,r);if(cueMuted(now,r))await unmuteCue(st,it.fr.b,r);else if(now.off!==r.off||now.size!==r.size)await pointCue(st,it.fr.b,r,{off:r.off,size:r.size,fmt:r.fmt})}fillNames(p)};
  $('#gUse').onchange=async e=>{const id=idFrom(e.target.value),q=id!=null&&getP(id);if(!q)return toast('Pick a player from the list');const theirs=G.byPid.get(q.id);if(!theirs)return toast(esc(pName(q))+' has no recorded name calls');
    await gaspSetPlayer(p.id,true);let n=0,skip=0;for(const k of ['pa','comm']){const pool=[];for(const e2 of theirs[k]){const fr=await findRec(st,e2.sid,k);if(fr)pool.push({...e2,fr})}
      for(const it of items.filter(x=>x.kind===k&&x.fr)){const sig=[...it.ctx].sort().join(),best=pool.filter(x=>x.fr.b===it.fr.b).sort((a,b2)=>{const s=x=>[...x.ctx].filter(c=>it.ctx.has(c)).length*10-Math.abs([...x.ctx].length-it.ctx.size)+([...x.ctx].sort().join()===sig?100:0);return s(b2)-s(a)})[0];
        if(!best){skip++;continue}const r=best.fr.r;await pointCue(st,it.fr.b,it.fr.r,{off:r.off,size:r.size,fmt:r.fmt});n++}}
    toast(`${n} name calls now say ${esc(pName(q))}${skip?` (${skip} had no match in the same sound bank)`:''}. Save all to write them.`,6000);fillNames(p)};
  bindAnn()}
function bindAnn(){const g=$('#annGo');if(g)g.onclick=ev=>{ev.preventDefault();AUD.bank='paname.$$$';AUD.q='';go('audio')}}
/* labels for the Announcer & audio list: recording → player name */
async function gaspLabels(label){let G;try{G=await loadGasp()}catch(_){return {}}if(!G)return {};const kind=label==='paname'?'pa':(label==='annoname'||label==='announce')?'comm':null;if(!kind)return {};
  const ON=await origNames(),m={};for(const e of G.bySid.values())if(e.kind===kind){const p=getP(e.pid),cur=p?pName(p).trim():'',was=(ON.get(e.pid)||'').trim();const say=was||cur;if(!say)continue;m[e.sid]=say+(cur&&was&&cur.toLowerCase()!==was.toLowerCase()?` (slot now ${cur})`:'')}return m}
/* music.txt: { mid = 23536  name = Boom  artist = P.O.D. ... } blocks label the music bank */
async function dittyLabels(){if(S.dittyL)return S.dittyL;const f=S.files.find(x=>/(^|\/)ditty\.txt$/i.test(x.p));if(!f)return S.dittyL={};
  try{const t=await openTxt(f.p),m={};for(const blk of t.text.matchAll(/\{([^}]*)\}/g)){const d=blk[1].match(/did\s*=\s*(\d+)/),x=blk[1].match(/text\s*=\s*(.+?)\s*$/m);if(d&&x)m[d[1]]=x[1]}return S.dittyL=m}catch(_){return S.dittyL={}}}
async function musicLabels(){if(S.musicL)return S.musicL;const f=S.files.find(x=>/(^|\/)music\.txt$/i.test(x.p));if(!f)return S.musicL={};
  try{const t=await openTxt(f.p),m={};for(const blk of t.text.matchAll(/\{([^}]*)\}/g)){const o={};for(const ln of blk[1].split('\n')){const mm=ln.match(/^\s*(\w+)\s*=\s*(.*?)\s*$/);if(mm)o[mm[1].toLowerCase()]=mm[2]}
      if(o.mid)m[o.mid]=[o.name,o.artist].filter(x=>x&&x!=='TBD').join(' — ')+(o.album&&o.album!=='TBD'?' ('+o.album+')':'')}return S.musicL=m}catch(_){return S.musicL={}}}

function renderPlayers(){
  if(need('players'))return;
  const P=S.f.players,all=P.meta.offs.map(o=>readPlayer(P.b,o)),tm=teamsOf();
  const q=S.pq.toLowerCase(),f=S.pf;
  const list=all.filter(p=>{
    if(q&&!(pName(p).toLowerCase().includes(q)||String(p.id)===q||hx(p.id)===q))return false;
    if(f==='hit')return !p.is_pitcher;if(f==='pit')return !!p.is_pitcher;
    if(f==='fa')return !tm.has(p.id)&&(p.first||p.last);
    if(f==='pu')return p.powerup>1;if(f==='face')return S.heads.has(p.id)&&(p.first||p.last);if(f==='noface')return !S.heads.has(p.id)&&(p.first||p.last);if(f==='blank')return !p.first&&!p.last;
    if(f.startsWith('t:'))return (tm.get(p.id)||[]).includes(f.slice(2));return true}).filter(p=>(S.ppos==null||S.ppos===''||p.pos===+S.ppos)&&(S.pbats==null||S.pbats===''||p.bats===+S.pbats)&&(S.pthr==null||S.pthr===''||p.throws===+S.pthr));
  const sk=S.psort||'name';if(sk!=='name')list.sort((a,b)=>sk==='last'?(a.last+' '+a.first).localeCompare(b.last+' '+b.first):sk==='id'?a.id-b.id:sk==='num'?a.num-b.num:sk==='team'?String((tm.get(a.id)||['~'])[0]).localeCompare(String((tm.get(b.id)||['~'])[0]))||pName(a).localeCompare(pName(b)):(b[sk]||0)-(a[sk]||0)||pName(a).localeCompare(pName(b)));
  const SORTS=[['name','File order'],['last','Last name'],['team','Team'],['num','Jersey #'],['id','Player ID'],['overall','Overall'],['power','Power'],['contact','Contact'],['speed','Speed'],['arm','Arm'],['fielding','Fielding'],['velocity','Fastball stars'],['control','2nd pitch stars'],['movement','3rd pitch stars'],['stamina','4th pitch stars']],sval=x=>sk==='name'||sk==='team'||sk==='last'?'':sk==='id'?x.id:sk==='num'?'#'+x.num:'★'+(x[sk]||0);
  if(S.player==null||!P.meta.byId.has(S.player))S.player=(list[0]||all[0]).id;
  const p=getP(S.player),abbrs=[...new Set([...tm.values()].flat())].sort(),hasFace=S.heads.has(p.id),faceP=`heads/head${hx(p.id)}.tex`;
  const fld=fd=>{const v=p[fd.k],id='pf_'+fd.k;
    if(fd.t==='str')return `<label class="f"><span>${fd.l}</span><input id="${id}" data-k="${fd.k}" maxlength="${fd.n-1}" value="${esc(v)}"></label>`;
    if(fd.t==='enum')return `<label class="f${fd.k==='powerup'?' wide':''}"><span>${fd.l}</span><select id="${id}" data-k="${fd.k}">${opts(fd.e,v)}</select></label>`;
    if(fd.t==='rate')return `<label class="f"><span>${fd.l} · ${v}</span><select id="${id}" data-k="${fd.k}">${opts({0:'0',1:'1',2:'2',3:'3',4:'4',5:'5',6:'6'},v)}</select><span class="bar"><i style="width:${Math.min(v,6)/6*100}%"></i></span></label>`;
    return `<label class="f"><span>${fd.l}</span><input id="${id}" data-k="${fd.k}" type="number" min="0" max="255" value="${v}"></label>`};
  const pitchSlots=p=>{const PS=[[null,'velocity'],['pitch1','control'],['pitch2','movement'],['pitch3','stamina']],used=PS.map(([k])=>k?p[k]:1);
    const starOpts=v=>[0,1,2,3,4,5,6].map(n=>`<option value="${n}"${n===v?' selected':''}>${n===0?'0 · none':n===6?'6 · Legendary':n+' · '+'★'.repeat(n)}</option>`).join('');
    const typeOpts=(k,v)=>Object.entries(PITCH).filter(([n])=>+n!==1||+v===1).map(([n,l])=>`<option value="${n}"${+n===v?' selected':''}>${+n===1?'1 · Fastball (second fastball)':l}</option>`).join('');
    const show=v=>v>=6?'<b class="leg">LEGENDARY</b>':v>0?'★'.repeat(v):'<span class="tag">—</span>';
    const dup=new Set(used.filter((x,i)=>x&&used.indexOf(x)!==i));
    return `<h3>Pitches</h3><p class="note">Every pitcher throws a fastball first, then up to three more pitches. Each pitch has its own star rating (6 is Legendary), shown like the game’s Team Setup screen.</p>
     <div class="pslots">${PS.map(([tk,sk],i)=>{const t=tk?p[tk]:1,st=p[sk],bad=tk&&t&&dup.has(t);return `<div class="pslot${bad?' dupe':''}"><div class="psh"><span class="psn">${i+1}</span><b>${tk?esc((PITCH[t]||String(t)).replace(/^\d+ · /,'')||'None'):'Fastball'}</b><span class="pss">${tk&&!t?'':show(st)}</span></div>
       ${tk?`<label class="f"><span>Pitch</span><select data-k="${tk}">${typeOpts(tk,t)}</select></label>`:'<label class="f"><span>Pitch</span><select disabled><option>Fastball (always)</option></select></label>'}
       <label class="f"><span>Stars</span><select data-k="${sk}"${tk&&!t?' disabled':''}>${starOpts(st)}</select></label>${bad?`<span class="tag bad">Same pitch twice</span>`:''}</div>`}).join('')}</div>`};
  /* batting & fielding ratings as cards, the same way the pitches are shown */
  const batSlots=p=>{const BS=[['power','Power','Hitting power'],['contact','Contact','Making contact'],['arm','Arm','Throwing'],['fielding','Fielding','Glove and range'],['speed','Speed','Running']];
    const starOpts=v=>[0,1,2,3,4,5,6].map(n=>`<option value="${n}"${n===v?' selected':''}>${n===0?'0 · none':n===6?'6 · Legendary':n+' · '+'★'.repeat(n)}</option>`).join('');
    const show=v=>v>=6?'<b class="leg">LEGENDARY</b>':v>0?'★'.repeat(v):'<span class="tag">—</span>';
    return `<h3>Batting &amp; fielding</h3><p class="note">Each rating has its own star rating (6 is Legendary), shown like the pitches below.</p>
     <div class="pslots b5">${BS.map(([k,l,d],i)=>{const v=p[k];return `<div class="pslot"><div class="psh"><span class="psn">${i+1}</span><b>${l}</b><span class="pss">${show(v)}</span></div>
       <span class="tag">${d}</span><label class="f"><span>Stars</span><select data-k="${k}">${starOpts(v)}</select></label></div>`}).join('')}</div>`};
  const grp=(g,t,extra='')=>`<h3>${t}</h3>${extra}<div class="grid">${PF.filter(x=>x.g===g&&x.k!=='stance'&&x.k!=='motion').map(fld).join('')}</div>`;
  const hasVoice=FS.has(CACHE_P)||FS.has(GASP_P);let tab=S.ptab||'info';if(tab==='voice'&&!hasVoice||tab==='3d'&&!mvHas())tab='info';
  const tb=(k,l,ic)=>`<button data-ptab="${k}" class="${tab===k?'on':''}">${icon(ic,15)}${l}</button>`;
  const raw=[...P.b.slice(p.off,p.off+214)].map(x=>x.toString(16).padStart(2,'0')).join(' ').replace(/((?:\S+ ){16})/g,'$1\n');
  W(datalist()+`<div class="two">
   <div class="list"><div class="tools"><input id="pq" data-keep="1" placeholder="Search name or ID" value="${esc(S.pq)}">
    <select id="pfl"><option value="all">All players (${all.length})</option><option value="hit">Position players</option><option value="pit">Pitchers</option><option value="fa">Not on any roster</option><option value="face">Has own face</option><option value="noface">No face (generic head)</option><option value="pu">Has a power-up</option><option value="blank">Blank / unused slots</option>${(()=>{if(!has('teams'))return abbrs.map(a=>`<option value="t:${esc(a)}">Team: ${esc(a)}</option>`).join('');const T=S.f.teams.meta.offs.map(o=>readTeam(S.f.teams.b,o)),byA=new Map(T.map(t=>[(t.abbr||String(t.id)).toUpperCase(),t])),o=a=>{const t=byA.get(a);return `<option value="t:${esc(a)}">${t?esc(teamName(t.id)):'Team: '+esc(a)}</option>`};
      const m=abbrs.filter(a=>byA.get(a)&&byA.get(a).kind===1).sort((x,y)=>teamName(byA.get(x).id).localeCompare(teamName(byA.get(y).id))),r=abbrs.filter(a=>!m.includes(a));return `<optgroup label="MLB teams">${m.map(o).join('')}</optgroup><optgroup label="Other teams">${r.map(o).join('')}</optgroup>`})()}</select>
    <div class="row pfl2"><select id="ppos" title="Position"><option value="">Any position</option>${POS.map((x,i)=>`<option value="${i}"${S.ppos===String(i)?' selected':''}>${x}</option>`).join('')}</select>
     <select id="pbats" title="Bats"><option value="">Bats: any</option><option value="0"${S.pbats==='0'?' selected':''}>Bats L</option><option value="1"${S.pbats==='1'?' selected':''}>Bats R</option><option value="2"${S.pbats==='2'?' selected':''}>Switch</option></select>
     <select id="pthr" title="Throws"><option value="">Throws: any</option><option value="0"${S.pthr==='0'?' selected':''}>Throws L</option><option value="1"${S.pthr==='1'?' selected':''}>Throws R</option></select>
     <select id="psort" title="Sort">${SORTS.map(([k,l])=>`<option value="${k}"${sk===k?' selected':''}>Sort: ${l}</option>`).join('')}</select></div>
    <div class="tag" style="padding:0 2px 4px">${list.length} shown</div></div>
    ${(()=>{const row=x=>`<li data-id="${x.id}" class="pli${x.id===p.id?' on':''}"><canvas class="plf" data-own="${S.heads.has(x.id)&&FS.has(`heads/head${hx(x.id)}.tex`)?1:0}" data-tone="${P.b[x.off+0x9e]}" width="1" height="1"></canvas><span>${esc(pName(x))}</span><small>${sval(x)?`<b>${sval(x)}</b> · `:''}${POS[x.pos]??'?'} · ${esc((tm.get(x.id)||['FA'])[0])}</small></li>`;S._plRow=row;
      return window.UI&&UI.vlist&&list.length?`<ul id="pl" data-sk="pl" class="vl"></ul>`:`<ul id="pl" data-sk="pl">${list.slice(0,900).map(row).join('')||'<li>No matches</li>'}</ul>`})()}</div>
   <div class="card">
    <div class="hero">${FS.has(PHOTO_P)?'<canvas id="pPhoto" width="96" height="96" style="width:96px;height:96px;background:#0002;border-radius:10px"></canvas>':''}
     <div><div class="spread"><h2>${esc(pName(p))}</h2><span class="tag">id ${p.id} · hex ${hx(p.id)}</span></div>
      <div class="pfacts"><span>${esc(POS[p.pos]??'?')}</span><span>${esc((tm.get(p.id)||['Free agent']).join(' · '))}</span><span>#${p.num}</span><span>Bats ${['L','R','S'][p.bats]??'?'} · Throws ${['L','R'][p.throws]??'?'}</span>${p.is_pitcher?'<span class="hot">Pitcher</span>':''}${S.heads.has(p.id)?'<span>Own face</span>':''}</div>
</div></div>
    <div class="ptabs">${tb('info','Profile','players')}${tb('ratings','Ratings','star')}${tb('look','Appearance','face')}${hasVoice?tb('voice','Voice','mic'):''}${mvHas()?tb('3d','3D','box'):''}${tb('adv','Advanced','settings')}</div>
    ${tab==='info'?`
    ${grp('id','Identity','<p class="note" style="margin:0 0 6px">Names hold 15 characters. The face is tied to the player ID, so renaming a player keeps the old look.</p>')}
    ${grp('body','Handedness &amp; size',`<p class="note" style="margin:0 0 6px">Weight is one byte: ${p.weight<100?`${p.weight} here most likely means ${p.weight+256} lb`:'values under 100 seem to mean 256 + value'}. Batting stance and pitching motion are on the <a href="#" data-ptab="3d">3D</a> tab.</p>`)}
    ${grp('pu','Power-up','<p class="note" style="margin:0 0 6px">One per player, using the game’s own descriptions. Team-wide boosts apply to his teammates while he plays.</p>')}<p class="note" id="puInfo" style="margin:-4px 0 6px"></p>`:''}
    ${tab==='ratings'?`
    ${batSlots(p)}
    ${grp('pit','Pitcher setup')}
    ${p.is_pitcher?pitchSlots(p):`<div class="pempty">He isn’t set as a pitcher, so the game won’t use his pitches. Set <b>Is a pitcher</b> above to give him a repertoire.</div><details><summary>Show his pitch slots anyway</summary>${pitchSlots(p)}</details>`}`:''}
    ${tab==='voice'?`<p class="note">What the PA announcer and the play-by-play say for him. Mute the calls of an overwritten slot, or point them at another player’s recordings. All recordings are in <a href="#" data-go3="audio">Announcer &amp; audio</a>.</p><div id="annBox" class="note" style="margin-top:4px"></div><div id="pbpBox" class="note" style="margin-top:8px"></div>`:''}
    ${tab==='adv'?`<h3>Raw 214-byte record (hex)</h3><p class="note">Unmapped bytes (appearance, animations) live here. The first 4 bytes are the ID and are never changed.</p>
     <textarea id="rawhex" spellcheck="false">${raw}</textarea><div class="row" style="margin-top:8px"><button id="bRaw">Apply raw bytes</button><button id="bRevP">Revert this player</button></div>`:''}
    ${tab==='look'?`${FS.has(PHOTO_P)?`<h3>Profile photo</h3><div class="photo" id="photoBox"><span class="spin"></span></div>`:''}<h3>Face</h3><div class="facehero"><canvas id="pFaceBig" width="200" height="200"></canvas><div><div class="tag" style="margin-bottom:4px">${hasFace?'His own face scan':'Generic face (skin &amp; face template)'}</div>     <div class="row" style="margin-top:4px">${hasFace?`<span class="tag">Own face: <code>heads/head${hx(p.id)}</code>.</span>${FS.has(faceP)?`<button id="pEditFace">Edit face</button>`:''}${FS.has(faceP)&&FS.has(faceP.replace(/\.tex$/,'.big'))?`<button id="p3d">3D view</button>`:''}`:`<span class="tag">Uses a generic head (see Skin &amp; face template below).</span>`}
      ${FS.has(MP.bodies)?`<button id="pFacePick">Choose a face…</button><button id="pFacePhoto">Face from photo…</button>`:''}<input id="pCopyFrom" list="plist" placeholder="…or type a player to copy his face" style="max-width:250px"><button id="pCopyBtn">Copy face</button></div></div></div>${lookHtml(p,P)}`:''}
    ${tab==='3d'?`<div class="grid stmo" style="margin-top:10px">${fld(PFK.stance)}${fld(PFK.motion)}<p class="note" style="align-self:end;margin:0 0 8px">Changing either one plays it below.</p></div>${mvHtml()}`:(MV.pinned&&mvHas()?`<div class="mvoff">${mvHtml()}</div>`:'')}
   </div></div>`);
  $('#pfl').value=f;
  if(FS.has(PHOTO_P))photoThumbPx(p.id,256).then(d=>{const c=$('#pPhoto');if(!c)return;if(d)paintFace(c,d,[0,0,1,1]);else c.replaceWith(Object.assign(document.createElement('div'),{className:'tag nophoto',textContent:'no photo'}))}).catch(()=>{});
  if(tab==='look'){const fc=$('#pFaceBig');if(fc){if(hasFace&&FS.has(faceP))paintThumb('#pFaceBig',faceP,/_cm/,512,[.22,.06,.56,.56]);else if(FS.has('models/players/cp/headtex.tex'))faceThumbPx({tone:P.b[p.off+0x9e]}).then(d=>{if(d&&$('#pFaceBig'))paintFace($('#pFaceBig'),d,[.22,.06,.56,.56])}).catch(()=>{})}}
  $('#pq').oninput=e=>{S.pq=e.target.value;resetList('pl');const pos=e.target.selectionStart;renderPlayers();const n=$('#pq');n.focus();n.setSelectionRange(pos,pos)};
  $('#pfl').onchange=e=>{S.pf=e.target.value;S.player=null;resetList('pl');renderPlayers()};
  for(const [id,k] of [['#ppos','ppos'],['#pbats','pbats'],['#pthr','pthr'],['#psort','psort']])$(id).onchange=e=>{S[k]=e.target.value;if(k!=='psort')S.player=null;resetList('pl');renderPlayers()};
  if($('#pl.vl')){const ul=$('#pl'),pick=li=>{S.player=+li.dataset.id;renderPlayers()};
    const vl=UI.vlist(ul,{key:'pl',count:list.length,estimate:()=>58,dynamic:true,render:i=>S._plRow(list[i]),bind:li=>{li.onclick=()=>pick(li);plFacePaint(li)}});
    const saved=SC[skey('pl')];if(saved)ul.scrollTop=saved;else{const si=list.findIndex(x=>x.id===p.id);if(si>6)vl.scrollToIndex(si)}}
  else{plFaces();$$('#pl li[data-id]').forEach(li=>li.onclick=()=>{S.player=+li.dataset.id;renderPlayers()})}
  $$('[data-k]').forEach(el=>el.onchange=()=>{const fd=PFK[el.dataset.k];
    if(fd.t==='str')write('players',p.off+fd.o,strBytes(el.value,fd.n));
    else{let v=Math.round(+el.value);if(!(v>=0&&v<=255))return toast('Enter 0–255');write('players',p.off+fd.o,[v])}
    if(fd.k==='stance'&&!/^(stance|swing)$/.test(MV.anim.kind)&&mvAnimHas()){MV.anim.kind='stance';MV.anim.playing=true;MV.anim.refit=true;MV.ov.mode='bat'}
    if(fd.k==='motion'&&!/^(stretch|full)$/.test(MV.anim.kind)&&mvAnimHas()){MV.anim.kind='stretch';MV.anim.playing=true;MV.anim.refit=true;MV.ov.mode='field'}
    renderPlayers()});
  $$('[data-ptab]').forEach(b=>b.onclick=e=>{e.preventDefault();S.ptab=b.dataset.ptab;renderPlayers()});$$('[data-go3]').forEach(b=>b.onclick=e=>{e.preventDefault();go(b.dataset.go3)});
  if($('#bRaw'))$('#bRaw').onclick=()=>{const h=$('#rawhex').value.trim().split(/\s+/);if(h.length!==214||h.some(x=>!/^[0-9a-f]{1,2}$/i.test(x)))return toast('Need exactly 214 hex bytes');
    write('players',p.off+4,Uint8Array.from(h.map(x=>parseInt(x,16))).subarray(4));renderPlayers();toast('Raw bytes applied')};
  if($('#bRevP'))$('#bRevP').onclick=()=>{write('players',p.off,P.orig.slice(p.off,p.off+214));renderPlayers()};
  const ef=$('#pEditFace');if(ef)ef.onclick=()=>go('textures',{tgrp:'faces',fsel:faceP});const fph=$('#pFacePhoto');if(fph)fph.onclick=()=>facePhotoOpen(p);
  const p3=$('#p3d');if(p3)p3.onclick=()=>open3D(p.id);
  bindLook(p,P);fillPhoto(p);fillNames(p);mvMount(p);puInfo(p);
  const fpk=$('#pFacePick');if(fpk)fpk.onclick=()=>openFacePicker(p);fillGearPics(p,P);
  if($('#pCopyBtn'))$('#pCopyBtn').onclick=async()=>{const src=idFrom($('#pCopyFrom').value);if(!src||!getP(src))return toast('Pick the player whose face to copy');
    if(!S.heads.has(src))return toast(esc(pName(getP(src)))+' has no face of his own to copy');
    try{toast(await copyFace(src,p.id),6000);renderPlayers()}catch(e){toast('<b>Could not copy:</b> '+esc(e.message),7000)}};
}

/* ======================= power-ups (boosts.txt): what each power-up actually does ======================= */
const boostsFile=()=>S.files.find(f=>/(^|\/)boosts\.txt$/i.test(f.p));
function parseBoosts(text){const out=[],re=/tBoostDescription\s+(boost_(\d+))\s*\{([^}]*)\}/g;let m;
  while((m=re.exec(text))){const open=m.index+m[0].indexOf('{')+1,body=m[3],f={};for(const mm of body.matchAll(/(\w+)\s*=\s*("([^"\n]*)"|([^\s\n]+))/g))f[mm[1]]=(mm[3]??mm[4]??'').trim();out.push({name:m[1],n:+m[2],f,start:open,end:open+body.length})}return out}
function setBoostField(t,b,key,val){const body=t.text.slice(b.start,b.end),re=new RegExp('(\\b'+key+'\\s*=\\s*)("[^"\\n]*"|[^\\s\\n]+)'),q=key==='mDescriptionStringID'?String(val):'"'+val+'"';
  const nb=re.test(body)?body.replace(re,(_,p1)=>p1+q):body.replace(/\s*$/,`\n\t${key} = ${q}\n`),old=t.text;t.text=old.slice(0,b.start)+nb+old.slice(b.end);S.undo.push({label:t.name,undo:()=>{t.text=old}});renderTop()}
const BOOST_VOCAB={mCondition:['ALWAYS','LOSING','LAST_INNING'],
  mTarget:['TARGET_PLAYER','TARGET_TEAM','TARGET_INFIELD','TARGET_OUTFIELD','TARGET_BASEMEN_AND_SS','TARGET_C','TARGET_P','TARGET_SS','TARGET_C_AND_P','TARGET_PREVIOUS_GUY_IN_ORDER'],
  mEffect:['NOTHING','GLOVE_ATTRIB_BONUS','ARM_ATTRIB_BONUS','SPEED_ATTRIB_BONUS','POWER_ATTRIB_BONUS','CONTACT_ATTRIB_BONUS','BATTING_ATTRIB_BONUS','PITCHING_ATTRIB_BONUS','GLOBAL_ATTRIB_BONUS','CANNOT_BE_WOUNDED','BIG_SLAM','TURBO_BONUS_ON_DEFENSE','INITIAL_HOTZONE_IS_BIGGER',
    'AT_BAT_FREE_TURBO_PELLET','AT_BAT_FREE_BIGPLAY_POINTS','AT_BAT_FREE_BIGPLAY_POINTS_PINCH_HITTER','AT_BAT_DEPLETE_HOT_ZONE_SLOWER','AT_BAT_ALL_HR_ARE_NO_DOUBTERS','ON_MOUND_NEVER_LOSE_PITCH','ON_MOUND_FREE_TURBO_PELLET','ON_MOUND_FREE_BIGPLAY_POINTS','ON_MOUND_LAST_INNING_FREE_BIGPLAY_POINTS','ON_MOUND_DEPLETE_HOTZONE_FASTER']};
const boostText=b=>{const f=b.f,v=f.mEffectValue;return `${(f.mCondition||'').replace(/_/g,' ').toLowerCase()} · ${(f.mTarget||'').replace(/^TARGET_/,'').replace(/_/g,' ').toLowerCase()} · ${(f.mEffect||'').replace(/_/g,' ').toLowerCase()}${v!=null&&v!==''?' '+(+v>0?'+':'')+v:''}${f.mOnlyOnce==='true'?' · once per game':''}`};
async function puInfo(p){const el=$('#puInfo');if(!el)return;const f=boostsFile();if(!f){el.textContent='';return}
  try{const t=await openTxt(f.p),b=parseBoosts(t.text).find(x=>x.n===p.powerup);if(!$('#puInfo'))return;el.innerHTML=b?`In <code>boosts.txt</code>: <b>${esc(boostText(b))}</b> · <a href="#" id="puGo">Edit power-ups</a>`:`No boost_${p.powerup} in boosts.txt.`;const g=$('#puGo');if(g)g.onclick=e=>{e.preventDefault();S.puSel=p.powerup;go('powerups')}}catch(_){el.textContent=''}}
async function renderPowerups(){const f=boostsFile();
  if(!f){W(`<div class="empty"><h2>boosts.txt ${NATIVE?'was not found in the data folder':'is not loaded'}</h2><p>It defines what every power-up does (condition, who it affects, the effect and its size).</p></div>`);return}
  const t=await openTxt(f.p);if(S.tab!=='powerups')return;const B=parseBoosts(t.text),use=new Map();
  if(S.f.players){const P=S.f.players;P.meta.offs.forEach(o=>{const v=P.b[o+0x8b];use.set(v,(use.get(v)||0)+1)})}
  const str=id=>{if(!S.str)return null;const x=S.str.L.find(y=>y.id===+id);return x?x.s:null};
  const sel=(b,k)=>{const cur=b.f[k]||'',vals=[...new Set([...BOOST_VOCAB[k],...B.map(x=>x.f[k]).filter(Boolean)])];if(cur&&!vals.includes(cur))vals.push(cur);return `<select data-bk="${k}" data-bn="${b.n}">${vals.map(v=>`<option${v===cur?' selected':''}>${esc(v)}</option>`).join('')}</select>`};
  W(`<div class="card"><div class="spread"><h2>Power-ups</h2><span class="tag"><code>${esc(f.p)}</code> · ${B.length} power-ups${t.text!==t.orig?' · <b class="ok">edited, not saved</b>':''}</span></div>
    <p class="note">Each player’s power-up number points at one entry here. The words are the game’s own codes, so stick to combinations the game already uses; for the attribute bonuses the value is rating points (+1 to +3 in the stock game); turbo and hot-zone effects use bigger numbers (e.g. 40, 20) on their own scale. The description is the text shown in the menus (Game text). Changes are saved with Save all, show up in Review, and can be packed into a mod.</p>
    <div class="row" style="margin:8px 0"><input id="puQ" data-keep="1" placeholder="Filter by text or effect" value="${esc(S.puQ||'')}" style="flex:1"></div>
    <div style="overflow:auto"><table class="putbl"><thead><tr><th>#</th><th>Description (menu text)</th><th>Players</th><th>When</th><th>Who</th><th>Effect</th><th>Value</th><th>Once</th></tr></thead><tbody>
    ${B.map(b=>{const d=str(b.f.mDescriptionStringID);return `<tr data-row="${b.n}" class="${S.puSel===b.n?'on':''}"><td><b>${b.n}</b></td><td>${S.str&&d!=null?`<input data-bd="${b.f.mDescriptionStringID}" value="${esc(d)}" style="min-width:240px">`:`<span class="tag">text #${esc(b.f.mDescriptionStringID||'?')}</span>`}</td>
      <td class="tag">${use.get(b.n)||0}</td><td>${sel(b,'mCondition')}</td><td>${sel(b,'mTarget')}</td><td>${sel(b,'mEffect')}</td>
      <td><input data-bk="mEffectValue" data-bn="${b.n}" value="${esc(b.f.mEffectValue??'')}" style="width:56px" placeholder="—"></td><td><input type="checkbox" data-bo="${b.n}"${b.f.mOnlyOnce==='true'?' checked':''}></td></tr>`}).join('')}</tbody></table></div></div>`);
  const fresh=n=>parseBoosts(t.text).find(x=>x.n===n);
  $$('[data-bk]').forEach(el=>el.onchange=()=>{const b=fresh(+el.dataset.bn);if(!b)return;const v=el.value.trim();if(el.dataset.bk==='mEffectValue'&&v!==''&&!/^-?\d+(\.\d+)?$/.test(v))return toast('Enter a number');setBoostField(t,b,el.dataset.bk,v);renderPowerups()});
  $$('[data-bo]').forEach(el=>el.onchange=()=>{const b=fresh(+el.dataset.bo);if(b){setBoostField(t,b,'mOnlyOnce',el.checked?'true':'false');renderPowerups()}});
  $$('[data-bd]').forEach(el=>el.onchange=()=>{const x=S.str.L.find(y=>y.id===+el.dataset.bd);if(!x)return;const old=x.s;x.s=el.value;S.undo.push({label:'text',undo:()=>{x.s=old}});renderTop()});
  const q=$('#puQ');q.oninput=e=>{S.puQ=e.target.value;const s2=S.puQ.toLowerCase();$$('.putbl tbody tr').forEach(tr=>tr.style.display=!s2||tr.textContent.toLowerCase().includes(s2)||[...tr.querySelectorAll('input,select')].some(i=>String(i.value).toLowerCase().includes(s2))?'':'none')};if(S.puQ)q.oninput({target:q});
  const on=$('.putbl tr.on');if(on)on.scrollIntoView({block:'center'})}

/* ======================= cameras (camera.txt) ======================= */
/* Blocks look like:  cStandardCam Name { PosX = "-11.236" ... }.  World: home plate at 0,0,0, feet, Y up, +X up the third-base line, +Z up the first-base line.
   Heading: degrees from +Z toward +X.  Pitch: degrees, negative looks down.  FOV: vertical degrees. */
const camFile=()=>S.files.find(f=>/(^|\/)camera\.txt$/i.test(f.p));
function parseBlocks(text){const out=[],re=/(^|\n)[ \t]*(c\w+)[ \t]+(\w+)\s*\{([^}]*)\}/g;let m;
  while((m=re.exec(text))){const open=m.index+m[0].indexOf('{')+1,body=m[4],f={},order=[];
    for(const mm of body.matchAll(/(\w+)\s*=\s*("([^"\n]*)"|([^\s"\n]+))/g)){f[mm[1]]=(mm[3]??mm[4]??'').trim();order.push(mm[1])}
    out.push({type:m[2],name:m[3],f,order,start:open,end:open+body.length})}return out}
function putField(t,name,key,val){const b=parseBlocks(t.text).find(x=>x.name===name);if(!b)return false;const body=t.text.slice(b.start,b.end),re=new RegExp('(\\b'+key+'\\s*=\\s*)("[^"\\n]*"|[^\\s"\\n]+)');
  const nb=re.test(body)?body.replace(re,(_,p1,old)=>p1+(old.startsWith('"')?'"'+val+'"':val)):body.replace(/\s*$/,`\n\t${key} = "${val}"\n`);
  if(nb===body)return false;t.text=t.text.slice(0,b.start)+nb+t.text.slice(b.end);return true}
function editText(t,label,fn){const old=t.text;fn();if(t.text!==old){S.undo.push({label,undo:()=>{t.text=old}});renderTop();return true}return false}
const fnum=v=>{const x=Math.round(v*1000)/1000;return (Object.is(x,-0)?0:x).toFixed(3).replace(/\.?0+$/,'')||'0'};
const CAM_GROUPS=[
  ['bat','Batting & pitching',b=>/^(BatterPitcher|PinnacleMoment)/.test(b.name)],
  ['field','Fielding',b=>b.type==='cBehindHomeCam'||/^(InFieldCam|TrackRunnerCam|ThrownBall|ArcadeInfieldPostHitCamWide)$/.test(b.name)],
  ['hit','Hits & home runs',b=>b.type==='cArcadeHitCam'||b.type==='cBallInPlayCam'],
  ['big','Big plays & cut-scenes',b=>/^(cBigPlayCam|cCollisionCam)$/.test(b.type)||/^(WalkView|PostWrapUpCam)$/.test(b.name)],
  ['mini','Minigames & Home Run Derby',b=>/^(Batting|Hrd|Catching|Dart|ContactAttribute|StadiumRace)/.test(b.name)||/^(cHRPBCam|cBattingMinigameCam|cStadiumTrackRaceCam)$/.test(b.type)],
  ['menu','Menus',b=>/^MainMenu/.test(b.name)],
  ['cp','Create-a-player',b=>b.type==='cCreatePlayerCam'],
  ['other','Other',()=>true]];
const camGroup=b=>CAM_GROUPS.find(g=>g[2](b))[0];
function camInfo(b){const n=b.name,ar=/_43$/.test(n)?' · 4:3 screens':/^BatterPitcher|^Pinnacle/.test(n)?' · widescreen':'';
  if(/^BatterPitcherBatterOffset(Right|Left)/.test(n))return `Main batting view, ${/Right/.test(n)?'right':'left'}-handed batter${ar}`;
  if(/^PinnacleMomentOffset(Right|Left)/.test(n))return `Batting view for Pinnacle Moments, ${/Right/.test(n)?'right':'left'}-handed batter`;
  if(/^BehindHome/.test(n))return 'Fielding view from behind home plate'+(/Near/.test(n)?' (near)':/Far/.test(n)?' (far)':'')+'. Follows the ball.';
  if(n==='InFieldCam')return 'High view of the infield';if(n==='TrackRunnerCam')return 'Follows a runner from above';
  if(b.type==='cArcadeHitCam'||b.type==='cBallInPlayCam')return 'Chases the ball after contact. Set by distances and heights, not a fixed spot.';
  if(b.type==='cArcadePostHitCatchCam')return 'Follows the throw or catch after a hit.';
  if(b.type==='cBigPlayCam')return 'Big-play close-up, placed relative to the player.';
  if(b.type==='cCollisionCam')return n==='BeanBall'?'Close-up when a batter is hit by a pitch':'Close-up of a play at the plate';
  if(/^MainMenu/.test(n))return 'Main-menu backdrop';if(b.type==='cCreatePlayerCam')return 'Create-a-player screen shot'+(/_left/.test(n)?' (left-handed)':'')+(/_43$/.test(n)?' · 4:3':'');
  if(/^Hrd/.test(n)||b.type==='cHRPBCam')return 'Home Run Derby';if(/^StadiumRace/.test(n))return 'Stadium race minigame';
  if(/^(BattingGame|ContactAttribute|CatchingGame|DartThrowing)/.test(n))return 'Training minigame'+ar;
  if(n==='WalkView')return 'Cut-scene camera down the first-base side';if(n==='PostWrapUpCam')return 'End-of-play wrap-up shot';return b.type.replace(/^c/,'')}
const CAM_FIELD={PosX:['Position X','ft, + toward third base'],PosY:['Height','ft above the field'],PosZ:['Position Z','ft, + toward first base'],
  Heading:['Heading','degrees; 45 looks straight out to center field'],Pitch:['Pitch','degrees; negative tilts down'],Roll:['Roll','degrees'],FOV:['Field of view','degrees; bigger = wider'],
  TargetX:['Target X','ft'],TargetY:['Target Y','ft'],TargetZ:['Target Z','ft'],PosDamp:['Position smoothing',''],TargetDamp:['Target smoothing',''],
  DepthOfField:['Depth-of-field blur','blurs the background'],UseBPDOFSettings:['Use batter/pitcher blur settings',''],CatcherVisibility:['Catcher visibility','0 hides, 1 shows'],UmpireVisibility:['Umpire visibility','0 hides, 1 shows'],
  HideBackstop:['Hide backstop',''],DesiredTargetHeight:['Aim height','ft'],InitialHeight:['Start height','ft'],XZDistanceAtContact:['Distance at contact','ft'],IdealFollowDistance:['Follow distance','ft'],
  HeightGainPerFoot:['Climb per foot of ball travel',''],PitchOffsetAtContact:['Tilt at contact','degrees'],StaticBallTrackingDistance:['Static tracking distance','ft'],InitialPitchBias:['Starting tilt','degrees'],
  NearClipPlaneAtContact:['Near clip at contact','ft'],DesiredDistanceFromTarget:['Distance from target','ft'],DesiredHeight:['Height','ft'],MaxDistanceFromHomePlate:['Max distance from home','ft'],
  PosDistance:['Distance','ft'],PosHeight:['Height','ft'],PosAngleOffset:['Angle offset','degrees']};
const CAM_RANGE={PosX:[-200,200,.1],PosY:[-5,200,.1],PosZ:[-200,200,.1],Heading:[-180,180,.1],Pitch:[-89,89,.1],Roll:[-45,45,.1],FOV:[5,120,.1],CatcherVisibility:[0,1,.05],UmpireVisibility:[0,1,.05]};
const CV={canvas:null,viewer:null,base:null,gen:0,over:{},ar:null,stand:true,park:null};
const isBool=v=>/^(true|false)$/i.test(v);
const twinOf=n=>/Right/.test(n)?n.replace('Right','Left'):/Left/.test(n)?n.replace('Left','Right'):null;
const mirrorCam=f=>{const o={...f};if('PosX' in f&&'PosZ' in f){o.PosX=f.PosZ;o.PosZ=f.PosX}if('Heading' in f)o.Heading=fnum(90-(+f.Heading));if('TargetX' in f&&'TargetZ' in f){o.TargetX=f.TargetZ;o.TargetZ=f.TargetX}return o};
function camPose(b,f){f=f||b.f;if(!('PosX' in f))return null;const eye=[+f.PosX,+f.PosY,+f.PosZ],h=(+f.Heading||0)*Math.PI/180,p=(+f.Pitch||0)*Math.PI/180,r=(+f.Roll||0)*Math.PI/180;
  let fwd,aim=null;const tg=[+f.TargetX||0,+f.TargetY||0,+f.TargetZ||0];
  if(!+f.Heading&&!+f.Pitch){if(tg.some(v=>v)){fwd=tg.map((v,i)=>v-eye[i]);aim='target'}else{const near=Math.hypot(eye[0],eye[2])<30,th=+f.DesiredTargetHeight||(near?3:4),t2=near?[0,th,0]:[45,th,45];fwd=t2.map((v,i)=>v-eye[i]);aim=near?'plate':'infield'}}
  else fwd=[Math.sin(h)*Math.cos(p),Math.sin(p),Math.cos(h)*Math.cos(p)];
  let up=[0,1,0];if(r){const l=Math.hypot(...fwd),k=fwd.map(v=>v/l),c=Math.cos(r),s=Math.sin(r),x=[k[1]*up[2]-k[2]*up[1],k[2]*up[0]-k[0]*up[2],k[0]*up[1]-k[1]*up[0]];up=up.map((v,i)=>v*c+x[i]*s)}
  return {eye,fwd,up,fov:(+f.FOV||40)*Math.PI/180,aim}}
// simple stand-ins so the framing reads: batter, catcher, umpire, pitcher (low-poly boxes)
function standIns(lefty,vis){vis=vis||{c:1,u:1};const out=[],box=(cx,cy,cz,sx,sy,sz,col)=>{const P=[],N=[],T=[],I=[];const F=[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,-1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[0,0,-1],[1,0,0]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]];
    F.forEach(([n,u,v])=>{const b=P.length/3;for(const [a,c] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(cx+(n[0]+u[0]*a+v[0]*c)*sx/2,cy+(n[1]+u[1]*a+v[1]*c)*sy/2,cz+(n[2]+u[2]*a+v[2]*c)*sz/2);N.push(...n);T.push(0,0)}I.push(b,b+1,b+2,b,b+2,b+3)});
    out.push({nm:'standin',pos:new Float32Array(P),nrm:new Float32Array(N),uv:new Float32Array(T),idx:new Uint16Array(I),tex:null,color:col,noPick:true})};
  const fig=(x,z,h,col,crouch)=>{const t=crouch?h*.55:h;box(x,t*.42,z,1.3,t*.84-.2,.9,col.map(c=>c*.8));box(x,t*.86,z,1.5,t*.3,1,col);box(x,t+.45,z,.8,.8,.8,[.86,.7,.58])};
  const s=lefty?-1:1;fig(2.3*s,-2.3*s,6.1,[.85,.42,.12]);if(vis.c)fig(-2.4,-2.4,6,[.3,.3,.32],true);if(vis.u)fig(-4.6,-4.6,6.1,[.12,.12,.14]);fig(42.4,42.4,6.4,[.2,.38,.8]);return out}
function parkChoices(){const rows=has('stadiums')?S.f.stadiums.meta.offs.map(o=>readRec(S.f.stadiums.b,o,TBL.stadiums.F)):[],seen=new Set(),out=[];
  rows.forEach(r=>{const c=String(r.code||'').trim().toLowerCase();if(c&&!seen.has(c)&&(stadiumBase(c,false)||stadiumBase(c,true))){seen.add(c);out.push({code:c,name:recTitle('stadiums',r)})}});
  S.files.forEach(f=>{const m=f.p.match(/^models\/stadiums\/(\w+)\/\1\.big$/i);if(m&&!seen.has(m[1].toLowerCase())){seen.add(m[1].toLowerCase());out.push({code:m[1].toLowerCase(),name:m[1].toUpperCase()})}});return out}
const BAT_PRESETS=[['Stock',{back:0,up:0,zoom:0,tilt:0}],['A bit higher',{back:4,up:3,zoom:0,tilt:0}],['High & wide',{back:10,up:9,zoom:4,tilt:0}],['Broadcast',{back:22,up:18,zoom:-6,tilt:0}],['Close-up',{back:-3,up:-.5,zoom:-4,tilt:0}]];
const BAT_CAMS=['BatterPitcherBatterOffsetRight','BatterPitcherBatterOffsetLeft','BatterPitcherBatterOffsetRight_43','BatterPitcherBatterOffsetLeft_43'];
// batting view from the stock values: move back along the view, raise, widen/narrow, and (optionally) keep the original aim point centred
function batAdjust(of,d,keepAim){const h=(+of.Heading)*Math.PI/180,p=(+of.Pitch)*Math.PI/180,e0=[+of.PosX,+of.PosY,+of.PosZ],f0=[Math.sin(h)*Math.cos(p),Math.sin(p),Math.cos(h)*Math.cos(p)],fx=[Math.sin(h),0,Math.cos(h)];
  const e1=[e0[0]-fx[0]*d.back,e0[1]+d.up,e0[2]-fx[2]*d.back],o={...of,PosX:fnum(e1[0]),PosY:fnum(e1[1]),PosZ:fnum(e1[2]),FOV:fnum(Math.max(5,+of.FOV+d.zoom))};
  if(keepAim){const D=60,P=e0.map((v,i)=>v+f0[i]*D),v=P.map((x,i)=>x-e1[i]),l=Math.hypot(...v);o.Heading=fnum(Math.atan2(v[0],v[2])*180/Math.PI);o.Pitch=fnum(Math.asin(v[1]/l)*180/Math.PI+d.tilt)}
  else o.Pitch=fnum(+of.Pitch+d.tilt);return o}
function batDelta(of,cf){const h=(+of.Heading)*Math.PI/180,dx=+cf.PosX-(+of.PosX),dz=+cf.PosZ-(+of.PosZ);return {back:Math.round(-(dx*Math.sin(h)+dz*Math.cos(h))*2)/2,up:Math.round((+cf.PosY-(+of.PosY))*2)/2,zoom:Math.round((+cf.FOV-(+of.FOV))*2)/2,tilt:0}}

/* ---------- camera packs: each turns the stock values into a set of field edits across many cameras ---------- */
const FIELD_CAMS=['BehindHome','BehindHomeNear','BehindHomeFar'],HIT_CAMS=b=>b.type==='cArcadeHitCam'||b.type==='cBallInPlayCam';
function camPackEdits(id,O,B){const E=[],put=(n,k,v)=>{const b=B.find(x=>x.name===n);if(b&&k in b.f)E.push([n,k,v])},of=n=>O.get(n)&&O.get(n).f;
  const bat=(d,keep=true)=>{for(const n of BAT_CAMS){const o=of(n);if(!o)continue;const nf=batAdjust(o,d,keep);for(const k of ['PosX','PosY','PosZ','Heading','Pitch','FOV'])put(n,k,nf[k])}};
  const field=(back,up,dfov)=>{for(const n of FIELD_CAMS){const o=of(n);if(!o)continue;const x=+o.PosX,z=+o.PosZ,l=Math.hypot(x,z)||1;put(n,'PosX',fnum(x+x/l*back));put(n,'PosZ',fnum(z+z/l*back));put(n,'PosY',fnum(+o.PosY+up));put(n,'FOV',fnum(Math.max(5,+o.FOV+dfov)))}};
  const hits=(dist,dfov)=>{for(const b of B.filter(HIT_CAMS)){const o=of(b.name);if(!o)continue;for(const k of ['IdealFollowDistance','XZDistanceAtContact'])if(k in o)put(b.name,k,fnum(+o[k]*dist));if('FOV' in o)put(b.name,'FOV',fnum(Math.max(5,+o.FOV+dfov)))}};
  const stock=()=>{for(const b of B){const o=of(b.name);if(!o)continue;for(const k of b.order)if(k in o&&o[k]!==b.f[k])E.push([b.name,k,o[k]])}};
  if(id==='stock')stock();
  if(id==='classic'){bat({back:6,up:4,zoom:0,tilt:0});field(10,8,0)}
  if(id==='broadcast'){bat({back:22,up:18,zoom:-6,tilt:0});field(25,20,-3);hits(1.15,0)}
  if(id==='close'){bat({back:-3,up:-.5,zoom:-4,tilt:0});field(-8,-6,0);hits(.8,-2)}
  if(id==='wide'){bat({back:0,up:0,zoom:6,tilt:0});field(0,0,6);hits(1,4)}
  if(id==='tv'){/* centre-field TV shot: high behind the pitcher, long lens, looking in at the plate */
    for(const n of BAT_CAMS){if(!of(n))continue;const left=/Left/.test(n),side=left?-4.5:4.5,D=420,ex=D/Math.SQRT2-side/Math.SQRT2,ez=D/Math.SQRT2+side/Math.SQRT2,ey=32,tx=0,tz=0,ty=3.5;
      const vx=tx-ex,vy=ty-ey,vz=tz-ez,l=Math.hypot(vx,vy,vz);put(n,'PosX',fnum(ex));put(n,'PosY',fnum(ey));put(n,'PosZ',fnum(ez));put(n,'Heading',fnum(Math.atan2(vx,vz)*180/Math.PI));put(n,'Pitch',fnum(Math.asin(vy/l)*180/Math.PI));put(n,'FOV',/_43$/.test(n)?'4.4':'3.6');
      put(n,'DepthOfField','false');put(n,'CatcherVisibility','1');put(n,'UmpireVisibility','1')}}
  if(id==='noblur'){for(const b of B)if('DepthOfField' in b.f)put(b.name,'DepthOfField','false')}
  return E}
const CAM_PACKS=[['stock','Stock','Every camera back to the game’s own values.',['All']],
  ['classic','Classic high','The batting view a little higher and further back; fielding cameras raised.',['Batting','Fielding']],
  ['broadcast','Broadcast','High behind-the-plate batting view like a TV high-home shot; fielding and hit cameras pulled back.',['Batting','Fielding','Hits']],
  ['close','Close & intense','Tighter batting view and closer fielding and hit cameras.',['Batting','Fielding','Hits']],
  ['wide','Wide angle','Wider lens everywhere: see more of the field.',['Batting','Fielding','Hits']],
  ['tv','TV centre field','Batting from straight-away centre field with a long lens, like a TV broadcast. Experimental: aiming and timing may feel different.',['Batting']],
  ['noblur','No blur','Turns depth-of-field blur off on every camera that has it. Combines with any pack.',['All']]];
function camPacksHtml(t,O,B){const cur=k=>{const E=camPackEdits(k,O,B);return E.length&&E.every(([n,kk,v])=>{const b=B.find(x=>x.name===n);return b&&String(b.f[kk])===String(v)})};
  return `<div class="packs">${CAM_PACKS.map(([k,l,d,tags])=>{const E=camPackEdits(k,O,B),on=k==='stock'?!B.some(b=>{const o=O.get(b.name);return o&&b.order.some(x=>o.f[x]!==b.f[x])}):cur(k);
    return `<div class="pack${on?' on':''}${CV.pk===k?' sel':''}" data-pk="${k}"><div class="spread"><b>${esc(l)}</b>${on?'<span class="chip on" style="pointer-events:none">In use</span>':''}</div><p>${esc(d)}</p>
      <div class="row"><span class="tag">${tags.join(' · ')} · ${new Set(E.map(e=>e[0])).size} cameras</span><span class="grow"></span><button data-pkp="${k}" class="ghost">Preview</button><button data-pka="${k}" class="pri"${E.length?'':' disabled'}>Apply</button></div></div>`}).join('')}</div>
    <p class="note">Packs start from the game’s stock values (except No blur, which only switches blur off), so applying one replaces another. Fine-tune anything afterwards in <b>Batting view</b> or camera by camera. Everything can be undone.</p>`}

async function renderCameras(){const f=camFile();
  if(!f){W(`<div class="empty"><h2>camera.txt ${NATIVE?'was not found in the data folder':'is not loaded'}</h2><p>It holds every in-game camera: the batting view, fielding cameras, home-run chases, replays and menus.</p></div>`);return}
  const t=await openTxt(f.p);if(S.tab!=='cameras')return;const B=parseBlocks(t.text),O=new Map(parseBlocks(t.orig).map(b=>[b.name,b]));
  const quick=()=>S.camSel==='*bat'||S.camSel==='*presets';
  if(!S.camSel||(!quick()&&!B.some(b=>b.name===S.camSel)))S.camSel=B.some(b=>BAT_CAMS.includes(b.name))?'*presets':B[0]&&B[0].name;
  const q=(S.camQ||'').toLowerCase(),changed=b=>{const o=O.get(b.name);return o&&b.order.some(k=>o.f[k]!==b.f[k])};
  const lis0=!q?`<li data-cam="*presets" class="${S.camSel==='*presets'?'on':''}"><span><b>★ Presets</b> · camera packs</span><small>${CAM_PACKS.length}</small></li>`:'';
  const lis=lis0+CAM_GROUPS.map(([g,l])=>{const xs=B.filter(b=>camGroup(b)===g&&(!q||b.name.toLowerCase().includes(q)||camInfo(b).toLowerCase().includes(q)));if(!xs.length)return '';
    return `<li class="lsep">${esc(l)} <span class="tag">${xs.length}</span></li>${g==='bat'&&!q?`<li data-cam="*bat" class="${S.camSel==='*bat'?'on':''}"><span><b>Batting view</b> · quick adjust</span><small>all 4</small></li>`:''}`+
      xs.map(b=>`<li data-cam="${esc(b.name)}" class="${S.camSel===b.name?'on':''}"><span>${esc(b.name)}</span><small>${changed(b)?'<b class="ok">edited</b>':esc(b.type.replace(/^c|Cam$/g,''))}</small></li>`).join('')}).join('');
  const parks=parkChoices();if(!CV.park||!parks.some(p=>p.code===CV.park))CV.park=(parks.find(p=>p.code==='bal')||parks[0]||{}).code;
  const b=quick()?B.find(x=>x.name===BAT_CAMS[0]):B.find(x=>x.name===S.camSel),pose=b&&camPose(b);
  const nEdited=B.filter(changed).length;
  W(`<div class="two"><div class="list"><div class="tools"><input id="camQ" data-keep="1" placeholder="Filter cameras" value="${esc(S.camQ||'')}"></div><ul id="tl" data-sk="caml">${lis}</ul></div>
   <div class="card camcard"><div class="spread"><div><h2>${S.camSel==='*presets'?'Camera presets':S.camSel==='*bat'?'Batting view':esc(b?b.name:'')}</h2><p class="sub">${S.camSel==='*presets'?'Ready-made camera packs that change several cameras at once. Preview shows the batting view; full control stays available for every camera.':S.camSel==='*bat'?'Moves all four batting cameras together (left/right-handed, widescreen and 4:3), starting from the game’s stock values.':esc(b?camInfo(b):'')}</p></div>
     <span class="tag">${esc(f.p)} · ${B.length} cameras${nEdited?` · <b class="ok">${nEdited} edited</b>`:''}</span></div>
    <div class="camgrid"><div><div id="camHost" class="camview${(quick()?false:/_43$/.test(S.camSel))?' ar43':''}">${pose?'':`<div class="camnone"><b>No fixed position</b><span>This camera is placed by the game during play (distances and heights below), so there is no single view to preview.</span></div>`}</div>
      <div class="camtools">${pose?`<label class="f inline"><span>Ballpark</span><select id="camPark">${parks.map(p=>`<option value="${esc(p.code)}"${p.code===CV.park?' selected':''}>${esc(p.name)}</option>`).join('')}</select></label>
        <label class="chk"><input type="checkbox" id="camStand"${CV.stand?' checked':''}> Player stand-ins</label><span class="tag" id="camStatus"></span>`:''}</div>
      ${pose?`<p class="note">${pose.aim?`This camera tracks the play; the preview aims it at the ${pose.aim==='target'?'target point':pose.aim==='plate'?'plate':'infield'}. `:''}Drag the view to aim, scroll to zoom: changes are written to the fields. The preview is close to the game but not exact (stand-ins, no crowd or players).</p>`:''}</div>
     <div id="camPanel"></div></div></div></div>`);
  listFilter($('#camQ'),$('#tl'));$('#camQ').oninput=e=>{S.camQ=e.target.value;const pos=e.target.selectionStart;renderCameras().then(()=>{const n=$('#camQ');if(n){n.focus();n.setSelectionRange(pos,pos)}})};
  $$('#tl li[data-cam]').forEach(li=>li.onclick=()=>{S.camSel=li.dataset.cam;CV.over={};renderCameras()});
  const panel=$('#camPanel'),fresh=()=>parseBlocks(t.text).find(x=>x.name===(quick()?BAT_CAMS[0]:S.camSel));
  const preview=f2=>{if(!CV.viewer||!CV.viewer.ok)return;const bb=fresh();if(!bb)return;const p2=camPose(bb,f2||bb.f);if(!p2)return;CV.viewer.st.cam=p2;CV.viewer.refresh()};
  if(S.camSel==='*presets'){panel.innerHTML=camPacksHtml(t,O,B);
    const pv=k=>{CV.pk=k;$$('.pack').forEach(x=>x.classList.toggle('sel',x.dataset.pk===k));const E=camPackEdits(k,O,B).filter(e=>e[0]===BAT_CAMS[0]),cur=fresh();if(!cur)return;const f2={...cur.f};E.forEach(([,kk,v])=>f2[kk]=v);preview(f2)};
    $$('[data-pkp]').forEach(el=>el.onclick=e=>{e.stopPropagation();pv(el.dataset.pkp)});$$('.pack').forEach(el=>el.onclick=()=>pv(el.dataset.pk));
    $$('[data-pka]').forEach(el=>el.onclick=e=>{e.stopPropagation();const k=el.dataset.pka,E=camPackEdits(k,O,B);editText(t,'camera pack: '+k,()=>E.forEach(([n,kk,v])=>putField(t,n,kk,v)));CV.pk=null;toast(`Applied “${esc(CAM_PACKS.find(x=>x[0]===k)[1])}” to ${new Set(E.map(x=>x[0])).size} cameras. Save all to write camera.txt.`);renderCameras()});
    if(CV.pk)setTimeout(()=>pv(CV.pk),50);
  }else if(S.camSel==='*bat'){const cams=BAT_CAMS.map(n=>[n,O.get(n)]).filter(x=>x[1]);const of=cams[0]&&cams[0][1].f,cur=fresh();
    const d=of&&cur?batDelta(of,cur.f):{back:0,up:0,zoom:0,tilt:0};CV.bat=CV.bat||{keep:true};
    const sl=(k,l,mn,mx,st,u)=>`<label class="f slider"><span>${l}</span><div class="sl"><input type="range" data-bk="${k}" min="${mn}" max="${mx}" step="${st}" value="${d[k]}"><output id="bo_${k}">${d[k]>0?'+':''}${d[k]} ${u}</output></div></label>`;
    const dof=cur&&cur.f.DepthOfField;
    panel.innerHTML=`<h3>Presets</h3><div class="chips">${BAT_PRESETS.map(([l],i)=>`<button class="chip" data-bp="${i}">${l}</button>`).join('')}</div>
      <h3>Adjust</h3>${sl('back','Move back',-6,40,.5,'ft')}${sl('up','Raise',-3,40,.5,'ft')}${sl('zoom','Zoom out (FOV)',-15,25,.5,'°')}${sl('tilt','Tilt',-15,15,.25,'°')}
      <label class="chk"><input type="checkbox" id="batKeep"${CV.bat.keep?' checked':''}> Keep the pitcher centred when moving</label>
      ${dof!=null?`<label class="chk"><input type="checkbox" id="batDof"${/true/i.test(dof)?' checked':''}> Depth-of-field blur</label>`:''}
      <p class="note">Writes PosX/Y/Z, Heading, Pitch and FOV of ${cams.map(c=>`<code>${c[0]}</code>`).join(', ')}. Left-handed cameras stay mirror images; the 4:3 ones keep their own framing. Tilt is added on top.</p>
      <p><button id="batOpen" class="link">Edit the right-handed camera field by field →</button></p>`;
    const read=()=>({back:+$('[data-bk=back]').value,up:+$('[data-bk=up]').value,zoom:+$('[data-bk=zoom]').value,tilt:+$('[data-bk=tilt]').value});
    const outs=v=>Object.entries(v).forEach(([k,x])=>{const o=$('#bo_'+k);if(o)o.textContent=(x>0?'+':'')+x+' '+(k==='zoom'||k==='tilt'?'°':'ft')});
    const commit=v=>editText(t,'batting view',()=>{for(const [n,ob] of cams){const nf=batAdjust(ob.f,v,CV.bat.keep);for(const k of ['PosX','PosY','PosZ','Heading','Pitch','FOV'])putField(t,n,k,nf[k])}});
    $$('[data-bk]').forEach(el=>{el.oninput=()=>{const v=read();outs(v);if(of)preview(batAdjust(of,v,CV.bat.keep))};el.onchange=()=>{commit(read());renderCameras()}});
    $('#batKeep').onchange=e=>{CV.bat.keep=e.target.checked;commit(read());renderCameras()};
    const bd=$('#batDof');if(bd)bd.onchange=e=>{editText(t,'batting blur',()=>{for(const [n] of cams)putField(t,n,'DepthOfField',e.target.checked?'true':'false')});renderCameras()};
    $$('[data-bp]').forEach(el=>el.onclick=()=>{commit(BAT_PRESETS[+el.dataset.bp][1]);renderCameras()});
    $('#batOpen').onclick=()=>{S.camSel=BAT_CAMS[0];renderCameras()};
  }else if(b){const ob=O.get(b.name),tw=twinOf(b.name),twin=tw&&B.find(x=>x.name===tw)&&/^(cStandardCam|cCollisionCam)$/.test(b.type)?tw:null;CV.link=CV.link??true;
    const row=k=>{const v=b.f[k],[l,hint]=CAM_FIELD[k]||[k.replace(/([a-z])([A-Z])/g,'$1 $2'),''],ch=ob&&ob.f[k]!==v,lab=`<span>${esc(l)}${ch?' <i class="dot" title="changed"></i>':''}</span>`;
      if(isBool(v))return `<label class="chk f-b"><input type="checkbox" data-cf="${k}"${/true/i.test(v)?' checked':''}> ${esc(l)}${ch?' <i class="dot"></i>':''}${hint?`<small>${esc(hint)}</small>`:''}</label>`;
      const r=CAM_RANGE[k],num=v!==''&&!isNaN(+v);
      if(r&&num){const mn=Math.min(r[0],+v),mx=Math.max(r[1],+v);return `<label class="f slider">${lab}<div class="sl"><input type="range" data-cr="${k}" min="${mn}" max="${mx}" step="${r[2]}" value="${+v}"><input type="number" data-cf="${k}" step="${r[2]}" value="${esc(v)}"></div>${hint?`<small>${esc(hint)}</small>`:''}</label>`}
      return `<label class="f">${lab}<input ${num?'type="number" step="any"':''} data-cf="${k}" value="${esc(v)}">${hint?`<small>${esc(hint)}</small>`:''}</label>`};
    const G=[['Position',['PosX','PosY','PosZ']],['Aim',['Heading','Pitch','Roll','FOV']],['Target',['TargetX','TargetY','TargetZ']]],used=new Set(G.flatMap(g=>g[1]));
    const rest=b.order.filter(k=>!used.has(k));
    panel.innerHTML=`${G.map(([l,ks])=>{const xs=ks.filter(k=>k in b.f);return xs.length?`<h3>${l}</h3><div class="fgrid">${xs.map(row).join('')}</div>`:''}).join('')}
      ${rest.length?`<h3>Settings</h3><div class="fgrid">${rest.filter(k=>!isBool(b.f[k])).map(row).join('')}</div><div class="chkgrid">${rest.filter(k=>isBool(b.f[k])).map(row).join('')}</div>`:''}
      <div class="row camfoot">${twin?`<label class="chk"><input type="checkbox" id="camLink"${CV.link?' checked':''}> Keep <code>${esc(twin)}</code> as its mirror image</label>`:''}<span class="grow"></span>
        <button id="camRevert" class="ghost"${ob&&b.order.some(k=>ob.f[k]!==b.f[k])?'':' disabled'}>Back to stock</button></div>`;
    const write=(vals)=>editText(t,b.name,()=>{for(const [k,v] of Object.entries(vals))putField(t,b.name,k,v);if(twin&&CV.link){const m=mirrorCam({...b.f,...vals});for(const k of Object.keys(vals)){const mk=k==='PosX'?'PosZ':k==='PosZ'?'PosX':k==='TargetX'?'TargetZ':k==='TargetZ'?'TargetX':k;putField(t,twin,mk,m[mk])}}});
    $$('[data-cr]').forEach(el=>{const k=el.dataset.cr,n=panel.querySelector(`[data-cf="${k}"]`);el.oninput=()=>{n.value=fnum(+el.value);CV.over[k]=n.value;preview({...b.f,...CV.over})};el.onchange=()=>{CV.over={};write({[k]:fnum(+el.value)});renderCameras()}});
    $$('[data-cf]').forEach(el=>el.onchange=()=>{const k=el.dataset.cf;let v=el.type==='checkbox'?(el.checked?'true':'false'):el.value.trim();if(el.type==='number'){if(v===''||isNaN(+v))return toast('Enter a number');v=fnum(+v)}write({[k]:v});renderCameras()});
    const lk=$('#camLink');if(lk)lk.onchange=e=>{CV.link=e.target.checked};
    $('#camRevert').onclick=()=>{if(!ob)return;write(Object.fromEntries(b.order.filter(k=>k in ob.f).map(k=>[k,ob.f[k]])));renderCameras()};
  }
  if(pose)camMount(fresh,preview,t);
}
async function camMount(fresh,preview,t){const host=$('#camHost');if(!host)return;
  if(!CV.canvas){CV.canvas=document.createElement('canvas');CV.canvas.className='mvcanvas';CV.viewer=Player3D.create(CV.canvas);if(!CV.viewer.ok){host.innerHTML='<p class="note">WebGL is not available.</p>';return}}
  host.appendChild(CV.canvas);const v=CV.viewer;v.st.noFloor=true;preview();
  // drag = aim, wheel = zoom: write straight to the fields (one undo step per gesture)
  let drag=null;v.st.onCamDrag=(dx,dy)=>{const b=fresh();if(!b||!('Heading' in b.f))return;drag=drag||{h:+b.f.Heading,p:+b.f.Pitch};const fov=+b.f.FOV||40,k=fov/Math.max(200,CV.canvas.clientHeight);
    drag.h+=dx*k;drag.p=Math.max(-89,Math.min(89,drag.p+dy*k));const o={...b.f,Heading:fnum(drag.h),Pitch:fnum(drag.p)};preview(o);const sh=$('[data-cf=Heading]'),sp=$('[data-cf=Pitch]');if(sh)sh.value=o.Heading;if(sp)sp.value=o.Pitch};
  v.st.onCamDragEnd=()=>{if(!drag)return;const d=drag;drag=null;const b=fresh();if(!b)return;if(S.camSel[0]==='*'){toast('Use the sliders for the batting view, or open the camera field by field to aim it.');preview();return}
    const tw=twinOf(b.name),cams=parseBlocks(t.text),twin=tw&&CV.link&&cams.some(x=>x.name===tw)&&/^(cStandardCam|cCollisionCam)$/.test(b.type)?tw:null;
    editText(t,b.name,()=>{putField(t,b.name,'Heading',fnum(d.h));putField(t,b.name,'Pitch',fnum(d.p));if(twin){putField(t,twin,'Heading',fnum(90-d.h));putField(t,twin,'Pitch',fnum(d.p))}});renderCameras()};
  v.st.onCamWheel=s=>{const b=fresh();if(!b||!('FOV' in b.f)||S.camSel[0]==='*')return;clearTimeout(CV.wt);CV.wf=Math.max(5,Math.min(120,(CV.wf??+b.f.FOV)+s*1.5));preview({...b.f,FOV:fnum(CV.wf)});const n=$('[data-cf=FOV]');if(n)n.value=fnum(CV.wf);
    CV.wt=setTimeout(()=>{const val=fnum(CV.wf);CV.wf=null;editText(t,b.name,()=>putField(t,b.name,'FOV',val));renderCameras()},450)};
  const stEl=$('#camStatus'),st=x=>{const e=$('#camStatus');if(e)e.innerHTML=x?'<span class="spin"></span> '+esc(x):''};
  const pk=$('#camPark');if(pk)pk.onchange=e=>{CV.park=e.target.value;CV.base=null;camMount(fresh,preview,t)};
  const sd=$('#camStand');if(sd)sd.onchange=e=>{CV.stand=e.target.checked;CV.base=null;camMount(fresh,preview,t)};
  const lefty=/Left|_left/.test(S.camSel[0]==='*'?'':S.camSel||''),fb=fresh(),vv=k=>!fb||!(k in fb.f)||+fb.f[k]>0,vis={c:vv('CatcherVisibility'),u:vv('UmpireVisibility')},key=CV.park+'|'+CV.stand+'|'+lefty+'|'+vis.c+vis.u;if(CV.base===key)return;
  const base=stadiumBase(CV.park,false)||stadiumBase(CV.park,true);if(!base){st('');return}
  const gen=++CV.gen;st('Loading the ballpark…');
  try{const ms=await stadiumScene(base,st);if(gen!==CV.gen)return;const list=ms.map(m=>({...m,hidden:m.hidden||m.sky||(m.alpha&&!m.tex)||(!/_n$/.test(base)&&/night_|rooflight|floodlightglow/i.test(m.nm||''))}));
    if(CV.stand)list.push(...standIns(lefty,vis));v.set(list,{keepView:true});v.st.noFloor=true;v.st.bg=/_n$/.test(base)?[.04,.05,.09]:[.62,.75,.9];CV.base=key;preview();st('')}
  catch(e){const el=$('#camStatus');if(el)el.innerHTML='<span class="bad">'+esc(e.message)+'</span>'}}

/* ---------- ballpark textures: browse, pick from the 3D view, edit / replace / copy from another park ---------- */
const STX_CATS=[['ads','Ads & signs',n=>/(^|_)ads?(_|$)|^ad_|banner|pepsi|msv|jumbotron|scor|board|clock|decal|logo|flag|polebanner|ilivefor|luxbox_tv|^let_|^num_|numbers|sign|bird|camera_cm/i.test(n)],
  ['field','Field',n=>/field|grass|dirt|homeplate|plateslab|^base_|foul|warntrack|mound|tarp/i.test(n)],
  ['stands','Stands & dugouts',n=>/seat|cmats|stair|padding|rail|backstop|bench|dugout|luxbox|crowd|chain|fence|speaker|mic_|telephone/i.test(n)],
  ['city','Buildings & city',n=>/building|brick|whouse|window|skyline|city|street|concrete|roof|metal|warehouse|pratt|eutaw|stone|cars|parking|pole|wire|flood|light|glass|wood|garbage/i.test(n)],
  ['nature','Sky & plants',n=>/sky|tree|ivy|shrub|petunia|plant|bark/i.test(n)],
  ['fx','Effects',n=>/^(dust|explode|fireball|glass_\d|glow|grass_1|paper|ringglow|shock|smoke|spark|star|windows_04|bat_cm)/i.test(n)],
  ['other','Other',()=>true]];
const stxMap=n=>/^lm_|_(nm|sm|rm|si|ne|bm|ad|om|im)$/i.test(n.replace(/\.bct$/i,''));
const stxCat=n=>stxMap(n)?'maps':STX_CATS.find(c=>c[2](n))[0];
const STX={cat:'all',q:'',src:'park',sel:null,both:true};
function stxSources(code,night){const c=String(code).trim().toLowerCase(),d=`models/stadiums/${c}/`,n=night?'_n':'',out=[];const base=stadiumBase(c,night)||stadiumBase(c,!night);
  if(base)out.push(['park','Ballpark',base+'.tex']);for(const [k,l,f] of [['men','Crowd (men)',`crowd_${c}${n}_male_cm.tex`],['women','Crowd (women)',`crowd_${c}${n}_female_cm.tex`]])if(FS.has(d+f))out.push([k,l,d+f]);return out}
function pxResize(px,w,h,W,H){if(w===W&&h===H)return new Uint8ClampedArray(px);const a=document.createElement('canvas');drawTo(a,px,w,h);const b=document.createElement('canvas');b.width=W;b.height=H;const g=b.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(a,0,0,W,H);return g.getImageData(0,0,W,H).data}
async function stxRefresh3D(p,name){const a=S.tex[p];if(!a)return;const i=a.t.ents.findIndex(e=>e.name.toLowerCase().replace(/\.bct$/,'')===name);if(i<0)return;
  let d;try{d=await decodeEntry(a.t.ents[i].comp,256)}catch(_){return}if(!d||d.kind!=='tex')return;const base=p.replace(/\.tex$/,''),lists=[SV.viewer&&SV.viewer.st.meshes,SV.cache.get(base),CV.viewer&&CV.viewer.st.meshes];
  for(const L of lists)if(L)for(const m of L)if(m.tn===name)m.tex=d;if(SV.viewer)SV.viewer.refresh();if(CV.viewer)CV.viewer.refresh()}
function stxFlash(name){if(!SV.viewer)return;const ms=SV.viewer.st.meshes.filter(m=>m.tn===name);if(!ms.length)return;let k=0;clearInterval(STX.fl);
  STX.fl=setInterval(()=>{k++;ms.forEach(m=>m.tint=k%2?[1.7,1.45,.55]:null);SV.viewer.refresh();if(k>=6){clearInterval(STX.fl);ms.forEach(m=>m.tint=null);SV.viewer.refresh()}},220)}
function stxHtml(){return `<div class="sect"><div class="spread"><h3>Ballpark textures</h3><span class="tag" id="stxInfo"></span></div><p class="note">Click anything in the 3D view to find its texture, or browse below. Edit it in the painter, replace it with an image, or copy one from another ballpark. Changes show in 3D right away and are saved with Save all.</p><div id="stx"><span class="spin"></span></div></div>`}
async function stxMount(r){const box=$('#stx');if(!box)return;const code=String(r.code||'').trim().toLowerCase(),srcs=stxSources(code,SV.night);
  if(!srcs.length){box.innerHTML='<p class="note">No texture files for this ballpark.</p>';return}
  if(!srcs.some(s=>s[0]===STX.src))STX.src='park';const src=srcs.find(s=>s[0]===STX.src)||srcs[0],p=src[2];let a;
  try{a=await archiveFor(p)}catch(e){box.innerHTML=`<p class="bad">${esc(e.message)}</p>`;return}if(!a||!$('#stx'))return;
  const base=p.replace(/\.tex$/,''),scene=SV.cache.get(base),uses=new Map();if(scene)for(const m of scene)if(m.tn)uses.set(m.tn,(uses.get(m.tn)||0)+1);
  const all=a.t.ents.map((e,i)=>({i,e,n:e.name.replace(/\.bct$/i,''),k:e.name.toLowerCase().replace(/\.bct$/,'')})).map(x=>({...x,cat:STX.src==='park'?stxCat(x.n):'stands',used:uses.get(x.k)||0}));
  const cnt=c=>c==='all'?all.filter(x=>x.cat!=='maps').length:c==='edited'?all.filter(x=>a.edited.has(x.i)).length:all.filter(x=>x.cat===c).length;
  const cats=[['all','All'],...(STX.src==='park'?STX_CATS.map(c=>[c[0],c[1]]):[]),['maps','Lighting & detail maps'],['edited','Edited']].filter(([c])=>c==='all'||c==='edited'||cnt(c));
  if(!cats.some(c=>c[0]===STX.cat))STX.cat='all';const q=STX.q.toLowerCase();
  const list=all.filter(x=>(STX.cat==='all'?x.cat!=='maps':STX.cat==='edited'?a.edited.has(x.i):x.cat===STX.cat)&&(!q||x.n.toLowerCase().includes(q))).sort((x,y)=>(y.used>0)-(x.used>0)||x.n.localeCompare(y.n));
  if(STX.sel&&!all.some(x=>x.k===STX.sel))STX.sel=null;const sel=all.find(x=>x.k===STX.sel);
  const info=$('#stxInfo');if(info)info.innerHTML=`<code>${esc(p)}</code> · ${a.t.n} textures${a.edited.size?` · <b class="ok">${a.edited.size} edited</b>`:''}`;
  box.innerHTML=`<div class="stxbar">${srcs.length>1?`<div class="seg" id="stxSrc">${srcs.map(([k,l])=>`<button data-s="${k}" class="${k===STX.src?'on':''}">${l}</button>`).join('')}</div>`:''}
     <input id="stxQ" placeholder="Search textures" value="${esc(STX.q)}"></div>
    <div class="chips" id="stxCats">${cats.map(([c,l])=>`<button class="chip${c===STX.cat?' on':''}" data-c="${c}">${l} <span>${cnt(c)}</span></button>`).join('')}</div>
    <div class="stxwrap"><div class="stxgrid" data-sk="stxg">${list.slice(0,400).map(x=>`<button class="stxi${x.k===STX.sel?' on':''}" data-k="${esc(x.k)}" title="${esc(x.n)}"><canvas data-sth="${x.i}" class="checker" width="72" height="72"></canvas><span>${esc(x.n)}</span>${a.edited.has(x.i)?'<i class="edot"></i>':''}</button>`).join('')||'<p class="note">Nothing matches.</p>'}</div>
     <div class="stxdet" id="stxDet">${sel?'<span class="spin"></span>':'<div class="camnone"><b>Pick a texture</b><span>Click a tile, or click a sign, wall or seat in the 3D view.</span></div>'}</div></div>`;
  const re=()=>stxMount(r);
  $$('#stxSrc [data-s]').forEach(b=>b.onclick=()=>{STX.src=b.dataset.s;STX.sel=null;STX.cat='all';re()});
  $$('#stxCats [data-c]').forEach(b=>b.onclick=()=>{STX.cat=b.dataset.c;re()});
  const qi=$('#stxQ');qi.oninput=()=>{STX.q=qi.value;const pos=qi.selectionStart;re().then(()=>{const n=$('#stxQ');if(n){n.focus();n.setSelectionRange(pos,pos)}})};
  $$('.stxi[data-k]').forEach(b=>b.onclick=()=>{STX.sel=b.dataset.k;stxFlash(STX.sel);re()});
  if(SV.viewer)SV.viewer.st.onPick=m=>{if(!m||!m.tn||!$('#stx'))return;STX.src='park';STX.sel=m.tn;const c=stxCat(m.tn);if(STX.cat!=='all'&&STX.cat!==c)STX.cat='all';STX.q='';stxFlash(m.tn);re().then(()=>{const el=$('.stxi.on');if(el)el.scrollIntoView({block:'nearest'})})};
  // thumbnails, four at a time
  const todo=list.slice(0,400).map(x=>x.i);let k=0;const next=async()=>{while(k<todo.length){const i=todo[k++];if(!document.querySelector(`[data-sth="${i}"]`))return;
    try{const t2=a.thumbs[i]||(a.thumbs[i]=await decodeEntry(a.t.ents[i].comp,88));const c=document.querySelector(`[data-sth="${i}"]`);if(c&&t2.kind==='tex')drawTo(c,t2.px,t2.w,t2.h)}catch(_){}}};for(let n=0;n<4;n++)next();
  if(!sel)return;const det=$('#stxDet');let d;try{d=await fullEntry(a,sel.i)}catch(e){det.innerHTML=`<p class="bad">${esc(e.message)}</p>`;return}if(!det.isConnected||d.kind!=='tex'){if(det.isConnected)det.innerHTML='<p class="note">Not a picture.</p>';return}
  const nk=nmKind(sel.n,d.inf,d.px),vpx=nk?nmToView(d.px,nk):d.px;
  const otherP=STX.src==='park'?(()=>{const ob=stadiumBase(code,!/_n$/.test(base));return ob?ob+'.tex':null})():p.includes('_n_')?p.replace(`${code}_n_`,`${code}_`):p.replace(`crowd_${code}_`,`crowd_${code}_n_`);
  const other=otherP&&otherP!==p&&FS.has(otherP)?otherP:null,isMap=stxMap(sel.n);
  det.innerHTML=`<div class="stxbig checker"><canvas id="stxCv"></canvas></div>
    <h4>${esc(sel.n)}</h4><p class="tag">${d.inf.w}×${d.inf.h} · ${d.inf.fmt}${d.inf.fmt!=='DXT1'?' · has transparency':''} · ${STX.src!=='park'?'crowd shirts':sel.used?`used on ${sel.used} piece${sel.used>1?'s':''} of the ballpark`:'not drawn in the 3D view'}</p>
    ${nk?`<p class="note">${NM_NOTE}</p>`:isMap?'<p class="note">Lighting or detail map: it changes shading, not the visible picture.</p>':''}
    <div class="btns g2"><button id="stxEdit" class="pri">Edit in the painter</button><button id="stxImp">Replace with image…</button><button id="stxCopy">Copy from a park…</button><button id="stxPng" class="ghost">Export PNG</button><button id="stxOpen" class="ghost">Open in Textures</button>${a.edited.has(sel.i)?'<button id="stxRev" class="ghost">Revert</button>':''}</div>
    ${other?`<label class="chk"><input type="checkbox" id="stxBoth"${STX.both?' checked':''}> Also change the ${/_n/.test(base)||p.includes('_n_')?'day':'night'} version</label>`:''}`;
  drawTo($('#stxCv'),vpx,d.w,d.h);
  const apply=async vp=>{const px=nk?nmFromView(vp,nk):vp;await setEntryPixels(a,sel.i,px);let extra='';
    if(other&&STX.both){const a2=await archiveFor(other),j=a2?a2.t.ents.findIndex(e=>e.name.toLowerCase().replace(/\.bct$/,'')===sel.k):-1;if(j>=0){const d2=await fullEntry(a2,j),k2=nmKind(sel.n,d2.inf,d2.px);await setEntryPixels(a2,j,k2?nmFromView(pxResize(vp,d.w,d.h,d2.w,d2.h),k2):pxResize(px,d.w,d.h,d2.w,d2.h));extra=' (day and night)';stxRefresh3D(other,sel.k)}}
    await stxRefresh3D(p,sel.k);renderTop();toast('Applied'+extra+'. Save all writes it to the game.');re()};
  $('#stxEdit').onclick=async()=>{const orig=a.orig[sel.i]===a.t.ents[sel.i].comp?d.px:(await decodeEntry(a.orig[sel.i])).px;const out=await ImageEditor.open({title:sel.n,w:d.w,h:d.h,px:vpx,orig:nk?nmToView(orig,nk):orig,alpha:!nk&&d.inf.fmt!=='DXT1'});if(out)apply(out)};
  $('#stxImp').onclick=async()=>{const f=await pickImage();if(!f)return;try{apply(await imageToPx(f,d.w,d.h))}catch(_){toast('Could not read that image')}};
  $('#stxPng').onclick=async()=>download(sel.n+'.png',await pngBytes(vpx,d.w,d.h));
  $('#stxOpen').onclick=()=>go('textures',{tgrp:'stadiums',fsel:p,aq:sel.n});
  const rv=$('#stxRev');if(rv)rv.onclick=async()=>{const old=a.t.ents[sel.i].comp,i=sel.i,wasC=a.cache[i];a.t.ents[i].comp=a.orig[i];a.edited.delete(i);delete a.cache[i];delete a.thumbs[i];invalidateThumbs(a.p);
    S.undo.push({label:a.name,undo:()=>{a.t.ents[i].comp=old;a.edited.add(i);if(wasC)a.cache[i]=wasC;delete a.thumbs[i]}});await stxRefresh3D(p,sel.k);renderTop();re()};
  const bo=$('#stxBoth');if(bo)bo.onchange=e=>{STX.both=e.target.checked};
  $('#stxCopy').onclick=()=>stxCopyFrom(code,sel,d,apply)}
async function stxCopyFrom(code,sel,d,apply){const parks=parkChoices().filter(x=>x.code!==code);if(!parks.length)return toast('No other ballparks in the data folder.');
  const M={park:STX.cpark&&parks.some(x=>x.code===STX.cpark)?STX.cpark:parks[0].code,night:false,q:sel.n.replace(/_?(cm|CM)[0-9a-f]{0,4}$/,'').replace(/\d+$/,'').slice(0,14),pick:null};
  const el=document.createElement('div');el.className='fpick';document.body.appendChild(el);const close=()=>el.remove();
  const draw=async()=>{const base=stadiumBase(M.park,M.night)||stadiumBase(M.park,!M.night),a=base&&await archiveFor(base+'.tex');
    const q=M.q.toLowerCase(),xs=a?a.t.ents.map((e,i)=>({i,n:e.name.replace(/\.bct$/i,'')})).filter(x=>!stxMap(x.n)&&(!q||x.n.toLowerCase().includes(q))):[];
    el.innerHTML=`<div class="box cpbox"><div class="hd"><b>Copy a texture into ${esc(sel.n)}</b><span class="tag">${d.w}×${d.h} · the picture is scaled to fit</span><span class="grow"></span><button id="cpX" class="ghost">Close</button></div>
      <div class="cptools"><select id="cpPark">${parks.map(x=>`<option value="${x.code}"${x.code===M.park?' selected':''}>${esc(x.name)}</option>`).join('')}</select>
        <div class="seg"><button data-n="0" class="${M.night?'':'on'}">Day</button><button data-n="1" class="${M.night?'on':''}">Night</button></div><input id="cpQ" placeholder="Search" value="${esc(M.q)}"><span class="tag">${xs.length} shown</span></div>
      <div class="stxgrid cpgrid">${xs.slice(0,300).map(x=>`<button class="stxi${M.pick===x.i?' on':''}" data-i="${x.i}" title="${esc(x.n)}"><canvas data-cth="${x.i}" class="checker" width="72" height="72"></canvas><span>${esc(x.n)}</span></button>`).join('')||'<p class="note">Nothing matches. Clear the search to see everything.</p>'}</div>
      <div class="cpfoot"><span class="tag">${M.pick!=null&&a?esc(a.t.ents[M.pick].name):'Pick a texture'}</span><span class="grow"></span><button id="cpUse" class="pri"${M.pick!=null?'':' disabled'}>Use this texture</button></div></div>`;
    el.querySelector('#cpX').onclick=close;el.onclick=e=>{if(e.target===el)close()};
    el.querySelector('#cpPark').onchange=e=>{M.park=STX.cpark=e.target.value;M.pick=null;draw()};
    el.querySelectorAll('.seg [data-n]').forEach(b=>b.onclick=()=>{M.night=b.dataset.n==='1';M.pick=null;draw()});
    const qi=el.querySelector('#cpQ');qi.oninput=()=>{M.q=qi.value;const pos=qi.selectionStart;draw().then(()=>{const n=el.querySelector('#cpQ');n.focus();n.setSelectionRange(pos,pos)})};
    el.querySelectorAll('.stxi[data-i]').forEach(b=>b.onclick=()=>{M.pick=+b.dataset.i;el.querySelectorAll('.stxi').forEach(x=>x.classList.toggle('on',x===b));el.querySelector('#cpUse').disabled=false;el.querySelector('.cpfoot .tag').textContent=a.t.ents[M.pick].name});
    el.querySelector('#cpUse').onclick=async()=>{if(M.pick==null)return;const s=await fullEntry(a,M.pick);if(s.kind!=='tex')return toast('Not a picture');close();const sk=nmKind(a.t.ents[M.pick].name,s.inf,s.px);apply(pxResize(sk?nmToView(s.px,sk):s.px,s.w,s.h,d.w,d.h))};
    if(!a)return;const todo=xs.slice(0,300).map(x=>x.i);let k=0;const next=async()=>{while(k<todo.length){const i=todo[k++];if(!el.isConnected)return;try{const t2=a.thumbs[i]||(a.thumbs[i]=await decodeEntry(a.t.ents[i].comp,88));const c=el.querySelector(`[data-cth="${i}"]`);if(c&&t2.kind==='tex')drawTo(c,t2.px,t2.w,t2.h)}catch(_){}}};for(let n=0;n<4;n++)next()};
  draw()}

/* ======================= sound mix (data/audio/audiomixer.txt): per-situation channel volumes in dB ======================= */
const mixFile=()=>S.files.find(f=>/(^|\/)audiomixer\.txt$/i.test(f.p));
const MIX_CH={damon:'Commentary (play-by-play)',commentary:'All commentary',pa_announcer:'PA announcer',hecklers:'Hecklers',umpire:'Umpire',chants_rallies:'Chants & rallies',ditties:'Organ ditties',
  jukebox:'Music (jukebox)',transition_music:'Transition music',music:'All music',crowd_bed:'Crowd background',crowd_reactions:'Crowd reactions',stream_rx:'Crowd reaction streams',clutchBed:'Clutch moment bed',
  clutchSweeteners:'Clutch moment sweeteners',crowd:'All crowd',envamb:'Stadium ambience',stadium_sfx:'Stadium sound effects',ambience:'All stadium sound',game_sfx:'Game sound effects',pitcher:'Pitcher',catcher:'Catcher',
  motions:'Player motions',physiology:'Player grunts',collisions:'Collisions',powerups:'Power-ups',stream_fx:'Effect streams',frontend:'Menus',hud_sfx:'HUD sounds',fe_widgets:'Menu widgets',fe_layer4:'Menu layer 4',master_volume:'Master'};
const MIX_BASE=['Default','RegularSeason','PostSeason','SpringTraining','MexicoStadium','JapanStadium','HouseThatRuthBuilt'];
const MIX_QUICK=[['damon','Commentary','The play-by-play commentator'],['pa_announcer','PA announcer','Batter introductions and stadium announcements'],['hecklers','Hecklers','Fans shouting at players'],
  ['umpire','Umpire','Strike and out calls'],['ditties','Organ ditties','Stadium organ riffs'],['jukebox','Music','In-game songs'],['chants_rallies','Chants & rallies','Crowd chants']];
function parseMix(text){const out=[],re=/cAudioMixerLayer\s+(\w+)\s*\{/g;let m;const starts=[];while((m=re.exec(text)))starts.push({name:m[1],at:m.index});
  starts.forEach((s,i)=>{const end=i+1<starts.length?starts[i+1].at:text.length,seg=text.slice(s.at,end),vm=/cAudioMixerParamMap\s+Volume\s*\{([^}]*)\}/.exec(seg);
    const L={name:s.name,vol:{},start:-1,end:-1};if(vm){const o=s.at+vm.index+vm[0].indexOf('{')+1;L.start=o;L.end=o+vm[1].length;for(const mm of vm[1].matchAll(/(\w+)\s*=\s*"?([-\d.]+)"?/g))L.vol[mm[1]]=+mm[2]}out.push(L)});
  const ch=[...new Set([...text.matchAll(/cAudioMixerChannel\s+(\w+)/g)].map(x=>x[1]))];return {layers:out,channels:ch}}
function putMix(t,layer,key,val){const M=parseMix(t.text),L=M.layers.find(x=>x.name===layer);if(!L||L.start<0)return false;const body=t.text.slice(L.start,L.end),re=new RegExp('(\\b'+key+'\\s*=\\s*)"?[-\\d.]+"?');
  const v=fnum(val),nb=re.test(body)?body.replace(re,(_,a)=>a+'"'+v+'"'):body.replace(/\s*$/,`\n\t\t\t${key} = "${v}"\n\t\t`);if(nb===body)return false;t.text=t.text.slice(0,L.start)+nb+t.text.slice(L.end);return true}
function delMix(t,layer,key){const M=parseMix(t.text),L=M.layers.find(x=>x.name===layer);if(!L||L.start<0)return;const body=t.text.slice(L.start,L.end),nb=body.replace(new RegExp('\\n?[ \\t]*\\b'+key+'\\s*=\\s*"?[-\\d.]+"?[ \\t]*'),'');t.text=t.text.slice(0,L.start)+nb+t.text.slice(L.end)}
async function renderMixer(){const f=mixFile();
  if(!f){W(`<div class="empty"><h2>audiomixer.txt ${NATIVE?'was not found in data/audio':'is not loaded'}</h2><p>It sets how loud the commentary, PA announcer, crowd, music and effects are in each situation.</p></div>`);return}
  const t=await openTxt(f.p);if(S.tab!=='mixer')return;const M=parseMix(t.text),O=parseMix(t.orig),bases=MIX_BASE.filter(n=>M.layers.some(l=>l.name===n&&l.start>=0));
  const off=k=>bases.length&&bases.every(n=>{const l=M.layers.find(x=>x.name===n);return l.vol[k]!=null&&l.vol[k]<=-90});
  const layers=M.layers.filter(l=>l.start>=0);if(!S.mixL||!layers.some(l=>l.name===S.mixL))S.mixL='Default';const L=layers.find(l=>l.name===S.mixL)||layers[0],OL=O.layers.find(l=>l.name===L.name)||{vol:{}};
  const keys=[...new Set([...Object.keys(L.vol),...(S.mixAll?M.channels.filter(c=>MIX_CH[c]):[])])];
  const row=k=>{const v=L.vol[k],has=v!=null,ch=has&&OL.vol[k]!==v||(!has&&OL.vol[k]!=null),mute=has&&v<=-90;
    return `<div class="mixrow${has?'':' unset'}"><span class="mixn">${esc(MIX_CH[k]||k)}<small>${esc(k)}${ch?' <i class="dot"></i>':''}</small></span>
      <input type="range" min="-40" max="20" step="0.5" value="${has&&!mute?v:0}" data-mx="${k}"${mute?' disabled':''}><output>${!has?'not set':mute?'off':(v>0?'+':'')+fnum(v)+' dB'}</output>
      <label class="chk"><input type="checkbox" data-mxo="${k}"${mute?' checked':''}> Off</label>${has?`<button class="ghost" data-mxd="${k}" title="Remove from this situation (use the default)">×</button>`:''}</div>`};
  W(`<div class="card"><div class="spread"><div><h2>Sound mix</h2><p class="sub">How loud each part of the game’s audio is. Values are in decibels added to the channel; −100 switches it off. Each situation (gameplay, menus, minigames, stadium themes) has its own list.</p></div><span class="tag"><code>${esc(f.p)}</code>${t.text!==t.orig?' · <b class="ok">edited</b>':''}</span></div>
    <h3>Quick switches</h3><p class="note">Turn a sound off in every gameplay situation (${bases.join(', ')}). Turning it back on restores the game’s values.</p>
    <div class="mixq">${MIX_QUICK.map(([k,l,d])=>`<label class="mixqi${off(k)?' off':''}"><input type="checkbox" data-mq="${k}"${off(k)?'':' checked'}><span><b>${esc(l)}</b><small>${esc(d)}</small></span></label>`).join('')}</div>
    <h3>Volumes</h3><div class="row" style="margin-bottom:10px"><label class="f inline"><span>Situation</span><select id="mixL">${layers.map(l=>`<option${l.name===L.name?' selected':''}>${esc(l.name)}</option>`).join('')}</select></label>
      <label class="chk"><input type="checkbox" id="mixAll"${S.mixAll?' checked':''}> Show channels this situation doesn’t set</label><span class="grow"></span><button id="mixRev" class="ghost"${t.text!==t.orig?'':' disabled'}>Back to the game’s mix</button></div>
    <div class="mixgrid">${keys.map(row).join('')||'<p class="note">This situation sets no volumes.</p>'}</div></div>`);
  const commit=fn=>{editText(t,'sound mix',fn);renderMixer()};
  $$('[data-mq]').forEach(el=>el.onchange=()=>{const k=el.dataset.mq;commit(()=>{for(const n of bases){if(!el.checked)putMix(t,n,k,-100);else{const o=O.layers.find(x=>x.name===n),ov=o&&o.vol[k];if(ov!=null)putMix(t,n,k,ov);else delMix(t,n,k)}}})});
  $$('[data-mx]').forEach(el=>{const out=el.nextElementSibling;el.oninput=()=>{const v=+el.value;out.textContent=(v>0?'+':'')+fnum(v)+' dB'};el.onchange=()=>commit(()=>putMix(t,L.name,el.dataset.mx,+el.value))});
  $$('[data-mxo]').forEach(el=>el.onchange=()=>{const k=el.dataset.mxo;commit(()=>{if(el.checked)putMix(t,L.name,k,-100);else{const ov=OL.vol[k];putMix(t,L.name,k,ov!=null&&ov>-90?ov:0)}})});
  $$('[data-mxd]').forEach(el=>el.onclick=()=>commit(()=>delMix(t,L.name,el.dataset.mxd)));
  $('#mixL').onchange=e=>{S.mixL=e.target.value;renderMixer()};$('#mixAll').onchange=e=>{S.mixAll=e.target.checked;renderMixer()};
  $('#mixRev').onclick=()=>commit(()=>{t.text=t.orig})}

/* ======================= teams / stadiums / uniforms ======================= */
const NOTES={
 teams:'A trailing <code>^</code> is in the original data (a trademark marker); keep it for MLB names. The abbreviation is probably how the game finds team assets, so change it only if matching files exist.',
 stadiums:'Renaming a stadium only changes its text. The asset code points at the ballpark model folder (<code>models/stadiums/&lt;code&gt;</code>). Which park a team calls home is set on the Teams screen.',
 uniforms:'Label, style and colours take the words the game already uses (suggestions come from your file). Texture ID and short code point at the uniform art in <code>models/players/&lt;code&gt;.tex</code>; change them only to reuse another uniform’s art.'};
const stadiumName=id=>{const X=S.f.stadiums;if(!X)return null;const o=X.meta.offs.find(o=>rd32(X.b,o)===id);return o==null?null:getStr(X.b,o+4,35).replace(/\^/g,'')};
const teamIds=()=>{const T=S.f.teams;return T?T.meta.offs.map(o=>rd32(T.b,o)).filter(Boolean):[]};
function recTitle(k,r){if(k==='teams')return (r.city+' '+r.name).replace(/\^/g,'').trim()||'(empty slot)';if(k==='stadiums')return r.name.replace(/\^/g,'')||'(empty)';return `${has('teams')?teamName(r.team):'Team '+r.team} · ${r.label} (${r.style})`}
function renderTable(k){
  if(need(k))return;
  const X=S.f[k],{F,rs}=TBL[k],all=X.meta.offs.map(o=>readRec(X.b,o,F));
  S.sel[k]=Math.min(S.sel[k]||0,all.length-1);const r=all[S.sel[k]];
  const sug={};F.filter(f=>f.sug).forEach(f=>{sug[f.k]=[...new Set(all.map(x=>x[f.k]).filter(Boolean))].sort()});
  const sub=x=>k==='teams'?(x.abbr||'').toUpperCase():x.code;
  const fld=f=>{const v=r[f.k],lab=`<span>${f.l}${f.warn?' ⚠':''}</span>`;
    if(f.t==='str')return `<label class="f">${lab}<input data-fk="${f.k}" maxlength="${f.n-1}" value="${esc(v)}"${f.sug?` list="sg_${f.k}"`:''}></label>`;
    if(f.t==='enum32'||f.t==='enum8')return `<label class="f">${lab}<select data-fk="${f.k}">${opts(f.e,v)}</select></label>`;
    if(f.t==='park32'&&has('stadiums')){const e={};S.f.stadiums.meta.offs.forEach(o=>{const id=rd32(S.f.stadiums.b,o);e[id]=getStr(S.f.stadiums.b,o+4,35).replace(/\^/g,'')+' ('+id+')'});return `<label class="f">${lab}<select data-fk="${f.k}">${opts(e,v)}</select></label>`}
    if(f.t==='team32'&&has('teams'))return `<label class="f">${lab}<select data-fk="${f.k}">${teamOptions(v,true)}</select></label>`;
    const extra=f.t==='park32'&&stadiumName(v)?` — ${esc(stadiumName(v))}`:'';
    return `<label class="f">${lab}<input data-fk="${f.k}" type="number" min="0" max="${f.t==='u8'||f.t==='enum8'?255:4294967295}" value="${v}"><span class="tag">${extra}</span></label>`};
  const raw=[...X.b.slice(r.off,r.off+rs)].map(x=>x.toString(16).padStart(2,'0')).join(' ').replace(/((?:\S+ ){16})/g,'$1\n');
  const used=k==='stadiums'&&has('teams')?S.f.teams.meta.offs.map(o=>readTeam(S.f.teams.b,o)).filter(t=>t.park===r.id).map(t=>teamName(t.id)):null;
  // visuals: team logo, uniform shirt
  let pic='',picFn=null;
  if(k==='teams'&&FS.has('frontend/logos.big')){pic='<canvas id="tPic" class="checker" width="96" height="96"></canvas>';picFn=()=>paintThumb('#tPic','frontend/logos.big',`L${String(r.id).padStart(3,'0')}a.bct`,96)}
  if(k==='uniforms'){const up=`models/players/${r.code}.tex`;if(FS.has(up)){pic='<canvas id="tPic" width="96" height="96" style="background:#fff"></canvas>';picFn=()=>paintThumb('#tPic',up,'generic_shirt_cm.bct',96)}}
  const artBtn=k==='teams'&&FS.has('frontend/logos.big')?`<button id="tArt">Edit logos</button>`:k==='uniforms'&&FS.has(`models/players/${r.code}.tex`)?`<button id="tArt">Edit uniform art</button>`:'';
  const uv=(()=>{if(!FS.has(MP.bodies)||!has('players'))return null;if(k==='uniforms')return {team:r.team,unis:[r],code:r.code};
    if(k==='teams'){const unis=teamUniforms(r.id);if(!unis.length)return null;const want=S.uvUni&&S.uvUni[r.id],u=unis.find(x=>x.code===want)||unis.find(x=>!x.away)||unis[0];return {team:r.id,unis,code:u.code}}return null})();
  W(Object.entries(sug).map(([kk,vals])=>`<datalist id="sg_${kk}">${vals.map(v=>`<option value="${esc(v)}">`).join('')}</datalist>`).join('')+
  `<div class="two"><div class="list"><div class="tools"><input id="rq" data-keep="1" placeholder="Filter"></div><ul id="tl">${(()=>{const li=(x,i)=>`<li data-i="${i}" class="${i===S.sel[k]?'on':''}"><span>${esc(recTitle(k,x))}</span><small>${esc(sub(x))}</small></li>`;
      if(k==='teams')return groupedLis(all,x=>x.id,li);if(k==='uniforms')return groupedLis(all,x=>x.team,li,z=>teamName(z.x.team)+' '+z.x.label+' '+z.x.style);
      if(k==='stadiums'&&has('teams')){const home=new Map();S.f.teams.meta.offs.map(o=>readTeam(S.f.teams.b,o)).forEach(t=>{if(t.kind===1&&!home.has(t.park))home.set(t.park,t.id)});return groupedLis(all,x=>home.get(x.id),li,z=>recTitle('stadiums',z.x))}
      return all.map(li).join('')})()}</ul></div>
   <div class="card"><div class="hero">${pic||'<span></span>'}<div><div class="spread"><h2>${esc(recTitle(k,r))}</h2><span class="tag">${k.slice(0,-1)} id ${r.id}</span></div>
   <p class="note">${NOTES[k]}</p>${used?`<p class="note">Home park of: ${used.length?esc(used.join(', ')):'no team'}</p>`:''}${artBtn?`<div class="row">${artBtn}</div>`:''}</div></div>
   <div class="grid" style="margin-top:14px">${F.map(fld).join('')}</div>
   <p class="note">⚠ points at game assets. “?” marks a best guess from the data.</p>
   ${k==='teams'&&FS.has('frontend/teamunis.big')?picStripHtml('tuPics','Uniform cards <span class="tag">(frontend/teamunis.big)</span>'):''}
   ${k==='stadiums'&&FS.has('frontend/festads.big')?picStripHtml('stPics','Stadium pictures <span class="tag">(frontend/festads.big)</span>'):''}
   ${k==='stadiums'&&has('stadiums')?svHtml(r):''}
   ${uv?uvHtml(uv.team,uv.unis,uv.code):''}
   <details><summary>Advanced: raw ${rs}-byte record (hex)</summary><textarea id="rawhex" spellcheck="false">${raw}</textarea><div class="row" style="margin-top:8px"><button id="bRaw">Apply raw bytes</button><button id="bRev">Revert this record</button></div></details>
   </div></div>`);
  if(picFn)picFn();if(uv)uvMount(uv.team,uv.code);
  if(k==='teams'&&$('#tuPics'))picStripFill('tuPics','frontend/teamunis.big',[r.abbr,r.abbr2].map(x=>String(x||'').trim()).filter(Boolean),r.id,teamName(r.id));
  if(k==='stadiums'&&$('#svHost'))svMount(r);
  if(k==='stadiums'&&$('#stPics'))picStripFill('stPics','frontend/festads.big',[String(r.code||'').trim()],r.id,recTitle('stadiums',r));
  const re=()=>renderTable(k);
  listFilter($('#rq'),$('#tl'));
  $$('#tl li[data-i]').forEach(li=>li.onclick=()=>{S.sel[k]=+li.dataset.i;re()});
  $$('[data-fk]').forEach(el=>el.onchange=()=>{const f=F.find(x=>x.k===el.dataset.fk);
    if(f.t==='str')write(k,r.off+f.o,strBytes(el.value,f.n));
    else{const v=Math.round(+el.value);if(!(v>=0))return toast('Enter a number');if(f.t==='u8'||f.t==='enum8'){if(v>255)return toast('Enter 0–255');write(k,r.off+f.o,[v])}else write(k,r.off+f.o,be32(v))}
    re()});
  $('#bRaw').onclick=()=>{const h=$('#rawhex').value.trim().split(/\s+/);if(h.length!==rs||h.some(x=>!/^[0-9a-f]{1,2}$/i.test(x)))return toast(`Need exactly ${rs} hex bytes`);
    write(k,r.off+4,Uint8Array.from(h.map(x=>parseInt(x,16))).subarray(4));re()};
  $('#bRev').onclick=()=>{write(k,r.off,X.orig.slice(r.off,r.off+rs));re()};
  const ta=$('#tArt');if(ta)ta.onclick=()=>k==='teams'?go('textures',{tgrp:'logos',fsel:'frontend/logos.big',tq:'',aq:teamName(r.id)}):go('textures',{tgrp:'uniforms',fsel:`models/players/${r.code}.tex`})};

/* ======================= textures & faces ======================= */
const TGROUPS=[['faces','Faces',f=>/^heads\/head[0-9a-f]{4}\.tex$/i.test(f.p)],['logos','Logos & menus',f=>/^frontend\/.*\.(tex|big)$/i.test(f.p)],['uniforms','Uniforms',f=>/^models\/players\/.*\.tex$/i.test(f.p)],['stadiums','Stadiums',f=>/^models\/stadiums\/.*\.tex$/i.test(f.p)],['other','Other',f=>/\.tex$/i.test(f.p)&&!/^(heads\/head[0-9a-f]{4}\.|frontend\/|models\/players\/|models\/stadiums\/)/i.test(f.p)]];
const logoLabel=n=>{const m=n.match(/^L(\d{3})([a-z])\./i);if(!m)return '';const id=+m[1],v={a:'main logo',b:'alt logo',c:'wordmark',e:'small logo',f:'tiny logo'}[m[2].toLowerCase()]||'logo '+m[2];return (has('teams')?teamName(id):'Team '+id)+' · '+v};
const faceOf=p=>{const m=p.match(/head([0-9a-f]{4})\.tex$/i);return m?parseInt(m[1],16):null};
function fileLabel(f){const id=faceOf(f.p);if(id!=null&&/^heads\//.test(f.p)){const pl=getP(id);return pl?pName(pl):'(no player) '+f.p.split('/').pop()}
  const m=f.p.match(/^models\/players\/([a-z0-9]+?)(r?)_(h|a)\.tex$/i);if(m){const u=has('uniforms')?S.f.uniforms.meta.offs.map(o=>readRec(S.f.uniforms.b,o,UF)).find(x=>x.code.toLowerCase()===(m[1]+m[2]+'_'+m[3]).toLowerCase()):null;
    return (u&&has('teams')?teamName(u.team):m[1].toUpperCase())+' · '+(m[3]==='h'?'Home':'Away')+(m[2]?' (retro)':'')}
  const s=f.p.match(/^models\/stadiums\/([^/]+)\/(.+)$/i);if(s&&has('stadiums')){const st=S.f.stadiums.meta.offs.map(o=>readRec(S.f.stadiums.b,o,SF)).find(x=>x.code===s[1]);return (st?st.name.replace(/\^/g,''):s[1])+' · '+s[2]}
  return f.p}
const itemLabel=(a,n)=>{if(/^heads\//.test(a.p)){if(/_cm/.test(n))return 'face colour';if(/_nm/.test(n))return 'face lighting (normal map)'}
  if(a.p===PHOTO_P){const N=photoNaming(a),id=N&&N.byName.get(n);if(id!=null){const pl=getP(id);return pl?'photo · '+pName(pl):''}}return logoLabel(n)};
async function openArchive(p){if(S.tex[p])return S.tex[p];const b=await FS.read(p);
  if(le32(b,0)===0x01020304){const t=parseTexFile(b);return S.tex[p]={p,name:p.split('/').pop(),b,t,orig:t.ents.map(e=>e.comp),edited:new Set(),cache:{},thumbs:{}}}
  const hm=p.match(/^heads\/head([0-9a-f]{4})\.big$/i);
  return {p,name:p.split('/').pop(),headId:hm?parseInt(hm[1],16):null,unsupported:getStr(b,0,8)==='BCG3ZIPd'?'This is a compressed 3D model, not a texture file. Its shape can’t be changed here; its look comes from the matching .tex. You can view it in 3D.':'Not a texture container.'}}
async function fullEntry(a,i){if(a.cache[i])return a.cache[i];const d=await decodeEntry(a.t.ents[i].comp);return a.cache[i]=d}
function renderTextures(){
  const g=TGROUPS.find(x=>x[0]===S.tgrp)||TGROUPS[0];
  let files=S.files.filter(g[2]);
  const q=(S.tq||'').toLowerCase();
  const items=files.map(f=>({f,l:fileLabel(f)})).filter(x=>!q||x.l.toLowerCase().includes(q)||x.f.p.toLowerCase().includes(q)).sort((a,b)=>S.tgrp==='faces'?a.l.localeCompare(b.l):a.f.p<b.f.p?-1:1);
  if(S.fsel&&!S.files.some(f=>f.p===S.fsel))S.fsel=null;
  W(`<div class="subtabs">${TGROUPS.map(([k,l,fn])=>`<button data-g="${k}" class="${k===g[0]?'on':''}">${l} <span class="tag">${S.files.filter(fn).length}</span></button>`).join('')}</div>
   <div class="two"><div class="list"><div class="tools"><input id="tq" data-keep="1" placeholder="${g[0]==='faces'?'Search players…':'Filter files…'}" value="${esc(S.tq)}"></div>
    <ul id="fl" data-sk="fl">${items.slice(0,1600).map(({f,l})=>`<li data-p="${esc(f.p)}" class="${f.p===S.fsel?'on':''}"><span>${esc(l)}</span><small>${S.tex[f.p]&&S.tex[f.p].edited&&S.tex[f.p].edited.size?'<b style="color:var(--acc2)">edited</b>':fmtSize(f.s)}</small></li>`).join('')||`<li class="tag">${S.files.length?'No files here.':NATIVE?'No files found.':'Load texture files first.'}</li>`}</ul></div>
    <div id="arcPane">${S.fsel?'<div class="card"><span class="spin"></span> Opening…</div>':`<div class="empty"><h2>Pick a file</h2><p>${g[0]==='faces'?'Every player with his own face. Open one to repaint it, import a photo, or copy it to another player.':g[0]==='logos'?'<b>logos.big</b> holds every team logo (L&lt;team id&gt;a–f). The other files are menu art and screen layouts.':g[0]==='uniforms'?'Each file is one uniform: shirt, pants, socks, cap, helmet, sleeves and the crowd shirts.':g[0]==='stadiums'?'Ballpark textures: signs, walls, grass, crowd. Large files take a few seconds to open.':'Everything else with textures.'}</p>${!NATIVE?'<button class="pri" onclick="document.getElementById(\'fin\').click()">Load files</button>':''}</div>`}</div></div>`);
  $$('[data-g]').forEach(b=>b.onclick=()=>{S.tgrp=b.dataset.g;S.tq='';renderTextures()});
  $('#tq').oninput=e=>{S.tq=e.target.value;resetList('fl');const pos=e.target.selectionStart;renderTextures();const n=$('#tq');n.focus();n.setSelectionRange(pos,pos)};
  $$('#fl li[data-p]').forEach(li=>li.onclick=()=>{S.fsel=li.dataset.p;S.aq='';renderTextures()});
  if(S.fsel)renderArchive(S.fsel);
}
async function renderArchive(p){
  const pane=$('#arcPane');let a;
  try{a=await openArchive(p)}catch(e){pane.innerHTML=`<div class="card bad">${esc(e.message)}</div>`;return}
  if(!pane.isConnected||S.fsel!==p)return;
  if(a.unsupported){pane.innerHTML=`<div class="card"><h2>${esc(a.name)}</h2><p class="note">${esc(a.unsupported)}</p>${a.headId!=null?'<button id="b3dm" class="pri">3D preview</button>':''}</div>`;const b=$('#b3dm');if(b)b.onclick=()=>open3D(a.headId);settleMain();return}
  a.sel=Math.min(a.sel??(()=>{const i=a.t.ents.findIndex(e=>/_cm/.test(e.name));return i<0?0:i})(),a.t.n-1);
  const fid=/^heads\//.test(p)?faceOf(p):null,pl=fid!=null?getP(fid):null,q=(S.aq||'').toLowerCase();
  const ents=a.t.ents.map((e,i)=>({e,i})).filter(({e})=>!q||e.name.toLowerCase().includes(q)||itemLabel(a,e.name).toLowerCase().includes(q));
  const e=a.t.ents[a.sel];
  pane.innerHTML=`${datalist()}<div class="card"><div class="spread"><h2>${esc(pl?pName(pl)+' — face':a.name)}</h2><span class="tag">${esc(p)} · ${a.t.n} items${a.edited.size?` · <b>${a.edited.size} edited</b>`:''}</span></div>
   <div class="row" style="margin:10px 0"><input id="aq" data-keep="1" placeholder="Filter items (name, team or player)" value="${esc(S.aq||'')}" style="flex:1;min-width:200px">
    ${fid!=null&&FS.has(p.replace(/\.tex$/i,'.big'))?'<button id="a3d">3D preview</button>'+(mvHas()&&getP(fid)?'<button id="aFph">Face from photo…</button>':''):''}<button id="aSave" class="pri" ${a.edited.size?'':'disabled'}>Save this file</button><button id="aRev" ${a.edited.size?'':'disabled'}>Revert file</button>${NATIVE?'<button id="aShow" class="ghost">Show in Explorer</button>':''}</div>
   <div class="cols"><div data-sk="ail" style="max-height:calc(100vh - 290px);min-height:280px;overflow:auto;border:1px solid var(--line);border-radius:10px">
     <table><tbody>${ents.map(({e:x,i})=>`<tr data-ei="${i}"${i===a.sel?' data-sel="1"':''} style="cursor:pointer;${i===a.sel?'background:var(--panel2)':''}"><td style="width:54px"><canvas data-th="${i}" class="thumb checker" width="44" height="44"></canvas></td><td><b style="font-weight:600">${esc(x.name)}</b>${a.edited.has(i)?' <span class="ok">· edited</span>':''}<br><span class="tag" data-ti="${i}">${esc(itemLabel(a,x.name))}</span></td></tr>`).join('')}</tbody></table></div>
    <div id="epane"><span class="spin"></span></div></div>
   ${fid!=null?`<h3>Copy this face to another player</h3><p class="note">Writes <code>head&lt;id&gt;.big</code> and <code>.tex</code> for the other player${S.ftbl?' and adds them to filetbl.txt':''}. Your current edits to this face are included.</p>
   <div class="row"><input id="tgt" list="plist" placeholder="Search players…" style="flex:1;min-width:240px"><button id="bCopy" ${FS.has(p.replace(/\.tex$/i,'.big'))?'':'disabled'}>Copy face</button></div>`:''}</div>`;
  keepScroll(pane);settleMain();
  const reArc=()=>renderArchive(p);
  $('#aq').oninput=ev=>{S.aq=ev.target.value;resetList('ail');const pos=ev.target.selectionStart;reArc().then(()=>{const n=$('#aq');if(n){n.focus();n.setSelectionRange(pos,pos)}})};
  $$('[data-ei]').forEach(tr=>tr.onclick=()=>{a.sel=+tr.dataset.ei;reArc()});
  $('#aSave').onclick=async()=>{try{const b=buildTexFile(a.t);const r=await FS.write(a.p,b);archiveSaved(a,b);await FS.flush();toast(NATIVE?`Saved ${esc(a.name)}${r.backedUp?' · original backed up':''}`:'Downloaded '+esc(a.name));renderTop();renderTextures()}catch(err){toast('<b>Save failed:</b> '+esc(err.message),8000)}};
  $('#aRev').onclick=()=>{archiveRevert(a);renderTop();reArc()};
  const b3=$('#a3d');if(b3)b3.onclick=()=>open3D(fid);const fph=$('#aFph');if(fph)fph.onclick=()=>facePhotoOpen(getP(fid));
  const sh=$('#aShow');if(sh)sh.onclick=()=>api('reveal?p='+encodeURIComponent(p)).catch(()=>{});
  const bc=$('#bCopy');if(bc)bc.onclick=async()=>{const v=$('#tgt').value.trim();let tid=idFrom(v);if(tid==null&&/^[0-9a-f]{1,4}$/i.test(v))tid=parseInt(v,16);
    if(!tid)return toast('Pick a player');if(S.heads.has(tid)&&!bc.dataset.sure){bc.dataset.sure=1;bc.textContent='Replace his face?';return}
    try{toast(await copyFace(fid,tid),6000);delete bc.dataset.sure;bc.textContent='Copy face'}catch(err){toast('<b>Could not copy:</b> '+esc(err.message),7000)}};
  // preview pane
  const ep=$('#epane');
  try{const d=await fullEntry(a,a.sel);if(!ep.isConnected)return;
    if(d.kind==='tex'){const nk=nmKind(e.name,d.inf,d.px),lighting=!nk&&/_sm/.test(e.name),vpx=nk?nmToView(d.px,nk):d.px;
      const can3d=fid!=null&&/_cm/i.test(e.name)&&FS.has(p.replace(/\.tex$/i,'.big'))&&mvHas(),show3d=can3d&&localStorage.getItem('b2e.face3d')!=='0';
      ep.innerHTML=`<div class="spread" style="margin-bottom:8px"><h3 style="margin:0">${esc(e.name)}</h3>${can3d?`<div class="seg" id="fvMode"><button data-fv="1" class="${show3d?'on':''}">3D</button><button data-fv="0" class="${show3d?'':'on'}">Flat image</button></div>`:''}</div>
       ${show3d?'<div id="fv3d" class="fv3d"><span class="spin"></span></div>':'<canvas id="cvBig" class="checker" style="width:100%;max-width:520px;border-radius:8px;image-rendering:auto"></canvas>'}
       <p class="tag">${d.inf.w}×${d.inf.h} · ${d.inf.fmt}${nk==='xa'?' · normal map, X stored in alpha':nk?' · normal map':d.inf.fmt!=='DXT1'?' · has transparency':''} · ${d.inf.mips} mip level${d.inf.mips>1?'s':''}</p>
       <div class="row"><button id="bEdit" class="pri">Edit</button><button id="bImp">Replace with image…</button><button id="bPng" class="ghost">Export PNG</button>${a.edited.has(a.sel)?'<button id="bRevE" class="ghost">Revert item</button>':''}</div>
       ${nk?`<p class="note">${NM_NOTE}</p>`:lighting?'<p class="note">This is a lighting map (specular), not visible colour. Usually leave it alone.</p>':'<p class="note">Edit opens the built-in painter: brush, text, place images, recolour, adjust. Replace swaps in a whole image file at once (scaled to fit).</p>'}`;
      if($('#cvBig'))drawTo($('#cvBig'),vpx,d.w,d.h);
      $$('#fvMode [data-fv]').forEach(bt=>bt.onclick=()=>{try{localStorage.setItem('b2e.face3d',bt.dataset.fv)}catch(_){}reArc()});
      if(show3d)faceView(fid);
      const apply=async px=>{await setEntryPixels(a,a.sel,nk?nmFromView(px,nk):px);toast('Applied. Save to write it to the game.');renderTop();reArc()};
      $('#bEdit').onclick=async()=>{const out=await ImageEditor.open({title:(pl?pName(pl)+' · ':'')+e.name,w:d.w,h:d.h,px:vpx,orig:a.orig[a.sel]===a.t.ents[a.sel].comp?vpx:(nk?nmToView((await decodeEntry(a.orig[a.sel])).px,nk):(await decodeEntry(a.orig[a.sel])).px),alpha:!nk&&d.inf.fmt!=='DXT1',note:nk?'Normal map: flat is blue (128,128,255). Converted back to the game’s layout when you apply.':lighting?'Lighting map: edits change shading, not colour.':''});if(out)apply(out)};
      $('#bImp').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const file=i.files[0];if(!file)return;
        try{const img=await createImageBitmap(file),c=document.createElement('canvas');c.width=d.w;c.height=d.h;const g2=c.getContext('2d');g2.drawImage(img,0,0,d.w,d.h);apply(g2.getImageData(0,0,d.w,d.h).data)}catch(err){toast('Could not read that image')}};i.click()};
      $('#bPng').onclick=async()=>download(e.name.replace(/\.\w+$/,'')+'.png',await pngBytes(vpx,d.w,d.h));
      const rv=$('#bRevE');if(rv)rv.onclick=()=>{a.t.ents[a.sel].comp=a.orig[a.sel];a.edited.delete(a.sel);delete a.cache[a.sel];delete a.thumbs[a.sel];invalidateThumbs(a.p);renderTop();reArc()};
    }else if(d.kind==='text'){ep.innerHTML=`<h3 style="margin-top:0">${esc(e.name)}</h3><p class="note">Menu layout script (plain text). A syntax slip can break that screen, so change values carefully.</p><textarea id="etxt" spellcheck="false" style="min-height:420px">${esc(cpDec(d.raw))}</textarea><div class="row" style="margin-top:8px"><button id="bTxt" class="pri">Apply text</button></div>`;
      $('#bTxt').onclick=async()=>{const raw=cpEnc($('#etxt').value),r=await Pool.run({op:'pack',raw},[raw.buffer]);a.t.ents[a.sel].comp=r.comp;a.edited.add(a.sel);delete a.cache[a.sel];renderTop();toast('Applied. Save to write it to the game.');reArc()};
    }else ep.innerHTML=`<h3 style="margin-top:0">${esc(e.name)}</h3><p class="note">Binary data (${fmtSize(d.raw.length)}). Not a texture or text; left as it is.</p>`;
  }catch(err){ep.innerHTML=`<p class="bad">${esc(err.message)}</p>`}
  // thumbnails, a few at a time in the worker pool
  const todo=ents.slice(0,500).map(x=>x.i);let k=0;
  const next=async()=>{while(k<todo.length){const i=todo[k++],c=document.querySelector(`[data-th="${i}"]`);if(!c||S.fsel!==p)return;
    try{const t=a.thumbs[i]||(a.thumbs[i]=await decodeEntry(a.t.ents[i].comp,88));const c2=document.querySelector(`[data-th="${i}"]`);if(!c2)return;
      if(t.kind==='tex'){drawTo(c2,t.px,t.w,t.h);c2.style.width='44px';c2.style.height='44px';c2.style.objectFit='contain';const tl=document.querySelector(`[data-ti="${i}"]`);if(tl&&!tl.textContent)tl.textContent=`${t.inf.w}×${t.inf.h} ${t.inf.fmt}`}
      else{const g2=c2.getContext('2d');g2.fillStyle='#888';g2.font='11px sans-serif';g2.fillText(t.kind==='text'?'TXT':'BIN',10,26)}}catch(_){}}};
  for(let n=0;n<4;n++)next();
}

/* ======================= game text ======================= */
function renderStrings(){
  if(!S.str){W(`<div class="empty"><h2>globstr.bcs ${NATIVE?'was not found':'is not loaded'}</h2><p>Expected at <code>frontend/globstr.bcs</code>. It holds all 3,666 menu and help texts.</p>${NATIVE?'':'<button class="pri" onclick="document.getElementById(\'fin\').click()">Choose files</button>'}</div>`);return}
  const X=S.str,nChanged=()=>X.L.filter((x,i)=>x.s!==X.base[i]).length;
  const find=()=>{const q=(S.sq||'').toLowerCase();return X.L.map((x,i)=>i).filter(i=>q==='changed'?X.L[i].s!==X.base[i]:(!q||X.L[i].s.toLowerCase().includes(q)||String(X.L[i].id)===q))};
  let hits=find();
  const row=k=>{const i=hits[k],x=X.L[i],ch=x.s!==X.base[i];return `<div class="strow${ch?' ch':''}"><span class="n">${x.id}</span><textarea data-si="${i}" rows="${Math.min(4,Math.ceil(x.s.length/100)||1)}" spellcheck="false" class="${ch?'ok':''}">${esc(x.s)}</textarea><span>${ch?`<button data-sr="${i}" class="ghost" title="Back to the game’s text">↺</button>`:''}</span></div>`};
  const counts=()=>{$('#strCount').textContent=`${X.L.length} strings · ${nChanged()} changed`;$('#strHits').textContent=`${hits.length} match${hits.length===1?'':'es'}`};
  W(`<div class="card"><div class="spread"><h2>Game text</h2><span class="tag" id="strCount"></span></div>
   <p class="note">Search, edit, then Save all. Strings can change length. Type <code>changed</code> to list your edits. Keep placeholders like <code>%d</code> and <code>%s</code>. Team and stadium names come from the database screens instead.</p>
   <div class="row"><input id="sq" data-keep="1" placeholder="Search text or ID (e.g. Devil Rays, Indians, Marlins)" value="${esc(S.sq||'')}" style="flex:1"><span class="tag" id="strHits"></span></div>
   <div id="strL" class="vlbox" data-sk="strL"></div></div>`);
  const box=$('#strL');
  const vl=UI.vlist(box,{key:'str',count:hits.length,estimate:k=>{const n=X.L[hits[k]].s.length;return 22+20*Math.min(4,Math.ceil(n/100)||1)},dynamic:true,render:row});
  const sv=SC[skey('strL')];if(sv)box.scrollTop=sv;counts();
  $('#sq').oninput=e=>{S.sq=e.target.value;hits=find();vl.update({count:hits.length});box.scrollTop=0;counts()};
  box.addEventListener('change',e=>{const el=e.target.closest('[data-si]');if(!el)return;const i=+el.dataset.si,old=X.L[i].s,v=el.value.replace(/\r?\n/g,' ');if(v===old)return;
    X.L[i].s=v;S.undo.push({label:'globstr.bcs',desc:`Game text #${X.L[i].id}: “${v.slice(0,40)}${v.length>40?'…':''}”`,undo:()=>{X.L[i].s=old}});renderTop();counts();const k=hits.indexOf(i);if(k>=0)vl.refresh(k)});
  box.addEventListener('click',e=>{const b=e.target.closest('[data-sr]');if(!b)return;const i=+b.dataset.sr,old=X.L[i].s;X.L[i].s=X.base[i];S.undo.push({label:'globstr.bcs',desc:`Game text #${X.L[i].id} back to the original`,undo:()=>{X.L[i].s=old}});renderTop();counts();const k=hits.indexOf(i);if(k>=0)vl.refresh(k)});
}

/* ======================= data (text) files ======================= */
const isDataTxt=f=>/\.txt$/i.test(f.p)&&!/files\.txt$/i.test(f.p);
async function openTxt(p){if(S.txt[p])return S.txt[p];const b=await FS.read(p),s=cpDec(b),crlf=s.includes('\r\n');const text=crlf?s.replace(/\r\n/g,'\n'):s;return S.txt[p]={p,name:p.split('/').pop(),text,orig:text,crlf,size:b.length}}
function renderData(){
  const files=S.files.filter(isDataTxt);
  W(`<div class="two"><div class="list"><div class="tools"><input id="dq" data-keep="1" placeholder="Filter files"></div><ul id="dl" data-sk="dl">${files.map(f=>`<li data-p="${esc(f.p)}" class="${f.p===S.txtSel?'on':''}"><span>${esc(f.p)}</span><small>${S.txt[f.p]&&S.txt[f.p].text!==S.txt[f.p].orig?'<b style="color:var(--acc2)">edited</b>':fmtSize(f.s)}</small></li>`).join('')||'<li class="tag">No .txt files.</li>'}</ul></div>
   <div id="txtPane">${S.txtSel?'<div class="card"><span class="spin"></span></div>':`<div class="empty"><h2>Plain-text game data</h2><p>Camera, controls, boosts, Home Run Pinball tables, menu flow and more. These are read directly by the game, so keep the format exactly as it is.</p></div>`}</div></div>`);
  listFilter($('#dq'),$('#dl'));
  $$('#dl li[data-p]').forEach(li=>li.onclick=()=>{S.txtSel=li.dataset.p;renderData()});
  if(S.txtSel)(async()=>{const pane=$('#txtPane');try{const t=await openTxt(S.txtSel);if(!pane.isConnected)return;const big=t.text.length>1500000,warn=/filetbl/i.test(t.p);
    pane.innerHTML=`<div class="card"><div class="spread"><h2>${esc(t.name)}</h2><span class="tag">${esc(t.p)} · ${fmtSize(t.size)} · ${t.crlf?'Windows line endings kept':'Unix line endings'}</span></div>
     ${camFile()&&camFile().p===t.p?'<div class="hint">There’s an easier way: the <b>Cameras</b> screen edits this file with a live preview. <button class="link" data-go2="cameras">Open Cameras →</button></div>':''}${boostsFile()&&boostsFile().p===t.p?'<div class="hint">There’s an easier way: the <b>Power-ups</b> screen edits this file as a table. <button class="link" data-go2="powerups">Open Power-ups →</button></div>':''}
     ${warn?'<p class="note bad">The game’s file table. The editor maintains it for you when copying faces; edit by hand only if you know why.</p>':''}
     ${window.UI&&UI.codeEditor?`<div class="row" style="margin:8px 0"><button id="tFind">${icon('search',15)} Find &amp; replace</button><span class="tag">Ctrl+F in the editor · Ctrl+Z undoes typing</span><span style="flex:1"></span><button id="tRev" class="ghost" ${t.text!==t.orig?'':'disabled'}>Revert</button></div><div class="cmhost" id="tcm"></div></div>`:`
     <div class="row" style="margin:8px 0"><input id="tfind" data-keep="1" placeholder="Find…" style="max-width:260px"><button id="tnext">Find next</button><span class="tag" id="tpos"></span><span style="flex:1"></span><button id="tRev" class="ghost" ${t.text!==t.orig?'':'disabled'}>Revert</button></div>
     <textarea id="tarea" spellcheck="false" wrap="off" style="min-height:calc(100vh - 300px);white-space:pre;tab-size:4">${big?'':esc(t.text)}</textarea></div>`}`;
    settleMain();$$('[data-go2]').forEach(b=>b.onclick=()=>go(b.dataset.go2));
    if($('#tcm')){const ed=UI.codeEditor($('#tcm'),t.text,v=>{t.text=v;renderTop();$('#tRev').disabled=t.text===t.orig});window.__cm=ed;
      $('#tFind').onclick=()=>ed.find();$('#tRev').onclick=()=>{t.text=t.orig;renderData();renderTop()};return}
    const ta=$('#tarea');if(big)ta.value=t.text;
    ta.oninput=()=>{t.text=ta.value;renderTop();$('#tRev').disabled=t.text===t.orig};
    $('#tRev').onclick=()=>{t.text=t.orig;renderData()};
    const find=()=>{const s=$('#tfind').value;if(!s)return;let i=ta.value.toLowerCase().indexOf(s.toLowerCase(),ta.selectionEnd);if(i<0)i=ta.value.toLowerCase().indexOf(s.toLowerCase());
      if(i<0){$('#tpos').textContent='not found';return}ta.focus();ta.setSelectionRange(i,i+s.length);const line=ta.value.slice(0,i).split('\n').length;$('#tpos').textContent='line '+line;ta.scrollTop=(line-5)*19.5};
    $('#tnext').onclick=find;$('#tfind').onkeydown=e=>{if(e.key==='Enter')find()};
  }catch(e){pane.innerHTML=`<div class="card bad">${esc(e.message)}</div>`}})();
}


/* ======================= announcer & audio (audio/cache.big + audio/*.big) ======================= */
/* cache.big holds one cue table per sound bank ("$GIB": hash, offset, size, format, 0, size per cue).
   The game finds a recording by hashing a cue name, then reads offset/size from this table. Re-pointing a
   cue at another recording's offset/size changes what is said, without touching the big audio files. */
const CACHE_P='audio/cache.big';
const fmtSecs=t=>t>=60?Math.floor(t/60)+':'+String(Math.round(t%60)).padStart(2,'0'):t.toFixed(1)+'s';
const AUD={bank:'paname.$$$',q:'',show:300,only:false,ctx:null,src:null,playing:null};
function audLabels(){try{return JSON.parse(localStorage.getItem('b2e.audioLabels')||'{}')}catch(_){return {}}}
function audSaveLabels(L){try{localStorage.setItem('b2e.audioLabels',JSON.stringify(L))}catch(_){}}
function parseBank(comp){if(getStr(comp,0,4)!=='$GIB')return null;const n=rd32(comp,12);if(!n)return {n:0,stride:24,recs:[]};const stride=Math.floor((comp.length-16)/n);if(stride<20)return null;
  const recs=[];for(let i=0;i<n;i++){const o=16+i*stride;recs.push({i,o,hash:rd32(comp,o),off:rd32(comp,o+4),size:rd32(comp,o+8),fmt:rd32(comp,o+12),p4:stride>=24?rd32(comp,o+16):0,p5:stride>=24?rd32(comp,o+20):0})}return {n,stride,recs}}
async function audioState(){if(S.aud)return S.aud;if(!FS.has(CACHE_P))return null;const a=await archiveFor(CACHE_P);if(!a)return null;
  const banks=a.t.ents.map((e,k)=>({k,name:e.name,label:e.name.replace(/\.\$\$\$$/,''),info:parseBank(e.comp)})).filter(b=>b.info);
  /* if cache.big was already changed and saved, read the backed-up original so re-pointed cues still show what they replaced */
  if(NATIVE){try{const r=await fetch('/api/original?p='+encodeURIComponent(CACHE_P),{headers:{'X-Token':TOKEN}});if(r.ok){const t=parseTexFile(new Uint8Array(await r.arrayBuffer()));
    for(const b of banks){const e=t.ents.find(x=>x.name===b.name),o=e&&parseBank(e.comp);if(!o)continue;const byHash=new Map(o.recs.map(x=>[x.hash,x]));
      b.info.recs.forEach(r2=>{const q=byHash.get(r2.hash);if(q){r2.off=q.off;r2.size=q.size;r2.fmt=q.fmt;r2.p4=q.p4;r2.p5=q.p5}})}}}catch(_){}}
  for(const b of banks){const want=b.label+'.big',f=S.files.find(x=>x.p==='audio/'+want)||S.files.find(x=>x.p.toLowerCase().endsWith('/'+want.toLowerCase()));b.data=f?f.p:null}
  await detectPlatform();
  return S.aud={a,banks}}
/* Xbox 360 or PS3 data? The sound banks' own index names the recordings <n>.xma or <n>.msf (textures carry it in their header too) */
async function detectPlatform(){if(S.platform)return S.platform;
  for(const f of S.files){if(!/^audio\/[^/]+\.big$/i.test(f.p)||/^audio\/cache\.big$/i.test(f.p))continue;
    try{const h=await FS.range(f.p,0,24);if(le32(h,0)!==0x01020304)continue;const t=parseToc(await FS.range(f.p,0,le32(h,4)));
      if(t&&t.ents.some(e=>/\.(xma|msf)$/i.test(e.name))){AUD_XMA=t.ents.some(e=>/\.xma$/i.test(e.name));return S.platform=AUD_XMA?'x360':'ps3'}}catch(_){}}
  return 'ps3'} // no sound bank (yet, in browser mode): PS3 rules, asked again next time
function bankFiles(b){if(b.filesP)return b.filesP;if(!b.data)return Promise.resolve(null);
  return b.filesP=(async()=>{if(NATIVE){try{const r=await fetch('/api/original?p='+encodeURIComponent(b.data),{headers:{'X-Token':TOKEN}});if(r.ok){const t=parseToc(new Uint8Array(await r.arrayBuffer()));if(t)return new Map(t.ents.map(e=>[e.off,e.name]))}}catch(_){}}
    const x=await readIndex(b.data);const m=new Map();x.ents.forEach(e=>m.set(e.off,e.name));return m})().catch(()=>{b.filesP=null;return null})}
const recNow=(a,b,r)=>{const c=a.t.ents[b.k].comp;return {off:rd32(c,r.o+4),size:rd32(c,r.o+8),fmt:rd32(c,r.o+12)}};
const recRate=fmt=>{const r=fmt>>>5;return r>=8000&&r<=96000?r:48000};
/* low 5 bits of the format word: bit 0 = ATRAC3, bits 2-4 = channels (9 stereo ATRAC3, 5 mono ATRAC3, 4 mono other codec).
   Xbox 360 banks (entries named <n>.xma) use bit 0 for XMA2 instead: 2048-byte packets, no header (see audioState). */
let AUD_XMA=false;
const recInfo=fmt=>{const lo=fmt&31,c=(lo&1)===1;return {atrac:c&&!AUD_XMA,xma:c&&AUD_XMA,ch:(lo>>2)||1,rate:recRate(fmt)}};
/* XMA has no fixed bitrate: about 0.2 bytes per sample and channel in these banks, so XMA lengths in lists are estimates */
const recSecs=(size,fmt)=>{const f=recInfo(fmt);return f.xma?size/(.2*f.ch*f.rate):f.atrac?Math.floor(size/(192*f.ch))*1024/f.rate:size/(2*f.ch*f.rate)};
/* ---------- MSF (PS3 audio) aware decoding: each recording in a bank is a .msf file with a 0x40-byte big-endian header ---------- */
const rb32=(b,o)=>((b[o]<<24)|(b[o+1]<<16)|(b[o+2]<<8)|b[o+3])>>>0;
const wb32=(b,o,v)=>{b[o]=v>>>24&255;b[o+1]=v>>>16&255;b[o+2]=v>>>8&255;b[o+3]=v&255};
const wl32=(b,o,v)=>{b[o]=v&255;b[o+1]=v>>>8&255;b[o+2]=v>>>16&255;b[o+3]=v>>>24&255};
const MSF_CODEC=['PCM 16-bit big-endian','PCM 16-bit little-endian','PCM float','PS-ADPCM','ATRAC3 (low)','ATRAC3 (mid)','ATRAC3 (high)','MP3'];
function msfInfo(b){if(!b||b.length<0x40||b[0]!==0x4d||b[1]!==0x53||b[2]!==0x46)return null;const codec=rb32(b,4),ch=rb32(b,8)||1,size=rb32(b,12),rate=rb32(b,16);
  if(codec>7||ch>8||rate<4000||rate>96000)return null;return {codec,ch,size:size===0xffffffff?b.length-0x40:size,rate,start:0x40,name:MSF_CODEC[codec]}}
function decodePSX(d,ch){const F=[[0,0],[60,0],[115,-52],[98,-55],[122,-60]],il=16,frames=Math.floor(d.length/(il*ch)),out=[...Array(ch)].map(()=>new Float32Array(frames*28));
  for(let c=0;c<ch;c++){let s1=0,s2=0,w=0;for(let f=0;f<frames;f++){const o=(f*ch+c)*il,sh=d[o]&15,fi=Math.min(4,d[o]>>4),[k1,k2]=F[fi];
    for(let i=0;i<28;i++){const by=d[o+2+(i>>1)];let n=(i&1?by>>4:by&15);if(n>7)n-=16;let s=((n<<12)>>sh)+(s1*k1+s2*k2)/64;s=Math.max(-32768,Math.min(32767,s));s2=s1;s1=s;out[c][w++]=s/32768}}}return out}
function decodePCM(d,ch,le){const n=d.length>>1,per=Math.floor(n/ch),out=[...Array(ch)].map(()=>new Float32Array(per)),dv=new DataView(d.buffer,d.byteOffset,per*ch*2);
  for(let i=0;i<per;i++)for(let k=0;k<ch;k++)out[k][i]=dv.getInt16((i*ch+k)*2,le)/32768;return out}
/* raw 16-bit PCM of unknown byte order: real audio changes smoothly from sample to sample, so the right order has the smaller average step */
function pcmLE(d){const n=Math.min(d.length>>1,40000);let a=0,b=0;const dv=new DataView(d.buffer,d.byteOffset,n*2);for(let i=1;i<n;i++){a+=Math.abs(dv.getInt16(i*2,true)-dv.getInt16(i*2-2,true));b+=Math.abs(dv.getInt16(i*2,false)-dv.getInt16(i*2-2,false))}return a<b}
const AT3_UNIT=[0x60,0x98,0xC0];
async function decodeRec(bytes,fmt,onProgress){const m=msfInfo(bytes),f=recInfo(fmt);
  if(m){const d=bytes.subarray(m.start,Math.min(bytes.length,m.start+m.size));
    if(m.codec<=1)return {ch:decodePCM(d,m.ch,m.codec===1),rate:m.rate};
    if(m.codec===2){const n=Math.floor(d.length/4/m.ch),out=[...Array(m.ch)].map(()=>new Float32Array(n)),dv=new DataView(d.buffer,d.byteOffset,n*m.ch*4);for(let i=0;i<n;i++)for(let k=0;k<m.ch;k++)out[k][i]=dv.getFloat32((i*m.ch+k)*4,false);return {ch:out,rate:m.rate}}
    if(m.codec===3)return {ch:decodePSX(d,m.ch),rate:m.rate};
    if(m.codec<=6)return {ch:await ATRAC3.decodeAsync(d,m.ch,AT3_UNIT[m.codec-4],onProgress),rate:m.rate};
    AUD.ctx=AUD.ctx||new (window.AudioContext||window.webkitAudioContext)();const ab=await AUD.ctx.decodeAudioData(d.slice().buffer);return {ch:[...Array(ab.numberOfChannels)].map((_,i)=>ab.getChannelData(i)),rate:ab.sampleRate}}
  if(f.xma)return {ch:await XMA.decodeAsync(bytes,f.ch,f.rate,onProgress),rate:XMA.stdRate(f.rate)};
  if(f.atrac)return {ch:await ATRAC3.decodeAsync(bytes,f.ch,192,onProgress),rate:f.rate};
  if((bytes[0]===0xff&&(bytes[1]&0xe0)===0xe0)||getStr(bytes,0,3)==='ID3'||getStr(bytes,0,4)==='RIFF'){AUD.ctx=AUD.ctx||new (window.AudioContext||window.webkitAudioContext)();
    const ab=await AUD.ctx.decodeAudioData(bytes.slice().buffer);return {ch:[...Array(ab.numberOfChannels)].map((_,i)=>ab.getChannelData(i)),rate:ab.sampleRate}}
  return {ch:decodePCM(bytes,f.ch,pcmLE(bytes)),rate:f.rate}}

/* ---------- bank index (the .big's own table of .msf files): entries are LE {nameOff, size, offset, 2048, 0} ---------- */
function parseToc(b){if(le32(b,0)!==0x01020304)return null;const n=le32(b,12),tab=le32(b,16),ents=[];let minOff=Infinity;
  for(let i=0;i<n;i++){const eo=tab+20*i;if(eo+20>b.length)return null;const no=le32(b,eo),size=le32(b,eo+4),off=le32(b,eo+8);let name='';for(let k=no;k<b.length&&b[k];k++)name+=String.fromCharCode(b[k]);
    ents.push({i,eo,name,size,off});if(off<minOff)minOff=off}return {n,tab,ents,minOff,byName:new Map(ents.map(e=>[e.name.toLowerCase(),e]))}}
const BP={};
async function bankPatch(b){const p=b.data;if(!p)throw Error(b.label+'.big was not found in the audio folder');if(BP[p])return BP[p];
  const h=await FS.range(p,0,24);if(le32(h,0)!==0x01020304)throw Error(b.label+'.big is not a sound bank');
  const first=await FS.range(p,0,le32(h,4)),t0=parseToc(first);if(!t0)throw Error('could not read the index of '+b.label+'.big');
  const H=Math.min(t0.minOff,4<<20),cur=await FS.range(p,0,H),fi=S.files.find(x=>x.p===p);
  return BP[p]={p,b,label:b.label+'.big',H,cur,orig:cur.slice(),size0:fi?fi.s:le32(h,8),tailOff:null,tail:null,saved:false}}
const bpToc=st=>parseToc(st.cur);
const bpDirty=st=>st.cur.some((v,i)=>v!==st.orig[i]);
/* the bank's original names by offset: from the backed-up header if the bank was already patched, else the file itself */
async function bankOrigNames(b){if(b.origNames)return b.origNames;let m=null;
  if(NATIVE&&b.data){try{const r=await fetch('/api/original?p='+encodeURIComponent(b.data),{headers:{'X-Token':TOKEN}});if(r.ok){const t=parseToc(new Uint8Array(await r.arrayBuffer()));if(t)m=new Map(t.ents.map(e=>[e.off,e.name]))}}catch(_){}}
  if(!m){const f=await bankFiles(b);m=f||new Map()}return b.origNames=m}
/* a short silent .msf in the same codec as the bank (header copied from one of its own files, marked so it is found again) */
async function silentMsf(b){if(b.silentMsf)return b.silentMsf;if(!b.data)throw Error(b.label+'.big was not found in the audio folder');
  /* Xbox 360: point at a silent recording of the bank's own, else add one packet of silent XMA frames in the bank's most common format */
  if(AUD_XMA){const r=await xmaSilentRec(b);if(r)return b.silentMsf={existing:r,bytes:null,fmt:r.fmt};
    const cnt=new Map();for(const x of b.info.recs)if(recInfo(x.fmt).xma)cnt.set(x.fmt,(cnt.get(x.fmt)||0)+1);const top=[...cnt].sort((x,y)=>y[1]-x[1])[0];if(!top)throw Error(b.label+'.big has no XMA recordings');
    const f=recInfo(top[0]),bytes=XMA.silence(f.ch,f.rate,.25),tpl=b.info.recs.find(x=>x.fmt===top[0]&&x.p5);
    return b.silentMsf={bytes,fmt:top[0],play:tpl?[tpl.p4,(bytes[0]>>2)*512-tpl.p4]:[0,0]}}
  /* best: the banks keep fully blank placeholder recordings (every ATRAC3 unit zero after its header byte); point at one of those, nothing is added */
  const byOff=b.info.recs.filter(r=>r.size>0).slice().sort((x,y)=>x.off-y.off);
  for(const r of byOff.slice(0,240)){try{const f=recInfo(r.fmt);if(!f.atrac)continue;const fb=192*f.ch,tot=Math.floor(r.size/fb);if(tot<5||tot>40)continue;
    const d=await FS.range(b.data,r.off,tot*fb);if(d.length<tot*fb||msfInfo(d))continue;let ok=true;for(let u=0;u<tot*f.ch&&ok;u++)for(let k=1;k<192;k++)if(d[u*192+k]){ok=false;break}
    if(ok)return b.silentMsf={existing:{off:r.off,size:tot*fb,fmt:r.fmt},bytes:null,fmt:r.fmt}}catch(_){}}
  /* next: raw ATRAC3 banks (no MSF header) get frames in exactly the game's own silent form: every 192-byte unit is 0xA2 then zeros */
  try{const cnt=new Map();for(const r of b.info.recs)if(recInfo(r.fmt).atrac){const k=r.fmt&31;cnt.set(k,(cnt.get(k)||0)+1)}const lo=[...cnt].sort((x,y)=>y[1]-x[1])[0];
    if(lo){const r0=b.info.recs.find(r=>(r.fmt&31)===lo[0]&&r.size>0x40),head=r0&&await FS.range(b.data,r0.off,0x40);
      if(r0&&!msfInfo(head)&&(head[0]&0xFC)===0xA0){const f=recInfo(r0.fmt),frames=Math.ceil(.25*f.rate/1024),d=new Uint8Array(frames*f.ch*192);for(let u=0;u<frames*f.ch;u++)d[u*192]=0xA2;return b.silentMsf={bytes:d,fmt:r0.fmt}}}}catch(_){}
  const recs=b.info.recs.filter(r=>r.size>0x40).slice(0,150);
  const mk=(hdr,data,fmt)=>{const out=new Uint8Array(hdr.length+data.length);out.set(hdr);if(hdr.length){wb32(out,12,data.length);out.set([66,50,69,83,73,76,69,78,67,69],0x34)}out.set(data,hdr.length);return {bytes:out,fmt}};
  for(const th of [.003,.008])for(const r of recs){try{
    const head=await FS.range(b.data,r.off,0x40),m=msfInfo(head);
    if(m&&m.codec<=3){const n=Math.round(m.rate*.15),len=m.codec===3?Math.ceil(n/28)*16*m.ch:n*m.ch*(m.codec===2?4:2);return b.silentMsf=mk(head,new Uint8Array(len),r.fmt)}
    if(m&&m.codec===7)throw Error('MP3 banks are not supported for muting');
    const unit=m?AT3_UNIT[m.codec-4]:192,ch=m?m.ch:recInfo(r.fmt).ch,rate=m?m.rate:recInfo(r.fmt).rate,fb=unit*ch,start=r.off+(m?0x40:0),tot=Math.floor((r.size-(m?0x40:0))/fb),nf=Math.min(tot,28);if(nf<4)continue;
    const bytes=await FS.range(b.data,start,nf*fb),pcm=await ATRAC3.decodeAsync(bytes,ch,unit),peak=i=>{let x=0;for(const c of pcm)for(let s=i*1024;s<Math.min(c.length,(i+1)*1024);s++){const v=Math.abs(c[s]);if(v>x)x=v}return x};
    let run=0;while(run<nf&&peak(run)<th)run++;const need=Math.ceil(.1*rate/1024);if(run<need)continue;const k=Math.min(run,Math.ceil(.25*rate/1024));
    return b.silentMsf=mk(m?head:new Uint8Array(0),bytes.slice(0,k*fb),r.fmt)}catch(e){if(/MP3/.test(e.message))throw e}}
  throw Error('no silent stretch was found in '+b.label+'.big')}
async function bpEnsureTail(st){if(st.tailOff!=null)return;const b=st.b,s=await silentMsf(b);
  // already added in an earlier session? our clip sits in the last 2 KB block and carries a marker
  const last=Math.floor((st.size0-1)/2048)*2048;if(last>=st.H&&AUD_XMA){try{const t=await FS.range(st.p,last,2048);if(t.length===2048&&String.fromCharCode(...t.slice(XMA.MARK_AT))===XMA.MARK){st.tailOff=last;st.tailLen=2048;st.tailFmt=s.fmt;st.tailPlay=s.play;st.saved=true;return}}catch(_){}}
  else if(last>=st.H){try{const t=await FS.range(st.p,last,0x40);if(t.length===0x40&&String.fromCharCode(...t.slice(0x34,0x3e))==='B2ESILENCE'){st.tailOff=last;st.tailLen=0x40+rb32(t,12);st.tailFmt=s.fmt;st.saved=true;return}}catch(_){}}
  const prev=bpToc(st).ents.find(e=>e.size===s.bytes.length&&e.off%2048===0&&e.off+e.size>=st.size0-2048&&e.off>=st.size0-s.bytes.length-2048);
  if(prev){st.tailOff=prev.off;st.tailLen=prev.size;st.tailFmt=s.fmt;st.tailPlay=s.play;st.saved=true;return}
  st.tailOff=Math.ceil(st.size0/2048)*2048;st.tail=s.bytes;st.tailLen=s.bytes.length;st.tailFmt=s.fmt;st.tailPlay=s.play;st.saved=false}
function bpSetEntry(st,e,size,off){const snap=st.cur.slice();wl32(st.cur,e.eo+4,size);wl32(st.cur,e.eo+8,off);const end=st.tailOff!=null?st.tailOff+st.tailLen:0;if(end>le32(st.cur,8))wl32(st.cur,8,end);
  S.undo.push({label:st.label,undo:()=>{st.cur.set(snap)}})}
async function muteCue(st0,b,r){if(!NATIVE){const s=await silentClip(b);cueRepoint(st0.a,b,r,s);return 'cache'}
  const st=await bankPatch(b),names=await bankOrigNames(b),nm=names.get(r.off);const t=bpToc(st),e=nm&&t.byName.get(nm.toLowerCase());
  const sil=await silentMsf(b);if(sil.existing){const x=sil.existing;if(e)bpSetEntry(st,e,x.size,x.off);cueRepoint(st0.a,b,r,x);renderTop();return e?'both':'cache'}
  await bpEnsureTail(st);if(e)bpSetEntry(st,e,st.tailLen,st.tailOff);cueRepoint(st0.a,b,r,{off:st.tailOff,size:st.tailLen,fmt:st.tailFmt,play:st.tailPlay});renderTop();return e?'both':'cache'}
async function unmuteCue(st0,b,r){cueRepoint(st0.a,b,r,{off:r.off,size:r.size,fmt:r.fmt});if(!NATIVE)return;
  const st=await bankPatch(b),names=await bankOrigNames(b),nm=names.get(r.off),t=bpToc(st),e=nm&&t.byName.get(nm.toLowerCase());if(e&&(e.off!==r.off||e.size!==r.size))bpSetEntry(st,e,r.size,r.off);renderTop()}
/* is the bank's own index muted for this cue too? (1.7.2 only changed cache.big) */
async function bankMuted(b,r){if(!NATIVE||!b.data)return true;try{const st=await bankPatch(b),names=await bankOrigNames(b),nm=names.get(r.off),e=nm&&bpToc(st).byName.get(nm.toLowerCase());return !e||e.off!==r.off}catch(_){return true}}

async function audioPlay(b,off,size,fmt,btn){
  try{if(AUD.src){try{AUD.src.stop()}catch(_){}AUD.src=null}
    if(AUD.playing===btn){AUD.playing=null;btn&&(btn.textContent='▶');return}
    $$('[data-play]').forEach(x=>x.textContent='▶');
    if(!b.data)throw Error(b.label+'.big was not found in the audio folder');
    btn&&(btn.textContent='…');AUD.playing=btn;const bytes=await FS.range(b.data,off,size);
    const d=await decodeRec(bytes,fmt,pr=>{if(btn&&AUD.playing===btn)btn.textContent=Math.round(pr*100)+'%'});if(AUD.playing!==btn)return;
    AUD.ctx=AUD.ctx||new (window.AudioContext||window.webkitAudioContext)();const buf=AUD.ctx.createBuffer(d.ch.length,d.ch[0].length,d.rate);d.ch.forEach((c,i)=>buf.copyToChannel(c,i));
    const src=AUD.ctx.createBufferSource();src.buffer=buf;src.connect(AUD.ctx.destination);src.onended=()=>{if(AUD.src===src){AUD.src=null;AUD.playing=null;btn&&(btn.textContent='▶')}};src.start();AUD.src=src;AUD.playing=btn;btn&&(btn.textContent='■')}
  catch(e){btn&&(btn.textContent='▶');toast('<b>Could not play:</b> '+esc(e.message),6000)}}
function wavBytes(chs,rate){const c=chs.length,n=chs[0].length,bytes=n*c*2,o=new DataView(new ArrayBuffer(44+bytes)),w=(p,s)=>{for(let i=0;i<s.length;i++)o.setUint8(p+i,s.charCodeAt(i))};
  w(0,'RIFF');o.setUint32(4,36+bytes,true);w(8,'WAVEfmt ');o.setUint32(16,16,true);o.setUint16(20,1,true);o.setUint16(22,c,true);o.setUint32(24,rate,true);o.setUint32(28,rate*2*c,true);o.setUint16(32,2*c,true);o.setUint16(34,16,true);w(36,'data');o.setUint32(40,bytes,true);
  let p=44;for(let i=0;i<n;i++)for(let k=0;k<c;k++){o.setInt16(p,Math.max(-32768,Math.min(32767,Math.round(chs[k][i]*32767))),true);p+=2}return new Uint8Array(o.buffer)}
async function renderAudio(){
  if(!FS.has(CACHE_P)){W(`<div class="empty"><h2>audio/cache.big ${NATIVE?'was not found':'is not loaded'}</h2><p>It holds the announcer’s cue tables. ${NATIVE?'':'Load <b>cache.big</b> (and, to listen, the matching <b>paname.big</b>) to use this section.'}</p></div>`);return}
  W('<div class="card"><span class="spin"></span> Reading the cue tables…</div>');
  const st=await audioState();if(S.tab!=='audio')return;if(!st)return W('<div class="card bad">cache.big could not be read.</div>');
  const {a,banks}=st;let b=banks.find(x=>x.name===AUD.bank)||banks[0];AUD.bank=b.name;
  const files=await bankFiles(b);if(S.tab!=='audio')return;
  const GL=await gaspLabels(b.label);if(S.tab!=='audio')return;
  const ML0=b.label==='music'?await musicLabels():b.label==='ditties'?await dittyLabels():b.label==='annoname'?{...ANNO_SEEDS}:b.label==='paname'?Object.fromEntries(Object.entries(nameCalls()).filter(x=>x[1]!=null).map(([pid,sid])=>{const pp=getP(+pid);return [sid,pp?pName(pp):'']}).filter(x=>x[1])):{};if(S.tab!=='audio')return;const ML={...GL,...ML0};
  const L=audLabels(),BL=Object.assign({},ML,L[b.label]||{}),num=r=>{const n=files&&files.get(r.off);return n?n.replace(/\.\w+$/,''):'@'+r.off};
  const origNum=new Map(b.info.recs.map(r=>[r.i,num(r)])),byOff=new Map(b.info.recs.map(r=>[r.off,r]));
  const rows=b.info.recs.map(r=>{const now=recNow(a,b,r),changed=now.off!==r.off||now.size!==r.size;return {r,now,changed,n:origNum.get(r.i),src:changed?(byOff.get(now.off)?origNum.get(byOff.get(now.off).i):'@'+now.off):null}})
    .sort((x,y)=>(+x.n||0)-(+y.n||0));
  const q=AUD.q.trim().toLowerCase(),list=rows.filter(x=>(!AUD.only||x.changed)&&(!q||x.n.includes(q)||(BL[x.n]||'').toLowerCase().includes(q)));
  const nChanged=rows.filter(x=>x.changed).length;
  W(`<div class="two"><div class="list"><div class="tools"><b style="padding:4px 2px">Sound banks</b></div><ul id="abl" data-sk="abl">${banks.map(x=>`<li data-bank="${esc(x.name)}" class="${x===b?'on':''}"><span>${esc(x.label)}</span><small>${x.info.n}${x.data?'':' · no audio'}</small></li>`).join('')}</ul></div>
   <div class="card"><div class="spread"><h2>${esc(b.label)}${b.label==='paname'?' · PA announcer names':b.label==='annoname'?' · play-by-play names':''}</h2><span class="tag">${b.info.n} cues${nChanged?` · <b>${nChanged} re-pointed</b>`:''} · ${b.data?esc(b.data):'audio file not found'}</span></div>
    <p class="note" style="margin:6px 0">Press ▶ to listen. <b>Mute</b> makes a cue play a moment of silence. To change what a cue says, type the number of another recording under <b>Use audio of</b>: the cue then plays that recording (only <code>cache.big</code> changes, so it saves instantly and is easy to undo). Label recordings as you identify them (e.g. <i>RODRIGUEZ</i>) so you can search by name; labels stay on this PC and can be exported to share.</p>
    ${b.label==='paname'?`<p class="note" style="margin:6px 0">PA name calls are numbered in player-ID order. Each player’s Voice tab plays his call, or suggests the likeliest recordings for you to confirm; confirmed calls are labelled here.</p>`:b.label==='music'?`<p class="note" style="margin:6px 0">${Object.keys(ML).length?'Song names come from <code>music.txt</code>.':'Song names are read from <code>music.txt</code> when it is in the data folder.'}</p>`:''}
    <div class="row" style="margin:8px 0"><input id="aq2" data-keep="1" placeholder="Search number or label" value="${esc(AUD.q)}" style="flex:1;min-width:200px"><label class="tag" style="display:flex;gap:4px;align-items:center"><input type="checkbox" id="aonly" ${AUD.only?'checked':''}> re-pointed only</label>
     <button id="aExpL" class="ghost">Export labels</button><button id="aImpL" class="ghost">Import labels</button></div>
    <div class="arow hd" style="margin-top:8px;border:1px solid #1b3147;border-bottom:0;border-radius:10px 10px 0 0"><span></span><span>Recording</span><span>Length</span><span>Label</span><span>Use audio of</span></div>
    <div id="arows" data-sk="arows" class="vlbox" style="margin-top:0;border-radius:0 0 10px 10px;height:calc(100vh - 380px)"></div>
    <p class="tag" style="margin-top:6px">${list.length} of ${b.info.n} shown. ${AUD_XMA?'XMA':'ATRAC3'} audio is decoded by a port of FFmpeg’s decoder (LGPL).</p></div></div>`);
  const rec=i=>b.info.recs[i];
  const arow=k=>{const x=list[k];return `<div class="arow${x.changed?' ch':''}" data-ri="${x.r.i}"><span><button data-play="${x.r.i}" class="ghost" style="padding:2px 10px" title="Play">▶</button></span><span><b>${esc(x.n)}</b></span><span class="tag">${(AUD_XMA?'~':'')+fmtSecs(recSecs(x.now.size,x.now.fmt))}</span>
      <span><input data-lab="${esc(x.n)}" value="${esc(BL[x.n]||'')}" placeholder="—"></span>
      <span>${x.changed?`${cueMuted(x.now,x.r)?'<span class="ncmuted">🔇 muted</span>':`<span class="ok">plays <b>${esc(x.src)}</b></span>`} <button data-rev="${x.r.i}" class="ghost">${cueMuted(x.now,x.r)?'Unmute':'Revert'}</button>`:`<span class="row" style="gap:4px;flex-wrap:nowrap"><input data-use="${x.r.i}" placeholder="number" style="max-width:96px"><button data-mute="${x.r.i}" class="ghost" title="Mute: play a moment of silence instead">Mute</button><button data-wav="${x.r.i}" class="ghost" title="Save as WAV">WAV</button></span>`}</span></div>`};
  const box=$('#arows');UI.vlist(box,{key:'aud',count:list.length,estimate:()=>41,render:arow});const asv=SC[skey('arows')];if(asv)box.scrollTop=asv;
  $$('[data-bank]').forEach(li=>li.onclick=()=>{AUD.bank=li.dataset.bank;resetList('arows');renderAudio()});
  $('#aq2').oninput=e=>{AUD.q=e.target.value;resetList('arows');const pos=e.target.selectionStart;renderAudio().then(()=>{const n=$('#aq2');if(n){n.focus();n.setSelectionRange(pos,pos)}})};
  $('#aonly').onchange=e=>{AUD.only=e.target.checked;renderAudio()};
  const setRec=(r,src)=>{const comp=a.t.ents[b.k].comp;if(a.orig[b.k]===comp)a.orig[b.k]=comp.slice();const old=comp.slice(r.o+4,r.o+b.info.stride),wasEd=a.edited.has(b.k);
    const put=(o,v)=>comp.set(be32(v),r.o+o);put(4,src.off);put(8,src.size);put(12,src.fmt);cueTail(b,put,src);
    const same=a.orig[b.k].every((v,i)=>v===comp[i]);if(same)a.edited.delete(b.k);else a.edited.add(b.k);
    S.undo.push({label:'cache.big',desc:`${b.label} cue ${origNum.get(r.i)} ${src.off===r.off?'back to its own recording':'plays another recording'}`,undo:()=>{comp.set(old,r.o+4);if(!wasEd)a.edited.delete(b.k);else a.edited.add(b.k)}});renderTop();renderAudio()};
  box.addEventListener('click',async e=>{const bt=e.target.closest('button');if(!bt)return;
    if(bt.dataset.play){const r=rec(+bt.dataset.play),now=recNow(a,b,r);audioPlay(b,now.off,now.size,now.fmt,bt)}
    else if(bt.dataset.wav){const r=rec(+bt.dataset.wav),now=recNow(a,b,r);if(!b.data)return toast(esc(b.label)+'.big was not found');bt.disabled=true;
      try{const d=await decodeRec(await FS.range(b.data,now.off,now.size),now.fmt,pr=>bt.textContent=Math.round(pr*100)+'%');download(`${b.label}_${origNum.get(r.i)}.wav`,wavBytes(d.ch,d.rate))}catch(err){toast('Could not export: '+esc(err.message))}bt.disabled=false;bt.textContent='WAV'}
    else if(bt.dataset.rev){const r=rec(+bt.dataset.rev);if(cueMuted(recNow(a,b,r),r)){await unmuteCue(st,b,r);renderAudio()}else setRec(r,{off:r.off,size:r.size,fmt:r.fmt})}
    else if(bt.dataset.mute){const r=rec(+bt.dataset.mute);bt.disabled=true;bt.innerHTML='<span class="spin"></span>';
      try{await muteCue(st,b,r);renderAudio();toast(`${esc(origNum.get(r.i))} is muted. Save all to write it.`)}catch(err){bt.disabled=false;bt.textContent='Mute';toast('<b>Could not mute:</b> '+esc(err.message),7000)}}});
  box.addEventListener('change',e=>{const el=e.target;
    if(el.dataset.lab!=null){const L2=audLabels();(L2[b.label]=L2[b.label]||{});if(el.value.trim())L2[b.label][el.dataset.lab]=el.value.trim();else delete L2[b.label][el.dataset.lab];audSaveLabels(L2);BL[el.dataset.lab]=el.value.trim()}
    else if(el.dataset.use!=null){const v=el.value.trim();if(!v)return;const srcRow=rows.find(x=>x.n===v);if(!srcRow)return toast('No recording '+esc(v)+' in this bank');
      const r=rec(+el.dataset.use);if(srcRow.r.i===r.i)return;setRec(r,{off:srcRow.r.off,size:srcRow.r.size,fmt:srcRow.r.fmt});toast(`Cue ${esc(origNum.get(r.i))} now plays recording ${esc(v)}. Save all to write cache.big.`)}});
  $('#aExpL').onclick=()=>download('bigs2-audio-labels.json',new TextEncoder().encode(JSON.stringify(audLabels(),null,1)));
  $('#aImpL').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{try{const x=JSON.parse(await i.files[0].text()),L2=audLabels();for(const [k,v] of Object.entries(x))L2[k]=Object.assign(L2[k]||{},v);audSaveLabels(L2);toast('Labels imported');renderAudio()}catch(_){toast('That file isn’t a labels export')}};i.click()};
}

/* ======================= bulk CSV ======================= */
function renderBulk(){
  W(`<div class="card prose"><h2>Bulk edit with a spreadsheet</h2>
   <p>Export to CSV, edit in Excel, Google Sheets or LibreOffice, then import it back. Rows are matched by <b>id</b>; blank cells stay unchanged and missing columns are ignored. Imports become normal unsaved changes, so you can review them and undo.</p>
   <h3>Players</h3><div class="row"><button id="xP" ${has('players')?'':'disabled'}>Export players.csv</button><button id="iP" ${has('players')?'':'disabled'}>Import players CSV…</button></div>
   <p class="note">Codes: pos = P C 1B 2B 3B SS LF CF RF DH · bats L/R/S · throws L/R · pitcher_role 0 none, 1 starter, 2 reliever, 3 closer · pitch1–3 = the 2nd–4th pitches (the 1st is always a fastball): 2 curve, 3 change, 4 slider, 5 sinker, 6 knuckle, 7 2-seam, 8 cutter, 9 splitter · velocity, control, movement, stamina = star ratings of the 1st (fastball), 2nd, 3rd and 4th pitches, 6 = Legendary · powerup = number from the Players screen · ratings 1–6. The team column is for reference.</p>
   <h3>Rosters</h3><div class="row"><button id="xR" ${has('rosters')?'':'disabled'}>Export rosters.csv</button><button id="iR" ${has('rosters')&&has('players')?'':'disabled'}>Import rosters CSV…</button></div>
   <label class="row" style="margin-top:8px"><input type="checkbox" id="autoLU" checked> Rebuild lineups for any team whose lineups no longer match its roster</label>
   <p class="note">Columns: team_id, team, sp1–sp3, p1–p18, rp1–rp3 with rp1_role–rp3_role (4 setup, 5 closer). Use player IDs.</p>
   <input type="file" id="csvin" accept=".csv,text/csv" hidden><div id="bulkmsg"></div></div>`);
  let mode='';const pick=m=>{mode=m;$('#csvin').click()};
  $('#xP').onclick=()=>{const P=S.f.players,tm=teamsOf(),rows=[[...CSV_P,'team']];P.meta.offs.forEach(o=>{const p=readPlayer(P.b,o);rows.push([...CSV_P.map(k=>toCsvVal(k,p[k])),(tm.get(p.id)||[]).join(' ')])});download('players.csv',rows.map(csvLine).join('\r\n'))};
  $('#xR').onclick=()=>{const R=S.f.rosters,head=['team_id','team','sp1','sp2','sp3',...Array.from({length:18},(_,i)=>'p'+(i+1)),'rp1','rp1_role','rp2','rp2_role','rp3','rp3_role'],rows=[head],nm=id=>id?pName(getP(id)):'';
    R.meta.offs.forEach(o=>{const r=readRoster(R.b,o);rows.push([r.team,teamAbbr(r.team),...r.rot,...r.roster,...r.pen.flat()])});rows.push([]);rows.push(['# names for reference (ignored):']);
    R.meta.offs.forEach(o=>{const r=readRoster(R.b,o);rows.push(['#'+r.team,teamAbbr(r.team),...r.rot.map(nm),...r.roster.map(nm)])});download('rosters.csv',rows.map(csvLine).join('\r\n'))};
  $('#iP').onclick=()=>pick('p');$('#iR').onclick=()=>pick('r');
  const show=m=>{$('#bulkmsg').innerHTML=`<div class="msgs"><ul>${m.slice(0,40).map(x=>`<li>${esc(x)}</li>`).join('')}${m.length>40?`<li>…${m.length-40} more</li>`:''}</ul></div>`;renderTop()};
  $('#csvin').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;
    const rows=csvParse(await file.text());if(rows.length<2)return show(['That CSV has no data rows.']);
    const h=rows[0].map(x=>x.trim().toLowerCase()),col=k=>h.indexOf(k),out=[];
    if(mode==='p'){const P=S.f.players;let n=0,bad=0;if(col('id')<0)return show(['Missing an "id" column.']);
      rows.slice(1).forEach((r,ri)=>{const id=+r[col('id')],o=P.meta.byId.get(id);if(o==null){if(r[col('id')]&&!String(r[col('id')]).startsWith('#'))out.push(`Row ${ri+2}: no player with id ${r[col('id')]}`);return}
        const before=P.b.slice(o,o+214),rec=before.slice();
        CSV_P.slice(1).forEach(k=>{const c=col(k);if(c<0||r[c]==null||String(r[c]).trim()==='')return;const fd=PFK[k],v=fromCsvVal(k,r[c]);
          if(fd.t==='str')rec.set(strBytes(v,fd.n),fd.o);else if(Number.isInteger(v)&&v>=0&&v<=255)rec[fd.o]=v;else{bad++;out.push(`Row ${ri+2}: ${k} "${r[c]}" is not valid`)}});
        if(rec.some((x,i)=>x!==before[i])){write('players',o,rec);n++}});
      out.unshift(`Updated ${n} player${n===1?'':'s'}.`+(bad?` ${bad} cell(s) skipped.`:'')+' Save all to write them.')}
    else{const R=S.f.rosters;let n=0,rebuilt=0;const byTeam=new Map(R.meta.offs.map(o=>[rd32(R.b,o),o]));if(col('team_id')<0)return show(['Missing a "team_id" column.']);
      rows.slice(1).forEach((row,ri)=>{const tid=String(row[col('team_id')]).trim();if(!tid||tid.startsWith('#'))return;const o=byTeam.get(+tid);if(o==null)return out.push(`Row ${ri+2}: no team ${tid}`);
        const r=readRoster(R.b,o),num=(k,cur)=>{const c=col(k);if(c<0||String(row[c]??'').trim()==='')return cur;const v=+row[c];if(!Number.isInteger(v)||v<0){out.push(`Row ${ri+2}: ${k} "${row[c]}" is not an ID`);return cur}if(v&&k.indexOf('role')<0&&!getP(v))out.push(`Row ${ri+2}: ${k} player #${v} does not exist`);return v};
        r.rot=r.rot.map((v,i)=>num('sp'+(i+1),v));r.roster=r.roster.map((v,i)=>num('p'+(i+1),v));r.pen=r.pen.map(([v,ro],i)=>[num('rp'+(i+1),v),num('rp'+(i+1)+'_role',ro)]);
        if($('#autoLU').checked&&validateRoster(r,getP).some(m=>/:/.test(m))){autoLineups(r,getP);rebuilt++}
        const nb=rosterBytes(R.b,o,r);if(nb.some((x,i)=>x!==R.b[o+4+i])){write('rosters',o+4,nb);n++}});
      out.unshift(`Updated ${n} team${n===1?'':'s'}`+(rebuilt?`, rebuilt lineups for ${rebuilt}`:'')+'. Save all to write them.')}
    show(out)};
}

/* ======================= backups & mods ======================= */
async function renderBackups(){
  if(!NATIVE){W(`<div class="card prose"><h2>Backups &amp; mods</h2><p>Automatic backups, restoring originals and installing mods need <b>Bigs2Editor.exe</b> running inside the game folder. In the browser, keep your own copies of the original files.</p></div>`);return}
  W('<div class="card"><span class="spin"></span> Reading backups…</div>');
  let B;try{B=await (await api('backups')).json()}catch(e){W(`<div class="card bad">${esc(e.message)}</div>`);return}
  const files=B.files||[];
  W(`<div class="card"><div class="spread"><h2>Backups</h2><span class="tag">${files.length} file${files.length===1?'':'s'} changed from the original</span></div>
    <p class="note">The first time the editor saves a file, it copies the original to <code>${esc(B.dir)}</code>. Restoring puts that copy back (files the editor created are removed). Unsaved edits in the editor are not affected until you reload.</p>
    ${files.length?`<table><thead><tr><th>File</th><th>Original backed up</th><th></th></tr></thead><tbody>${files.map(f=>`<tr><td><code>${esc(f.p)}</code>${f.created?' <span class="tag">(new file)</span>':''}</td><td class="tag">${new Date(f.m).toLocaleString()}</td><td style="width:120px"><button data-rs="${esc(f.p)}">${f.created?'Remove':'Restore'}</button></td></tr>`).join('')}</tbody></table>
     <div class="row" style="margin-top:12px"><button id="rsAll" class="danger">Restore everything</button></div>`:'<p>No changes saved yet.</p>'}</div>
   <div class="card"><h2>Share your update as a mod</h2>
    <p class="note">Packs every file you have changed (current versions) into one <code>.zip</code> with the same folder layout, so a friend can install it here with one click, or you can reinstall it after reinstalling the game.</p>
    <div class="row"><input id="modName" value="Bigs2-update" style="max-width:260px"><button id="mExport" class="pri" ${files.length?'':'disabled'}>Export mod (.zip)</button></div>
    <h3>Install a mod</h3><p class="note">Choose a <code>.zip</code> made by this editor (or any zip with the data folder layout). Every file it replaces is backed up first.</p>
    <div class="row"><button id="mInstall">Install mod…</button></div><div id="modmsg"></div></div>`);
  const reload=async()=>{thumbCache.clear();await loadGame();go('backups')};
  $$('[data-rs]').forEach(b=>b.onclick=async()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Sure?';return}
    try{await api('restore',{method:'POST',body:JSON.stringify({P:b.dataset.rs})});toast('Restored '+esc(b.dataset.rs));await reload()}catch(e){toast(esc(e.message))}});
  const ra=$('#rsAll');if(ra)ra.onclick=async()=>{if(!ra.dataset.sure){ra.dataset.sure=1;ra.textContent='Restore all '+files.length+' files?';return}
    try{const r=await (await api('restore',{method:'POST',body:JSON.stringify({All:true})})).json();toast(`Restored ${r.restored.length} files`);await reload()}catch(e){toast(esc(e.message))}};
  $('#mExport').onclick=async()=>{const name=($('#modName').value||'Bigs2-mod').replace(/[^\w.-]+/g,'_');toast('<span class="spin"></span> Packing…',30000);
    const list=[];for(const f of files.filter(f=>!f.created||FS.has(f.p))){try{list.push({name:'data/'+f.p,data:await FS.read(f.p)})}catch(_){}}
    list.push({name:'README.txt',data:new TextEncoder().encode(`${name}\r\nThe Bigs 2 (PS3) mod made with Bigs 2 Editor.\r\nInstall: open Bigs 2 Editor > Backups & mods > Install mod, or copy the data folder over PS3_GAME/USRDIR/data.\r\n\r\nFiles:\r\n${list.map(x=>x.name).join('\r\n')}\r\n`)});
    download(name+'.zip',makeZip(list))};
  $('#mInstall').onclick=()=>{if(dirtyDocs().length)return toast('Save or undo your changes first');const i=document.createElement('input');i.type='file';i.accept='.zip';i.onchange=async()=>{const file=i.files[0];if(!file)return;
    const msg=$('#modmsg');msg.innerHTML='<div class="msgs"><span class="spin"></span> Installing…</div>';
    try{const ents=await readZip(new Uint8Array(await file.arrayBuffer())),done=[],skipped=[];
      for(const e of ents){let p=e.name.replace(/\\/g,'/');const m=p.match(/(?:^|\/)data\/(.+)$/i);if(m)p=m[1];else if(/readme/i.test(p)){continue}
        if(!/^(database|frontend|heads|models|datafile|system|misctextures|controls|audio|anim|nis|shaders|skeleton|misc)\//i.test(p)){skipped.push(e.name);continue}
        await FS.write(p,e.data);done.push(p)}
      msg.innerHTML=`<div class="msgs"><b class="ok">Installed ${done.length} file${done.length===1?'':'s'}.</b>${skipped.length?` Skipped ${skipped.length} (not game data): ${esc(skipped.slice(0,5).join(', '))}`:''}</div>`;
      thumbCache.clear();await loadGame();toast(`Installed ${done.length} file${done.length===1?'':'s'} from ${esc(file.name)}${skipped.length?` · skipped ${skipped.length} non-game file${skipped.length===1?'':'s'}`:''}`,6000)}catch(e){msg.innerHTML=`<div class="msgs bad">${esc(e.message)}</div>`}};i.click()};
}

/* ======================= help ======================= */
function renderHelp(){
  W(`<div class="card prose"><h2>How it works</h2>
  <p>Put <b>Bigs2Editor.exe</b> anywhere inside the game folder (for example next to <code>PS3_GAME/USRDIR/data</code>) and run it. It finds the files, opens this window and saves straight into the game. Close the window to quit. Close RPCS3 or restart the game to see changes.</p>
  <h3>Saving and safety</h3><ul><li><b>Save all</b> (<span class="kbd">Ctrl</span>+<span class="kbd">S</span>) writes every changed file. The Save button turns red when there is something to save.</li>
   <li>Before a file is first overwritten, its original goes to <code>Bigs2Editor_Backups</code> next to the data folder. Restore from <b>Backups &amp; mods</b>.</li>
   <li><b>Undo</b> (<span class="kbd">Ctrl</span>+<span class="kbd">Z</span>) steps back through edits, including texture changes.</li></ul>
  <h3>Players: faces, photos, look</h3><ul><li><b>3D view</b> shows the player’s head model with his face texture (including unsaved edits). Drag to turn, scroll to zoom. Also on each face in Textures.</li>
   <li><b>Profile photo</b> links pictures in <code>frontend/photos.big</code> to players by working out how the pictures are named. Edit, replace, copy, or add a photo for a player who has none; filetbl.txt is updated when photos.big grows.</li>
   <li><b>Look &amp; gear</b> covers skin/face template, body type, glasses, wristbands, sleeves, helmet, bat colour and more. These bytes were decoded from patterns in the data, so each shows how sure the label is. <b>Copy look &amp; gear</b> dresses a player like another in one click.</li>
   <li><b>Announcer &amp; audio</b> lists every sound bank in <code>audio/cache.big</code> (PA names, play-by-play names, umpire, hecklers…). Press ▶ to hear a recording, label it, save it as WAV, or make a cue play a different recording. Only the small cue table changes; the big audio files are never rewritten.</li>
   <li><b>Review</b> (top right, and shown when you press Save all unless you turn it off) lists every change waiting to be saved, field by field, with Revert buttons, plus any problems your edits introduce.</li>
   <li><b>PA name calls</b>: the player’s Voice tab plays a player’s call when it’s known. Otherwise it suggests the likeliest recordings (they’re numbered in player-ID order); pick the right one and every other guess gets better. You can also make his call play a different recording.</li>
   <li><b>Stances &amp; pitching motions</b>: on the <i>3D player</i> tab, pick <i>Animation</i> or change Batting stance / Pitching motion to play the game’s own animation from <code>anim/default.big</code>. Left-handers are shown mirrored. <i>Pin to corner</i> keeps the player on screen on the other tabs too, so gear changes show as you make them.</li>
   <li><b>Choose a face…</b> opens a gallery of every player’s own face plus the 16 generic faces, with a 3D preview before you apply it. Look &amp; gear rows for body type, helmet, shades and skin template show a picture of each choice.</li>
   <li><b>3D player</b> (Players screen) builds the full model from the game’s own files: body type, uniform, face, cap or helmet, gloves, wristbands, sleeves, glasses. It updates as you change Look &amp; gear. Ticks start from his record; untick or tick to preview, which also shows whether a byte label is right.</li>
   <li><b>Sound mix</b> edits <code>audio/audiomixer.txt</code>: volumes in decibels per situation (−100 = off). Quick switches turn a sound off in all gameplay situations and back on to the game’s values.</li>
   <li><b>Normal maps</b> (names ending in <code>_nm</code>, e.g. <code>skinny_shirt_nm</code>) hold surface bumps such as knit and stitching. The editor shows them as standard blue normal maps and converts back exactly. Paint flat blue (128, 128, 255) over an old logo to remove its stitching. If a jersey looked rough after editing its normal map in an earlier version, use <b>Revert item</b> (or restore the file) and redo the edit.</li>
   <li><b>Face from photo</b> (Face, body &amp; gear → Face from photo, or the face in Textures &amp; faces): load a straight-on photo, drag the 8 numbered dots onto the same features, move the red line to the cap brim and the blue line to the bottom of the chin. The photo is projected onto his 3D head and written into the face texture; skin tone and lighting are matched to the current texture, and ears, hair and neck stay from it. Sliders set photo strength, tone match, lighting, edge softness and how far toward the sides the photo is used. Players with a generic head first copy a similar player’s head.</li>
   <li><b>Photos from the 3D model</b> (Player info → Profile photo → Make from 3D model): renders the player in his uniform and cap, head and shoulders, on a transparent background, at the game’s 256×256 photo size. Turn, zoom and camera height are adjustable; <b>Make photos for every player without one</b> does them all.</li>
   <li><b>Name calls</b> (Player info) come from the game’s speech tables in <code>audio/gasp.big</code>: each recording’s <code>lid</code> is the player ID it belongs to. A player usually has 2–3 PA recordings and 4–5 play-by-play ones, each used in different situations. <b>Mute all</b> takes a reused slot out of the speech tables (the game then treats it like a created player and says no name) and silences its recordings as a backup; <b>make them say</b> points them at another player’s recordings.</li>
   <li><b>Muting a name call</b>: if you rename a player slot, its PA call still says the old name. His Voice tab shows who the slot was; press <b>Mute his call</b> (or Mute on Announcer &amp; audio). The call is pointed at a short silent clip in both the bank’s own index and <code>cache.big</code>; the clip is added once to the end of the bank. Unmute, Undo or Restore puts everything back.</li>
   <li><b>Cameras</b> edits <code>camera.txt</code>. Pick a camera to see the game’s view from its position in a 3D ballpark; drag the view to aim it, scroll to zoom, or use the sliders. <b>Batting view</b> moves all four batting cameras together (right/left-handed, widescreen/4:3) with presets. Positions are in feet from home plate: +X up the third-base line, +Z up the first-base line, Y is height; heading 45 looks to center field; negative pitch looks down.</li>
   <li><b>Ballpark textures</b> (Stadiums) lists the park’s textures by kind. Click a sign, wall or seat in the 3D view to find its texture, then edit it, replace it with an image, or copy one from another ballpark. “Also change the night version” keeps day and night matching.</li>
   <li><b>Power-ups</b> edits <code>boosts.txt</code>: for each power-up number, when it applies (always, when losing, last inning), who it affects, the effect and its size, and whether it works once per game, plus the menu text. A player’s Power-up group shows what his does.</li>
   <li><b>Stadiums</b> shows a 3D ballpark from <code>models/stadiums/&lt;code&gt;</code> (day or night; drag to turn, double-click to reset), plus the menu pictures from <code>frontend/festads.big</code>. <b>Teams</b> shows the uniform cards from <code>frontend/teamunis.big</code> (slot A home, B away, C/D alternates).</li>
   <li><b>Tattoos and facial hair</b> (Look &amp; gear) are the record bytes used by the created-player templates: 66 means no tattoo, 30 means no facial hair.</li>
   <li>Lists and the page remember where you were scrolled when you click items or switch sections.</li></ul>
  <h3>Painter shortcuts</h3><p><span class="kbd">B</span> brush · <span class="kbd">E</span> eraser · <span class="kbd">R</span> restore original · <span class="kbd">G</span> fill · <span class="kbd">I</span> eyedropper · <span class="kbd">T</span> text · <span class="kbd">V</span> place image (or paste with <span class="kbd">Ctrl</span>+<span class="kbd">V</span>) · <span class="kbd">C</span> replace colour · <span class="kbd">A</span> adjust · <span class="kbd">Space</span>-drag pans · wheel zooms · <span class="kbd">[</span> <span class="kbd">]</span> brush size · <span class="kbd">\\</span> hold to compare · <span class="kbd">Enter</span> applies text/image.</p>
  <h3>The files</h3><table><thead><tr><th>File</th><th>What it holds</th></tr></thead><tbody>
  <tr><td>database/players.bcd</td><td>736 players: name, number, position, bats/throws, body, pitches, power-up, ratings. Some placeholder slots carry an extra 32,780-byte block, kept untouched.</td></tr>
  <tr><td>database/rosters.bcd</td><td>Per team: 3-man rotation, 18-man roster, 3 bullpen roles, 4 lineups (DH/no-DH × vs LHP/RHP).</td></tr>
  <tr><td>database/teams, stadiums, uniforms.bcd</td><td>Team names, league, division, home park; ballpark names and model codes; uniforms with colours and texture codes.</td></tr>
  <tr><td>heads/headXXXX.tex/.big</td><td>XXXX is the player ID in hex. The .tex holds the face colour map (1024², DXT1) and a lighting map; the .big is the 3D head. No file means a generic head.</td></tr>
  <tr><td>frontend/logos.big</td><td>All logos: L&lt;team id&gt; a main, b alt, c wordmark, e small, f tiny.</td></tr>
  <tr><td>models/players/&lt;team&gt;_h/_a.tex</td><td>Uniform art: shirt, pants, socks, cap, helmets, sleeves, crowd shirts.</td></tr>
  <tr><td>frontend/photos.big</td><td>Player profile pictures, one item per player.</td></tr>
  <tr><td>audio/audiomixer.txt</td><td>The sound mix: channel volumes (dB) per situation. <code>damon</code> is the play-by-play commentator.</td></tr>
  <tr><td>camera.txt</td><td>Every camera: batting views, fielding, home-run chases, replays, menus and create-a-player shots.</td></tr>
  <tr><td>boosts.txt</td><td>What each power-up does. A player’s power-up byte <i>v</i> uses <code>boost_v</code>; menu text is in the game text (6500+).</td></tr>
  <tr><td>frontend/teamunis.big, festads.big</td><td>Menu uniform cards (uni&lt;team&gt;a–d, _l = facing left) and stadium pictures (stad_&lt;id&gt;, _n = night).</td></tr>
  <tr><td>models/stadiums/&lt;code&gt;/</td><td>Ballpark model and textures; <code>_n</code> files are the night version.</td></tr>
  <tr><td>audio/paname.big</td><td>The PA announcer’s name calls (4,170 ATRAC3 recordings, numbered).</td></tr>
  <tr><td>audio/cache.big</td><td>Cue tables for every sound bank: hashed cue name → offset, size and format of the recording.</td></tr>
  <tr><td>frontend/globstr.bcs</td><td>All menu and help text (Windows-1252).</td></tr>
  <tr><td>system/filetbl.txt</td><td>The game’s file list (count, then path,number, where the number is the file’s index size). Database files aren’t in it. Updated automatically when faces are copied or a container grows.</td></tr></tbody></table>
  <p class="note">Texture containers are little-endian tables of zlib-compressed items; textures inside are DXT1, DXT5 or 32-bit ARGB with mipmaps, and the editor rebuilds them at the original size and mip count. Labels with “?” are best guesses from the data.</p></div>`);
}

/* ======================= loading ======================= */
async function loadGame(){
  S.f={};S.tex={};S.txt={};S.musicL=null;S.undo=[];S.str=null;S.ftbl=null;S.mesh={};delete S.ann;delete S.aud;delete S.platform;AUD_XMA=false;MV.cache={cont:{},models:{},wrapped:{},skin:null};MV.sig='';thumbCache.clear();
  await refreshListing();
  const tasks=DBK.map(async k=>{const p=`database/${k}.bcd`;if(!FS.has(p))return;try{openDb(p,await FS.read(p))}catch(e){toast(`<b>${esc(p)}:</b> ${esc(e.message)}`,8000)}});
  tasks.push((async()=>{if(FS.has('frontend/globstr.bcs')){try{const b=await FS.read('frontend/globstr.bcs'),L=parseStrings(b);S.str={p:'frontend/globstr.bcs',name:'globstr.bcs',L,base:L.map(x=>x.s)}}catch(e){toast('globstr.bcs: '+esc(e.message))}}})());
  tasks.push((async()=>{if(FS.has('system/filetbl.txt')){const t=new TextDecoder().decode(await FS.read('system/filetbl.txt'));S.ftbl={p:'system/filetbl.txt',text:t,orig:t}}})());
  await Promise.all(tasks);
  if(NATIVE){await detectPlatform();$('#brandSub').textContent=S.platform==='x360'?'Xbox 360 game files':'PS3 game files'}
  $('#foot').innerHTML=NATIVE?`v${esc(S.info.version)} · ${S.files.length} game files`:'Browser mode';if(NATIVE&&S.info)$('#foot').title=S.info.dataDir||'';
  renderNav();render();
}
/* browser mode: classify loaded files into game paths */
function guessPath(name,b){const k=detectKind(b);if(k)return `database/${k}.bcd`;
  if(/\.bcs$/i.test(name))return 'frontend/'+name;
  if(/^filetbl\.txt$/i.test(name)||/^\d+\r?\ndata\//.test(new TextDecoder().decode(b.subarray(0,120))))return 'system/filetbl.txt';
  if(/^head[0-9a-f]{4}\.(tex|big)$/i.test(name))return 'heads/'+name.toLowerCase();
  if(/^[a-z0-9]+_(h|a)\.tex$/i.test(name))return 'models/players/'+name;
  if(/^(playerbodies|hatsandfaceparts|skinbase)\.big$|^(individual|common2|team|createplayer)\.tex$/i.test(name))return 'models/players/'+name.toLowerCase();
  if(/^(default|speed|crwdanim)\.big$/i.test(name))return 'anim/'+name.toLowerCase();
  if(/^bat\.big$/i.test(name))return 'models/bat.big';
  if(/^headtex\.tex$/i.test(name))return 'models/players/cp/headtex.tex';
  if(/^cache\.big$/i.test(name)||/^(paname|annoname|announce|pa|umpire|heckle|vendor|chants|ditties|music|crowd|crowd_sm|crowdeng|chts_ra|envamb|streamfx|streamrx|reaction|reaction_small|gasp|system)\.big$/i.test(name))return 'audio/'+name.toLowerCase();
  if(/\.(tex|big)$/i.test(name))return 'frontend/'+name;
  if(/\.txt$/i.test(name))return 'datafile/'+name;
  return 'other/'+name}
async function loadBrowserFiles(list){
  for(const file of list){const b=new Uint8Array(await file.arrayBuffer());S.vfs.set(guessPath(file.name.replace(/^[0-9a-f]{8}-/,''),b),b)}
  const keep={f:S.f,tex:S.tex,txt:S.txt};await refreshListing();
  for(const k of DBK){const p=`database/${k}.bcd`;if(S.vfs.has(p)&&(!S.f[k]||S.f[k].b!==S.vfs.get(p)))openDb(p,S.vfs.get(p).slice())}
  if(S.vfs.has('frontend/globstr.bcs')&&!S.str){const b=S.vfs.get('frontend/globstr.bcs'),L=parseStrings(b);S.str={p:'frontend/globstr.bcs',name:'globstr.bcs',L,base:L.map(x=>x.s)}}
  if(S.vfs.has('system/filetbl.txt')&&!S.ftbl){const t=new TextDecoder().decode(S.vfs.get('system/filetbl.txt'));S.ftbl={p:'system/filetbl.txt',text:t,orig:t}}
  toast(`Loaded ${list.length} file${list.length>1?'s':''}`);renderNav();render();
  if(REC.keep){const r=await recApply(REC.keep.blobs?{items:REC.keep.items,blobs:REC.keep.blobs}:REC.keep);if(r.done.length){render();toast(`Restored unsaved changes to ${r.done.join(', ')}.`,6000)}}else recCheck()}
$('#fin').onchange=e=>{const fl=[...e.target.files];e.target.value='';if(fl.length)loadBrowserFiles(fl)};
if(!NATIVE){document.addEventListener('dragover',e=>e.preventDefault());document.addEventListener('drop',e=>{e.preventDefault();if(e.dataTransfer.files.length)loadBrowserFiles([...e.dataTransfer.files])})}

/* ======================= 2.1 session recovery =======================
   Unsaved edits are copied (debounced) to a recovery file: in the exe through the local service (user settings folder, one file per
   game folder), in the browser version to IndexedDB. After a crash or a closed window the editor offers them back at start-up.
   Each item carries a fingerprint of the original it was made against; if that file changed on disk since, the item is skipped. */
const REC={ready:false,tmr:0,busy:false,again:false,keep:null,empty:true};
const fnv=b=>{let h=2166136261>>>0;const n=b.length,st=n>2e6?Math.ceil(n/2e6):1;for(let i=0;i<n;i+=st)h=Math.imul(h^b[i],16777619)>>>0;return ((h^n)>>>0).toString(36)};
const fnvS=t=>fnv(new TextEncoder().encode(t));
const OH=new WeakMap(),oh=b=>{if(!b)return '';let v=OH.get(b);if(!v){v=fnv(b);OH.set(b,v)}return v};
function recSnapshot(){const items=[],blobs=[],blob=u=>{blobs.push(u);return blobs.length-1};
  for(const k of DBK){const f=S.f[k];if(f&&dbDirty(f))items.push({t:'db',k,p:f.p,oh:oh(f.orig),b:blob(f.b.slice())})}
  const X=S.str;if(X&&X.L.some((x,i)=>x.s!==X.base[i]))items.push({t:'str',p:X.p,oh:fnvS(X.base.join('\u0001')),s:X.L.map(x=>x.s)});
  for(const a of Object.values(S.tex))if(a&&a.t&&a.edited&&a.edited.size)items.push({t:'arc',p:a.p,oh:oh(a.b),names:a.t.ents.map(e=>e.name),ed:[...a.edited].map(i=>{const e=a.t.ents[i];return [i,blob(e.comp),e.align||16,e.flag||0,e.entry==null?1:0]})});
  if(S.ftbl&&S.ftbl.text!==S.ftbl.orig)items.push({t:'ftbl',p:S.ftbl.p,oh:fnvS(S.ftbl.orig),text:S.ftbl.text});
  for(const t of Object.values(S.txt))if(t.text!==t.orig)items.push({t:'txt',p:t.p,oh:fnvS(t.orig),text:t.text});
  for(const st of Object.values(BP))if(bpDirty(st))items.push({t:'bp',p:st.p,oh:oh(st.orig),cur:blob(st.cur.slice()),tail:st.tail&&!st.saved?blob(st.tail):-1,tailOff:st.tailOff,tailLen:st.tailLen,tailFmt:st.tailFmt,saved:!!st.saved});
  if(REC.keep)for(const it of REC.keep.items){if(items.some(x=>x.p===it.p))continue;const c={...it};for(const f of ['b','cur','tail'])if(typeof c[f]==='number'&&c[f]>=0)c[f]=blob(REC.keep.blobs[c[f]]);if(c.ed)c.ed=c.ed.map(e=>[e[0],blob(REC.keep.blobs[e[1]]),e[2],e[3],e[4]]);items.push(c)}
  return {items,blobs}}
function recEncode({items,blobs}){const head=new TextEncoder().encode(JSON.stringify({v:1,when:Date.now(),app:S.info&&S.info.version||'',dir:S.info&&S.info.dataDir||'browser',items,sizes:blobs.map(b=>b.length)}));
  const total=8+head.length+blobs.reduce((n,b)=>n+b.length,0),out=new Uint8Array(total);out.set([66,50,69,82],0);new DataView(out.buffer).setUint32(4,head.length,true);out.set(head,8);let pos=8+head.length;for(const b of blobs){out.set(b,pos);pos+=b.length}return out}
function recDecode(u){if(!u||u.length<8||u[0]!==66||u[1]!==50||u[2]!==69||u[3]!==82)return null;const n=new DataView(u.buffer,u.byteOffset).getUint32(4,true),h=JSON.parse(new TextDecoder().decode(u.subarray(8,8+n)));
  let pos=8+n;h.blobs=h.sizes.map(z=>{const b=u.slice(pos,pos+z);pos+=z;return b});return h}
const recIdb=()=>new Promise((res,rej)=>{try{const q=indexedDB.open('bigs2editor',1);q.onupgradeneeded=()=>q.result.createObjectStore('recovery');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}catch(e){rej(e)}});
async function recStore(bytes){if(NATIVE){await api('recovery',{method:bytes?'PUT':'DELETE',body:bytes||undefined});return}
  const db=await recIdb();await new Promise((res,rej)=>{const tx=db.transaction('recovery','readwrite'),os=tx.objectStore('recovery');if(bytes)os.put(bytes,'session');else os.delete('session');tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})}
async function recLoad(){try{if(NATIVE){const r=await fetch('/api/recovery',{headers:{'X-Token':TOKEN}});if(!r.ok||r.status===204)return null;return recDecode(new Uint8Array(await r.arrayBuffer()))}
  const db=await recIdb();const v=await new Promise(res=>{const q=db.transaction('recovery').objectStore('recovery').get('session');q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)});return v?recDecode(new Uint8Array(v)):null}catch(_){return null}}
function recSchedule(){if(!REC.ready)return;clearTimeout(REC.tmr);REC.tmr=setTimeout(recFlush,1200)}
async function recFlush(){if(!REC.ready)return;if(REC.busy){REC.again=true;return}REC.busy=true;
  try{const snap=recSnapshot();if(!snap.items.length){if(!REC.empty){await recStore(null);REC.empty=true}}else{await recStore(recEncode(snap));REC.empty=false}}catch(e){console.warn('recovery',e)}
  REC.busy=false;if(REC.again){REC.again=false;recFlush()}}
async function recApply(R){const done=[],skipped=[],keep=[],undos=[];const B=R.blobs;
  const arcs=R.items.filter(i=>i.t!=='bp'),bps=R.items.filter(i=>i.t==='bp');
  for(const it of arcs.concat(bps)){try{
    if(!FS.has(it.p)&&!(it.t==='db'&&S.f[it.k])){keep.push(it);continue}
    if(it.t==='db'){const f=S.f[it.k],b=B[it.b];if(!f||oh(f.orig)!==it.oh||b.length!==f.b.length)throw 0;const was=f.b.slice();undos.push(()=>{f.b.set(was);f._d=null});f.b.set(b);f._d=null}
    else if(it.t==='str'){const X=S.str;if(!X||fnvS(X.base.join('\u0001'))!==it.oh||it.s.length!==X.L.length)throw 0;const was=X.L.map(x=>x.s);undos.push(()=>X.L.forEach((x,i)=>x.s=was[i]));X.L.forEach((x,i)=>x.s=it.s[i])}
    else if(it.t==='arc'){const a=await openArchive(it.p);if(!a||!a.t||oh(a.b)!==it.oh)throw 0;const by=new Map(a.t.ents.map(e=>[e.name,e])),em=new Map(it.ed.map(e=>[e[0],e]));
      const ents=it.names.map((nm,i)=>{const e=em.get(i),base=by.get(nm);if(!e)return base;const comp=B[e[1]];return base&&!e[4]?{...base,comp,rawLen:rd32(comp,0)}:{name:nm,comp,rawLen:rd32(comp,0),align:e[2],flag:e[3],entry:null}});
      if(ents.some(e=>!e))throw 0;const wE=a.t.ents,wD=a.edited;undos.push(()=>{a.t.ents=wE;a.edited=wD;a.cache={};a.thumbs={};a.naming=undefined;invalidateThumbs(a.p)});a.t.ents=ents;a.edited=new Set(it.ed.map(e=>e[0]));a.cache={};a.thumbs={};a.naming=undefined;invalidateThumbs(a.p)}
    else if(it.t==='ftbl'){if(!S.ftbl||fnvS(S.ftbl.orig)!==it.oh)throw 0;const was=S.ftbl.text;undos.push(()=>{S.ftbl.text=was});S.ftbl.text=it.text}
    else if(it.t==='txt'){const t=await openTxt(it.p);if(fnvS(t.orig)!==it.oh)throw 0;const was=t.text;undos.push(()=>{t.text=was});t.text=it.text}
    else if(it.t==='bp'){S.aud=null;const AS=await audioState(),b=AS&&AS.banks.find(x=>x.data===it.p);if(!b)throw 0;const st=await bankPatch(b);if(oh(st.orig)!==it.oh)throw 0;const was={cur:st.cur,tailOff:st.tailOff,tailLen:st.tailLen,tailFmt:st.tailFmt,saved:st.saved,tail:st.tail};undos.push(()=>Object.assign(st,was));
      st.cur=B[it.cur].slice();if(it.tailOff!=null){st.tailOff=it.tailOff;st.tailLen=it.tailLen;st.tailFmt=it.tailFmt;st.saved=it.saved;st.tail=it.tail>=0?B[it.tail]:null}}
    done.push(it.p)}catch(e){skipped.push(it.p)}}
  if(undos.length)S.undo.push({label:'recovery',desc:`Restored unsaved changes (${done.length} file${done.length===1?'':'s'})`,undo:()=>{for(const u of undos.reverse())u();S.aud=null;GASP=null}});
  S.aud=null;GASP=null;for(const k of DBK)if(S.f[k])S.f[k]._d=null;
  REC.keep=keep.length?{items:keep,blobs:B}:null;return {done,skipped,keep:keep.map(i=>i.p)}}
function recPrompt(R){return new Promise(resolve=>{const el=document.createElement('div');el.className='modal';const when=new Date(R.when);
  const names=[...new Set(R.items.map(i=>i.p.split('/').pop()))];
  el.innerHTML=`<div class="card recard"><div class="recic">${icon('lifebuoy',30)}</div><h2>Unsaved changes found</h2>
    <p>The editor closed on <b>${esc(when.toLocaleDateString([],{weekday:'long',month:'short',day:'numeric'}))}</b> at <b>${esc(when.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}))}</b> with changes that were never saved:</p>
    <ul class="rechips">${names.slice(0,14).map(n=>`<li>${esc(n)}</li>`).join('')}${names.length>14?`<li>+${names.length-14} more</li>`:''}</ul>
    <p class="note">Restoring puts them back as unsaved changes, so you can look them over in Review before saving. Files that changed on disk since then are skipped.</p>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button id="recNo" class="ghost">Discard them</button><button id="recYes" class="pri">Restore changes</button></div></div>`;
  document.body.appendChild(el);el.querySelector('#recYes').onclick=()=>{el.remove();resolve(true)};el.querySelector('#recNo').onclick=()=>{el.remove();resolve(false)}})}
async function recCheck(){if(REC.checked)return;REC.checked=true;try{const R=await recLoad();
    if(R&&R.items&&R.items.length&&(!NATIVE||!S.info||R.dir===S.info.dataDir)){
      if(!NATIVE&&!R.items.some(i=>FS.has(i.p)||(i.t==='db'&&S.f[i.k]))){REC.checked=false;return}
      if(await recPrompt(R)){const r=await recApply(R);render();renderTop();
        toast(`Restored unsaved changes to ${r.done.length} file${r.done.length===1?'':'s'}.${r.skipped.length?` Skipped ${r.skipped.length} that changed on disk.`:''}${r.keep.length?` ${r.keep.length} more come back when you load ${r.keep.length===1?'that file':'those files'}.`:''}`,8000);if(r.keep.length)REC.checked=false;REC.pendingKeep=r.keep.length>0}
      else{REC.keep=null;await recStore(null)}}}catch(e){console.warn('recovery check',e)}
  REC.ready=true;recSchedule()}
window.addEventListener('beforeunload',()=>{if(REC.ready&&dirtyDocs().length){clearTimeout(REC.tmr);recFlush()}});

/* first run: game folder not found */
function renderSetup(){renderNav();$('#title').textContent='Find the game';
  W(`<div class="card prose"><h2>Where are the game files?</h2>
   <p>Bigs 2 Editor looks for <code>data/database/players.bcd</code> around where it was started. Easiest fix: move <b>Bigs2Editor.exe</b> into the game folder, e.g. <code>…\\The Bigs 2 BLUS30280\\PS3_GAME\\USRDIR</code>, and start it again.</p>
   <p>Or paste the path to the game folder (any level is fine):</p>
   <div class="row"><input id="dpath" placeholder="C:\\Users\\you\\Desktop\\rpcs3\\games\\The Bigs 2 BLUS30280" style="flex:1"><button id="dgo" class="pri">Use this folder</button></div>
   <p class="note" id="dmsg"></p><p class="note">Started from: <code>${esc(S.info?.exeDir||'')}</code></p></div>`);
  $('#dgo').onclick=async()=>{try{const info=await (await api('setdata',{method:'POST',body:JSON.stringify({Dir:$('#dpath').value})})).json();S.info=info;await loadGame();toast('Found the game files')}catch(e){$('#dmsg').innerHTML=`<span class="bad">${esc(e.message)}</span>`}}}

async function boot(){renderNav();
  if(!NATIVE){$('#foot').textContent='Browser mode';$('#brandSub').textContent='Browser mode';render();return}
  setInterval(()=>api('ping',{method:'POST'}).catch(()=>{}),15000);
  window.addEventListener('pagehide',()=>{try{navigator.sendBeacon('/api/bye?t='+TOKEN)}catch(_){}});
  try{S.info=await (await api('info')).json()}catch(e){W(`<div class="card bad">Could not reach the editor service: ${esc(e.message)}</div>`);return}
  if(!S.info.ok)return renderSetup();
  await loadGame();
  Pool.init();
  recCheck();
}
window.__dbg={get S(){return S},mvHeadX:mvHead,getP,photoArc,photoNaming,fullEntry,photoRender,pName,PH3,mvScene,archiveFor,FS};
boot();
}
