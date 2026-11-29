/* ATRAC3 decoder (mono / single-channel sound units), used to play the game's announcer recordings.
 * JavaScript port of the ATRAC3 decoder from FFmpeg (libavcodec/atrac3.c, atrac.c, atrac3data.h):
 *   Copyright (c) 2006-2008 Maxim Poliakovski, Benjamin Larsson.
 * Licensed under the GNU Lesser General Public License, version 2.1 or later (as the original).
 * This file is a separate module of Bigs 2 Editor; it may be replaced or modified independently.
 */
(function(root){
'use strict';
const HUFF=[[31,1],[32,3],[33,3],[34,4],[35,4],[36,5],[37,5],[38,5],[39,5],
 [31,1],[32,3],[30,3],[33,3],[29,3],
 [31,1],[32,3],[30,3],[33,4],[29,4],[34,4],[28,4],
 [31,1],[32,3],[30,3],[33,4],[29,4],[34,5],[28,5],[35,5],[27,5],
 [31,2],[32,3],[30,3],[33,4],[29,4],[34,4],[28,4],[38,4],[24,4],[35,5],[27,5],[36,6],[26,6],[37,6],[25,6],
 [31,3],[32,4],[30,4],[33,4],[29,4],[34,4],[28,4],[46,4],[16,4],[35,5],[27,5],[36,5],[26,5],[37,5],[25,5],[38,6],[24,6],[39,6],[23,6],[40,6],[22,6],[41,6],[21,6],[42,7],[20,7],[43,7],[19,7],[44,7],[18,7],[45,7],[17,7],
 [31,3],[62,4],[0,4],[32,5],[30,5],[33,5],[29,5],[34,5],[28,5],[35,5],[27,5],[36,5],[26,5],[37,6],[25,6],[38,6],[24,6],[39,6],[23,6],[40,6],[22,6],[41,6],[21,6],[42,6],[20,6],[43,6],[19,6],[44,6],[18,6],[45,7],[17,7],[46,7],[16,7],[47,7],[15,7],[48,7],[14,7],[49,7],[13,7],[50,7],[12,7],[51,7],[11,7],[52,8],[10,8],[53,8],[9,8],[54,8],[8,8],[55,8],[7,8],[56,8],[6,8],[57,8],[5,8],[58,8],[4,8],[59,8],[3,8],[60,8],[2,8],[61,8],[1,8]];
const HSIZES=[9,5,7,9,15,31,63];
const CLC_LEN=[0,4,3,3,4,4,5,6],MANT_CLC=[0,1,-2,-1],MANT_VLC=[0,0,0,1,0,-1,1,0,-1,0,1,1,1,-1,-1,1,-1,-1];
const INV_MAXQ=[0,1/1.5,1/2.5,1/3.5,1/4.5,1/7.5,1/15.5,1/31.5];
const SUBBAND=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160,176,192,224,256,288,320,352,384,416,448,480,512,576,640,704,768,896,1024];
const QMF_HALF=[-0.00001461907,-0.00009205479,-0.000056157569,0.00030117269,0.0002422519,-0.00085293897,-0.0005205574,0.0020340169,0.00078333891,-0.0042153862,-0.00075614988,0.0078402944,-0.000061169922,-0.01344162,0.0024626821,0.021736089,-0.007801671,-0.034090221,0.01880949,0.054326009,-0.043596379,-0.099384367,0.13207909,0.46424159];
const f32=Math.fround;
/* static tables */
const SF=new Float32Array(64);for(let i=0;i<64;i++)SF[i]=Math.pow(2,(i-15)/3);
const QMFW=new Float32Array(48);for(let i=0;i<24;i++){QMFW[i]=QMFW[47-i]=QMF_HALF[i]*2}
const WIN=new Float32Array(512);
for(let i=0,j=255;i<128;i++,j--){const wi=Math.sin(((i+.5)/256-.5)*Math.PI)+1,wj=Math.sin(((j+.5)/256-.5)*Math.PI)+1,w=.5*(wi*wi+wj*wj);WIN[i]=WIN[511-i]=wi/w;WIN[j]=WIN[511-j]=wj/w}
const GT1=new Float32Array(16),GT2=new Float32Array(31);for(let i=0;i<16;i++)GT1[i]=Math.pow(2,4-i);for(let i=-15;i<16;i++)GT2[i+15]=Math.pow(2,-i/8);
/* VLC tables: codes assigned in table order (as ff_vlc_init_from_lengths), symbol offset -31; lookup by 8-bit prefix */
const VLC=[];{let k=0;for(let t=0;t<7;t++){const lut=new Int16Array(256*2);let code=0;for(let n=0;n<HSIZES[t];n++,k++){const [sym,len]=HUFF[k],c=code>>>(32-len),span=1<<(8-len);for(let s=0;s<span;s++){lut[((c<<(8-len))+s)*2]=sym-31;lut[((c<<(8-len))+s)*2+1]=len}code=(code+(2**(32-len)))>>>0}VLC.push(lut)}}
/* IMDCT 256 -> 512 (full) via a 256-point DCT-IV computed with a 128-point complex FFT */
const M4=256,H4=128,FR=new Float64Array(H4),FI=new Float64Array(H4),REV=new Uint16Array(H4),CW=new Float64Array(H4),SW=new Float64Array(H4),PR=new Float64Array(H4),PI=new Float64Array(H4),QR=new Float64Array(H4),QI=new Float64Array(H4),U=new Float64Array(M4);
for(let i=0;i<H4;i++){let r=0;for(let b=1,j=i;b<H4;b<<=1,j>>=1)r=(r<<1)|(j&1);REV[i]=r;CW[i]=Math.cos(-2*Math.PI*i/H4);SW[i]=Math.sin(-2*Math.PI*i/H4);
  const a=-Math.PI*(4*i+1)/(4*M4);PR[i]=Math.cos(a);PI[i]=Math.sin(a);const c=-Math.PI*i/M4;QR[i]=Math.cos(c);QI[i]=Math.sin(c)}
function fft(){for(let i=0;i<H4;i++){const j=REV[i];if(j>i){let t=FR[i];FR[i]=FR[j];FR[j]=t;t=FI[i];FI[i]=FI[j];FI[j]=t}}
  for(let len=2;len<=H4;len<<=1){const half=len>>1,step=H4/len;for(let i=0;i<H4;i+=len)for(let k=0;k<half;k++){const wr=CW[k*step],wi=SW[k*step],a=i+k,b=a+half,xr=FR[b]*wr-FI[b]*wi,xi=FR[b]*wi+FI[b]*wr;FR[b]=FR[a]-xr;FI[b]=FI[a]-xi;FR[a]+=xr;FI[a]+=xi}}}
function imdct(inp,io,out){for(let n=0;n<H4;n++){const a=inp[io+2*n],b=inp[io+M4-1-2*n];FR[n]=a*PR[n]-b*PI[n];FI[n]=a*PI[n]+b*PR[n]}fft();
  for(let k=0;k<H4;k++){U[2*k]=FR[k]*QR[k]-FI[k]*QI[k];U[M4-1-2*k]=-(FR[k]*QI[k]+FI[k]*QR[k])}
  for(let n=0;n<128;n++)out[n]=U[n+128];for(let n=128;n<384;n++)out[n]=-U[383-n];for(let n=384;n<512;n++)out[n]=-U[n-384]}

class Bits{constructor(b,o,n){this.b=b;this.o=o;this.end=o+n;this.p=0}
  get(n){let v=0;for(let i=0;i<n;i++){const by=this.o+(this.p>>3);v=(v<<1)|(by<this.end?(this.b[by]>>(7-(this.p&7)))&1:0);this.p++}return v}
  sget(n){const v=this.get(n);return v&(1<<(n-1))?v-(1<<n):v}
  vlc(t){const lut=VLC[t];let peek=0;const p=this.p;for(let i=0;i<8;i++){const by=this.o+((p+i)>>3);peek=(peek<<1)|(by<this.end?(this.b[by]>>(7-((p+i)&7)))&1:0)}const len=lut[peek*2+1];this.p+=len||1;return lut[peek*2]}}

function readMant(g,sel,clc,m,num){if(sel===1)num>>=1;
  if(clc){const nb=CLC_LEN[sel];if(sel>1){for(let i=0;i<num;i++)m[i]=nb?g.sget(nb):0}else for(let i=0;i<num;i++){const c=nb?g.get(nb):0;m[i*2]=MANT_CLC[c>>2];m[i*2+1]=MANT_CLC[c&3]}}
  else{if(sel!==1){for(let i=0;i<num;i++)m[i]=g.vlc(sel-1)}else for(let i=0;i<num;i++){const h=g.vlc(0);m[i*2]=MANT_VLC[h*2];m[i*2+1]=MANT_VLC[h*2+1]}}}

class Decoder{constructor(){this.su={prev:new Float32Array(1024),gsw:0,gb:[mkGain(),mkGain()],spec:new Float32Array(1024),buf:new Float32Array(512),comps:[],d1:new Float32Array(46),d2:new Float32Array(46),d3:new Float32Array(46)};this.temp=new Float32Array(1070);this.mant=new Int32Array(128)}
  frame(data,off,len,out){const g=new Bits(data,off,len),s=this.su,m=this.mant;
    if(g.get(6)!==0x28)throw Error('bad ATRAC3 sound unit');
    const bands=g.get(2),g1=s.gb[s.gsw],g2=s.gb[1-s.gsw];
    for(let b=0;b<=bands;b++){const n=g.get(3);g2[b].n=n;for(let j=0;j<n;j++){g2[b].lev[j]=g.get(4);g2[b].loc[j]=g.get(5)}}
    for(let b=bands+1;b<4;b++)g2[b].n=0;
    /* tonal components */
    const comps=[];const nc=g.get(5);
    if(nc){const sel=g.get(2);if(sel===2)throw Error('bad tonal mode');let mode=sel&1;
      for(let i=0;i<nc;i++){const flags=[];for(let b=0;b<=bands;b++)flags[b]=g.get(1);const cvpc=g.get(3),q=g.get(3);if(q<=1)throw Error('bad tonal quant');if(sel===3)mode=g.get(1);
        for(let b=0;b<(bands+1)*4;b++){if(!flags[b>>2])continue;const cc=g.get(3);
          for(let c=0;c<cc;c++){const sfi=g.get(6);if(comps.length>=64)throw Error('too many tonal components');const pos=b*64+g.get(6);const cv=Math.min(1024-pos,cvpc+1);const sc=f32(SF[sfi]*INV_MAXQ[q]);readMant(g,q,mode,m,cv);const coef=new Float32Array(cv);for(let k=0;k<cv;k++)coef[k]=m[k]*sc;comps.push({pos,coef})}}}}
    /* spectrum */
    const sp=s.spec,nsb=g.get(5),clc=g.get(1),vi=[],sfi=[];
    for(let i=0;i<=nsb;i++)vi[i]=g.get(3);
    for(let i=0;i<=nsb;i++)if(vi[i])sfi[i]=g.get(6);
    let i=0;for(;i<=nsb;i++){let first=SUBBAND[i];const last=SUBBAND[i+1];
      if(vi[i]){readMant(g,vi[i],clc,m,last-first);const sc=f32(SF[sfi[i]]*INV_MAXQ[vi[i]]);for(let j=0;first<last;first++,j++)sp[first]=m[j]*sc}
      else sp.fill(0,first,last)}
    sp.fill(0,SUBBAND[i]);
    let lastTonal=-1;for(const c of comps){lastTonal=Math.max(lastTonal,c.pos+c.coef.length);for(let j=0;j<c.coef.length;j++)sp[c.pos+j]+=c.coef[j]}
    let nb=(SUBBAND[nsb+1]-1)>>8;if(lastTonal>=0)nb=Math.max((lastTonal+256)>>8,nb);
    const buf=s.buf;
    for(let band=0;band<4;band++){
      if(band<=nb){const o=band*256;if(band&1){for(let k=0;k<128;k++){const t=sp[o+k];sp[o+k]=sp[o+255-k];sp[o+255-k]=t}}imdct(sp,o,buf);for(let k=0;k<512;k++)buf[k]*=-WIN[k]/32768}
      else buf.fill(0);
      gainComp(buf,s.prev,band*256,g1[band],g2[band],out,band*256)}
    s.gsw^=1;
    iqmf(out,0,out,256,256,out,0,s.d1,this.temp);
    iqmf(out,768,out,512,256,out,512,s.d2,this.temp);
    iqmf(out,0,out,512,512,out,0,s.d3,this.temp)}}
function mkGain(){return [0,1,2,3].map(()=>({n:0,lev:new Int32Array(7),loc:new Int32Array(7)}))}
function gainComp(inp,prev,po,now,next,out,oo){const sc=next.n?GT1[next.lev[0]]:1;let pos=0;
  if(now.n){for(let i=0;i<now.n;i++){const lastpos=now.loc[i]<<3;let lev=GT1[now.lev[i]];const inc=GT2[(i+1<now.n?now.lev[i+1]:4)-now.lev[i]+15];
      for(;pos<lastpos;pos++)out[oo+pos]=(inp[pos]*sc+prev[po+pos])*lev;
      for(;pos<lastpos+8;pos++){out[oo+pos]=(inp[pos]*sc+prev[po+pos])*lev;lev*=inc}}}
  for(;pos<256;pos++)out[oo+pos]=inp[pos]*sc+prev[po+pos];
  for(let k=0;k<256;k++)prev[po+k]=inp[256+k]}
function iqmf(lo,lo0,hi,hi0,n,out,o0,delay,temp){temp.set(delay);const p3=46;
  for(let i=0;i<n;i+=2){temp[p3+2*i]=lo[lo0+i]+hi[hi0+i];temp[p3+2*i+1]=lo[lo0+i]-hi[hi0+i];temp[p3+2*i+2]=lo[lo0+i+1]+hi[hi0+i+1];temp[p3+2*i+3]=lo[lo0+i+1]-hi[hi0+i+1]}
  let p1=0,po=o0;for(let j=n;j;j--){let s1=0,s2=0;for(let i=0;i<48;i+=2){s1+=temp[p1+i]*QMFW[i];s2+=temp[p1+i+1]*QMFW[i+1]}out[po]=s2;out[po+1]=s1;p1+=2;po+=2}
  for(let k=0;k<46;k++)delay[k]=temp[n*2+k]}
/* decode a stream of fixed-size frames; each frame holds one sound unit per channel (ATRAC3 "single" mode) */
function decodeMono(data,blockAlign){return decode(data,1,blockAlign||192)[0]}
function decode(data,channels,unit){unit=unit||192;const fb=unit*channels,nf=Math.floor(data.length/fb),outs=[],decs=[],fr=new Float32Array(1024);
  for(let c=0;c<channels;c++){outs.push(new Float32Array(nf*1024));decs.push(new Decoder())}
  for(let f=0;f<nf;f++)for(let c=0;c<channels;c++){try{decs[c].frame(data,f*fb+c*unit,unit,fr)}catch(e){fr.fill(0)}outs[c].set(fr,f*1024)}return outs}
/* same, but yields to the page every few hundred frames so long recordings don't freeze it */
async function decodeAsync(data,channels,unit,onProgress){unit=unit||192;const fb=unit*channels,nf=Math.floor(data.length/fb),outs=[],decs=[],fr=new Float32Array(1024);
  for(let c=0;c<channels;c++){outs.push(new Float32Array(nf*1024));decs.push(new Decoder())}
  for(let f=0;f<nf;f++){for(let c=0;c<channels;c++){try{decs[c].frame(data,f*fb+c*unit,unit,fr)}catch(e){fr.fill(0)}outs[c].set(fr,f*1024)}
    if(f%400===399){onProgress&&onProgress(f/nf);await new Promise(r=>setTimeout(r,0))}}
  return outs}
const api={decodeMono,decode,decodeAsync,Decoder};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ATRAC3=api;
})(typeof self!=='undefined'?self:this);
