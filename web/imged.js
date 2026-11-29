/* Bigs 2 Editor: built-in image editor for textures.
   ImageEditor.open({title,w,h,px,orig,alpha,note}) -> Promise<Uint8ClampedArray|null>
   Tools: brush, eraser (alpha textures), restore-original brush, fill, eyedropper,
   text (outline + arc), place image (file or paste), adjust (HSB/contrast), recolor. */
(()=>{
const ICON={
 brush:'<path d="M4 20c3 0 5-2 5-4.5S7.5 12 6 13s-2 4-2 7Z"/><path d="m9 13 10-10 2 2-10 10"/>',
 eraser:'<path d="m7 21-4-4 11-11 7 7-7 8H7Z"/><path d="M14 21h7"/>',
 restore:'<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
 fill:'<path d="m5 12 7-7 7 7-7 7Z"/><path d="M20 15s2 2.5 2 4a2 2 0 0 1-4 0c0-1.5 2-4 2-4Z"/>',
 pick:'<path d="m14 4 6 6-9 9H5v-6Z"/><path d="m16 2 6 6"/>',
 text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
 adjust:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18Z" fill="currentColor"/>',
 recolor:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z"/>',
 hand:'<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2 7-6 7s-5-2-7-6l-1.5-3a1.5 1.5 0 0 1 2.6-1.5L8 13"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`;
const FONTS=['Arial','Arial Black','Impact','Bahnschrift','Segoe UI','Verdana','Tahoma','Trebuchet MS','Georgia','Times New Roman','Palatino Linotype','Courier New','Consolas','Franklin Gothic Medium','Rockwell','Cooper Black','Brush Script MT','Lucida Handwriting','Script MT Bold','Old English Text MT'];
const SW=['#ffffff','#000000','#0c2340','#003087','#134a8e','#c8102e','#bd3039','#e31937','#fd5a1e','#df4601','#ffb612','#ffc52f','#005c5c','#003831','#00a3e0','#27251f','#5a2d82','#8a8d8f','#c4ced4','#f4e8c1','#862633','#12284b'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const hex2rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const rgb2hex=(r,g,b)=>'#'+[r,g,b].map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}return [h,s,l]}
function hue2(p,q,t){if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p}
function hsl2rgb(h,s,l){if(!s)return [l*255,l*255,l*255];const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;return [hue2(p,q,h+1/3)*255,hue2(p,q,h)*255,hue2(p,q,h-1/3)*255]}
const recent=[];

function open(opt){return new Promise(resolve=>{
  const W=opt.w,H=opt.h,alpha=!!opt.alpha;
  const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const work=mk(W,H),wctx=work.getContext('2d',{willReadFrequently:true});
  wctx.putImageData(new ImageData(new Uint8ClampedArray(opt.px),W,H),0,0);
  const orig=mk(W,H);orig.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(opt.orig||opt.px),W,H),0,0);
  const stroke=mk(W,H),sctx=stroke.getContext('2d'),tmp=mk(W,H),tctx=tmp.getContext('2d');
  const st={tool:null,color:'#c8102e',size:Math.max(4,Math.round(W/64)),opacity:100,hard:80,tol:32,contig:true,
    zoom:1,px:0,py:0,undo:[],redo:[],float:null,changed:false,showOrig:false,adj:null,rc:null,
    text:{s:'TEXT',font:'Arial Black',size:Math.round(H/10),bold:false,italic:false,color:'#ffffff',ow:Math.round(H/160)+2,oc:'#0c2340',arc:0,ls:0}};
  const el=document.createElement('div');el.className='ie';
  const tools=[['brush','Brush (B)'],...(alpha?[['eraser','Eraser — to transparent (E)']]:[]),['restore','Restore original (R)'],['fill','Fill (G)'],['pick','Eyedropper (I)'],['text','Text (T)'],['image','Place image / paste (V)'],['recolor','Replace a colour (C)'],['adjust','Adjust hue, saturation, brightness (A)'],['hand','Pan (H or hold Space)']];
  el.innerHTML=`<div class="ietop"><h2>${esc(opt.title||'Edit texture')} <span style="font:13px var(--body);opacity:.75">${W}×${H}${alpha?' · transparency':''}</span></h2>
    <span id="ieMsg" style="font-size:13px"></span>
    <button data-a="undo" title="Undo (Ctrl+Z)">Undo</button><button data-a="redo" title="Redo (Ctrl+Y)">Redo</button>
    <button data-a="cmp" title="Hold to see the original (\\)">Hold: original</button>
    <button data-a="cancel">Cancel</button><button data-a="apply" class="pri">Apply to texture</button></div>
   <div class="tools">${tools.map(([t,l])=>`<button data-t="${t}" title="${l}">${svg(t)}</button>`).join('')}</div>
   <div class="stage" id="ieStage"><canvas id="ieCv"></canvas>
    <div class="zoom"><button data-z="out">−</button><span id="ieZ" style="min-width:44px;text-align:center">100%</span><button data-z="in">+</button><button data-z="fit">Fit</button><button data-z="1">1:1</button></div></div>
   <div class="opts" id="ieOpts"></div>`;
  document.body.appendChild(el);
  const $=s=>el.querySelector(s),stage=$('#ieStage'),cv=$('#ieCv'),ctx=cv.getContext('2d');
  const msg=t=>{$('#ieMsg').textContent=t||''};
  let pattern=null,raf=0,dpr=1;

  /* ---------- view ---------- */
  function size(){dpr=window.devicePixelRatio||1;cv.width=stage.clientWidth*dpr;cv.height=stage.clientHeight*dpr;draw()}
  function fit(){const cw=stage.clientWidth,ch=stage.clientHeight;st.zoom=Math.min((cw-40)/W,(ch-40)/H,8);st.px=(cw-W*st.zoom)/2;st.py=(ch-H*st.zoom)/2;draw()}
  function zoomAt(f,sx,sy){const z=clamp(st.zoom*f,.05,32);const ix=(sx-st.px)/st.zoom,iy=(sy-st.py)/st.zoom;st.zoom=z;st.px=sx-ix*z;st.py=sy-iy*z;draw()}
  const toImg=e=>{const r=stage.getBoundingClientRect();return {sx:e.clientX-r.left,sy:e.clientY-r.top,x:(e.clientX-r.left-st.px)/st.zoom,y:(e.clientY-r.top-st.py)/st.zoom}};
  function draw(){cancelAnimationFrame(raf);raf=requestAnimationFrame(render)}
  let cursor=null;
  function render(){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,cv.width,cv.height);
    if(!pattern){const p=mk(16,16),g=p.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,16,16);g.fillStyle='#d4d9d6';g.fillRect(0,0,8,8);g.fillRect(8,8,8,8);pattern=ctx.createPattern(p,'repeat')}
    ctx.fillStyle=alpha?pattern:'#000';ctx.fillRect(st.px,st.py,W*st.zoom,H*st.zoom);
    ctx.save();ctx.translate(st.px,st.py);ctx.scale(st.zoom,st.zoom);ctx.imageSmoothingEnabled=st.zoom<2;
    ctx.drawImage(st.showOrig?orig:work,0,0);
    const f=st.float;
    if(f&&!st.showOrig){ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.rot);ctx.scale(f.s,f.s);ctx.globalAlpha=f.op??1;ctx.imageSmoothingEnabled=true;ctx.drawImage(f.c,-f.c.width/2,-f.c.height/2);ctx.restore()}
    ctx.restore();
    ctx.strokeStyle='#0005';ctx.lineWidth=1;ctx.strokeRect(st.px-.5,st.py-.5,W*st.zoom+1,H*st.zoom+1);
    if(f&&!st.showOrig){const pts=corners(f).map(p=>[st.px+p[0]*st.zoom,st.py+p[1]*st.zoom]);
      ctx.setLineDash([6,4]);ctx.strokeStyle='#ffd84a';ctx.lineWidth=1.5;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.stroke();ctx.setLineDash([]);
      const k=knob(f);ctx.beginPath();const tm=[(pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2];ctx.moveTo(...tm);ctx.lineTo(st.px+k[0]*st.zoom,st.py+k[1]*st.zoom);ctx.stroke();
      ctx.fillStyle='#ffd84a';ctx.strokeStyle='#1b1b0f';pts.forEach(p=>{ctx.fillRect(p[0]-5,p[1]-5,10,10);ctx.strokeRect(p[0]-5,p[1]-5,10,10)});
      ctx.beginPath();ctx.arc(st.px+k[0]*st.zoom,st.py+k[1]*st.zoom,6,0,7);ctx.fill();ctx.stroke()}
    if(cursor&&['brush','eraser','restore'].includes(st.tool)){ctx.beginPath();ctx.arc(cursor.sx,cursor.sy,Math.max(1,st.size*st.zoom/2),0,7);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle='#000';ctx.lineWidth=1;ctx.stroke()}
    $('#ieZ').textContent=Math.round(st.zoom*100)+'%';
    el.querySelector('[data-a=undo]').disabled=!st.undo.length;el.querySelector('[data-a=redo]').disabled=!st.redo.length;
  }

  /* ---------- history ---------- */
  function snap(){return wctx.getImageData(0,0,W,H)}
  function push(before){st.undo.push(before||snap());if(st.undo.length>24)st.undo.shift();st.redo=[];st.changed=true;draw()}
  function undo(){if(st.float){st.float=null;draw();return}if(!st.undo.length)return;st.redo.push(snap());wctx.putImageData(st.undo.pop(),0,0);st.changed=true;draw()}
  function redo(){if(!st.redo.length)return;st.undo.push(snap());wctx.putImageData(st.redo.pop(),0,0);draw()}

  /* ---------- floating objects (text / placed image) ---------- */
  function corners(f){const w=f.c.width/2,h=f.c.height/2,c=Math.cos(f.rot)*f.s,s=Math.sin(f.rot)*f.s;return [[-w,-h],[w,-h],[w,h],[-w,h]].map(([x,y])=>[f.x+x*c-y*s,f.y+x*s+y*c])}
  function knob(f){const d=f.c.height/2*f.s+28/st.zoom;return [f.x+Math.sin(f.rot)*d,f.y-Math.cos(f.rot)*d]}
  function hitFloat(p){const f=st.float;if(!f)return null;const r=10/st.zoom,k=knob(f);if(Math.hypot(p.x-k[0],p.y-k[1])<r)return 'rot';
    if(corners(f).some(q=>Math.hypot(p.x-q[0],p.y-q[1])<r))return 'scale';
    const dx=p.x-f.x,dy=p.y-f.y,c=Math.cos(-f.rot),s=Math.sin(-f.rot),lx=(dx*c-dy*s)/f.s,ly=(dx*s+dy*c)/f.s;
    return Math.abs(lx)<=f.c.width/2&&Math.abs(ly)<=f.c.height/2?'move':null}
  function commitFloat(){const f=st.float;if(!f)return;msg('');const b=snap();wctx.save();wctx.translate(f.x,f.y);wctx.rotate(f.rot);wctx.scale(f.s,f.s);wctx.globalAlpha=f.op??1;wctx.imageSmoothingEnabled=true;wctx.imageSmoothingQuality='high';wctx.drawImage(f.c,-f.c.width/2,-f.c.height/2);wctx.restore();st.float=null;push(b);opts()}
  function textCanvas(T){
    const font=`${T.italic?'italic ':''}${T.bold?'bold ':''}${T.size}px "${T.font}"`;const m=mk(1,1).getContext('2d');m.font=font;
    const chars=[...T.s],ws=chars.map(ch=>m.measureText(ch).width+T.ls),tw=Math.max(1,ws.reduce((a,b)=>a+b,0)-T.ls),pad=T.ow+T.size*.4;
    const asc=T.size*.8,arc=T.arc*Math.PI/180;
    let c;
    if(Math.abs(arc)<.01){c=mk(Math.ceil(tw+pad*2),Math.ceil(T.size*1.3+pad*2));const g=c.getContext('2d');g.font=font;g.textBaseline='alphabetic';g.lineJoin='round';
      let x=pad;chars.forEach((ch,i)=>{if(T.ow>0){g.lineWidth=T.ow*2;g.strokeStyle=T.oc;g.strokeText(ch,x,pad+asc)}x+=ws[i]});
      x=pad;chars.forEach((ch,i)=>{g.fillStyle=T.color;g.fillText(ch,x,pad+asc);x+=ws[i]})}
    else{const R=tw/Math.abs(arc),sz=Math.ceil(2*(R+T.size+pad));c=mk(sz,sz);const g=c.getContext('2d');g.font=font;g.textAlign='center';g.lineJoin='round';
      const cx=sz/2,cy=arc>0?sz/2+R:sz/2-R;
      const sgn=arc>0?1:-1;
      for(const pass of [0,1]){let a=-tw/2;chars.forEach((ch,i)=>{const mid=a+ws[i]/2,ang=mid/R;g.save();
        g.translate(cx+Math.sin(ang)*R,cy-sgn*Math.cos(ang)*R);g.rotate(sgn*ang);
        if(pass===0&&T.ow>0){g.lineWidth=T.ow*2;g.strokeStyle=T.oc;g.strokeText(ch,0,asc/2)}if(pass===1){g.fillStyle=T.color;g.fillText(ch,0,asc/2)}g.restore();a+=ws[i]})}
      c=trim(c)}
    return c;
  }
  function trim(c){const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    if(x1<x0)return mk(1,1);const o=mk(x1-x0+3,y1-y0+3);o.getContext('2d').drawImage(c,-x0+1,-y0+1);return o}
  function newText(x,y){st.float={type:'text',c:textCanvas(st.text),x,y,s:1,rot:0,op:1};opts();draw()}
  function refreshText(){if(st.float&&st.float.type==='text'){st.float.c=textCanvas(st.text);draw()}}
  async function placeBlob(blob){try{const bmp=await createImageBitmap(blob),c=mk(bmp.width,bmp.height);c.getContext('2d').drawImage(bmp,0,0);
    if(st.float)commitFloat();const s=Math.min(1,W*.8/c.width,H*.8/c.height);st.float={type:'image',c,x:W/2,y:H/2,s,rot:0,op:1};setTool('image',true);draw();msg('Drag to move · corners to resize · knob to rotate · Enter to apply')}catch(e){msg('Could not read that image')}}

  /* ---------- painting ---------- */
  let drag=null,spaceDown=false;
  function composite(before){wctx.putImageData(before,0,0);wctx.save();wctx.globalAlpha=st.opacity/100;
    const blur=st.size*(1-st.hard/100)*.22;if(blur>.3)wctx.filter=`blur(${blur}px)`;
    if(st.tool==='brush')wctx.drawImage(stroke,0,0);
    else if(st.tool==='eraser'){wctx.globalCompositeOperation='destination-out';wctx.drawImage(stroke,0,0)}
    else if(st.tool==='restore'){tctx.clearRect(0,0,W,H);tctx.globalCompositeOperation='source-over';tctx.filter=wctx.filter;tctx.drawImage(stroke,0,0);tctx.filter='none';tctx.globalCompositeOperation='source-in';tctx.drawImage(orig,0,0);tctx.globalCompositeOperation='source-over';
      if(alpha){wctx.globalCompositeOperation='destination-out';wctx.drawImage(stroke,0,0);wctx.globalCompositeOperation='source-over'}wctx.filter='none';wctx.drawImage(tmp,0,0)}
    wctx.restore()}
  function seg(a,b){sctx.strokeStyle=st.tool==='brush'?st.color:'#000';sctx.fillStyle=sctx.strokeStyle;sctx.lineWidth=st.size;sctx.lineCap='round';sctx.lineJoin='round';
    if(a.x===b.x&&a.y===b.y){sctx.beginPath();sctx.arc(a.x,a.y,st.size/2,0,7);sctx.fill()}else{sctx.beginPath();sctx.moveTo(a.x,a.y);sctx.lineTo(b.x,b.y);sctx.stroke()}}
  function pickAt(p){const x=clamp(Math.floor(p.x),0,W-1),y=clamp(Math.floor(p.y),0,H-1),d=wctx.getImageData(x,y,1,1).data;return rgb2hex(d[0],d[1],d[2])}
  function useColor(c){st.color=c;recent.includes(c)||recent.unshift(c);recent.length>10&&recent.pop()}
  function flood(p){const x0=Math.floor(p.x),y0=Math.floor(p.y);if(x0<0||y0<0||x0>=W||y0>=H)return;const before=snap(),img=snap(),d=img.data;
    const i0=(y0*W+x0)*4,t=[d[i0],d[i0+1],d[i0+2],d[i0+3]],tol=st.tol,[r,g,b]=hex2rgb(st.color),a=st.opacity/100;
    const match=i=>Math.abs(d[i]-t[0])<=tol&&Math.abs(d[i+1]-t[1])<=tol&&Math.abs(d[i+2]-t[2])<=tol&&Math.abs(d[i+3]-t[3])<=tol;
    const done=new Uint8Array(W*H),paint=i=>{d[i]=d[i]+(r-d[i])*a;d[i+1]=d[i+1]+(g-d[i+1])*a;d[i+2]=d[i+2]+(b-d[i+2])*a;d[i+3]=Math.max(d[i+3],255*a)};
    const src=before.data;const m2=i=>Math.abs(src[i]-t[0])<=tol&&Math.abs(src[i+1]-t[1])<=tol&&Math.abs(src[i+2]-t[2])<=tol&&Math.abs(src[i+3]-t[3])<=tol;
    if(!st.contig){for(let k=0;k<W*H;k++)if(m2(k*4))paint(k*4)}
    else{const stack=[x0,y0];while(stack.length){const y=stack.pop();let x=stack.pop();while(x>=0&&!done[y*W+x]&&m2((y*W+x)*4))x--;x++;let up=false,dn=false;
      while(x<W&&!done[y*W+x]&&m2((y*W+x)*4)){done[y*W+x]=1;paint((y*W+x)*4);
        if(y>0){const k=(y-1)*W+x;if(!done[k]&&m2(k*4)){if(!up){stack.push(x,y-1);up=true}}else up=false}
        if(y<H-1){const k=(y+1)*W+x;if(!done[k]&&m2(k*4)){if(!dn){stack.push(x,y+1);dn=true}}else dn=false}x++}}}
    wctx.putImageData(img,0,0);push(before)}

  /* ---------- adjust / recolor (live preview on a snapshot) ---------- */
  function startAdj(){st.adj={base:snap(),h:0,s:0,b:0,c:0}}
  function runAdj(){const A=st.adj,src=A.base.data,out=new ImageData(W,H),d=out.data,dh=A.h/360,ds=A.s/100,db=A.b/100,cf=(259*(A.c*2.55+255))/(255*(259-A.c*2.55));
    for(let i=0;i<src.length;i+=4){let r=src[i],g=src[i+1],b=src[i+2];
      if(dh||ds){let [h,s,l]=rgb2hsl(r,g,b);h=(h+dh+1)%1;s=clamp(s*(1+ds),0,1);[r,g,b]=hsl2rgb(h,s,l)}
      if(A.c){r=cf*(r-128)+128;g=cf*(g-128)+128;b=cf*(b-128)+128}
      if(db){const k=db*255;r+=k;g+=k;b+=k}
      d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=src[i+3]}
    wctx.putImageData(out,0,0);draw()}
  function startRc(){st.rc={base:snap(),from:st.rc?.from||null,to:st.rc?.to||st.color,tol:st.rc?.tol??60}}
  function runRc(){const R=st.rc;if(!R.from){wctx.putImageData(R.base,0,0);draw();return}
    const src=R.base.data,out=new ImageData(W,H),d=out.data,f=hex2rgb(R.from),t=hex2rgb(R.to),[fh,fs,fl]=rgb2hsl(...f),[th,ts,tl]=rgb2hsl(...t),tol=R.tol;
    for(let i=0;i<src.length;i+=4){const r=src[i],g=src[i+1],b=src[i+2],dist=Math.sqrt(((r-f[0])**2)*.3+((g-f[1])**2)*.59+((b-f[2])**2)*.11)*1.2;
      d[i+3]=src[i+3];let w=dist<tol?1:dist<tol*1.6?1-(dist-tol)/(tol*.6):0;
      if(!w){d[i]=r;d[i+1]=g;d[i+2]=b;continue}
      let [h,s,l]=rgb2hsl(r,g,b);h=th;s=clamp(fs>.06?s*(ts/fs):ts,0,1);l=clamp(l+(tl-fl),0,1);
      const [nr,ng,nb]=hsl2rgb(h,s,l);d[i]=r+(nr-r)*w;d[i+1]=g+(ng-g)*w;d[i+2]=b+(nb-b)*w}
    wctx.putImageData(out,0,0);draw()}
  function leaveLive(apply){if(st.adj){if(apply)push(st.adj.base);else wctx.putImageData(st.adj.base,0,0);st.adj=null}
    if(st.rc&&st.rc.base){if(apply&&st.rc.from)push(st.rc.base);else wctx.putImageData(st.rc.base,0,0);st.rc.base=null}draw()}

  /* ---------- options panel ---------- */
  const colorRow=()=>`<label class="f"><span>Colour</span><div class="row"><input type="color" id="oColor" value="${st.color}"><input id="oHex" value="${st.color}" style="width:96px;font-family:var(--mono)"></div></label>
    <div class="swatches">${[...new Set([...recent,...SW])].slice(0,28).map(c=>`<button data-sw="${c}" title="${c}" style="background:${c}"></button>`).join('')}</div>`;
  const slider=(id,label,v,min,max,unit='')=>`<label class="f"><span>${label}: <b id="${id}v">${v}${unit}</b></span><input type="range" id="${id}" min="${min}" max="${max}" value="${v}"></label>`;
  function opts(){const o=$('#ieOpts'),t=st.tool,T=st.text;let h='';
    if(['brush','eraser','restore'].includes(t))h=`<h3>${t==='brush'?'Brush':t==='eraser'?'Eraser':'Restore original'}</h3>${t==='restore'?'<p class="note">Paints the untouched texture back in. Great for fixing mistakes in one spot.</p>':''}${t==='eraser'?'<p class="note">Makes pixels transparent.</p>':''}
      ${t==='brush'?colorRow():''}${slider('oSize','Size',st.size,1,Math.max(64,Math.round(W/4)),'px')}${slider('oOp','Opacity',st.opacity,1,100,'%')}${slider('oHard','Hardness',st.hard,0,100,'%')}
      <p class="note"><span class="kbd">[</span> <span class="kbd">]</span> change size · <span class="kbd">Alt</span>+click picks a colour</p>`;
    else if(t==='fill')h=`<h3>Fill</h3>${colorRow()}${slider('oTol','Tolerance',st.tol,0,160)}${slider('oOp','Opacity',st.opacity,1,100,'%')}<label class="row"><input type="checkbox" id="oCont" ${st.contig?'checked':''}> Only connected area</label>`;
    else if(t==='pick')h=`<h3>Eyedropper</h3><p class="note">Click the texture to pick a colour for the brush, fill and text.</p>${colorRow()}`;
    else if(t==='text')h=`<h3>Text</h3><p class="note">Click the texture to place text, then drag, resize with the corners and rotate with the knob. <span class="kbd">Enter</span> applies.</p>
      <label class="f"><span>Text</span><input id="tS" value="${esc(T.s)}"></label>
      <label class="f"><span>Font</span><select id="tF">${FONTS.map(f=>`<option ${f===T.font?'selected':''} style="font-family:'${f}'">${f}</option>`).join('')}</select></label>
      <div class="row"><label class="row"><input type="checkbox" id="tB" ${T.bold?'checked':''}> Bold</label><label class="row"><input type="checkbox" id="tI" ${T.italic?'checked':''}> Italic</label></div>
      ${slider('tZ','Size',T.size,8,Math.round(H/2),'px')}
      <label class="f"><span>Fill colour</span><input type="color" id="tC" value="${T.color}"></label>
      <label class="f"><span>Outline colour</span><input type="color" id="tOC" value="${T.oc}"></label>
      ${slider('tOW','Outline width',T.ow,0,40,'px')}${slider('tA','Arc (bend for jersey script)',T.arc,-180,180,'°')}${slider('tL','Letter spacing',T.ls,-20,60,'px')}
      <div class="row">${st.float?'<button id="tApply" class="pri">Apply text</button><button id="tDrop">Remove</button>':'<button id="tNew">Add text in the middle</button>'}</div>`;
    else if(t==='image')h=`<h3>Place image</h3><p class="note">Bring in a logo, photo or patch. Paste with <span class="kbd">Ctrl</span>+<span class="kbd">V</span> or choose a file. Drag, resize, rotate, then apply.</p>
      <div class="row"><button id="iFile" class="pri">Choose image…</button></div>
      ${st.float?`${slider('iOp','Opacity',Math.round((st.float.op??1)*100),5,100,'%')}<div class="row"><button id="iFit">Stretch to fill</button><button id="iCenter">Centre</button><button id="iFlip">Flip</button></div><div class="row"><button id="iApply" class="pri">Apply image</button><button id="iDrop">Remove</button></div>`:''}`;
    else if(t==='adjust'){const A=st.adj||{h:0,s:0,b:0,c:0};h=`<h3>Adjust whole texture</h3>${slider('aH','Hue',A.h,-180,180,'°')}${slider('aS','Saturation',A.s,-100,100,'%')}${slider('aB','Brightness',A.b,-100,100)}${slider('aC','Contrast',A.c,-100,100)}
      <div class="row"><button id="aApply" class="pri">Apply</button><button id="aReset">Reset</button></div>`}
    else if(t==='recolor'){const R=st.rc||{};h=`<h3>Replace a colour</h3><p class="note">Click the texture on the colour to change (e.g. a team’s red), pick the new colour, and the shading is kept. Good for re-colouring uniforms.</p>
      <label class="f"><span>From (click the texture)</span><div class="row"><span style="display:inline-block;width:36px;height:30px;border-radius:6px;border:1px solid var(--line);background:${R.from||'transparent'}"></span><code>${R.from||'not picked'}</code></div></label>
      <label class="f"><span>To</span><input type="color" id="rTo" value="${R.to||st.color}"></label>${slider('rTol','Tolerance',R.tol??60,5,200)}
      <div class="row"><button id="rApply" class="pri" ${R.from?'':'disabled'}>Apply</button><button id="rReset">Reset</button></div>`}
    else if(t==='hand')h=`<h3>Pan &amp; zoom</h3><p class="note">Drag to move around. Mouse wheel zooms at the pointer. Hold <span class="kbd">Space</span> with any tool to pan. <span class="kbd">0</span> fits, <span class="kbd">1</span> is 1:1.</p>`;
    if(opt.note)h+=`<p class="note">${esc(opt.note)}</p>`;
    o.innerHTML=h;
    const on=(id,ev,fn)=>{const x=o.querySelector('#'+id);if(x)x[ev]=fn};
    const sl=(id,fn,unit='')=>on(id,'oninput',e=>{const v=+e.target.value;o.querySelector('#'+id+'v').textContent=v+unit;fn(v)});
    on('oColor','oninput',e=>{useColor(e.target.value);o.querySelector('#oHex').value=e.target.value});
    on('oHex','onchange',e=>{if(/^#[0-9a-f]{6}$/i.test(e.target.value)){useColor(e.target.value.toLowerCase());opts()}});
    o.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{useColor(b.dataset.sw);if(st.tool==='text'){st.text.color=b.dataset.sw;refreshText()}opts()});
    sl('oSize',v=>{st.size=v;draw()},'px');sl('oOp',v=>st.opacity=v,'%');sl('oHard',v=>st.hard=v,'%');sl('oTol',v=>st.tol=v);on('oCont','onchange',e=>st.contig=e.target.checked);
    on('tS','oninput',e=>{T.s=e.target.value||' ';refreshText()});on('tF','onchange',e=>{T.font=e.target.value;refreshText()});
    on('tB','onchange',e=>{T.bold=e.target.checked;refreshText()});on('tI','onchange',e=>{T.italic=e.target.checked;refreshText()});
    sl('tZ',v=>{T.size=v;refreshText()},'px');on('tC','oninput',e=>{T.color=e.target.value;refreshText()});on('tOC','oninput',e=>{T.oc=e.target.value;refreshText()});
    sl('tOW',v=>{T.ow=v;refreshText()},'px');sl('tA',v=>{T.arc=v;refreshText()},'°');sl('tL',v=>{T.ls=v;refreshText()},'px');
    on('tApply','onclick',commitFloat);on('tDrop','onclick',()=>{st.float=null;opts();draw()});on('tNew','onclick',()=>newText(W/2,H/2));
    on('iFile','onclick',()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>i.files[0]&&placeBlob(i.files[0]);i.click()});
    sl('iOp',v=>{if(st.float){st.float.op=v/100;draw()}},'%');
    on('iFit','onclick',()=>{const f=st.float;if(!f)return;const c=mk(W,H);c.getContext('2d').drawImage(f.c,0,0,W,H);f.c=c;f.x=W/2;f.y=H/2;f.s=1;f.rot=0;draw()});
    on('iCenter','onclick',()=>{if(st.float){st.float.x=W/2;st.float.y=H/2;draw()}});
    on('iFlip','onclick',()=>{const f=st.float;if(!f)return;const c=mk(f.c.width,f.c.height),g=c.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(f.c,0,0);f.c=c;draw()});
    on('iApply','onclick',commitFloat);on('iDrop','onclick',()=>{st.float=null;opts();draw()});
    if(t==='adjust'){if(!st.adj)startAdj();const A=st.adj;sl('aH',v=>{A.h=v;runAdj()},'°');sl('aS',v=>{A.s=v;runAdj()},'%');sl('aB',v=>{A.b=v;runAdj()});sl('aC',v=>{A.c=v;runAdj()});
      on('aApply','onclick',()=>{leaveLive(true);startAdj();opts()});on('aReset','onclick',()=>{leaveLive(false);startAdj();opts()})}
    if(t==='recolor'){if(!st.rc||!st.rc.base)startRc();const R=st.rc;on('rTo','oninput',e=>{R.to=e.target.value;runRc()});sl('rTol',v=>{R.tol=v;runRc()});
      on('rApply','onclick',()=>{leaveLive(true);startRc();st.rc.from=null;opts()});on('rReset','onclick',()=>{leaveLive(false);st.rc=null;startRc();opts()})}
  }
  function setTool(t,keepFloat){if(t===st.tool&&t!=='image')return;if(!keepFloat)msg('');
    if(st.adj||(st.rc&&st.rc.base))leaveLive(false);
    if(st.float&&!keepFloat&&!((t==='text'&&st.float.type==='text')||(t==='image'&&st.float.type==='image')))commitFloat();
    st.tool=t;el.querySelectorAll('.tools button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
    stage.style.cursor=t==='hand'?'grab':t==='pick'?'copy':t==='text'?'text':'crosshair';opts();draw()}

  /* ---------- pointer ---------- */
  stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);const p=toImg(e);cursor=p;
    if(e.button===1||spaceDown||st.tool==='hand'){drag={kind:'pan',sx:p.sx,sy:p.sy,px:st.px,py:st.py};stage.style.cursor='grabbing';return}
    if(e.button!==0)return;
    if(st.float){const hit=hitFloat(p);if(hit){const f=st.float;drag={kind:hit,p0:p,x:f.x,y:f.y,s:f.s,rot:f.rot,d0:Math.hypot(p.x-f.x,p.y-f.y)};return}
      if(st.tool==='text'||st.tool==='image'){commitFloat();if(st.tool==='image')return}}
    const t=st.tool;
    if(e.altKey&&['brush','fill','text'].includes(t)){useColor(pickAt(p));opts();return}
    if(t==='pick'){useColor(pickAt(p));opts();return}
    if(t==='fill'){flood(p);return}
    if(t==='text'){newText(p.x,p.y);return}
    if(t==='recolor'){if(!st.rc||!st.rc.base)startRc();st.rc.from=pickAt({x:p.x,y:p.y});if(!st.rc.to)st.rc.to=st.color;runRc();opts();return}
    if(['brush','eraser','restore'].includes(t)){const before=snap();sctx.clearRect(0,0,W,H);seg(p,p);composite(before);drag={kind:'paint',before,last:p};draw()}
  });
  stage.addEventListener('pointermove',e=>{const p=toImg(e);cursor=p;
    if(!drag){if(st.float){const h=hitFloat(p);stage.style.cursor=h==='move'?'move':h==='scale'?'nwse-resize':h==='rot'?'alias':st.tool==='text'?'text':'crosshair'}draw();return}
    const f=st.float;
    if(drag.kind==='pan'){st.px=drag.px+p.sx-drag.sx;st.py=drag.py+p.sy-drag.sy}
    else if(drag.kind==='paint'){seg(drag.last,p);drag.last=p;composite(drag.before)}
    else if(drag.kind==='move'){f.x=drag.x+p.x-drag.p0.x;f.y=drag.y+p.y-drag.p0.y}
    else if(drag.kind==='scale'){f.s=Math.max(.02,drag.s*Math.hypot(p.x-f.x,p.y-f.y)/Math.max(1,drag.d0))}
    else if(drag.kind==='rot'){let r=Math.atan2(p.y-f.y,p.x-f.x)+Math.PI/2;if(e.shiftKey)r=Math.round(r/(Math.PI/12))*(Math.PI/12);f.rot=r}
    draw()});
  const up=()=>{if(drag&&drag.kind==='paint')push(drag.before);if(drag&&drag.kind==='pan')stage.style.cursor=st.tool==='hand'?'grab':'crosshair';drag=null;draw()};
  stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
  stage.addEventListener('pointerleave',()=>{cursor=null;draw()});
  stage.addEventListener('wheel',e=>{e.preventDefault();const p=toImg(e);zoomAt(e.deltaY<0?1.15:1/1.15,p.sx,p.sy)},{passive:false});

  /* ---------- keys, buttons ---------- */
  const keymap={b:'brush',e:'eraser',r:'restore',g:'fill',i:'pick',t:'text',v:'image',c:'recolor',a:'adjust',h:'hand'};
  function typing(){const a=document.activeElement;return a&&(a.tagName==='TEXTAREA'||a.tagName==='SELECT'||(a.tagName==='INPUT'&&/^(text|number|search|)$/.test(a.type)))}
  function onKey(e){if(typing()){if(e.key==='Enter'&&st.float){commitFloat();document.activeElement.blur()}else if(e.key==='Escape')document.activeElement.blur();return}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();return}
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key===' '){spaceDown=true;stage.style.cursor='grab';e.preventDefault();return}
    if(e.key==='Enter'&&st.float){commitFloat();return}
    if(e.key==='Escape'){if(st.float){st.float=null;opts();draw()}return}
    if(e.key==='\\'){st.showOrig=true;draw();return}
    if(e.key==='['){st.size=Math.max(1,Math.round(st.size/1.2));opts();draw();return}
    if(e.key===']'){st.size=Math.min(1024,Math.round(st.size*1.2)+1);opts();draw();return}
    if(e.key==='0'){fit();return}if(e.key==='1'){const r=stage.getBoundingClientRect();zoomAt(1/st.zoom,r.width/2,r.height/2);return}
    if(e.key==='+'||e.key==='='){const r=stage.getBoundingClientRect();zoomAt(1.25,r.width/2,r.height/2);return}
    if(e.key==='-'){const r=stage.getBoundingClientRect();zoomAt(.8,r.width/2,r.height/2);return}
    const t=keymap[e.key.toLowerCase()];if(t&&(t!=='eraser'||alpha))setTool(t)}
  function onKeyUp(e){if(e.key===' '){spaceDown=false;stage.style.cursor='crosshair'}if(e.key==='\\'){st.showOrig=false;draw()}}
  function onPaste(e){const it=[...(e.clipboardData?.items||[])].find(i=>i.type.startsWith('image/'));if(it){e.preventDefault();placeBlob(it.getAsFile())}}
  window.addEventListener('keydown',onKey);window.addEventListener('keyup',onKeyUp);window.addEventListener('paste',onPaste);
  const ro=new ResizeObserver(size);ro.observe(stage);
  el.querySelectorAll('.tools button').forEach(b=>b.onclick=()=>setTool(b.dataset.t));
  el.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const r=stage.getBoundingClientRect(),z=b.dataset.z;if(z==='fit')fit();else if(z==='1')zoomAt(1/st.zoom,r.width/2,r.height/2);else zoomAt(z==='in'?1.25:.8,r.width/2,r.height/2)});
  const cmp=el.querySelector('[data-a=cmp]');cmp.onpointerdown=()=>{st.showOrig=true;draw()};cmp.onpointerup=cmp.onpointerleave=()=>{st.showOrig=false;draw()};
  el.querySelector('[data-a=undo]').onclick=undo;el.querySelector('[data-a=redo]').onclick=redo;
  function close(result){window.removeEventListener('keydown',onKey);window.removeEventListener('keyup',onKeyUp);window.removeEventListener('paste',onPaste);ro.disconnect();el.remove();resolve(result)}
  el.querySelector('[data-a=apply]').onclick=()=>{if(st.float)commitFloat();if(st.adj||(st.rc&&st.rc.base))leaveLive(true);close(st.changed?wctx.getImageData(0,0,W,H).data:null)};
  el.querySelector('[data-a=cancel]').onclick=()=>{const dirty=st.changed||st.float;if(!dirty)return close(null);
    msg('');const m=$('#ieMsg');m.innerHTML='Discard your edits? <button id="ieYes" class="danger" style="min-height:28px">Discard</button> <button id="ieNo" style="min-height:28px">Keep editing</button>';
    m.querySelector('#ieYes').onclick=()=>close(null);m.querySelector('#ieNo').onclick=()=>msg('')};
  setTool('brush');requestAnimationFrame(()=>{size();fit()});
  if(opt.startTool)setTool(opt.startTool);
})}
window.ImageEditor={open};
})();
