// node mkscore.cjs last.jpg -> score.html  (numbers from /root/S/film/score.json)
const fs=require('fs');const J=JSON.parse(fs.readFileSync('/root/S/film/score.json'));fs.copyFileSync(process.argv[2],'/root/S/work/h/last.jpg');
fs.copyFileSync('/root/S/site/src/styles/site.css','/root/S/work/h/site.css');
fs.writeFileSync('/root/S/work/h/score.html',`<!doctype html><html class="motion gl-on"><link rel=stylesheet href=/site.css><style>*{margin:0;box-sizing:border-box}body{width:1280px;height:720px;overflow:hidden;font-family:Anybody;color:var(--ink);background:var(--ground)}
.word{transform:translateY(-2svh);font-size:46vw;justify-items:start;padding-left:29px}.word b{letter-spacing:-.035em}.m{overflow:hidden;position:absolute}.m>*{display:block}.h{font-weight:760;font-stretch:92%;font-size:43px;letter-spacing:-.022em;line-height:1.12;white-space:nowrap}
.n{font-weight:800;font-stretch:80%;font-size:46px;line-height:1;letter-spacing:-.02em}.k{font-weight:640;font-size:19px;line-height:1.3;border-top:3px solid;padding-top:8px;margin-bottom:4px}
#cur{position:absolute;inset:0;display:grid;grid-template-rows:repeat(5,1fr);overflow:hidden}#cur i{background:#4a0a02;margin-bottom:-1px}#last{position:absolute;inset:0;width:1280px;height:720px}</style>
<div id=stage style="height:720px"><div class=word data-w=S style="--s:112%">${[0,1,2,3,4].map(i=>`<span class=word__s style="--i:${i}"><b>${J.overall}</b></span>`).join('')}</div><canvas class=shoe></canvas></div>
<div class=m style="left:36px;top:30px"><span class=h data-in=.42>One sentence built this site. Then its own jury scored it.</span></div>
${J.names.map((n,i)=>`<div class=m style="left:${36+i*158}px;top:566px;width:140px"><div data-in=${(.55+i*.06).toFixed(2)}><div class=k>${n}</div><div class=n>${J.values[i].toFixed(1)}</div></div></div>`).join('')}
<div class=m style="left:36px;top:676px"><span data-in=.8 style="font-size:16px;font-weight:560;white-space:nowrap">Out of 10. A self-scored estimate, not a real award.</span></div>
<img id=last src=/last.jpg><div id=cur><i></i><i></i><i></i><i></i><i></i></div><script src=/score.js></script></html>`);
