import * as K from './kin.js';
const {PAL,R_IN,R_OUT,W_PAL,D_PIV,PITCH,R_ESC,N_ESC}=K;
const polar=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
function pallet(entry){const pts=[];const seg=10;
 if(entry){const {c,dpsi}=PAL.entry;for(let s=0;s<=seg;s++)pts.push(polar(R_OUT,c-PAL.lock+PAL.lock*s/seg));for(let s=1;s<seg;s++){const r=R_OUT-W_PAL*s/seg;pts.push(polar(r,c+dpsi*(R_OUT-r)/W_PAL));}for(let s=seg;s>=0;s--)pts.push(polar(R_IN,c-PAL.lock+(PAL.lock+dpsi)*s/seg));}
 else{const {c,dpsi}=PAL.exit;for(let s=0;s<=seg;s++)pts.push(polar(R_IN,c+PAL.lock-PAL.lock*s/seg));for(let s=1;s<seg;s++){const r=R_IN+W_PAL*s/seg;pts.push(polar(r,c-dpsi*(r-R_IN)/W_PAL));}for(let s=seg;s>=0;s--)pts.push(polar(R_OUT,c+PAL.lock-(PAL.lock+dpsi)*s/seg));}
 return pts;}
function inside(p,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if(((yi>p[1])!=(yj>p[1]))&&(p[0]<(xj-xi)*(p[1]-yi)/(yj-yi)+xi))c=!c;}return c;}
function segDist(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1];const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);}
function polyDist(p,poly){let m=1;for(let i=0,j=poly.length-1;i<poly.length;j=i++)m=Math.min(m,segDist(p,poly[j],poly[i]));return m;}
const rr=R_ESC-0.0036;
const toW=(pts,a)=>pts.map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a), x*Math.sin(a)+y*Math.cos(a)+D_PIV]);
let worst=0, gapMax=0;
for(let tau=0;tau<4;tau+=0.001){const e=K.escapement(tau);const pe=toW(pallet(true),e.a),px=toW(pallet(false),e.a);
 let deep=0, minGap=1;
 for(let k=0;k<N_ESC;k++){const c=K.WHEEL0-e.adv+k*PITCH;
  const pts=[[rr,c+0.26*PITCH],[R_ESC,c],[R_ESC-0.00015,c+0.06*PITCH],[rr+0.0003,c+0.66*PITCH]];
  for(let i=0;i<3;i++)for(let s=0;s<=30;s++){const [r0,a0]=pts[i],[r1,a1]=pts[i+1];const p=polar(r0+(r1-r0)*s/30,a0+(a1-a0)*s/30);
   for(const P of [pe,px]){ if(inside(p,P)) deep=Math.max(deep,polyDist(p,P)); }}
  const tip=polar(R_ESC,c); minGap=Math.min(minGap, polyDist(tip,pe), polyDist(tip,px));}
 worst=Math.max(worst,deep); if(e.phase!=='drop') gapMax=Math.max(gapMax,minGap);
 if(deep>2e-5 && Math.round(tau*1000)%20===0) console.log(tau.toFixed(3),e.phase,e.pallet,(deep*1e6).toFixed(0)+'um');}
console.log('worst penetration um',(worst*1e6).toFixed(1),' max tip gap when in contact um',(gapMax*1e6).toFixed(1));
