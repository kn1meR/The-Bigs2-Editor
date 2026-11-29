/* Face3D: WebGL preview of a player's head model with its face texture.
   Face3D.open({title, mesh, tex:{px,w,h}, onEdit}) -> shows a modal viewer.  mesh comes from parseHeadMesh(). */
(function(){
'use strict';
const VS=`attribute vec3 aP;attribute vec2 aT;attribute vec3 aN;uniform mat4 uM,uV,uPr;varying vec2 vT;varying vec3 vN,vW;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vT=aT;gl_Position=uPr*uV*w;}`;
const FS=`precision mediump float;varying vec2 vT;varying vec3 vN,vW;uniform sampler2D uTex;uniform int uMode;uniform vec3 uEye;uniform float uLit;uniform vec3 uIris;
void main(){vec3 n=normalize(vN),v=normalize(uEye-vW);
 if(uMode==1){float r=length(vT);vec3 c=r<.22?vec3(.03):r<.5?uIris*(1.-.5*r):vec3(.92,.9,.86)*(1.-.35*r*r);
   float sp=pow(max(dot(reflect(-normalize(vec3(.4,.6,1.)),vec3(0,0,1)),v),0.),40.);gl_FragColor=vec4(c+sp*.5,1.);return;}
 vec3 c=texture2D(uTex,vT).rgb;
 if(dot(n,v)<-.05){gl_FragColor=vec4(c*.08,1.);return;}
 vec3 L1=normalize(vec3(.5,.55,.9)),L2=normalize(vec3(-.7,.2,.4));
 float d=max(dot(n,L1),0.)*.75+max(dot(n,L2),0.)*.25,rim=pow(1.-max(dot(n,v),0.),3.)*.15;
 float s=pow(max(dot(reflect(-L1,n),v),0.),24.)*.12;
 vec3 lit=c*(.32+.78*d)+s+rim;gl_FragColor=vec4(mix(c,lit,uLit),1.);}`;
let ui=null;
function mat(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])}
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function rotY(t){const m=mat(),c=Math.cos(t),s=Math.sin(t);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m}
function rotX(t){const m=mat(),c=Math.cos(t),s=Math.sin(t);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m}
function trans(x,y,z){const m=mat();m[12]=x;m[13]=y;m[14]=z;return m}
function persp(f,a,n,fa){const t=1/Math.tan(f/2),m=new Float32Array(16);m[0]=t/a;m[5]=t;m[10]=(fa+n)/(n-fa);m[11]=-1;m[14]=2*fa*n/(n-fa);return m}
function sh(gl,t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function buf(gl,t,d){const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b}

function open(o){
  close();
  const wrap=document.createElement('div');wrap.className='f3d';
  wrap.innerHTML=`<div class="f3d-box"><div class="f3d-top"><b>${esc(o.title||'3D preview')}</b><span style="flex:1"></span>
    <label class="tag"><input type="checkbox" id="f3spin" checked> spin</label><label class="tag"><input type="checkbox" id="f3lit" checked> lighting</label>
    <select id="f3iris" title="Eye colour (preview only)"><option value="0.32,0.2,0.1">brown eyes</option><option value="0.12,0.07,0.04">dark eyes</option><option value="0.25,0.42,0.6">blue eyes</option><option value="0.3,0.4,0.22">green eyes</option></select>
    <select id="f3bg"><option value="#14251c">pitch green</option><option value="#202020">dark</option><option value="#8a9296">grey</option><option value="#e8e6df">light</option></select>
    ${o.onEdit?'<button id="f3edit">Edit face</button>':''}<button id="f3png" class="ghost">Save PNG</button><button id="f3x" class="pri">Close</button></div>
    <canvas id="f3cv"></canvas><div class="f3d-note tag"><b>Drag</b> to turn · <b>scroll</b> to zoom · <b>double-click</b> to reset. Preview of the head model with the current face texture${o.edited?' (including unsaved edits)':''}. Eyes, eyelashes, cap and hair accessories are separate shared models in the game, so they are approximated or left out here.</div></div>`;
  document.body.appendChild(wrap);
  const cv=wrap.querySelector('#f3cv'),gl=cv.getContext('webgl',{antialias:true,preserveDrawingBuffer:true});
  if(!gl){wrap.querySelector('.f3d-note').textContent='WebGL is not available in this window, so the 3D preview cannot be shown.';}
  const st={yaw:0,pitch:-.05,dist:2.9,spin:true,lit:1,iris:[.32,.2,.1],bg:[.078,.145,.11],raf:0,drag:null,last:performance.now()};
  ui={wrap,stop:()=>cancelAnimationFrame(st.raf)};
  const m=o.mesh;let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<m.pos.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],m.pos[i+k]);mx[k]=Math.max(mx[k],m.pos[i+k])}
  const ctr=[(mn[0]+mx[0])/2,mn[1]+(mx[1]-mn[1])*.56,(mn[2]+mx[2])/2],size=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]);
  let draw=()=>{};
  if(gl){
    const pr=gl.createProgram();gl.attachShader(pr,sh(gl,gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl,gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
    const A=n=>gl.getAttribLocation(pr,n),U=n=>gl.getUniformLocation(pr,n);
    const head={p:buf(gl,gl.ARRAY_BUFFER,m.pos),t:buf(gl,gl.ARRAY_BUFFER,m.uv),n:buf(gl,gl.ARRAY_BUFFER,m.nrm),i:buf(gl,gl.ELEMENT_ARRAY_BUFFER,m.tris),c:m.tris.length};
    let eyes=null;if(m.eyes){const en=new Float32Array(m.eyes.pos.length);for(let i=2;i<en.length;i+=3)en[i]=1;eyes={p:buf(gl,gl.ARRAY_BUFFER,m.eyes.pos),t:buf(gl,gl.ARRAY_BUFFER,m.eyes.rc),n:buf(gl,gl.ARRAY_BUFFER,en),i:buf(gl,gl.ELEMENT_ARRAY_BUFFER,m.eyes.tris),c:m.eyes.tris.length}}
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    const setTex=t=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,t.w,t.h,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(t.px.buffer,t.px.byteOffset,t.px.byteLength));
      const pot=(t.w&(t.w-1))===0&&(t.h&(t.h-1))===0;if(pot){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)};
    setTex(o.tex);ui.setTex=setTex;
    const bind=g=>{gl.bindBuffer(gl.ARRAY_BUFFER,g.p);gl.enableVertexAttribArray(A('aP'));gl.vertexAttribPointer(A('aP'),3,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,g.t);gl.enableVertexAttribArray(A('aT'));gl.vertexAttribPointer(A('aT'),2,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,g.n);gl.enableVertexAttribArray(A('aN'));gl.vertexAttribPointer(A('aN'),3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.i)};
    draw=()=>{const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
      gl.viewport(0,0,w,h);gl.clearColor(st.bg[0],st.bg[1],st.bg[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
      const M=mul(rotX(st.pitch),mul(rotY(st.yaw),trans(-ctr[0],-ctr[1],-ctr[2]))),Vw=trans(0,0,-st.dist*size/1.6);
      gl.uniformMatrix4fv(U('uM'),false,M);gl.uniformMatrix4fv(U('uV'),false,Vw);gl.uniformMatrix4fv(U('uPr'),false,persp(.62,w/h,.05,100));
      gl.uniform3f(U('uEye'),0,0,st.dist*size/1.6);gl.uniform1f(U('uLit'),st.lit);gl.uniform3fv(U('uIris'),st.iris);gl.uniform1i(U('uTex'),0);
      gl.uniform1i(U('uMode'),0);bind(head);gl.drawElements(gl.TRIANGLES,head.c,gl.UNSIGNED_SHORT,0);
      if(eyes){gl.uniform1i(U('uMode'),1);bind(eyes);gl.drawElements(gl.TRIANGLES,eyes.c,gl.UNSIGNED_SHORT,0)}};
  }
  const loop=t=>{const dt=Math.min(.1,(t-st.last)/1000);st.last=t;if(st.spin&&!st.drag)st.yaw+=dt*.5;draw();st.raf=requestAnimationFrame(loop)};st.raf=requestAnimationFrame(loop);
  cv.onpointerdown=e=>{st.drag={x:e.clientX,y:e.clientY,yaw:st.yaw,pitch:st.pitch};cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!st.drag)return;st.yaw=st.drag.yaw+(e.clientX-st.drag.x)*.01;st.pitch=Math.max(-1.2,Math.min(1.2,st.drag.pitch+(e.clientY-st.drag.y)*.01))};
  cv.onpointerup=cv.onpointercancel=()=>{st.drag=null};
  cv.onwheel=e=>{e.preventDefault();st.dist=Math.max(.9,Math.min(6,st.dist*(e.deltaY>0?1.1:1/1.1)))};
  cv.ondblclick=()=>{st.yaw=0;st.pitch=-.05;st.dist=2.9};
  const q=s=>wrap.querySelector(s);
  q('#f3spin').onchange=e=>st.spin=e.target.checked;q('#f3lit').onchange=e=>st.lit=e.target.checked?1:0;
  q('#f3iris').onchange=e=>st.iris=e.target.value.split(',').map(Number);
  q('#f3bg').onchange=e=>{const h=e.target.value;st.bg=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)};
  q('#f3x').onclick=close;wrap.onclick=e=>{if(e.target===wrap)close()};
  q('#f3png').onclick=()=>{draw();cv.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(o.title||'face').replace(/[^\w.-]+/g,'_')+'_3d.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)})};
  const ed=q('#f3edit');if(ed)ed.onclick=()=>{close();o.onEdit()};
  ui.key=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',ui.key);
  return ui}
function close(){if(!ui)return;ui.stop();document.removeEventListener('keydown',ui.key);ui.wrap.remove();ui=null}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
window.Face3D={open,close};
})();
