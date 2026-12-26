// node compose.cjs card|exp outdir frames(a-b or list of numbers) root-of-frames
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const [,,mode,out,list,base]=process.argv;const S=__dirname;fs.mkdirSync(out,{recursive:true});const f4=n=>String(n).padStart(4,'0');
const src=i=>{const F=(d,n)=>`/${base}/${d}/f${f4(n)}.png`;if(mode==='card')return[F('film',i)];
 if(i>=156)return[F('film',i-36)];const L=[];if(i<83)L.push(F('card',i));if(i>=69&&i<122)L.push(F('print',i));if(i>=108)L.push(F('light',i));return L};
(async()=>{const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.normalize(path.join(S,u.startsWith('/out')?u:'film'+u));if(!f.startsWith(S)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1');await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>{console.log('ERR',e.stack);process.exit(1)});await p.goto(`http://127.0.0.1:${srv.address().port}/comp.html`);await p.waitForFunction(()=>window.ok,null,{timeout:30000});
const fr=/^\d+-\d+$/.test(list)?(()=>{const[a,z]=list.split('-').map(Number);return Array.from({length:z-a},(_,i)=>a+i)})():list.split(',').map(Number);
for(const i of fr){const d=await p.evaluate(async([m,i,s])=>{await draw(m,i,s);return document.querySelector('canvas').toDataURL('image/png')},[mode,i,src(i)]);fs.writeFileSync(`${out}/f${f4(i)}.png`,Buffer.from(d.split(',')[1],'base64'))}
console.log('done',fr.length);await b.close();srv.close()})();
