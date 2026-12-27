// The closing beat: 16 pipes wipe over the last site frame, then the jury's four scores stand up as pipes.
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/root/S/site/')('playwright');
const [, , out, last, from, frames, only] = process.argv;
const J = JSON.parse(fs.readFileSync('/root/S/film/score.json'));
const X = JSON.parse(fs.readFileSync('/root/S/film/score-x.json')); // measured pipe centres and tops, 0..1
const html = `<!doctype html><style>
@font-face{font-family:I;src:url(file:///root/S/site/public/fonts/instrument-sans-400_700-normal.woff2);font-weight:400 700;font-stretch:75% 100%}
*{margin:0;box-sizing:border-box}body{width:1280px;height:720px;overflow:hidden;background:#0b0d0d;color:#eef1f0;font-family:I;-webkit-font-smoothing:antialiased}
.a{position:absolute}.col{position:absolute;inset:0}.col img{position:absolute;inset:0;width:1280px;height:720px}
.n{font-stretch:75%;font-weight:500;letter-spacing:-.045em;line-height:.8}
#cur{position:absolute;inset:0;display:grid;grid-template-columns:repeat(16,1fr)}#cur i{background:linear-gradient(90deg,#6e7675,#e6eae9 34%,#aab1b0 58%,#59605f);margin-right:-1px}
</style><div id="score">${[0, 1, 2, 3].map((k) => `<div class="col" data-k="${k}">${[0, 1, 2, 3, 4, 5].map((i) => `<img src="file:///root/S/film/sc/${i}.jpg">`).join('')}</div>`).join('')}
<div class="col" id="slab">${[0, 1, 2, 3, 4, 5].map((i) => `<img src="file:///root/S/film/sc/${i}.jpg">`).join('')}</div>
<div class="a" style="left:0;right:0;bottom:0;height:118px;background:linear-gradient(transparent,rgb(11 13 13/.35) 45%,rgb(11 13 13/.8) 72%)"></div>
<p class="a t" style="left:80px;top:92px;font-size:43px;line-height:1.1;letter-spacing:-.02em;width:400px">One sentence built this site.</p>
<p class="a t" style="left:80px;top:206px;font-size:43px;line-height:1.1;letter-spacing:-.02em;width:400px;color:#d8a548">Then its own jury scored it.</p>
<p class="a n t" style="left:72px;top:336px;font-size:236px">${J.overall}</p>
<p class="a t" style="left:80px;top:536px;font-size:21px;color:#a9b1af;width:330px;line-height:1.35">out of 10. A self-scored estimate, not a real award.</p>
${J.names.map((n, k) => `<div class="a v" style="left:${X[k].x * 1280 - 80}px;width:160px;top:${X[k].top * 720 - 62}px;text-align:center;font-size:54px"><span class="n">${J.values[k].toFixed(1)}</span></div><p class="a v" style="left:${X[k].x * 1280 - 80}px;width:160px;top:664px;text-align:center;font-size:21px;font-weight:500">${n}</p>`).join('')}
</div><img id="last" class="a" style="inset:0;width:1280px;height:720px" src="file://${last}"><div id="cur">${'<i></i>'.repeat(16)}</div>
<script>
const c=(x)=>Math.min(1,Math.max(0,x)),oe=(x)=>x>=1?1:1-2**(-10*x),io=(x)=>x<.5?8*x**4:1-(-2*x+2)**4/2,X=${JSON.stringify(X)},SL=${(X[0].slab+.004).toFixed(4)};
window.at=(t)=>{
 [...cur.children].forEach((e,i)=>{const a=io(c((t-i*.016)/.42)),b=io(c((t-.46-i*.016)/.46));e.style.transformOrigin=b>0?'50% 0':'50% 100%';e.style.transform='scaleY('+(b>0?1-b:a)+')'});
 last.style.visibility=t<.67?'visible':'hidden';
 const L=.6+3.3*c((t-.5)/2.6);
 document.querySelectorAll('.col').forEach((d)=>{[...d.children].forEach((m,i)=>{m.style.opacity=i<=Math.floor(L)?1:(i===Math.floor(L)+1?L%1:0)})
  if(d.id==='slab'){d.style.clipPath='inset('+(SL*100)+'% 0 0 0)';return}
  const k=+d.dataset.k,w=.030,g=oe(c((t-.62-k*.09)/1.0)),top=SL-(SL-X[k].top+.02)*g;d.style.clipPath='inset('+(top*100)+'% '+((1-X[k].x-w)*100)+'% '+((1-SL)*100)+'% '+((X[k].x-w)*100)+'%)'});
 document.querySelectorAll('.t').forEach((e,i)=>{const g=oe(c((t-.62-i*.1)/.8));e.style.opacity=g;e.style.transform='translateY('+(1-g)*26+'px)'});
 document.querySelectorAll('.v').forEach((e,i)=>{const g=oe(c((t-.95-(i>>1)*.09)/.7));e.style.opacity=g;e.style.transform='translateY('+(1-g)*18+'px)'});
};</script>`;
fs.writeFileSync('/root/S/film/score.html', html);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
await p.goto('file:///root/S/film/score.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
for (let f = 0; f < +frames; f++) { if (only && !only.split(',').includes(String(f))) continue; await p.evaluate((t) => window.at(t), f / 30); await p.screenshot({ path: `${out}/${String(+from + f).padStart(4, '0')}.png` }); }
await b.close();
