// @ts-nocheck: checked in its own project, see README
import { Shoe } from '/root/S/site/src/shoe/scene';
import { looks } from '/root/S/site/src/shoe/looks';
(async()=>{ const c=document.querySelector('canvas')!; const q=new URLSearchParams(location.search);
 const s=new Shoe(c,looks[q.get('look')||'ember'],1); (window as any).s=s; s.size(1280,720,+(q.get('d')||1)); await s.env('/hdr/'+(q.get('h')||'studio_small_08')+'.hdr'); await document.fonts.load('900 300px Anybody'); s.print('UNDO','900 460px Anybody');
 document.body.style.background=looks[q.get('look')||'ember'].ground; (window as any).shot=(p:any,n:number)=>{Object.assign(s.pose,p);if(p.t)s.time=p.t;s.samples=n;const t=performance.now();s.render();s.renderer.getContext().finish();const px=new Uint8Array(4);s.renderer.getContext().readPixels(0,0,1,1,6408,5121,px);return performance.now()-t}; (window as any).ok=1; })().catch(e=>{(window as any).ok='ERR '+e.stack});
