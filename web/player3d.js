/* Player3D: WebGL viewer for a set of textured meshes (player body, head, gear).
   const v=Player3D.create(canvas); v.set(meshes,{keepView}); v.dispose()
   mesh: {key, pos:Float32Array, nrm, uv, idx:Uint16Array, tex:{px,w,h,id}|null, color:[r,g,b], tint:[r,g,b]|null, alpha:bool, eye:bool} */
(function(){
'use strict';
const VS=`attribute vec3 aP;attribute vec3 aN;attribute vec2 aT;attribute vec2 aT2;uniform mat4 uM,uV,uPr;uniform float uPush;varying vec3 vN,vW;varying vec2 vT,vT2;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vT=aT;vT2=aT2;vec4 e=uV*w;e.xyz-=normalize(e.xyz)*uPush;gl_Position=uPr*e;}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vN,vW;varying vec2 vT,vT2;uniform sampler2D uTex,uTex2;uniform int uUseTex,uUseTex2,uMode,uLM;uniform vec3 uCol,uTint,uEye;uniform float uLit,uAlphaCut;
void main(){vec3 n=normalize(vN),v=normalize(uEye-vW);
 if(uMode==2){gl_FragColor=vec4(0.,0.,0.,.28*(1.-smoothstep(.0,1.,length(vT))));return;}
 vec4 t=uUseTex==1?texture2D(uTex,vT):vec4(1.);if(t.a<uAlphaCut)discard;if(uMode==3){gl_FragColor=vec4(uCol,1.);return;}if(uMode==4){float U=floor(clamp(vT.x,0.,1.)*4095.+.5),V=floor(clamp(vT.y,0.,1.)*4095.+.5);gl_FragColor=vec4(floor(U/16.)/255.,floor(V/16.)/255.,(mod(U,16.)*16.+mod(V,16.))/255.,1.);return;}vec3 c=t.rgb*uCol*uTint;
 if(uLM==1){if(uUseTex2==1)c*=texture2D(uTex2,vT2).rgb*1.9;gl_FragColor=vec4(c,uMode==1?t.a:1.);return;}
 if(uUseTex2==1&&vT2.x>=0.&&vT2.x<=1.&&vT2.y>=0.&&vT2.y<=1.){vec4 o=texture2D(uTex2,vT2);c=mix(c,o.rgb,o.a);}
 vec3 L1=normalize(vec3(.45,.75,.9)),L2=normalize(vec3(-.8,.25,-.4));
 float d=max(dot(n,L1),0.)*.78+max(dot(n,L2),0.)*.3,rim=pow(1.-max(dot(n,v),0.),3.)*.12,s=pow(max(dot(reflect(-L1,n),v),0.),20.)*.10;
 gl_FragColor=vec4(mix(c,c*(.34+.8*d)+s+rim,uLit),uMode==1?t.a:1.);}`;
function mat(){const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m}
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function rotY(t){const m=mat(),c=Math.cos(t),s=Math.sin(t);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m}
function rotX(t){const m=mat(),c=Math.cos(t),s=Math.sin(t);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m}
function lookAt(e,f,up){const n=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l]},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  f=n(f);const s=n(cr(f,up)),u=cr(s,f),m=mat();m[0]=s[0];m[4]=s[1];m[8]=s[2];m[1]=u[0];m[5]=u[1];m[9]=u[2];m[2]=-f[0];m[6]=-f[1];m[10]=-f[2];m[12]=-dt(s,e);m[13]=-dt(u,e);m[14]=dt(f,e);return m}
function tr(x,y,z){const m=mat();m[12]=x;m[13]=y;m[14]=z;return m}
function persp(f,a,n,fa){const t=1/Math.tan(f/2),m=new Float32Array(16);m[0]=t/a;m[5]=t;m[10]=(fa+n)/(n-fa);m[11]=-1;m[14]=2*fa*n/(n-fa);return m}
function create(cv){
  const gl=cv.getContext('webgl',{antialias:true,preserveDrawingBuffer:true,alpha:false});
  if(!gl)return {set(){},update(){},dispose(){},ok:false,png(){},shot(){return ''}};
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  const A={p:gl.getAttribLocation(pr,'aP'),n:gl.getAttribLocation(pr,'aN'),t:gl.getAttribLocation(pr,'aT'),t2:gl.getAttribLocation(pr,'aT2')},U=n=>gl.getUniformLocation(pr,n);
  const st={yaw:.35,pitch:-.06,dist:1,spin:false,lit:1,bg:[.93,.94,.92],meshes:[],center:[0,6,0],size:12,raf:0,drag:null,last:0,dirty:true,texCache:new Map()};
  const buf=(t,d,dyn)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);return b};
  function texOf(t){if(!t)return null;const id=t.id||t;if(st.texCache.has(id))return st.texCache.get(id);const g=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,g);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,t.w,t.h,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(t.px.buffer,t.px.byteOffset,t.px.byteLength));
    const pot=!t.clamp&&!(t.w&(t.w-1))&&!(t.h&(t.h-1));if(pot){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT)}
    else{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
    st.texCache.set(id,g);return g}
  const shadow={p:buf(gl.ARRAY_BUFFER,new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1])),n:buf(gl.ARRAY_BUFFER,new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0])),t:buf(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,1])),i:buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3])),c:6};
  function bindG(g){gl.bindBuffer(gl.ARRAY_BUFFER,g.p);gl.enableVertexAttribArray(A.p);gl.vertexAttribPointer(A.p,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,g.n);gl.enableVertexAttribArray(A.n);gl.vertexAttribPointer(A.n,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,g.t);gl.enableVertexAttribArray(A.t);gl.vertexAttribPointer(A.t,2,gl.FLOAT,false,0,0);
    if(A.t2>=0){gl.bindBuffer(gl.ARRAY_BUFFER,g.t2||g.t);gl.enableVertexAttribArray(A.t2);gl.vertexAttribPointer(A.t2,2,gl.FLOAT,false,0,0)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.i)}
  function set(list,opt){for(const m of st.meshes)if(m.g){for(const k of ['p','n','t','t2','i'])if(m.g[k])gl.deleteBuffer(m.g[k])}
    const used=new Set();st.meshes=list.map(m=>{if(m.tex)used.add(m.tex.id||m.tex);if(m.tex2)used.add(m.tex2.id||m.tex2);return Object.assign({},m,{g:{p:buf(gl.ARRAY_BUFFER,m.pos,!!m.sk),n:buf(gl.ARRAY_BUFFER,m.nrm,!!m.sk),t:buf(gl.ARRAY_BUFFER,m.uv),t2:m.uv2?buf(gl.ARRAY_BUFFER,m.uv2):null,i:buf(gl.ELEMENT_ARRAY_BUFFER,m.idx),c:m.idx.length}})});
    for(const [k,g] of st.texCache)if(!used.has(k)){gl.deleteTexture(g);st.texCache.delete(k)}
    if(!opt||!opt.keepView){let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const m of list)for(let i=0;i<m.pos.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],m.pos[i+k]);mx[k]=Math.max(mx[k],m.pos[i+k])}
      if(mn[0]<1e9){st.center=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2];st.size=Math.max(mx[1]-mn[1],mx[0]-mn[0]);st.floor=mn[1]}}
    st.dirty=true}
  function draw(pick){const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.max(1,Math.round(cv.clientWidth*dpr)),h=Math.max(1,Math.round(cv.clientHeight*dpr));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);gl.clearColor(st.bg[0],st.bg[1],st.bg[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
    const zf=Math.max(0,Math.min(1,(1-st.dist)/.7)),zoomTo=st.focus||[st.center[0],st.center[1]+zf*st.size*.3,st.center[2]];let M,V,camD,pr;
    if(st.cam){const c=st.cam;M=lookAt(c.eye,c.fwd,c.up||[0,1,0]);V=mat();camD=0;pr=persp(c.fov,w/h,c.near||.5,c.far||6000)}
    else{M=mul(rotX(st.pitch),mul(rotY(st.yaw),tr(-zoomTo[0],-zoomTo[1],-zoomTo[2])));camD=st.size*1.8*st.dist;V=tr(0,0,-camD);pr=persp(st.fov||.62,w/h,st.near||Math.max(.05,st.size*.004),st.far||Math.max(500,st.size*30))}
    if(pick){gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
    gl.uniformMatrix4fv(U('uM'),false,M);gl.uniformMatrix4fv(U('uV'),false,V);gl.uniformMatrix4fv(U('uPr'),false,pr);
    gl.uniform3f(U('uEye'),0,0,camD);gl.uniform1f(U('uLit'),st.lit);gl.uniform1i(U('uTex'),0);gl.uniform1i(U('uTex2'),1);gl.uniform1i(U('uUseTex2'),0);gl.activeTexture(gl.TEXTURE0);
    // floor shadow
    if(st.floor!=null&&!st.noFloor&&!pick){const S=mul(M,mul(tr(st.center[0],st.floor+.01,st.center[2]),(()=>{const m=mat();m[0]=st.size*.18;m[10]=st.size*.12;return m})()));
      gl.uniformMatrix4fv(U('uM'),false,S);gl.uniform1i(U('uMode'),2);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);bindG(shadow);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniformMatrix4fv(U('uM'),false,M)}
    if(pick){gl.uniform1f(U('uPush'),0);gl.disable(gl.BLEND);gl.disable(gl.POLYGON_OFFSET_FILL);gl.uniform1i(U('uLM'),0);gl.uniform1i(U('uUseTex2'),0);gl.uniform1i(U('uMode'),pick==='uv'?4:3);gl.uniform3f(U('uTint'),1,1,1);
      st.meshes.forEach((m,i)=>{if(m.hidden||m.alpha||m.noPick||(pick==='uv'&&!m.uvpass))return;const t=texOf(m.tex);gl.uniform1i(U('uUseTex'),t?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t||null);const k=i+1;
        gl.uniform3f(U('uCol'),(k&255)/255,((k>>8)&255)/255,((k>>16)&255)/255);gl.uniform1f(U('uAlphaCut'),m.cut||0);bindG(m.g);gl.drawElements(gl.TRIANGLES,m.g.c,gl.UNSIGNED_SHORT,0)});return}
    const pass=(alpha)=>{for(const m of st.meshes){if(!!m.alpha!==alpha||m.hidden)continue;const t=texOf(m.tex);
      const t2=texOf(m.tex2);gl.uniform1i(U('uUseTex'),t?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t||null);gl.uniform1i(U('uUseTex2'),t2?1:0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t2||null);gl.activeTexture(gl.TEXTURE0);
      if(m.decal||m.mul){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-4)}else gl.disable(gl.POLYGON_OFFSET_FILL);if(alpha){if(m.mul)gl.blendFunc(gl.DST_COLOR,gl.ZERO);else gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}const c=m.color||[1,1,1],ti=m.tint||[1,1,1];gl.uniform3f(U('uCol'),c[0],c[1],c[2]);gl.uniform3f(U('uTint'),ti[0],ti[1],ti[2]);
      gl.uniform1f(U('uPush'),m.push||0);gl.uniform1i(U('uLM'),m.lm?1:0);gl.uniform1f(U('uLit'),m.flat?0:st.lit);gl.uniform1i(U('uMode'),alpha?1:0);gl.uniform1f(U('uAlphaCut'),alpha?.02:(m.cut||0.0));bindG(m.g);gl.drawElements(gl.TRIANGLES,m.g.c,gl.UNSIGNED_SHORT,0)}};
    pass(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);pass(true);gl.depthMask(true);gl.disable(gl.BLEND)}
  const loop=t=>{const dt=Math.min(.1,(t-(st.last||t))/1000);st.last=t;if(st.spin&&!st.drag){st.yaw+=dt*.6;st.dirty=true}if(st.dirty&&cv.isConnected){st.dirty=false;draw()}st.raf=requestAnimationFrame(loop)};st.raf=requestAnimationFrame(loop);
  /* 2.2: texture coordinates under every pixel (meshes flagged uvpass only); data is bottom-up RGBA */
  function uvShot(){draw('uv');const w=cv.width,h=cv.height,px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);draw();
    return {w,h,at(x,y){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=w||y>=h)return null;const i=((h-1-y)*w+x)*4,r=px[i],g=px[i+1],b=px[i+2];if(!r&&!g&&!b)return null;return [((r<<4)|(b>>4))/4095,((g<<4)|(b&15))/4095]}}}
  function pickAt(cx,cy){const r=cv.getBoundingClientRect(),dpr=cv.width/Math.max(1,r.width);draw(true);const px=new Uint8Array(4);gl.readPixels(Math.round((cx-r.left)*dpr),Math.round(cv.height-(cy-r.top)*dpr),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);draw();
    const k=px[0]|(px[1]<<8)|(px[2]<<16);return k?st.meshes[k-1]||null:null}
  cv.addEventListener('pointerdown',e=>{st.drag={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,yaw:st.yaw,pitch:st.pitch,moved:0};cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{const d=st.drag;if(!d)return;d.moved=Math.max(d.moved,Math.hypot(e.clientX-d.x,e.clientY-d.y));
    if(st.cam){if(st.onCamDrag&&d.moved>3)st.onCamDrag(e.clientX-d.lx,e.clientY-d.ly,e);d.lx=e.clientX;d.ly=e.clientY;return}
    st.yaw=d.yaw+(e.clientX-d.x)*.01;st.pitch=Math.max(-1.3,Math.min(1.3,d.pitch+(e.clientY-d.y)*.01));st.dirty=true});
  const up=e=>{const d=st.drag;st.drag=null;if(!d)return;if(d.moved<=3&&st.onPick&&e.type==='pointerup')st.onPick(pickAt(e.clientX,e.clientY),e);else if(d.moved>3&&st.cam&&st.onCamDragEnd)st.onCamDragEnd()};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();if(st.cam){if(st.onCamWheel)st.onCamWheel(e.deltaY>0?1:-1);return}st.dist=Math.max(.15,Math.min(3,st.dist*(e.deltaY>0?1.1:1/1.1)));st.dirty=true},{passive:false});
  cv.addEventListener('dblclick',()=>{if(st.onReset){st.onReset();st.dirty=true;return}st.yaw=.35;st.pitch=-.06;st.dist=1;st.focus=null;st.dirty=true});
  new ResizeObserver(()=>{st.dirty=true}).observe(cv);
  function update(){for(const m of st.meshes){if(!m.sk||!m.g)continue;gl.bindBuffer(gl.ARRAY_BUFFER,m.g.p);gl.bufferSubData(gl.ARRAY_BUFFER,0,m.pos);gl.bindBuffer(gl.ARRAY_BUFFER,m.g.n);gl.bufferSubData(gl.ARRAY_BUFFER,0,m.nrm)}st.dirty=true}
  return {ok:true,set,update,st,pick:pickAt,uvShot,refresh(){st.dirty=true},shot(){draw();return cv.toDataURL('image/png')},
    view(o){Object.assign(st,o);st.dirty=true},
    png(name){draw();cv.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)})},
    dispose(){cancelAnimationFrame(st.raf)}}}
window.Player3D={create};
})();
